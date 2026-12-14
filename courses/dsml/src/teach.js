/* ===== TEACH: opening card, predict, decode drawer, teach panel, search ===== */
(function () {
  var $ = function (id) { return document.getElementById(id); }, C = window.COURSE;
  var st, esc, PARTC = ["var(--primary)", "var(--c-resp)", "var(--c-write)", "var(--c-hit)"];
  var T = window.TEACH = {};
  var tab = "goal";

  function quiz(q, idx, host, onDone) {
    var h = "<div class='qz'><div><b>" + (idx != null ? (idx + 1) + ". " : "") + esc(q.question || q.q) + "</b></div>" +
      q.options.map(function (o, i) { return "<button class='opt' data-i='" + i + "'>" + String.fromCharCode(65 + i) + ". " + esc(o) + "</button>"; }).join("") + "<div class='fbh'></div></div>";
    var w = document.createElement("div"); w.innerHTML = h; host.appendChild(w);
    w.querySelectorAll(".opt").forEach(function (b) {
      b.onclick = function () {
        var i = +b.dataset.i, ok = i === q.answer;
        w.querySelectorAll(".opt").forEach(function (x) { x.classList.remove("ok", "bad"); });
        b.classList.add(ok ? "ok" : "bad"); w.querySelectorAll(".opt")[q.answer].classList.add("ok");
        w.querySelector(".fbh").innerHTML = "<div class='fb'><b>" + (ok ? "Right." : "Not quite.") + "</b> " + esc(q.explain) + "</div>";
        if (onDone) onDone(ok);
      };
    });
  }

  /* ---------- opening card ---------- */
  T.opening = function () {
    var m = st.mod, ov = $("ov"); ov.hidden = false; st.showPane("pScene");
    ov.innerHTML = "<div class='card' role='dialog' aria-label='Module goal'><div class='up muted'>" + esc(m.label) + " · " + esc(m.duration) + "</div><h2>" + esc(m.title) + ": " + esc(m.subtitle) + "</h2>" +
      "<p class='muted' style='margin:4px 0 0'>" + esc(m.scenario) + "</p>" + (m.fits ? "<p style='margin:8px 0 0'><b>Where it fits:</b> " + esc(m.fits) + "</p>" : "") + (C.tracker ? "<h3>Your progress tracker</h3><table class='ft'>" + C.tracker.rows.map(function (r) { return "<tr><th>" + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td></tr>"; }).join("") + "<tr><th>Weak topics</th><td>" + esc(C.tracker.weak.join(" · ")) + "</td></tr></table>" : "") + "<h3>By the end you can</h3><ol>" + m.goal.map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("") + "</ol>" +
      (m.recall ? "<h3>Spaced recall · from earlier modules</h3><p class='muted' style='margin:0 0 6px'>Answer from memory first. A miss gets a two-line re-teach in the feedback.</p><div id='rcq'></div>" : "") +
      "<h3>Pre-check · 3 questions, no score kept</h3><div id='pcq'></div><div style='display:flex;gap:8px;margin-top:14px'><button class='play on' id='ovStart'>START THE SCENE ▶</button><button id='ovSkip'>Skip</button></div></div>";
    if (m.recall) m.recall.forEach(function (q, i) { quiz(q, i, $("rcq")); });
    m.preCheck.forEach(function (q, i) { quiz(q, i, $("pcq")); });
    $("ovStart").onclick = function () { ov.hidden = true; st.store(st.startKey(m.id), 1); $("bPlay").click(); };
    $("ovSkip").onclick = function () { ov.hidden = true; st.store(st.startKey(m.id), 1); };
    $("ovStart").focus({ preventScroll: true }); ov.scrollTop = 0;
  };

  /* ---------- predict before reveal ---------- */
  T.predict = function (s, cont) {
    var ov = $("ov"); ov.hidden = false; st.showPane("pScene");
    ov.innerHTML = "<div class='card' role='dialog' aria-label='Predict'><div class='up' style='color:var(--c-write)'>Predict before reveal · step " + s.n + "</div><h2>What happens next?</h2><div id='pq'></div>" +
      "<div style='margin-top:12px;display:flex;gap:8px'><button id='pGo' class='on' disabled>CONTINUE ▶</button><button id='pSkip'>Show me</button></div></div>";
    quiz(s.predict, null, $("pq"), function () { $("pGo").disabled = false; $("pGo").focus(); });
    $("pGo").onclick = function () { ov.hidden = true; cont(); };
    $("pSkip").onclick = function () { ov.hidden = true; cont(); };
  };

  T.upcoming = function (id) {
    var r = C.roadmap.filter(function (x) { return x.id === id; })[0], ov = $("ov"); ov.hidden = false; st.showPane("pScene");
    ov.innerHTML = "<div class='card'><div class='up muted'>Upcoming · " + r.n + "</div><h2>" + esc(r.title) + "</h2><p>" + esc(r.gist) + ".</p><p class='muted'>" + esc(C.upcomingNote) + "</p><button id='uClose'>Close</button></div>";
    $("uClose").onclick = function () { ov.hidden = true; };
  };

  /* ---------- decode drawer ---------- */
  T.decode = function (k) {
    var s = st.steps[k]; if (!s) return; st.dec = k; st.showPane("pScene");
    var d = s.decode || { parts: [{ name: "Step", share: 100, fields: [{ k: "Info", v: s.info, note: s.caption }] }], raw: s.info };
    var bar = d.parts.map(function (p, i) { return "<div style='flex:" + p.share + ";background:" + PARTC[i % 4] + "'>" + esc(p.name) + "</div>"; }).join("");
    var fields = d.parts.map(function (p, i) {
      return "<div class='ph'><i style='background:" + PARTC[i % 4] + "'></i>" + esc(p.name) + "</div>" + p.fields.map(function (f) {
        return "<div class='fld'><div class='k'>" + esc(f.k) + (f.example ? "<span class='eg' title='Illustrative value'>E.G.</span>" : "") + "</div><div class='v'>" + esc(f.v) + "</div><div class='n'>" + esc(f.note) + "</div></div>";
      }).join("");
    }).join("");
    var dec = $("dec"); dec.hidden = false;
    dec.innerHTML = "<div class='ptitle'>Decode · step " + s.n + " · <span class='ty'><i class='" + s.type + "' style='background:var(--c-" + s.type + ")'></i>" + st.TYPES[s.type] + "</span><span class='sp'></span>" +
      "<button id='dPrev' aria-label='Previous step'>◀</button><button id='dNext' aria-label='Next step'>▶</button><button id='dX' aria-label='Close decode'>✕</button></div>" +
      "<div style='padding:8px 12px 0'><b>" + esc(st.node(s.from).label) + " → " + esc(st.node(s.to).label) + "</b> · " + esc(s.info) + " · " + st.fmtMs(s.ms || 0) +
      "<div class='muted'>" + esc(s.caption) + " <b>Why:</b> " + esc(s.why) + "</div></div>" +
      "<div class='dbar' aria-hidden='true'>" + bar + "</div><div class='dbody'><div>" + fields + "</div><div><div class='ph'>Raw</div><pre>" + esc(d.raw) + "</pre></div></div>" +
      "<div class='dleg'><span class='eg'>E.G.</span> marks an illustrative value, not a measured fact. Colour bands match the sections listed. ◀ ▶ move between steps, Esc closes.</div>";
    $("dPrev").disabled = k <= 0; $("dNext").disabled = k >= st.steps.length - 1;
    $("dPrev").onclick = function () { st.go(k - 1, true); };
    $("dNext").onclick = function () { st.go(k + 1, true); };
    $("dX").onclick = T.closeDecode;
  };
  T.closeDecode = function () { st.dec = null; $("dec").hidden = true; };
  T.refresh = function () { if ($("teach").classList.contains("open")) teach(); };
  T.closeAll = function () { T.closeDecode(); $("teach").classList.remove("open"); $("results").hidden = true; };

  /* ---------- teach panel ---------- */
  var ALLTABS = [["goal", "Goal"], ["companies", "Companies"], ["yours", "Your work"], ["methods", "Methods"], ["dates", "Dates"], ["talk", "IT + manager"], ["compare", "Charts + tables"], ["lab", "Hands-on"], ["practice", "Practice"], ["mistakes", "Mistakes"], ["interview", "Interview"], ["glossary", "Glossary"], ["videos", "Watch"], ["wrap", "Wrap-up"], ["quiz", "Quiz"], ["sources", "Sources"], ["track", "Tracker"], ["next", "Next"]];
  function has(m, t) {
    if (t === "videos") return true;
    if (t === "companies" || t === "yours" || t === "compare" || t === "lab" || t === "quiz") return !!m[t];
    if (t === "methods" || t === "dates" || t === "talk" || t === "sources") return !!(C.research && (t !== "methods" || C.research.methods));
    if (t === "track") return !!C.tracker;
    return true;
  }
  function vids(list) {
    return list.map(function (v) {
      return "<div class='ex'><div class='lv'>" + esc(v.when || "Watch") + "</div><b><a href='https://www.youtube.com/watch?v=" + esc(v.id) + (v.t ? "&t=" + esc(v.t) : "") + "' target='_blank' rel='noopener'>" + esc(v.title) + "</a></b> <span class='muted'>" + (v.ch ? "· " + esc(v.ch) : "") + (v.len ? " · " + esc(v.len) : "") + "</span>" +
        "<div style='margin-top:4px'>" + esc(v.why) + "</div>" + (v.parts ? "<table class='ft' style='margin-top:6px'>" + v.parts.map(function (p) { return "<tr><th>" + esc(p[0]) + "</th><td>" + esc(p[1]) + "</td></tr>"; }).join("") + "</table>" : "") +
        (v.watchFor ? "<div class='anal' style='margin-top:6px'><div class='up'>Watch for</div>" + esc(v.watchFor) + "</div>" : "") + (v.skip ? "<div class='muted' style='margin-top:4px'><b>Skip or skim:</b> " + esc(v.skip) + "</div>" : "") + "</div>";
    }).join("");
  }
  function teach() {
    var m = st.mod, b = $("tBody"), h = "";
    $("tMod").textContent = m.label + " · " + m.title;
    var TABS = ALLTABS.filter(function (t) { return has(m, t[0]); });
    if (!TABS.some(function (t) { return t[0] === tab; })) tab = "goal";
    $("tTabs").innerHTML = TABS.map(function (t) { return "<button data-t='" + t[0] + "' aria-pressed='" + (tab === t[0]) + "'>" + t[1] + "</button>"; }).join("");
    $("tTabs").querySelectorAll("button").forEach(function (x) { x.onclick = function () { tab = x.dataset.t; teach(); }; });
    if (tab === "goal") {
      h = (m.fits ? "<h3>Where it fits</h3><p>" + esc(m.fits) + "</p>" : "") + "<h3>By the end you can</h3><ol>" + m.goal.map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("") + "</ol>" + (m.essential ? "<h3>Essential vs optional</h3><table class='ft'>" + m.essential.map(function (e) { return "<tr><th>" + esc(e[0]) + "</th><td>" + esc(e[1]) + "</td></tr>"; }).join("") + "</table>" : "") + "<h3>Pre-check</h3><div id='tpc'></div>";
    } else if (tab === "videos") {
      var hasV = (m.videos && m.videos.length) || (C.videos && C.videos.length);
      var q = encodeURIComponent((C.title || "") + " " + (m.title || "")), q2 = encodeURIComponent((C.title || "") + " explained for beginners");
      h = hasV ? "<p class='muted'>Your reference videos, mapped to this module. They add a second voice; the module stays the main lesson. Timestamps are from the video's own chapter list.</p>" + vids(m.videos || []) + (C.videos && C.videos !== m.videos ? "<h3>For later modules</h3>" + vids(C.videos) : "") : "<p class='muted'>No reference video is linked to this course yet. Paste a YouTube link in chat and it will be added here with what to watch for. Until then, these searches open YouTube.</p><div class='ex'><div class='lv'>Search</div><b><a href='https://www.youtube.com/results?search_query=" + q + "' target='_blank' rel='noopener'>" + esc((C.title || "") + " · " + (m.title || "")) + " ↗</a></b><div class='muted' style='margin-top:4px'>Use after you have played the scene once, so the video confirms what you saw instead of replacing it.</div></div><div class='ex'><div class='lv'>Search</div><b><a href='https://www.youtube.com/results?search_query=" + q2 + "' target='_blank' rel='noopener'>" + esc((C.title || "") + " explained for beginners") + " ↗</a></b></div>";
    } else if (tab === "companies") {
      h = "<p class='muted'>Real decisions by real companies. Read the PM lesson in each; that is the part interviewers probe.</p>" + m.companies.map(function (c) {
        return "<div class='ex'><div class='lv'>" + esc(c.co) + " · " + esc(c.when) + "</div><div><b>What they did:</b> " + esc(c.what) + "</div><div style='margin-top:4px'><b>Why:</b> " + esc(c.why) + "</div><div class='reveal'><b>PM lesson:</b> " + esc(c.lesson) + "</div></div>";
      }).join("");
    } else if (tab === "yours") {
      h = m.yours.map(function (y) { return "<div class='ex'><div class='lv'>" + esc(y.tag) + "</div><b>" + esc(y.title) + "</b><div style='margin-top:4px'>" + esc(y.text) + "</div></div>"; }).join("");
    } else if (tab === "methods") {
      var R = C.research;
      h = "<p class='muted'>" + esc(R.methodsLead) + "</p><div class='tw'><table class='ft mt'><thead><tr><th>Method</th><th>Auth</th><th>Permissions model</th><th>Limits</th><th>Best use</th><th>Needs IT?</th></tr></thead><tbody>" + R.methods.map(function (x) {
        return "<tr><th>" + (x.url ? "<a href='" + esc(x.url) + "' target='_blank' rel='noopener'>" + esc(x.name) + "</a>" : esc(x.name)) + "<div class='muted' style='font-weight:400'>" + esc(x.verdict) + "</div></th><td>" + esc(x.auth) + "</td><td>" + esc(x.perm) + "</td><td>" + esc(x.limits) + "</td><td>" + esc(x.best) + "</td><td>" + esc(x.it) + "</td></tr>";
      }).join("") + "</tbody></table></div><p class='muted'>" + esc(R.methodsNote) + "</p>";
    } else if (tab === "dates") {
      var R2 = C.research;
      h = "<h3>Dates that matter</h3><table class='ft'>" + R2.dates.map(function (d) { return "<tr><th>" + esc(d.when) + "</th><td>" + esc(d.what) + " <a href='" + esc(d.url) + "' target='_blank' rel='noopener'>" + esc(d.src) + "</a></td></tr>"; }).join("") + "</table>" +
        "<h3>RBAC for Applications in four facts</h3><ol>" + R2.rbac.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>";
    } else if (tab === "talk") {
      h = C.research.talk.map(function (t) { return "<div class='ex'><div class='lv'>" + esc(t.who) + "</div><b>" + esc(t.title) + "</b><div class='anal' style='margin-top:6px'>" + esc(t.say) + "</div>" + (t.ask ? "<ul>" + t.ask.map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("") + "</ul>" : "") + "</div>"; }).join("");
    } else if (tab === "sources") {
      var R3 = C.research;
      h = "<h3>What I am not sure of</h3><ul>" + R3.unsure.map(function (u) { return "<li>" + esc(u) + "</li>"; }).join("") + "</ul><h3>Sources · opened " + esc(R3.asOf) + "</h3><ul>" +
        R3.sources.map(function (x) { return "<li><a href='" + esc(x[1]) + "' target='_blank' rel='noopener'>" + esc(x[0]) + "</a> <span class='muted'>" + esc(x[2]) + "</span></li>"; }).join("") + "</ul>";
    } else if (tab === "compare") {
      h = window.CHARTS.compare(m);
    } else if (tab === "lab") {
      var L = m.lab;
      h = "<h3>" + esc(L.title) + "</h3><p class='muted'>" + esc(L.time) + "</p><p>" + esc(L.intro) + "</p>" + L.steps.map(function (x, i) {
        return "<div class='ex'><div class='lv'>Step " + (i + 1) + "</div><b>" + esc(x.t) + "</b><div style='margin-top:4px'>" + esc(x.body) + "</div>" + (x.code ? "<pre>" + esc(x.code) + "</pre>" : "") + (x.out ? "<div class='up muted' style='margin-top:6px'>Expected output</div><pre>" + esc(x.out) + "</pre>" : "") + (x.fix ? "<div class='trbl' style='margin-top:8px;border-left:3px solid var(--c-write);padding:6px 10px;white-space:pre-line'><b style='color:var(--c-write)'>Setup and troubleshooting</b>\n" + esc(x.fix) + "</div>" : "") + "</div>";
      }).join("") + "<div class='anal'><div class='up'>When you finish</div>" + esc(L.done) + "</div>";
    } else if (tab === "quiz") {
      h = "<h3>Checkpoint quiz · " + m.quiz.items.length + " questions</h3><p class='muted'>One try per question counts. " + m.quiz.pass + " or more correct means you are ready for \"next\". Fewer, and I re-teach the weak part first.</p><div id='cq'></div><div id='cqs' class='anal' style='margin-top:10px'>Score: 0 of " + m.quiz.items.length + " answered</div>";
    } else if (tab === "track") {
      var T2 = C.tracker;
      h = "<h3>Progress tracker</h3><table class='ft'>" + T2.rows.map(function (r) { return "<tr><th>" + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td></tr>"; }).join("") + "</table><h3>Weak spots so far</h3><ul>" + T2.weak.map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("") + "</ul><p class='muted'>" + esc(T2.note) + "</p>";
    } else if (tab === "practice") {
      h = "<p class='muted'>Write your answer first. Hints open one at a time, then the solution, then why it matters.</p>" + m.practice.map(function (p, i) {
        return "<div class='ex'><div class='lv'>" + esc(p.level) + "</div><div>" + esc(p.task) + "</div><textarea id='pa" + i + "' aria-label='Your answer'></textarea>" +
          "<button data-x='" + i + "'>Hint 1</button><div id='px" + i + "'></div></div>";
      }).join("");
    } else if (tab === "mistakes") {
      h = "<h3>Common mistakes</h3>" + m.mistakes.map(function (x) { return "<div class='ex'><b>" + esc(x.m) + "</b><div class='muted'>" + esc(x.fix) + "</div></div>"; }).join("") +
        "<h3>Daily-work problems</h3>" + (m.daily || []).map(function (x) { return "<div class='ex'><b>" + esc(x.p) + "</b><div class='muted'>" + esc(x.fix) + "</div></div>"; }).join("") + "<h3>Trade-offs</h3><ul>" + m.tradeoffs.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
    } else if (tab === "interview") {
      h = "<h3>60-second spoken answer</h3><div class='anal'>" + esc(m.spoken60) + "</div><h3>Questions</h3>" + m.interview.map(function (q, i) {
        return "<div class='ex'><b>" + (i + 1) + ". " + esc(q.q) + "</b><div><button data-iv='" + i + "' style='margin-top:6px'>Show model answer</button></div><div id='iv" + i + "' hidden><div class='reveal'>" + esc(q.a) +
          "</div><div style='margin-top:6px'><b>Follow-up:</b> " + esc(q.followUp) + "</div>" + (q.trap ? "<div style='margin-top:6px;color:var(--red)'>" + esc(q.trap) + "</div>" : "") + "</div></div>";
      }).join("");
    } else if (tab === "glossary") {
      h = "<dl class='gl'>" + m.glossary.map(function (g) { return "<dt id='g-" + esc(g.term.replace(/\W+/g, "")) + "'>" + esc(g.term) + "</dt><dd><b style='color:var(--text)'>" + esc(g.plain) + "</b> " + esc(g.formal) + " <i>E.g. " + esc(g.example) + "</i></dd>"; }).join("") + "</dl>";
    } else if (tab === "wrap") {
      h = "<h3>Summary</h3><ol class='sum'>" + m.summary.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>" +
        "<h3>Flashcards · tap to flip</h3><div class='fc'>" + m.flashcards.map(function (c, i) { return "<button data-fc='" + i + "'>" + esc(c.q) + "</button>"; }).join("") + "</div>" +
        "<h3>Cheat sheet</h3><pre>" + m.cheatsheet.map(esc).join("\n") + "</pre>" +
        "<h3>Readiness checklist</h3><div class='chk'>" + m.checklist.map(function (c, i) { return "<label><input type='checkbox' id='ck" + i + "'><span><b>I can " + c.kind.toLowerCase() + ":</b> " + esc(c.text) + "</span></label>"; }).join("") + "</div>" +
        "<h3>Teach-back</h3><p class='muted'>" + esc(m.teachBack) + "</p>" +
        (m.progressNote ? "<h3>Progress note · copy, fill in, paste back to me later</h3><pre id='pnote'>" + esc(m.progressNote) + "</pre><button id='pcopy' style='margin-bottom:10px'>Copy progress note</button><br>" : "") +
        "<button id='markDone' class='" + (st.done[m.id] ? "on" : "") + "'>" + (st.done[m.id] ? "✓ " + m.label + " finished" : "Mark " + m.label + " finished") + "</button>";
    } else if (tab === "next") {
      h = "<h3>Next · " + esc(m.next.label) + "</h3><p><b>" + esc(m.next.title) + ".</b> " + esc(m.next.text) + "</p><p class='muted'>" + esc(m.next.how) + "</p><h3>Course roadmap</h3><ol class='plain'>" +
        C.roadmap.map(function (r) { return "<li><span class='no'>" + esc(r.n) + "</span> <b>" + esc(r.title) + "</b> <span class='muted'>· " + esc(r.gist) + "</span></li>"; }).join("") + "</ol>";
    }
    b.innerHTML = h;
    if (tab === "goal") m.preCheck.forEach(function (q, i) { quiz(q, i, $("tpc")); });
    if (tab === "compare") window.CHARTS.bind(b, m);
    if (tab === "quiz") {
      var got = {}, n = m.quiz.items.length;
      m.quiz.items.forEach(function (q, i) {
        quiz(q, i, $("cq"), function (ok) {
          if (got[i] == null) got[i] = ok;
          var a = Object.keys(got).length, c = Object.keys(got).filter(function (k) { return got[k]; }).length;
          var msg = "Score: " + c + " of " + n + (a < n ? " (" + a + " answered)" : "");
          if (a === n) { msg += c >= m.quiz.pass ? ". Ready. Tell me your score in chat and say \"next\"." : ". Weak spot found. Tell me your score in chat and I will re-teach before we move on."; st.store("quiz-" + m.id, c); }
          $("cqs").textContent = msg;
        });
      });
    }
    b.querySelectorAll("[data-x]").forEach(function (btn) {
      var stage = 0, i = +btn.dataset.x, p = m.practice[i];
      btn.onclick = function () {
        var ans = $("pa" + i);
        if (stage === 2 && ans && ans.value.trim().length < 15) { $("px" + i).insertAdjacentHTML("beforeend", "<div class='reveal' style='color:var(--c-write)'>Write your own attempt in the box first (a sentence or two), then the solution opens.</div>"); return; }
        var out = $("px" + i), seq = [["Hint 1", p.hint1], ["Hint 2", p.hint2], ["Solution", p.solution], ["Why", p.why]];
        out.innerHTML += "<div class='reveal'><b>" + seq[stage][0] + ":</b> " + esc(seq[stage][1]) + "</div>";
        stage++; if (stage < 4) btn.textContent = seq[stage][0] === "Solution" ? "Show solution" : seq[stage][0]; else btn.hidden = true;
      };
    });
    b.querySelectorAll("[data-iv]").forEach(function (btn) { btn.onclick = function () { var d = $("iv" + btn.dataset.iv); d.hidden = !d.hidden; btn.textContent = d.hidden ? "Show model answer" : "Hide model answer"; }; });
    b.querySelectorAll("[data-fc]").forEach(function (btn) {
      var c = m.flashcards[+btn.dataset.fc], f = false;
      btn.onclick = function () { f = !f; btn.textContent = f ? c.a : c.q; btn.classList.toggle("flip", f); };
    });
    var ck = st.store("chk") || {};
    m.checklist.forEach(function (c, i) { var x = $("ck" + i); if (!x) return; x.checked = !!ck[i]; x.onchange = function () { ck[i] = x.checked; st.store("chk", ck); }; });
    if ($("pcopy")) $("pcopy").onclick = function () { var b = this, t = $("pnote").textContent; function ok() { b.textContent = "Copied"; } try { navigator.clipboard.writeText(t).then(ok, function () { b.textContent = "Select the text above and copy"; }); } catch (e) { b.textContent = "Select the text above and copy"; } };
    if ($("markDone")) $("markDone").onclick = function () { st.done[m.id] = !st.done[m.id]; st.store("done", st.done); st.catalog(); teach(); };
  }
  T.openTeach = function (t) { if (t) tab = t; teach(); $("teach").classList.add("open"); };

  /* ---------- search ---------- */
  function search() {
    var q = $("q").value.trim().toLowerCase(), r = $("results");
    if (q.length < 2) { r.hidden = true; return; }
    var hits = [];
    st.steps.forEach(function (s, k) { if ((s.info + " " + s.caption + " " + s.why).toLowerCase().indexOf(q) >= 0) hits.push({ t: "Step " + s.n, d: s.info, go: function () { st.go(k, true); } }); });
    st.mod.glossary.forEach(function (g) { if ((g.term + " " + g.plain).toLowerCase().indexOf(q) >= 0) hits.push({ t: "Term", d: g.term + ": " + g.plain, go: function () { T.openTeach("glossary"); } }); });
    C.roadmap.forEach(function (m) { if ((m.title + " " + m.gist).toLowerCase().indexOf(q) >= 0) hits.push({ t: (C.unit || "Module") + " " + m.n, d: m.title, go: function () { if (!C.modules[m.id]) T.upcoming(m.id); } }); });
    r.innerHTML = hits.length ? "" : "<div style='padding:8px' class='muted'>" + esc(C.searchHint) + "</div>";
    hits.slice(0, 12).forEach(function (h) {
      var b = document.createElement("button"); b.innerHTML = "<span class='up muted'>" + esc(h.t) + "</span> " + esc(h.d);
      b.onclick = function () { r.hidden = true; $("q").value = ""; h.go(); }; r.appendChild(b);
    });
    r.hidden = false;
  }

  T.init = function () {
    st = window.ST; esc = st.esc;
    $("teachBtn").onclick = function () { var o = $("teach").classList.contains("open"); if (o) $("teach").classList.remove("open"); else T.openTeach(); };
    $("tClose").onclick = function () { $("teach").classList.remove("open"); };
    $("q").oninput = search;
    $("q").onkeydown = function (e) { if (e.key === "Enter") { var f = $("results").querySelector("button"); if (f) f.click(); } };
    document.addEventListener("click", function (e) { if (!e.target.closest(".search")) $("results").hidden = true; });
    if (!st.store(st.startKey(st.mod.id))) T.opening();
  };
})();
