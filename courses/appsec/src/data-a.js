/* ===== APPSEC COURSE: config, roadmap, tracker (part A) ===== */
(function () {
  function fmt(v) {
    v = v || 0;
    if (v === 0) return "0";
    if (v < 1) return Math.round(v * 1000) + " µs";
    if (v < 1000) return (v < 10 ? Math.round(v * 10) / 10 : Math.round(v)) + " ms";
    if (v < 60000) return (Math.round(v / 100) / 10) + " s";
    if (v < 3600000) return Math.round(v / 60000) + " min";
    if (v < 86400000 * 2) return (Math.round(v / 360000) / 10) + " h";
    return Math.round(v / 86400000) + " days";
  }
  window.COURSE = {
    title: "Application Security",
    current: "m1",
    storeKey: "appsecx-",
    types: { req: "Request / attacker input", resp: "Response", write: "Record / write", hit: "Defence holds", fail: "Breach / finding" },
    fmtDur: fmt,
    fmtAt: function (v) { return "t+" + fmt(v); },
    layers: [["all", "All"], ["client", "Client"], ["edge", "Edge"], ["app", "App"], ["data", "Data"], ["review", "Review"]],
    groups: [["all", "All"], ["core", "Core"], ["identity", "Identity"], ["input", "Input + web"], ["platform", "Platform"], ["final", "Audit + interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score, your teach-back and your Lab 1 output in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try injection, trust boundary, parameter, allowlist, RLS, tenant, WAF, evidence, ADDRESSED, STRIDE or ORDER BY.",
    roadmap: [
      { id: "m1", n: "1", title: "The review method and SQL injection", group: "core", gist: "Trust boundaries, STRIDE, evidence-based audit statuses, and one attacker input traced from browser to database", status: "active" },
      { id: "m2", n: "2", title: "Authentication", group: "identity", gist: "Password storage, breached-password checks, MFA, reset tokens, enumeration, credential stuffing, SSO (checklist 1)" },
      { id: "m3", n: "3", title: "Authorization and multi-tenancy", group: "identity", gist: "IDOR, RLS and tenant filters, mass assignment, function-level checks, share links, invites (checklist 2)" },
      { id: "m4", n: "4", title: "Sessions, tokens and CSRF", group: "identity", gist: "Cookie flags, JWT pitfalls, refresh rotation, API keys with scopes, CSRF and SameSite (checklist 3)" },
      { id: "m5", n: "5", title: "Injection family and the browser", group: "input", gist: "XSS and CSP, SSTI, command and NoSQL injection, deserialization, XXE, CSV formula injection, CORS and headers (checklists 4, 5)" },
      { id: "m6", n: "6", title: "APIs, files and uploads", group: "input", gist: "Rate limits, idempotency, webhook signatures, race conditions, path traversal, zip bombs, safe file serving (checklists 6, 7)" },
      { id: "m7", n: "7", title: "SSRF, secrets and cloud", group: "platform", gist: "URL connectors and the metadata service, KMS for connector credentials, public buckets, IAM, network segmentation (checklists 8, 9, 10)" },
      { id: "m8", n: "8", title: "ETL and AI-specific risks", group: "platform", gist: "Sandboxing user Python and SQL, exfiltration destinations, prompt injection through files, agent tool permissions (checklists 11, 12)" },
      { id: "m9", n: "9", title: "Supply chain, CI/CD and incident response", group: "platform", gist: "Lockfiles, dependency confusion, GitHub Actions secrets, SAST and secret scanning, audit logs, alerts, restore tests (checklists 13, 14, 18)" },
      { id: "m10", n: "10", title: "Privacy, abuse and the full audit capstone", group: "final", gist: "Email domain auth, payments abuse, GDPR and DPDP, then run your 18-category audit on a sample repo and drill the interview (checklists 15, 16, 17). GDPR and DPDP get a one-line link to Data Privacy 2; this module keeps only the security controls they require" }
    ],
    tracker: {
      rows: [
        ["Course", "Application security · 10 modules · started 19 Nov 2026"],
        ["Target role", "AppSec reviewer and engineer: audit a multi-tenant SaaS (DataFlow Studio) against an 18-category checklist, with evidence"],
        ["Now", "Module 1 · The review method and SQL injection"],
        ["Modules done", "0 of 10"],
        ["Hands-on", "0 of 1 · Lab 1: break and fix a preview query, then audit a 3-file repo"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and audit rows set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
