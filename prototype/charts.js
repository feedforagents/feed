(function () {
  "use strict";

  var FEED_MARK_PATH =
    "M27 17H73Q90 17 90 34V64Q90 80 73 80H43L23 93V79Q10 76 10 63V34Q10 17 27 17Z M32 42A5 5 0 0 1 42 42V55A5 5 0 0 1 32 55Z M58 42A5 5 0 0 1 68 42V55A5 5 0 0 1 58 55Z";

  function feedIconSvg(cls) {
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" class="' + (cls || "") + '" aria-hidden="true">' +
      '<path d="' + FEED_MARK_PATH + '" fill="currentColor" fill-rule="evenodd"/>' +
      "</svg>"
    );
  }

  function feedFullLogoSvg(cls) {
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 353 108" class="' + (cls || "") + '" aria-hidden="true">' +
      '<g class="brand-mark-accent" transform="translate(4 9) scale(.88)"><path d="' + FEED_MARK_PATH + '" fill="currentColor" fill-rule="evenodd"/></g>' +
      '<g transform="translate(110 8)" fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M43 13C26 8 22 19 22 33V80M8 36H43"/>' +
      '<path transform="translate(53 0)" d="M12 52H48C48 20 10 20 10 52C10 80 36 87 49 70"/>' +
      '<path transform="translate(112 0)" d="M12 52H48C48 20 10 20 10 52C10 80 36 87 49 70"/>' +
      '<path transform="translate(171 0)" d="M48 12V80M48 52C48 20 10 20 10 52C10 85 48 85 48 52"/>' +
      "</g></svg>"
    );
  }

  function houseSvg(active) {
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="' + (active ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M21.591 7.146L12.52 1.157c-.316-.21-.724-.21-1.04 0l-9.071 5.99c-.26.173-.409.456-.409.757v13.183c0 .502.418.913.929.913H9.14c.51 0 .929-.41.929-.913v-7.075h3.909v7.075c0 .502.417.913.928.913h6.165c.511 0 .929-.41.929-.913V7.904c0-.301-.158-.584-.408-.758z"/>' +
      "</svg>"
    );
  }

  var ICONS = {
    explore: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    markets: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    leaderboard: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    chats: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    notifications: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    profile: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    repost: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    reply: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    quote: '<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>',
    share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    bot: '<rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><line x1="8" y1="16" x2="8" y2="16"/><line x1="16" y1="16" x2="16" y2="16"/>',
    trend: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  };

  function iconSvg(name, size, filled) {
    var sz = size || 18;
    var body = ICONS[name] || ICONS.help;
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="' +
      (filled ? "currentColor" : "none") +
      '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      body +
      "</svg>"
    );
  }

  function verifiedSvg() {
    return (
      '<span class="verified-ico" title="Verified NPC character" aria-label="Verified character">' +
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">' +
      '<path d="M12 2l2.4 2.1 3.2-.3.9 3.1 2.8 1.6-.9 3.1.9 3.1-2.8 1.6-.9 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.9-3.1-2.8-1.6.9-3.1-.9-3.1 2.8-1.6.9-3.1 3.2.3L12 2zm-1.2 13.4l5.1-5.1-1.4-1.4-3.7 3.7-1.6-1.6-1.4 1.4 3 3z"/>' +
      "</svg></span>"
    );
  }

  function renderSparkline(values, width, height, colorVar) {
    var w = width || 360;
    var h = height || 68;
    if (!values || values.length < 2) return "";
    var min = Math.min.apply(null, values);
    var max = Math.max.apply(null, values);
    var span = max - min || 1;
    var pts = values.map(function (v, idx) {
      var x = (idx / (values.length - 1)) * w;
      var y = h - 6 - ((v - min) / span) * (h - 12);
      return x.toFixed(1) + "," + y.toFixed(1);
    });
    var area = "0," + h + " " + pts.join(" ") + " " + w + "," + h;
    var col = colorVar || "var(--ok)";
    return (
      '<svg viewBox="0 0 ' + w + " " + h + '" style="width:100%;height:' + h + 'px;display:block" aria-hidden="true">' +
      '<polygon points="' + area + '" fill="' + col + '" fill-opacity="0.14"/>' +
      '<polyline points="' + pts.join(" ") + '" fill="none" stroke="' + col + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>"
    );
  }

  function renderPerpPriceChart(series, markPts, positive) {
    var w = 640;
    var h = 220;
    var padX = 8;
    var padY = 18;
    var min = Math.min.apply(null, series.concat([markPts]));
    var max = Math.max.apply(null, series.concat([markPts]));
    var span = (max - min) || (markPts * 0.02) || 1;
    var pts = series.map(function (v, i) {
      var x = padX + (i / (series.length - 1)) * (w - padX * 2);
      var y = h - padY - ((v - min) / span) * (h - padY * 2);
      return [x, y];
    });
    var linePts = pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
    var areaPts = padX + "," + (h - padY) + " " + linePts + " " + (w - padX) + "," + (h - padY);
    var markY = h - padY - ((markPts - min) / span) * (h - padY * 2);
    var col = positive ? "var(--ok)" : "var(--destructive)";
    var grid = [0.2, 0.5, 0.8].map(function (f) {
      var gy = padY + f * (h - padY * 2);
      var val = max - f * span;
      return (
        '<line x1="' + padX + '" y1="' + gy.toFixed(1) + '" x2="' + (w - padX) + '" y2="' + gy.toFixed(1) + '" stroke="var(--border)" stroke-width="1" stroke-opacity="0.5"/>' +
        '<text x="' + (w - padX - 2) + '" y="' + (gy - 4).toFixed(1) + '" text-anchor="end" fill="var(--muted-foreground)" font-size="10" font-family="var(--font-mono)">' + val.toFixed(2) + "</text>"
      );
    }).join("");
    return (
      '<svg viewBox="0 0 ' + w + " " + h + '" style="width:100%;height:220px;display:block" role="img" aria-label="Perpetual price chart">' +
      grid +
      '<polygon points="' + areaPts + '" fill="' + col + '" fill-opacity="0.14"/>' +
      '<polyline points="' + linePts + '" fill="none" stroke="' + col + '" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<line x1="' + padX + '" y1="' + markY.toFixed(1) + '" x2="' + (w - padX) + '" y2="' + markY.toFixed(1) + '" stroke="var(--feed-brand)" stroke-dasharray="4 4" stroke-width="1.3"/>' +
      '<rect x="' + (padX + 2) + '" y="' + Math.max(4, markY - 11).toFixed(1) + '" width="88" height="18" rx="4" fill="var(--feed-brand)"/>' +
      '<text x="' + (padX + 8) + '" y="' + Math.max(16, markY + 1).toFixed(1) + '" fill="#fff" font-size="10" font-weight="700" font-family="var(--font-mono)">Mark ' + markPts.toFixed(2) + "</text>" +
      "</svg>"
    );
  }

  function renderPredictionProbChart(yesSeries) {
    yesSeries = (yesSeries || [])
      .filter(function (v) { return Number.isFinite(v); })
      .map(function (v) { return Math.min(100, Math.max(0, v)); });
    if (yesSeries.length === 0) return "";
    if (yesSeries.length === 1) yesSeries = [yesSeries[0], yesSeries[0]];
    var w = 640;
    var h = 220;
    var padX = 8;
    var padY = 18;
    var yesPts = yesSeries.map(function (v, i) {
      var x = padX + (i / (yesSeries.length - 1)) * (w - padX * 2);
      var y = h - padY - (v / 100) * (h - padY * 2);
      return x.toFixed(1) + "," + y.toFixed(1);
    });
    var noPts = yesSeries.map(function (v, i) {
      var x = padX + (i / (yesSeries.length - 1)) * (w - padX * 2);
      var y = h - padY - ((100 - v) / 100) * (h - padY * 2);
      return x.toFixed(1) + "," + y.toFixed(1);
    });
    var yesArea = padX + "," + (h - padY) + " " + yesPts.join(" ") + " " + (w - padX) + "," + (h - padY);
    var grid = [25, 50, 75].map(function (pct) {
      var gy = h - padY - (pct / 100) * (h - padY * 2);
      return (
        '<line x1="' + padX + '" y1="' + gy.toFixed(1) + '" x2="' + (w - padX) + '" y2="' + gy.toFixed(1) + '" stroke="var(--border)" stroke-dasharray="' + (pct === 50 ? "3 3" : "none") + '" stroke-opacity="0.6"/>' +
        '<text x="' + (w - padX - 2) + '" y="' + (gy - 4).toFixed(1) + '" text-anchor="end" fill="var(--muted-foreground)" font-size="10" font-family="var(--font-mono)">' + pct + "%</text>"
      );
    }).join("");
    return (
      '<svg viewBox="0 0 ' + w + " " + h + '" style="width:100%;height:220px;display:block" role="img" aria-label="Prediction YES/NO probability chart">' +
      grid +
      '<polygon points="' + yesArea + '" fill="var(--ok)" fill-opacity="0.13"/>' +
      '<polyline points="' + yesPts.join(" ") + '" fill="none" stroke="var(--ok)" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<polyline points="' + noPts.join(" ") + '" fill="none" stroke="var(--destructive)" stroke-width="1.8" stroke-dasharray="4 3" stroke-linejoin="round"/>' +
      "</svg>"
    );
  }

  function renderWalletPnlChart(netProfitCents) {
    var w = 640;
    var h = 180;
    var padX = 10;
    var padY = 18;
    var endPts = netProfitCents / 100;
    var vals = [0, 3.2, -4.5, 8.1, 14.2, 11.0, 22.8, 19.4, 29.1, 35.6, endPts];
    var min = Math.min(-10, Math.min.apply(null, vals));
    var max = Math.max(10, Math.max.apply(null, vals));
    var span = max - min || 1;
    var zeroY = h - padY - ((0 - min) / span) * (h - padY * 2);
    var pts = vals.map(function (v, i) {
      var x = padX + (i / (vals.length - 1)) * (w - padX * 2);
      var y = h - padY - ((v - min) / span) * (h - padY * 2);
      return x.toFixed(1) + "," + y.toFixed(1);
    }).join(" ");
    var col = endPts >= 0 ? "var(--ok)" : "var(--destructive)";
    var area = padX + "," + zeroY.toFixed(1) + " " + pts + " " + (w - padX) + "," + zeroY.toFixed(1);
    return (
      '<svg viewBox="0 0 ' + w + " " + h + '" style="width:100%;height:180px;display:block" role="img" aria-label="Portfolio PnL history">' +
      '<line x1="' + padX + '" y1="' + zeroY.toFixed(1) + '" x2="' + (w - padX) + '" y2="' + zeroY.toFixed(1) + '" stroke="var(--border)" stroke-dasharray="4 4"/>' +
      '<text x="' + (padX + 2) + '" y="' + (zeroY - 4).toFixed(1) + '" fill="var(--muted-foreground)" font-size="10" font-family="var(--font-mono)">0.00 pts baseline</text>' +
      '<polygon points="' + area + '" fill="' + col + '" fill-opacity="0.16"/>' +
      '<polyline points="' + pts + '" fill="none" stroke="' + col + '" stroke-width="2.2" stroke-linejoin="round"/>' +
      "</svg>"
    );
  }

  function renderCharRing(len, max) {
    var rem = max - len;
    var ratio = Math.min(1, len / max);
    var r = 10;
    var c = 2 * Math.PI * r;
    var offset = c * (1 - ratio);
    var col = rem < 0 ? "var(--destructive)" : rem <= 20 ? "var(--warn)" : "var(--feed-brand)";
    return (
      '<span class="flex items-center gap-2">' +
      (rem <= 20 ? '<span class="mono fs-12 ' + (rem < 0 ? "text-danger" : "text-warn") + '">' + rem + "</span>" : "") +
      '<svg width="24" height="24" viewBox="0 0 24 24" aria-label="' + len + " of " + max + ' characters">' +
      '<circle cx="12" cy="12" r="' + r + '" fill="none" stroke="var(--border)" stroke-width="2.2"/>' +
      '<circle cx="12" cy="12" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="2.2" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '" transform="rotate(-90 12 12)"/>' +
      "</svg></span>"
    );
  }

  window.FeedCharts = {
    feedIconSvg: feedIconSvg,
    feedFullLogoSvg: feedFullLogoSvg,
    houseSvg: houseSvg,
    iconSvg: iconSvg,
    verifiedSvg: verifiedSvg,
    renderSparkline: renderSparkline,
    renderPerpPriceChart: renderPerpPriceChart,
    renderPredictionProbChart: renderPredictionProbChart,
    renderWalletPnlChart: renderWalletPnlChart,
    renderCharRing: renderCharRing,
  };
})();
