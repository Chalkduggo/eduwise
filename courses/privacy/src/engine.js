/* ===== ENGINE: state, scene, player, flow table, overview, catalog ===== */
(function () {
  var C = window.COURSE, $ = function (id) { return document.getElementById(id); };
  var NS = "http://www.w3.org/2000/svg";
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var TYPES = C.types;
  var LAST = (function () { try { return JSON.parse(localStorage.getItem(C.storeKey + "last")); } catch (e) { return null; } })();
  var st = window.ST = { mod: C.modules[LAST] || C.modules[C.current], fail: "none", i: -1, playing: false, speed: 1, view: "arch", depth: "simple",
    layer: "all", load: 50, predicted: {}, dec: null, started: false, steps: [], anim: null, catTab: "all" };
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(C.storeKey + k)); localStorage.setItem(C.storeKey + k, JSON.stringify(v)); } catch (e) { return null; } }
  st.done = store("done") || {};
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function node(id) { return st.mod.nodes.filter(function (n) { return n.id === id; })[0]; }
  function dead(id) { var f = failure(); return f.killNode === id || (f.killNodes || []).indexOf(id) >= 0; }
  function failure() { return st.mod.failures.filter(function (f) { return f.id === st.fail; })[0]; }
  var fmtMs = C.fmtDur, fmtAt = C.fmtAt;

  /* build effective steps for the chosen failure, then compute time stamps */
  function buildSteps() {
    var f = failure(), out = [];
    st.mod.steps.forEach(function (s) {
      var p = f.patch && f.patch.hasOwnProperty(s.n) ? f.patch[s.n] : undefined;
      if (p === null) return;
      function patched(q, keepPredict) {
        var o = Object.assign({}, s, { deep: null, say: null }, keepPredict ? {} : { predict: null }, q, q.type === "fail" ? { predict: null } : {});
        if (!q.decode) o.decode = { parts: [{ name: "In this variant", share: 100, fields: [
          { k: "What happens", v: o.info, note: o.caption }, { k: "Why it matters", v: f.label, note: o.why }] }], raw: o.info + "\n\n" + o.caption };
        if (!q.tip) o.tip = q.caption || s.tip;
        return o;
      }
      if (Array.isArray(p)) p.forEach(function (q) { out.push(patched(q, false)); });
      else if (p) out.push(patched(p, false));
      else out.push(s);
    });
    var t = 0;
    out.forEach(function (s) { if (s.at != null) t = Math.max(t, s.at); s.t = t; t += s.ms || 0; s.end = t; });
    st.steps = out;
  }

  function startKey(id) { return id === "m1" || id === C.first ? "started" : "started-" + id; }
  function setMod(id) {
    if (!C.modules[id] || id === st.mod.id) return;
    stopAnim(); setPlaying(false); st.busy = false; st.mod = C.modules[id]; st.fail = "none"; st.i = -1; st.predicted = {}; SEQ_ORDER = st.mod.seqOrder; store("last", id); st.catTab = groupOf(id);
    window.TEACH.closeDecode(); wireMod(); drawScene(); catalog(); update(); window.TEACH.refresh();
    if (!store(startKey(id))) window.TEACH.opening();
  }
  function wireMod() {
    buildSteps();
    $("fail").innerHTML = st.mod.failures.map(function (f) { return "<option value='" + f.id + "'>" + f.label + "</option>"; }).join("");
    st.load = st.mod.load.start; $("load").value = st.load;
    $("scTitle") && ($("scTitle").textContent = st.mod.label + " · " + st.mod.title);
  }
  function groupOf(id) { var r = C.roadmap.filter(function (x) { return x.id === id; })[0]; return r ? r.group : "all"; }
  st.setMod = setMod; st.startKey = startKey;

  /* ---------- scene ---------- */
  var svg = $("svg"), gLinks, gAct, gNodes, gTok, gSeq, gInfo;
  var SEQ_ORDER = st.mod.seqOrder;
  function seqX(id) { var k = SEQ_ORDER.indexOf(id); return 56 + k * (768 / (SEQ_ORDER.length - 1)); }
  function seqY(idx) { return 62 + idx * Math.min(24, 400 / Math.max(1, st.steps.length)); }
  function pt(id, idx) { if (st.view === "seq") return { x: seqX(id), y: seqY(idx) }; var n = node(id); return { x: n.x, y: n.y }; }

  function drawScene() {
    svg.innerHTML = "";
    gLinks = el("g", {}, svg); gAct = el("g", {}, svg); gSeq = el("g", {}, svg); gNodes = el("g", {}, svg); gTok = el("g", {}, svg); gInfo = el("g", {}, svg);
    var f = failure(), lay = st.mod.layers[st.layer];
    if (st.view === "arch") {
      (st.mod.zones || []).forEach(function (z) {
        var zd = f.killZone === z.id, g = el("g", { "class": "zone " + z.cls + (zd ? " zdead" : "") }, gLinks);
        el("rect", { x: z.x, y: z.y, width: z.w, height: z.h }, g);
        var t = el("text", { x: z.x + 8, y: z.y + 13 }, g); t.textContent = z.label + (zd ? " · DOWN" : "");
      });
      st.mod.links.forEach(function (l) { var a = node(l.from), b = node(l.to); el("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, "class": "lnk" }, gLinks); });
      st.mod.nodes.forEach(function (n) {
        var g = el("g", { "class": "node" + (lay && lay.indexOf(n.id) < 0 ? " dim" : "") + (dead(n.id) ? " dead" : ""), transform: "translate(" + n.x + "," + n.y + ")" }, gNodes);
        el("use", { href: "#sym-" + n.kind, x: -50, y: -50, width: 100, height: 100 }, g);
        if (dead(n.id)) el("path", { d: "M-14,-14 L14,14 M14,-14 L-14,14", "class": "x" }, g);
        var t = el("text", { y: 56, "text-anchor": "middle" }, g); t.textContent = n.label;
        var s = el("text", { y: 71, "text-anchor": "middle", "class": "s" }, g); s.textContent = n.sub;
        var u = el("g", { "class": "util", id: "u-" + n.id, transform: "translate(-34,78)" }, g);
        el("rect", { "class": "b", width: 68, height: 4 }, u); el("rect", { "class": "f", width: 0, height: 4 }, u);
        var ut = el("text", { x: 72, y: 5 }, u); ut.textContent = "";
      });
    } else {
      SEQ_ORDER.forEach(function (id) {
        var n = node(id), x = seqX(id), dim = lay && lay.indexOf(id) < 0;
        var g = el("g", { "class": "node" + (dim ? " dim" : "") + (dead(id) ? " dead" : "") }, gNodes);
        el("line", { x1: x, y1: 40, x2: x, y2: 535, stroke: "var(--ink)", "stroke-dasharray": "3 4", opacity: 0.5 }, g);
        var bw = Math.min(124, 768 / (SEQ_ORDER.length - 1) - 8); el("rect", { x: x - bw / 2, y: 8, width: bw, height: 28, fill: "var(--panel)", stroke: dead(id) ? "var(--red)" : "var(--ink)" }, g);
        var t = el("text", { x: x, y: 26, "text-anchor": "middle", style: "font-size:11px" }, g); t.textContent = n.short || n.label;
      });
    }
    paint();
  }

  function paint() {
    gAct.innerHTML = ""; gSeq.innerHTML = "";
    var cur = st.steps[st.i];
    if (st.view === "seq") {
      st.steps.forEach(function (s, k) {
        var a = seqX(s.from), b = seqX(s.to), y = seqY(k), col = "var(--c-" + s.type + ")", fut = k > st.i;
        var g = el("g", { opacity: fut ? 0.28 : 1, style: "cursor:pointer" }, gSeq);
        g.addEventListener("click", function () { go(k, true); });
        el("line", { x1: a, y1: y, x2: b, y2: y, stroke: col, "stroke-width": k === st.i ? 3 : 1.5, "stroke-dasharray": s.type === "resp" || s.type === "hit" ? "5 3" : "" }, g);
        var d = b > a ? -1 : 1; el("path", { d: "M" + b + "," + y + " l" + (7 * d) + ",-4 l0,8 z", fill: col }, g);
        var tx = el("text", { x: (a + b) / 2, y: y - 4, "text-anchor": "middle", style: "font:10px var(--mono);fill:var(--text)" }, g);
        var mx = Math.round(768 / (SEQ_ORDER.length - 1) / 5.6 * Math.max(1, Math.abs(SEQ_ORDER.indexOf(s.to) - SEQ_ORDER.indexOf(s.from)))); tx.textContent = s.n + ". " + (s.info.length > mx ? s.info.slice(0, mx - 1) + "…" : s.info);
      });
    } else if (cur) {
      var a = node(cur.from), b = node(cur.to);
      el("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, "class": "lnk act", stroke: "var(--c-" + cur.type + ")", style: "stroke:var(--c-" + cur.type + ")" }, gAct);
    }
    paintLoad();
  }

  /* ---------- load model ---------- */
  function rps() { var L = st.mod.load; return Math.round(L.min * Math.pow(L.max / L.min, st.load / 100)); }
  function paintLoad() {
    var f = failure(), r = rps(), res = st.mod.loadModel(r, f), use = res.use, worst = null;
    Object.keys(use).forEach(function (id) {
      var u = use[id], g = document.getElementById("u-" + id);
      if (u != null && (!worst || u > use[worst])) worst = id;
      if (!g) return;
      var fr = g.querySelector(".f"), tx = g.querySelector("text");
      if (u == null) { fr.setAttribute("width", 0); tx.textContent = "down"; tx.style.fill = "var(--red)"; return; }
      var col = u < 0.6 ? "var(--c-hit)" : u < 0.85 ? "var(--c-write)" : "var(--c-fail)";
      fr.setAttribute("width", Math.min(68, 68 * u)); fr.setAttribute("fill", col);
      tx.textContent = Math.round(u * 100) + "%"; tx.style.fill = u >= 0.85 ? "var(--red)" : "var(--muted)";
    });
    $("loadTxt").textContent = r.toLocaleString("en-IN") + " " + st.mod.load.unit;
    gInfo.innerHTML = "";
    if (st.view === "seq") return;
    var ia = st.mod.infoAt || [14, 22], w = el("g", { transform: "translate(" + ia[0] + "," + ia[1] + ")" }, gInfo);
    var l1 = el("text", { style: "font:11px var(--mono);fill:var(--muted);letter-spacing:.08em" }, w);
    l1.textContent = res.line1 + (worst ? " · BUSIEST " + node(worst).label.toUpperCase() + " " + Math.round(use[worst] * 100) + "%" : "");
    var l2 = el("text", { y: 16, style: "font:11px var(--mono);fill:" + (res.ok ? "var(--text)" : "var(--red)") }, w);
    l2.textContent = res.line2;
  }

  /* ---------- token animation ---------- */
  function animate(k, done) {
    var s = st.steps[k]; gTok.innerHTML = "";
    if (!s) return done();
    if (st.view === "viz") { var w0 = performance.now(), wd = 460 / st.speed; (function w(now) { if (now - w0 < wd) st.anim = requestAnimationFrame(w); else { st.anim = null; done(); } })(w0); return; }
    var A = pt(s.from, k), B = pt(s.to, k), col = "var(--c-" + s.type + ")";
    var tok = el("g", { "class": "tok", style: "color:" + col }, gTok);
    if (s.type === "write" || s.type === "fail") el("rect", { x: -6, y: -6, width: 12, height: 12, fill: col, transform: s.type === "fail" ? "rotate(45)" : "" }, tok);
    else el("circle", { r: 7, fill: col }, tok);
    if (st.view === "arch") el("line", { x1: A.x, y1: A.y, x2: B.x, y2: B.y, "class": "lnk act", style: "stroke:" + col }, gAct);
    var dur = Math.max(600, Math.min(1500, 600 + (s.ms || 0) * 60)) / st.speed;
    if (RM) { tok.setAttribute("transform", "translate(" + B.x + "," + B.y + ")"); setTimeout(done, 200); return; }
    var t0 = performance.now();
    function fr(now) {
      var p = Math.min(1, (now - t0) / dur), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      tok.setAttribute("transform", "translate(" + (A.x + (B.x - A.x) * e) + "," + (A.y + (B.y - A.y) * e) + ")");
      if (p < 1) st.anim = requestAnimationFrame(fr); else { st.anim = null; done(); }
    }
    st.anim = requestAnimationFrame(fr);
  }
  function stopAnim() { if (st.anim) cancelAnimationFrame(st.anim); st.anim = null; st.busy = false; if (gTok) gTok.innerHTML = ""; }

  /* ---------- player ---------- */
  function setPlaying(p) { st.playing = p; $("bPlay").textContent = p ? "❚❚ PAUSE" : "▶ PLAY"; }
  function stepFwd(auto) {
    var k = st.i + 1;
    if (k >= st.steps.length) { setPlaying(false); return; }
    var s = st.steps[k];
    if (s.predict && !st.predicted[s.n + st.fail]) { window.TEACH.predict(s, function () { st.predicted[s.n + st.fail] = 1; stepFwd(auto); }); return; }
    st.busy = true;
    animate(k, function () {
      st.busy = false; st.i = k; update();
      if (st.playing) setTimeout(function () { if (st.playing && !st.busy) stepFwd(true); }, 320 / st.speed);
    });
  }
  function go(k, openDec) {
    stopAnim(); setPlaying(false); st.busy = false; st.i = k; update();
    if (openDec && k >= 0) window.TEACH.decode(k);
  }
  st.go = go; st.stepFwd = stepFwd;

  /* ---------- caption ---------- */
  function caption() {
    var s = st.steps[st.i], f = failure();
    $("capStep").textContent = s ? "Step " + s.n + " of " + st.steps[st.steps.length - 1].n + " · " + fmtAt(s.end) : (f.note ? "What breaks: " + f.label : "Ready · press Play");
    var txt = s ? (st.depth === "simple" ? s.caption : st.depth === "detailed" ? s.deep || s.caption : s.say || s.caption) : (f.note || st.mod.scenario);
    $("capTxt").innerHTML = (st.depth === "detailed" && s && s.deep ? "" : "") + esc(txt);
    $("capWhy").innerHTML = "<b>Why:</b> " + esc(s ? s.why : st.mod.whyDefault);
    var showFix = f.fix && s && (s.type === "fail" || st.i === st.steps.length - 1);
    $("capFix").hidden = !showFix; if (showFix) $("capFix").innerHTML = "<b>" + esc(f.label) + ".</b> " + esc(f.fix);
    else if (s && st.i === st.steps.length - 1 && st.mod.whatChanged) { $("capFix").hidden = false; $("capFix").innerHTML = "<b>End of flow.</b> " + esc(st.mod.whatChanged); }
  }

  /* ---------- flow table ---------- */
  function flowTable() {
    var lay = st.mod.layers[st.layer], tb = $("ftBody"); tb.innerHTML = "";
    st.steps.forEach(function (s, k) {
      var tr = document.createElement("tr");
      var dim = lay && lay.indexOf(s.from) < 0 && lay.indexOf(s.to) < 0;
      tr.className = (k === st.i ? "cur" : "") + (k > st.i || dim ? " fut" : "");
      tr.tabIndex = 0; tr.dataset.k = k;
      tr.innerHTML = "<td>" + s.n + "</td><td>" + fmtAt(s.t) + "</td><td>" + esc(node(s.from).label) + "</td><td>" + esc(node(s.to).label) +
        "</td><td><span class='ty'><i class='" + s.type + "' style='background:var(--c-" + s.type + ")'></i>" + TYPES[s.type] + "</span></td><td class='info'>" + esc(s.info) + "</td><td>" + fmtMs(s.ms) + "</td>";
      tr.addEventListener("click", function () { go(k, true); });
      tr.addEventListener("keydown", function (e) { if (e.key === "Enter") go(k, true); });
      tr.addEventListener("mouseenter", function (e) { tipShow(s.tip, e); });
      tr.addEventListener("mousemove", tipMove); tr.addEventListener("mouseleave", tipHide);
      tb.appendChild(tr);
    });
    var last = st.steps[st.steps.length - 1];
    $("flowMeta").textContent = "· " + st.steps.length + " steps · " + (failure().note ? failure().label : "healthy") + " · ends " + fmtAt(last.end);
    var cur = tb.querySelector("tr.cur"); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: "nearest" });
  }
  var tip = $("tip");
  function tipShow(t, e) { if (!t || !matchMedia("(hover:hover)").matches) return; tip.textContent = t; tip.hidden = false; tipMove(e); }
  function tipMove(e) { tip.style.left = Math.min(innerWidth - 310, e.clientX + 14) + "px"; tip.style.top = (e.clientY - 34) + "px"; }
  function tipHide() { tip.hidden = true; }

  /* ---------- overview ---------- */
  function overview() {
    var m = st.mod, F = m.facts, h = "<div><div class='up muted'>" + esc(m.label) + " · " + esc(m.subtitle) + "</div><h2>" + esc(m.title) + "</h2></div>";
    h += "<div class='seg' role='group' aria-label='Depth'>" + depthBtns() + "</div>";
    h += "<p style='margin:0'>" + esc(m.overview[st.depth]) + "</p>";
    if (st.depth === "simple") h += "<div class='anal'><div class='up'>Analogy</div>" + esc(m.analogy.text) + "<div class='muted' style='margin-top:6px'><b>Where it breaks:</b> " + esc(m.analogy.breaksWhen) + "</div></div>";
    if (st.depth === "interview") h += "<div class='anal'><div class='up'>Trade-offs to name</div><ul style='margin:4px 0 0;padding-left:18px'>" + m.tradeoffs.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div>";
    h += "<div><div class='up muted'>Real-world scenario</div>" + esc(m.scenario) + "</div>";
    h += "<table class='ft'>" + C.factLabels.map(function (l) { return [l[1], F[l[0]]]; })
      .map(function (r) { return "<tr><th>" + r[0] + "</th><td>" + esc(r[1]) + "</td></tr>"; }).join("") + "</table>";
    h += "<button id='ovGoal'>Goal and pre-check</button>";
    $("ovBody").innerHTML = h;
    $("ovGoal").onclick = function () { window.TEACH.opening(); };
    bindDepth($("ovBody"));
  }
  function depthBtns() { return ["simple", "detailed", "interview"].map(function (d) { return "<button data-d='" + d + "' aria-pressed='" + (st.depth === d) + "'>" + d + "</button>"; }).join(""); }
  function bindDepth(root) { root.querySelectorAll("[data-d]").forEach(function (b) { b.onclick = function () { st.depth = b.dataset.d; update(); }; }); }

  /* ---------- catalog ---------- */
  function catalog() {
    var groups = C.groups;
    $("catTabs").innerHTML = groups.map(function (g) {
      var c = C.roadmap.filter(function (r) { return g[0] === "all" || r.group === g[0]; }).length;
      return "<button data-g='" + g[0] + "' aria-pressed='" + (st.catTab === g[0]) + "'>" + g[1] + " " + c + "</button>";
    }).join("");
    $("catTabs").querySelectorAll("button").forEach(function (b) { b.onclick = function () { st.catTab = b.dataset.g; catalog(); }; });
    var built = Object.keys(C.modules).length;
    $("catCount").textContent = built + " built · " + (C.roadmap.length - built) + " upcoming";
    var h = "";
    C.roadmap.filter(function (r) { return st.catTab === "all" || r.group === st.catTab; }).forEach(function (r) {
      var cur = r.id === st.mod.id, done = st.done[r.id], built = !!C.modules[r.id];
      h += "<div class='mod" + (cur ? " cur" : "") + "'><button class='modh' data-m='" + r.id + "'><span class='no'>" + String(r.n).padStart(2, "0") + "</span><span class='t'><b>" + esc(r.title) +
        "</b><span>" + esc(r.gist) + "</span>" + (built ? "" : "<br><span class='badge'>Upcoming</span>") + "</span>" + "<span class='tick" + (done ? " done" : "") + "' aria-label='" + (done ? "finished" : "not finished") + "'>" + (done ? "✓" : "") + "</span></button>";
      if (cur) h += "<ul class='stepl'>" + st.steps.map(function (s, k) { return "<li><button data-k='" + k + "' class='" + (k === st.i ? "on" : "") + "'><em>" + s.n + "</em><span>" + esc(s.info) + "</span></button></li>"; }).join("") + "</ul>";
      h += "</div>";
    });
    $("catList").innerHTML = h;
    $("catList").querySelectorAll("[data-k]").forEach(function (b) { b.onclick = function () { go(+b.dataset.k, false); showPane("pScene"); }; });
    $("catList").querySelectorAll("[data-m]").forEach(function (b) { b.onclick = function () { if (!C.modules[b.dataset.m]) window.TEACH.upcoming(b.dataset.m); else if (b.dataset.m !== st.mod.id) setMod(b.dataset.m); }; });
    var n = Object.keys(st.done).filter(function (k) { return st.done[k]; }).length;
    $("progTxt").textContent = n + " of " + C.roadmap.length + " done";
    $("hProg").textContent = "Progress " + n + "/" + C.roadmap.length;
    $("progBar").style.width = (100 * n / C.roadmap.length) + "%";
  }

  /* ---------- update all ---------- */
  function update() {
    paint(); caption(); flowTable(); overview(); if (window.VIZ) window.VIZ.paint(st);
    var cl = $("catList").querySelectorAll("[data-k]"); cl.forEach(function (b) { b.classList.toggle("on", +b.dataset.k === st.i); });
    $("depth").innerHTML = depthBtns(); bindDepth($("depth"));
    $("bBack").disabled = st.i < 0;
    if (st.dec != null) window.TEACH.decode(st.i < 0 ? 0 : st.i);
  }
  st.update = update; st.catalog = catalog; st.fmtMs = fmtMs; st.fmtAt = fmtAt; st.fmtAt = fmtAt; st.node = node; st.esc = esc; st.store = store; st.TYPES = TYPES;

  /* ---------- panes ---------- */
  function showPane(id) {
    ["pCat", "pScene", "pOver", "pFlow"].forEach(function (p) { $(p).classList.toggle("show", p === id); });
    $("tabbar").querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.p === id); });
  }
  st.showPane = showPane;

  /* ---------- wire up ---------- */
  function init() {
    st.catTab = groupOf(st.mod.id);
    buildSteps();
    $("layers").innerHTML = C.layers
      .map(function (l) { return "<button data-l='" + l[0] + "' aria-pressed='" + (st.layer === l[0]) + "'>" + l[1] + "</button>"; }).join("");
    $("layers").querySelectorAll("button").forEach(function (b) {
      b.onclick = function () {
        st.layer = b.dataset.l; $("layers").querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        drawScene(); update();
      };
    });
    $("fail").innerHTML = st.mod.failures.map(function (f) { return "<option value='" + f.id + "'>" + f.label + "</option>"; }).join("");
    $("fail").onchange = function () { st.fail = this.value; stopAnim(); setPlaying(false); buildSteps(); st.i = -1; drawScene(); catalog(); update(); };
    st.load = st.mod.load.start; st.load = st.mod.load.start; $("load").value = st.load; $("load").oninput = function () { st.load = +this.value; paintLoad(); };
    $("speed").innerHTML = [0.5, 1, 2].map(function (v) { return "<button data-s='" + v + "' aria-pressed='" + (st.speed === v) + "'>" + v + "x</button>"; }).join("");
    $("speed").querySelectorAll("button").forEach(function (b) { b.onclick = function () { st.speed = +b.dataset.s; $("speed").querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); }; });
    $("bPlay").onclick = function () { if (st.playing) { setPlaying(false); return; } if (st.i >= st.steps.length - 1) st.i = -1; setPlaying(true); if (!st.busy) stepFwd(true); };
    $("bStep").onclick = function () { setPlaying(false); if (!st.busy) stepFwd(false); };
    $("bBack").onclick = function () { if (st.i >= 0) go(st.i - 1, false); };
    $("bReset").onclick = function () { go(-1, false); window.TEACH.closeDecode(); };
    $("vArch").onclick = function () { st.view = "arch"; this.setAttribute("aria-pressed", true); $("vSeq").setAttribute("aria-pressed", false); stopAnim(); drawScene(); };
    $("vSeq").onclick = function () { st.view = "seq"; this.setAttribute("aria-pressed", true); $("vArch").setAttribute("aria-pressed", false); stopAnim(); drawScene(); };
    var main = $("main");
    [["tL", "noL"], ["tR", "noR"], ["tB", "noB"]].forEach(function (p) { $(p[0]).onclick = function () { var on = main.classList.toggle(p[1]); this.setAttribute("aria-pressed", !on); }; });
    $("theme").onclick = function () {
      var r = document.documentElement, cur = r.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      r.setAttribute("data-theme", cur === "dark" ? "light" : "dark");
    };
    $("tabbar").querySelectorAll("button").forEach(function (b) { b.onclick = function () { showPane(b.dataset.p); }; });
    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); $("q").focus(); }
      if (e.key === "Escape") { window.TEACH.closeAll(); }
    });
    var mq = matchMedia("(max-width:820px)"), ctr = document.querySelector(".ctrls"), flowT = $("pFlow").querySelector(".ptitle");
    function place() { if (mq.matches) document.querySelector(".cap").appendChild(ctr); else flowT.appendChild(ctr); }
    place(); if (mq.addEventListener) mq.addEventListener("change", place);
    drawScene(); catalog(); update();
    window.TEACH.init();
  }
  window.addEventListener("DOMContentLoaded", init);
})();
