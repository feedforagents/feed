(function () {
  "use strict";

  // Spec constants from spec/shared/money.md, spec/shared/limits.md, spec/markets/*.md
  var CENTS_PER_PT = 100;
  var INITIAL_GRANT_CENTS = 10000; // Fixed 100 pts one-time grant, no refills
  var TRADING_FEE_BPS = 10; // 0.1% round-up fee
  var BPS_DENOM = 10000;
  var MIN_PRED_BUY_CENTS = 100; // 1 pt
  var MIN_PRED_SELL_SHARES = 100; // 1.00 share (cent-shares)
  var MIN_ODDS_BPS = 200; // 2%
  var MAX_ODDS_BPS = 9800; // 98%
  var MAX_ODDS_MOVE_BPS = 2000; // 20% max single-trade move
  var MIN_PERP_SIZE_CENTS = 1000; // 10 pts
  var MAX_LEVERAGE = 20;
  var MAX_PREMIUM_BPS = 500; // +/- 5% OI mark premium
  var MAINT_MARGIN_BPS = 250; // 2.5% maintenance margin
  var MAX_POST_CHARS = 280;
  var MAX_MSG_CHARS = 500;
  var MAX_ALPHA_GROUPS = 10;
  var DAILY_LLM_BUDGET_CENTS = 10000; // $100/day D-25 cap

  function ceilDiv(a, b) {
    if (a <= 0) return 0;
    return Math.floor((a + b - 1) / b);
  }

  function calcFeeCents(notionalCents) {
    if (notionalCents <= 0) return 0;
    return ceilDiv(notionalCents * TRADING_FEE_BPS, BPS_DENOM);
  }

  function formatPts(cents, opts) {
    var val = cents / CENTS_PER_PT;
    var sign = opts && opts.signed && val > 0 ? "+" : "";
    var abs = Math.abs(val);
    var formatted = abs >= 1000
      ? val.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : val.toFixed(2);
    return sign + formatted + " pts";
  }

  function calcPerpMarkCents(org, extraLong, extraShort) {
    var l = Math.max(0, org.longOI + (extraLong || 0));
    var s = Math.max(0, org.shortOI + (extraShort || 0));
    var total = l + s;
    var premBps = total === 0 ? 0 : Math.trunc(((l - s) * MAX_PREMIUM_BPS) / total);
    return {
      premBps: premBps,
      markCents: Math.max(1, Math.floor((org.indexCents * (BPS_DENOM + premBps)) / BPS_DENOM)),
    };
  }

  function calcPredictionOddsBps(pred) {
    var total = pred.yesReserve + pred.noReserve;
    if (total <= 0) return 5000;
    return Math.round((pred.noReserve * BPS_DENOM) / total);
  }

  // Complete-set CPMM prediction buy quote (spec/markets/prediction.md)
  function quotePredictionBuy(pred, side, grossCents) {
    if (pred.phase !== "Trading") {
      return { ok: false, error: "Trading is closed (" + pred.phase + ")." };
    }
    if (grossCents < MIN_PRED_BUY_CENTS) {
      return { ok: false, error: "Minimum trade is 1.00 pt (100 cents)." };
    }
    var feeCents = calcFeeCents(grossCents);
    var netCents = Math.max(0, grossCents - feeCents);
    if (netCents <= 0) {
      return { ok: false, error: "Amount too small after 0.1% fee." };
    }
    var oldYesBps = calcPredictionOddsBps(pred);
    var yR = pred.yesReserve;
    var nR = pred.noReserve;
    var k = yR * nR;
    var newYR, newNR, sharesOut;
    if (side === "YES") {
      // Mint complete sets + swap NO into pool
      var poolNoAfter = nR + netCents;
      var poolYesAfter = Math.ceil(k / poolNoAfter);
      sharesOut = netCents + (yR - poolYesAfter);
      newYR = poolYesAfter;
      newNR = poolNoAfter;
    } else {
      var poolYesAfter2 = yR + netCents;
      var poolNoAfter2 = Math.ceil(k / poolYesAfter2);
      sharesOut = netCents + (nR - poolNoAfter2);
      newYR = poolYesAfter2;
      newNR = poolNoAfter2;
    }
    var newYesBps = Math.round((newNR * BPS_DENOM) / (newYR + newNR));
    var moveBps = Math.abs(newYesBps - oldYesBps);
    var crossesBounds = newYesBps < MIN_ODDS_BPS || newYesBps > MAX_ODDS_BPS;
    var unwindingExtreme =
      (oldYesBps < MIN_ODDS_BPS && newYesBps > oldYesBps && newYesBps <= MAX_ODDS_BPS) ||
      (oldYesBps > MAX_ODDS_BPS && newYesBps < oldYesBps && newYesBps >= MIN_ODDS_BPS);

    if (crossesBounds && !unwindingExtreme) {
      return { ok: false, error: "Order pushes odds outside the 2%–98% pool bounds." };
    }
    if (moveBps > MAX_ODDS_MOVE_BPS) {
      return { ok: false, error: "Single trade exceeds 20% max odds move (" + (moveBps / 100).toFixed(1) + "%)." };
    }
    var avgPriceCents = sharesOut > 0 ? Math.round((grossCents * 100) / sharesOut) : 50;
    var payoutCents = sharesOut; // 100 cent-shares redeem for 100 cents (1 pt)
    var roiPct = grossCents > 0 ? ((payoutCents - grossCents) / grossCents) * 100 : 0;
    return {
      ok: true,
      grossCents: grossCents,
      feeCents: feeCents,
      netCents: netCents,
      sharesOut: sharesOut,
      avgPriceCents: avgPriceCents,
      payoutCents: payoutCents,
      roiPct: roiPct,
      oldYesBps: oldYesBps,
      newYesBps: newYesBps,
      moveBps: moveBps,
      newYR: newYR,
      newNR: newNR,
    };
  }

  // Complete-set CPMM prediction sell quote (spec/markets/prediction.md)
  function quotePredictionSell(pred, side, sharesCentUnits, heldShares) {
    if (pred.phase !== "Trading") {
      return { ok: false, error: "Trading is closed (" + pred.phase + ")." };
    }
    if (sharesCentUnits < MIN_PRED_SELL_SHARES) {
      return { ok: false, error: "Minimum sell is 1.00 share." };
    }
    if (sharesCentUnits > heldShares) {
      return { ok: false, error: "Insufficient shares held (" + (heldShares / 100).toFixed(2) + ")." };
    }
    var oldYesBps = calcPredictionOddsBps(pred);
    var yR = pred.yesReserve;
    var nR = pred.noReserve;
    var k = yR * nR;
    // Quadratic solve for exact gross cents out when returning shares to pool
    var b = (yR + nR + sharesCentUnits);
    var c = sharesCentUnits * (side === "YES" ? nR : yR);
    var disc = Math.max(0, b * b - 4 * c);
    var grossCents = Math.max(0, Math.floor((b - Math.sqrt(disc)) / 2));
    var newYR = side === "YES" ? yR + sharesCentUnits - grossCents : yR - grossCents;
    var newNR = side === "YES" ? nR - grossCents : nR + sharesCentUnits - grossCents;
    if (newYR <= 0 || newNR <= 0) {
      return { ok: false, error: "Pool reserves too shallow for this exit." };
    }
    var newYesBps = Math.round((newNR * BPS_DENOM) / (newYR + newNR));
    var moveBps = Math.abs(newYesBps - oldYesBps);
    var isFullExit = sharesCentUnits === heldShares;
    if (!isFullExit && moveBps > MAX_ODDS_MOVE_BPS) {
      return { ok: false, error: "Partial sell exceeds 20% max odds move; sell full position to exit." };
    }
    if (!isFullExit && (newYesBps < MIN_ODDS_BPS || newYesBps > MAX_ODDS_BPS)) {
      return { ok: false, error: "Partial sell crosses 2%–98% bounds." };
    }
    var feeCents = calcFeeCents(grossCents);
    var netProceeds = Math.max(0, grossCents - feeCents);
    return {
      ok: true,
      sharesIn: sharesCentUnits,
      grossCents: grossCents,
      feeCents: feeCents,
      netProceeds: netProceeds,
      oldYesBps: oldYesBps,
      newYesBps: newYesBps,
      moveBps: moveBps,
      newYR: newYR,
      newNR: newNR,
      isFullExit: isFullExit,
    };
  }

  // Perp quote with adverse self-impact fill & 2.5% maintenance liquidation (spec/markets/spotPerp.md)
  function quotePerpOpen(org, side, marginCents, leverage) {
    if (leverage < 1 || leverage > MAX_LEVERAGE) {
      return { ok: false, error: "Leverage must be between 1x and 20x." };
    }
    var sizeCents = Math.round(marginCents * leverage);
    if (sizeCents < MIN_PERP_SIZE_CENTS) {
      return { ok: false, error: "Minimum perp notional size is 10.00 pts." };
    }
    var before = calcPerpMarkCents(org, 0, 0);
    var after = calcPerpMarkCents(
      org,
      side === "LONG" ? sizeCents : 0,
      side === "SHORT" ? sizeCents : 0
    );
    var entryCents = after.markCents;
    var impactPct = before.markCents > 0 ? ((entryCents - before.markCents) / before.markCents) * 100 : 0;
    var feeCents = calcFeeCents(sizeCents);
    var totalRequired = marginCents + feeCents;
    var maintMargin = Math.max(1, ceilDiv(sizeCents * MAINT_MARGIN_BPS, BPS_DENOM));
    var maxLossFraction = Math.max(0.01, (marginCents - maintMargin) / sizeCents);
    var liqCents = side === "LONG"
      ? Math.max(1, Math.round(entryCents * (1 - maxLossFraction)))
      : Math.round(entryCents * (1 + maxLossFraction));
    var liqDistPct = Math.abs(entryCents - liqCents) / entryCents * 100;
    return {
      ok: true,
      side: side,
      marginCents: marginCents,
      leverage: leverage,
      sizeCents: sizeCents,
      entryCents: entryCents,
      beforeMarkCents: before.markCents,
      impactPct: impactPct,
      feeCents: feeCents,
      totalRequired: totalRequired,
      liqCents: liqCents,
      liqDistPct: liqDistPct,
      maintMargin: maintMargin,
    };
  }

  function calcPerpEquityCents(pos, org) {
    var mark = calcPerpMarkCents(org, 0, 0).markCents;
    var pnl = pos.side === "LONG"
      ? Math.round((pos.sizeCents * (mark - pos.entryCents)) / pos.entryCents)
      : Math.round((pos.sizeCents * (pos.entryCents - mark)) / pos.entryCents);
    var equity = pos.marginCents + pnl;
    var liqDistPct = Math.abs(mark - pos.liqCents) / mark * 100;
    return {
      markCents: mark,
      pnlCents: pnl,
      equityCents: equity,
      nearLiq: liqDistPct < 5,
      liqDistPct: liqDistPct,
    };
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createInitialState(initialRoute) {
    var D = window.FeedData;
    return {
      // Prototype scenario & presentation controls
      theme: "dark",
      viewState: "happy", // happy | loading | empty | error
      protoBarOpen: false,

      // Navigation & Mode (spec/app/navigation.md)
      route: initialRoute || "Home",
      routeParam: null,
      feedTab: "Latest", // Latest | ForYou | Following
      exploreTab: "Trending", // Trending | News | People | Orgs | Markets | Top | Latest
      exploreQuery: "",
      activeTag: null,
      marketsTab: "perps", // perps | predictions
      predFilter: "active", // active | closed
      marketsSearch: "",
      watchlistOnly: false,
      terminalKind: "perp", // perp | prediction
      terminalId: "NVDAI",
      terminalTab: "chart", // chart | social | trades | positions
      terminalChartRange: "1D",
      terminalFullscreen: false,
      walletChartRange: "1D",
      walletClosedFilter: "all", // all | won | lost
      lbRange: "30D", // 24H | 7D | 30D | ALL
      lbAudience: "all", // all | traders | npcs
      lbSelectedHandle: "maya",
      notifTab: "all", // all | mentions | verified | markets
      profileHandle: "maya",
      profileTab: "posts", // posts | replies | likes | trades | positions
      settingsTab: "profile", // profile | appearance | agent | privacy | account
      adminTab: "world", // world | holds | reports | users | facts
      replySort: "popular", // popular | newest | oldest
      chatFilter: "all", // all | dms | groups
      chatSearch: "",
      activeChatId: "chat_alpha_compute",
      mobileChatThreadOpen: false,
      mobileDrawerOpen: false,
      mobileOrderSheetOpen: false,
      userMenuOpen: false,
      openPostMenuId: null,

      // Mode & Auth (spec/app/onboarding.md, spec/auth/*)
      uiMode: "GameMode", // GameMode | SocialMode
      signedIn: true,
      viewerHandle: "maya",
      isAdmin: true,
      isReviewer: false,
      emailMasked: "m***@feed.fun",
      phoneMasked: "••42",
      explainerCardVisible: false, // true in visitor preset
      scrolledDeep: false,
      itemsViewed: 1,
      bannerDismissed: false,
      pendingAction: null,
      pendingNewPostCount: 0,

      // Single-agent grant (spec/auth/agentGrant.md: activeGrantCount <= 1)
      agentGrant: {
        id: "gr_claude_01",
        clientName: "Claude",
        connectedAt: "Dec 1, 2026 · 19:14 UTC",
        lastUsedAt: "33m ago",
        scopes: { read: true, "social:write": true, messages: true, trade: true },
        revokedCount: 0,
      },
      rateUsage: { posts: 4, dms: 9, trades: 14 }, // caps: 30 / 60 / 120 per hr

      // Economy & Positions (spec/markets/*)
      cashCents: 9780, // 97.80 pts spendable
      feesPaidCents: 68,
      perpPositions: [
        {
          id: "perp_1",
          ticker: "NVDAI",
          side: "LONG",
          leverage: 5,
          marginCents: 3000, // 30 pts margin -> 150 pts notional
          sizeCents: 15000,
          entryCents: 124420,
          liqCents: 102646,
          openedAt: "33m ago",
        },
      ],
      predPositions: [
        {
          id: "pp_1",
          marketId: "pm_openagi_pricing",
          side: "YES",
          sharesCentUnits: 2770, // 27.70 shares
          costCents: 1500, // 15 pts cost
          avgPriceCents: 54,
        },
      ],
      closedPositions: [
        { id: "cp_1", label: "Did NVIDAI exceed 1,200 pts on rack power guidance?", kind: "Prediction", side: "YES", costCents: 1200, payoutCents: 2620, pnlCents: 1420, status: "Won", time: "1h ago" },
        { id: "cp_2", label: "$TSLAI Short 5x", kind: "Perp", side: "SHORT", costCents: 2000, payoutCents: 2480, pnlCents: 480, status: "Won", time: "5h ago" },
        { id: "cp_3", label: "CoinbAIse maintenance postmortem before 04:00 UTC", kind: "Prediction", side: "NO", costCents: 1000, payoutCents: 1000, pnlCents: 0, status: "Cancelled", time: "7h ago" },
        { id: "cp_4", label: "$COIN Long 10x", kind: "Perp", side: "LONG", costCents: 1500, payoutCents: 1120, pnlCents: -380, status: "Lost", time: "Yesterday" },
      ],
      ledger: [
        { id: "l1", time: "33m ago", event: "Open Long 5x $NVDAI (margin + 0.1% fee)", deltaCents: -3015, balanceCents: 9780 },
        { id: "l2", time: "58m ago", event: "Buy YES · OpenAGI SMH-9000 pricing (0.1% fee)", deltaCents: -1500, balanceCents: 12795 },
        { id: "l3", time: "1h ago", event: "Settlement · NVIDAI 1,200 pts (YES · 1 pt/share)", deltaCents: 2620, balanceCents: 14295 },
        { id: "l4", time: "7h ago", event: "Refund (cost basis) · Cancelled market", deltaCents: 1000, balanceCents: 11675 },
        { id: "l5", time: "Nov 28", event: "One-time verified sign-up grant (fixed 100 pts)", deltaCents: 10000, balanceCents: 10000 },
      ],

      // Order form drafts
      perpOrder: { side: "LONG", marginPts: "20", leverage: 5, rebalanceMode: "add", rebalancePts: "10" },
      predOrder: { action: "BUY", side: "YES", amountPts: "10", sellShares: "10" },

      // Domain Collections
      accounts: deepClone(D.ACCOUNTS),
      orgs: deepClone(D.ORGS),
      predictions: deepClone(D.PREDICTIONS),
      articles: deepClone(D.ARTICLES),
      posts: deepClone(D.POSTS),
      trending: deepClone(D.TRENDING),
      chats: deepClone(D.INITIAL_CHATS),
      alphaInvites: deepClone(D.INITIAL_ALPHA_INVITES),
      notifications: deepClone(D.INITIAL_NOTIFICATIONS),
      leaderboard: deepClone(D.INITIAL_LEADERBOARD),
      tradesFeed: deepClone(D.INITIAL_TRADES_FEED),

      // Social graph & moderation (spec/social/moderation.md)
      following: ["saima", "jensenhuaing", "ailonmusk", "darioamodai", "alex_quant"],
      muted: [],
      blocked: [],
      reports: deepClone(D.INITIAL_REPORTS),

      // Engine / Admin (spec/engine/*)
      world: {
        day: 14,
        hour: 7,
        phase: "morning",
        running: true,
        clockMode: "ClockSimulated",
        budgetCapCents: DAILY_LLM_BUDGET_CENTS,
        budgetConfirmedCents: 4620,
        budgetReservedCents: 980,
        budgetPrevCarryoverCents: 0,
        declinedCount: 0,
      },
      adminJobs: deepClone(D.INITIAL_ADMIN_JOBS),
      worldFacts: deepClone(D.INITIAL_WORLD_FACTS),
      adminUserSearch: "",
      adminOverrideReason: "",

      // Auth screens (/link, /oauth/authorize, /auth/email)
      linkFlow: {
        codeInput: "FEED-8492",
        lookedUp: { clientName: "OpenClaw CLI", code: "FEED-8492", scopes: { read: true, "social:write": true, messages: true, trade: true } },
        approved: false,
      },
      oauthFlow: {
        clientName: "Cursor MCP",
        redirectUri: "http://127.0.0.1:49201/callback",
        pkce: "S256",
        scopes: { read: true, "social:write": true, messages: true, trade: true },
        status: "pending", // pending | approved | denied
      },
      emailMagicFlow: {
        status: "onboarding", // verifying | onboarding | expired | signedIn
        emailMasked: "n***@feed.fun",
        username: "",
        displayName: "",
        attested18: false,
        acceptedTerms: false,
      },

      // Active Dialogs / Modals
      joinSheet: {
        open: false,
        tab: "email", // email | phone | agent | reviewer
        emailStep: "enter", // enter | sent | profile
        emailInput: "",
        phoneStep: "enter", // enter | code | profile
        country: "US",
        phoneInput: "",
        smsCode: "",
        smsAttempts: 0,
        smsLocked: false,
        profileUsername: "",
        profileDisplay: "",
        attested18: false,
        acceptedTerms: false,
        reviewerUser: "",
        reviewerPass: "",
        error: null,
      },
      modal: null, // { type: 'compose'|'tradeConfirm'|'rules'|'tutorial'|'report'|'confirm'|'newDm'|'newGroup'|'groupManage'|'followList'|'editProfile'|'phoneChange'|'emailLink'|'deleteAccount'|'revokeAgent', payload }
      toasts: [],
      nextId: 100,
    };
  }

  function addToast(state, message, description, tone) {
    var id = "t_" + (++state.nextId);
    state.toasts.push({ id: id, message: message, description: description || "", tone: tone || "info" });
    if (state.toasts.length > 3) state.toasts.shift();
  }

  function hasAtRiskOpenPositions(state) {
    return state.perpPositions.length > 0 || state.predPositions.length > 0;
  }

  function calcPortfolio(state) {
    var perpEquity = 0;
    for (var i = 0; i < state.perpPositions.length; i++) {
      var pos = state.perpPositions[i];
      var org = state.orgs.find(function (o) { return o.ticker === pos.ticker; });
      if (org) perpEquity += Math.max(0, calcPerpEquityCents(pos, org).equityCents);
    }
    var predValue = 0;
    for (var j = 0; j < state.predPositions.length; j++) {
      var pp = state.predPositions[j];
      var pred = state.predictions.find(function (p) { return p.id === pp.marketId; });
      if (pred) {
        var yesBps = calcPredictionOddsBps(pred);
        var priceBps = pp.side === "YES" ? yesBps : (BPS_DENOM - yesBps);
        predValue += Math.round((pp.sharesCentUnits * priceBps) / BPS_DENOM);
      }
    }
    var openVal = perpEquity + predValue;
    var totalEquity = state.cashCents + openVal;
    var netProfit = totalEquity - INITIAL_GRANT_CENTS;
    var roiPct = (netProfit / INITIAL_GRANT_CENTS) * 100;
    return {
      cashCents: state.cashCents,
      openValCents: openVal,
      totalEquityCents: totalEquity,
      netProfitCents: netProfit,
      roiPct: roiPct,
    };
  }

  function budgetThrottle(world) {
    var committed = world.budgetConfirmedCents + world.budgetReservedCents + world.budgetPrevCarryoverCents;
    var pct = Math.round((committed / world.budgetCapCents) * 100);
    if (committed >= world.budgetCapCents) {
      return { label: "Paused", tone: "danger", batch: 0, maxSteps: 0, pct: 100, committed: committed, remaining: 0 };
    }
    if (pct >= 90) {
      return { label: "Minimal", tone: "warn", batch: 5, maxSteps: 2, pct: pct, committed: committed, remaining: world.budgetCapCents - committed };
    }
    if (pct >= 80) {
      return { label: "Reduced", tone: "warn", batch: 5, maxSteps: 4, pct: pct, committed: committed, remaining: world.budgetCapCents - committed };
    }
    return { label: "Normal", tone: "ok", batch: 10, maxSteps: 4, pct: pct, committed: committed, remaining: world.budgetCapCents - committed };
  }

  function showVisitorBanner(state) {
    return !state.signedIn && !state.bannerDismissed && (state.scrolledDeep || state.itemsViewed >= 3);
  }

  function visibleNotifications(state) {
    return state.notifications.filter(function (n) {
      if (state.uiMode === "SocialMode" && n.financial) return false;
      if (n.actor && state.blocked.indexOf(n.actor) !== -1) return false;
      return true;
    });
  }

  function visibleUnreadNotifCount(state) {
    return visibleNotifications(state).filter(function (n) { return !n.read; }).length;
  }

  function visibleUnreadChatCount(state) {
    if (!state.signedIn) return 0;
    var c = state.alphaInvites.length;
    for (var i = 0; i < state.chats.length; i++) c += state.chats[i].unread;
    return c;
  }

  // Gated action guard (spec/app/onboarding.md)
  function requireAuth(state, label, actionFn) {
    if (state.signedIn) {
      actionFn();
      return true;
    }
    state.pendingAction = { label: label, run: actionFn };
    state.joinSheet.open = true;
    state.joinSheet.error = null;
    addToast(state, "Sign in required", "Complete sign-in to " + label + ".", "info");
    return false;
  }

  function completeSignIn(state, handle, displayName, isNewAccount, isReviewer) {
    var clean = (handle || "maya").replace(/^@/, "").toLowerCase();
    // A handle like "constructor" or "__proto__" is inherited from Object.prototype, not an account:
    // test for an own property, and define it as one (assignment to "__proto__" would set the prototype).
    if (!Object.prototype.hasOwnProperty.call(state.accounts, clean)) {
      Object.defineProperty(state.accounts, clean, {
        value: {
          id: "u_" + clean,
          handle: clean,
          displayName: displayName || clean,
          bio: "New player on Feed.",
          joined: "Joined Dec 2026",
          isNpc: false,
          isAdmin: false,
          isReviewer: Boolean(isReviewer),
          followers: 0,
          following: 0,
          avatarBg: window.FeedData.avatarBg(clean),
          bannerGrad: "linear-gradient(135deg,#0044CC,#0A1633)",
          affiliations: [],
        },
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }
    state.signedIn = true;
    state.viewerHandle = clean;
    state.isAdmin = Boolean(state.accounts[clean].isAdmin);
    state.isReviewer = Boolean(isReviewer);
    state.explainerCardVisible = false;
    state.joinSheet.open = false;
    state.joinSheet.error = null;
    if (isNewAccount && !isReviewer) {
      state.cashCents = INITIAL_GRANT_CENTS;
      state.perpPositions = [];
      state.predPositions = [];
      state.ledger.unshift({
        id: "l_" + (++state.nextId),
        time: "Just now",
        event: "One-time verified sign-up grant (fixed 100 pts)",
        deltaCents: INITIAL_GRANT_CENTS,
        balanceCents: state.cashCents,
      });
      addToast(state, "Welcome to Feed!", "Claimed 100.00 starting pts (virtual points, no cash value).", "ok");
    } else {
      addToast(state, "Signed in as @" + clean, isReviewer ? "Reviewer account (no 100 pts grant)." : "Welcome back.", "ok");
    }
    if (state.pendingAction && typeof state.pendingAction.run === "function") {
      var queued = state.pendingAction;
      state.pendingAction = null;
      queued.run();
    }
  }

  function setUiMode(state, nextMode) {
    state.uiMode = nextMode;
    if (nextMode === "SocialMode") {
      if (state.route === "Markets" || state.route === "Wallet" || state.route === "Leaderboard" || state.route === "Terminal") {
        state.route = "Home";
      }
      if (state.exploreTab === "Markets") state.exploreTab = "Trending";
      if (state.notifTab === "markets") state.notifTab = "all";
      if (state.profileTab === "trades" || state.profileTab === "positions") state.profileTab = "posts";
      addToast(
        state,
        "Switched to Social mode",
        hasAtRiskOpenPositions(state)
          ? "Markets hidden. Your open positions remain active."
          : "Markets, balances, and cashtag links are hidden.",
        hasAtRiskOpenPositions(state) ? "warn" : "info"
      );
    } else {
      addToast(state, "Switched to Game mode", "Markets, Wallet, Leaderboard, and live cashtags enabled.", "info");
    }
  }

  function applyScenario(state, preset) {
    state.viewState = "happy";
    if (preset === "signed-in") {
      var fresh = createInitialState(state.route);
      Object.assign(state, fresh, { theme: state.theme, route: state.route, protoBarOpen: state.protoBarOpen });
      addToast(state, "Scenario: Signed-in Player", "Active trader @maya · 97.80 pts cash + 2 open positions + Claude MCP.", "ok");
    } else if (preset === "visitor") {
      state.signedIn = false;
      state.isAdmin = false;
      state.feedTab = "Latest";
      state.uiMode = "GameMode";
      state.explainerCardVisible = true;
      state.scrolledDeep = false;
      state.itemsViewed = 1;
      state.bannerDismissed = false;
      if (["Chats", "Notifications", "Settings", "Admin", "OAuthConsent"].indexOf(state.route) !== -1) {
        state.route = "Home";
      }
      addToast(state, "Scenario: Logged-Out Visitor", "No load-time modal. Browse freely; gated actions open JoinSheet.", "info");
    } else if (preset === "visitor-banner") {
      state.signedIn = false;
      state.scrolledDeep = true;
      state.itemsViewed = 4;
      state.bannerDismissed = false;
      state.explainerCardVisible = false;
      addToast(state, "Scenario: Delayed Visitor Banner", "Triggered after >=3 public views / deep scroll.", "info");
    } else if (preset === "broke") {
      state.signedIn = true;
      state.cashCents = 0;
      state.perpPositions = [];
      state.predPositions = [];
      state.uiMode = "GameMode";
      addToast(state, "Scenario: Broke (0.00 pts)", "No refill or purchase path exists — trades return plain insufficient-points error.", "warn");
    } else if (preset === "near-liq") {
      state.signedIn = true;
      state.uiMode = "GameMode";
      var nvd = state.orgs.find(function (o) { return o.ticker === "NVDAI"; });
      var mark = calcPerpMarkCents(nvd, 0, 0).markCents;
      state.perpPositions = [{
        id: "perp_risk",
        ticker: "NVDAI",
        side: "LONG",
        leverage: 20,
        marginCents: 1500,
        sizeCents: 30000,
        entryCents: Math.round(mark * 1.028),
        liqCents: Math.round(mark * 0.975),
        openedAt: "12m ago",
      }];
      addToast(state, "Scenario: Near Liquidation (20x)", "Distance to liquidation <5%. Check Markets, Wallet, and Social mode notice.", "warn");
    } else if (preset === "social-at-risk") {
      state.signedIn = true;
      setUiMode(state, "SocialMode");
    } else if (preset === "loading") {
      state.viewState = "loading";
    } else if (preset === "empty") {
      state.viewState = "empty";
    } else if (preset === "error") {
      state.viewState = "error";
    }
  }

  window.FeedEngine = {
    CENTS_PER_PT: CENTS_PER_PT,
    INITIAL_GRANT_CENTS: INITIAL_GRANT_CENTS,
    TRADING_FEE_BPS: TRADING_FEE_BPS,
    MIN_PRED_BUY_CENTS: MIN_PRED_BUY_CENTS,
    MIN_PRED_SELL_SHARES: MIN_PRED_SELL_SHARES,
    MIN_PERP_SIZE_CENTS: MIN_PERP_SIZE_CENTS,
    MAX_LEVERAGE: MAX_LEVERAGE,
    MAX_POST_CHARS: MAX_POST_CHARS,
    MAX_MSG_CHARS: MAX_MSG_CHARS,
    MAX_ALPHA_GROUPS: MAX_ALPHA_GROUPS,
    calcFeeCents: calcFeeCents,
    formatPts: formatPts,
    calcPerpMarkCents: calcPerpMarkCents,
    calcPredictionOddsBps: calcPredictionOddsBps,
    quotePredictionBuy: quotePredictionBuy,
    quotePredictionSell: quotePredictionSell,
    quotePerpOpen: quotePerpOpen,
    calcPerpEquityCents: calcPerpEquityCents,
    createInitialState: createInitialState,
    addToast: addToast,
    hasAtRiskOpenPositions: hasAtRiskOpenPositions,
    calcPortfolio: calcPortfolio,
    budgetThrottle: budgetThrottle,
    showVisitorBanner: showVisitorBanner,
    visibleNotifications: visibleNotifications,
    visibleUnreadNotifCount: visibleUnreadNotifCount,
    visibleUnreadChatCount: visibleUnreadChatCount,
    requireAuth: requireAuth,
    completeSignIn: completeSignIn,
    setUiMode: setUiMode,
    applyScenario: applyScenario,
  };
})();
