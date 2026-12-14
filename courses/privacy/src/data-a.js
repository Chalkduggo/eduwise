/* ===== PRIVACY + AI READINESS COURSE: config, roadmap, tracker (part A) ===== */
(function () {
  function fmt(v) {
    v = v || 0;
    if (v === 0) return "0";
    if (v < 1000) return (v < 10 ? Math.round(v * 10) / 10 : Math.round(v)) + " ms";
    if (v < 60000) return (Math.round(v / 100) / 10) + " s";
    if (v < 3600000) return Math.round(v / 60000) + " min";
    return (Math.round(v / 360000) / 10) + " h";
  }
  window.COURSE = {
    title: "Data Privacy and AI Readiness",
    current: "m1",
    storeKey: "dpax-",
    types: { req: "Request / read", resp: "Answer / result", write: "Transform / store", hit: "Allowed / protected", fail: "Leak / failure" },
    fmtDur: fmt,
    fmtAt: function (v) { return "t+" + fmt(v); },
    layers: [["all", "All"], ["collect", "Collect"], ["protect", "Protect"], ["store", "Store"], ["ai", "AI use"]],
    groups: [["all", "All"], ["core", "Core"], ["protect", "Protect"], ["ai", "AI"], ["final", "Interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try PII, mask, token, pseudonymise, k-anonymity, purpose, retrieval, guardrail, erasure, vault or readiness.",
    roadmap: [
      { id: "m1", n: "1", title: "Personal data on the AI path", group: "core", gist: "Follow one support ticket from form to LLM answer: classify, minimise, tokenise, mask, permission-aware retrieval, audit, erasure", status: "active" },
      { id: "m2", n: "2", title: "Privacy law for data teams", group: "core", gist: "GDPR and India's DPDP Act in working terms: personal data, lawful basis, consent, purpose limitation, rights, breach duties" },
      { id: "m3", n: "3", title: "De-identification in depth", group: "protect", gist: "Masking, tokenisation, k-anonymity, differential privacy, synthetic data, and the linkage attacks that break each" },
      { id: "m4", n: "4", title: "Access control, retention and lineage", group: "protect", gist: "RBAC and ABAC, row and column security in the warehouse, catalogues, retention schedules, lineage you can audit" },
      { id: "m5", n: "5", title: "AI data readiness", group: "ai", gist: "Is this dataset fit for AI? Quality, coverage, bias, labels, freshness, documentation (datasheets, model cards), a readiness score" },
      { id: "m6", n: "6", title: "Privacy in RAG and LLM apps", group: "ai", gist: "Permission-aware retrieval, prompt injection and data exfiltration, output filters, vendor retention and residency" },
      { id: "m7", n: "7", title: "Rights and deletion in an AI world", group: "ai", gist: "Access and erasure requests across warehouses, vector stores, fine-tunes and logs; crypto-shredding; why unlearning is hard" },
      { id: "m8", n: "8", title: "AI governance and risk assessment", group: "ai", gist: "DPIAs, EU AI Act risk tiers, NIST AI RMF and ISO/IEC 42001, an AI use-case intake and approval flow" },
      { id: "m9", n: "9", title: "Case studies and interview drills", group: "final", gist: "Privacy-by-design reviews of a BI copilot, a churn model and a vendor chatbot; how to answer privacy questions in a data or AI interview. One review is an OTT viewing-history recommender" }
    ],
    tracker: {
      rows: [
        ["Course", "Data privacy and AI readiness · 9 modules · started 19 Nov 2026"],
        ["Now", "Module 1 · Personal data on the AI path"],
        ["Modules done", "0 of 9"],
        ["Hands-on", "0 of 1 · Lab 1: classify, tokenise and mask 2,000 synthetic tickets in Python"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
