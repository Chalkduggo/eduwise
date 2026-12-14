/* ===== FDE COURSE: config, roadmap, tracker (part A) ===== */
(function () {
  var H = 3600000, D = 86400000;
  function fmt(v) {
    v = v || 0;
    if (v === 0) return "0";
    if (v < 1000) return Math.round(v) + " ms";
    if (v < 60000) return (Math.round(v / 100) / 10) + " s";
    if (v < H) return Math.round(v / 60000) + " min";
    if (v < D) return (Math.round(v / 360000) / 10) + " h";
    if (v < 14 * D) return Math.round(v / D) + (Math.round(v / D) === 1 ? " day" : " days");
    return (Math.round(v / (7 * D) * 10) / 10) + " wk";
  }
  window.COURSE = {
    title: "Forward Deployed Engineering",
    current: "m1",
    storeKey: "fdex-",
    types: { req: "Ask / request", resp: "Finding / answer", write: "Build / data", hit: "Unblocked / win", fail: "Blocker / failure" },
    fmtDur: fmt,
    fmtAt: function (v) { return v < D ? "day 0" : "day " + Math.round(v / D); },
    layers: [["all", "All"], ["biz", "Customer business"], ["you", "You"], ["sys", "Customer systems"], ["plat", "Platform"], ["hq", "Vendor HQ"]],
    groups: [["all", "All"], ["core", "Core"], ["discover", "Discovery"], ["build", "Build + data"], ["deploy", "Deploy + adopt"], ["final", "Cases + interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score, your teach-back and your Lab 1 output in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try discovery, shadow, scope, sponsor, success metric, access, entity resolution, pilot, adoption, handover or product feedback.",
    roadmap: [
      { id: "m1", n: "1", title: "The FDE job and the deployment loop", group: "core", gist: "One customer ask traced from kickoff to a shipped workflow, a value readout and a product ticket", status: "active" },
      { id: "m2", n: "2", title: "Discovery and problem framing", group: "discover", gist: "Shadowing, workflow maps, finding the real decision, problem statements and success metrics a sponsor signs" },
      { id: "m3", n: "3", title: "Scoping, pilots and saying no", group: "discover", gist: "Pilot design, success criteria, out-of-scope lists, change requests, estimating under uncertainty" },
      { id: "m4", n: "4", title: "Getting data out of customer systems", group: "build", gist: "Access paths, service accounts, CDC and incremental loads, APIs, files, and the security review" },
      { id: "m5", n: "5", title: "Data modelling and entity resolution", group: "build", gist: "Turning messy sources into business objects, keys, matching rules and data quality checks users trust" },
      { id: "m6", n: "6", title: "Building the app fast", group: "build", gist: "Prototype to production: Python, SQL, APIs, internal tools, writeback, permissions, testing with real users" },
      { id: "m7", n: "7", title: "AI and LLM deployments", group: "build", gist: "RAG on customer documents, evals, guardrails, agents with tools, cost and latency, and how AI FDE teams work" },
      { id: "m8", n: "8", title: "Deploying inside the customer", group: "deploy", gist: "VPC, SSO, networking, on-prem and air-gapped, monitoring, runbooks and handover to the customer team" },
      { id: "m9", n: "9", title: "Adoption, value and the product loop", group: "deploy", gist: "Usage metrics, ROI readouts, expansion, field-to-product feedback, reusable components, scaling yourself" },
      { id: "m10", n: "10", title: "Case studies and the FDE interview", group: "final", gist: "Decomposition case rounds, customer role-play, coding and SQL, behavioural stories, and a capstone deployment plan" }
    ],
    tracker: {
      rows: [
        ["Course", "Forward Deployed Engineering · 10 modules · started 20 Nov 2026"],
        ["Target role", "FDE / forward deployed software engineer: embed with a customer, find the real problem, ship data and AI workflows on a platform, prove value"],
        ["Now", "Module 1 · The FDE job and the deployment loop"],
        ["Modules done", "0 of 10"],
        ["Hands-on", "0 of 1 · Lab 1: baseline a customer problem, resolve messy carrier names, suggest assignments"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and scope one-pager set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
