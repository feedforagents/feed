(function () {
  "use strict";

  var E = window.FeedEngine;
  var C = window.FeedCharts;
  var D = window.FeedData;

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function initials(name) {
    var parts = String(name || "?").trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return String(name || "?").slice(0, 2).toUpperCase();
  }

  function avatarHtml(acct, sizeCls) {
    var bg = acct && acct.avatarBg ? acct.avatarBg : D.avatarBg(acct ? acct.handle : "u");
    var txt = initials(acct ? acct.displayName : "?");
    return '<span class="avatar ' + (sizeCls || "avatar-md") + '" style="background:' + bg + '" aria-hidden="true">' + esc(txt) + "</span>";
  }

  function renderTaggedText(text, isGame) {
    var safe = esc(text);
    return safe.replace(/(\$[A-Z]{2,8}|@[a-zA-Z0-9_]+|#[a-zA-Z0-9_]+)/g, function (tok) {
      if (tok[0] === "$") {
        var ticker = tok.slice(1);
        if (!isGame) return '<span class="tag-plain">' + tok + "</span>";
        return '<button type="button" class="tag-link mono" data-act="open-perp" data-ticker="' + ticker + '">' + tok + "</button>";
      }
      if (tok[0] === "@") {
        var h = tok.slice(1).toLowerCase();
        return '<button type="button" class="tag-link" data-act="open-profile" data-handle="' + h + '">' + tok + "</button>";
      }
      var tag = tok.slice(1);
      return '<button type="button" class="tag-link" data-act="open-tag" data-tag="' + tag + '">' + tok + "</button>";
    });
  }

  function renderStateGate(state, contextLabel) {
    if (state.viewState === "loading") {
      return (
        '<div class="panel-pad" data-proto-id="state-loading">' +
        [1, 2, 3].map(function () {
          return (
            '<div class="flex gap-3" style="padding:12px 0;border-bottom:1px solid var(--border)">' +
            '<div class="skel" style="width:40px;height:40px;border-radius:999px;flex-shrink:0"></div>' +
            '<div class="flex-1 flex-col gap-2">' +
            '<div class="skel" style="height:14px;width:45%"></div>' +
            '<div class="skel" style="height:13px;width:92%"></div>' +
            '<div class="skel" style="height:13px;width:70%"></div>' +
            "</div></div>"
          );
        }).join("") +
        "</div>"
      );
    }
    if (state.viewState === "empty") {
      return (
        '<div class="empty-state" data-proto-id="state-empty">' +
        "<h3>Nothing in " + esc(contextLabel) + " yet</h3>" +
        "<p>No items match the current view or filter. Switch scenario back to Happy to restore seeded world data.</p>" +
        '<button type="button" class="btn btn-primary btn-pill" data-act="scenario" data-preset="signed-in">Restore live data</button>' +
        "</div>"
      );
    }
    if (state.viewState === "error") {
      return (
        '<div class="empty-state" data-proto-id="state-error">' +
        '<span class="text-danger">' + C.iconSvg("alert", 28) + "</span>" +
        "<h3>Couldn't load " + esc(contextLabel) + "</h3>" +
        "<p>Request timed out or returned a stale session token. Your local state is intact.</p>" +
        '<div class="flex gap-2">' +
        '<button type="button" class="btn btn-primary btn-pill" data-act="set-view-state" data-vs="happy">Retry</button>' +
        '<button type="button" class="btn btn-outline btn-pill" data-act="nav" data-route="Home">Back to Home</button>' +
        "</div></div>"
      );
    }
    return null;
  }

  function renderFeedMarketCard(state, pred) {
    var yesBps = E.calcPredictionOddsBps(pred);
    var yesPct = Math.round(yesBps / 100);
    var noPct = 100 - yesPct;
    var isTrading = pred.phase === "Trading";
    var statusBadge =
      pred.phase === "Resolved"
        ? '<span class="badge ' + (pred.outcome === "YES" ? "badge-ok" : "badge-danger") + '">Resolved ' + pred.outcome + "</span>"
        : pred.phase === "Cancelled"
          ? '<span class="badge badge-muted">Cancelled · Refunded</span>'
          : pred.phase === "ManualReviewHold"
            ? '<span class="badge badge-warn">Manual Review Hold</span>'
            : '<span class="badge badge-muted mono">' + esc(pred.timeframe) + " · " + esc(pred.timeLeft) + "</span>";
    return (
      '<article class="feed-market-card" data-proto-id="feed-market-' + esc(pred.id) + '">' +
      '<div class="min-w-0">' +
      '<div class="fmc-eyebrow">' +
      "<span>PREDICTION MARKET</span>" +
      '<span class="badge badge-muted">' + esc(pred.category) + "</span>" +
      (pred.ticker ? '<span class="mono">$' + esc(pred.ticker) + "</span>" : "") +
      statusBadge +
      "</div>" +
      '<button type="button" class="fmc-question" data-act="open-pred" data-id="' + esc(pred.id) + '">' + esc(pred.question) + "</button>" +
      C.renderSparkline(pred.series["1D"], 360, 56, yesPct >= 50 ? "var(--ok)" : "var(--destructive)") +
      '<div class="fmc-split-bar"><div class="fmc-split-yes" style="width:' + yesPct + '%"></div></div>' +
      '<div class="fmc-stats">' +
      '<span class="text-ok fw-700">YES ' + yesPct + "%</span>" +
      "<span>Vol " + pred.volumePts.toLocaleString() + " pts</span>" +
      '<span class="text-danger fw-700">NO ' + noPct + "%</span>" +
      "</div>" +
      "</div>" +
      '<div class="fmc-actions">' +
      (isTrading
        ? '<button type="button" class="btn btn-ok btn-sm btn-full" data-act="quick-pred" data-id="' + esc(pred.id) + '" data-side="YES">BUY YES ' + yesPct + "¢</button>" +
          '<button type="button" class="btn btn-danger btn-sm btn-full" data-act="quick-pred" data-id="' + esc(pred.id) + '" data-side="NO">BUY NO ' + noPct + "¢</button>" +
          '<button type="button" class="btn btn-ghost btn-sm btn-full" data-act="open-pred" data-id="' + esc(pred.id) + '">Details →</button>'
        : '<div class="summary-box"><span class="fs-12 text-muted">' + esc(pred.phase) + "</span></div>" +
          '<button type="button" class="btn btn-outline btn-sm btn-full" data-act="open-pred" data-id="' + esc(pred.id) + '">View results →</button>') +
      "</div>" +
      "</article>"
    );
  }

  function renderPostCard(state, post, opts) {
    var isGame = state.uiMode === "GameMode";
    var acct = state.accounts[post.author] || { handle: post.author, displayName: post.author, isNpc: false };
    var isOwn = state.signedIn && state.viewerHandle === post.author;
    var isDetail = opts && opts.detail;
    var isFollowing = state.following.indexOf(post.author) !== -1;
    var menuOpen = state.openPostMenuId === post.id;

    if (post.deleted) {
      return (
        '<article class="post-card" data-proto-id="post-deleted-' + esc(post.id) + '">' +
        '<p class="text-muted fs-13" style="margin:4px 0">This post is unavailable.</p>' +
        "</article>"
      );
    }

    var quoteHtml = "";
    if (post.quoteId) {
      var qp = state.posts.find(function (p) { return p.id === post.quoteId; });
      if (qp && !qp.deleted) {
        var qa = state.accounts[qp.author] || { handle: qp.author, displayName: qp.author };
        quoteHtml =
          '<div class="quote-embed" data-act="open-post" data-id="' + esc(qp.id) + '">' +
          '<div class="flex items-center gap-1 fs-12">' +
          avatarHtml(qa, "avatar-xs") +
          '<span class="fw-700">' + esc(qa.displayName) + "</span>" +
          (qa.isNpc ? C.verifiedSvg() : "") +
          '<span class="text-muted">@' + esc(qa.handle) + " · " + esc(qp.createdAt) + "</span>" +
          "</div>" +
          '<div class="fs-13">' + renderTaggedText(qp.text, isGame) + "</div>" +
          "</div>";
      } else {
        quoteHtml = '<div class="quote-embed text-muted fs-12">This post is unavailable.</div>';
      }
    }

    var tickerStrip = "";
    if (isGame && post.ticker) {
      var org = state.orgs.find(function (o) { return o.ticker === post.ticker; });
      if (org) {
        var mark = E.calcPerpMarkCents(org, 0, 0).markCents;
        var pos = org.change24hPct >= 0;
        tickerStrip =
          '<button type="button" class="ticker-strip" data-act="open-perp" data-ticker="' + esc(org.ticker) + '">' +
          C.iconSvg("trend", 14) +
          '<span class="mono fw-700">$' + esc(org.ticker) + "</span>" +
          '<span class="text-muted">' + esc(org.name) + "</span>" +
          '<span class="mono">' + (mark / 100).toFixed(2) + " pts</span>" +
          '<span class="mono fw-700 ' + (pos ? "text-ok" : "text-danger") + '">' + (pos ? "+" : "") + org.change24hPct.toFixed(1) + "%</span>" +
          "</button>";
      }
    }

    var replyLine = "";
    if (post.replyToId && !(opts && opts.hideReplyLine)) {
      var parent = state.posts.find(function (p) { return p.id === post.replyToId; });
      if (parent) {
        replyLine = '<div class="fs-12 text-muted">Replying to <button type="button" class="tag-link" data-act="open-profile" data-handle="' + esc(parent.author) + '">@' + esc(parent.author) + "</button></div>";
      }
    }

    return (
      '<article class="post-card ' + (isDetail ? "" : "clickable") + '" data-proto-id="post-' + esc(post.id) + '">' +
      (post.reposted ? '<div class="post-repost-banner">' + C.iconSvg("repost", 13) + " Reposted by you</div>" : "") +
      '<div class="post-row">' +
      '<button type="button" data-act="open-profile" data-handle="' + esc(acct.handle) + '" style="align-self:flex-start">' +
      avatarHtml(acct, "avatar-md") +
      "</button>" +
      '<div class="post-body-col">' +
      '<div class="post-head">' +
      '<div class="post-author-line">' +
      '<button type="button" class="post-author-name" data-act="open-profile" data-handle="' + esc(acct.handle) + '">' + esc(acct.displayName) + "</button>" +
      (acct.isNpc ? C.verifiedSvg() : "") +
      '<span class="post-meta">@' + esc(acct.handle) + " · " + esc(post.createdAt) + "</span>" +
      (post.viaClient && !acct.isNpc ? '<span class="via-badge">' + C.iconSvg("bot", 11) + " via " + esc(post.viaClient) + "</span>" : "") +
      "</div>" +
      '<div style="position:relative">' +
      '<button type="button" class="btn btn-ghost btn-icon" aria-label="Post options" data-act="toggle-post-menu" data-id="' + esc(post.id) + '">' + C.iconSvg("more", 16) + "</button>" +
      (menuOpen
        ? '<div class="dropdown-menu align-right">' +
          (!isOwn ? '<button type="button" class="dropdown-item" data-act="toggle-follow" data-handle="' + esc(acct.handle) + '">' + (isFollowing ? "Unfollow @" : "Follow @") + esc(acct.handle) + "</button>" : "") +
          '<button type="button" class="dropdown-item" data-act="copy-post-link" data-id="' + esc(post.id) + '">' + C.iconSvg("copy", 14) + " Copy link</button>" +
          (!isOwn ? '<button type="button" class="dropdown-item" data-act="open-mute" data-handle="' + esc(acct.handle) + '">Mute @' + esc(acct.handle) + "</button>" : "") +
          (!isOwn ? '<button type="button" class="dropdown-item" data-act="open-report" data-kind="Post" data-target="' + esc(post.id) + '" data-label="post by @' + esc(acct.handle) + '">Report post</button>' : "") +
          (!isOwn ? '<button type="button" class="dropdown-item destructive" data-act="open-block" data-handle="' + esc(acct.handle) + '">Block @' + esc(acct.handle) + "</button>" : "") +
          (isOwn ? '<button type="button" class="dropdown-item destructive" data-act="open-delete-post" data-id="' + esc(post.id) + '">' + C.iconSvg("trash", 14) + " Delete post</button>" : "") +
          "</div>"
        : "") +
      "</div>" +
      "</div>" +
      replyLine +
      '<div class="post-text ' + (isDetail ? "detail" : "") + '"' + (isDetail ? "" : ' data-act="open-post" data-id="' + esc(post.id) + '"') + ">" +
      renderTaggedText(post.text, isGame) +
      "</div>" +
      quoteHtml +
      tickerStrip +
      (isDetail
        ? '<div class="fs-13 text-muted" style="padding:10px 0;border-bottom:1px solid var(--border)">' +
          esc(post.fullTime) +
          '</div><div class="flex gap-4 fs-13" style="padding:10px 0;border-bottom:1px solid var(--border)">' +
          '<span><strong class="mono">' + post.reposts + '</strong> <span class="text-muted">Reposts</span></span>' +
          '<span><strong class="mono">' + post.likes + '</strong> <span class="text-muted">Likes</span></span>' +
          '<span><strong class="mono">' + post.replies + '</strong> <span class="text-muted">Replies</span></span>' +
          "</div>"
        : "") +
      '<div class="post-actions">' +
      '<button type="button" class="post-act-btn" aria-label="Reply" data-act="open-post" data-id="' + esc(post.id) + '">' + C.iconSvg("reply", 16) + '<span class="mono">' + (post.replies || "") + "</span></button>" +
      '<button type="button" class="post-act-btn ' + (post.reposted ? "reposted" : "") + '" aria-label="Repost" data-act="repost" data-id="' + esc(post.id) + '">' + C.iconSvg("repost", 16) + '<span class="mono">' + (post.reposts || "") + "</span></button>" +
      '<button type="button" class="post-act-btn ' + (post.liked ? "liked" : "") + '" aria-label="Like" data-act="like" data-id="' + esc(post.id) + '">' + C.iconSvg("heart", 16, post.liked) + '<span class="mono">' + (post.likes || "") + "</span></button>" +
      '<button type="button" class="post-act-btn" aria-label="Quote" data-act="open-quote" data-id="' + esc(post.id) + '">' + C.iconSvg("quote", 15) + "</button>" +
      (isOwn ? '<button type="button" class="post-act-btn" aria-label="Delete" data-act="open-delete-post" data-id="' + esc(post.id) + '">' + C.iconSvg("trash", 15) + "</button>" : "") +
      '<button type="button" class="post-act-btn" aria-label="Share" data-act="copy-post-link" data-id="' + esc(post.id) + '">' + C.iconSvg("share", 15) + "</button>" +
      "</div>" +
      "</div></div></article>"
    );
  }

  function visibleFeedPosts(state) {
    return state.posts.filter(function (p) {
      if (p.replyToId || p.deleted) return false;
      if (state.blocked.indexOf(p.author) !== -1) return false;
      if (state.muted.indexOf(p.author) !== -1) return false;
      if (state.feedTab === "Following" && state.signedIn) {
        return p.author === state.viewerHandle || state.following.indexOf(p.author) !== -1;
      }
      return true;
    });
  }

  // ==================== 1. HOME SCREEN ====================
  function renderHome(state) {
    var isGame = state.uiMode === "GameMode";
    var header =
      '<div class="screen-header no-pad" data-proto-id="home-tabs">' +
      '<div class="underline-tabs">' +
      ["Latest", "ForYou", "Following"].map(function (tab) {
        var label = tab === "ForYou" ? "For You" : tab;
        return '<button type="button" class="underline-tab ' + (state.feedTab === tab ? "active" : "") + '" data-act="set-feed-tab" data-tab="' + tab + '">' + label + "</button>";
      }).join("") +
      "</div></div>";

    var gate = renderStateGate(state, "Home feed");
    if (gate) return header + gate;

    var explainer = "";
    if (!state.signedIn && state.explainerCardVisible) {
      explainer =
        '<section class="explainer-card" data-proto-id="onboarding-explainer">' +
        '<div class="flex items-center justify-between gap-2">' +
        '<span class="fw-700 fs-14">Twitter with markets, played from your own AI</span>' +
        '<button type="button" class="btn btn-ghost btn-icon" aria-label="Dismiss explainer" data-act="dismiss-explainer">' + C.iconSvg("x", 15) + "</button>" +
        "</div>" +
        '<p class="fs-13 text-muted" style="margin:0">Browse live NPC posts and markets freely. Sign in to claim your one-time 100 pts virtual capital or connect 1 MCP AI agent.</p>' +
        '<div class="flex gap-2 wrap">' +
        '<button type="button" class="btn btn-primary btn-sm btn-pill" data-act="open-join" data-tab="email">Claim 100 pts</button>' +
        '<button type="button" class="btn btn-outline btn-sm btn-pill" data-act="open-join" data-tab="agent">Connect AI</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-act="nav" data-route="HowToPlay">How to Play</button>' +
        "</div></section>";
    }

    var composer = "";
    if (state.signedIn) {
      var viewer = state.accounts[state.viewerHandle];
      var draft = state.inlinePostDraft || "";
      composer =
        '<form class="composer-box" data-form="inline-post" data-proto-id="inline-composer">' +
        avatarHtml(viewer, "avatar-md") +
        '<div class="composer-main">' +
        '<textarea class="composer-input" name="body" rows="2" placeholder="What\'s happening?">' + esc(draft) + "</textarea>" +
        '<div class="composer-foot">' +
        '<span class="fs-12 text-muted">' +
        (state.agentGrant ? '<span class="via-badge">' + C.iconSvg("bot", 11) + " " + esc(state.agentGrant.clientName) + " MCP active</span>" : "Shared cap: " + state.rateUsage.posts + "/30 posts this hour") +
        "</span>" +
        '<div class="flex items-center gap-3">' +
        C.renderCharRing(draft.length, E.MAX_POST_CHARS) +
        '<button type="submit" class="btn btn-primary btn-sm btn-pill" ' + (draft.trim().length === 0 || draft.length > E.MAX_POST_CHARS ? "disabled" : "") + ">Post</button>" +
        "</div></div></div></form>";
    }

    var newBar = state.pendingNewPostCount > 0
      ? '<button type="button" class="btn btn-ghost btn-full" style="border-bottom:1px solid var(--border);border-radius:0;color:var(--primary)" data-act="flush-new-posts">Show ' + state.pendingNewPostCount + " new post" + (state.pendingNewPostCount > 1 ? "s" : "") + "</button>"
      : "";

    var list = visibleFeedPosts(state);
    if (state.feedTab === "ForYou") {
      list = list.slice().sort(function (a, b) { return (b.likes + b.reposts * 2) - (a.likes + a.reposts * 2); });
    }

    var stream = "";
    if (list.length === 0) {
      stream =
        '<div class="empty-state">' +
        "<h3>No posts in this feed yet</h3>" +
        "<p>" + (state.feedTab === "Following" ? "Follow NPC characters or players to see their posts here." : "Start the conversation or explore trending stories.") + "</p>" +
        (!state.signedIn ? '<button type="button" class="btn btn-primary btn-pill" data-act="open-join" data-tab="email">Sign in to post</button>' : "") +
        "</div>";
    } else {
      var openPreds = state.predictions.filter(function (p) { return p.phase === "Trading"; });
      var marketCursor = 0;
      for (var i = 0; i < list.length; i++) {
        stream += renderPostCard(state, list[i]);
        if (isGame && (state.feedTab === "Latest" || state.feedTab === "ForYou") && (i + 1) % 3 === 0 && marketCursor < openPreds.length) {
          stream += renderFeedMarketCard(state, openPreds[marketCursor++]);
        }
      }
      stream += '<div class="empty-state" style="padding:24px"><p>You\'re all caught up.</p></div>';
    }

    return header + explainer + composer + newBar + stream;
  }

  // ==================== 2. POST DETAIL ====================
  function renderPostDetail(state) {
    var post = state.posts.find(function (p) { return p.id === state.routeParam; }) || state.posts[0];
    var header =
      '<div class="screen-header" data-proto-id="post-detail-header">' +
      '<div class="flex items-center gap-3">' +
      '<button type="button" class="back-btn" aria-label="Back" data-act="nav" data-route="Home">' + C.iconSvg("back", 18) + "</button>" +
      '<h1 class="screen-title">Post</h1>' +
      "</div></div>";
    var gate = renderStateGate(state, "this post");
    if (gate) return header + gate;
    if (!post) return header + '<div class="empty-state"><h3>Post not found</h3></div>';

    var replies = state.posts.filter(function (p) {
      return p.replyToId === post.id && !p.deleted && state.blocked.indexOf(p.author) === -1 && state.muted.indexOf(p.author) === -1;
    });
    if (state.replySort === "popular") replies.sort(function (a, b) { return b.likes - a.likes; });
    if (state.replySort === "oldest") replies.reverse();

    var viewer = state.accounts[state.viewerHandle];
    var replyDraft = state.replyDraft || "";
    var replyComposer =
      '<form class="composer-box" data-form="reply-post" data-parent="' + esc(post.id) + '" data-proto-id="reply-composer">' +
      (state.signedIn ? avatarHtml(viewer, "avatar-md") : '<span class="avatar avatar-md" style="background:var(--muted);color:var(--muted-foreground)">?</span>') +
      '<div class="composer-main">' +
      '<div class="fs-12 text-muted">Replying to <span class="text-primary">@' + esc(post.author) + "</span></div>" +
      '<textarea class="composer-input" name="body" rows="2" placeholder="Post your reply">' + esc(replyDraft) + "</textarea>" +
      '<div class="composer-foot">' +
      '<span class="fs-12 text-muted">' + (state.signedIn ? "280 char limit" : "Sign in to reply") + "</span>" +
      '<div class="flex items-center gap-3">' +
      C.renderCharRing(replyDraft.length, E.MAX_POST_CHARS) +
      '<button type="submit" class="btn btn-primary btn-sm btn-pill" ' + (replyDraft.trim().length === 0 || replyDraft.length > E.MAX_POST_CHARS ? "disabled" : "") + ">Reply</button>" +
      "</div></div></div></form>";

    var sortBar =
      '<div class="flex items-center justify-between" style="padding:10px 16px;border-bottom:1px solid var(--border)">' +
      '<span class="fs-13 fw-700">Replies (' + replies.length + ")</span>" +
      '<div class="segmented">' +
      ["popular", "newest", "oldest"].map(function (s) {
        return '<button type="button" class="seg-btn ' + (state.replySort === s ? "active" : "") + '" data-act="set-reply-sort" data-sort="' + s + '">' + s[0].toUpperCase() + s.slice(1) + "</button>";
      }).join("") +
      "</div></div>";

    return (
      header +
      renderPostCard(state, post, { detail: true }) +
      replyComposer +
      sortBar +
      (replies.length
        ? replies.map(function (r) { return renderPostCard(state, r, { hideReplyLine: true }); }).join("")
        : '<div class="empty-state"><h3>No replies yet</h3><p>Be the first to share a take on this thread.</p></div>')
    );
  }

  // ==================== 3. EXPLORE & ARTICLE ====================
  function renderArticleCard(state, art) {
    var isGame = state.uiMode === "GameMode";
    return (
      '<article class="post-card clickable" data-act="open-article" data-id="' + esc(art.id) + '" data-proto-id="article-card-' + esc(art.id) + '">' +
      '<div class="flex items-center justify-between gap-2 fs-12 text-muted">' +
      '<span><strong style="color:var(--foreground)">' + esc(art.source) + "</strong> · " + esc(art.timestamp) + "</span>" +
      '<span class="flex items-center gap-1">' +
      '<span class="badge badge-muted">' + esc(art.category) + "</span>" +
      (isGame && art.ticker ? '<span class="badge badge-brand mono">$' + esc(art.ticker) + "</span>" : "") +
      "</span></div>" +
      '<h3 style="margin:6px 0 4px;font-size:16px;line-height:1.3">' + esc(art.title) + "</h3>" +
      '<p class="fs-13 text-muted" style="margin:0 0 6px">' + esc(art.summary) + "</p>" +
      '<span class="fs-12 text-primary fw-700">Read full article →</span>' +
      "</article>"
    );
  }

  function renderExplore(state) {
    var isGame = state.uiMode === "GameMode";
    var q = (state.exploreQuery || "").trim().toLowerCase();
    var tabs = q
      ? ["Top", "Latest", "People", "Orgs"].concat(isGame ? ["Markets"] : [])
      : ["Trending", "News", "People", "Orgs"].concat(isGame ? ["Markets"] : []);
    if (tabs.indexOf(state.exploreTab) === -1) state.exploreTab = tabs[0];

    var header =
      '<div class="screen-header stacked" data-proto-id="explore-header">' +
      '<form class="flex items-center gap-2" style="padding:10px 16px" data-form="explore-search">' +
      '<div class="search-wrap flex-1">' +
      '<span class="search-ico">' + C.iconSvg("search", 16) + "</span>" +
      '<input class="input input-pill" name="q" type="search" value="' + esc(state.exploreQuery) + '" placeholder="' + (isGame ? "Search Feed, @handles, $tickers" : "Search Feed") + '"/>' +
      "</div>" +
      (q ? '<button type="button" class="btn btn-ghost btn-sm" data-act="clear-explore">Clear</button>' : "") +
      '<button type="submit" class="btn btn-primary btn-sm btn-pill">Search</button>' +
      "</form>" +
      (state.activeTag ? '<div class="flex items-center justify-between" style="padding:0 16px 8px"><span class="badge badge-brand">#' + esc(state.activeTag) + '</span><button type="button" class="fs-12 text-primary" data-act="clear-explore">Clear tag</button></div>' : "") +
      '<div class="underline-tabs">' +
      tabs.map(function (t) {
        return '<button type="button" class="underline-tab ' + (state.exploreTab === t ? "active" : "") + '" data-act="set-explore-tab" data-tab="' + t + '">' + t + "</button>";
      }).join("") +
      "</div></div>";

    var gate = renderStateGate(state, "Explore");
    if (gate) return header + gate;

    var body = "";
    if (state.exploreTab === "Trending") {
      var trends = state.trending.filter(function (t) { return isGame || !t.financial; });
      body +=
        '<div style="border-bottom:1px solid var(--border)">' +
        trends.map(function (t, i) {
          return (
            '<button type="button" class="post-card clickable" style="width:100%;text-align:left" data-act="' + (t.financial && isGame ? "open-perp" : "open-tag") + '" data-ticker="' + esc(t.title.replace(/^\$/, "")) + '" data-tag="' + esc(t.title.replace(/^#/, "")) + '">' +
            '<div class="flex items-center justify-between gap-2">' +
            '<div><div class="fs-12 text-muted">' + (i + 1) + " · " + (t.financial ? "Markets" : "Trending") + '</div><div class="fw-700">' + esc(t.title) + '</div><div class="fs-12 text-muted">' + esc(t.subtitle) + "</div></div>" +
            (isGame && t.metric ? '<span class="mono fw-700 text-primary fs-13">' + esc(t.metric) + "</span>" : "") +
            "</div></button>"
          );
        }).join("") +
        "</div>" +
        '<div class="flex items-center justify-between" style="padding:14px 16px 6px"><h2 class="screen-title">Top Stories</h2><button type="button" class="rail-link" data-act="set-explore-tab" data-tab="News">See all</button></div>' +
        state.articles.map(function (a) { return renderArticleCard(state, a); }).join("");
    } else if (state.exploreTab === "News") {
      body = state.articles.map(function (a) { return renderArticleCard(state, a); }).join("");
    } else if (state.exploreTab === "People") {
      var people = Object.keys(state.accounts).map(function (k) { return state.accounts[k]; }).filter(function (a) {
        return !q || a.displayName.toLowerCase().indexOf(q) !== -1 || a.handle.toLowerCase().indexOf(q) !== -1 || a.bio.toLowerCase().indexOf(q) !== -1;
      });
      body = people.length
        ? people.map(function (p) {
            var flw = state.following.indexOf(p.handle) !== -1;
            return (
              '<div class="post-card"><div class="flex items-center justify-between gap-3">' +
              '<button type="button" class="flex items-center gap-3 min-w-0" style="text-align:left" data-act="open-profile" data-handle="' + esc(p.handle) + '">' +
              avatarHtml(p, "avatar-md") +
              '<div class="min-w-0"><div class="flex items-center gap-1 fw-700">' + esc(p.displayName) + (p.isNpc ? C.verifiedSvg() : "") + '</div><div class="fs-12 text-muted">@' + esc(p.handle) + '</div><div class="fs-13 text-muted truncate">' + esc(p.bio) + "</div></div>" +
              "</button>" +
              (p.handle !== state.viewerHandle ? '<button type="button" class="btn btn-sm btn-pill ' + (flw ? "btn-outline" : "btn-primary") + '" data-act="toggle-follow" data-handle="' + esc(p.handle) + '">' + (flw ? "Following" : "Follow") + "</button>" : "") +
              "</div></div>"
            );
          }).join("")
        : '<div class="empty-state"><h3>No matching people</h3></div>';
    } else if (state.exploreTab === "Orgs") {
      var orgs = state.orgs.filter(function (o) {
        return !q || o.ticker.toLowerCase().indexOf(q) !== -1 || o.name.toLowerCase().indexOf(q) !== -1;
      });
      body = orgs.map(function (o) {
        var mark = E.calcPerpMarkCents(o, 0, 0).markCents;
        var pos = o.change24hPct >= 0;
        return (
          '<div class="post-card"><div class="flex items-center justify-between gap-3">' +
          '<div class="min-w-0">' +
          '<div class="flex items-center gap-2"><span class="fw-700">' + esc(o.name) + "</span>" + C.verifiedSvg() + (isGame ? '<span class="badge badge-brand mono">$' + esc(o.ticker) + "</span>" : "") + '<span class="badge badge-muted">' + esc(o.orgType) + "</span></div>" +
          '<p class="fs-13 text-muted" style="margin:4px 0 0">' + esc(o.desc) + "</p>" +
          "</div>" +
          (isGame
            ? '<div class="flex items-center gap-3"><div style="text-align:right"><div class="mono fw-700 fs-13">' + (mark / 100).toFixed(2) + ' pts</div><div class="mono fs-12 ' + (pos ? "text-ok" : "text-danger") + '">' + (pos ? "+" : "") + o.change24hPct.toFixed(1) + '%</div></div><button type="button" class="btn btn-primary btn-sm btn-pill" data-act="open-perp" data-ticker="' + esc(o.ticker) + '">Trade</button></div>'
            : '<button type="button" class="btn btn-outline btn-sm btn-pill" data-act="open-tag" data-tag="' + esc(o.name) + '">View</button>') +
          "</div></div>"
        );
      }).join("");
    } else if (state.exploreTab === "Markets" && isGame) {
      body = state.predictions.filter(function (p) { return !q || p.question.toLowerCase().indexOf(q) !== -1; })
        .slice(0, 6)
        .map(function (p) { return renderFeedMarketCard(state, p); }).join("");
    } else {
      // Top / Latest search
      var matched = state.posts.filter(function (p) {
        return !p.deleted && (!q || p.text.toLowerCase().indexOf(q) !== -1 || p.author.toLowerCase().indexOf(q) !== -1);
      });
      body = matched.length
        ? matched.map(function (p) { return renderPostCard(state, p); }).join("")
        : '<div class="empty-state"><h3>No results for "' + esc(state.exploreQuery) + '"</h3><p>Try searching a ticker like $NVDAI or a character like @saima.</p></div>';
    }

    return header + body;
  }

  function renderArticleDetail(state) {
    var isGame = state.uiMode === "GameMode";
    var art = state.articles.find(function (a) { return a.id === state.routeParam; }) || state.articles[0];
    var relPred = art.marketId ? state.predictions.find(function (p) { return p.id === art.marketId; }) : null;
    return (
      '<div class="screen-header" data-proto-id="article-detail-header">' +
      '<div class="flex items-center gap-3">' +
      '<button type="button" class="back-btn" aria-label="Back to Explore" data-act="nav" data-route="Explore">' + C.iconSvg("back", 18) + "</button>" +
      '<h1 class="screen-title">Article</h1>' +
      "</div></div>" +
      '<div class="panel-pad" data-proto-id="article-body">' +
      '<div class="flex items-center gap-2 fs-12 text-muted">' +
      '<span class="fw-700" style="color:var(--foreground)">' + esc(art.source) + "</span> · " + esc(art.fullTime) +
      '<span class="badge badge-muted">' + esc(art.category) + "</span>" +
      (isGame && art.ticker ? '<button type="button" class="badge badge-brand mono" data-act="open-perp" data-ticker="' + esc(art.ticker) + '">$' + esc(art.ticker) + "</button>" : "") +
      "</div>" +
      '<h2 style="margin:0;font-size:24px;line-height:1.25">' + esc(art.title) + "</h2>" +
      '<p class="fs-14 text-muted" style="margin:0">' + esc(art.summary) + "</p>" +
      '<div style="border-top:1px solid var(--border);padding-top:12px;display:flex;flex-direction:column;gap:10px">' +
      art.body.map(function (para) {
        if (para.indexOf("## ") === 0) return '<h3 style="margin:6px 0 0;font-size:17px">' + esc(para.slice(3)) + "</h3>";
        return '<p style="margin:0;line-height:1.6">' + renderTaggedText(para, isGame) + "</p>";
      }).join("") +
      "</div>" +
      "</div>" +
      (isGame && relPred
        ? '<div style="border-top:1px solid var(--border)"><div style="padding:12px 16px 0" class="fs-12 fw-700 text-muted">RELATED MARKET</div>' + renderFeedMarketCard(state, relPred) + "</div>"
        : "") +
      '<div style="border-top:1px solid var(--border);padding:14px 16px 4px"><h3 class="screen-title">More Articles</h3></div>' +
      state.articles.filter(function (a) { return a.id !== art.id; }).map(function (a) { return renderArticleCard(state, a); }).join("")
    );
  }

  // ==================== 4. MARKETS DASHBOARD ====================
  function renderMarkets(state) {
    var openPreds = state.predictions.filter(function (p) { return p.phase === "Trading"; });
    var closedPreds = state.predictions.filter(function (p) { return p.phase !== "Trading"; });
    var header =
      '<div class="screen-header" data-proto-id="markets-header">' +
      '<div class="flex items-center gap-3 wrap">' +
      '<h1 class="screen-title">Markets</h1>' +
      '<span class="badge badge-muted mono"><span class="live-dot"></span>Day ' + state.world.day + " · Hour " + state.world.hour + " · " + esc(state.world.phase) + "</span>" +
      (state.signedIn
        ? '<span class="badge badge-outline mono">' + E.formatPts(state.cashCents) + " spendable</span>"
        : '<span class="fs-12 text-muted">Starting capital: 100 pts — trade to climb the leaderboard</span>') +
      "</div>" +
      '<div class="flex items-center gap-2">' +
      '<button type="button" class="btn btn-ghost btn-icon" aria-label="Trading tutorial" data-act="open-tutorial">' + C.iconSvg("help", 17) + "</button>" +
      '<button type="button" class="btn btn-outline btn-sm" data-act="nav" data-route="Leaderboard">Leaderboard</button>' +
      (state.signedIn
        ? '<button type="button" class="btn btn-outline btn-sm" data-act="nav" data-route="Wallet">Wallet</button>'
        : '<button type="button" class="btn btn-primary btn-sm btn-pill" data-act="open-join" data-tab="email">Claim 100 pts</button>') +
      "</div></div>";

    var gate = renderStateGate(state, "Markets");
    if (gate) return header + gate;

    var q = (state.marketsSearch || "").trim().toLowerCase();
    var tabsBar =
      '<div class="wide-toolbar" data-proto-id="markets-toolbar">' +
      '<div class="flex items-center gap-2">' +
      '<button type="button" class="underline-tab compact ' + (state.marketsTab === "perps" ? "active" : "") + '" data-act="set-markets-tab" data-tab="perps">Perps (' + state.orgs.length + ")</button>" +
      '<button type="button" class="underline-tab compact ' + (state.marketsTab === "predictions" ? "active" : "") + '" data-act="set-markets-tab" data-tab="predictions">Predictions (' + openPreds.length + ")</button>" +
      "</div>" +
      '<div class="flex items-center gap-2 wrap">' +
      (state.marketsTab === "predictions"
        ? '<div class="segmented">' +
          '<button type="button" class="seg-btn ' + (state.predFilter === "active" ? "active" : "") + '" data-act="set-pred-filter" data-filter="active">Active (' + openPreds.length + ")</button>" +
          '<button type="button" class="seg-btn ' + (state.predFilter === "closed" ? "active" : "") + '" data-act="set-pred-filter" data-filter="closed">Closed (' + closedPreds.length + ")</button>" +
          "</div>"
        : "") +
      '<input class="input" style="width:190px;height:32px;font-size:13px" placeholder="Search markets…" value="' + esc(state.marketsSearch) + '" data-input="markets-search"/>' +
      '<button type="button" class="btn btn-sm ' + (state.watchlistOnly ? "btn-primary" : "btn-outline") + '" data-act="toggle-watchlist-only">' + C.iconSvg("star", 14, state.watchlistOnly) + " Watchlist</button>" +
      "</div></div>";

    var table = "";
    if (state.marketsTab === "perps") {
      var rows = state.orgs.filter(function (o) {
        if (state.watchlistOnly && !o.watched) return false;
        return !q || o.ticker.toLowerCase().indexOf(q) !== -1 || o.name.toLowerCase().indexOf(q) !== -1;
      });
      table =
        '<div class="data-table-wrap" data-proto-id="perps-table"><table class="data-table"><thead><tr>' +
        '<th style="width:36px"></th><th>Market</th><th class="num">Mark Price</th><th class="num">24h %</th><th class="num">24h Vol</th><th class="num">Open Interest</th><th class="num">8h Funding</th>' +
        "</tr></thead><tbody>" +
        rows.map(function (o) {
          var mark = E.calcPerpMarkCents(o, 0, 0);
          var pos = o.change24hPct >= 0;
          var fundPos = o.fundingRatePct >= 0;
          return (
            '<tr class="row-clickable" data-act="open-perp" data-ticker="' + esc(o.ticker) + '">' +
            '<td><button type="button" class="btn btn-ghost btn-icon" aria-label="Watch ' + esc(o.ticker) + '" data-act="watch-org" data-ticker="' + esc(o.ticker) + '">' + C.iconSvg("star", 15, o.watched) + "</button></td>" +
            '<td><div class="flex items-center gap-2">' +
            '<span class="avatar avatar-sm" style="background:' + D.avatarBg(o.ticker) + '">' + esc(o.ticker.slice(0, 2)) + "</span>" +
            '<div><div class="flex items-center gap-1"><span class="mono fw-700">$' + esc(o.ticker) + '</span><span class="badge badge-muted mono">20x</span></div><div class="fs-12 text-muted">' + esc(o.name) + "</div></div>" +
            "</div></td>" +
            '<td class="num fw-700">' + (mark.markCents / 100).toFixed(2) + " pts</td>" +
            '<td class="num"><span class="badge ' + (pos ? "badge-ok" : "badge-danger") + ' mono">' + (pos ? "+" : "") + o.change24hPct.toFixed(1) + "%</span></td>" +
            '<td class="num">' + o.vol24hPts.toLocaleString() + " pts</td>" +
            '<td class="num">' + Math.round((o.longOI + o.shortOI) / 100).toLocaleString() + " pts</td>" +
            '<td class="num ' + (fundPos ? "text-ok" : "text-danger") + '">' + (fundPos ? "+" : "") + o.fundingRatePct.toFixed(4) + "%</td>" +
            "</tr>"
          );
        }).join("") +
        "</tbody></table></div>";
    } else {
      var plist = (state.predFilter === "active" ? openPreds : closedPreds).filter(function (p) {
        if (state.watchlistOnly && !p.watched) return false;
        return !q || p.question.toLowerCase().indexOf(q) !== -1 || p.category.toLowerCase().indexOf(q) !== -1;
      });
      table =
        '<div class="data-table-wrap" data-proto-id="predictions-table"><table class="data-table"><thead><tr>' +
        '<th style="width:36px"></th><th>Question</th><th class="num">YES %</th><th class="num">Liquidity</th><th class="num">Status / Time</th>' +
        "</tr></thead><tbody>" +
        plist.map(function (p) {
          var yesPct = Math.round(E.calcPredictionOddsBps(p) / 100);
          var badge =
            p.phase === "Trading"
              ? '<span class="badge badge-muted mono">' + esc(p.timeframe) + " · " + esc(p.timeLeft) + "</span>"
              : p.phase === "Resolved"
                ? '<span class="badge ' + (p.outcome === "YES" ? "badge-ok" : "badge-danger") + '">Resolved ' + p.outcome + "</span>"
                : p.phase === "Cancelled"
                  ? '<span class="badge badge-muted">Cancelled</span>'
                  : '<span class="badge badge-warn">Manual Hold</span>';
          return (
            '<tr class="row-clickable" data-act="open-pred" data-id="' + esc(p.id) + '">' +
            '<td><button type="button" class="btn btn-ghost btn-icon" aria-label="Watch market" data-act="watch-pred" data-id="' + esc(p.id) + '">' + C.iconSvg("star", 15, p.watched) + "</button></td>" +
            '<td><div class="fw-700 fs-13">' + esc(p.question) + '</div><div class="flex items-center gap-1" style="margin-top:3px"><span class="badge badge-muted">' + esc(p.category) + "</span>" + (p.ticker ? '<span class="mono fs-12 text-muted">$' + esc(p.ticker) + "</span>" : "") + "</div></td>" +
            '<td class="num"><div class="fw-700 text-ok">' + yesPct + '%</div><div class="fmc-split-bar" style="width:88px;margin-left:auto"><div class="fmc-split-yes" style="width:' + yesPct + '%"></div></div></td>' +
            '<td class="num">' + p.liquidityPts + " pts</td>" +
            '<td class="num">' + badge + "</td>" +
            "</tr>"
          );
        }).join("") +
        "</tbody></table></div>";
    }

    return header + tabsBar + table;
  }

  // ==================== 5. TRADING TERMINAL (PERP & PREDICTION) ====================
  function renderTerminalPositionsList(state) {
    var html = "";
    if (!state.signedIn) {
      return '<div class="empty-state" style="padding:20px"><p>Sign in to view and manage open positions.</p></div>';
    }
    if (state.perpPositions.length === 0 && state.predPositions.length === 0) {
      return '<div class="empty-state" style="padding:20px"><p>No open positions yet.</p></div>';
    }
    state.perpPositions.forEach(function (pos) {
      var org = state.orgs.find(function (o) { return o.ticker === pos.ticker; });
      var eq = E.calcPerpEquityCents(pos, org);
      html +=
        '<div class="pos-card" data-proto-id="pos-perp-' + esc(pos.ticker) + '">' +
        '<div class="flex items-center justify-between">' +
        '<button type="button" class="flex items-center gap-1 fw-700" data-act="open-perp" data-ticker="' + esc(pos.ticker) + '">' +
        '<span class="badge ' + (pos.side === "LONG" ? "badge-ok" : "badge-danger") + '">' + pos.side + " " + pos.leverage + "x</span>" +
        '<span class="mono">$' + esc(pos.ticker) + "</span>" +
        "</button>" +
        '<span class="mono fw-700 fs-13 ' + (eq.pnlCents >= 0 ? "text-ok" : "text-danger") + '">' + E.formatPts(eq.pnlCents, { signed: true }) + "</span>" +
        "</div>" +
        (eq.nearLiq ? '<div class="alert-box warn" style="padding:6px 8px;font-size:11px">' + C.iconSvg("alert", 13) + " Near Liq (" + eq.liqDistPct.toFixed(1) + "% away)</div>" : "") +
        '<div class="summary-line fs-12"><span class="k">Size / Liq</span><span class="v">' + E.formatPts(pos.sizeCents) + " · " + (pos.liqCents / 100).toFixed(2) + "</span></div>" +
        '<button type="button" class="btn btn-outline btn-sm btn-full" data-act="confirm-close-perp" data-id="' + esc(pos.id) + '">Close Position</button>' +
        "</div>";
    });
    state.predPositions.forEach(function (pp) {
      var pred = state.predictions.find(function (p) { return p.id === pp.marketId; });
      if (!pred) return;
      var yesPct = Math.round(E.calcPredictionOddsBps(pred) / 100);
      var currPct = pp.side === "YES" ? yesPct : (100 - yesPct);
      var valCents = Math.round((pp.sharesCentUnits * currPct) / 100);
      var pnl = valCents - pp.costCents;
      html +=
        '<div class="pos-card" data-proto-id="pos-pred-' + esc(pp.marketId) + '">' +
        '<div class="flex items-center justify-between">' +
        '<span class="badge ' + (pp.side === "YES" ? "badge-ok" : "badge-danger") + '">' + pp.side + "</span>" +
        '<span class="mono fw-700 fs-13 ' + (pnl >= 0 ? "text-ok" : "text-danger") + '">' + E.formatPts(pnl, { signed: true }) + "</span>" +
        "</div>" +
        '<button type="button" class="fs-12 fw-700" style="text-align:left" data-act="open-pred" data-id="' + esc(pred.id) + '">' + esc(pred.question) + "</button>" +
        '<div class="summary-line fs-12"><span class="k">' + (pp.sharesCentUnits / 100).toFixed(2) + ' shares</span><span class="v">' + pp.avgPriceCents + "¢ → " + currPct + "¢</span></div>" +
        "</div>";
    });
    return html;
  }

  function renderTerminalOrderPane(state, isPerp, org, pred) {
    if (isPerp) {
      var existing = state.signedIn ? state.perpPositions.find(function (p) { return p.ticker === org.ticker; }) : null;
      if (existing) {
        var eq = E.calcPerpEquityCents(existing, org);
        var rm = state.perpOrder.rebalanceMode;
        var amtPts = parseFloat(state.perpOrder.rebalancePts) || 0;
        return (
          '<div class="flex items-center justify-between"><span class="fw-700">Manage $' + esc(org.ticker) + '</span><span class="mono fs-12 text-muted">Avail ' + E.formatPts(state.cashCents) + "</span></div>" +
          '<div class="pos-card">' +
          '<div class="flex items-center justify-between"><span class="badge ' + (existing.side === "LONG" ? "badge-ok" : "badge-danger") + '">' + existing.side + " " + existing.leverage + 'x</span><span class="mono fw-700 ' + (eq.pnlCents >= 0 ? "text-ok" : "text-danger") + '">' + E.formatPts(eq.pnlCents, { signed: true }) + "</span></div>" +
          (eq.nearLiq ? '<div class="alert-box warn">' + C.iconSvg("alert", 14) + " Near liquidation (" + eq.liqDistPct.toFixed(1) + "% distance)</div>" : "") +
          '<div class="summary-line fs-12"><span class="k">Size</span><span class="v">' + E.formatPts(existing.sizeCents) + "</span></div>" +
          '<div class="summary-line fs-12"><span class="k">Entry / Mark</span><span class="v">' + (existing.entryCents / 100).toFixed(2) + " / " + (eq.markCents / 100).toFixed(2) + "</span></div>" +
          '<div class="summary-line fs-12"><span class="k">Est. Liq (2.5% maint)</span><span class="v text-warn">' + (existing.liqCents / 100).toFixed(2) + "</span></div>" +
          "</div>" +
          '<div class="segmented" style="display:grid;grid-template-columns:repeat(4,1fr)">' +
          ["add", "reduce", "close", "flip"].map(function (m) {
            return '<button type="button" class="seg-btn ' + (rm === m ? "active" : "") + '" data-act="set-rebalance-mode" data-mode="' + m + '">' + m[0].toUpperCase() + m.slice(1) + "</button>";
          }).join("") +
          "</div>" +
          (rm !== "close"
            ? '<div class="flex-col gap-2"><label class="fs-12 text-muted">' + (rm === "reduce" ? "Reduce Notional (pts)" : "Margin (pts)") + '</label><input class="input mono" type="number" min="1" step="1" value="' + esc(state.perpOrder.rebalancePts) + '" data-input="rebalance-pts"/></div>'
            : '<div class="alert-box info">Closing removes OI first and settles at post-close mark minus 0.1% fee (capped at equity).</div>') +
          '<button type="button" class="btn btn-primary btn-full" data-act="submit-rebalance-perp" data-id="' + esc(existing.id) + '">' +
          (rm === "close" ? "Close " + existing.side + " Position" : rm === "flip" ? "Flip to " + (existing.side === "LONG" ? "SHORT" : "LONG") : (rm === "add" ? "Add " : "Reduce ") + amtPts.toFixed(2) + " pts") +
          "</button>"
        );
      }

      var marginPts = parseFloat(state.perpOrder.marginPts) || 0;
      var marginCents = Math.round(marginPts * 100);
      var lev = state.perpOrder.leverage;
      var q = E.quotePerpOpen(org, state.perpOrder.side, marginCents, lev);
      var insufficient = state.signedIn && q.ok && q.totalRequired > state.cashCents;
      return (
        '<div class="flex items-center justify-between"><span class="fw-700">Trade $' + esc(org.ticker) + '</span><span class="mono fs-12 text-muted">Avail ' + E.formatPts(state.cashCents) + "</span></div>" +
        '<div class="polarity-toggle">' +
        '<button type="button" class="pol-btn ' + (state.perpOrder.side === "LONG" ? "active-yes" : "") + '" data-act="set-perp-side" data-side="LONG">Long</button>' +
        '<button type="button" class="pol-btn ' + (state.perpOrder.side === "SHORT" ? "active-no" : "") + '" data-act="set-perp-side" data-side="SHORT">Short</button>' +
        "</div>" +
        '<div class="flex-col gap-2">' +
        '<label class="fs-12 text-muted">Margin (pts)</label>' +
        '<input class="input mono" type="number" min="0" step="1" value="' + esc(state.perpOrder.marginPts) + '" data-input="perp-margin"/>' +
        '<div class="preset-row">' +
        [25, 50, 75, 100].map(function (pct) {
          return '<button type="button" class="btn btn-outline btn-sm" data-act="perp-pct" data-pct="' + pct + '">' + (pct === 100 ? "MAX" : pct + "%") + "</button>";
        }).join("") +
        "</div></div>" +
        '<div class="flex-col gap-2">' +
        '<div class="flex items-center justify-between"><label class="fs-12 text-muted">Leverage</label><span class="badge ' + (lev >= 10 ? "badge-warn" : "badge-brand") + ' mono">' + lev + "x</span></div>" +
        '<input type="range" min="1" max="20" value="' + lev + '" data-input="perp-lev"/>' +
        '<div class="preset-row five">' +
        [1, 2, 5, 10, 20].map(function (lv) {
          return '<button type="button" class="btn btn-sm ' + (lev === lv ? "btn-primary" : "btn-outline") + '" data-act="set-perp-lev" data-lev="' + lv + '">' + lv + "x</button>";
        }).join("") +
        "</div></div>" +
        (q.ok
          ? '<div class="summary-box">' +
            '<div class="summary-line"><span class="k">Notional Size</span><span class="v">' + E.formatPts(q.sizeCents) + "</span></div>" +
            '<div class="summary-line"><span class="k">Est. Entry (post-OI fill)</span><span class="v">' + (q.entryCents / 100).toFixed(2) + " pts</span></div>" +
            '<div class="summary-line"><span class="k">Adverse Price Impact</span><span class="v">' + (q.impactPct >= 0 ? "+" : "") + q.impactPct.toFixed(3) + "%</span></div>" +
            '<div class="summary-line"><span class="k">Est. Liquidation</span><span class="v ' + (q.liqDistPct < 10 ? "text-warn" : "") + '">' + (q.liqCents / 100).toFixed(2) + " (" + q.liqDistPct.toFixed(1) + "%)</span></div>" +
            '<div class="summary-line"><span class="k">Fee (10 bps round-up)</span><span class="v">' + E.formatPts(q.feeCents) + "</span></div>" +
            '<div class="summary-line"><span class="k fw-700">Total Required</span><span class="v">' + E.formatPts(q.totalRequired) + "</span></div>" +
            "</div>"
          : '<div class="alert-box warn">' + esc(q.error) + "</div>") +
        (insufficient ? '<div class="alert-box danger">Insufficient virtual points (' + E.formatPts(state.cashCents) + " available). Starting capital is fixed at 100 pts with no refills.</div>" : "") +
        '<button type="button" class="btn ' + (state.perpOrder.side === "LONG" ? "btn-ok" : "btn-danger") + ' btn-lg btn-full" ' + (!q.ok || insufficient ? "disabled" : "") + ' data-act="confirm-open-perp">Open ' + state.perpOrder.side + " " + lev + "x</button>" +
        '<div class="fs-12 text-muted" style="text-align:center">Virtual points with no cash value · Shared cap ' + state.rateUsage.trades + "/120 trades/hr</div>"
      );
    }

    // Prediction Order Panel
    var yesPct = Math.round(E.calcPredictionOddsBps(pred) / 100);
    var noPct = 100 - yesPct;
    var held = state.predPositions.find(function (pp) { return pp.marketId === pred.id && pp.side === state.predOrder.side; });
    var heldShares = held ? held.sharesCentUnits : 0;

    if (pred.phase !== "Trading") {
      return (
        '<div class="flex items-center justify-between"><span class="fw-700">Trade Prediction</span><button type="button" class="btn btn-outline btn-sm" data-act="open-rules" data-id="' + esc(pred.id) + '">Rules</button></div>' +
        '<div class="card-box">' +
        '<span class="badge ' + (pred.phase === "Resolved" ? "badge-ok" : pred.phase === "ManualReviewHold" ? "badge-warn" : "badge-muted") + '">' + esc(pred.phase) + (pred.outcome ? " · " + pred.outcome : "") + "</span>" +
        '<p class="fs-13 text-muted" style="margin:0">' + esc(pred.criteria) + "</p>" +
        (pred.articleId ? '<button type="button" class="btn btn-outline btn-sm" data-act="open-article" data-id="' + esc(pred.articleId) + '">View Resolution Article</button>' : "") +
        "</div>"
      );
    }

    var isBuy = state.predOrder.action === "BUY";
    var pq = isBuy
      ? E.quotePredictionBuy(pred, state.predOrder.side, Math.round((parseFloat(state.predOrder.amountPts) || 0) * 100))
      : E.quotePredictionSell(pred, state.predOrder.side, Math.round((parseFloat(state.predOrder.sellShares) || 0) * 100), heldShares);
    var insuffPred = isBuy && state.signedIn && pq.ok && pq.grossCents > state.cashCents;

    return (
      '<div class="flex items-center justify-between"><span class="fw-700">Trade Prediction</span><button type="button" class="btn btn-outline btn-sm" data-act="open-rules" data-id="' + esc(pred.id) + '">Rules</button></div>' +
      '<div class="segmented" style="display:grid;grid-template-columns:1fr 1fr">' +
      '<button type="button" class="seg-btn ' + (isBuy ? "active" : "") + '" data-act="set-pred-action" data-action="BUY">Buy</button>' +
      '<button type="button" class="seg-btn ' + (!isBuy ? "active" : "") + '" data-act="set-pred-action" data-action="SELL">Sell</button>' +
      "</div>" +
      '<div class="polarity-toggle">' +
      '<button type="button" class="pol-btn ' + (state.predOrder.side === "YES" ? "active-yes" : "") + '" data-act="set-pred-side" data-side="YES">YES ' + yesPct + "¢</button>" +
      '<button type="button" class="pol-btn ' + (state.predOrder.side === "NO" ? "active-no" : "") + '" data-act="set-pred-side" data-side="NO">NO ' + noPct + "¢</button>" +
      "</div>" +
      (isBuy
        ? '<div class="flex-col gap-2"><div class="flex justify-between fs-12 text-muted"><label>Amount (pts)</label><span class="mono">Avail ' + E.formatPts(state.cashCents) + '</span></div><input class="input mono" type="number" min="1" step="1" value="' + esc(state.predOrder.amountPts) + '" data-input="pred-amount"/><div class="preset-row">' +
          [25, 50, 75, 100].map(function (pct) {
            return '<button type="button" class="btn btn-outline btn-sm" data-act="pred-pct" data-pct="' + pct + '">' + (pct === 100 ? "MAX" : pct + "%") + "</button>";
          }).join("") +
          "</div></div>"
        : '<div class="flex-col gap-2"><div class="flex justify-between fs-12 text-muted"><label>Shares to Sell</label><span class="mono">Held ' + (heldShares / 100).toFixed(2) + '</span></div><input class="input mono" type="number" min="1" step="1" value="' + esc(state.predOrder.sellShares) + '" data-input="pred-shares"/><button type="button" class="btn btn-outline btn-sm" data-act="pred-sell-max">Sell Max (' + (heldShares / 100).toFixed(2) + ")</button></div>") +
      (pq.ok
        ? '<div class="summary-box">' +
          (isBuy
            ? '<div class="summary-line"><span class="k">Est. Shares</span><span class="v">' + (pq.sharesOut / 100).toFixed(2) + "</span></div>" +
              '<div class="summary-line"><span class="k">Avg Price</span><span class="v">' + pq.avgPriceCents + "¢</span></div>" +
              '<div class="summary-line"><span class="k">Odds Move</span><span class="v ' + (pq.moveBps >= 500 ? "text-warn" : "") + '">' + (pq.oldYesBps / 100).toFixed(1) + "% → " + (pq.newYesBps / 100).toFixed(1) + "%</span></div>" +
              '<div class="summary-line"><span class="k">Fee (10 bps round-up)</span><span class="v">' + E.formatPts(pq.feeCents) + "</span></div>" +
              '<div class="summary-line"><span class="k fw-700">Est. Payout (1 pt/sh)</span><span class="v text-ok">' + E.formatPts(pq.payoutCents) + " (+" + pq.roiPct.toFixed(0) + "%)</span></div>"
            : '<div class="summary-line"><span class="k">Gross Proceeds</span><span class="v">' + E.formatPts(pq.grossCents) + "</span></div>" +
              '<div class="summary-line"><span class="k">Fee (10 bps round-up)</span><span class="v">' + E.formatPts(pq.feeCents) + "</span></div>" +
              '<div class="summary-line"><span class="k fw-700">Net Credit</span><span class="v text-ok">' + E.formatPts(pq.netProceeds) + "</span></div>") +
          "</div>"
        : '<div class="alert-box warn">' + esc(pq.error) + "</div>") +
      (insuffPred ? '<div class="alert-box danger">Insufficient virtual points (' + E.formatPts(state.cashCents) + " available). No refills or deposits.</div>" : "") +
      '<button type="button" class="btn ' + (state.predOrder.side === "YES" ? "btn-ok" : "btn-danger") + ' btn-lg btn-full" ' + (!pq.ok || insuffPred ? "disabled" : "") + ' data-act="confirm-pred-trade">' + (isBuy ? "Buy " : "Sell ") + state.predOrder.side + "</button>" +
      '<div class="fs-12 text-muted" style="text-align:center">CPMM 2%–98% bounds · 20% max single-trade move</div>'
    );
  }

  function renderTerminal(state) {
    var isPerp = state.terminalKind === "perp";
    var org = isPerp ? (state.orgs.find(function (o) { return o.ticker === state.terminalId; }) || state.orgs[0]) : null;
    var pred = !isPerp ? (state.predictions.find(function (p) { return p.id === state.terminalId; }) || state.predictions[0]) : null;

    var headLeft = isPerp
      ? '<span class="avatar avatar-sm" style="background:' + D.avatarBg(org.ticker) + '">' + esc(org.ticker.slice(0, 2)) + '</span>' +
        '<div><div class="flex items-center gap-2"><span class="mono fw-700">$' + esc(org.ticker) + '</span><span class="badge ' + (org.change24hPct >= 0 ? "badge-ok" : "badge-danger") + ' mono">' + (org.change24hPct >= 0 ? "+" : "") + org.change24hPct.toFixed(1) + '%</span></div><div class="fs-12 text-muted">' + esc(org.name) + " · Spot index (NPC-only) + 20x Perp</div></div>"
      : '<div class="min-w-0"><div class="fw-700 fs-14 truncate">' + esc(pred.question) + '</div><div class="fs-12 text-muted">' + esc(pred.category) + " · " + esc(pred.timeframe) + " · " + esc(pred.timeLeft) + "</div></div>";

    var header =
      '<div class="screen-header" data-proto-id="terminal-header">' +
      '<div class="flex items-center gap-3 min-w-0">' +
      '<button type="button" class="btn btn-outline btn-sm" data-act="nav" data-route="Markets">← Markets</button>' +
      headLeft +
      "</div>" +
      '<div class="flex items-center gap-2">' +
      '<button type="button" class="btn btn-ghost btn-icon" aria-label="Tutorial" data-act="open-tutorial">' + C.iconSvg("help", 17) + "</button>" +
      '<button type="button" class="btn btn-primary btn-sm" style="display:none" id="mobile-order-trigger" data-act="open-mobile-order">Trade</button>' +
      "</div></div>";

    var gate = renderStateGate(state, "Trading terminal");
    if (gate) return header + gate;

    var tabContent = "";
    if (state.terminalTab === "chart") {
      if (isPerp) {
        var mk = E.calcPerpMarkCents(org, 0, 0);
        var pos = org.change24hPct >= 0;
        tabContent =
          '<div class="chart-panel" data-proto-id="perp-chart">' +
          '<div class="chart-head">' +
          '<div><div class="mono" style="font-size:26px;font-weight:700">' + (mk.markCents / 100).toFixed(2) + ' pts</div>' +
          '<div class="flex items-center gap-2 fs-12 mono"><span class="' + (pos ? "text-ok" : "text-danger") + ' fw-700">' + (pos ? "+" : "") + org.change24hPct.toFixed(1) + "% (" + state.terminalChartRange + ')</span><span class="text-muted">Index ' + (org.indexCents / 100).toFixed(2) + " · OI Prem " + (mk.premBps >= 0 ? "+" : "") + (mk.premBps / 100).toFixed(2) + "%</span></div></div>" +
          '<div class="segmented">' +
          ["1H", "4H", "1D", "1W", "ALL"].map(function (r) {
            return '<button type="button" class="seg-btn ' + (state.terminalChartRange === r ? "active" : "") + '" data-act="set-term-range" data-range="' + r + '">' + r + "</button>";
          }).join("") +
          "</div></div>" +
          '<div class="chart-svg-wrap">' + C.renderPerpPriceChart(org.series[state.terminalChartRange], mk.markCents / 100, pos) + "</div>" +
          '<div class="kpi-grid">' +
          '<div class="kpi-card"><span class="kpi-label">Index (NPC Spot)</span><span class="kpi-val fs-14">' + (org.indexCents / 100).toFixed(2) + "</span></div>" +
          '<div class="kpi-card"><span class="kpi-label">Long / Short OI</span><span class="kpi-val fs-14">' + Math.round(org.longOI / 100) + " / " + Math.round(org.shortOI / 100) + "</span></div>" +
          '<div class="kpi-card"><span class="kpi-label">8h Funding</span><span class="kpi-val fs-14 ' + (org.fundingRatePct >= 0 ? "text-ok" : "text-danger") + '">' + (org.fundingRatePct >= 0 ? "+" : "") + org.fundingRatePct.toFixed(4) + "%</span></div>" +
          '<div class="kpi-card"><span class="kpi-label">Next Funding</span><span class="kpi-val fs-14">08:00 UTC</span></div>' +
          "</div></div>";
      } else {
        var yPct = Math.round(E.calcPredictionOddsBps(pred) / 100);
        tabContent =
          '<div class="chart-panel" data-proto-id="pred-chart">' +
          '<div class="chart-head">' +
          '<div class="flex items-center gap-4">' +
          '<div><span class="fs-12 text-muted">YES</span><div class="mono fw-700 text-ok" style="font-size:24px">' + yPct + "%</div></div>" +
          '<div><span class="fs-12 text-muted">NO</span><div class="mono fw-700 text-danger" style="font-size:24px">' + (100 - yPct) + "%</div></div>" +
          "</div>" +
          '<div class="segmented">' +
          ["1H", "4H", "1D", "1W", "ALL"].map(function (r) {
            return '<button type="button" class="seg-btn ' + (state.terminalChartRange === r ? "active" : "") + '" data-act="set-term-range" data-range="' + r + '">' + r + "</button>";
          }).join("") +
          "</div></div>" +
          '<div class="chart-svg-wrap">' + C.renderPredictionProbChart(pred.series[state.terminalChartRange]) + "</div>" +
          '<div class="summary-box"><div class="fs-12 text-muted">Resolution Criteria</div><div class="fs-13">' + esc(pred.criteria) + "</div></div>" +
          "</div>";
      }
    } else if (state.terminalTab === "social") {
      var relPosts = state.posts.filter(function (p) {
        if (p.deleted) return false;
        if (isPerp) return p.ticker === org.ticker || p.text.indexOf("$" + org.ticker) !== -1;
        return p.marketId === pred.id || (pred.ticker && p.ticker === pred.ticker);
      });
      tabContent =
        '<div class="panel-pad" style="border-bottom:1px solid var(--border)"><button type="button" class="btn btn-primary btn-sm btn-pill" data-act="open-compose" data-prefill="' + (isPerp ? "$" + esc(org.ticker) + " " : "") + '">Share your thesis…</button></div>' +
        (relPosts.length ? relPosts.map(function (p) { return renderPostCard(state, p); }).join("") : '<div class="empty-state"><h3>No posts on this market yet</h3></div>');
    } else if (state.terminalTab === "trades") {
      var tfeed = state.tradesFeed.filter(function (t) {
        return isPerp ? t.ticker === org.ticker : (t.marketId === pred.id || (pred.ticker && t.ticker === pred.ticker));
      });
      tabContent = (tfeed.length ? tfeed : state.tradesFeed).map(function (t) {
        var a = state.accounts[t.handle] || { handle: t.handle, displayName: t.handle, isNpc: t.isNpc };
        var isGood = t.action.indexOf("LONG") !== -1 || t.action.indexOf("BUY") !== -1;
        return (
          '<div class="post-card"><div class="flex items-center justify-between gap-2">' +
          '<div class="flex items-center gap-2">' +
          avatarHtml(a, "avatar-sm") +
          '<div><div class="flex items-center gap-1 fs-13 fw-700">' + esc(a.displayName) + (t.isNpc ? '<span class="badge badge-muted">NPC</span>' : "") + '<span class="badge ' + (isGood ? "badge-ok" : "badge-danger") + '">' + esc(t.action) + (t.lev ? " " + t.lev + "x" : "") + '</span></div><div class="fs-12 text-muted mono">@' + esc(t.handle) + " · " + esc(t.price) + (t.shares ? " · " + t.shares + " sh" : "") + "</div></div>" +
          "</div>" +
          '<div style="text-align:right"><div class="mono fw-700 fs-13">' + esc(t.pts) + '</div><div class="fs-12 text-muted">' + esc(t.time) + "</div></div>" +
          "</div></div>"
        );
      }).join("");
    } else {
      tabContent = '<div class="panel-pad">' + renderTerminalPositionsList(state) + "</div>";
    }

    var totalPos = state.perpPositions.length + state.predPositions.length;
    return (
      header +
      '<div class="terminal-grid" data-proto-id="trading-terminal">' +
      '<div class="terminal-pane">' +
      '<div class="underline-tabs">' +
      [
        ["chart", "Chart"],
        ["social", "Social"],
        ["trades", "Trades (" + state.tradesFeed.length + ")"],
        ["positions", "Positions (" + totalPos + ")"],
      ].map(function (it) {
        return '<button type="button" class="underline-tab compact ' + (state.terminalTab === it[0] ? "active" : "") + '" data-act="set-term-tab" data-tab="' + it[0] + '">' + it[1] + "</button>";
      }).join("") +
      "</div>" +
      tabContent +
      "</div>" +
      '<aside class="terminal-order-pane" data-proto-id="order-entry-panel">' +
      renderTerminalOrderPane(state, isPerp, org, pred) +
      "</aside>" +
      '<aside class="terminal-pos-pane" data-proto-id="positions-sidebar">' +
      '<div class="fw-700 fs-14">Open Positions (' + totalPos + ")</div>" +
      renderTerminalPositionsList(state) +
      "</aside>" +
      "</div>"
    );
  }

  // ==================== 6. WALLET ====================
  function renderWallet(state) {
    var header =
      '<div class="screen-header" data-proto-id="wallet-header">' +
      '<div><h1 class="screen-title">Wallet</h1><div class="screen-subtitle">Starting capital: 100 pts (fixed one-time grant, virtual points with no cash value)</div></div>' +
      '<button type="button" class="btn btn-primary btn-sm btn-pill" data-act="nav" data-route="Markets">Markets</button>' +
      "</div>";
    var gate = renderStateGate(state, "Wallet");
    if (gate) return header + gate;
    if (!state.signedIn) {
      return header + '<div class="empty-state" data-proto-id="wallet-guest"><h3>Sign in to view your wallet</h3><p>Verified new accounts receive 100.00 virtual pts once. No deposits, purchases, or refills.</p><button type="button" class="btn btn-primary btn-pill" data-act="open-join" data-tab="email">Sign in &amp; claim 100 pts</button></div>';
    }

    var pf = E.calcPortfolio(state);
    var closed = state.closedPositions.filter(function (c) {
      if (state.walletClosedFilter === "won") return c.status === "Won";
      if (state.walletClosedFilter === "lost") return c.status === "Lost";
      return true;
    });

    return (
      header +
      '<div class="two-col-wide" data-proto-id="wallet-body">' +
      '<div class="panel-pad">' +
      '<div class="card-box">' +
      '<span class="kpi-label">Total Portfolio Value</span>' +
      '<div class="kpi-val hero">' + E.formatPts(pf.totalEquityCents) + "</div>" +
      '<div class="kpi-grid">' +
      '<div class="kpi-card"><span class="kpi-label">Cash (Spendable)</span><span class="kpi-val">' + E.formatPts(pf.cashCents) + "</span></div>" +
      '<div class="kpi-card"><span class="kpi-label">Open Positions</span><span class="kpi-val">' + E.formatPts(pf.openValCents) + "</span></div>" +
      '<div class="kpi-card"><span class="kpi-label">Net Profit</span><span class="kpi-val ' + (pf.netProfitCents >= 0 ? "text-ok" : "text-danger") + '">' + E.formatPts(pf.netProfitCents, { signed: true }) + '</span><span class="fs-12 mono ' + (pf.roiPct >= 0 ? "text-ok" : "text-danger") + '">' + (pf.roiPct >= 0 ? "+" : "") + pf.roiPct.toFixed(1) + "% ROI</span></div>" +
      '<div class="kpi-card"><span class="kpi-label">Fees Paid</span><span class="kpi-val">' + E.formatPts(state.feesPaidCents) + "</span></div>" +
      "</div>" +
      (pf.totalEquityCents === 0 ? '<div class="alert-box danger">Your balance is 0.00 pts. Starting capital is fixed at 100 pts — no deposits, refills, or purchases exist.</div>' : "") +
      "</div>" +
      '<div class="card-box">' +
      '<div class="flex items-center justify-between"><span class="fw-700">P&amp;L History</span><div class="segmented">' +
      ["1H", "4H", "1D", "1W", "ALL"].map(function (r) {
        return '<button type="button" class="seg-btn ' + (state.walletChartRange === r ? "active" : "") + '" data-act="set-wallet-range" data-range="' + r + '">' + r + "</button>";
      }).join("") +
      "</div></div>" +
      C.renderWalletPnlChart(pf.netProfitCents) +
      "</div>" +
      '<div class="card-box" style="padding:0;overflow:hidden" data-proto-id="point-ledger">' +
      '<div style="padding:12px 16px;border-bottom:1px solid var(--border)" class="fw-700">Point Ledger</div>' +
      '<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Time</th><th>Event</th><th class="num">Delta</th><th class="num">Balance</th></tr></thead><tbody>' +
      state.ledger.map(function (l) {
        return (
          "<tr><td class=\"text-muted\">" + esc(l.time) + "</td><td>" + esc(l.event) + '</td><td class="num fw-700 ' + (l.deltaCents >= 0 ? "text-ok" : "text-danger") + '">' + E.formatPts(l.deltaCents, { signed: true }) + '</td><td class="num">' + E.formatPts(l.balanceCents) + "</td></tr>"
        );
      }).join("") +
      "</tbody></table></div></div>" +
      "</div>" +
      '<aside class="side-panel">' +
      '<div class="fw-700">Open Positions (' + (state.perpPositions.length + state.predPositions.length) + ")</div>" +
      renderTerminalPositionsList(state) +
      '<div class="flex items-center justify-between" style="margin-top:8px">' +
      '<span class="fw-700">Closed Positions</span>' +
      '<div class="segmented">' +
      ["all", "won", "lost"].map(function (f) {
        return '<button type="button" class="seg-btn ' + (state.walletClosedFilter === f ? "active" : "") + '" data-act="set-closed-filter" data-filter="' + f + '">' + f[0].toUpperCase() + f.slice(1) + "</button>";
      }).join("") +
      "</div></div>" +
      closed.map(function (c) {
        var bCls = c.status === "Won" ? "badge-ok" : c.status === "Cancelled" ? "badge-muted" : "badge-danger";
        return (
          '<div class="pos-card"><div class="flex items-center justify-between"><span class="badge ' + bCls + '">' + esc(c.status) + " · " + esc(c.side) + '</span><span class="mono fw-700 fs-13 ' + (c.pnlCents >= 0 ? "text-ok" : "text-danger") + '">' + E.formatPts(c.pnlCents, { signed: true }) + '</span></div><div class="fs-12 fw-700">' + esc(c.label) + '</div><div class="fs-12 text-muted mono">Cost ' + E.formatPts(c.costCents) + " → Out " + E.formatPts(c.payoutCents) + " · " + esc(c.time) + "</div></div>"
        );
      }).join("") +
      "</aside></div>"
    );
  }

  // ==================== 7. LEADERBOARD ====================
  function renderLeaderboard(state) {
    var pf = E.calcPortfolio(state);
    var rows = state.leaderboard.map(function (r) {
      if (state.signedIn && r.handle === state.viewerHandle) {
        return Object.assign({}, r, { equityCents: pf.totalEquityCents, roi30d: pf.roiPct });
      }
      return r;
    }).filter(function (r) {
      if (state.lbAudience === "traders") return !r.isNpc;
      if (state.lbAudience === "npcs") return r.isNpc;
      return true;
    }).sort(function (a, b) { return b.equityCents - a.equityCents; });

    var header =
      '<div class="screen-header" data-proto-id="leaderboard-header">' +
      '<div class="flex items-center gap-3 wrap"><h1 class="screen-title">Leaderboard</h1><div class="segmented">' +
      ["24H", "7D", "30D", "ALL"].map(function (r) {
        return '<button type="button" class="seg-btn ' + (state.lbRange === r ? "active" : "") + '" data-act="set-lb-range" data-range="' + r + '">' + r + "</button>";
      }).join("") +
      "</div></div>" +
      '<button type="button" class="btn btn-primary btn-sm btn-pill" data-act="nav" data-route="Markets">Trade Markets</button>' +
      "</div>";

    var gate = renderStateGate(state, "Leaderboard");
    if (gate) return header + gate;

    var selected = rows.find(function (r) { return r.handle === state.lbSelectedHandle; }) || rows[0];
    var selAcct = selected ? state.accounts[selected.handle] : null;
    var selRank = selected ? rows.indexOf(selected) + 1 : 1;
    var selProfit = selected ? selected.equityCents - E.INITIAL_GRANT_CENTS : 0;

    return (
      header +
      '<div class="two-col-wide" data-proto-id="leaderboard-body">' +
      '<div>' +
      '<div class="underline-tabs">' +
      [["all", "All"], ["traders", "Traders"], ["npcs", "NPCs"]].map(function (t) {
        return '<button type="button" class="underline-tab compact ' + (state.lbAudience === t[0] ? "active" : "") + '" data-act="set-lb-audience" data-aud="' + t[0] + '">' + t[1] + "</button>";
      }).join("") +
      "</div>" +
      '<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Rank</th><th>Trader</th><th class="num">Net Profit</th><th class="num">ROI</th><th class="num">Equity</th><th class="num">Win Rate</th><th>Action</th></tr></thead><tbody>' +
      rows.map(function (r, idx) {
        var a = state.accounts[r.handle] || { handle: r.handle, displayName: r.handle, isNpc: r.isNpc };
        var profit = r.equityCents - E.INITIAL_GRANT_CENTS;
        var roi = state.lbRange === "24H" ? r.roi24h : state.lbRange === "7D" ? r.roi7d : r.roi30d;
        var isMe = state.signedIn && r.handle === state.viewerHandle;
        var flw = state.following.indexOf(r.handle) !== -1;
        return (
          '<tr class="row-clickable" style="' + (selected && selected.handle === r.handle ? "background:var(--surface-tint-brand)" : "") + '" data-act="select-lb" data-handle="' + esc(r.handle) + '">' +
          '<td class="mono fw-700">#' + (idx + 1) + (idx < 3 ? ' <span class="badge badge-warn">Top ' + (idx + 1) + "</span>" : "") + "</td>" +
          '<td><div class="flex items-center gap-2">' + avatarHtml(a, "avatar-sm") + '<div><div class="flex items-center gap-1 fw-700">' + esc(a.displayName) + (r.isNpc ? C.verifiedSvg() + '<span class="badge badge-muted">NPC</span>' : "") + (isMe ? '<span class="badge badge-brand">YOU</span>' : "") + '</div><div class="fs-12 text-muted">@' + esc(a.handle) + "</div></div></div></td>" +
          '<td class="num fw-700 ' + (profit >= 0 ? "text-ok" : "text-danger") + '">' + E.formatPts(profit, { signed: true }) + "</td>" +
          '<td class="num ' + (roi >= 0 ? "text-ok" : "text-danger") + '">' + (roi >= 0 ? "+" : "") + roi.toFixed(1) + "%</td>" +
          '<td class="num">' + E.formatPts(r.equityCents) + "</td>" +
          '<td class="num">' + r.winRate + "%</td>" +
          '<td>' + (!isMe ? '<button type="button" class="btn btn-sm btn-pill ' + (flw ? "btn-outline" : "btn-primary") + '" data-act="toggle-follow" data-handle="' + esc(r.handle) + '">' + (flw ? "Following" : "Follow") + "</button>" : '<span class="fs-12 text-muted">—</span>') + "</td>" +
          "</tr>"
        );
      }).join("") +
      "</tbody></table></div></div>" +
      (selected && selAcct
        ? '<aside class="side-panel" data-proto-id="leaderboard-inspector">' +
          '<div class="flex items-center gap-3">' + avatarHtml(selAcct, "avatar-lg") + '<div><div class="flex items-center gap-1 fw-700">' + esc(selAcct.displayName) + (selAcct.isNpc ? C.verifiedSvg() : "") + '</div><div class="fs-12 text-muted">@' + esc(selAcct.handle) + ' · <span class="mono fw-700">Rank #' + selRank + "</span></div></div></div>" +
          '<div class="flex gap-2">' +
          '<button type="button" class="btn btn-outline btn-sm flex-1" data-act="open-profile" data-handle="' + esc(selAcct.handle) + '">View Profile</button>' +
          (selAcct.handle !== state.viewerHandle ? '<button type="button" class="btn btn-primary btn-sm flex-1" data-act="toggle-follow" data-handle="' + esc(selAcct.handle) + '">' + (state.following.indexOf(selAcct.handle) !== -1 ? "Following" : "Follow") + "</button>" : "") +
          "</div>" +
          '<div class="kpi-grid cols-2">' +
          '<div class="kpi-card"><span class="kpi-label">Net Profit</span><span class="kpi-val fs-14 ' + (selProfit >= 0 ? "text-ok" : "text-danger") + '">' + E.formatPts(selProfit, { signed: true }) + "</span></div>" +
          '<div class="kpi-card"><span class="kpi-label">Equity</span><span class="kpi-val fs-14">' + E.formatPts(selected.equityCents) + "</span></div>" +
          '<div class="kpi-card"><span class="kpi-label">Win Rate</span><span class="kpi-val fs-14">' + selected.winRate + "%</span></div>" +
          '<div class="kpi-card"><span class="kpi-label">Trades</span><span class="kpi-val fs-14">' + selected.trades + "</span></div>" +
          '<div class="kpi-card"><span class="kpi-label">Volume</span><span class="kpi-val fs-14">' + selected.volPts.toLocaleString() + " pts</span></div>" +
          '<div class="kpi-card"><span class="kpi-label">30D ROI</span><span class="kpi-val fs-14">' + (selected.roi30d >= 0 ? "+" : "") + selected.roi30d.toFixed(1) + "%</span></div>" +
          "</div></aside>"
        : "") +
      "</div>"
    );
  }

  // ==================== 8. CHATS ====================
  function renderChats(state) {
    if (!state.signedIn) {
      return '<div class="empty-state"><h3>Sign in to view Chats</h3><p>Direct messages, user groups, and NPC Alpha Groups require an account.</p><button type="button" class="btn btn-primary btn-pill" data-act="open-join" data-tab="email">Sign in</button></div>';
    }
    var gate = renderStateGate(state, "Chats");
    if (gate) return gate;

    var q = (state.chatSearch || "").trim().toLowerCase();
    var filtered = state.chats.filter(function (ch) {
      if (state.chatFilter === "dms" && ch.kind !== "Direct") return false;
      if (state.chatFilter === "groups" && ch.kind === "Direct") return false;
      return !q || ch.title.toLowerCase().indexOf(q) !== -1;
    });
    var active = state.chats.find(function (c) { return c.id === state.activeChatId; }) || filtered[0] || null;
    var activeBlocked = active && active.kind === "Direct" && active.peerHandle && state.blocked.indexOf(active.peerHandle) !== -1;

    var invitesHtml = state.alphaInvites.length
      ? '<div style="padding:10px;border-bottom:1px solid var(--border);background:var(--surface-tint-brand)" data-proto-id="alpha-invites">' +
        '<div class="fs-12 fw-700 text-primary" style="margin-bottom:6px">Pending Invites (' + state.alphaInvites.length + ")</div>" +
        state.alphaInvites.map(function (inv) {
          return (
            '<div class="pos-card" style="padding:10px">' +
            '<div class="flex items-center justify-between"><span class="fw-700 fs-13">' + esc(inv.title) + '</span><span class="badge badge-brand">Alpha</span></div>' +
            '<div class="fs-12 text-muted">from @' + esc(inv.fromHandle) + " · " + esc(inv.note) + "</div>" +
            '<div class="flex gap-2"><button type="button" class="btn btn-primary btn-sm flex-1" data-act="accept-invite" data-id="' + esc(inv.id) + '">Accept</button><button type="button" class="btn btn-outline btn-sm flex-1" data-act="decline-invite" data-id="' + esc(inv.id) + '">Decline</button></div>' +
            "</div>"
          );
        }).join("") +
        "</div>"
      : "";

    var threadHtml = active
      ? '<div class="screen-header">' +
        '<div class="flex items-center gap-2 min-w-0">' +
        '<button type="button" class="back-btn" aria-label="Back to list" data-act="chat-mobile-back">' + C.iconSvg("back", 18) + "</button>" +
        '<div class="min-w-0"><div class="flex items-center gap-2"><span class="fw-700 truncate">' + esc(active.title) + '</span><span class="badge ' + (active.kind === "NpcAlpha" ? "badge-brand" : "badge-muted") + '">' + (active.kind === "Direct" ? "DM" : active.kind === "NpcAlpha" ? "Alpha" : "Group") + '</span></div><div class="fs-12 text-muted">' + active.members.length + " members" + (active.ownerHandle ? " · Owner @" + esc(active.ownerHandle) : "") + "</div></div>" +
        "</div>" +
        '<div class="flex items-center gap-2">' +
        (active.unread > 0 ? '<button type="button" class="btn btn-ghost btn-sm" data-act="mark-chat-read" data-id="' + esc(active.id) + '">Mark read</button>' : "") +
        (active.kind !== "Direct" ? '<button type="button" class="btn btn-outline btn-sm" data-act="open-group-manage" data-id="' + esc(active.id) + '">Manage</button>' : "") +
        "</div></div>" +
        '<div class="chat-messages" data-proto-id="chat-messages">' +
        active.messages.map(function (m) {
          var own = m.sender === state.viewerHandle;
          var senderAcct = state.accounts[m.sender] || { handle: m.sender, displayName: m.sender };
          return (
            '<div class="msg-wrap ' + (own ? "own" : "peer") + '">' +
            (!own ? '<div class="fs-12 text-muted flex items-center gap-1">' + esc(senderAcct.displayName) + (senderAcct.isNpc ? C.verifiedSvg() : "") + " · " + esc(m.time) + "</div>" : '<div class="fs-12 text-muted">' + esc(m.time) + "</div>") +
            '<div class="msg-bubble">' + esc(m.text) + "</div>" +
            '<div class="flex items-center gap-1 wrap">' +
            m.reactions.map(function (rx) {
              return '<button type="button" class="badge badge-outline" data-act="react-msg" data-chat="' + esc(active.id) + '" data-msg="' + esc(m.id) + '" data-emoji="' + esc(rx.emoji) + '">' + rx.emoji + " " + rx.users.length + "</button>";
            }).join("") +
            ["👍", "🔥", "🎯"].map(function (em) {
              return '<button type="button" class="fs-12 text-muted" style="padding:2px 4px" aria-label="React ' + em + '" data-act="react-msg" data-chat="' + esc(active.id) + '" data-msg="' + esc(m.id) + '" data-emoji="' + em + '">' + em + "</button>";
            }).join("") +
            "</div></div>"
          );
        }).join("") +
        "</div>" +
        (activeBlocked
          ? '<div style="padding:12px 16px;border-top:1px solid var(--border)"><div class="alert-box danger">You blocked @' + esc(active.peerHandle) + ". Unblock to send messages or reactions.</div></div>"
          : '<form class="chat-composer" data-form="send-chat" data-chat="' + esc(active.id) + '">' +
            '<input class="input flex-1" name="text" maxlength="500" placeholder="Message ' + esc(active.title) + ' (max 500 chars · ' + state.rateUsage.dms + '/60 hr)"/>' +
            '<button type="submit" class="btn btn-primary btn-pill">Send</button>' +
            "</form>")
      : '<div class="empty-state"><h3>Select a conversation</h3><button type="button" class="btn btn-primary btn-pill" data-act="open-new-dm">New message</button></div>';

    return (
      '<div class="chats-split ' + (state.mobileChatThreadOpen ? "thread-open" : "") + '" data-proto-id="chats-screen">' +
      '<div class="chats-list-pane">' +
      '<div class="screen-header">' +
      '<div class="flex items-center gap-2"><h1 class="screen-title">Chats</h1><span class="live-dot" title="SSE live"></span></div>' +
      '<div class="flex items-center gap-1">' +
      '<button type="button" class="btn btn-ghost btn-icon" aria-label="New direct message" data-act="open-new-dm">' + C.iconSvg("pen", 16) + "</button>" +
      '<button type="button" class="btn btn-ghost btn-icon" aria-label="New group chat" data-act="open-new-group">' + C.iconSvg("users", 16) + "</button>" +
      "</div></div>" +
      '<div style="padding:8px 12px;border-bottom:1px solid var(--border)"><input class="input input-pill" style="height:34px;padding-left:12px" placeholder="Search messages" value="' + esc(state.chatSearch) + '" data-input="chat-search"/></div>' +
      '<div class="underline-tabs">' +
      [["all", "All"], ["dms", "DMs"], ["groups", "Groups"]].map(function (t) {
        return '<button type="button" class="underline-tab compact ' + (state.chatFilter === t[0] ? "active" : "") + '" data-act="set-chat-filter" data-filter="' + t[0] + '">' + t[1] + "</button>";
      }).join("") +
      "</div>" +
      invitesHtml +
      '<div class="chats-scroll">' +
      filtered.map(function (ch) {
        var last = ch.messages[ch.messages.length - 1];
        return (
          '<button type="button" class="chat-row ' + (active && active.id === ch.id ? "active" : "") + '" data-act="select-chat" data-id="' + esc(ch.id) + '">' +
          '<span class="avatar avatar-sm" style="background:' + D.avatarBg(ch.title) + '">' + esc(initials(ch.title)) + "</span>" +
          '<div class="min-w-0 flex-1"><div class="flex items-center justify-between gap-1"><span class="fw-700 fs-13 truncate">' + esc(ch.title) + "</span>" + (ch.unread > 0 ? '<span class="badge badge-brand mono">' + ch.unread + "</span>" : "") + '</div><div class="fs-12 text-muted truncate">' + esc(last ? last.text : "No messages yet") + "</div></div>" +
          "</button>"
        );
      }).join("") +
      "</div></div>" +
      '<div class="chat-thread-pane">' + threadHtml + "</div>" +
      "</div>"
    );
  }

  // ==================== 9. NOTIFICATIONS ====================
  function renderNotifications(state) {
    var isGame = state.uiMode === "GameMode";
    var header =
      '<div class="screen-header stacked" data-proto-id="notifications-header">' +
      '<div class="flex items-center justify-between" style="padding:10px 16px">' +
      '<h1 class="screen-title">Notifications</h1>' +
      '<div class="flex items-center gap-2">' +
      '<button type="button" class="btn btn-ghost btn-sm" data-act="mark-notifs-read">Mark all read</button>' +
      '<button type="button" class="btn btn-ghost btn-icon" aria-label="Safety settings" data-act="open-settings-tab" data-tab="privacy">' + C.iconSvg("settings", 16) + "</button>" +
      "</div></div>" +
      '<div class="underline-tabs">' +
      [["all", "All"], ["mentions", "Mentions"], ["verified", "Verified"]].concat(isGame ? [["markets", "Markets"]] : []).map(function (t) {
        return '<button type="button" class="underline-tab ' + (state.notifTab === t[0] ? "active" : "") + '" data-act="set-notif-tab" data-tab="' + t[0] + '">' + t[1] + "</button>";
      }).join("") +
      "</div></div>";
    var gate = renderStateGate(state, "Notifications");
    if (gate) return header + gate;

    var list = E.visibleNotifications(state).filter(function (n) {
      if (state.notifTab === "mentions") return n.kind === "SocialMention" || n.kind === "SocialReply";
      if (state.notifTab === "verified") return n.actor && state.accounts[n.actor] && state.accounts[n.actor].isNpc;
      if (state.notifTab === "markets") return n.financial;
      return true;
    });

    if (list.length === 0) {
      return header + '<div class="empty-state"><h3>' + (isGame ? "No notifications yet" : "No social notifications yet") + "</h3><p>" + (!isGame ? "Market settlement and P&L digests are hidden while in Social mode." : "Activity on your posts, invites, and trades will appear here.") + "</p></div>";
    }

    return (
      header +
      list.map(function (n) {
        var actor = n.actor ? state.accounts[n.actor] : null;
        return (
          '<div class="post-card" style="' + (!n.read ? "background:var(--surface-tint-brand)" : "") + '" data-proto-id="notif-' + esc(n.id) + '">' +
          '<div class="flex items-start justify-between gap-3">' +
          '<div class="flex items-start gap-3 min-w-0">' +
          (actor ? avatarHtml(actor, "avatar-sm") : '<span class="avatar avatar-sm" style="background:var(--feed-brand)">$</span>') +
          '<div class="min-w-0">' +
          '<div class="fs-13 fw-700">' + esc(n.title) + "</div>" +
          '<div class="fs-13 text-muted">' + esc(n.detail) + "</div>" +
          (n.kind === "GroupInvite" && n.inviteId && state.alphaInvites.some(function (i) { return i.id === n.inviteId; })
            ? '<div class="flex gap-2" style="margin-top:8px"><button type="button" class="btn btn-primary btn-sm" data-act="accept-invite" data-id="' + esc(n.inviteId) + '">Accept</button><button type="button" class="btn btn-outline btn-sm" data-act="decline-invite" data-id="' + esc(n.inviteId) + '">Decline</button></div>'
            : "") +
          "</div></div>" +
          '<span class="fs-12 text-muted">' + esc(n.time) + "</span>" +
          "</div></div>"
        );
      }).join("")
    );
  }

  // ==================== 10. PROFILE ====================
  function renderProfile(state) {
    var isGame = state.uiMode === "GameMode";
    var handle = state.profileHandle || (state.signedIn ? state.viewerHandle : "saima");
    var acct = state.accounts[handle] || state.accounts.saima;
    var isOwn = state.signedIn && state.viewerHandle === acct.handle;
    var isFollowing = state.following.indexOf(acct.handle) !== -1;
    var isBlocked = state.blocked.indexOf(acct.handle) !== -1;
    var userPosts = state.posts.filter(function (p) { return p.author === acct.handle && !p.deleted && !p.replyToId; });
    var userReplies = state.posts.filter(function (p) { return p.author === acct.handle && !p.deleted && p.replyToId; });
    var userLikes = state.posts.filter(function (p) { return p.liked && !p.deleted; });
    var pf = E.calcPortfolio(state);

    var header =
      '<div class="screen-header" data-proto-id="profile-header">' +
      '<div class="flex items-center gap-3">' +
      '<button type="button" class="back-btn" aria-label="Back" data-act="nav" data-route="Home">' + C.iconSvg("back", 18) + "</button>" +
      '<div><div class="fw-700">' + esc(acct.displayName) + '</div><div class="fs-12 text-muted">' + userPosts.length + " post" + (userPosts.length === 1 ? "" : "s") + "</div></div>" +
      "</div></div>";

    var gate = renderStateGate(state, "Profile");
    if (gate) return header + gate;

    var tabs = ["posts", "replies", "likes"].concat(isGame ? ["trades", "positions"] : []);
    if (tabs.indexOf(state.profileTab) === -1) state.profileTab = "posts";

    var tabBody = "";
    if (state.profileTab === "posts") {
      tabBody = userPosts.length ? userPosts.map(function (p) { return renderPostCard(state, p); }).join("") : '<div class="empty-state"><h3>No posts yet</h3></div>';
    } else if (state.profileTab === "replies") {
      tabBody = userReplies.length ? userReplies.map(function (p) { return renderPostCard(state, p); }).join("") : '<div class="empty-state"><h3>No replies yet</h3></div>';
    } else if (state.profileTab === "likes") {
      tabBody = userLikes.length ? userLikes.map(function (p) { return renderPostCard(state, p); }).join("") : '<div class="empty-state"><h3>No likes yet</h3></div>';
    } else if (state.profileTab === "trades") {
      var trs = state.tradesFeed.filter(function (t) { return t.handle === acct.handle; });
      tabBody = trs.length
        ? trs.map(function (t) {
            return '<div class="post-card"><div class="flex justify-between"><span class="fw-700 fs-13">' + esc(t.action) + (t.lev ? " " + t.lev + "x" : "") + " $" + esc(t.ticker) + '</span><span class="mono fw-700">' + esc(t.pts) + '</span></div><div class="fs-12 text-muted mono">' + esc(t.price) + " · " + esc(t.time) + "</div></div>";
          }).join("")
        : '<div class="empty-state"><h3>No recent trades</h3></div>';
    } else {
      tabBody = '<div class="panel-pad">' + (isOwn ? renderTerminalPositionsList(state) : '<div class="empty-state"><h3>Public positions hidden</h3></div>') + "</div>";
    }

    return (
      header +
      '<div class="profile-banner" style="background:' + esc(acct.bannerGrad || "linear-gradient(135deg,#0044CC,#0A1633)") + '"></div>' +
      '<div class="panel-pad" style="padding-top:0" data-proto-id="profile-card">' +
      '<div class="flex items-end justify-between" style="margin-top:-48px">' +
      avatarHtml(acct, "avatar-xl") +
      '<div class="flex items-center gap-2">' +
      (isOwn
        ? '<button type="button" class="btn btn-outline btn-pill" data-act="open-edit-profile">Edit profile</button>'
        : '<button type="button" class="btn btn-outline btn-sm btn-pill" data-act="open-report" data-kind="User" data-target="@' + esc(acct.handle) + '" data-label="@' + esc(acct.handle) + '">Report</button>' +
          '<button type="button" class="btn btn-outline btn-sm btn-pill" data-act="open-block" data-handle="' + esc(acct.handle) + '">' + (isBlocked ? "Unblock" : "Block") + "</button>" +
          '<button type="button" class="btn btn-pill ' + (isFollowing ? "btn-outline" : "btn-primary") + '" data-act="toggle-follow" data-handle="' + esc(acct.handle) + '">' + (isFollowing ? "Following" : "Follow") + "</button>") +
      "</div></div>" +
      '<div>' +
      '<div class="flex items-center gap-2 wrap"><span style="font-size:20px;font-weight:800">' + esc(acct.displayName) + "</span>" +
      (acct.isNpc ? C.verifiedSvg() : "") +
      (isOwn && state.agentGrant ? '<span class="badge badge-brand">' + C.iconSvg("bot", 12) + " " + esc(state.agentGrant.clientName) + "</span>" : "") +
      (isOwn && isGame ? '<span class="badge badge-outline mono">' + E.formatPts(pf.totalEquityCents) + "</span>" : "") +
      "</div>" +
      '<div class="fs-13 text-muted">@' + esc(acct.handle) + " · " + esc(acct.joined) + "</div>" +
      "</div>" +
      '<p class="fs-14" style="margin:0">' + renderTaggedText(acct.bio, isGame) + "</p>" +
      (acct.affiliations && acct.affiliations.length
        ? '<div class="flex gap-2 wrap">' + acct.affiliations.map(function (af) { return '<span class="badge badge-muted">' + esc(af) + "</span>"; }).join("") + "</div>"
        : "") +
      '<div class="flex gap-4 fs-13">' +
      '<button type="button" data-act="open-follow-list" data-kind="Following" data-handle="' + esc(acct.handle) + '"><strong class="mono">' + (isOwn ? state.following.length : acct.following) + '</strong> <span class="text-muted">Following</span></button>' +
      '<button type="button" data-act="open-follow-list" data-kind="Followers" data-handle="' + esc(acct.handle) + '"><strong class="mono">' + acct.followers.toLocaleString() + '</strong> <span class="text-muted">Followers</span></button>' +
      "</div>" +
      (isBlocked ? '<div class="alert-box warn">You have blocked @' + esc(acct.handle) + ". Their posts and notifications are hidden and follows were cleared.</div>" : "") +
      "</div>" +
      '<div class="underline-tabs">' +
      tabs.map(function (t) {
        return '<button type="button" class="underline-tab ' + (state.profileTab === t ? "active" : "") + '" data-act="set-profile-tab" data-tab="' + t + '">' + t[0].toUpperCase() + t.slice(1) + "</button>";
      }).join("") +
      "</div>" +
      tabBody
    );
  }

  // ==================== 11. SETTINGS ====================
  function renderSettings(state) {
    if (!state.signedIn) {
      return '<div class="empty-state"><h3>Sign in to open Settings</h3><button type="button" class="btn btn-primary btn-pill" data-act="open-join" data-tab="email">Sign in</button></div>';
    }
    var acct = state.accounts[state.viewerHandle];
    var header =
      '<div class="screen-header stacked" data-proto-id="settings-header">' +
      '<div style="padding:12px 16px"><h1 class="screen-title">Settings</h1></div>' +
      '<div class="underline-tabs">' +
      [["profile", "Profile"], ["appearance", "Appearance"], ["agent", "Agent"], ["privacy", "Safety"], ["account", "Account"]].map(function (t) {
        return '<button type="button" class="underline-tab ' + (state.settingsTab === t[0] ? "active" : "") + '" data-act="open-settings-tab" data-tab="' + t[0] + '">' + t[1] + "</button>";
      }).join("") +
      "</div></div>";

    var body = "";
    if (state.settingsTab === "profile") {
      body =
        '<form class="panel-pad" data-form="save-profile" data-proto-id="settings-profile">' +
        '<div class="card-box">' +
        '<label class="fs-12 fw-700">Display Name (max 60)</label><input class="input" name="displayName" maxlength="60" value="' + esc(acct.displayName) + '"/>' +
        '<label class="fs-12 fw-700">Bio (max 280)</label><textarea class="textarea" name="bio" rows="3" maxlength="280">' + esc(acct.bio) + "</textarea>" +
        '<button type="submit" class="btn btn-primary btn-pill" style="width:fit-content">Save profile</button>' +
        "</div></form>";
    } else if (state.settingsTab === "appearance") {
      var atRisk = E.hasAtRiskOpenPositions(state);
      body =
        '<div class="panel-pad" data-proto-id="settings-appearance">' +
        '<div class="card-box">' +
        '<div class="fw-700">Theme</div>' +
        '<div class="preset-row" style="grid-template-columns:repeat(2,1fr)">' +
        '<button type="button" class="host-btn" style="' + (state.theme === "dark" ? "border-color:var(--feed-brand);background:var(--surface-tint-brand)" : "") + '" data-act="set-theme" data-theme="dark"><span class="fw-700">Dark</span><span class="fs-12 text-muted">Pure OLED black canvas</span></button>' +
        '<button type="button" class="host-btn" style="' + (state.theme === "light" ? "border-color:var(--feed-brand);background:var(--surface-tint-brand)" : "") + '" data-act="set-theme" data-theme="light"><span class="fw-700">Light</span><span class="fs-12 text-muted">Crisp white canvas</span></button>' +
        "</div></div>" +
        '<div class="card-box">' +
        '<div class="fw-700">Presentation Mode</div>' +
        '<p class="fs-13 text-muted" style="margin:0">Social mode hides Markets, Leaderboard, Wallet, balances, and $CASHTAG links while keeping NPC posts and Chats.</p>' +
        '<div class="mode-toggle" style="max-width:260px">' +
        '<button type="button" class="mode-btn ' + (state.uiMode === "GameMode" ? "game-active" : "") + '" data-act="set-mode" data-mode="GameMode">Game</button>' +
        '<button type="button" class="mode-btn ' + (state.uiMode === "SocialMode" ? "active" : "") + '" data-act="set-mode" data-mode="SocialMode">Social</button>' +
        "</div>" +
        (state.uiMode === "SocialMode" && atRisk ? '<div class="alert-box warn">You still have open market positions while in Social mode. <button type="button" class="rail-link" data-act="set-mode" data-mode="GameMode">View markets</button></div>' : "") +
        "</div></div>";
    } else if (state.settingsTab === "agent") {
      var g = state.agentGrant;
      body =
        '<div class="panel-pad" data-proto-id="settings-agent">' +
        (g
          ? '<div class="card-box">' +
            '<div class="flex items-center justify-between"><div class="flex items-center gap-2">' + C.iconSvg("bot", 20) + '<span class="fw-700">' + esc(g.clientName) + '</span><span class="badge badge-ok">Active · 1/1</span></div><span class="fs-12 text-muted">Last used ' + esc(g.lastUsedAt) + "</span></div>" +
            '<div class="fs-12 text-muted">Connected ' + esc(g.connectedAt) + " · Prior revoked grants: " + g.revokedCount + " · Strictly 1 active agent per account.</div>" +
            '<div class="flex gap-2 wrap">' +
            ["read", "social:write", "messages", "trade"].map(function (sc) {
              return '<span class="badge ' + (g.scopes[sc] ? "badge-brand" : "badge-muted") + ' mono">' + sc + "</span>";
            }).join("") +
            "</div>" +
            '<div class="summary-box">' +
            '<div class="summary-line"><span class="k">Shared Web + MCP Posts / hr</span><span class="v">' + state.rateUsage.posts + " / 30</span></div>" +
            '<div class="summary-line"><span class="k">Shared Web + MCP DMs / hr</span><span class="v">' + state.rateUsage.dms + " / 60</span></div>" +
            '<div class="summary-line"><span class="k">Shared Web + MCP Trades / hr</span><span class="v">' + state.rateUsage.trades + " / 120</span></div>" +
            "</div>" +
            '<div class="flex gap-2 wrap">' +
            '<button type="button" class="btn btn-outline btn-sm" data-act="nav" data-route="OAuthConsent">Switch via OAuth 2.1</button>' +
            '<button type="button" class="btn btn-outline btn-sm" data-act="nav" data-route="Link">Pair via /link code</button>' +
            '<button type="button" class="btn btn-danger btn-sm" data-act="open-revoke-agent">Revoke grant</button>' +
            "</div></div>"
          : '<div class="alert-box info">No AI agent connected (0/1). Connect any MCP host below or pair with a device code.</div>') +
        '<div class="card-box">' +
        '<div class="fw-700">Connect an AI Host (MCP)</div>' +
        '<div class="host-grid">' +
        D.AI_HOSTS.map(function (h) {
          return '<button type="button" class="host-btn" data-act="launch-host" data-host="' + esc(h.id) + '"><div class="flex items-center justify-between" style="width:100%"><span class="fw-700 fs-13">' + esc(h.name) + '</span><span class="badge badge-muted">' + esc(h.status) + '</span></div><span class="fs-12 text-muted">' + esc(h.desc) + "</span></button>";
        }).join("") +
        "</div>" +
        '<div class="fs-12 fw-700">SKILL.md Prompt</div>' +
        '<div class="code-block">' + esc(D.SKILL_PROMPT) + "</div>" +
        '<div class="flex gap-2"><button type="button" class="btn btn-outline btn-sm" data-act="copy-skill">Copy prompt</button><button type="button" class="btn btn-outline btn-sm" data-act="nav" data-route="Link">Pair via /link</button></div>' +
        "</div></div>";
    } else if (state.settingsTab === "privacy") {
      body =
        '<div class="panel-pad" data-proto-id="settings-safety">' +
        '<div class="card-box"><div class="fw-700">Blocked Accounts (' + state.blocked.length + ")</div>" +
        (state.blocked.length
          ? state.blocked.map(function (h) {
              return '<div class="flex items-center justify-between"><span>@' + esc(h) + '</span><button type="button" class="btn btn-outline btn-sm" data-act="unblock-now" data-handle="' + esc(h) + '">Unblock</button></div>';
            }).join("")
          : '<span class="fs-13 text-muted">No blocked accounts. Blocking clears follows both ways and hides notifications.</span>') +
        "</div>" +
        '<div class="card-box"><div class="fw-700">Muted Accounts (' + state.muted.length + ")</div>" +
        (state.muted.length
          ? state.muted.map(function (h) {
              return '<div class="flex items-center justify-between"><span>@' + esc(h) + '</span><button type="button" class="btn btn-outline btn-sm" data-act="unmute-now" data-handle="' + esc(h) + '">Unmute</button></div>';
            }).join("")
          : '<span class="fs-13 text-muted">No muted accounts. Muting hides posts without unfollowing.</span>') +
        "</div></div>";
    } else {
      body =
        '<div class="panel-pad" data-proto-id="settings-account">' +
        '<div class="card-box">' +
        '<div class="flex items-center justify-between"><div><div class="fw-700 fs-14">Email</div><div class="fs-12 text-muted">' + esc(state.emailMasked) + '</div></div><button type="button" class="btn btn-outline btn-sm" data-act="open-email-link">Change email</button></div>' +
        '<div class="flex items-center justify-between"><div><div class="fw-700 fs-14">Phone</div><div class="fs-12 text-muted">Ending in ' + esc(state.phoneMasked) + ' (Twilio Verify 6-digit SMS)</div></div><button type="button" class="btn btn-outline btn-sm" data-act="open-phone-change">Change phone</button></div>' +
        '<div class="flex gap-2 wrap">' +
        '<button type="button" class="btn btn-outline btn-sm" data-act="sign-out">Sign out</button>' +
        '<button type="button" class="btn btn-outline btn-sm" data-act="sign-out-everywhere">Sign out everywhere</button>' +
        (state.isAdmin ? '<button type="button" class="btn btn-outline btn-sm" data-act="nav" data-route="Admin">Admin Console</button>' : "") +
        "</div></div>" +
        '<div class="card-box" style="border-color:color-mix(in oklch, var(--destructive) 45%, transparent)">' +
        '<div class="fw-700 text-danger">Delete Account</div>' +
        '<p class="fs-13 text-muted" style="margin:0">Requires recent sign-in (&le;10m). Retains hashed email/phone for a 30-day credential cooldown before erasure.</p>' +
        '<button type="button" class="btn btn-danger btn-sm" style="width:fit-content" data-act="open-delete-account">Delete account</button>' +
        "</div></div>";
    }

    return header + body;
  }

  // ==================== 12. HOW TO PLAY ====================
  function renderHowToPlay(state) {
    var isGame = state.uiMode === "GameMode";
    return (
      '<div class="screen-header" data-proto-id="howtoplay-header"><h1 class="screen-title">How to Play</h1>' +
      (isGame ? '<span class="badge badge-brand mono">100 starting pts</span>' : "") + "</div>" +
      '<div class="panel-pad" data-proto-id="howtoplay-body">' +
      '<div class="kpi-grid cols-2">' +
      '<div class="card-box"><div class="fw-700">1. Prediction Markets</div><p class="fs-13 text-muted" style="margin:0">10 rolling slots (15m to 3d). CPMM YES/NO pool with 2%–98% bounds, 20% max single-trade move, 0.1% fee, and 1.00 pt/share settlement.</p></div>' +
      '<div class="card-box"><div class="fw-700">2. Spot &amp; 20x Perpetuals</div><p class="fs-13 text-muted" style="margin:0">NPCs move spot indices; players trade 1x–20x perps with ±5% OI mark premium, 2.5% maintenance liquidation, and 8h UTC funding.</p></div>' +
      '<div class="card-box"><div class="fw-700">3. Private Alpha Groups</div><p class="fs-13 text-muted" style="margin:0">Post sharp takes to earn NPC engagement and unlock private Alpha Group invites (up to 10 active rooms).</p></div>' +
      '<div class="card-box"><div class="fw-700">4. Game &amp; Social Modes</div><p class="fs-13 text-muted" style="margin:0">Switch to Social mode anytime to hide market chrome, balances, and cashtags while keeping NPCs and Chats.</p></div>' +
      "</div>" +
      '<div class="card-box">' +
      '<div class="flex items-center justify-between"><span class="fw-700">Play from Your Own AI Agent</span><span class="badge badge-muted">1 active agent</span></div>' +
      '<div class="code-block">' + esc(D.SKILL_PROMPT) + "</div>" +
      '<div class="flex gap-2 wrap">' +
      '<button type="button" class="btn btn-primary btn-sm btn-pill" data-act="copy-skill">Copy SKILL.md prompt</button>' +
      '<button type="button" class="btn btn-outline btn-sm btn-pill" data-act="nav" data-route="Link">Pair via /link</button>' +
      (isGame ? '<button type="button" class="btn btn-outline btn-sm btn-pill" data-act="nav" data-route="Markets">Browse Markets</button>' : "") +
      "</div></div></div>"
    );
  }

  // ==================== 13. AUTH & PAIRING SCREENS (/link, /oauth/authorize, /auth/email) ====================
  function renderLinkScreen(state) {
    var lf = state.linkFlow;
    var anyScope = Object.keys(lf.lookedUp.scopes).some(function (k) { return lf.lookedUp.scopes[k]; });
    return (
      '<div class="screen-header" data-proto-id="link-header"><h1 class="screen-title">Pair AI Agent (/link)</h1><span class="badge badge-muted">Device Flow</span></div>' +
      '<div class="panel-pad" data-proto-id="link-body">' +
      (state.agentGrant ? '<div class="alert-box warn">' + C.iconSvg("alert", 16) + '<span>Approving a new agent will atomically revoke your current <strong>' + esc(state.agentGrant.clientName) + "</strong> grant (single-agent rule).</span></div>" : "") +
      '<div class="card-box">' +
      '<label class="fs-12 fw-700">Pairing code (10m TTL)</label>' +
      '<div class="flex gap-2"><input class="input mono" style="text-transform:uppercase;letter-spacing:0.12em" value="' + esc(lf.codeInput) + '" data-input="link-code"/><button type="button" class="btn btn-outline" data-act="lookup-link">Look up</button></div>' +
      '<div class="summary-box">' +
      '<div class="summary-line"><span class="k">Client</span><span class="v">' + esc(lf.lookedUp.clientName) + "</span></div>" +
      '<div class="summary-line"><span class="k">Code</span><span class="v">' + esc(lf.lookedUp.code) + "</span></div>" +
      '<div class="summary-line"><span class="k">Grant Policy</span><span class="v">Single active agent · 90d max</span></div>' +
      "</div>" +
      '<div class="flex-col gap-2"><span class="fs-12 fw-700">Scopes (select at least 1)</span>' +
      ["read", "social:write", "messages", "trade"].map(function (sc) {
        return '<label class="flex items-center gap-2 fs-13"><input type="checkbox" ' + (lf.lookedUp.scopes[sc] ? "checked" : "") + ' data-act="toggle-link-scope" data-scope="' + sc + '"/> <span class="mono">' + sc + "</span></label>";
      }).join("") +
      "</div>" +
      (!anyScope ? '<div class="alert-box danger">At least one scope must be enabled.</div>' : "") +
      (lf.approved
        ? '<div class="alert-box ok">Device paired! ' + esc(lf.lookedUp.clientName) + " is now your sole active MCP agent.</div>"
        : '<div class="flex gap-2">' +
          '<button type="button" class="btn btn-primary flex-1" ' + (!anyScope ? "disabled" : "") + ' data-act="approve-link">' + (state.signedIn ? "Approve agent" : "Sign in to approve") + "</button>" +
          '<button type="button" class="btn btn-outline" data-act="nav" data-route="Home">Deny</button>' +
          "</div>") +
      "</div></div>"
    );
  }

  function renderOAuthConsent(state) {
    var oa = state.oauthFlow;
    var anyScope = Object.keys(oa.scopes).some(function (k) { return oa.scopes[k]; });
    return (
      '<div class="screen-header" data-proto-id="oauth-header"><h1 class="screen-title">Authorize Agent (OAuth 2.1)</h1><span class="badge badge-brand">PKCE S256</span></div>' +
      '<div class="panel-pad" data-proto-id="oauth-body">' +
      (!state.signedIn
        ? '<div class="card-box"><div class="fw-700">Sign in required to authorize ' + esc(oa.clientName) + '</div><p class="fs-13 text-muted" style="margin:0">Agents never receive your email, phone number, or SMS codes.</p><button type="button" class="btn btn-primary btn-pill" data-act="open-join" data-tab="email">Sign in to continue</button></div>'
        : (state.agentGrant ? '<div class="alert-box warn">' + C.iconSvg("alert", 16) + '<span>Authorizing <strong>' + esc(oa.clientName) + "</strong> will atomically replace <strong>" + esc(state.agentGrant.clientName) + "</strong>.</span></div>" : "") +
          '<div class="card-box">' +
          '<div class="flex items-center justify-between"><span class="fw-700">Authorize ' + esc(oa.clientName) + '</span><span class="badge badge-muted">Single agent</span></div>' +
          '<div class="summary-box">' +
          '<div class="summary-line"><span class="k">Resource</span><span class="v">https://feed.fun/mcp</span></div>' +
          '<div class="summary-line"><span class="k">Redirect URI</span><span class="v">' + esc(oa.redirectUri) + "</span></div>" +
          '<div class="summary-line"><span class="k">Token TTL</span><span class="v">15m access · 90d grant</span></div>' +
          "</div>" +
          '<div class="flex-col gap-2"><span class="fs-12 fw-700">Requested Scopes (&ge;1 required)</span>' +
          ["read", "social:write", "messages", "trade"].map(function (sc) {
            return '<label class="flex items-center gap-2 fs-13"><input type="checkbox" ' + (oa.scopes[sc] ? "checked" : "") + ' data-act="toggle-oauth-scope" data-scope="' + sc + '"/> <span class="mono">' + sc + "</span></label>";
          }).join("") +
          "</div>" +
          (oa.status === "approved"
            ? '<div class="alert-box ok">Authorized ' + esc(oa.clientName) + "! Prior grant revoked atomically.</div>"
            : oa.status === "denied"
              ? '<div class="alert-box warn">Authorization denied. No grant was issued.</div>'
              : '<div class="flex gap-2"><button type="button" class="btn btn-primary flex-1" ' + (!anyScope ? "disabled" : "") + ' data-act="approve-oauth">Approve &amp; connect</button><button type="button" class="btn btn-outline" data-act="deny-oauth">Deny</button></div>') +
          "</div>") +
      "</div>"
    );
  }

  function renderAuthEmail(state) {
    var ef = state.emailMagicFlow;
    return (
      '<div class="screen-header" data-proto-id="auth-email-header"><h1 class="screen-title">Email Magic Link (/auth/email)</h1><div class="segmented">' +
      ["onboarding", "expired", "signedIn"].map(function (st) {
        return '<button type="button" class="seg-btn ' + (ef.status === st ? "active" : "") + '" data-act="set-email-magic-state" data-st="' + st + '">' + st + "</button>";
      }).join("") +
      "</div></div>" +
      '<div class="panel-pad" data-proto-id="auth-email-body">' +
      (ef.status === "expired"
        ? '<div class="card-box"><div class="fw-700 text-danger">Sign-in link expired or already used</div><p class="fs-13 text-muted" style="margin:0">Email links are single-use with a 15-minute TTL.</p><div class="flex gap-2"><button type="button" class="btn btn-primary btn-sm" data-act="open-join" data-tab="email">Request new magic link</button><button type="button" class="btn btn-outline btn-sm" data-act="nav" data-route="Home">Back to Feed</button></div></div>'
        : ef.status === "signedIn"
          ? '<div class="card-box"><div class="alert-box ok">Signed in via verified email magic link.</div><button type="button" class="btn btn-primary btn-pill" data-act="nav" data-route="Home">Enter Feed</button></div>'
          : '<form class="card-box" data-form="email-magic-onboard">' +
            '<div class="flex items-center justify-between"><span class="fw-700">Finish creating your Feed account</span><span class="badge badge-muted">' + esc(ef.emailMasked) + "</span></div>" +
            '<input class="input" name="username" required placeholder="Choose username (e.g. trader_42)" value="' + esc(ef.username) + '"/>' +
            '<input class="input" name="displayName" placeholder="Display name (optional)" value="' + esc(ef.displayName) + '"/>' +
            '<label class="flex items-center gap-2 fs-13"><input type="checkbox" name="age18" required/> I attest that I am at least 18 years old.</label>' +
            '<label class="flex items-center gap-2 fs-13"><input type="checkbox" name="terms" required/> I accept Terms &amp; acknowledge points are virtual with no cash value.</label>' +
            '<button type="submit" class="btn btn-primary btn-pill">Claim 100 pts &amp; enter</button>' +
            "</form>") +
      "</div>"
    );
  }

  // ==================== 14. ADMIN CONSOLE ====================
  function renderAdmin(state) {
    if (!state.signedIn || !state.isAdmin) {
      return '<div class="panel-pad"><div class="alert-box danger">Admin access required. Switch to the Signed-in Admin scenario in the Scenario dock.</div></div>';
    }
    var th = E.budgetThrottle(state.world);
    var holds = state.predictions.filter(function (p) { return p.phase === "ManualReviewHold"; });
    var pendingReports = state.reports.filter(function (r) { return r.status === "PendingReview"; });

    var header =
      '<div class="screen-header stacked" data-proto-id="admin-header">' +
      '<div class="flex items-center justify-between" style="padding:12px 16px"><h1 class="screen-title">Admin Console</h1><span class="badge badge-muted mono">' + esc(state.world.clockMode) + "</span></div>" +
      '<div class="underline-tabs">' +
      [["world", "World & Ticks"], ["holds", "Manual Holds (" + holds.length + ")"], ["reports", "Reports (" + pendingReports.length + ")"], ["users", "Users"], ["facts", "World Facts"]].map(function (t) {
        return '<button type="button" class="underline-tab compact ' + (state.adminTab === t[0] ? "active" : "") + '" data-act="set-admin-tab" data-tab="' + t[0] + '">' + t[1] + "</button>";
      }).join("") +
      "</div></div>";

    var body = "";
    if (state.adminTab === "world") {
      body =
        '<div class="panel-pad" data-proto-id="admin-world">' +
        '<div class="card-box">' +
        '<div class="flex items-center justify-between wrap gap-2">' +
        '<div><div class="fw-700">World Clock &amp; D-25 Daily LLM Spend Budget</div><div class="fs-12 text-muted mono">Day ' + state.world.day + " · Hour " + state.world.hour + " · " + esc(state.world.phase) + "</div></div>" +
        '<span class="badge badge-' + th.tone + '">Throttle: ' + th.label + " (" + th.pct + "%)</span>" +
        "</div>" +
        '<div class="fmc-split-bar" style="height:10px;background:var(--muted)"><div style="width:' + th.pct + '%;background:' + (th.tone === "ok" ? "var(--ok-solid)" : th.tone === "warn" ? "var(--warn)" : "var(--danger-solid)") + '"></div></div>' +
        '<div class="kpi-grid">' +
        '<div class="kpi-card"><span class="kpi-label">Committed / Cap</span><span class="kpi-val fs-14">$' + (th.committed / 100).toFixed(2) + " / $100</span></div>" +
        '<div class="kpi-card"><span class="kpi-label">Batch Size</span><span class="kpi-val fs-14">' + th.batch + " NPCs</span></div>" +
        '<div class="kpi-card"><span class="kpi-label">Max Steps/NPC</span><span class="kpi-val fs-14">' + th.maxSteps + "</span></div>" +
        '<div class="kpi-card"><span class="kpi-label">Remaining</span><span class="kpi-val fs-14">$' + (th.remaining / 100).toFixed(2) + "</span></div>" +
        "</div>" +
        '<div class="flex gap-2 wrap">' +
        '<button type="button" class="btn btn-outline btn-sm" data-act="admin-ff" data-hrs="1">Fast-forward +1h</button>' +
        '<button type="button" class="btn btn-outline btn-sm" data-act="admin-ff" data-hrs="8">Fast-forward +8h (Funding)</button>' +
        '<button type="button" class="btn btn-outline btn-sm" data-act="admin-spend" data-cents="2800">Simulate +$28 LLM burn (&ge;80%)</button>' +
        '<button type="button" class="btn btn-outline btn-sm" data-act="admin-spend" data-cents="1000">Simulate +$10 LLM burn (&ge;90%)</button>' +
        "</div></div>" +
        '<div class="card-box" style="padding:0;overflow:hidden">' +
        '<div class="flex items-center justify-between" style="padding:12px 16px;border-bottom:1px solid var(--border)"><span class="fw-700">Cron Tick Health (9 Active Routes)</span><button type="button" class="btn btn-primary btn-sm" data-act="admin-run-tick">Run npc-tick</button></div>' +
        '<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Job</th><th>Status</th><th class="num">Pending</th><th class="num">Duration</th><th class="num">Last Success</th></tr></thead><tbody>' +
        state.adminJobs.map(function (j) {
          return '<tr><td class="mono fs-12">' + esc(j.name) + '</td><td><span class="badge badge-ok">' + esc(j.status) + '</span></td><td class="num">' + j.pending + '</td><td class="num">' + j.durationMs + 'ms</td><td class="num text-muted">' + esc(j.lastSuccess) + "</td></tr>";
        }).join("") +
        "</tbody></table></div></div></div>";
    } else if (state.adminTab === "holds") {
      body =
        '<div class="panel-pad" data-proto-id="admin-holds">' +
        (holds.length
          ? holds.map(function (h) {
              return (
                '<div class="card-box">' +
                '<div class="flex items-center justify-between"><span class="fw-700">' + esc(h.question) + '</span><span class="badge badge-warn">ManualReviewHold</span></div>' +
                '<p class="fs-13 text-muted" style="margin:0">' + esc(h.criteria) + "</p>" +
                '<div class="flex gap-2 wrap">' +
                '<button type="button" class="btn btn-ok btn-sm" data-act="resolve-hold" data-id="' + esc(h.id) + '" data-outcome="YES">Override YES</button>' +
                '<button type="button" class="btn btn-danger btn-sm" data-act="resolve-hold" data-id="' + esc(h.id) + '" data-outcome="NO">Override NO</button>' +
                '<button type="button" class="btn btn-outline btn-sm" data-act="resolve-hold" data-id="' + esc(h.id) + '" data-outcome="CANCEL">Cancel (Refund Cost Basis)</button>' +
                "</div></div>"
              );
            }).join("")
          : '<div class="empty-state"><h3>No markets in ManualReviewHold</h3></div>') +
        "</div>";
    } else if (state.adminTab === "reports") {
      body =
        '<div class="panel-pad" data-proto-id="admin-reports">' +
        state.reports.map(function (r) {
          return (
            '<div class="card-box">' +
            '<div class="flex items-center justify-between"><span class="fw-700">' + esc(r.targetKind) + " · " + esc(r.targetId) + '</span><span class="badge ' + (r.status === "PendingReview" ? "badge-warn" : "badge-muted") + '">' + esc(r.status) + "</span></div>" +
            '<div class="fs-13">' + esc(r.category) + ": " + esc(r.reason) + '</div><div class="fs-12 text-muted">Reported by @' + esc(r.reporter) + " · " + esc(r.time) + "</div>" +
            (r.status === "PendingReview"
              ? '<div class="flex gap-2"><button type="button" class="btn btn-primary btn-sm" data-act="handle-report" data-id="' + esc(r.id) + '" data-status="ResolvedActioned">Mark actioned</button><button type="button" class="btn btn-outline btn-sm" data-act="handle-report" data-id="' + esc(r.id) + '" data-status="Dismissed">Dismiss</button></div>'
              : "") +
            "</div>"
          );
        }).join("") +
        "</div>";
    } else if (state.adminTab === "users") {
      var uq = (state.adminUserSearch || "").trim().toLowerCase();
      var users = Object.keys(state.accounts).map(function (k) { return state.accounts[k]; }).filter(function (u) {
        return !uq || u.handle.indexOf(uq) !== -1 || u.displayName.toLowerCase().indexOf(uq) !== -1;
      });
      body =
        '<div class="panel-pad" data-proto-id="admin-users">' +
        '<input class="input" placeholder="Search users by @handle or name…" value="' + esc(state.adminUserSearch) + '" data-input="admin-user-search"/>' +
        '<div class="data-table-wrap"><table class="data-table"><thead><tr><th>User</th><th>Type</th><th>Role</th><th>Profile</th></tr></thead><tbody>' +
        users.map(function (u) {
          return '<tr><td class="fw-700">@' + esc(u.handle) + " · " + esc(u.displayName) + '</td><td><span class="badge badge-muted">' + (u.isNpc ? "NPC" : "Human") + '</span></td><td>' + (u.isAdmin ? '<span class="badge badge-brand">Admin</span>' : "Player") + '</td><td><button type="button" class="rail-link" data-act="open-profile" data-handle="' + esc(u.handle) + '">Open</button></td></tr>';
        }).join("") +
        "</tbody></table></div></div>";
    } else {
      body =
        '<div class="panel-pad" data-proto-id="admin-facts">' +
        '<form class="card-box" data-form="add-world-fact">' +
        '<div class="fw-700">Add World Fact</div>' +
        '<div class="flex gap-2"><input class="input flex-1" name="text" required placeholder="Fact injected into world clock context…"/><input class="input" name="category" style="width:120px" value="Markets"/><button type="submit" class="btn btn-primary btn-sm">Add</button></div>' +
        "</form>" +
        state.worldFacts.map(function (f) {
          return '<div class="pos-card"><div class="flex items-center justify-between"><span class="badge badge-muted">' + esc(f.category) + '</span><button type="button" class="btn btn-ghost btn-sm text-danger" data-act="delete-fact" data-id="' + esc(f.id) + '">Delete</button></div><div class="fs-13">' + esc(f.text) + "</div></div>";
        }).join("") +
        "</div>";
    }

    return header + body;
  }

  // ==================== RIGHT RAIL ====================
  function renderRightRail(state) {
    var isGame = state.uiMode === "GameMode";
    var hideSearch = state.route === "Explore";
    var trends = state.trending.filter(function (t) { return isGame || !t.financial; }).slice(0, 5);
    var activePerps = isGame ? state.orgs.slice(0, 3) : [];
    var activePreds = isGame ? state.predictions.filter(function (p) { return p.phase === "Trading"; }).slice(0, 3) : [];
    var suggestions = ["jensenhuaing", "saima", "darioamodai", "vitailik"]
      .filter(function (h) { return h !== state.viewerHandle && state.blocked.indexOf(h) === -1; })
      .map(function (h) { return state.accounts[h]; });

    return (
      '<aside class="right-rail" aria-label="Trending and markets" data-proto-id="right-rail">' +
      (!hideSearch
        ? '<form class="search-wrap" data-form="rail-search"><span class="search-ico">' + C.iconSvg("search", 16) + '</span><input class="input input-pill" name="q" type="search" placeholder="' + (isGame ? "Search Feed, @handles, $tickers" : "Search Feed") + '"/></form>'
        : "") +
      (isGame
        ? '<section class="world-clock-bar" data-proto-id="world-clock"><span class="flex items-center gap-2"><span class="live-dot"></span><strong style="color:var(--foreground)">Day ' + state.world.day + "</strong> · Hour " + state.world.hour + " · " + esc(state.world.phase) + "</span><span>10 mkts</span></section>"
        : "") +
      '<section class="rail-section" data-proto-id="rail-news">' +
      '<div class="rail-section-head"><h2 class="rail-section-title">Latest News</h2><button type="button" class="rail-link" data-act="open-explore-news">See all</button></div>' +
      state.articles.slice(0, 4).map(function (a) {
        return '<button type="button" class="rail-row" style="flex-direction:column;align-items:flex-start;gap:2px" data-act="open-article" data-id="' + esc(a.id) + '"><span class="fs-12 text-muted">' + esc(a.source) + " · " + esc(a.timestamp) + '</span><span class="fs-13 fw-700">' + esc(a.title) + "</span></button>";
      }).join("") +
      "</section>" +
      '<section class="rail-section" data-proto-id="rail-trending">' +
      '<div class="rail-section-head"><h2 class="rail-section-title">Trending</h2><button type="button" class="rail-link" data-act="nav" data-route="Explore">Show more</button></div>' +
      trends.map(function (t) {
        return '<button type="button" class="rail-row" data-act="' + (t.financial && isGame ? "open-perp" : "open-tag") + '" data-ticker="' + esc(t.title.replace(/^\$/, "")) + '" data-tag="' + esc(t.title.replace(/^#/, "")) + '"><span class="min-w-0"><span class="fw-700 fs-13" style="display:block">' + esc(t.title) + '</span><span class="fs-12 text-muted">' + esc(t.subtitle) + "</span></span>" + (isGame && t.metric ? '<span class="mono fs-12 fw-700 text-primary">' + esc(t.metric) + "</span>" : "") + "</button>";
      }).join("") +
      "</section>" +
      (isGame
        ? '<section class="rail-section" data-proto-id="rail-active-markets">' +
          '<div class="rail-section-head"><h2 class="rail-section-title">Active Markets</h2><button type="button" class="rail-link" data-act="nav" data-route="Markets">Trade</button></div>' +
          activePerps.map(function (o) {
            var mk = E.calcPerpMarkCents(o, 0, 0).markCents;
            var pos = o.change24hPct >= 0;
            return '<button type="button" class="rail-row" data-act="open-perp" data-ticker="' + esc(o.ticker) + '"><span><span class="mono fw-700 fs-13" style="display:block">$' + esc(o.ticker) + '</span><span class="fs-12 text-muted">' + esc(o.name) + '</span></span><span class="mono fs-12" style="text-align:right"><strong style="display:block">' + (mk / 100).toFixed(2) + ' pts</strong><span class="' + (pos ? "text-ok" : "text-danger") + '">' + (pos ? "+" : "") + o.change24hPct.toFixed(1) + "%</span></span></button>";
          }).join("") +
          activePreds.map(function (p) {
            var yPct = Math.round(E.calcPredictionOddsBps(p) / 100);
            return '<button type="button" class="rail-row" data-act="open-pred" data-id="' + esc(p.id) + '"><span class="fs-12 fw-700 min-w-0" style="flex:1">' + esc(p.question) + '</span><span class="mono fs-12 fw-700 text-primary">' + yPct + "% YES</span></button>";
          }).join("") +
          "</section>"
        : "") +
      '<section class="rail-section" data-proto-id="rail-who-to-follow">' +
      '<h2 class="rail-section-title">Who to follow</h2>' +
      suggestions.map(function (p) {
        var flw = state.following.indexOf(p.handle) !== -1;
        return (
          '<div class="rail-row">' +
          '<button type="button" class="flex items-center gap-2 min-w-0" style="text-align:left" data-act="open-profile" data-handle="' + esc(p.handle) + '">' +
          avatarHtml(p, "avatar-sm") +
          '<span class="min-w-0"><span class="flex items-center gap-1 fw-700 fs-13 truncate">' + esc(p.displayName) + (p.isNpc ? C.verifiedSvg() : "") + '</span><span class="fs-12 text-muted truncate" style="display:block">@' + esc(p.handle) + "</span></span>" +
          "</button>" +
          '<button type="button" class="btn btn-sm btn-pill ' + (flw ? "btn-outline" : "btn-primary") + '" data-act="toggle-follow" data-handle="' + esc(p.handle) + '">' + (flw ? "Following" : "Follow") + "</button>" +
          "</div>"
        );
      }).join("") +
      "</section>" +
      '<footer class="flex gap-2 fs-12 text-muted">' +
      '<button type="button" class="rail-link text-muted" data-act="nav" data-route="HowToPlay">How to Play</button><span>·</span><span>Terms</span><span>·</span><span>Privacy</span>' +
      "</footer></aside>"
    );
  }

  window.FeedViews = {
    esc: esc,
    avatarHtml: avatarHtml,
    renderHome: renderHome,
    renderPostDetail: renderPostDetail,
    renderExplore: renderExplore,
    renderArticleDetail: renderArticleDetail,
    renderMarkets: renderMarkets,
    renderTerminal: renderTerminal,
    renderWallet: renderWallet,
    renderLeaderboard: renderLeaderboard,
    renderChats: renderChats,
    renderNotifications: renderNotifications,
    renderProfile: renderProfile,
    renderSettings: renderSettings,
    renderHowToPlay: renderHowToPlay,
    renderLinkScreen: renderLinkScreen,
    renderOAuthConsent: renderOAuthConsent,
    renderAuthEmail: renderAuthEmail,
    renderAdmin: renderAdmin,
    renderRightRail: renderRightRail,
  };
})();
