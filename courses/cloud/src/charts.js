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

  function bars(B) {
    var rowH = 30, w = 640, lw = 210, vw = w - lw - 150, max = Math.max.apply(null, B.rows.map(function (r) { return r.value; })), hh = B.rows.length * rowH + 8;
    var h = "<div class='chart'><div class='ch-t'><b>" + esc(B.title) + "</b><span class='muted'>" + esc(B.sub) + "</span></div><div class='ch-box'><svg class='ch' viewBox='0 0 " + w + " " + hh + "' role='img' aria-label='" + esc(B.title) + "'>";
    B.rows.forEach(function (r, i) {
      var y = 4 + i * rowH, bw = Math.max(3, vw * (B.log ? Math.log10(r.value + 1) / Math.log10(max + 1) : r.value / max));
      h += "<text x='" + (lw - 8) + "' y='" + (y + 17) + "' text-anchor='end' class='ch-lab'>" + esc(r.label) + "</text>";
      h += "<rect x='" + lw + "' y='" + (y + 5) + "' width='" + bw.toFixed(1) + "' height='16' fill='" + (r.color || "var(--primary)") + "'/>";
      h += "<text x='" + (lw + bw + 6) + "' y='" + (y + 17) + "' class='ch-ax' style='fill:var(--text)'>" + esc(r.show || r.value) + "</text>";
    });
    h += "</svg></div>" + (B.read ? "<p class='muted' style='margin:6px 0 0'>" + esc(B.read) + "</p>" : "") + "</div>";
    return h;
  }
  function grid(G) {
    var lab = { Y: "You", P: "Provider", S: "Shared" };
    var h = "<div class='chart'><div class='ch-t'><b>Shared responsibility by service model</b><span class='muted'>Who manages each layer</span></div><div class='ch-leg'><span><i class='rg-Y'></i>You</span><span><i class='rg-P'></i>Provider</span></div>";
    h += "<div class='tscroll'><table class='rgrid'><tr><th></th>" + G.cols.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") + "</tr>";
    G.layers.forEach(function (l, r) { h += "<tr><th>" + esc(l) + "</th>" + G.cells[r].map(function (c) { return "<td class='rg-" + c + "'>" + lab[c] + "</td>"; }).join("") + "</tr>"; });
    return h + "</table></div><p class='muted' style='margin:6px 0 0'>" + esc(G.note) + "</p></div>";
  }

  function table(t) {
    return "<h3>" + esc(t.title) + "</h3><div class='tscroll'><table class='ft cmp'><tr>" + t.head.map(function (x) { return "<th>" + esc(x) + "</th>"; }).join("") + "</tr>" +
      t.rows.map(function (r) { return "<tr>" + r.map(function (c, i) { return i ? "<td>" + esc(c) + "</td>" : "<td><b>" + esc(c) + "</b></td>"; }).join("") + "</tr>"; }).join("") + "</table></div>";
  }

  window.CHARTS = {
    compare: function (m) { var C = m.compare; return (C.elastic ? line(C.elastic) : "") + (C.bars || []).map(bars).join("") + (C.grid ? grid(C.grid) : "") + C.tables.map(table).join(""); },
    bind: function (root, m) {
      var E = m.compare.elastic; if (!E) return; var n = E.hours.length, max = 60;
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
