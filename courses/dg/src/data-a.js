/* ===== DATA GOVERNANCE COURSE: config, roadmap, tracker (part A) ===== */
(function () {
  var DAY = 86400000;
  window.COURSE = {
    title: "Data Governance",
    current: "m1",
    storeKey: "dgx-",
    types: { req: "Request / question", resp: "Decision / answer", write: "Rule or metadata change", hit: "Trusted use", fail: "Failure / incident" },
    /* durations are calendar time, stored as ms */
    fmtDur: function (v) {
      v = v || 0;
      if (v < 3600000) return Math.max(1, Math.round(v / 60000)) + " min";
      if (v < DAY) return Math.round(v / 3600000) + " h";
      if (v < 60 * DAY) return Math.round(v / DAY) + " d";
      return (Math.round(v / (30 * DAY) * 10) / 10) + " mo";
    },
    fmtAt: function (v) {
      var d = Math.floor((v || 0) / DAY), w = Math.floor(d / 7);
      return "Wk " + (w + 1) + " · d" + (d % 7 + 1);
    },
    layers: [["all", "All"], ["roles", "Roles"], ["data", "Data + quality"], ["use", "Access + use"], ["control", "Controls"]],
    groups: [["all", "All"], ["core", "Core"], ["build", "Build"], ["protect", "Protect"], ["final", "Interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try owner, steward, glossary, classification, PII, consent, masking, quality, contract, lineage, erasure or council.",
    roadmap: [
      { id: "m1", n: "1", title: "What data governance is", group: "core", gist: "One subscriber table from 'three numbers, no owner' to certified, classified, access-controlled and erasable", status: "active" },
      { id: "m2", n: "2", title: "Roles and operating model", group: "core", gist: "Owners, stewards, custodians, the council; RACI; central vs federated; decision rights and escalation" },
      { id: "m3", n: "3", title: "Metadata, catalog and business glossary", group: "core", gist: "Technical vs business metadata, glossary workflow, certification badges, making the catalog actually used" },
      { id: "m4", n: "4", title: "Data quality management", group: "build", gist: "Quality dimensions, rules and thresholds, BLOCK vs WARN, data contracts, incidents and quality SLAs" },
      { id: "m5", n: "5", title: "Lineage and impact analysis", group: "build", gist: "Column-level lineage, what breaks if a field changes, root cause in minutes, lineage for audits" },
      { id: "m6", n: "6", title: "Classification, access and security", group: "protect", gist: "Sensitivity levels, RBAC vs ABAC, masking, row-level security, access reviews, least privilege" },
      { id: "m7", n: "7", title: "Privacy and regulation", group: "protect", gist: "One-line recap and link: GDPR and DPDP are taught in Data Privacy 2. Here only the governance side: retention schedules, purpose tags in the catalog, who signs off erasure" },
      { id: "m8", n: "8", title: "Master and reference data", group: "build", gist: "One customer across systems, golden records, matching, reference codes, survivorship rules" },
      { id: "m9", n: "9", title: "Governing analytics and AI", group: "protect", gist: "Training-data rights, model cards, LLM and RAG data risks, EU AI Act basics, AI governance roles" },
      { id: "m10", n: "10", title: "Frameworks, rollout and interview drills", group: "final", gist: "DAMA-DMBOK, maturity, governance metrics, a 90-day rollout plan, case interviews, capstone. The case interview is set in an OTT company" }
    ],
    tracker: {
      rows: [
        ["Course", "Data governance · 10 modules · started 19 Nov 2026"],
        ["Now", "Module 1 · What data governance is"],
        ["Modules done", "0 of 10"],
        ["Hands-on", "0 of 1 · Lab 1: govern one small table end to end in Python"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
