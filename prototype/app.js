(function () {
  "use strict";

  var D = window.FeedData;
  var E = window.FeedEngine;
  var C = window.FeedCharts;
  var V = window.FeedViews;
  var esc = V.esc;

  var NAV_ITEMS = [
    { id: "Home", label: "Home", icon: "home", mobile: true },
    { id: "Explore", label: "Explore", icon: "explore", mobile: true },
    { id: "Markets", label: "Markets", icon: "markets", gameOnly: true, mobile: true },
    { id: "Wallet", label: "Wallet", icon: "wallet", gameOnly: true },
    { id: "Leaderboard", label: "Leaderboard", icon: "leaderboard", gameOnly: true, mobile: true },
    { id: "Chats", label: "Chats", icon: "chats", authOnly: true, mobile: true },
    { id: "Notifications", label: "Notifications", icon: "notifications", authOnly: true, mobile: true },
    { id: "Profile", label: "Profile", icon: "profile", authOnly: true },
    { id: "Settings", label: "Settings", icon: "settings", authOnly: true },
    { id: "HowToPlay", label: "How to Play", icon: "help" },
  ];

  var WIDE_ROUTES = { Markets: true, Terminal: true, Wallet: true, Leaderboard: true, Chats: true, Admin: true };

  function renderNavIcon(id, active) {
    if (id === "Home") return C.houseSvg(active);
    var item = NAV_ITEMS.find(function (n) { return n.id === id; });
    return C.iconSvg(item ? item.icon : "help", 22);
  }

  function renderJoinSheet(state) {
    var js = state.joinSheet;
    if (!js.open) return "";
    var tab = js.tab;
    var content = "";

    if (tab === "email") {
      if (js.emailStep === "enter") {
        content =
          '<form class="flex-col gap-3" data-form="join-email-send">' +
          '<p class="fs-13 text-muted" style="margin:0">Passwordless single-use magic link (15m TTL · max 5/hr, 15/day · disposable domains blocked).</p>' +
          '<input class="input" type="email" name="email" required placeholder="you@example.com" value="' + esc(js.emailInput) + '"/>' +
          '<div class="summary-box"><span class="fs-12 text-ok">✓ Turnstile human verification ready</span></div>' +
          '<button type="submit" class="btn btn-primary btn-pill">Send magic link</button>' +
          "</form>";
      } else if (js.emailStep === "sent") {
        content =
          '<div class="flex-col gap-3">' +
          '<div class="alert-box ok">Check your inbox — magic link sent to <strong>' + esc(js.emailInput || "you@example.com") + "</strong> (expires in 15m).</div>" +
          '<button type="button" class="btn btn-primary btn-pill" data-act="join-email-dev-open">Open dev magic link →</button>' +
          '<div class="flex gap-2">' +
          '<button type="button" class="btn btn-outline btn-sm flex-1" data-act="join-email-returning">Simulate returning user</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-act="join-email-back">Change email</button>' +
          "</div></div>";
      } else {
        content = renderProfileStepForm("email", js);
      }
    } else if (tab === "phone") {
      if (js.phoneStep === "enter") {
        content =
          '<form class="flex-col gap-3" data-form="join-phone-send">' +
          '<p class="fs-13 text-muted" style="margin:0">Twilio Verify 6-digit autofill SMS code (no SMS magic links · VoIP blocked · 3/hr, 6/day cap).</p>' +
          '<select class="select" name="country">' +
          D.COUNTRIES.map(function (c) {
            return '<option value="' + c.code + '"' + (js.country === c.code ? " selected" : "") + ">" + esc(c.label) + "</option>";
          }).join("") +
          "</select>" +
          '<input class="input mono" type="tel" name="phone" required placeholder="(415) 555-0192 (use 0000 for VoIP error)" value="' + esc(js.phoneInput) + '"/>' +
          '<button type="submit" class="btn btn-primary btn-pill">Send 6-digit SMS code</button>' +
          "</form>";
      } else if (js.phoneStep === "code") {
        content =
          '<form class="flex-col gap-3" data-form="join-phone-verify">' +
          '<div class="alert-box info">Sent <code>@feed.fun #123456</code> to ' + esc(js.phoneInput) + " (10m TTL · 5 tries before lock · 30s resend gap).</div>" +
          '<input class="input mono" name="code" maxlength="6" placeholder="123456" value="' + esc(js.smsCode) + '"/>' +
          '<div class="flex gap-2">' +
          '<button type="submit" class="btn btn-primary btn-pill flex-1" ' + (js.smsLocked ? "disabled" : "") + '>Verify code</button>' +
          '<button type="button" class="btn btn-outline btn-sm" data-act="join-fill-dev-sms">Fill dev code</button>' +
          "</div>" +
          '<button type="button" class="btn btn-ghost btn-sm" data-act="join-phone-back">Change number</button>' +
          "</form>";
      } else {
        content = renderProfileStepForm("phone", js);
      }
    } else if (tab === "agent") {
      content =
        '<div class="flex-col gap-3">' +
        '<div class="alert-box info">Agents never receive your email, phone number, or sign-in codes. Connect via OAuth 2.1 or /link after signing in.</div>' +
        '<div class="host-grid">' +
        D.AI_HOSTS.map(function (h) {
          return '<button type="button" class="host-btn" data-act="launch-host" data-host="' + esc(h.id) + '"><span class="fw-700 fs-12">' + esc(h.name) + '</span><span class="fs-12 text-muted">' + esc(h.status) + "</span></button>";
        }).join("") +
        "</div>" +
        '<div class="code-block">' + esc(D.SKILL_PROMPT) + "</div>" +
        '<div class="flex gap-2">' +
        '<button type="button" class="btn btn-primary btn-sm btn-pill flex-1" data-act="copy-skill">Copy SKILL.md prompt</button>' +
        '<button type="button" class="btn btn-outline btn-sm btn-pill" data-act="set-join-tab" data-tab="email">Continue with Email</button>' +
        "</div></div>";
    } else {
      content =
        '<form class="flex-col gap-3" data-form="join-reviewer">' +
        '<div class="alert-box warn">Reviewer sign-in is strictly for operator-flagged reviewer accounts (no 100 pts grant; SMS/delete disabled).</div>' +
        '<input class="input" name="username" required placeholder="Reviewer username (e.g. reviewer_appstore)"/>' +
        '<input class="input" type="password" name="password" required placeholder="Reviewer password"/>' +
        '<button type="submit" class="btn btn-primary btn-pill">Sign in as Reviewer</button>' +
        "</form>";
    }

    return (
      '<div class="modal-backdrop" data-act="close-join-backdrop" data-proto-id="join-sheet">' +
      '<div class="modal-card wide" onclick="event.stopPropagation()">' +
      '<div class="modal-head">' +
      '<div class="flex items-center gap-2">' + C.feedIconSvg("brand-icon-sm") + '<h2 class="modal-title">Join Feed</h2></div>' +
      '<button type="button" class="btn btn-ghost btn-icon" aria-label="Close" data-act="close-join">' + C.iconSvg("x", 18) + "</button>" +
      "</div>" +
      (state.pendingAction ? '<div class="alert-box info">Sign in to <strong>' + esc(state.pendingAction.label) + "</strong> — it will run automatically once you enter.</div>" : "") +
      (js.error ? '<div class="alert-box danger">' + esc(js.error) + "</div>" : "") +
      '<div class="underline-tabs">' +
      [["email", "Email"], ["phone", "Phone"], ["agent", "Connect Agent"]].map(function (t) {
        return '<button type="button" class="underline-tab compact ' + (tab === t[0] ? "active" : "") + '" data-act="set-join-tab" data-tab="' + t[0] + '">' + t[1] + "</button>";
      }).join("") +
      "</div>" +
      content +
      '<div class="flex justify-between items-center fs-12 text-muted" style="border-top:1px solid var(--border);padding-top:10px">' +
      "<span>Fixed 100 pts virtual capital · No cash value</span>" +
      '<button type="button" class="rail-link text-muted" data-act="set-join-tab" data-tab="' + (tab === "reviewer" ? "email" : "reviewer") + '">' + (tab === "reviewer" ? "Back to Email" : "Reviewer sign-in") + "</button>" +
      "</div></div></div>"
    );
  }

  function renderProfileStepForm(door, js) {
    return (
      '<form class="flex-col gap-3" data-form="join-complete-profile" data-door="' + door + '">' +
      '<div class="fw-700">Finish creating your account</div>' +
      '<input class="input" name="username" required placeholder="Username (e.g. alpha_trader)" value="' + esc(js.profileUsername) + '"/>' +
      '<input class="input" name="displayName" placeholder="Display name (optional)" value="' + esc(js.profileDisplay) + '"/>' +
      '<label class="flex items-center gap-2 fs-13"><input type="checkbox" name="age18" required/> I attest that I am at least 18 years old.</label>' +
      '<label class="flex items-center gap-2 fs-13"><input type="checkbox" name="terms" required/> I accept the Terms &amp; acknowledge points are virtual with no cash value.</label>' +
      '<button type="submit" class="btn btn-primary btn-pill">Claim 100 pts &amp; enter</button>' +
      "</form>"
    );
  }

  function renderModal(state) {
    var m = state.modal;
    if (!m) return "";
    var inner = "";

    if (m.type === "compose") {
      var qp = m.payload && m.payload.quoteId ? state.posts.find(function (p) { return p.id === m.payload.quoteId; }) : null;
      var txt = (m.payload && m.payload.draft) || "";
      inner =
        '<div class="modal-head"><h2 class="modal-title">' + (qp ? "Quote post" : "Compose post") + '</h2><button type="button" class="btn btn-ghost btn-icon" data-act="close-modal">' + C.iconSvg("x", 18) + "</button></div>" +
        '<form class="flex-col gap-3" data-form="modal-post" data-quote="' + esc(qp ? qp.id : "") + '">' +
        '<textarea class="textarea" name="body" rows="4" placeholder="What\'s happening?">' + esc(txt) + "</textarea>" +
        (qp ? '<div class="quote-embed"><div class="fs-12 fw-700">@' + esc(qp.author) + '</div><div class="fs-13 text-muted">' + esc(qp.text) + "</div></div>" : "") +
        '<div class="flex items-center justify-between">' +
        '<span class="fs-12 text-muted">' + (state.agentGrant ? "Attribution: web (agent via " + esc(state.agentGrant.clientName) + " uses MCP)" : "280 char limit") + "</span>" +
        '<div class="flex items-center gap-3">' + C.renderCharRing(txt.length, E.MAX_POST_CHARS) + '<button type="submit" class="btn btn-primary btn-pill" ' + (txt.trim().length === 0 || txt.length > E.MAX_POST_CHARS ? "disabled" : "") + ">Post</button></div>" +
        "</div></form>";
    } else if (m.type === "tradeConfirm") {
      var p = m.payload;
      inner =
        '<div class="modal-head"><h2 class="modal-title">' + esc(p.title) + '</h2><button type="button" class="btn btn-ghost btn-icon" data-act="close-modal">' + C.iconSvg("x", 18) + "</button></div>" +
        '<div class="summary-box">' +
        p.lines.map(function (ln) {
          return '<div class="summary-line"><span class="k">' + esc(ln[0]) + '</span><span class="v">' + esc(ln[1]) + "</span></div>";
        }).join("") +
        "</div>" +
        (p.warnings && p.warnings.length
          ? p.warnings.map(function (w) { return '<div class="alert-box warn">' + C.iconSvg("alert", 15) + "<span>" + esc(w) + "</span></div>"; }).join("")
          : "") +
        '<div class="fs-12 text-muted">Virtual points with no cash value. All trades incur a 0.1% round-up fee.</div>' +
        '<div class="flex gap-2"><button type="button" class="btn btn-outline flex-1" data-act="close-modal">Cancel</button><button type="button" class="btn btn-primary flex-1" data-act="execute-confirmed-trade">Confirm Trade</button></div>';
    } else if (m.type === "rules") {
      var pred = state.predictions.find(function (x) { return x.id === m.payload.id; });
      inner =
        '<div class="modal-head"><h2 class="modal-title">Resolution Rules</h2><button type="button" class="btn btn-ghost btn-icon" data-act="close-modal">' + C.iconSvg("x", 18) + "</button></div>" +
        '<div class="fw-700">' + esc(pred.question) + "</div>" +
        '<p class="fs-13 text-muted" style="margin:0">' + esc(pred.criteria) + "</p>" +
        '<div class="summary-box"><div class="summary-line"><span class="k">Phase</span><span class="v">' + esc(pred.phase) + '</span></div><div class="summary-line"><span class="k">Settlement</span><span class="v">1.00 pt / winning share (or cost-basis refund if Cancelled)</span></div></div>' +
        (pred.articleId ? '<button type="button" class="btn btn-outline btn-sm" data-act="open-article" data-id="' + esc(pred.articleId) + '">View Resolution Article</button>' : "") +
        '<button type="button" class="btn btn-primary btn-pill" data-act="close-modal">Close</button>';
    } else if (m.type === "tutorial") {
      var step = m.payload.step || 0;
      var steps = [
        ["1/4 Pick a Market", "Browse 20x Perpetuals (driven by NPC spot trades) or 10 rolling Prediction Markets (15m to 3d)."],
        ["2/4 Read Chart & News", "Combine live probability/mark charts with Breaking News and NPC alpha room clues before sizing."],
        ["3/4 Place Trade & Manage Risk", "All trades pay a 0.1% round-up fee. Watch 2.5% maintenance liquidation on perps and 20% max odds move on predictions."],
        ["4/4 Track Portfolio & Leaderboard", "Starting capital is fixed at 100 pts with zero refills. Climb the leaderboard by net profit."],
      ];
      inner =
        '<div class="modal-head"><h2 class="modal-title">' + steps[step][0] + '</h2><button type="button" class="btn btn-ghost btn-icon" data-act="close-modal">' + C.iconSvg("x", 18) + "</button></div>" +
        '<p class="fs-14 text-muted" style="margin:0">' + steps[step][1] + "</p>" +
        '<div class="flex items-center justify-between">' +
        '<div class="flex gap-1">' + [0, 1, 2, 3].map(function (i) {
          return '<span style="width:8px;height:8px;border-radius:999px;background:' + (i === step ? "var(--feed-brand)" : "var(--border)") + '"></span>';
        }).join("") + "</div>" +
        '<div class="flex gap-2">' +
        (step > 0 ? '<button type="button" class="btn btn-outline btn-sm" data-act="tutorial-step" data-step="' + (step - 1) + '">Back</button>' : "") +
        (step < 3 ? '<button type="button" class="btn btn-primary btn-sm" data-act="tutorial-step" data-step="' + (step + 1) + '">Next</button>' : '<button type="button" class="btn btn-primary btn-sm" data-act="close-modal">Done</button>') +
        "</div></div>";
    } else if (m.type === "report") {
      var cat = m.payload.category || "Spam";
      inner =
        '<div class="modal-head"><h2 class="modal-title">Report ' + esc(m.payload.label) + '</h2><button type="button" class="btn btn-ghost btn-icon" data-act="close-modal">' + C.iconSvg("x", 18) + "</button></div>" +
        '<form class="flex-col gap-3" data-form="submit-report">' +
        '<div class="flex gap-2 wrap">' +
        ["Spam", "Harassment", "Impersonation", "OtherViolation"].map(function (c) {
          return '<button type="button" class="proto-chip ' + (cat === c ? "active" : "") + '" data-act="set-report-cat" data-cat="' + c + '">' + c + "</button>";
        }).join("") +
        "</div>" +
        '<textarea class="textarea" name="reason" rows="3" required placeholder="Describe what happened…"></textarea>' +
        '<div class="flex gap-2"><button type="button" class="btn btn-outline flex-1" data-act="close-modal">Cancel</button><button type="submit" class="btn btn-danger flex-1">Submit report</button></div>' +
        "</form>";
    } else if (m.type === "confirm") {
      inner =
        '<div class="modal-head"><h2 class="modal-title">' + esc(m.payload.title) + '</h2><button type="button" class="btn btn-ghost btn-icon" data-act="close-modal">' + C.iconSvg("x", 18) + "</button></div>" +
        '<p class="fs-13 text-muted" style="margin:0">' + esc(m.payload.body) + "</p>" +
        '<div class="flex gap-2"><button type="button" class="btn btn-outline flex-1" data-act="close-modal">Cancel</button><button type="button" class="btn ' + (m.payload.destructive ? "btn-danger" : "btn-primary") + ' flex-1" data-act="run-confirm">' + esc(m.payload.cta || "Confirm") + "</button></div>";
    } else if (m.type === "newDm") {
      inner =
        '<div class="modal-head"><h2 class="modal-title">New direct message</h2><button type="button" class="btn btn-ghost btn-icon" data-act="close-modal">' + C.iconSvg("x", 18) + "</button></div>" +
        '<form class="flex-col gap-3" data-form="create-dm">' +
        '<input class="input" name="handle" required placeholder="@handle (e.g. zoe_tape or saima)"/>' +
        '<div class="flex gap-2"><button type="button" class="btn btn-outline flex-1" data-act="close-modal">Cancel</button><button type="submit" class="btn btn-primary flex-1">Start chat</button></div>' +
        "</form>";
    } else if (m.type === "newGroup") {
      inner =
        '<div class="modal-head"><h2 class="modal-title">New group chat</h2><button type="button" class="btn btn-ghost btn-icon" data-act="close-modal">' + C.iconSvg("x", 18) + "</button></div>" +
        '<form class="flex-col gap-3" data-form="create-group">' +
        '<input class="input" name="title" required placeholder="Group name (e.g. Macro Catalysts)"/>' +
        '<input class="input" name="members" placeholder="Comma handles (e.g. alex_quant, zoe_tape)"/>' +
        '<div class="fs-12 text-muted">Note: UserGroup owners cannot leave without transferring ownership first.</div>' +
        '<div class="flex gap-2"><button type="button" class="btn btn-outline flex-1" data-act="close-modal">Cancel</button><button type="submit" class="btn btn-primary flex-1">Create group</button></div>' +
        "</form>";
    } else if (m.type === "groupManage") {
      var ch = state.chats.find(function (x) { return x.id === m.payload.id; });
      if (!ch) return "";
      var isOwner = ch.ownerHandle === state.viewerHandle;
      inner =
        '<div class="modal-head"><h2 class="modal-title">Manage ' + esc(ch.title) + '</h2><button type="button" class="btn btn-ghost btn-icon" data-act="close-modal">' + C.iconSvg("x", 18) + "</button></div>" +
        '<div class="fs-12 text-muted">Type: ' + esc(ch.kind) + " · " + ch.members.length + " members</div>" +
        '<div class="flex-col gap-2">' +
        ch.members.map(function (mh) {
          return '<div class="flex items-center justify-between"><span>@' + esc(mh) + (mh === ch.ownerHandle ? ' <span class="badge badge-brand">Owner</span>' : "") + "</span>" +
            (isOwner && mh !== state.viewerHandle
              ? '<button type="button" class="btn btn-outline btn-sm" data-act="transfer-owner" data-chat="' + esc(ch.id) + '" data-handle="' + esc(mh) + '">Transfer owner</button>'
              : "") +
            "</div>";
        }).join("") +
        "</div>" +
        (isOwner
          ? '<div class="alert-box info">As group owner, transfer ownership before leaving.</div>'
          : '<button type="button" class="btn btn-danger btn-sm" data-act="leave-group" data-chat="' + esc(ch.id) + '">Leave group</button>') +
        '<button type="button" class="btn btn-outline" data-act="close-modal">Done</button>';
    } else if (m.type === "followList") {
      var handles = m.payload.kind === "Following" ? state.following : ["alex_quant", "zoe_tape", "saima"];
      inner =
        '<div class="modal-head"><h2 class="modal-title">' + esc(m.payload.kind) + " · @" + esc(m.payload.handle) + '</h2><button type="button" class="btn btn-ghost btn-icon" data-act="close-modal">' + C.iconSvg("x", 18) + "</button></div>" +
        handles.map(function (h) {
          var a = state.accounts[h] || { handle: h, displayName: h };
          var flw = state.following.indexOf(h) !== -1;
          return '<div class="flex items-center justify-between gap-2"><button type="button" class="flex items-center gap-2" data-act="open-profile" data-handle="' + esc(h) + '">' + V.avatarHtml(a, "avatar-sm") + '<span><strong class="fs-13">' + esc(a.displayName) + '</strong> <span class="fs-12 text-muted">@' + esc(h) + "</span></span></button>" +
            (h !== state.viewerHandle ? '<button type="button" class="btn btn-sm btn-pill ' + (flw ? "btn-outline" : "btn-primary") + '" data-act="toggle-follow" data-handle="' + esc(h) + '">' + (flw ? "Following" : "Follow") + "</button>" : "") +
            "</div>";
        }).join("");
    } else if (m.type === "editProfile") {
      var me = state.accounts[state.viewerHandle];
      inner =
        '<div class="modal-head"><h2 class="modal-title">Edit profile</h2><button type="button" class="btn btn-ghost btn-icon" data-act="close-modal">' + C.iconSvg("x", 18) + "</button></div>" +
        '<form class="flex-col gap-3" data-form="save-profile">' +
        '<label class="fs-12 fw-700">Display Name</label><input class="input" name="displayName" maxlength="60" value="' + esc(me.displayName) + '"/>' +
        '<label class="fs-12 fw-700">Bio</label><textarea class="textarea" name="bio" rows="3" maxlength="280">' + esc(me.bio) + "</textarea>" +
        '<button type="submit" class="btn btn-primary btn-pill">Save changes</button>' +
        "</form>";
    }

    return (
      '<div class="modal-backdrop" data-act="close-modal" data-proto-id="modal-' + esc(m.type) + '">' +
      '<div class="modal-card" onclick="event.stopPropagation()">' + inner + "</div></div>"
    );
  }

  function renderMobileDrawer(state) {
    if (!state.mobileDrawerOpen) return "";
    var viewer = state.signedIn ? state.accounts[state.viewerHandle] : null;
    var isGame = state.uiMode === "GameMode";
    return (
      '<div class="sheet-left" data-act="close-mobile-drawer" data-proto-id="mobile-drawer">' +
      '<div class="sheet-panel" onclick="event.stopPropagation()">' +
      '<div class="flex items-center justify-between">' +
      (viewer
        ? '<div class="flex items-center gap-2">' + V.avatarHtml(viewer, "avatar-md") + '<div><div class="fw-700">' + esc(viewer.displayName) + '</div><div class="fs-12 text-muted">@' + esc(viewer.handle) + "</div></div></div>"
        : C.feedFullLogoSvg("brand-logo-full")) +
      '<button type="button" class="btn btn-ghost btn-icon" data-act="close-mobile-drawer">' + C.iconSvg("x", 18) + "</button>" +
      "</div>" +
      (viewer && isGame ? '<div class="mono fw-700">' + E.formatPts(state.cashCents) + "</div>" : "") +
      '<div class="flex-col gap-1">' +
      (viewer ? '<button type="button" class="dropdown-item" data-act="nav" data-route="Profile">' + C.iconSvg("profile", 16) + " Profile</button>" : "") +
      (isGame ? '<button type="button" class="dropdown-item" data-act="nav" data-route="Leaderboard">' + C.iconSvg("leaderboard", 16) + " Leaderboard</button>" : "") +
      (isGame ? '<button type="button" class="dropdown-item" data-act="nav" data-route="Wallet">' + C.iconSvg("wallet", 16) + " Wallet</button>" : "") +
      (viewer ? '<button type="button" class="dropdown-item" data-act="nav" data-route="Settings">' + C.iconSvg("settings", 16) + " Settings</button>" : "") +
      '<button type="button" class="dropdown-item" data-act="nav" data-route="HowToPlay">' + C.iconSvg("help", 16) + " How to Play</button>" +
      (viewer && state.isAdmin ? '<button type="button" class="dropdown-item" data-act="nav" data-route="Admin">' + C.iconSvg("shield", 16) + " Admin console</button>" : "") +
      "</div>" +
      '<div class="flex-col gap-2" style="border-top:1px solid var(--border);padding-top:12px">' +
      '<span class="fs-12 fw-700 text-muted">Appearance</span>' +
      '<div class="flex gap-2">' +
      '<button type="button" class="btn btn-sm flex-1 ' + (state.theme === "dark" ? "btn-primary" : "btn-outline") + '" data-act="set-theme" data-theme="dark">Dark</button>' +
      '<button type="button" class="btn btn-sm flex-1 ' + (state.theme === "light" ? "btn-primary" : "btn-outline") + '" data-act="set-theme" data-theme="light">Light</button>' +
      "</div></div>" +
      '<div style="margin-top:auto">' +
      (viewer
        ? '<button type="button" class="btn btn-outline btn-full" data-act="sign-out">Sign out</button>'
        : '<button type="button" class="btn btn-primary btn-pill btn-full" data-act="open-join" data-tab="email">Sign in</button>') +
      "</div></div></div>"
    );
  }

  function renderScenarioDock(state) {
    return (
      '<div class="proto-dock" data-proto-id="prototype-scenario-dock">' +
      (state.protoBarOpen
        ? '<div class="proto-panel">' +
          '<div class="flex items-center justify-between"><span class="fw-700">Feed Prototype Controls</span><button type="button" class="btn btn-ghost btn-icon" data-act="toggle-proto-bar">' + C.iconSvg("x", 15) + "</button></div>" +
          '<div class="proto-group"><span class="proto-label">Spec Scenarios</span><div class="proto-chips">' +
          [
            ["signed-in", "Signed-in Player"],
            ["visitor", "Logged-Out Visitor"],
            ["visitor-banner", "Delayed Banner"],
            ["broke", "Broke (0 pts)"],
            ["near-liq", "20x Near Liq"],
            ["social-at-risk", "Social + At-Risk"],
          ].map(function (s) {
            return '<button type="button" class="proto-chip" data-act="scenario" data-preset="' + s[0] + '">' + s[1] + "</button>";
          }).join("") +
          "</div></div>" +
          '<div class="proto-group"><span class="proto-label">UI State</span><div class="proto-chips">' +
          ["happy", "loading", "empty", "error"].map(function (vs) {
            return '<button type="button" class="proto-chip ' + (state.viewState === vs ? "active" : "") + '" data-act="set-view-state" data-vs="' + vs + '">' + vs + "</button>";
          }).join("") +
          "</div></div>" +
          '<div class="proto-group"><span class="proto-label">Theme &amp; Mode</span><div class="proto-chips">' +
          '<button type="button" class="proto-chip ' + (state.theme === "dark" ? "active" : "") + '" data-act="set-theme" data-theme="dark">Dark</button>' +
          '<button type="button" class="proto-chip ' + (state.theme === "light" ? "active" : "") + '" data-act="set-theme" data-theme="light">Light</button>' +
          '<button type="button" class="proto-chip ' + (state.uiMode === "GameMode" ? "active" : "") + '" data-act="set-mode" data-mode="GameMode">GameMode</button>' +
          '<button type="button" class="proto-chip ' + (state.uiMode === "SocialMode" ? "active" : "") + '" data-act="set-mode" data-mode="SocialMode">SocialMode</button>' +
          "</div></div>" +
          '<div class="proto-group"><span class="proto-label">Jump to Auth / Pairing / Admin</span><div class="proto-chips">' +
          '<button type="button" class="proto-chip" data-act="open-join" data-tab="email">JoinSheet</button>' +
          '<button type="button" class="proto-chip" data-act="nav" data-route="Link">/link</button>' +
          '<button type="button" class="proto-chip" data-act="nav" data-route="OAuthConsent">/oauth/authorize</button>' +
          '<button type="button" class="proto-chip" data-act="nav" data-route="AuthEmail">/auth/email</button>' +
          '<button type="button" class="proto-chip" data-act="nav" data-route="Admin">/admin</button>' +
          '<button type="button" class="proto-chip" data-act="open-tutorial">Tutorial</button>' +
          "</div></div>" +
          '<div class="proto-group"><span class="proto-label">Sibling Prototype Pages</span><div class="proto-chips">' +
          '<a class="proto-chip" href="./index.html">index.html</a>' +
          '<a class="proto-chip" href="./markets.html">markets.html</a>' +
          '<a class="proto-chip" href="./terminal.html">terminal.html</a>' +
          '<a class="proto-chip" href="./wallet.html">wallet.html</a>' +
          '<a class="proto-chip" href="./chats.html">chats.html</a>' +
          '<a class="proto-chip" href="./settings.html">settings.html</a>' +
          '<a class="proto-chip" href="./admin.html">admin.html</a>' +
          "</div></div></div>"
        : "") +
      '<button type="button" class="proto-toggle-pill" data-act="toggle-proto-bar">' +
      C.iconSvg("sliders", 14) +
      "<span>Prototype: " + (state.signedIn ? "@" + esc(state.viewerHandle) : "Visitor") + " · " + (state.uiMode === "GameMode" ? "Game" : "Social") + " · " + state.theme + "</span>" +
      "</button></div>"
    );
  }

  function renderActiveScreen(state) {
    switch (state.route) {
      case "Home": return V.renderHome(state);
      case "PostDetail": return V.renderPostDetail(state);
      case "Explore": return V.renderExplore(state);
      case "Article": return V.renderArticleDetail(state);
      case "Markets": return state.uiMode === "SocialMode" ? V.renderHome(state) : V.renderMarkets(state);
      case "Terminal": return state.uiMode === "SocialMode" ? V.renderHome(state) : V.renderTerminal(state);
      case "Wallet": return state.uiMode === "SocialMode" ? V.renderHome(state) : V.renderWallet(state);
      case "Leaderboard": return state.uiMode === "SocialMode" ? V.renderHome(state) : V.renderLeaderboard(state);
      case "Chats": return V.renderChats(state);
      case "Notifications": return V.renderNotifications(state);
      case "Profile": return V.renderProfile(state);
      case "Settings": return V.renderSettings(state);
      case "HowToPlay": return V.renderHowToPlay(state);
      case "Link": return V.renderLinkScreen(state);
      case "OAuthConsent": return V.renderOAuthConsent(state);
      case "AuthEmail": return V.renderAuthEmail(state);
      case "Admin": return V.renderAdmin(state);
      default: return V.renderHome(state);
    }
  }

  function renderApp(state) {
    document.documentElement.className = state.theme === "light" ? "light" : "dark";
    var isSocial = state.uiMode === "SocialMode";
    var isWide = Boolean(WIDE_ROUTES[state.route]) && !(isSocial && (state.route === "Markets" || state.route === "Terminal" || state.route === "Wallet" || state.route === "Leaderboard"));
    var visibleNav = NAV_ITEMS.filter(function (n) {
      return (!n.authOnly || state.signedIn) && (!n.gameOnly || !isSocial);
    });
    var mobileNav = visibleNav.filter(function (n) { return n.mobile; }).slice(0, 5);
    var unreadNotifs = E.visibleUnreadNotifCount(state);
    var unreadChats = E.visibleUnreadChatCount(state);
    var viewer = state.signedIn ? state.accounts[state.viewerHandle] : null;
    var balancePts = viewer && !isSocial ? E.formatPts(state.cashCents) : "";
    var showAtRisk = isSocial && state.signedIn && E.hasAtRiskOpenPositions(state);
    var showBanner = E.showVisitorBanner(state);

    var badgeFor = function (id) {
      var n = id === "Notifications" ? unreadNotifs : id === "Chats" ? unreadChats : 0;
      return n > 0 ? '<span class="unread-dot">' + (n > 99 ? "99+" : n) + "</span>" : "";
    };

    var leftRail =
      '<aside class="left-rail" aria-label="Primary sidebar" data-proto-id="left-rail">' +
      '<div class="rail-top">' +
      '<button type="button" class="brand-btn" aria-label="Feed Home" data-act="nav" data-route="Home">' +
      C.feedIconSvg("brand-icon-sm") + C.feedFullLogoSvg("brand-logo-full") +
      "</button>" +
      '<nav class="rail-nav" aria-label="Primary">' +
      visibleNav.map(function (item) {
        var active = state.route === item.id || (item.id === "Markets" && state.route === "Terminal");
        return (
          '<button type="button" class="nav-item ' + (active ? "active" : "") + '" aria-current="' + (active ? "page" : "false") + '" data-act="nav" data-route="' + item.id + '" data-proto-id="nav-' + item.id.toLowerCase() + '">' +
          '<span class="nav-icon-wrap">' + renderNavIcon(item.id, active) + badgeFor(item.id) + "</span>" +
          '<span class="nav-label">' + item.label + "</span>" +
          "</button>"
        );
      }).join("") +
      "</nav>" +
      '<button type="button" class="rail-post-btn" aria-label="Post" data-act="open-compose" data-proto-id="rail-post-btn">' +
      '<span class="post-icon-only">' + C.iconSvg("pen", 20) + "</span>" +
      '<span class="post-label">Post</span>' +
      "</button>" +
      "</div>" +
      '<div class="rail-bottom">' +
      '<div class="rail-mode-wrap flex-col gap-2" data-proto-id="mode-control">' +
      '<div class="mode-toggle" role="group" aria-label="Game or Social mode">' +
      '<button type="button" class="mode-btn ' + (!isSocial ? "game-active" : "") + '" data-act="set-mode" data-mode="GameMode">Game</button>' +
      '<button type="button" class="mode-btn ' + (isSocial ? "active" : "") + '" data-act="set-mode" data-mode="SocialMode">Social</button>' +
      "</div>" +
      (showAtRisk
        ? '<button type="button" class="at-risk-pill" data-act="set-mode" data-mode="GameMode" data-proto-id="at-risk-notice"><span>Open positions active</span><span style="text-decoration:underline">Game</span></button>'
        : "") +
      "</div>" +
      (viewer
        ? '<div class="rail-user-wrap">' +
          '<button type="button" class="rail-user-btn" aria-label="Account menu" data-act="toggle-user-menu" data-proto-id="account-menu-trigger">' +
          '<span class="flex items-center gap-2 min-w-0">' +
          V.avatarHtml(viewer, "avatar-sm") +
          '<span class="rail-user-meta"><span class="rail-user-name">' + esc(viewer.displayName) + '</span><span class="rail-user-sub">@' + esc(viewer.handle) + (balancePts ? " · " + balancePts : "") + "</span></span>" +
          "</span>" +
          '<span class="rail-user-more text-muted">' + C.iconSvg("more", 16) + "</span>" +
          "</button>" +
          (state.userMenuOpen
            ? '<div class="dropdown-menu" data-proto-id="account-menu">' +
              '<button type="button" class="dropdown-item" data-act="open-profile" data-handle="' + esc(viewer.handle) + '">' + C.iconSvg("profile", 15) + " Profile (@" + esc(viewer.handle) + ")</button>" +
              '<button type="button" class="dropdown-item" data-act="nav" data-route="Settings">' + C.iconSvg("settings", 15) + " Settings</button>" +
              '<button type="button" class="dropdown-item" data-act="nav" data-route="HowToPlay">' + C.iconSvg("help", 15) + " How to Play</button>" +
              '<button type="button" class="dropdown-item" data-act="toggle-theme">' + C.iconSvg(state.theme === "dark" ? "moon" : "sun", 15) + " Theme: " + (state.theme === "dark" ? "Dark" : "Light") + "</button>" +
              (state.isAdmin ? '<button type="button" class="dropdown-item" data-act="nav" data-route="Admin">' + C.iconSvg("shield", 15) + " Admin console</button>" : "") +
              '<div class="dropdown-sep"></div>' +
              '<button type="button" class="dropdown-item destructive" data-act="sign-out">' + C.iconSvg("logout", 15) + " Sign out @" + esc(viewer.handle) + "</button>" +
              "</div>"
            : "") +
          "</div>"
        : '<button type="button" class="btn btn-primary btn-pill btn-full" data-act="open-join" data-tab="email" data-proto-id="rail-signin-btn">Sign in</button>') +
      "</div></aside>";

    var mobileHeader =
      '<header class="mobile-header" data-proto-id="mobile-header">' +
      '<div class="flex items-center gap-2">' +
      '<button type="button" aria-label="Open menu" data-act="open-mobile-drawer">' +
      (viewer ? V.avatarHtml(viewer, "avatar-sm") : C.feedIconSvg("brand-icon-sm")) +
      "</button>" +
      '<span class="fw-700">' + esc(state.route) + "</span>" +
      "</div>" +
      '<div class="flex items-center gap-2">' +
      (balancePts ? '<span class="badge badge-outline mono">' + balancePts + "</span>" : "") +
      '<div class="mode-toggle compact">' +
      '<button type="button" class="mode-btn ' + (!isSocial ? "game-active" : "") + '" data-act="set-mode" data-mode="GameMode">Game</button>' +
      '<button type="button" class="mode-btn ' + (isSocial ? "active" : "") + '" data-act="set-mode" data-mode="SocialMode">Social</button>' +
      "</div>" +
      (!viewer ? '<button type="button" class="btn btn-primary btn-sm btn-pill" data-act="open-join" data-tab="email">Sign in</button>' : "") +
      "</div></header>";

    var visitorBanner = showBanner
      ? '<div class="visitor-banner" data-proto-id="visitor-banner">' +
        '<div><div class="fw-700 fs-14">Don\'t miss what\'s happening</div><div class="fs-12 text-muted">Join Feed to post, follow, and trade live.</div></div>' +
        '<div class="flex items-center gap-2">' +
        '<button type="button" class="btn btn-primary btn-sm btn-pill" data-act="open-join" data-tab="email">Sign in</button>' +
        '<button type="button" class="btn btn-outline btn-sm btn-pill" data-act="open-join" data-tab="agent">Connect AI</button>' +
        '<button type="button" class="btn btn-ghost btn-icon" aria-label="Dismiss" data-act="dismiss-banner">' + C.iconSvg("x", 15) + "</button>" +
        "</div></div>"
      : "";

    var mobileBar =
      '<nav class="mobile-nav" aria-label="Mobile navigation" data-proto-id="mobile-nav">' +
      mobileNav.map(function (item) {
        var active = state.route === item.id;
        return '<button type="button" class="mobile-nav-btn ' + (active ? "active" : "") + '" data-act="nav" data-route="' + item.id + '"><span class="nav-icon-wrap">' + renderNavIcon(item.id, active) + badgeFor(item.id) + "</span><span>" + item.label + "</span></button>";
      }).join("") +
      "</nav>" +
      (state.route === "Home" ? '<button type="button" class="mobile-fab" aria-label="Compose" data-act="open-compose">' + C.iconSvg("pen", 20) + "</button>" : "");

    var toastsHtml = state.toasts.length
      ? '<div class="toast-viewport" data-proto-id="toast-viewport">' +
        state.toasts.map(function (t) {
          return '<div class="toast-item ' + esc(t.tone) + '"><div><div class="fw-700">' + esc(t.message) + "</div>" + (t.description ? '<div class="fs-12 text-muted">' + esc(t.description) + "</div>" : "") + '</div><button type="button" class="btn btn-ghost btn-icon" data-act="dismiss-toast" data-id="' + esc(t.id) + '">' + C.iconSvg("x", 14) + "</button></div>";
        }).join("") +
        "</div>"
      : "";

    var root = document.getElementById("app");
    root.innerHTML =
      '<div class="app-shell">' +
      '<div class="shell-inner ' + (isWide ? "layout-wide" : "layout-social") + '">' +
      leftRail +
      '<div class="center-col">' +
      mobileHeader +
      '<main class="flex-1 flex-col">' + renderActiveScreen(state) + "</main>" +
      visitorBanner +
      "</div>" +
      (!isWide ? V.renderRightRail(state) : "") +
      "</div>" +
      mobileBar +
      toastsHtml +
      renderJoinSheet(state) +
      renderModal(state) +
      renderMobileDrawer(state) +
      renderScenarioDock(state) +
      "</div>";
  }

  // ==================== CONTROLLER & HASH ROUTER ====================
  function parseHash(state) {
    var h = (window.location.hash || "").replace(/^#/, "");
    if (!h) return;
    var parts = h.split("/");
    var head = parts[0];
    if (head === "home") { state.route = "Home"; }
    else if (head === "explore") { state.route = "Explore"; }
    else if (head === "article" && parts[1]) { state.route = "Article"; state.routeParam = decodeURIComponent(parts[1]); }
    else if (head === "post" && parts[1]) { state.route = "PostDetail"; state.routeParam = decodeURIComponent(parts[1]); }
    else if (head === "markets" && parts[1] === "perps" && parts[2]) { state.route = "Terminal"; state.terminalKind = "perp"; state.terminalId = decodeURIComponent(parts[2]).toUpperCase(); }
    else if (head === "markets" && parts[1] === "predictions" && parts[2]) { state.route = "Terminal"; state.terminalKind = "prediction"; state.terminalId = decodeURIComponent(parts[2]); }
    else if (head === "markets") { state.route = "Markets"; }
    else if (head === "wallet") { state.route = "Wallet"; }
    else if (head === "leaderboard") { state.route = "Leaderboard"; }
    else if (head === "chats") { state.route = "Chats"; }
    else if (head === "notifications") { state.route = "Notifications"; }
    else if (head === "u" && parts[1]) { state.route = "Profile"; state.profileHandle = decodeURIComponent(parts[1]); }
    else if (head === "profile") { state.route = "Profile"; state.profileHandle = state.viewerHandle; }
    else if (head === "settings") { state.route = "Settings"; if (parts[1]) state.settingsTab = parts[1]; }
    else if (head === "how-to-play") { state.route = "HowToPlay"; }
    else if (head === "link") { state.route = "Link"; }
    else if (head === "oauth") { state.route = "OAuthConsent"; }
    else if (head === "auth") { state.route = "AuthEmail"; }
    else if (head === "admin") { state.route = "Admin"; }
  }

  function setHash(hash) {
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
  }

  function boot() {
    var body = document.body;
    var initRoute = body.getAttribute("data-initial-route") || "Home";
    var initKind = body.getAttribute("data-initial-terminal-kind");
    var initId = body.getAttribute("data-initial-terminal-id");
    var state = E.createInitialState(initRoute);
    if (initKind) state.terminalKind = initKind;
    if (initId) state.terminalId = initId;
    parseHash(state);

    var rerender = function () { renderApp(state); };
    var confirmedTradeFn = null;
    var confirmActionFn = null;

    window.addEventListener("hashchange", function () {
      parseHash(state);
      rerender();
    });

    function goRoute(route) {
      state.userMenuOpen = false;
      state.openPostMenuId = null;
      state.mobileDrawerOpen = false;
      if (!state.signedIn && (route === "Chats" || route === "Notifications" || route === "Settings" || route === "Admin")) {
        E.requireAuth(state, "open " + route, function () { state.route = route; rerender(); });
        rerender();
        return;
      }
      if (state.uiMode === "SocialMode" && (route === "Markets" || route === "Terminal" || route === "Wallet" || route === "Leaderboard")) {
        E.addToast(state, "Hidden in Social mode", "Switch to Game mode to access " + route + ".", "info");
        state.route = "Home";
        rerender();
        return;
      }
      if (!state.signedIn) state.itemsViewed += 1;
      state.route = route;
      if (route === "Profile") state.profileHandle = state.viewerHandle;
      var hashMap = {
        Home: "#home", Explore: "#explore", Markets: "#markets", Wallet: "#wallet",
        Leaderboard: "#leaderboard", Chats: "#chats", Notifications: "#notifications",
        Profile: "#profile", Settings: "#settings", HowToPlay: "#how-to-play",
        Link: "#link", OAuthConsent: "#oauth/authorize", AuthEmail: "#auth/email", Admin: "#admin",
      };
      if (hashMap[route]) setHash(hashMap[route]);
      rerender();
    }

    document.addEventListener("click", function (ev) {
      var el = ev.target.closest("[data-act]");
      if (!el) {
        if (state.userMenuOpen || state.openPostMenuId) {
          state.userMenuOpen = false;
          state.openPostMenuId = null;
          rerender();
        }
        return;
      }
      var act = el.getAttribute("data-act");

      if (act === "nav") { goRoute(el.getAttribute("data-route")); return; }
      if (act === "set-mode") { E.setUiMode(state, el.getAttribute("data-mode")); rerender(); return; }
      if (act === "set-theme") { state.theme = el.getAttribute("data-theme"); rerender(); return; }
      if (act === "toggle-theme") { state.theme = state.theme === "dark" ? "light" : "dark"; state.userMenuOpen = false; rerender(); return; }
      if (act === "toggle-user-menu") { state.userMenuOpen = !state.userMenuOpen; rerender(); return; }
      if (act === "toggle-post-menu") { var pid = el.getAttribute("data-id"); state.openPostMenuId = state.openPostMenuId === pid ? null : pid; rerender(); return; }
      if (act === "toggle-proto-bar") { state.protoBarOpen = !state.protoBarOpen; rerender(); return; }
      if (act === "set-view-state") { state.viewState = el.getAttribute("data-vs"); rerender(); return; }
      if (act === "scenario") { E.applyScenario(state, el.getAttribute("data-preset")); rerender(); return; }
      if (act === "dismiss-toast") { var tid = el.getAttribute("data-id"); state.toasts = state.toasts.filter(function (t) { return t.id !== tid; }); rerender(); return; }
      if (act === "dismiss-explainer") { state.explainerCardVisible = false; rerender(); return; }
      if (act === "dismiss-banner") { state.bannerDismissed = true; rerender(); return; }
      if (act === "open-mobile-drawer") { state.mobileDrawerOpen = true; rerender(); return; }
      if (act === "close-mobile-drawer") { state.mobileDrawerOpen = false; rerender(); return; }
      if (act === "close-modal") { state.modal = null; rerender(); return; }

      // Feed tabs
      if (act === "set-feed-tab") {
        var ftab = el.getAttribute("data-tab");
        if (!state.signedIn && ftab !== "Latest") {
          E.requireAuth(state, "view " + ftab + " feed", function () { state.feedTab = ftab; rerender(); });
          rerender();
          return;
        }
        state.feedTab = ftab;
        rerender();
        return;
      }

      if (act === "flush-new-posts") { state.pendingNewPostCount = 0; E.addToast(state, "Feed refreshed", "", "info"); rerender(); return; }

      // Post interactions
      if (act === "open-post") {
        state.route = "PostDetail";
        state.routeParam = el.getAttribute("data-id");
        state.openPostMenuId = null;
        if (!state.signedIn) state.itemsViewed += 1;
        setHash("#post/" + state.routeParam);
        rerender();
        return;
      }
      if (act === "set-reply-sort") { state.replySort = el.getAttribute("data-sort"); rerender(); return; }
      if (act === "like") {
        var lpid = el.getAttribute("data-id");
        E.requireAuth(state, "like this post", function () {
          var p = state.posts.find(function (x) { return x.id === lpid; });
          if (p) { p.liked = !p.liked; p.likes += p.liked ? 1 : -1; }
          rerender();
        });
        rerender();
        return;
      }
      if (act === "repost") {
        var rpid = el.getAttribute("data-id");
        E.requireAuth(state, "repost this post", function () {
          var p = state.posts.find(function (x) { return x.id === rpid; });
          if (p) { p.reposted = !p.reposted; p.reposts += p.reposted ? 1 : -1; }
          rerender();
        });
        rerender();
        return;
      }
      if (act === "open-compose") {
        var pre = el.getAttribute("data-prefill") || "";
        E.requireAuth(state, "compose a post", function () {
          state.modal = { type: "compose", payload: { draft: pre } };
          rerender();
        });
        rerender();
        return;
      }
      if (act === "open-quote") {
        var qid = el.getAttribute("data-id");
        E.requireAuth(state, "quote this post", function () {
          state.modal = { type: "compose", payload: { quoteId: qid, draft: "" } };
          rerender();
        });
        rerender();
        return;
      }
      if (act === "copy-post-link") {
        state.openPostMenuId = null;
        E.addToast(state, "Post link copied", "https://feed.fun/post/" + el.getAttribute("data-id"), "ok");
        rerender();
        return;
      }
      if (act === "open-delete-post") {
        var dpid = el.getAttribute("data-id");
        state.openPostMenuId = null;
        confirmActionFn = function () {
          var p = state.posts.find(function (x) { return x.id === dpid; });
          if (p) p.deleted = true;
          state.modal = null;
          E.addToast(state, "Post deleted", "Soft-deleted while preserving reply/quote graph.", "info");
          rerender();
        };
        state.modal = { type: "confirm", payload: { title: "Delete post?", body: "Soft-deletes this post. Replies and quotes referencing it will show 'This post is unavailable.'", cta: "Delete", destructive: true } };
        rerender();
        return;
      }

      // Profile / Follow / Moderation
      if (act === "open-profile") {
        state.route = "Profile";
        state.profileHandle = el.getAttribute("data-handle");
        state.userMenuOpen = false;
        state.modal = null;
        if (!state.signedIn) state.itemsViewed += 1;
        setHash("#u/" + state.profileHandle);
        rerender();
        return;
      }
      if (act === "set-profile-tab") { state.profileTab = el.getAttribute("data-tab"); rerender(); return; }
      if (act === "open-follow-list") { state.modal = { type: "followList", payload: { kind: el.getAttribute("data-kind"), handle: el.getAttribute("data-handle") } }; rerender(); return; }
      if (act === "open-edit-profile") { state.modal = { type: "editProfile", payload: {} }; rerender(); return; }
      if (act === "toggle-follow") {
        var fh = el.getAttribute("data-handle");
        state.openPostMenuId = null;
        E.requireAuth(state, "follow @" + fh, function () {
          if (state.blocked.indexOf(fh) !== -1) { E.addToast(state, "Blocked account", "Unblock @" + fh + " before following.", "warn"); return; }
          var idx = state.following.indexOf(fh);
          if (idx === -1) { state.following.push(fh); E.addToast(state, "Followed @" + fh, "", "ok"); }
          else { state.following.splice(idx, 1); E.addToast(state, "Unfollowed @" + fh, "", "info"); }
          rerender();
        });
        rerender();
        return;
      }
      if (act === "open-mute") {
        var mh = el.getAttribute("data-handle");
        state.openPostMenuId = null;
        confirmActionFn = function () {
          if (state.muted.indexOf(mh) === -1) state.muted.push(mh);
          state.modal = null;
          E.addToast(state, "Muted @" + mh, "Posts hidden without unfollowing.", "info");
          rerender();
        };
        state.modal = { type: "confirm", payload: { title: "Mute @" + mh + "?", body: "Hides @" + mh + "'s posts from your feed without removing follows.", cta: "Mute", destructive: false } };
        rerender();
        return;
      }
      if (act === "open-block") {
        var bh = el.getAttribute("data-handle");
        state.openPostMenuId = null;
        var alreadyB = state.blocked.indexOf(bh) !== -1;
        confirmActionFn = function () {
          if (alreadyB) {
            state.blocked = state.blocked.filter(function (x) { return x !== bh; });
            E.addToast(state, "Unblocked @" + bh, "", "info");
          } else {
            state.blocked.push(bh);
            state.following = state.following.filter(function (x) { return x !== bh; });
            E.addToast(state, "Blocked @" + bh, "Follows cleared both ways; posts, DMs, and notifications blocked.", "warn");
          }
          state.modal = null;
          rerender();
        };
        state.modal = { type: "confirm", payload: { title: (alreadyB ? "Unblock @" : "Block @") + bh + "?", body: alreadyB ? "Allow seeing posts and messages from @" + bh + " again." : "Atomically clears follows in both directions, hides posts and notifications, and blocks DMs/invites.", cta: alreadyB ? "Unblock" : "Block", destructive: !alreadyB } };
        rerender();
        return;
      }
      if (act === "unblock-now") { var ubh = el.getAttribute("data-handle"); state.blocked = state.blocked.filter(function (x) { return x !== ubh; }); E.addToast(state, "Unblocked @" + ubh, "", "info"); rerender(); return; }
      if (act === "unmute-now") { var umh = el.getAttribute("data-handle"); state.muted = state.muted.filter(function (x) { return x !== umh; }); E.addToast(state, "Unmuted @" + umh, "", "info"); rerender(); return; }
      if (act === "open-report") {
        state.openPostMenuId = null;
        state.modal = { type: "report", payload: { kind: el.getAttribute("data-kind"), target: el.getAttribute("data-target"), label: el.getAttribute("data-label"), category: "Spam" } };
        rerender();
        return;
      }
      if (act === "set-report-cat") { if (state.modal && state.modal.type === "report") state.modal.payload.category = el.getAttribute("data-cat"); rerender(); return; }
      if (act === "run-confirm") { if (typeof confirmActionFn === "function") confirmActionFn(); return; }

      // Explore & Article
      if (act === "set-explore-tab") { state.exploreTab = el.getAttribute("data-tab"); rerender(); return; }
      if (act === "open-explore-news") { state.route = "Explore"; state.exploreTab = "News"; state.exploreQuery = ""; setHash("#explore"); rerender(); return; }
      if (act === "open-tag") { state.route = "Explore"; state.activeTag = el.getAttribute("data-tag"); state.exploreQuery = state.activeTag; state.exploreTab = "Top"; setHash("#explore"); rerender(); return; }
      if (act === "clear-explore") { state.exploreQuery = ""; state.activeTag = null; state.exploreTab = "Trending"; rerender(); return; }
      if (act === "open-article") { state.route = "Article"; state.routeParam = el.getAttribute("data-id"); state.modal = null; setHash("#article/" + state.routeParam); rerender(); return; }

      // Markets & Terminal
      if (act === "set-markets-tab") { state.marketsTab = el.getAttribute("data-tab"); rerender(); return; }
      if (act === "set-pred-filter") { state.predFilter = el.getAttribute("data-filter"); rerender(); return; }
      if (act === "toggle-watchlist-only") { state.watchlistOnly = !state.watchlistOnly; rerender(); return; }
      if (act === "watch-org") { ev.stopPropagation(); var wt = el.getAttribute("data-ticker"); var o = state.orgs.find(function (x) { return x.ticker === wt; }); if (o) o.watched = !o.watched; rerender(); return; }
      if (act === "watch-pred") { ev.stopPropagation(); var wp = el.getAttribute("data-id"); var pr = state.predictions.find(function (x) { return x.id === wp; }); if (pr) pr.watched = !pr.watched; rerender(); return; }
      if (act === "open-perp") {
        if (state.uiMode === "SocialMode") return;
        state.route = "Terminal"; state.terminalKind = "perp"; state.terminalId = el.getAttribute("data-ticker"); state.terminalTab = "chart";
        setHash("#markets/perps/" + state.terminalId);
        rerender();
        return;
      }
      if (act === "open-pred" || act === "quick-pred") {
        if (state.uiMode === "SocialMode") return;
        state.route = "Terminal"; state.terminalKind = "prediction"; state.terminalId = el.getAttribute("data-id"); state.terminalTab = "chart";
        if (act === "quick-pred") { state.predOrder.action = "BUY"; state.predOrder.side = el.getAttribute("data-side"); }
        setHash("#markets/predictions/" + state.terminalId);
        rerender();
        return;
      }
      if (act === "set-term-tab") { state.terminalTab = el.getAttribute("data-tab"); rerender(); return; }
      if (act === "set-term-range") { state.terminalChartRange = el.getAttribute("data-range"); rerender(); return; }
      if (act === "set-perp-side") { state.perpOrder.side = el.getAttribute("data-side"); rerender(); return; }
      if (act === "set-perp-lev") { state.perpOrder.leverage = Number(el.getAttribute("data-lev")); rerender(); return; }
      if (act === "perp-pct") {
        var ppct = Number(el.getAttribute("data-pct"));
        var maxMargin = Math.floor((state.cashCents * 0.98) / 100);
        state.perpOrder.marginPts = String(Math.max(1, Math.floor((maxMargin * ppct) / 100)));
        rerender();
        return;
      }
      if (act === "set-rebalance-mode") { state.perpOrder.rebalanceMode = el.getAttribute("data-mode"); rerender(); return; }
      if (act === "set-pred-action") { state.predOrder.action = el.getAttribute("data-action"); rerender(); return; }
      if (act === "set-pred-side") { state.predOrder.side = el.getAttribute("data-side"); rerender(); return; }
      if (act === "pred-pct") {
        var prpct = Number(el.getAttribute("data-pct"));
        state.predOrder.amountPts = String(Math.max(1, Math.floor(((state.cashCents / 100) * prpct) / 100)));
        rerender();
        return;
      }
      if (act === "pred-sell-max") {
        var held = state.predPositions.find(function (pp) { return pp.marketId === state.terminalId && pp.side === state.predOrder.side; });
        state.predOrder.sellShares = held ? (held.sharesCentUnits / 100).toFixed(2) : "0";
        rerender();
        return;
      }
      if (act === "open-rules") { state.modal = { type: "rules", payload: { id: el.getAttribute("data-id") } }; rerender(); return; }
      if (act === "open-tutorial") { state.modal = { type: "tutorial", payload: { step: 0 } }; rerender(); return; }
      if (act === "tutorial-step") { state.modal = { type: "tutorial", payload: { step: Number(el.getAttribute("data-step")) } }; rerender(); return; }

      // Trade execution confirmations
      if (act === "confirm-open-perp") {
        E.requireAuth(state, "open a perp position", function () {
          var org = state.orgs.find(function (o) { return o.ticker === state.terminalId; });
          var marginCents = Math.round((parseFloat(state.perpOrder.marginPts) || 0) * 100);
          var q = E.quotePerpOpen(org, state.perpOrder.side, marginCents, state.perpOrder.leverage);
          if (!q.ok) { E.addToast(state, "Order refused", q.error, "warn"); return; }
          if (q.totalRequired > state.cashCents) { E.addToast(state, "Insufficient virtual points", "No refills or purchases exist.", "destructive"); return; }
          var warns = [];
          if (q.leverage >= 10) warns.push("High leverage (" + q.leverage + "x): liquidation is only " + q.liqDistPct.toFixed(1) + "% away.");
          confirmedTradeFn = function () {
            state.cashCents -= q.totalRequired;
            state.feesPaidCents += q.feeCents;
            state.rateUsage.trades += 1;
            if (q.side === "LONG") org.longOI += q.sizeCents; else org.shortOI += q.sizeCents;
            state.perpPositions.push({ id: "perp_" + (++state.nextId), ticker: org.ticker, side: q.side, leverage: q.leverage, marginCents: q.marginCents, sizeCents: q.sizeCents, entryCents: q.entryCents, liqCents: q.liqCents, openedAt: "Just now" });
            state.ledger.unshift({ id: "l_" + (++state.nextId), time: "Just now", event: "Open " + q.side + " " + q.leverage + "x $" + org.ticker + " (0.1% fee)", deltaCents: -q.totalRequired, balanceCents: state.cashCents });
            state.tradesFeed.unshift({ id: "tf_" + (++state.nextId), handle: state.viewerHandle, isNpc: false, action: q.side, lev: q.leverage, ticker: org.ticker, marketId: null, price: (q.entryCents / 100).toFixed(2) + " pts", shares: null, pts: E.formatPts(q.sizeCents), time: "Just now" });
            state.modal = null;
            E.addToast(state, "Opened " + q.side + " " + q.leverage + "x $" + org.ticker, "Filled at " + (q.entryCents / 100).toFixed(2) + " pts", "ok");
            rerender();
          };
          state.modal = {
            type: "tradeConfirm",
            payload: {
              title: "Confirm " + q.side + " $" + org.ticker + " " + q.leverage + "x",
              lines: [
                ["Margin", E.formatPts(q.marginCents)],
                ["Notional Size", E.formatPts(q.sizeCents)],
                ["Fill Price (post-OI)", (q.entryCents / 100).toFixed(2) + " pts"],
                ["Est. Liquidation", (q.liqCents / 100).toFixed(2) + " pts (" + q.liqDistPct.toFixed(1) + "%)"],
                ["Fee (10 bps)", E.formatPts(q.feeCents)],
                ["Total Debit", E.formatPts(q.totalRequired)],
              ],
              warnings: warns,
            },
          };
          rerender();
        });
        rerender();
        return;
      }

      if (act === "confirm-close-perp" || act === "submit-rebalance-perp") {
        var posId = el.getAttribute("data-id");
        var pos = state.perpPositions.find(function (p) { return p.id === posId; });
        if (!pos) return;
        var org2 = state.orgs.find(function (o) { return o.ticker === pos.ticker; });
        var mode = act === "confirm-close-perp" ? "close" : state.perpOrder.rebalanceMode;
        var eq = E.calcPerpEquityCents(pos, org2);
        var liqCentsFor = function (p) {
          var maint = Math.max(1, Math.ceil((p.sizeCents * 250) / 10000));
          var frac = Math.max(0.01, (p.marginCents - maint) / p.sizeCents);
          return p.side === "LONG" ? Math.max(1, Math.round(p.entryCents * (1 - frac))) : Math.round(p.entryCents * (1 + frac));
        };
        var closeFee = Math.min(Math.max(0, eq.equityCents), E.calcFeeCents(pos.sizeCents));
        var netReturn = Math.max(0, eq.equityCents - closeFee);
        confirmedTradeFn = function () {
          if (mode === "close") {
            if (pos.side === "LONG") org2.longOI = Math.max(0, org2.longOI - pos.sizeCents);
            else org2.shortOI = Math.max(0, org2.shortOI - pos.sizeCents);
            state.perpPositions = state.perpPositions.filter(function (p) { return p.id !== pos.id; });
            state.cashCents += netReturn;
            state.feesPaidCents += closeFee;
            state.closedPositions.unshift({ id: "cp_" + (++state.nextId), label: "$" + pos.ticker + " " + pos.side + " " + pos.leverage + "x", kind: "Perp", side: pos.side, costCents: pos.marginCents, payoutCents: netReturn, pnlCents: netReturn - pos.marginCents, status: netReturn >= pos.marginCents ? "Won" : "Lost", time: "Just now" });
            state.ledger.unshift({ id: "l_" + (++state.nextId), time: "Just now", event: "Close " + pos.side + " $" + pos.ticker + " (0.1% fee)", deltaCents: netReturn, balanceCents: state.cashCents });
            E.addToast(state, "Closed $" + pos.ticker, "Credited " + E.formatPts(netReturn), "ok");
          } else if (mode === "add") {
            var addCents = Math.max(100, Math.round((parseFloat(state.perpOrder.rebalancePts) || 10) * 100));
            var feeA = E.calcFeeCents(addCents * pos.leverage);
            if (addCents + feeA > state.cashCents) { E.addToast(state, "Insufficient points", "", "destructive"); state.modal = null; rerender(); return; }
            state.cashCents -= (addCents + feeA);
            var addSizeCents = addCents * pos.leverage;
            pos.entryCents = Math.round((pos.sizeCents * pos.entryCents + addSizeCents * eq.markCents) / (pos.sizeCents + addSizeCents));
            pos.marginCents += addCents;
            pos.sizeCents += addSizeCents;
            if (pos.side === "LONG") org2.longOI += addSizeCents; else org2.shortOI += addSizeCents;
            pos.liqCents = liqCentsFor(pos);
            E.addToast(state, "Added to $" + pos.ticker, "New size " + E.formatPts(pos.sizeCents), "ok");
          } else if (mode === "reduce") {
            var redCents = Math.min(pos.sizeCents - 1000, Math.round((parseFloat(state.perpOrder.rebalancePts) || 10) * 100));
            if (redCents <= 0) { E.addToast(state, "Use Close to exit full position", "", "warn"); state.modal = null; rerender(); return; }
            var marginFreed = Math.round((pos.marginCents * redCents) / pos.sizeCents);
            pos.sizeCents -= redCents;
            pos.marginCents -= marginFreed;
            if (pos.side === "LONG") org2.longOI = Math.max(0, org2.longOI - redCents); else org2.shortOI = Math.max(0, org2.shortOI - redCents);
            pos.liqCents = liqCentsFor(pos);
            state.cashCents += marginFreed;
            E.addToast(state, "Reduced $" + pos.ticker, "Freed " + E.formatPts(marginFreed), "ok");
          } else if (mode === "flip") {
            if (pos.side === "LONG") { org2.longOI = Math.max(0, org2.longOI - pos.sizeCents); org2.shortOI += pos.sizeCents; }
            else { org2.shortOI = Math.max(0, org2.shortOI - pos.sizeCents); org2.longOI += pos.sizeCents; }
            pos.side = pos.side === "LONG" ? "SHORT" : "LONG";
            pos.marginCents = Math.max(0, eq.equityCents);
            pos.entryCents = eq.markCents;
            pos.liqCents = liqCentsFor(pos);
            E.addToast(state, "Flipped $" + pos.ticker + " to " + pos.side, "", "ok");
          }
          state.modal = null;
          rerender();
        };
        state.modal = {
          type: "tradeConfirm",
          payload: {
            title: mode.toUpperCase() + " $" + pos.ticker + " (" + pos.side + " " + pos.leverage + "x)",
            lines: [
              ["Current Mark", (eq.markCents / 100).toFixed(2) + " pts"],
              ["Unrealized P&L", E.formatPts(eq.pnlCents, { signed: true })],
              ["Close Fee (10 bps)", E.formatPts(closeFee)],
              ["Est. Net Credit", E.formatPts(netReturn)],
            ],
            warnings: [],
          },
        };
        rerender();
        return;
      }

      if (act === "confirm-pred-trade") {
        E.requireAuth(state, "trade this prediction market", function () {
          var pred = state.predictions.find(function (p) { return p.id === state.terminalId; });
          var isBuy = state.predOrder.action === "BUY";
          var side = state.predOrder.side;
          var held = state.predPositions.find(function (pp) { return pp.marketId === pred.id && pp.side === side; });
          var pq = isBuy
            ? E.quotePredictionBuy(pred, side, Math.round((parseFloat(state.predOrder.amountPts) || 0) * 100))
            : E.quotePredictionSell(pred, side, Math.round((parseFloat(state.predOrder.sellShares) || 0) * 100), held ? held.sharesCentUnits : 0);
          if (!pq.ok) { E.addToast(state, "Order refused", pq.error, "warn"); return; }
          if (isBuy && pq.grossCents > state.cashCents) { E.addToast(state, "Insufficient virtual points", "No refills or purchases exist.", "destructive"); return; }
          var warns = [];
          if (pq.moveBps >= 500) warns.push("Price impact is " + (pq.moveBps / 100).toFixed(1) + "% on this CPMM pool.");
          confirmedTradeFn = function () {
            pred.yesReserve = pq.newYR;
            pred.noReserve = pq.newNR;
            pred.series[state.terminalChartRange].push(Math.round(pq.newYesBps / 10) / 10);
            state.feesPaidCents += pq.feeCents;
            state.rateUsage.trades += 1;
            if (isBuy) {
              state.cashCents -= pq.grossCents;
              pred.volumePts += Math.round(pq.grossCents / 100);
              if (held) { held.sharesCentUnits += pq.sharesOut; held.costCents += pq.grossCents; }
              else state.predPositions.push({ id: "pp_" + (++state.nextId), marketId: pred.id, side: side, sharesCentUnits: pq.sharesOut, costCents: pq.grossCents, avgPriceCents: pq.avgPriceCents });
              state.ledger.unshift({ id: "l_" + (++state.nextId), time: "Just now", event: "Buy " + side + " · " + pred.question.slice(0, 34) + "…", deltaCents: -pq.grossCents, balanceCents: state.cashCents });
              E.addToast(state, "Bought " + (pq.sharesOut / 100).toFixed(2) + " " + side + " shares", "New YES odds: " + (pq.newYesBps / 100).toFixed(1) + "%", "ok");
            } else {
              state.cashCents += pq.netProceeds;
              held.sharesCentUnits -= pq.sharesIn;
              if (held.sharesCentUnits <= 0) state.predPositions = state.predPositions.filter(function (x) { return x.id !== held.id; });
              state.ledger.unshift({ id: "l_" + (++state.nextId), time: "Just now", event: "Sell " + side + " · " + pred.question.slice(0, 34) + "…", deltaCents: pq.netProceeds, balanceCents: state.cashCents });
              E.addToast(state, "Sold " + (pq.sharesIn / 100).toFixed(2) + " " + side + " shares", "Net credit " + E.formatPts(pq.netProceeds), "ok");
            }
            state.modal = null;
            rerender();
          };
          state.modal = {
            type: "tradeConfirm",
            payload: {
              title: (isBuy ? "Confirm Buy " : "Confirm Sell ") + side,
              lines: isBuy
                ? [["Amount", E.formatPts(pq.grossCents)], ["Est. Shares", (pq.sharesOut / 100).toFixed(2)], ["Odds Move", (pq.oldYesBps / 100).toFixed(1) + "% → " + (pq.newYesBps / 100).toFixed(1) + "%"], ["Fee (10 bps)", E.formatPts(pq.feeCents)], ["Max Payout", E.formatPts(pq.payoutCents)]]
                : [["Shares", (pq.sharesIn / 100).toFixed(2)], ["Gross Proceeds", E.formatPts(pq.grossCents)], ["Fee (10 bps)", E.formatPts(pq.feeCents)], ["Net Credit", E.formatPts(pq.netProceeds)]],
              warnings: warns,
            },
          };
          rerender();
        });
        rerender();
        return;
      }

      if (act === "execute-confirmed-trade") { if (typeof confirmedTradeFn === "function") confirmedTradeFn(); return; }

      // Wallet / Leaderboard / Notifications
      if (act === "set-wallet-range") { state.walletChartRange = el.getAttribute("data-range"); rerender(); return; }
      if (act === "set-closed-filter") { state.walletClosedFilter = el.getAttribute("data-filter"); rerender(); return; }
      if (act === "set-lb-range") { state.lbRange = el.getAttribute("data-range"); rerender(); return; }
      if (act === "set-lb-audience") { state.lbAudience = el.getAttribute("data-aud"); rerender(); return; }
      if (act === "select-lb") { state.lbSelectedHandle = el.getAttribute("data-handle"); rerender(); return; }
      if (act === "set-notif-tab") { state.notifTab = el.getAttribute("data-tab"); rerender(); return; }
      if (act === "mark-notifs-read") {
        E.visibleNotifications(state).forEach(function (n) { n.read = true; });
        E.addToast(state, "Marked visible notifications read", state.uiMode === "SocialMode" ? "Hidden market notifications remain untouched." : "", "ok");
        rerender();
        return;
      }

      // Chats
      if (act === "set-chat-filter") { state.chatFilter = el.getAttribute("data-filter"); rerender(); return; }
      if (act === "select-chat") {
        state.activeChatId = el.getAttribute("data-id");
        state.mobileChatThreadOpen = true;
        var sc = state.chats.find(function (c) { return c.id === state.activeChatId; });
        if (sc) sc.unread = 0;
        rerender();
        return;
      }
      if (act === "chat-mobile-back") { state.mobileChatThreadOpen = false; rerender(); return; }
      if (act === "mark-chat-read") { var mc = state.chats.find(function (c) { return c.id === el.getAttribute("data-id"); }); if (mc) mc.unread = 0; rerender(); return; }
      if (act === "react-msg") {
        var rch = state.chats.find(function (c) { return c.id === el.getAttribute("data-chat"); });
        if (!rch) return;
        var msg = rch.messages.find(function (m) { return m.id === el.getAttribute("data-msg"); });
        if (!msg) return;
        var em = el.getAttribute("data-emoji");
        var rx = msg.reactions.find(function (r) { return r.emoji === em; });
        if (!rx) msg.reactions.push({ emoji: em, users: [state.viewerHandle] });
        else if (rx.users.indexOf(state.viewerHandle) === -1) rx.users.push(state.viewerHandle);
        else { rx.users = rx.users.filter(function (u) { return u !== state.viewerHandle; }); if (!rx.users.length) msg.reactions = msg.reactions.filter(function (r) { return r.emoji !== em; }); }
        rerender();
        return;
      }
      if (act === "accept-invite") {
        var invId = el.getAttribute("data-id");
        var inv = state.alphaInvites.find(function (i) { return i.id === invId; });
        if (!inv) return;
        var alphaCount = state.chats.filter(function (c) { return c.kind === "NpcAlpha"; }).length;
        if (alphaCount >= E.MAX_ALPHA_GROUPS) { E.addToast(state, "Alpha group cap reached (10/10)", "Leave an alpha group before accepting.", "warn"); rerender(); return; }
        state.alphaInvites = state.alphaInvites.filter(function (i) { return i.id !== invId; });
        state.chats.unshift({ id: inv.chatId, kind: "NpcAlpha", title: inv.title, ownerHandle: inv.fromHandle, members: inv.members.concat([state.viewerHandle]), unread: 0, messages: [{ id: "m_" + (++state.nextId), sender: inv.fromHandle, time: "Just now", text: "Welcome to " + inv.title + ", @" + state.viewerHandle + ".", reactions: [] }] });
        state.activeChatId = inv.chatId;
        E.addToast(state, "Joined " + inv.title, "Active NPC Alpha groups: " + (alphaCount + 1) + "/10", "ok");
        rerender();
        return;
      }
      if (act === "decline-invite") {
        var dinv = el.getAttribute("data-id");
        state.alphaInvites = state.alphaInvites.filter(function (i) { return i.id !== dinv; });
        E.addToast(state, "Invite declined", "", "info");
        rerender();
        return;
      }
      if (act === "open-new-dm") { state.modal = { type: "newDm", payload: {} }; rerender(); return; }
      if (act === "open-new-group") { state.modal = { type: "newGroup", payload: {} }; rerender(); return; }
      if (act === "open-group-manage") { state.modal = { type: "groupManage", payload: { id: el.getAttribute("data-id") } }; rerender(); return; }
      if (act === "transfer-owner") {
        var tch = state.chats.find(function (c) { return c.id === el.getAttribute("data-chat"); });
        if (tch) { tch.ownerHandle = el.getAttribute("data-handle"); E.addToast(state, "Ownership transferred to @" + tch.ownerHandle, "You can now leave this group.", "ok"); }
        rerender();
        return;
      }
      if (act === "leave-group") {
        var lcid = el.getAttribute("data-chat");
        state.chats = state.chats.filter(function (c) { return c.id !== lcid; });
        state.activeChatId = state.chats[0] ? state.chats[0].id : null;
        state.modal = null;
        E.addToast(state, "Left group", "", "info");
        rerender();
        return;
      }

      // Settings, Agent Grants, Pairing & Auth
      if (act === "open-settings-tab") { state.route = "Settings"; state.settingsTab = el.getAttribute("data-tab"); setHash("#settings/" + state.settingsTab); rerender(); return; }
      if (act === "copy-skill") { E.addToast(state, "SKILL.md prompt copied", "Paste into your AI agent host to connect via MCP.", "ok"); rerender(); return; }
      if (act === "launch-host") {
        var hid = el.getAttribute("data-host");
        var host = D.AI_HOSTS.find(function (h) { return h.id === hid; });
        E.addToast(state, host.verified ? "Launched " + host.name + " (" + host.mode + ")" : host.name + " → Copy Prompt Fallback", "SKILL.md prompt ready; never shares your email/phone/codes.", "info");
        rerender();
        return;
      }
      if (act === "open-revoke-agent") {
        confirmActionFn = function () {
          var prev = state.agentGrant ? state.agentGrant.clientName : "agent";
          state.agentGrant = null;
          state.modal = null;
          E.addToast(state, "Revoked " + prev + " grant", "Active grants: 0/1. Token immediately returns HTTP 401.", "warn");
          rerender();
        };
        state.modal = { type: "confirm", payload: { title: "Revoke " + (state.agentGrant ? state.agentGrant.clientName : "agent") + "?", body: "Immediately invalidates this agent's OAuth/MCP access & refresh tokens.", cta: "Revoke grant", destructive: true } };
        rerender();
        return;
      }
      if (act === "toggle-link-scope") { var ls = el.getAttribute("data-scope"); state.linkFlow.lookedUp.scopes[ls] = !state.linkFlow.lookedUp.scopes[ls]; rerender(); return; }
      if (act === "lookup-link") { state.linkFlow.lookedUp.code = (state.linkFlow.codeInput || "FEED-8492").toUpperCase(); state.linkFlow.approved = false; E.addToast(state, "Device code found", state.linkFlow.lookedUp.clientName, "info"); rerender(); return; }
      if (act === "approve-link") {
        E.requireAuth(state, "approve agent pairing", function () {
          var prevRev = state.agentGrant ? state.agentGrant.revokedCount + 1 : 0;
          var replaced = state.agentGrant ? state.agentGrant.clientName : null;
          state.agentGrant = { id: "gr_" + (++state.nextId), clientName: state.linkFlow.lookedUp.clientName, connectedAt: "Just now", lastUsedAt: "Just now", scopes: Object.assign({}, state.linkFlow.lookedUp.scopes), revokedCount: prevRev };
          state.linkFlow.approved = true;
          E.addToast(state, "Paired " + state.agentGrant.clientName, replaced ? "Atomically revoked prior " + replaced + " grant." : "Active grants: 1/1.", "ok");
          rerender();
        });
        rerender();
        return;
      }
      if (act === "toggle-oauth-scope") { var os = el.getAttribute("data-scope"); state.oauthFlow.scopes[os] = !state.oauthFlow.scopes[os]; rerender(); return; }
      if (act === "approve-oauth") {
        var prevRev2 = state.agentGrant ? state.agentGrant.revokedCount + 1 : 0;
        var replaced2 = state.agentGrant ? state.agentGrant.clientName : null;
        state.agentGrant = { id: "gr_" + (++state.nextId), clientName: state.oauthFlow.clientName, connectedAt: "Just now", lastUsedAt: "Just now", scopes: Object.assign({}, state.oauthFlow.scopes), revokedCount: prevRev2 };
        state.oauthFlow.status = "approved";
        E.addToast(state, "Authorized " + state.agentGrant.clientName, replaced2 ? "Atomically replaced " + replaced2 + "." : "PKCE S256 grant active.", "ok");
        rerender();
        return;
      }
      if (act === "deny-oauth") { state.oauthFlow.status = "denied"; E.addToast(state, "Authorization denied", "", "warn"); rerender(); return; }
      if (act === "set-email-magic-state") { state.emailMagicFlow.status = el.getAttribute("data-st"); rerender(); return; }
      if (act === "open-phone-change") { E.addToast(state, "Phone change flow", "Requires verifying current phone or recovery, then 6-digit SMS to new number; bumps sessionsEpoch.", "info"); rerender(); return; }
      if (act === "open-email-link") { E.addToast(state, "Email change flow", "Sends 15m single-use magic link to new address and revokes prior sessions on consume.", "info"); rerender(); return; }
      if (act === "open-delete-account") {
        confirmActionFn = function () {
          state.signedIn = false; state.isAdmin = false; state.route = "Home"; state.feedTab = "Latest"; state.modal = null;
          E.addToast(state, "Account scheduled for erasure", "Sessions revoked; hashed credentials retained for 30-day cooldown.", "destructive");
          rerender();
        };
        state.modal = { type: "confirm", payload: { title: "Delete your Feed account?", body: "Requires recent sign-in (<=10m). Permanently deletes account, revokes all sessions, and enforces a 30-day cooldown on reusing your phone/email.", cta: "Delete permanently", destructive: true } };
        rerender();
        return;
      }
      if (act === "sign-out" || act === "sign-out-everywhere") {
        state.signedIn = false; state.isAdmin = false; state.userMenuOpen = false; state.mobileDrawerOpen = false;
        state.feedTab = "Latest"; state.explainerCardVisible = true;
        if (["Chats", "Notifications", "Settings", "Admin", "OAuthConsent", "AuthEmail"].indexOf(state.route) !== -1) state.route = "Home";
        E.addToast(state, act === "sign-out-everywhere" ? "Signed out everywhere" : "Signed out", act === "sign-out-everywhere" ? "sessionsEpoch incremented across all devices." : "Redirected to public Latest feed.", "info");
        rerender();
        return;
      }

      // JoinSheet actions
      if (act === "open-join") { state.joinSheet.open = true; state.joinSheet.tab = el.getAttribute("data-tab") || "email"; state.joinSheet.error = null; state.mobileDrawerOpen = false; rerender(); return; }
      if (act === "close-join" || act === "close-join-backdrop") { state.joinSheet.open = false; state.pendingAction = null; rerender(); return; }
      if (act === "set-join-tab") { state.joinSheet.tab = el.getAttribute("data-tab"); state.joinSheet.error = null; rerender(); return; }
      if (act === "join-email-dev-open") { state.joinSheet.emailStep = "profile"; state.joinSheet.error = null; rerender(); return; }
      if (act === "join-email-returning") { E.completeSignIn(state, "maya", "Maya Lin", false, false); rerender(); return; }
      if (act === "join-email-back") { state.joinSheet.emailStep = "enter"; rerender(); return; }
      if (act === "join-fill-dev-sms") { state.joinSheet.smsCode = "123456"; rerender(); return; }
      if (act === "join-phone-back") { state.joinSheet.phoneStep = "enter"; state.joinSheet.smsAttempts = 0; state.joinSheet.smsLocked = false; rerender(); return; }

      // Admin actions
      if (act === "set-admin-tab") { state.adminTab = el.getAttribute("data-tab"); rerender(); return; }
      if (act === "admin-ff") {
        var hrs = Number(el.getAttribute("data-hrs"));
        state.world.hour += hrs;
        while (state.world.hour >= 24) { state.world.hour -= 24; state.world.day += 1; }
        state.world.phase = state.world.hour < 12 ? "morning" : state.world.hour < 18 ? "afternoon" : "evening";
        E.addToast(state, "Clock fast-forwarded +" + hrs + "h", "Now Day " + state.world.day + " · Hour " + state.world.hour, "ok");
        rerender();
        return;
      }
      if (act === "admin-spend") {
        state.world.budgetConfirmedCents = Math.min(state.world.budgetCapCents, state.world.budgetConfirmedCents + Number(el.getAttribute("data-cents")));
        var th = E.budgetThrottle(state.world);
        E.addToast(state, "D-25 Budget now " + th.pct + "%", "Throttle: " + th.label + " (batch " + th.batch + ", maxSteps " + th.maxSteps + ")", th.tone === "ok" ? "info" : "warn");
        rerender();
        return;
      }
      if (act === "admin-run-tick") {
        state.adminJobs[3].lastSuccess = "Just now";
        state.world.budgetConfirmedCents = Math.min(state.world.budgetCapCents, state.world.budgetConfirmedCents + 120);
        state.pendingNewPostCount += 1;
        E.addToast(state, "RouteNpcTick completed", "1 new NPC post queued on Home feed.", "ok");
        rerender();
        return;
      }
      if (act === "resolve-hold") {
        var hid2 = el.getAttribute("data-id");
        var outc = el.getAttribute("data-outcome");
        var hp = state.predictions.find(function (x) { return x.id === hid2; });
        if (hp) {
          hp.phase = outc === "CANCEL" ? "Cancelled" : "Resolved";
          hp.outcome = outc === "CANCEL" ? null : outc;
          hp.timeLeft = outc === "CANCEL" ? "Cancelled" : "Settled";
          E.addToast(state, outc === "CANCEL" ? "Market cancelled (cost-basis refund)" : "Hold resolved " + outc, hp.question.slice(0, 48), "ok");
        }
        rerender();
        return;
      }
      if (act === "handle-report") {
        var r = state.reports.find(function (x) { return x.id === el.getAttribute("data-id"); });
        if (r) { r.status = el.getAttribute("data-status"); E.addToast(state, "Report " + r.status, "", "ok"); }
        rerender();
        return;
      }
      if (act === "delete-fact") {
        var dfid = el.getAttribute("data-id");
        state.worldFacts = state.worldFacts.filter(function (f) { return f.id !== dfid; });
        E.addToast(state, "World fact deleted", "", "info");
        rerender();
        return;
      }
    });

    document.addEventListener("input", function (ev) {
      var t = ev.target;
      var form = t.closest("form");
      if (form && form.getAttribute("data-form") === "inline-post") { state.inlinePostDraft = t.value; rerender(); restoreFocus('form[data-form="inline-post"] textarea', t.selectionStart); return; }
      if (form && form.getAttribute("data-form") === "reply-post") { state.replyDraft = t.value; rerender(); restoreFocus('form[data-form="reply-post"] textarea', t.selectionStart); return; }
      if (form && form.getAttribute("data-form") === "modal-post") { if (state.modal) state.modal.payload.draft = t.value; rerender(); restoreFocus('form[data-form="modal-post"] textarea', t.selectionStart); return; }
      var inp = t.getAttribute("data-input");
      if (inp === "markets-search") { state.marketsSearch = t.value; rerender(); restoreFocus('[data-input="markets-search"]', t.selectionStart); return; }
      if (inp === "perp-margin") { state.perpOrder.marginPts = t.value; rerender(); restoreFocus('[data-input="perp-margin"]', t.selectionStart); return; }
      if (inp === "perp-lev") { state.perpOrder.leverage = Number(t.value); rerender(); return; }
      if (inp === "rebalance-pts") { state.perpOrder.rebalancePts = t.value; rerender(); restoreFocus('[data-input="rebalance-pts"]', t.selectionStart); return; }
      if (inp === "pred-amount") { state.predOrder.amountPts = t.value; rerender(); restoreFocus('[data-input="pred-amount"]', t.selectionStart); return; }
      if (inp === "pred-shares") { state.predOrder.sellShares = t.value; rerender(); restoreFocus('[data-input="pred-shares"]', t.selectionStart); return; }
      if (inp === "chat-search") { state.chatSearch = t.value; rerender(); restoreFocus('[data-input="chat-search"]', t.selectionStart); return; }
      if (inp === "link-code") { state.linkFlow.codeInput = t.value; return; }
      if (inp === "admin-user-search") { state.adminUserSearch = t.value; rerender(); restoreFocus('[data-input="admin-user-search"]', t.selectionStart); return; }
    });

    function restoreFocus(sel, pos) {
      var el = document.querySelector(sel);
      if (el) {
        el.focus();
        if (typeof pos === "number" && el.setSelectionRange) {
          try { el.setSelectionRange(pos, pos); } catch (_) {}
        }
      }
    }

    document.addEventListener("submit", function (ev) {
      var form = ev.target.closest("form[data-form]");
      if (!form) return;
      ev.preventDefault();
      var kind = form.getAttribute("data-form");
      var fd = new FormData(form);

      if (kind === "inline-post" || kind === "modal-post") {
        var bodyTxt = String(fd.get("body") || "").trim();
        if (!bodyTxt || bodyTxt.length > E.MAX_POST_CHARS) return;
        if (state.rateUsage.posts >= 30) { E.addToast(state, "Rate limit hit (30 posts/hr)", "Web and MCP share hourly limits.", "warn"); rerender(); return; }
        var qid = form.getAttribute("data-quote") || null;
        var mTick = bodyTxt.match(/\$([A-Z]{2,8})/);
        state.posts.unshift({ id: "p_" + (++state.nextId), author: state.viewerHandle, createdAt: "Just now", fullTime: "Just now · Dec 2, 2026", text: bodyTxt, ticker: mTick ? mTick[1] : null, marketId: null, viaClient: null, likes: 0, reposts: 0, replies: 0, liked: false, reposted: false, replyToId: null, quoteId: qid || null, deleted: false });
        state.rateUsage.posts += 1;
        state.inlinePostDraft = "";
        state.modal = null;
        E.addToast(state, "Post published", "", "ok");
        rerender();
        return;
      }

      if (kind === "reply-post") {
        var rtxt = String(fd.get("body") || "").trim();
        var parId = form.getAttribute("data-parent");
        E.requireAuth(state, "post a reply", function () {
          if (!rtxt || rtxt.length > E.MAX_POST_CHARS) return;
          state.posts.unshift({ id: "p_" + (++state.nextId), author: state.viewerHandle, createdAt: "Just now", fullTime: "Just now · Dec 2, 2026", text: rtxt, ticker: null, marketId: null, viaClient: null, likes: 0, reposts: 0, replies: 0, liked: false, reposted: false, replyToId: parId, quoteId: null, deleted: false });
          var par = state.posts.find(function (p) { return p.id === parId; });
          if (par) par.replies += 1;
          state.replyDraft = "";
          E.addToast(state, "Reply posted", "", "ok");
          rerender();
        });
        rerender();
        return;
      }

      if (kind === "explore-search" || kind === "rail-search") {
        state.route = "Explore";
        state.exploreQuery = String(fd.get("q") || "").trim();
        state.activeTag = null;
        state.exploreTab = state.exploreQuery ? "Top" : "Trending";
        setHash("#explore");
        rerender();
        return;
      }

      if (kind === "send-chat") {
        var ctxt = String(fd.get("text") || "").trim();
        if (!ctxt || ctxt.length > E.MAX_MSG_CHARS) return;
        var ch = state.chats.find(function (c) { return c.id === form.getAttribute("data-chat"); });
        if (ch) {
          ch.messages.push({ id: "m_" + (++state.nextId), sender: state.viewerHandle, time: "Just now", text: ctxt, reactions: [] });
          state.rateUsage.dms += 1;
        }
        rerender();
        return;
      }

      if (kind === "create-dm") {
        var handle = String(fd.get("handle") || "").replace(/^@/, "").trim().toLowerCase();
        if (state.blocked.indexOf(handle) !== -1) { E.addToast(state, "Cannot DM blocked user", "", "destructive"); rerender(); return; }
        var existing = state.chats.find(function (c) { return c.kind === "Direct" && c.peerHandle === handle; });
        if (!existing) {
          var acct = state.accounts[handle] || { handle: handle, displayName: "@" + handle };
          existing = { id: "chat_dm_" + (++state.nextId), kind: "Direct", title: acct.displayName, peerHandle: handle, ownerHandle: null, members: [state.viewerHandle, handle], unread: 0, messages: [] };
          state.chats.unshift(existing);
        }
        state.activeChatId = existing.id;
        state.mobileChatThreadOpen = true;
        state.modal = null;
        rerender();
        return;
      }

      if (kind === "create-group") {
        var title = String(fd.get("title") || "").trim();
        var mems = String(fd.get("members") || "").split(",").map(function (s) { return s.replace(/^@/, "").trim().toLowerCase(); }).filter(Boolean);
        var fullMems = [state.viewerHandle].concat(mems.filter(function (m) { return m !== state.viewerHandle; }));
        var grp = { id: "chat_grp_" + (++state.nextId), kind: "UserGroup", title: title, ownerHandle: state.viewerHandle, members: fullMems, unread: 0, messages: [] };
        state.chats.unshift(grp);
        state.activeChatId = grp.id;
        state.mobileChatThreadOpen = true;
        state.modal = null;
        E.addToast(state, "Created group " + title, "", "ok");
        rerender();
        return;
      }

      if (kind === "save-profile") {
        var me = state.accounts[state.viewerHandle];
        me.displayName = String(fd.get("displayName") || me.displayName).trim();
        me.bio = String(fd.get("bio") || "").trim();
        state.modal = null;
        E.addToast(state, "Profile saved", "", "ok");
        rerender();
        return;
      }

      if (kind === "submit-report") {
        var p = state.modal.payload;
        var dup = state.reports.some(function (r) { return r.targetId === p.target && r.reporter === state.viewerHandle && r.status === "PendingReview"; });
        if (dup) { E.addToast(state, "Duplicate pending report", "You already have a pending report for " + p.target + ".", "warn"); state.modal = null; rerender(); return; }
        state.reports.unshift({ id: "rep_" + (++state.nextId), targetKind: p.kind, targetId: p.target, category: p.category, reason: String(fd.get("reason") || ""), reporter: state.viewerHandle, time: "Just now", status: "PendingReview" });
        state.modal = null;
        E.addToast(state, "Report submitted", "Queued for moderation review.", "ok");
        rerender();
        return;
      }

      if (kind === "join-email-send") {
        var em = String(fd.get("email") || "").trim();
        if (em.indexOf("mailinator") !== -1 || em.indexOf("tempmail") !== -1) {
          state.joinSheet.error = "Disposable email domains are blocked.";
          rerender();
          return;
        }
        state.joinSheet.emailInput = em;
        state.joinSheet.emailStep = "sent";
        state.joinSheet.error = null;
        rerender();
        return;
      }

      if (kind === "join-phone-send") {
        var ctry = String(fd.get("country") || "US");
        var ph = String(fd.get("phone") || "").trim();
        var cObj = D.COUNTRIES.find(function (c) { return c.code === ctry; });
        state.joinSheet.country = ctry;
        state.joinSheet.phoneInput = ph;
        if (!cObj || !cObj.allowed) {
          state.joinSheet.error = "CountryBlocked: SMS sign-in is only supported in US, CA, UK, IE, AU, NZ, and EU/EEA.";
          rerender();
          return;
        }
        if (ph.indexOf("0000") !== -1) {
          state.joinSheet.error = "VoIP / virtual numbers are rejected by Twilio Lookup. Use a mobile number.";
          rerender();
          return;
        }
        state.joinSheet.phoneStep = "code";
        state.joinSheet.error = null;
        rerender();
        return;
      }

      if (kind === "join-phone-verify") {
        var code = String(fd.get("code") || "").trim();
        if (code !== "123456") {
          state.joinSheet.smsAttempts += 1;
          if (state.joinSheet.smsAttempts >= 5) {
            state.joinSheet.smsLocked = true;
            state.joinSheet.error = "ChallengeLocked: 5 failed attempts reached; pending challenge purged.";
          } else {
            state.joinSheet.error = "Invalid code (" + state.joinSheet.smsAttempts + "/5 attempts). Hint: use 123456 or Fill dev code.";
          }
          rerender();
          return;
        }
        state.joinSheet.phoneStep = "profile";
        state.joinSheet.error = null;
        rerender();
        return;
      }

      if (kind === "join-complete-profile" || kind === "email-magic-onboard") {
        var uname = String(fd.get("username") || "").trim();
        var dname = String(fd.get("displayName") || uname).trim();
        E.completeSignIn(state, uname, dname, true, false);
        if (kind === "email-magic-onboard") { state.emailMagicFlow.status = "signedIn"; state.route = "Home"; }
        rerender();
        return;
      }

      if (kind === "join-reviewer") {
        var ruser = String(fd.get("username") || "reviewer").trim();
        E.completeSignIn(state, ruser, "App Reviewer", false, true);
        rerender();
        return;
      }

      if (kind === "add-world-fact") {
        state.worldFacts.unshift({ id: "wf_" + (++state.nextId), category: String(fd.get("category") || "Markets"), text: String(fd.get("text") || "") });
        E.addToast(state, "World fact added", "", "ok");
        rerender();
        return;
      }
    });

    rerender();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
