/* ===== CHARTS: compare tab (line chart with hover, responsibility grid, tables) ===== */
(function () {
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var W = 640, H = 250, L = 40, R = 118, T = 14, B = 30;
  function X(i, n) { return L + (W - L - R) * i / (n - 1); }
  function Y(v, max) { return T + (H - T - B) * (1 - v / max); }

  function line(E) {
    var n = E.hours.length, max = 60, h = "";
    h += "<div class='chart'><div class='ch-t'><b>" + esc(E.title) + "</b><span class='muted'>" + esc(E.sub) + "</span></div>";
    h += "<div class='ch-leg'>" + E.series.map(function (s) { return "<span><i style='background:" + s.color + (s.dash ? ";background:repeating-linear-gradient(90deg," + s.color + " 0 6px,transparent 6px 9px)" : "") + "'></i>" + esc(s.name) + "</span>"; }).join("") + "<button class='ch-tv' data-tv>Table view</button></div>";
    h += "<div class='ch-box'><svg class='ch' viewBox='0 0 " + W + " " + H + "' role='img' aria-label='" + esc(E.title) + "'>";
    [0, 15, 30, 45, 60].forEach(function (v) { var y = Y(v, max); h += "<line x1='" + L + "' x2='" + (W - R) + "' y1='" + y + "' y2='" + y + "' class='ch-grid'/><text x='" + (L - 6) + "' y='" + (y + 4) + "' text-anchor='end' class='ch-ax'>" + v + "k</text>"; });
    [0, 6, 12, 18, 23].forEach(function (i) { h += "<text x='" + X(i, n) + "' y='" + (H - 10) + "' text-anchor='middle' class='ch-ax'>" + String(i).padStart(2, "0") + ":00</text>"; });
    /* shortfall band: demand above fixed on-prem capacity */
    var d = E.series[0].values, cap = E.series[1].values[0], pts = [];
    d.forEach(function (v, i) { if (v > cap) pts.push(i); });
    if (pts.length) {
      var a = pts[0] - 0.5, b = pts[pts.length - 1] + 0.5;
      h += "<rect x='" + X(a, n) + "' y='" + T + "' width='" + (X(b, n) - X(a, n)) + "' height='" + (H - T - B) + "' class='ch-short'/><text x='" + ((X(a, n) + X(b, n)) / 2) + "' y='" + (T + 12) + "' text-anchor='middle' class='ch-ax' style='fill:var(--red)'>ON-PREM SHORT</text>";
    }
    E.series.forEach(function (s) {
      var p = s.values.map(function (v, i) { return (i ? "L" : "M") + X(i, n).toFixed(1) + "," + Y(v, max).toFixed(1); }).join("");
      h += "<path d='" + p + "' fill='none' stroke='" + s.color + "' stroke-width='2' stroke-linejoin='round'" + (s.dash ? " stroke-dasharray='" + s.dash + "'" : "") + "/>";
    });
    var ends = E.series.map(function (s) { return { s: s, y: Y(s.values[n - 1], max) }; }).sort(function (p, q) { return p.y - q.y; });
    for (var k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < 13) ends[k].y = ends[k - 1].y + 13;
    ends.forEach(function (e) { h += "<text x='" + (W - R + 8) + "' y='" + (e.y + 4) + "' class='ch-lab'>" + esc(e.s.name) + "</text>"; });
    h += "<line class='ch-x' x1='0' x2='0' y1='" + T + "' y2='" + (H - B) + "' visibility='hidden'/><g class='ch-dots'></g>";
    h += "<rect class='ch-hit' x='" + L + "' y='" + T + "' width='" + (W - L - R) + "' height='" + (H - T - B) + "' fill='transparent'/></svg><div class='ch-tip' hidden></div></div>";
    h += "<table class='ft ch-tab' hidden><tr><th>Hour</th>" + E.series.map(function (s) { return "<th>" + esc(s.name) + "</th>"; }).join("") + "</tr>" +
      E.hours.map(function (hr, i) { return "<tr><td>" + String(hr).padStart(2, "0") + ":00</td>" + E.series.map(function (s) { return "<td>" + s.values[i] + "k</td>"; }).join("") + "</tr>"; }).join("") + "</table>";
    h += "<p class='muted' style='margin:6px 0 0'><b>How to read it:</b> " + esc(E.read) + "</p></div>";
    return h;
  }

  function grid(G) {
    var lab = G.lab || { Y: "You", P: "Provider", S: "Shared" };
    var h = "<div class='chart'><div class='ch-t'><b>" + esc(G.title || "Shared responsibility by service model") + "</b><span class='muted'>" + esc(G.sub || "Who manages each layer") + "</span></div><div class='ch-leg'>" + Object.keys(lab).map(function (k) { return "<span><i class='rg-" + k + "'></i>" + esc(lab[k]) + "</span>"; }).join("") + "</div>";
    h += "<div class='tscroll'><table class='rgrid'><tr><th></th>" + G.cols.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") + "</tr>";
    G.layers.forEach(function (l, r) { h += "<tr><th>" + esc(l) + "</th>" + G.cells[r].map(function (c) { return "<td class='rg-" + c + "'>" + lab[c] + "</td>"; }).join("") + "</tr>"; });
    return h + "</table></div><p class='muted' style='margin:6px 0 0'>" + esc(G.note) + "</p></div>";
  }


  /* horizontal bars on a log scale (values in ms), HTML so text stays readable on a phone */
  function bars(B) {
    var lo = -1, hi = 6, fmt = window.COURSE.fmtDur, ticks = ["0.1 ms", "1 ms", "10 ms", "100 ms", "1 s", "10 s", "100 s", "17 min"], L = B.linear, G = B.log;
    if (G) { lo = G.lo; hi = G.hi; ticks = G.ticks; if (G.fmt) fmt = G.fmt; }
    if (B.lo != null) lo = B.lo; if (B.hi != null) hi = B.hi; if (B.ticks) ticks = B.ticks;
    if (B.fmt) fmt = B.fmt;
    else if (B.unit) fmt = function (v) { var u = B.unit; if (u === "MB" && v >= 1000) { v = v / 1000; u = "GB"; } return (v >= 100 ? Math.round(v).toLocaleString("en-IN") : Math.round(v * 10) / 10) + " " + u; };
    function pc(v) { return L ? Math.max(1, 100 * v / L.max) : Math.max(1, 100 * (Math.log10(Math.max(v, Math.pow(10, lo))) - lo) / (hi - lo)); }
    if (L) { ticks = L.ticks; if (L.fmt) fmt = L.fmt; else if (!B.fmt && !B.unit) fmt = function (v) { return String(Math.round(v * 10) / 10); }; }
    var h = "<div class='chart'><div class='ch-t'><b>" + esc(B.title) + "</b><span class='muted'>" + esc(B.sub) + "</span></div>";
    h += "<div class='ch-leg'>" + B.series.map(function (s) { return "<span><i style='background:" + s[1] + "'></i>" + esc(s[0]) + "</span>"; }).join("") + "<button class='ch-tv' data-tvb>Table view</button></div>";
    h += "<div class='hb' role='img' aria-label='" + esc(B.title) + "'><div class='hb-grid'>" + ticks.map(function (t, i) { return "<i style='left:" + (100 * i / (ticks.length - 1)) + "%'></i>"; }).join("") + "</div>";
    B.groups.forEach(function (g) {
      h += "<div class='hb-g'>" + esc(g.label) + "</div>";
      g.values.forEach(function (v, i) {
        var s = B.series[i] || B.series[0], w = pc(v), lab = "<b>" + esc(fmt(v)) + "</b>";
        h += "<div class='hb-r' title='" + esc(s[0] + ": " + fmt(v)) + "'><span class='hb-b' style='width:" + w + "%;background:" + s[1] + "'></span>" +
          (w > 80 ? "<span class='hb-l in'>" + lab + "</span>" : "<span class='hb-l' style='left:calc(" + w + "% + 6px)'>" + lab + "</span>") + "</div>" +
          (g.notes && g.notes[i] ? "<div class='hb-n'>" + esc(g.notes[i]) + "</div>" : "");
      });
    });
    h += "<div class='hb-ax'>" + ticks.map(function (t, i) { return "<span style='left:" + (100 * i / (ticks.length - 1)) + "%'>" + t + "</span>"; }).join("") + "</div></div>";
    h += "<div class='ch-tab' hidden><div class='tscroll'><table class='ft cmp'><tr><th>Case</th>" + B.series.map(function (s) { return "<th>" + esc(s[0]) + "</th>"; }).join("") + "</tr>" +
      B.groups.map(function (g) { return "<tr><td><b>" + esc(g.label) + "</b></td>" + g.values.map(function (v, i) { return "<td>" + esc(fmt(v)) + (g.notes && g.notes[i] ? " (" + esc(g.notes[i]) + ")" : "") + "</td>"; }).join("") + "</tr>"; }).join("") + "</table></div></div>";
    return h + "<p class='muted' style='margin:6px 0 0'>" + esc(B.note) + "</p></div>";
  }

  function table(t) {
    return "<h3>" + esc(t.title) + "</h3><div class='tscroll'><table class='ft cmp'><tr>" + t.head.map(function (x) { return "<th>" + esc(x) + "</th>"; }).join("") + "</tr>" +
      t.rows.map(function (r) { return "<tr>" + r.map(function (c, i) { return i ? "<td>" + esc(c) + "</td>" : "<td><b>" + esc(c) + "</b></td>"; }).join("") + "</tr>"; }).join("") + "</table></div>";
  }

  window.CHARTS = {
    compare: function (m) { var C = m.compare; return (C.bars ? C.bars.map(bars).join("") : "") + (C.elastic ? line(C.elastic) : "") + (C.grid ? grid(C.grid) : "") + C.tables.map(table).join(""); },
    bind: function (root, m) {
      Array.prototype.forEach.call(root.querySelectorAll("[data-tvb]"), function (b) {
        b.onclick = function () { var t = b.closest(".chart").querySelector(".ch-tab"); t.hidden = !t.hidden; b.textContent = t.hidden ? "Table view" : "Hide table"; };
      });
      if (!m.compare.elastic) return;
      var E = m.compare.elastic, n = E.hours.length, max = 60;
      var svg = root.querySelector("svg.ch"), hit = svg.querySelector(".ch-hit"), xl = svg.querySelector(".ch-x"), dots = svg.querySelector(".ch-dots"), tip = root.querySelector(".ch-tip");
      function show(evt) {
        var r = svg.getBoundingClientRect(), x = (evt.clientX - r.left) * W / r.width, i = Math.max(0, Math.min(n - 1, Math.round((x - L) / (W - L - R) * (n - 1))));
        var px = X(i, n); xl.setAttribute("x1", px); xl.setAttribute("x2", px); xl.setAttribute("visibility", "visible");
        dots.innerHTML = E.series.map(function (s) { return "<circle cx='" + px + "' cy='" + Y(s.values[i], max) + "' r='4' fill='" + s.color + "' stroke='var(--panel)' stroke-width='2'/>"; }).join("");
        tip.hidden = false;
        tip.innerHTML = "<b>" + String(i).padStart(2, "0") + ":00</b>" + E.series.map(function (s) { return "<div><i style='background:" + s.color + "'></i>" + esc(s.name) + " <b>" + s.values[i] + "k/s</b></div>"; }).join("");
        var left = px * r.width / W; tip.style.left = Math.min(r.width - 170, Math.max(0, left + 12)) + "px";
      }
      hit.addEventListener("mousemove", show); hit.addEventListener("click", show);
      hit.addEventListener("mouseleave", function () { tip.hidden = true; xl.setAttribute("visibility", "hidden"); dots.innerHTML = ""; });
      var tv = root.querySelector("[data-tv]"), tab = root.querySelector(".ch-tab");
      tv.onclick = function () { tab.hidden = !tab.hidden; tv.textContent = tab.hidden ? "Table view" : "Hide table"; };
    }
  };
})();
