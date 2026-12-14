/* ===== SCENES: topic-specific visuals (cells+pointers, curve plot, swimlane, rows-through-stages) =====
   A module opts in with M.viz = spec or [spec, spec]. Each spec has kind, frames[{at: stepNumber, ...state}].
   The state at step n is every frame with at <= n merged in order (later wins). at:0 is the resting state.
   M.vizFail = { failId: { panelIndex: [frames...] } } replaces the frames of those panels when that failure is selected. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var NSV = "http://www.w3.org/2000/svg";
  var box = null, panels = [], built = "", RMq = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function stateAt(frames, n) { var s = {}; (frames || []).forEach(function (f) { if (f.at <= n) for (var k in f) if (k !== "at") s[k] = f[k]; }); return s; }
  function head(spec, S, extra) {
    var m = "<span class='vz-meter'>" + (S.meter ? "<b>" + esc(S.meter.value) + "</b> " + esc(S.meter.label) : "") + "</span>";
    return "<div class='vz-h'><b>" + esc(spec.title || "") + "</b>" + (extra || "") + "<span class='sp'></span>" + m + "</div>";
  }
  function foot(S) { return "<div class='vz-n' aria-live='polite'>" + esc(S.note || "") + "</div>"; }

  /* ---------- cells + pointers (arrays, linked lists, hash buckets, stacks, queues) ---------- */
  var cells = {
    key: function (spec, S) { return JSON.stringify([spec.cells, S.cells, spec.mode]); },
    build: function (root, spec, S) {
      var arr = S.cells || spec.cells, W = spec.w || (arr.length > 14 ? 44 : arr.length > 9 ? 54 : 66), G = spec.mode === "list" ? 34 : 6;
      var base = spec.addr == null ? 1000 : spec.addr, stride = spec.stride || 8;
      var h = head(spec, S) + "<div class='vz-body'><div class='cl-wrap' style='width:" + (arr.length * (W + G)) + "px'><i class='cl-win'></i><div class='cl-row'>";
      arr.forEach(function (v, i) {
        h += "<div class='cl-c' data-i='" + i + "' style='width:" + W + "px;margin-right:" + G + "px'>" +
          (spec.mode === "list" ? "<span class='cl-ad'>" + esc(spec.names ? spec.names[i] : "node " + i) + "</span>" : "<span class='cl-ad'>" + (spec.noaddr ? "" : "0x" + (base + i * stride).toString(16)) + "</span>") +
          "<span class='cl-v'>" + esc(v) + "</span>" +
          (spec.mode === "list" ? "<span class='cl-nx' data-nx='" + i + "'>" + (i < arr.length - 1 ? "next →" : "next → null") + "</span>" : "") +
          "<span class='cl-i'>" + (spec.mode === "list" ? "" : "[" + i + "]") + "</span><span class='cl-ch'></span></div>";
      });
      h += "</div><div class='cl-ptrs'></div></div></div>" + foot(S);
      root.innerHTML = h; root._W = W; root._G = G;
    },
    paint: function (root, spec, S) {
      var W = root._W, G = root._G, arr = S.cells || spec.cells, mark = S.mark || {}, chains = S.chains || {}, cut = S.cut || [];
      root.querySelectorAll(".cl-c").forEach(function (c) {
        var i = +c.dataset.i; c.className = "cl-c" + (mark[i] ? " " + mark[i] : ""); c.querySelector(".cl-v").textContent = arr[i] == null ? "" : arr[i];
        var ch = c.querySelector(".cl-ch"); ch.innerHTML = (chains[i] || []).map(function (x) { return "<i>" + esc(x) + "</i>"; }).join("");
      });
      root.querySelectorAll(".cl-nx").forEach(function (n) { n.classList.toggle("cut", cut.indexOf(+n.dataset.nx) >= 0); });
      var win = root.querySelector(".cl-win");
      if (S.win) { win.style.opacity = 1; win.style.width = ((S.win[1] - S.win[0] + 1) * (W + G) - G + 8) + "px"; win.style.transform = "translateX(" + (S.win[0] * (W + G) - 4) + "px)"; }
      else win.style.opacity = 0;
      var pr = root.querySelector(".cl-ptrs"), ptr = S.ptr || {}, names = Object.keys(ptr), at = {};
      names.forEach(function (k) { (at[ptr[k]] = at[ptr[k]] || []).push(k); });
      names.forEach(function (k) {
        var e = pr.querySelector("[data-p='" + k + "']");
        if (!e) { e = document.createElement("div"); e.className = "cl-p"; e.dataset.p = k; e.innerHTML = "<span>▲</span><b>" + esc(k) + "</b>"; pr.appendChild(e); }
        var idx = ptr[k], stack = at[idx].indexOf(k);
        e.style.opacity = idx == null || idx < 0 || idx >= arr.length ? 0 : 1;
        e.style.transform = "translate(" + (idx * (W + G) + W / 2 - 18 + (stack - (at[idx].length - 1) / 2) * 40) + "px,0)";
      });
      pr.querySelectorAll(".cl-p").forEach(function (e) { if (names.indexOf(e.dataset.p) < 0) e.style.opacity = 0; });
      root.querySelector(".vz-n").textContent = S.note || "";
      var mt = root.querySelector(".vz-meter"); if (mt) mt.innerHTML = S.meter ? "<b>" + esc(S.meter.value) + "</b> " + esc(S.meter.label) : "";
    }
  };

  /* ---------- curve plot (cost vs size, latency vs load, any f(n)) ---------- */
  var FN = { "1": function () { return 1; }, logn: function (n) { return Math.log2(Math.max(n, 1)); }, n: function (n) { return n; }, nlogn: function (n) { return n * Math.log2(Math.max(n, 1)); }, n2: function (n) { return n * n; }, n3: function (n) { return n * n * n; }, "2n": function (n) { return Math.pow(2, n); }, sqrtn: function (n) { return Math.sqrt(n); } };
  var curve = {
    key: function (spec) { return JSON.stringify([spec.series, spec.xmax, spec.ymax, spec.log]); },
    build: function (root, spec, S) {
      var Wd = 560, Ht = 185, L = 46, B = 30, R = 14, T = 12, pw = Wd - L - R, ph = Ht - T - B, xm = spec.xmax, ym = spec.ymax;
      function X(x) { return L + pw * x / xm; }
      function Y(y) { var v = spec.log ? Math.log10(Math.max(y, 1)) / Math.log10(ym) : y / ym; return T + ph * (1 - Math.min(1.04, Math.max(0, v))); }
      var h = head(spec, S) + "<div class='vz-body'><svg viewBox='0 0 " + Wd + " " + Ht + "' class='cv' role='img' aria-label='" + esc(spec.title) + "'>";
      for (var g = 0; g <= 4; g++) { var yy = T + ph * g / 4; h += "<line x1='" + L + "' x2='" + (Wd - R) + "' y1='" + yy + "' y2='" + yy + "' class='cv-g'/>"; }
      for (var t = 0; t <= 4; t++) { var xx = L + pw * t / 4; h += "<text x='" + xx + "' y='" + (Ht - 12) + "' class='cv-t' text-anchor='middle'>" + esc((spec.xfmt ? spec.xfmt(xm * t / 4) : Math.round(xm * t / 4))) + "</text>"; }
      h += "<text x='" + (L + pw / 2) + "' y='" + (Ht - 1) + "' class='cv-l' text-anchor='middle'>" + esc(spec.xLabel || "n") + "</text><text x='10' y='" + (T + ph / 2) + "' class='cv-l' transform='rotate(-90 10 " + (T + ph / 2) + ")' text-anchor='middle'>" + esc(spec.yLabel || "work") + "</text>";
      spec.series.forEach(function (s, k) {
        var pts = [], N = 80; for (var i = 0; i <= N; i++) { var x = xm * i / N, y = Array.isArray(s.f) ? null : (FN[s.f] || FN.n)(x) * (s.k || 1); if (y != null) pts.push(X(x).toFixed(1) + "," + Y(y).toFixed(1)); }
        if (Array.isArray(s.f)) pts = s.f.map(function (p) { return X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1); });
        h += "<polyline data-s='" + k + "' class='cv-p' points='" + pts.join(" ") + "' style='stroke:" + s.color + "' clip-path='url(#cvc)'/>";
      });
      h += "<clipPath id='cvc'><rect x='" + L + "' y='" + (T - 2) + "' width='" + pw + "' height='" + (ph + 4) + "'/></clipPath>";
      h += "<g class='cv-m'><line y1='" + T + "' y2='" + (T + ph) + "' class='cv-mk'/>" + spec.series.map(function (s, k) { return "<circle data-d='" + k + "' r='5' style='fill:" + s.color + "'/>"; }).join("") + "</g></svg>";
      h += "<div class='cv-leg'>" + spec.series.map(function (s, k) { return "<span data-l='" + k + "'><i style='background:" + s.color + "'></i>" + esc(s.name) + " <b></b></span>"; }).join("") + "</div></div>" + foot(S);
      root.innerHTML = h; root._X = X; root._Y = Y;
    },
    paint: function (root, spec, S) {
      var n = S.n == null ? 0 : S.n, X = root._X, Y = root._Y, show = S.show;
      root.querySelector(".cv-m").style.transform = "translateX(" + (X(n) - X(0)) + "px)";
      root.querySelector(".cv-mk").setAttribute("x1", X(0)); root.querySelector(".cv-mk").setAttribute("x2", X(0));
      spec.series.forEach(function (s, k) {
        var on = !show || show.indexOf(s.name) >= 0, v = Array.isArray(s.f) ? null : (FN[s.f] || FN.n)(n) * (s.k || 1);
        var p = root.querySelector("[data-s='" + k + "']"), d = root.querySelector("[data-d='" + k + "']"), l = root.querySelector("[data-l='" + k + "'] b");
        p.style.opacity = on ? 1 : 0.12; d.style.opacity = (on && !Array.isArray(s.f)) ? 1 : 0;
        if (v != null) { d.setAttribute("cx", X(0)); d.setAttribute("cy", 0); d.style.transform = "translate(0," + Y(v) + "px)"; l.textContent = on ? (spec.vfmt ? spec.vfmt(v, n) : v < 10 ? Math.round(v * 10) / 10 : Math.round(v).toLocaleString("en-IN")) : ""; }
      });
      root.querySelector(".vz-n").textContent = S.note || "";
      var mt = root.querySelector(".vz-meter"); if (mt) mt.innerHTML = S.meter ? "<b>" + esc(S.meter.value) + "</b> " + esc(S.meter.label) : "";
    }
  };

  /* ---------- swimlane (who does what, when: pipelines, queues, concurrency, CI/CD) ---------- */
  var lane = {
    key: function (spec) { return JSON.stringify([spec.lanes, spec.events, spec.tmax]); },
    build: function (root, spec, S) {
      var h = head(spec, S) + "<div class='vz-body'><div class='sl'" + (spec.minw ? " style='min-width:" + spec.minw + "px'" : "") + ">";
      h += "<div class='sl-ax'><span></span><div>" + [0, 1, 2, 3, 4].map(function (i) { return "<i style='left:" + i * 25 + "%'>" + esc((spec.tfmt ? spec.tfmt(spec.tmax * i / 4) : Math.round(spec.tmax * i / 4))) + "</i>"; }).join("") + "</div></div>";
      spec.lanes.forEach(function (ln, li) {
        h += "<div class='sl-r'><span class='sl-n'>" + esc(ln) + "</span><div class='sl-t'>";
        spec.events.forEach(function (e, ei) { if (e.lane === li) h += "<div class='sl-e " + (e.cls || "req") + "' data-e='" + ei + "' style='left:" + (100 * e.t0 / spec.tmax) + "%;width:" + Math.max(1.5, 100 * (e.t1 - e.t0) / spec.tmax) + "%' title='" + esc(e.label) + "'><span>" + esc(e.label) + "</span></div>"; });
        h += "</div></div>";
      });
      h += "</div></div>" + foot(S); root.innerHTML = h;
    },
    paint: function (root, spec, S) {
      var n = S._n, last = -1;
      spec.events.forEach(function (e, ei) { if (e.at <= n) last = ei; });
      spec.events.forEach(function (e, ei) {
        var d = root.querySelector("[data-e='" + ei + "']"); if (!d) return;
        d.classList.toggle("on", e.at <= n); d.classList.toggle("now", e.at === n);
      });
      root.querySelector(".vz-n").textContent = S.note || "";
      var mt = root.querySelector(".vz-meter"); if (mt) mt.innerHTML = S.meter ? "<b>" + esc(S.meter.value) + "</b> " + esc(S.meter.label) : "";
      var body = root.querySelector(".vz-body"), nowEl = root.querySelector(".sl-e.now");
      if (body.scrollWidth > body.clientWidth + 4) {
        var x = nowEl ? nowEl.getBoundingClientRect().left - body.getBoundingClientRect().left + body.scrollLeft : 0;
        body.scrollTo({ left: nowEl ? Math.max(0, x - body.clientWidth / 2) : 0, behavior: RMq ? "auto" : "smooth" });
      }
    }
  };

  /* ---------- rows flowing through stages (pipelines, query plans, ETL, joins) ---------- */
  var stages = {
    key: function (spec) { return JSON.stringify([spec.stages, spec.rows]); },
    build: function (root, spec, S) {
      var ns = spec.stages.length, h = head(spec, S) + "<div class='vz-body'><div class='sg' style='--ns:" + (ns + 1) + "'>";
      h += "<div class='sg-c'><b>Waiting</b><span class='sg-s'>" + esc(spec.waitNote || "source") + "</span></div>";
      spec.stages.forEach(function (st, i) { h += "<div class='sg-c' data-c='" + i + "'><b>" + esc(st.name || st) + "</b><span class='sg-s'>" + esc(st.sub || "") + "</span><em class='sg-k'></em></div>"; });
      h += "<div class='sg-rows'>" + spec.rows.map(function (r) { return "<div class='sg-r' data-r='" + esc(r.id) + "' title='" + esc(r.sub || "") + "'><b>" + esc(r.label) + "</b></div>"; }).join("") + "</div></div></div>" + foot(S);
      root.innerHTML = h;
    },
    paint: function (root, spec, S) {
      var pos = S.pos || {}, ns = spec.stages.length, cnt = {}, colW = 100 / (ns + 1), cls = S.cls || {}, drop = S.drop || [];
      var tot = {}, ix = {}, mx = 0;
      spec.rows.forEach(function (r) { var c0 = (pos[r.id] == null ? -1 : pos[r.id]) + 1; tot[c0] = (tot[c0] || 0) + 1; });
      spec.rows.forEach(function (r) {
        var p = pos[r.id] == null ? -1 : pos[r.id], col = p + 1; cnt[col] = (cnt[col] || 0);
        var two = tot[col] > 12, k = ix[col] || 0, e = root.querySelector("[data-r='" + r.id + "']"), dropped = drop.indexOf(r.id) >= 0;
        var row = two ? Math.floor(k / 2) : k, sub = two ? k % 2 : 0; mx = Math.max(mx, row + 1);
        e.style.left = "calc(" + (col * colW) + "% + " + (8 + sub * 50) + "%/" + (ns + 1) + ")"; e.style.left = "calc(" + (col * colW + (two ? sub * colW / 2 : 0)) + "% + 8px)";
        e.style.width = two ? "calc(" + (colW / 2) + "% - 12px)" : "";
        e.style.transform = "translateY(" + (row * 22) + "px)";
        e.style.opacity = (S.hide || []).indexOf(r.id) >= 0 ? 0 : ""; e.className = "sg-r" + (cls[r.id] ? " " + cls[r.id] : "") + (dropped ? " drop" : "") + (p >= ns ? " done" : "");
        if (S.label && S.label[r.id] != null) e.querySelector("b").textContent = S.label[r.id]; else e.querySelector("b").textContent = r.label;
        ix[col] = k + 1; cnt[col]++;
      });
      root.querySelector(".sg").style.setProperty("--sgh", (mx * 22 + 90) + "px");
      root.querySelectorAll("[data-c]").forEach(function (c) { var i = +c.dataset.c; c.querySelector(".sg-k").textContent = (cnt[i + 1] || 0) + " row" + ((cnt[i + 1] || 0) === 1 ? "" : "s"); c.classList.toggle("act", S.at != null && S.at === i); });
      root.querySelector(".vz-n").textContent = S.note || "";
      var mt = root.querySelector(".vz-meter"); if (mt) mt.innerHTML = S.meter ? "<b>" + esc(S.meter.value) + "</b> " + esc(S.meter.label) : "";
    }
  };
  var KINDS = { cells: cells, curve: curve, lane: lane, stages: stages };

  function ensure(st) {
    var specs = [].concat(st.mod.viz || []); if (!specs.length) return false;
    if (!box) {
      box = document.createElement("div"); box.id = "vizbox"; box.className = "vz"; $("stage").appendChild(box);
      var seg = $("vArch").parentNode, b = document.createElement("button"); b.id = "vViz"; b.textContent = "Visual"; b.setAttribute("aria-pressed", "true"); seg.insertBefore(b, seg.firstChild);
      function sync() { setTimeout(function () { box.hidden = st.view !== "viz"; var mn = $("main"); if (mn) mn.classList.toggle("vzmode", !box.hidden); b.setAttribute("aria-pressed", st.view === "viz"); }, 0); }
      b.addEventListener("click", function () { st.view = "viz"; $("vArch").setAttribute("aria-pressed", false); $("vSeq").setAttribute("aria-pressed", false); if (st.go) { /* keep step */ } sync(); window.VIZ.paint(st); });
      $("vArch").addEventListener("click", sync); $("vSeq").addEventListener("click", sync);
    }
    return specs;
  }
  window.VIZ = {
    init: function () {
      var st = window.ST; if (!st || !st.mod.viz) return;
      st.view = "viz"; $("vArch").setAttribute("aria-pressed", false); $("vSeq").setAttribute("aria-pressed", false);
      ensure(st);
    },
    paint: function (st) {
      var specs = ensure(st); if (!specs) return;
      box.hidden = st.view !== "viz"; var mn = $("main"); if (mn) mn.classList.toggle("vzmode", !box.hidden); if (box.hidden) return;
      var cur = st.steps[st.i], n = cur ? cur.n : 0, fv = st.mod.vizFail && st.mod.vizFail[st.fail];
      var key = st.fail + "|" + specs.map(function (sp, k) { var S = stateAt((fv && fv[k]) || sp.frames, n); return KINDS[sp.kind].key(sp, S); }).join("#");
      if (key !== built || panels.length !== specs.length) {
        built = key; box.innerHTML = ""; panels = specs.map(function (sp) { var d = document.createElement("div"); d.className = "vz-p vz-" + sp.kind; box.appendChild(d); return d; });
        specs.forEach(function (sp, k) { KINDS[sp.kind].build(panels[k], sp, stateAt((fv && fv[k]) || sp.frames, n)); });
      }
      specs.forEach(function (sp, k) {
        var S = stateAt((fv && fv[k]) || sp.frames, n); S._n = n;
        panels[k].style.display = S.gone ? "none" : "";
        KINDS[sp.kind].paint(panels[k], sp, S);
      });
    }
  };
  window.addEventListener("DOMContentLoaded", function () { window.VIZ.init(); });
})();
