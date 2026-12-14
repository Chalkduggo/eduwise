/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 30-minute lab",
  title: "The life of one A/B test",
  subtitle: "Does a muted autoplay trailer on the home screen make people start more titles? One experiment from hypothesis to decision",
  scenario: "On 3 November the product manager for the home screen asks a simple question: if the big hero banner plays a muted trailer instead of a still image, will people start more titles? You turn that into an experiment called autoplay-preview-v2. Twenty per cent of eligible users in India are split 50/50 by a hash of their user ID; half see the trailer. You follow one viewer, Riya (user u0418827), from the moment the app decides her variant, through the exposure event logged when the hero actually appears, to the play she starts 41 seconds later. After 14 days the stats engine checks the split is healthy, compares 7-day plays per user, adjusts for each user's past behaviour, and checks guardrails such as mobile data use. You write the readout, the decision is logged, and a small holdback is kept to measure the long-term effect. The decode shows the real config, event, SQL or result at every hop.",
  fits: "Module 1 is the map for the course. The events become Module 2 (tracking), 'plays per user' and its guardrails become Module 3 (metrics), the funnel from hero to play becomes Module 4, the sample size and 14-day duration become Module 5, the SRM check, confidence interval and CUPED become Module 6, the holdback and long-term effects lead to Modules 7 and 8, and the platform and decision log become Module 9. This course owns A/B testing on a streaming app across your Explorers; Data Science and ML Module 5 keeps the underlying statistics and points here for experiments.",
  whyDefault: "Most experiment mistakes in real teams are not maths errors. They are design and process errors: the wrong unit, exposure logged in the wrong place, looking every day and stopping early, ignoring a broken split, or shipping on a primary metric while a guardrail quietly gets worse. Following one test end to end shows where each of those happens before any formula.",
  goal: [
    "Explain what an A/B test is for (a causal answer to 'did this change cause that outcome?') and write a testable hypothesis with a primary metric and guardrails",
    "Explain randomisation units and deterministic assignment by hashing, and why exposure is logged when the user actually sees the change",
    "Explain how a result is read: sample ratio check first, then the lift with its confidence interval and p-value, then guardrails, with CUPED as a precision boost",
    "Explain how a decision is made and recorded, including why you never stop the moment a p-value dips below 0.05, and what a holdback is for"
  ],
  essential: [
    ["Essential", "An A/B test randomly splits users so the only systematic difference between groups is the change; then a difference in outcomes is caused by the change"],
    ["Essential", "Hypothesis = change + expected effect + metric + size + time window, written before the test starts"],
    ["Essential", "The randomisation unit (usually the user) is hashed with the experiment's salt, so assignment is stable across sessions and devices"],
    ["Essential", "Exposure: count a user only when they could actually see the change; analyse everyone exposed, whatever they did next"],
    ["Essential", "Read results in this order: sample ratio mismatch (SRM) check, primary metric lift with a confidence interval, guardrails"],
    ["Essential", "Decide the sample size and duration in advance and do not stop early because a p-value dipped below 0.05 (peeking)"],
    ["Good to know", "CUPED uses each user's pre-experiment behaviour to remove noise, giving narrower intervals with the same users"],
    ["Good to know", "Guardrails are metrics that must not get worse (crashes, data use, complaints, churn) even if the primary metric improves"],
    ["Optional now", "Power formulas, ratio metrics, sequential tests and quasi-experiments. Modules 5 to 7"]
  ],
  preCheck: [
    { q: "After launching autoplay trailers to everyone, plays went up 4% that week. Did the trailers cause it?",
      options: ["Yes, plays went up right after launch", "Not necessarily: a new hit series, a holiday or a marketing push could explain it; only a randomised comparison isolates the change", "Yes, if the increase is bigger than 2%"], answer: 1,
      explain: "Before and after comparisons mix the change with everything else that happened that week. Randomly splitting users at the same time means both groups experience the same hit shows and holidays, so the difference between them is due to the change." },
    { q: "Riya opens the app on her phone on Monday and on her TV on Tuesday. In a well-run user-level test, which variant does she see?",
      options: ["A fresh random variant each time", "The same variant on both, because assignment is a hash of her user ID and the experiment", "Whatever the device decides"], answer: 1,
      explain: "Hashing user ID plus an experiment-specific salt gives the same bucket every time on every device, with no lookup table. Re-randomising per session would show her both versions and blur the effect." },
    { q: "On day 3 the dashboard shows +3.1% with p = 0.03. The test was planned for 14 days. What should you do?",
      options: ["Ship now, it is significant", "Keep running to the planned 14 days; early looks inflate false positives and the effect often shrinks", "Stop and restart the test"], answer: 1,
      explain: "A p-value is only valid at the sample size you planned for. Looking daily and stopping at the first p < 0.05 makes false positives far more likely than 5%. If you need to look early, use a sequential method designed for it (Module 6)." }
  ],
  analogy: {
    text: "Think of a chef who wants to know whether a new garnish makes diners order dessert. Asking 'did dessert orders rise after I started?' is useless, because it was also Diwali week. So for two weeks, a coin decides each diner's table, and the coin is weighted by the diner's membership number, so a regular always gets the same treatment on every visit (deterministic assignment). The waiter writes down a diner only when the plate actually reaches them, not when the booking is made (exposure). At the end the chef first checks the coin was fair: roughly the same number of diners on each side (SRM check). Then she compares dessert orders, and also checks nobody sent food back or complained about the wait (guardrails). Knowing each regular's usual appetite lets her see the garnish's effect more clearly (CUPED). She decides once, at the planned end, not the first evening the numbers look good. And she keeps a few tables without the garnish for another month to see if the effect lasts (holdback).",
    breaksWhen: "In a restaurant, diners at neighbouring tables see each other's plates. In some products that happens too: shared accounts, social features, or a recommendation system that learns from both groups. Then the groups are not independent and a simple A/B test misleads (Module 7)."
  },
  overview: {
    simple: "Product analytics is how a product team learns what users do and whether a change helped. An A/B test, or online controlled experiment, is its strongest tool: you randomly split users into a control group that sees the current product and a treatment group that sees the change, at the same time, and compare a metric that matters. Because the split is random, the only systematic difference between the groups is the change, so a difference in the metric is caused by the change, not by the weather, a hit show or a holiday. The craft is in the details: choosing who is randomised, logging when people actually see the change, deciding the size of the test in advance, checking the split is healthy, reading the result with its uncertainty, and making sure nothing important got worse.",
    detailed: "An experiment has a hypothesis, a randomisation unit (user, device, session, household, region), an allocation (here 20% of eligible traffic, 50/50), a targeting rule, a primary metric, secondary and guardrail metrics, and a pre-planned sample size and duration from a power calculation (baseline mean and variance, minimum detectable effect, significance level α = 0.05, power 80%). Assignment is deterministic: bucket = hash(salt + user_id) mod 10,000, evaluated by a feature-flag SDK locally on the device or server. An exposure (trigger) event is logged when the user reaches the point where the variants differ, and analysis includes all exposed users in their assigned group (intent to treat), joined to metric events after their first exposure. Before reading results you test for sample ratio mismatch with a chi-square test against the planned split; an SRM means assignment or logging is broken and the result cannot be trusted. The primary comparison is a difference in means with a confidence interval (Welch's t-test or a z-test for large samples; the delta method for ratio metrics such as plays per session), often variance-reduced by CUPED, which subtracts θ × (pre-period metric − its mean). Guardrails are tested too. Results are decided at the planned horizon, or with a sequential method if early stopping is allowed, and recorded with the decision.",
    interview: "Frame an experiment as a decision tool with a cost of being wrong. Start from the hypothesis and the decision it informs, then the unit (user-level for anything a person notices across sessions; cluster-level if users influence each other), the primary metric (sensitive, aligned with long-term value, here 7-day plays per user rather than clicks on the banner), guardrails (crash rate, mobile data, complaint rate, churn), and the sample size from MDE and variance, rounded up to whole weeks to cover weekday patterns. Explain trustworthiness checks: SRM, A/A tests on the platform, exposure logged at the trigger, no peeking without a sequential method, multiple-metric discipline. Read results as an interval and a decision, not just 'significant': '+1.8% plays per user, 95% CI +0.9% to +2.7%, mobile data +4.1%, so ship on TV and Wi-Fi, iterate on mobile'. Mention novelty effects and long-term holdbacks, CUPED for sensitivity, and the limits: network effects, content launches and pricing often need switchback, geo or quasi-experimental designs."
  },
  tradeoffs: [
    "User-level randomisation keeps each person's experience consistent and avoids contamination, but needs more traffic than session-level tests for the same precision",
    "A smaller MDE (detecting a 1% change instead of 3%) needs about nine times as many users; decide what effect is worth detecting before you size the test",
    "Running longer covers weekly cycles and novelty wearing off, but delays decisions and exposes users to a worse variant for longer",
    "Many metrics catch side effects, but each extra metric is another chance of a false positive; name one primary metric and a few guardrails in advance",
    "Long-term holdbacks show whether an effect lasts, at the cost of keeping a small group on the old experience for weeks"
  ],
  facts: {
    problem: "Teams need to know whether a change caused an improvement, not just whether a number moved. Randomised experiments separate the effect of the change from everything else happening at the same time, and put an uncertainty range on it.",
    useWhen: "You can randomise users (or devices, or regions) independently, the change is reversible, you have enough traffic to detect the effect you care about within a few weeks, and the decision matters: home screen layouts, recommendation rows, onboarding, notifications, player features.",
    avoidWhen: "Traffic is too small to detect any effect worth having; users strongly influence each other; the change cannot be shown to only some users (a national TV ad, a big content launch); it is unethical or illegal to treat groups differently (some pricing); or the answer is obvious and cheap to reverse.",
    numbers: "E.G. baseline 3.1 plays per user per week with standard deviation 4.2; MDE 2% relative at α 0.05 and 80% power needs about 72,000 users per arm; 20% of 1.2 M eligible weekly users gives that in about a week, run for 14 days for two weekly cycles; CUPED often cuts variance by 30 to 50%; SRM alarm at p < 0.001.",
    tools: "Experimentation platforms such as Statsig, Optimizely, Eppo, GrowthBook, Amplitude Experiment, LaunchDarkly (flags plus experiments), or in-house platforms; product analytics such as Amplitude, Mixpanel, PostHog; warehouse plus SQL, Python (scipy, statsmodels) or R for analysis. Features and names change; check current docs.",
    failsHow: "Sample ratio mismatch from a crash or a logging bug; exposure logged at assignment instead of at the trigger, diluting the effect; peeking and stopping early; the wrong randomisation unit causing contamination; a primary metric that moves while a guardrail worsens; novelty effects mistaken for lasting gains; too many metrics producing a false winner."
  },
  layers: { people: ["pm", "you"], product: ["flags", "app"], data: ["coll", "wh"], analysis: ["stats", "dash", "log"] },
  seqOrder: ["pm", "you", "flags", "app", "coll", "wh", "stats", "dash", "log"],
  zones: [
    { id: "pplz", x: 12, y: 18, w: 128, h: 470, label: "PEOPLE", cls: "az" },
    { id: "prodz", x: 148, y: 18, w: 176, h: 470, label: "PRODUCT + FLAGS", cls: "region" },
    { id: "dataz", x: 332, y: 18, w: 180, h: 470, label: "DATA", cls: "region" },
    { id: "anz", x: 520, y: 18, w: 348, h: 470, label: "ANALYSIS + DECISION", cls: "az" }
  ],
  nodes: [
    { id: "pm", kind: "person", label: "Product manager", short: "PM", sub: "home screen team", x: 76, y: 140 },
    { id: "you", kind: "person", label: "You", short: "You", sub: "product analyst", x: 76, y: 370 },
    { id: "flags", kind: "scale", label: "Flag + experiment service", short: "Flags", sub: "autoplay-preview-v2", x: 236, y: 130 },
    { id: "app", kind: "phone", label: "Riya's app", short: "App", sub: "u0418827 · Android · Pune", x: 236, y: 370 },
    { id: "coll", kind: "gateway", label: "Event collector", short: "Collector", sub: "→ Kafka → warehouse", x: 422, y: 370 },
    { id: "wh", kind: "cylinder", label: "Warehouse", short: "Warehouse", sub: "exposures · plays · users", x: 422, y: 150 },
    { id: "stats", kind: "chip", label: "Stats engine", short: "Stats", sub: "SRM · t-test · CUPED", x: 610, y: 265 },
    { id: "dash", kind: "chart", label: "Experiment scorecard", short: "Scorecard", sub: "primary + guardrails", x: 790, y: 140 },
    { id: "log", kind: "doc", label: "Decision log", short: "Decision log", sub: "readouts + holdbacks", x: 790, y: 395 }
  ],
  links: [
    { from: "pm", to: "you" }, { from: "you", to: "flags" }, { from: "flags", to: "app" }, { from: "app", to: "coll" },
    { from: "coll", to: "wh" }, { from: "wh", to: "stats" }, { from: "stats", to: "dash" }, { from: "dash", to: "you" },
    { from: "you", to: "pm" }, { from: "pm", to: "log" }, { from: "log", to: "flags" }, { from: "stats", to: "wh" }
  ],
  infoAt: [14, 508],
  load: { min: 5, max: 400, start: 120, unit: "thousand users per arm" },
  loadModel: function (k, f) {
    var use = {}, id = f && f.id, n = k * 1000, base = 3.1, sd = 4.2,
      se = sd * Math.sqrt(2 / n), mde = 2.8 * se / base, mdeC = mde * 0.75, days = Math.max(1, Math.ceil(n / 17000)),
      ci = 1.96 * se / base;
    use.stats = Math.min(1.4, mdeC / 0.018);
    use.wh = Math.min(1.2, n / 600000); use.flags = 0.05; use.app = 0.05; use.coll = Math.min(1, n / 900000);
    use.dash = 0.05; use.log = 0.05; use.pm = 0.05; use.you = 0.1;
    if (id === "srm") use.coll = 1.2;
    if (id === "peek") use.stats = 1.2;
    if (id === "unit") use.flags = 1.1;
    var over = Object.keys(use).some(function (q) { return use[q] != null && use[q] >= 1; });
    function pc(x) { return (Math.round(x * 1000) / 10) + "%"; }
    return { use: use, ok: !over,
      line1: k.toLocaleString("en-IN") + "K USERS PER ARM · 95% CI ±" + pc(ci) + " · MDE (80% POWER) " + pc(mde) + " · WITH CUPED ≈ " + pc(mdeC) + " · ABOUT " + days + " DAYS OF TRAFFIC (ROUND UP TO WHOLE WEEKS)",
      line2: id === "srm" ? "No sample size rescues a broken split: fix logging, then rerun" :
        id === "peek" ? "Peeking is about when you decide, not how many users you have: fix the stopping rule" :
        id === "unit" ? "Contamination dilutes every effect: more users only measure the wrong thing more precisely" :
        use.stats >= 1 ? "Underpowered: the true effect (about +1.8%) is smaller than what this test can reliably detect. A null result here would mean 'we could not tell', not 'no effect'" :
        k > 300 ? "E.G. very precise, but you are holding many users on the old experience; a smaller test would have answered the question" :
        "E.G. powered for the effect we expect; still run whole weeks so weekdays and weekends are both covered" };
  },
  steps: []
};
