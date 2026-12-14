/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Product analytics", "Measuring what users do in a product to make better product decisions.", "Instrumentation, metrics, analysis and experimentation applied to product behaviour.", "Plays per user on the home screen."),
    g("A/B test", "Randomly showing a change to some users and comparing outcomes.", "An online controlled experiment estimating the causal effect of a treatment.", "autoplay-preview-v2."),
    g("Hypothesis", "What you expect the change to do, how much, measured how.", "A falsifiable statement of treatment, expected effect size, metric, population and window.", "Autoplay raises 7-day plays per user by ≥ 2%."),
    g("Randomisation unit", "The thing that gets assigned to a group.", "The entity (user, device, session, household, cluster) independently assigned to variants.", "user_id"),
    g("Salt", "A per-experiment string mixed into the hash.", "An experiment-specific seed making bucket assignment independent across tests.", "'autoplay-preview-v2'"),
    g("Bucket", "A slot from 0 to 9,999 that decides the variant.", "hash(salt + unit) mod N, mapped to variant ranges.", "1,384 → treatment."),
    g("Feature flag", "A switch in the app controlled remotely.", "A runtime configuration evaluated by an SDK to choose behaviour per user.", "hero_mode."),
    g("Exposure (trigger)", "The moment a user could actually see the difference.", "The event marking entry into the analysis population.", "home_hero_rendered."),
    g("Primary metric", "The one number that decides the test.", "The pre-registered outcome metric used for the ship decision.", "Plays started per user in 7 days."),
    g("Guardrail metric", "A number that must not get worse.", "A metric with a pre-agreed harm threshold monitored alongside the primary.", "Mobile MB per user, limit +2%."),
    g("MDE", "The smallest effect the test is built to detect.", "Minimum detectable effect at a given α and power.", "2% relative."),
    g("Power", "The chance of detecting a real effect of the MDE size.", "1 − β, probability of rejecting the null when the effect equals the MDE.", "80%."),
    g("Significance level (α)", "The false-positive rate you accept.", "Probability of rejecting the null when there is no effect.", "0.05"),
    g("p-value", "How surprising the data would be if there were no effect.", "P(result at least this extreme | null hypothesis).", "0.001"),
    g("Confidence interval", "The range of effect sizes consistent with the data.", "An interval constructed to contain the true effect in 95% of repeated experiments.", "+0.9% to +2.7%."),
    g("SRM", "The groups are not the size the design says.", "Sample ratio mismatch: a significant deviation from the planned allocation (chi-square test).", "119,412 vs 112,240."),
    g("CUPED", "Using past behaviour to remove noise.", "Controlled-experiment Using Pre-Experiment Data: Y − θ(X − mean X).", "Variance down 38%."),
    g("Peeking", "Looking repeatedly and stopping on a good day.", "Optional stopping that inflates the type I error rate.", "Stopping on day 3 at p = 0.03."),
    g("Novelty effect", "People react to anything new, then calm down.", "A temporary treatment effect that decays as users habituate.", "TV +2.8% in week 1, +2.4% in week 2."),
    g("Holdback", "A small group kept on the old version after shipping.", "A long-running control group to measure persistent and cumulative effects.", "5% until 14 January."),
    g("Intent to treat", "Analyse people in the group they were assigned to.", "Analysis by assignment regardless of subsequent behaviour.", "Riya counts as treatment whatever she does."),
    g("Contamination", "People in one group getting the other's experience.", "Interference between units violating independent assignment.", "Device-level assignment for one person.")
  ];

  M.flashcards = [
    { q: "Why randomise instead of comparing before and after?", a: "Randomisation makes the change the only systematic difference, so other events (hits, holidays) affect both groups equally." },
    { q: "How is assignment kept stable across devices?", a: "Hash of salt + user ID, mod buckets. Same input, same bucket." },
    { q: "When is exposure logged?", a: "When the user reaches the point where the variants differ, identically in both arms." },
    { q: "First thing to check in results?", a: "Sample ratio mismatch (chi-square vs planned split)." },
    { q: "Sample size vs effect size?", a: "n grows with 1/δ²: half the effect needs four times the users." },
    { q: "Why run whole weeks?", a: "Weekday and weekend behaviour differ, and novelty needs time to fade." },
    { q: "What is peeking?", a: "Looking often and stopping when p < 0.05; inflates false positives." },
    { q: "What does CUPED do?", a: "Removes variance explained by pre-experiment behaviour: narrower intervals, same estimate." },
    { q: "Primary up, guardrail breached?", a: "Look for a partial ship or redesign; do not ignore the guardrail." },
    { q: "Not significant means?", a: "Could not detect an effect; read the interval to see what is ruled out." },
    { q: "Why not click-through as primary?", a: "It rewards moving plays between rows; total plays per user captures substitution." },
    { q: "What is a holdback for?", a: "Measuring whether the effect persists after shipping." }
  ];

  M.summary = [
    "An A/B test gives a causal answer by randomising users at the same time.",
    "Start from the decision; write a hypothesis with one primary metric, an expected effect and guardrails.",
    "Randomise by the unit that carries the experience (usually the user) with a deterministic salted hash.",
    "Log exposure where variants differ, identically in both arms.",
    "Size the test from variance and MDE; run whole weeks; fix the end date in advance.",
    "Check SRM first; an SRM blocks the readout.",
    "Read the lift as an interval; CUPED narrows it using pre-period behaviour.",
    "Check guardrails and planned segments; partial ships are often the right answer.",
    "Write a readout, log the decision, keep a holdback."
  ];

  M.cheatsheet = [
    "HYPOTHESIS  change + direction + size + metric + population + window, written BEFORE launch",
    "",
    "ASSIGN   bucket = hash(salt + ':' + user_id) mod 10,000 → variant ranges",
    "         unit = the thing that carries the experience (user, household)",
    "",
    "EXPOSE   log at the point of difference, same code in both arms · analyse as assigned",
    "",
    "SIZE     n per arm ≈ 2 (z_α/2 + z_β)² σ² / δ²   (α .05, power .8 → 2 × 7.84 × σ²/δ²)",
    "         half the effect → 4× the users · run whole weeks",
    "",
    "READ     1 SRM: chisquare([n_c, n_t]) · alarm p < 0.001 → STOP",
    "         2 primary: lift, 95% CI, p  (Welch t / z; delta method for ratios)",
    "         3 CUPED: y_adj = y - θ(x - x̄), θ = cov(y,x)/var(x)",
    "         4 guardrails vs pre-set limits · 5 pre-registered segments only",
    "",
    "DECIDE   at the planned end (or with a sequential method) · readout = recommendation,",
    "         interval, guardrails, trust checks, unknowns, next test · log it · holdback",
    "",
    "RULES",
    "  1  one primary metric, named in advance",
    "  2  SRM before anything",
    "  3  no peeking",
    "  4  intervals, not just 'significant'",
    "  5  not significant ≠ no effect",
    "  6  partial ship beats ignoring a guardrail"
  ];

  M.checklist = [
    { kind: "Explain", text: "why randomisation gives a causal answer that before-and-after cannot" },
    { kind: "Explain", text: "unit, salted hash assignment and exposure logging, using Riya's journey" },
    { kind: "Explain", text: "how to read a result: SRM, interval, CUPED, guardrails, segments" },
    { kind: "Explain", text: "why peeking misleads and what a holdback measures" },
    { kind: "Do", text: "analyse a simulated test in Python: SRM, lift, CI, CUPED, an early look (Lab 1)" },
    { kind: "Debug", text: "an SRM, a peeked test and a wrong randomisation unit (the three replays)" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Sample ratio mismatch' replay, why did the broken split make the result look better than it really was, why can't you just reweight the groups, and what would you check first to find the cause?";

  M.whatChanged = "What changed: a PM's question on 3 November became a written hypothesis with one primary metric, four guardrails and a 72,000-per-arm plan. A hash put Riya in treatment on every device; an exposure event marked the moment she actually saw the trailer, and her play 41 seconds later counted toward her 7-day total. After 14 days a healthy split (p = 0.51) allowed the result to be read: +1.8% plays per user, CI +0.9% to +2.7% with CUPED, but mobile data +4.1%. The decision was a partial ship on TV and Wi-Fi with a 5% holdback, logged for the future.";

  M.progressNote = "PROGRESS NOTE · Product analytics and experiments course\nDone: Module 1 Foundations (hypothesis, unit, salted hash assignment, exposure, primary and guardrail metrics, power and duration, SRM, lift with CI, CUPED, segments, readout, holdback; SRM, peeking, wrong unit)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nWeak spots: [fill in from quiz misses, or 'none']\nMini-project 1: [your experiment plan]\nNext: Module 2 Event tracking and instrumentation";

  M.next = { id: "m2", label: "Module 2", title: "Event tracking and instrumentation",
    text: "We zoom into the events every analysis depends on. You will write a tracking plan for the OTT app (play, pause, seek, heartbeat, search, browse), name events and properties consistently, stitch identity across a phone and a TV, compare client and server events, and set up data quality checks that would have caught the app 8.2 logging gap on day 1.",
    how: "Take the 5-question quiz, send me your score, your teach-back, your Lab 1 output and the mini-project, then say \"next module\"." };
})();
