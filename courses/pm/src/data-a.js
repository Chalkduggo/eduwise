/* ===== COURSE DATA: config + roadmap + Lesson 1.1 (part A) ===== */
window.COURSE = {
  title: "Product Management",
  current: "l11",
  storeKey: "pmx-",
  types: { req: "Ask", resp: "Answer", write: "Artifact", hit: "Decision", fail: "Failure" },
  fmtDur: function (d) { return d < 1 ? Math.round(d * 8) + " h" : d + " d"; },
  fmtAt: function (d) { return "Day " + (Math.round(d * 2) / 2); },
  layers: [["all", "All"], ["people", "People"], ["discover", "Discover"], ["decide", "Decide"], ["deliver", "Deliver"], ["learn", "Learn"]],
  groups: [["all", "All"], ["found", "Foundations"], ["craft", "Craft"], ["measure", "Metrics + tech"], ["career", "Strategy + career"]],
  factLabels: [["problem", "Problem the role solves"], ["useWhen", "You need a PM when"], ["avoidWhen", "You don't when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
  upcomingNote: "Lessons open one at a time. Finish the current lesson and say \"next\" in chat. The new lesson is added to this same Explorer, and earlier lessons stay playable as revision notes.",
  searchHint: "No match. Try outcome, discovery, PRD, scope or metric.",
  roadmap: [
    { id: "l11", n: "1.1", title: "What a PM actually does", group: "found", gist: "Outcomes over output; one idea through the lifecycle", status: "active" },
    { id: "l12", n: "1.2", title: "A PM's week", group: "found", gist: "Where the hours go: rituals, writing, people, data" },
    { id: "l13", n: "1.3", title: "PM vs project manager vs product owner", group: "found", gist: "Who owns why, who owns when, who owns the backlog" },
    { id: "l14", n: "1.4", title: "Lifecycle: discovery vs delivery", group: "found", gist: "Dual-track work, and when to stop discovering" },
    { id: "a1", n: "1.A", title: "Module 1 assessment", group: "found", gist: "Graded mini-test and your weak spots" },
    { id: "m2", n: "2", title: "Discovery", group: "craft", gist: "Interviews, problem framing, jobs-to-be-done, personas, market sizing" },
    { id: "m3", n: "3", title: "Writing", group: "craft", gist: "PRDs, user stories, acceptance criteria, roadmaps, RICE, MoSCoW, Kano, saying no" },
    { id: "m4", n: "4", title: "Product sense", group: "craft", gist: "Teardowns, design critique, improve or design a product" },
    { id: "m5", n: "5", title: "Metrics and experiments", group: "measure", gist: "North Star, funnels, retention, cohorts, A/B tests, metric drops" },
    { id: "m6", n: "6", title: "Technical fluency", group: "measure", gist: "APIs, system design basics, data models, build vs buy" },
    { id: "m7", n: "7", title: "AI product management", group: "measure", gist: "LLM concepts, evals, cost and latency, safety, when not to use AI" },
    { id: "m8", n: "8", title: "Strategy and business", group: "career", gist: "Positioning, pricing, go-to-market, business cases, stakeholders" },
    { id: "m9", n: "9", title: "Interview mastery", group: "career", gist: "Design, estimation, metrics, strategy, STAR; timed mocks" },
    { id: "m10", n: "10", title: "Portfolio and positioning", group: "career", gist: "PM CV, 2 PRDs, 3 teardowns, 1 metrics case, LinkedIn" }
  ],
  tracker: {
    rows: [
      ["Course", "Product Management · 10 modules · started 19 Nov 2026"],
      ["Now", "Module 1 · Lesson 1.1 What a PM actually does (in progress)"],
      ["Lessons done", "0 of 4 in Module 1"],
      ["Exercises reviewed", "1 · Excel-export reply: 5/10 (good scoping, but it asked about the button, not the need)"],
      ["Assessments", "None yet · Module 1 assessment comes after Lesson 1.4"],
      ["Portfolio", "0 of 7 pieces (CV, LinkedIn, 2 PRDs, 3 teardowns, 1 metrics case)"]
    ],
    weak: ["Asks questions about the feature before questions about the problem (why, for which decision)", "Hands the trade-off to the stakeholder instead of bringing a recommendation", "Written polish: two questions in one, grammar slips. Executives answer one clear question"],
    note: "This tracker is updated after every lesson from your actual answers, not from guesses."
  },
  modules: {}
};

window.COURSE.modules.l11 = {
  id: "l11",
  label: "Lesson 1.1",
  duration: "about 35 minutes",
  title: "What a PM actually does",
  subtitle: "One stakeholder ask, from request to result",
  scenario: "Cineverse's Head of Content Ops messages you: \"Add a Slack alert when an ETL job fails.\" We follow that ask through every stage a PM touches, from the first question to the result four weeks after launch. You will see that the thing that got built is not the thing that was asked for, and why that is the job.",
  whyDefault: "Following one real ask through every stage shows what the PM does at each one, and what goes wrong when a stage is skipped.",
  goal: [
    "Explain in one minute what a PM is accountable for (outcomes, not output) and what they are not",
    "Name the stages of the product lifecycle and the PM's job at each one",
    "Turn a stakeholder's feature request into a problem statement with a measurable outcome",
    "Spot the three classic failures: skipping discovery, scope creep, and no success metric"
  ],
  preCheck: [
    { q: "What is a product manager mainly held accountable for?",
      options: ["Shipping features on the promised date", "The product changing something measurable for users and the business", "Writing clear tickets for engineers"], answer: 1,
      explain: "Dates and tickets matter, but they are means. A PM is judged on outcomes: did users' behaviour or the business number move. A team can ship everything on time and still fail." },
    { q: "A senior stakeholder asks for a specific feature. What is the strongest first move?",
      options: ["Add it to the backlog so they feel heard", "Ask what problem it solves, when it last hurt, and how often", "Ask engineering for an estimate"], answer: 1,
      explain: "A request is evidence of a problem, not a requirement. Until you know the problem, you cannot judge the feature, and an estimate for the wrong thing is wasted effort." },
    { q: "Which of these is an outcome, not an output?",
      options: ["We launched a data-freshness badge on 12 dashboards", "We wrote and signed off the PRD", "Exec reviews that used stale numbers fell from 9 a month to 1"], answer: 2,
      explain: "Output is what the team made. Outcome is what changed because of it. The badge is output; fewer exec reviews on stale numbers is the outcome." }
  ],
  analogy: {
    text: "A PM is like a film's producer. The producer does not write the script, hold the camera or edit the cut. They decide which film is worth making, for which audience, within what budget and date, and get writers, crew and studio to agree. They are judged by whether the audience shows up, not by whether shooting finished on schedule.",
    breaksWhen: "A producer usually controls the money and can hire and fire. A PM almost never manages the engineers or designers. You lead by influence: clear problems, good evidence and trust. That is also why \"the PM is the CEO of the product\" is a myth: a CEO has authority, a PM has responsibility without authority."
  },
  overview: {
    simple: "A product manager decides what is worth building, for whom and why, and then makes sure what gets built actually solves the problem. Engineers decide how to build it. Designers decide how it looks and feels. The PM owns the why and the what, and is judged by the result for users and the business, not by how much was shipped. Most of the job is asking good questions, writing things down clearly, saying no, and checking the numbers after launch.",
    detailed: "The PM runs a loop, not a line. Signal: requests, data, complaints and strategy come in. Discover: find the real problem, who has it, how often and what it costs. Decide: compare it against everything else competing for the same engineers. Define: write the problem, success metric, scope and non-goals so the team can make trade-offs without you. Deliver: work with engineering and design on trade-offs as they find out what is hard. Launch: release safely, often behind a feature flag to a pilot group. Learn: measure the outcome against the target and decide what is next. Discovery and delivery overlap in practice; Lesson 1.4 covers that.",
    interview: "Say accountability, not activities: \"A PM is accountable for outcomes. I decide which problems are worth solving, define success before we build, make trade-offs with engineering and design, and measure whether it worked.\" Then show judgement: requests are evidence of a problem; every yes is a no to something else; match the amount of discovery to how reversible the decision is. Name the failure modes (building what the loudest person asked for, scope creep, shipping without a metric) and how you prevent each. For data PM roles, add that you can pull and read the data yourself, which shortens discovery and measurement."
  },
  facts: {
    problem: "Teams can build almost anything. Someone has to decide what is worth building, for whom, and prove it worked. Without that, engineering time goes to whoever asks loudest.",
    useWhen: "Several teams or users compete for the same engineers, the product is used by people other than its builders, or success is not obvious from \"it shipped\".",
    avoidWhen: "A one-off script with one user, a very early startup where the founder does the job, or pure client service work where the client sets scope.",
    numbers: "E.G. one PM per 5 to 10 engineers is common but varies a lot. Most asks should not reach build; in this lesson's model about 1 in 10 does. A large share of a PM's week is meetings and writing.",
    tools: "Docs (Confluence, Notion, Google Docs), tickets (Jira, Linear), design (Figma), analytics (Amplitude, Mixpanel, or your own SQL with Power BI or Looker), interview notes, roadmap tools.",
    failsHow: "Becomes a ticket writer, says yes to everything, measures shipped instead of changed, or builds what the most senior person asked for without checking the problem."
  },
  layers: { people: ["stake", "users", "pm"], discover: ["users", "pm", "disc"], decide: ["disc", "prio", "pm", "stake"], deliver: ["spec", "eng", "launch"], learn: ["launch", "metrics", "pm"] },
  seqOrder: ["stake", "pm", "users", "disc", "prio", "spec", "eng", "launch", "metrics"],
  nodes: [
    { id: "stake", kind: "person", label: "Head of Content Ops", short: "Stakeholder", sub: "the person asking", x: 85, y: 105 },
    { id: "users", kind: "group", label: "Analysts + run logs", short: "Users", sub: "38 analysts · 30 days of runs", x: 85, y: 345 },
    { id: "pm", kind: "chip", label: "Product manager", short: "PM", sub: "you", x: 275, y: 225 },
    { id: "disc", kind: "lens", label: "Discover", short: "Discover", sub: "find the real problem", x: 445, y: 95 },
    { id: "prio", kind: "scale", label: "Decide", short: "Decide", sub: "vs 4 other roadmap items", x: 625, y: 95 },
    { id: "spec", kind: "doc", label: "Define", short: "Define", sub: "one-pager / PRD", x: 795, y: 205 },
    { id: "eng", kind: "fleet", label: "Build", short: "Build", sub: "3 engineers + 1 designer", x: 770, y: 375 },
    { id: "launch", kind: "rocket", label: "Launch", short: "Launch", sub: "feature flag · pilot team", x: 585, y: 375 },
    { id: "metrics", kind: "chart", label: "Learn", short: "Learn", sub: "metric vs target", x: 405, y: 375 }
  ],
  links: [
    { from: "stake", to: "pm" }, { from: "users", to: "pm" }, { from: "pm", to: "disc" }, { from: "disc", to: "prio" },
    { from: "prio", to: "spec" }, { from: "spec", to: "eng" }, { from: "eng", to: "launch" }, { from: "launch", to: "metrics" }, { from: "metrics", to: "pm" }
  ],
  load: { min: 5, max: 200, start: 56, unit: "asks/quarter" },
  loadModel: function (r, f) {
    var share = f.id === "skip" ? 0 : 0.35, build = f.id === "skip" ? 0.4 : 0.1, engCap = f.id === "creep" ? 3 : 6;
    var use = { pm: r / 90, disc: r * share / 20, eng: r * build / engCap };
    if (f.id === "skip") delete use.disc;
    var wk = use.eng >= 1 ? Infinity : 3 / (1 - use.eng);
    return { use: use, ok: isFinite(wk),
      line1: "LOAD " + r + " ASKS/QUARTER · " + Math.round(build * 100) + "% REACH BUILD",
      line2: isFinite(wk) ? "E.G. ask to launch ≈ " + Math.round(wk) + " weeks (base 3 wk ÷ (1 − build utilisation))" : "Over capacity: the backlog grows every quarter and every promise slips" };
  },
  steps: []
};
