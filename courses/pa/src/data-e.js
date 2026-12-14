/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1, H = 3600000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  function dec(raw, fields) { return { parts: [{ name: "In this variant", share: 100, fields: fields }], raw: raw }; }

  M.failures = [
    { id: "none", label: "Healthy experiment", note: "" },
    { id: "srm", label: "Sample ratio mismatch (broken split)",
      note: "In this variant the trailer player crashes the home screen on app version 8.2 for older Android phones, about 6% of treatment users, before home_hero_rendered is sent. Those users are assigned to treatment but never logged as exposed. Control users on 8.2 see a still image and are logged normally.",
      fix: "Do not read the metrics: an SRM means the groups are no longer comparable (here the missing treatment users are those on old, cheap phones, who watch differently). Find the cause by checking the ratio by app version, platform and day; fix the crash or define exposure so both arms log it identically; then restart the test with a fresh salt. Prevent it: automatic SRM alerts from day 1, an A/A test when the platform changes, and exposure logged at the same code point in both variants.",
      patch: {
        5: { info: "Exposure logged for Riya (app 9.4.1) · but 6% of treatment users on app 8.2 crash before logging",
             caption: "Riya's newer app logs exposure normally. On app version 8.2, the trailer player crashes the home screen before the exposure event is sent, so those treatment users silently vanish from the data.",
             why: "A logging gap that hits one variant only removes a specific kind of user from one side.", tip: "Some treatment users never logged." },
        9: { type: "fail", info: "SRM: control 119,412 vs treatment 112,240 · chi-square 222 · p < 10⁻⁴⁹ · STOP",
             caption: "The split check fails hard: 119,412 users in control against 112,240 in treatment, on a planned 50/50. The chance of this by luck is effectively zero. The scorecard locks the results.",
             why: "The treatment group is now missing its old-phone users, who watch less. Any metric difference is contaminated by who is missing.", tip: "Broken split: stop.",
             decode: dec("chisquare([119412, 112240])  ->  statistic≈222, pvalue≈3e-50\n\nratio by app_version:\n  9.4.x  control 104,100  treatment 104,020   ok\n  8.2.x  control  15,312  treatment   8,220   <- missing",
               [f("Observed", "119,412 / 112,240", "7,172 fewer in treatment.", true), f("p", "< 10⁻⁴⁹", "Far beyond the 0.001 alarm.", true), f("Where", "app 8.2 only", "Slicing the ratio finds the cause.", true)]) },
        10: { type: "fail", info: "Primary shows +4.9% · INVALID (survivorship: low viewers missing from treatment)",
              caption: "If you ignored the alarm you would see +4.9% plays per user, much better than reality. It is an illusion: the treatment group lost its lightest viewers, so its average went up.",
              why: "SRM results are usually biased in a flattering direction, which is exactly why teams are tempted to ship them.", tip: "A flattering, false lift." },
        11: null, 12: null,
        13: { type: "fail", info: "Readout: no decision · crash fixed in 9.4.2 · test restarted on 21 Nov with a new salt",
              caption: "Your readout says there is no result: the split is broken by a crash on app 8.2. Engineering fixes the crash, and the test restarts with a new salt so the old assignment does not carry over.",
              why: "Restarting costs two weeks; shipping a fake +4.9% would cost far more.", tip: "No decision; fix and rerun." },
        14: null, 15: null
      } },
    { id: "peek", label: "Peeking: stopped early on day 3",
      note: "In this variant the PM checks the scorecard every morning. On day 3, with 48,000 users per arm, the lift shows +3.1% with p = 0.03, and the team stops the test and ships to everyone.",
      fix: "Decide the sample size and duration before starting, and decide only then. If early stopping is genuinely needed, use a sequential method (always-valid p-values, group sequential designs with alpha spending) that keeps the false-positive rate at 5% across many looks. Show the planned end date on the scorecard and grey out p-values before it. Keep a holdback for anything shipped early.",
      patch: {
        8: { at: 115 * H, info: "8 Nov 06:00 · day 3 · 48,000 users per arm with partial windows",
             caption: "On the morning of day 3 the PM opens the scorecard. About 48,000 users per arm have been exposed, many with only one or two days of data.",
             why: "Early data is mostly weekday heavy viewers and still full of novelty: not the population or the behaviour of the full test.", tip: "Day 3: a peek." },
        9: { info: "SRM ok · p = 0.62" },
        10: { type: "fail", info: "Day 3: +3.1%, p = 0.03 · team stops and ships to 100%",
              caption: "The scorecard shows +3.1% with p = 0.03. The team declares a win and ships autoplay to everyone, on every network.",
              why: "With daily looks, the chance that p dips below 0.05 at some point, even with no real effect, is far above 5%. And early effects are often inflated by novelty.", tip: "Stopped on a lucky dip.",
              decode: dec("looks:  day1 p=0.41  day2 p=0.09  day3 p=0.03  <- stopped\n(if it had run 14 days: +1.8%, CI [+0.9, +2.7])\n\nsimulated A/A with 14 daily looks: P(any p<0.05) ≈ 20 to 25%",
                [f("Day-3 estimate", "+3.1%", "Overstated: novelty plus noise.", true), f("Planned", "14 days", "Ignored.", true), f("Missed", "mobile data guardrail", "Not yet visible on day 3; shipped to mobile anyway.", true)]) },
        11: { type: "fail", info: "Guardrails not read · mobile data +4% ships to every mobile user",
              caption: "Nobody reads the guardrails properly because the test was stopped. Autoplay ships to mobile data users too, and complaints about data use start two weeks later.",
              why: "Stopping early skips the parts of the analysis that need time.", tip: "Harm shipped unseen." },
        12: null,
        13: { type: "fail", info: "Readout claims +3.1% · later holdback measures +1.5% overall and data complaints up",
              caption: "The roadmap cites +3.1%. Months later a holdback analysis finds about +1.5% overall, and support tickets about mobile data have risen.",
              why: "Overstated wins compound: the next quarter's plans are built on numbers that were never real.", tip: "The win shrinks later." }
      } },
    { id: "unit", label: "Wrong unit: randomised by device",
      note: "In this variant an engineer wires the flag to device_id instead of user_id, because the SDK's default unit is the device. Riya's phone hashes to treatment, her TV to control.",
      fix: "Randomise by the unit that carries the experience: the user (or household for a shared TV). Make the unit explicit in the experiment config, check it in review, and run analysis at the same unit. Here the test must be rerun with user-level assignment; the device-level result measures a diluted mix.",
      patch: {
        3: { info: "SDK hashes device_id 'd-a19f…' (phone) → bucket 1,384 · treatment",
             caption: "The SDK hashes Riya's phone's device ID rather than her user ID. The phone lands in treatment." },
        4: { info: "Phone: treatment. Next day her TV hashes to bucket 612: control",
             caption: "The next day her Android TV, a different device, hashes into control. Riya now sees autoplay on her phone and a still image on her TV.",
             why: "Many users live in both groups. The comparison is between devices, while behaviour belongs to people.", tip: "One person, both variants." },
        10: { type: "fail", info: "Primary: +0.7%, CI −0.3% to +1.7%, p = 0.17 · 'no effect' declared",
              caption: "With users spread across both arms, the measured lift shrinks to +0.7% and the interval includes zero. The team concludes autoplay does nothing.",
              why: "Contamination pulls the two groups' behaviour together and dilutes any real effect towards zero. A null result here says more about the design than the feature.", tip: "Diluted to nothing." },
        11: null, 12: null,
        13: { type: "fail", info: "Readout: 'no effect, drop the feature' · a real +1.8% win is thrown away",
              caption: "The readout recommends dropping autoplay. A real, valuable effect is discarded because of a one-word config mistake.",
              why: "Wrong-unit errors usually hide wins rather than inventing them, so they are rarely noticed.", tip: "A real win thrown away." },
        14: null, 15: null
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Rewrite this as a proper hypothesis with a primary metric, an expected effect and two guardrails: 'Let's see if a Continue Watching row at the top helps.'",
      hint1: "Change, direction, size, metric, population, window.",
      hint2: "What could get worse if more people resume shows?",
      solution: "Example: 'Moving the Continue Watching row to the top of the home screen for logged-in users in India will increase 7-day watch minutes per user by at least 1.5%, without reducing new-title starts per user by more than 1% or increasing app start time.' Primary: watch minutes per user over 7 days. Guardrails: new-title plays per user (discovery), app start time.",
      why: "A vague question produces a vague test. The hypothesis fixes what will be decided before any data appears." },
    { level: "Medium", task: "Baseline: 3.1 plays per user per week, standard deviation 4.2. (a) How many users per arm to detect +4% at α 0.05 and 80% power? (b) What happens to the number if you want +1%? (c) CUPED cuts variance by 40%: what is the new number for +4%?",
      hint1: "n ≈ 2 × (1.96 + 0.84)² × σ² / δ², with δ in plays.",
      hint2: "Halving δ quadruples n. Variance × 0.6 means n × 0.6.",
      solution: "(a) δ = 0.124; n ≈ 2 × 7.84 × 17.64 / 0.0154 ≈ 18,000 per arm. (b) δ = 0.031; four times smaller δ squared means 16 times more users: about 288,000 per arm. (c) 18,000 × 0.6 ≈ 10,800 per arm.",
      why: "Sample size intuition (inverse square of the effect) is a classic interview question and the reason small effects need big products." },
    { level: "Interview", task: "'Our experiment shows +1.8% plays per user, p = 0.001, but mobile data is up 4%. What do you recommend?' Answer in 60 seconds.",
      hint1: "Lead with the decision.",
      hint2: "Is there a version of the change that keeps the gain without the harm?",
      solution: "I would ship where there is no data cost and hold where there is. The primary effect is real and meaningful, roughly +1% to +3%, and it is strongest on TVs. The mobile data guardrail is breached by about 4%, above our +2% limit, on a segment where the plays gain is uncertain. So: ship autoplay on TV and on Wi-Fi, keep the still image on mobile data, keep a 5% holdback for eight weeks to confirm the effect lasts and check retention, and test a lighter mobile version such as a shorter, lower-bitrate trailer on Wi-Fi only.",
      why: "Interviewers look for decisions that weigh a primary win against a guardrail, not just a significance verdict." },
    { level: "Debug", task: "A new test shows control 50,210 users and treatment 47,980 on a 50/50 split, and treatment wins by 6%. A colleague says 'the split is close enough, ship it'. What do you do, step by step?",
      hint1: "Run the SRM test.",
      hint2: "Slice the ratio to find where users are missing.",
      solution: "1. Chi-square against 50/50: expected 49,095 each, χ² ≈ 2 × 1,115² / 49,095 ≈ 50.6, p ≈ 10⁻¹² — a clear SRM. 2. Do not read the 6%. 3. Slice the ratio by day, platform, app version, country and browser to find where treatment users are missing. 4. Look for a crash, a redirect, a bot filter or an exposure event defined differently in treatment. 5. Fix it, then rerun with a new salt.",
      why: "SRM is the most common reason an impressive experiment result is wrong." },
    { level: "Mini-project", task: "Mini-project 1 (every module builds on it): pick one change you would like to test on a streaming product you know (row order, thumbnails, notifications, trailers, onboarding). Write the experiment config like step 2: hypothesis, unit, eligibility, allocation, exposure event, primary metric, guardrails, sample size with your arithmetic, and duration.",
      hint1: "Start from the decision someone would make with the result.",
      hint2: "Your baseline mean and standard deviation can be estimates; say so.",
      solution: "No single answer. Send it to me in chat and I will review the unit, exposure point, metric choice and sizing. Module 3 sharpens the metric, Module 5 the design.",
      why: "A written experiment plan is the best interview artefact a product analyst can bring." }
  ];

  M.mistakes = [
    { m: "Comparing before and after a launch and calling it the effect.", fix: "Randomise at the same time; or use quasi-experimental methods when you cannot (Module 7)." },
    { m: "Reading metrics before checking the sample ratio.", fix: "SRM check first; any SRM blocks the readout." },
    { m: "Logging exposure at assignment, or differently in each arm.", fix: "Log exposure where variants differ, with identical code in both arms." },
    { m: "Stopping when the p-value first dips under 0.05.", fix: "Fixed horizon decided in advance, or a sequential method built for early looks." },
    { m: "Randomising by device or session for a user-level experience.", fix: "Randomise by user (or household); analyse at the same unit." },
    { m: "Picking the metric after seeing which one moved.", fix: "Pre-register one primary metric, guardrails and segments." },
    { m: "Reporting 'significant' without the size and range.", fix: "Lead with the lift and its confidence interval." },
    { m: "Using clicks on the changed element as the primary metric.", fix: "Use a user-level outcome that captures substitution, like total plays or watch time." }
  ];

  M.daily = [
    { p: "A PM asks 'is the new thumbnail test winning?' on day 2.", fix: "Show the SRM status and the planned end date, explain that early numbers are not decision-grade, and give a date for the readout." },
    { p: "Plays per user dropped 3% week on week and nobody ran a test.", fix: "That is diagnosis, not experimentation: check data quality first, then seasonality and content calendar, then segment by platform, app version and region (Module 4)." },
    { p: "Two teams want to test on the home screen at the same time.", fix: "Use separate salts so assignments are independent, check for interactions on the same surface, or put them in mutually exclusive layers if they change the same element." }
  ];

  M.spoken60 = "An A/B test is how a product team gets a causal answer: we randomly split users, show the change to one group, and compare an outcome that matters, so the only systematic difference is the change itself. I start from the decision and write a hypothesis with one primary metric, an expected effect and guardrails. I randomise at the user level with a deterministic hash of the user ID and an experiment salt, so people see one version on every device, and I log exposure only where the variants differ, identically in both arms. I size the test from the baseline variance and the minimum effect worth shipping, and run whole weeks. When it ends I check sample ratio mismatch first, then read the lift as a confidence interval, often tightened with CUPED, then guardrails and pre-planned segments. I never stop early on a lucky p-value unless I am using a sequential method. Then I write a readout with a recommendation, log the decision, and keep a holdback to see whether the effect lasts.";

  M.interview = [
    { q: "How would you design an experiment to test autoplay trailers on the home screen?",
      a: "Decision first: ship to all platforms or not. Hypothesis: muted autoplay raises 7-day plays per user by at least 2% without raising crashes, mobile data use or complaints. Unit: user, hashed with an experiment salt, so it is consistent across devices. Eligibility: logged-in users in India on supported apps, 20% allocation, 50/50. Exposure: when the hero renders, logged identically in both arms. Primary metric: plays per user in 7 days after first exposure; guardrails: crash rate, mobile MB per user, complaint rate, early cancellations. Size: from baseline mean and SD and a 2% MDE, about 72,000 per arm; run 14 days to cover two weekly cycles. Pre-register platform and network segments. Analysis: SRM check, difference in means with CI and CUPED, guardrails, then a decision with a holdback.",
      followUp: "Why not use banner click-through as the primary metric? (It rewards moving plays from other rows to the hero; total plays per user captures substitution.)" },
    { q: "What is a sample ratio mismatch and what do you do when you see one?",
      a: "It is when the observed split between groups differs from the designed split more than chance allows, tested with a chi-square test, usually alarming at p < 0.001. It means something removed or added users unevenly: a crash before logging, a redirect, bot filtering, exposure defined differently. I do not read the metrics, because the groups are no longer comparable. I slice the ratio by day, platform, app version and geography to find the cause, fix it, and rerun with a new salt.",
      followUp: "Can you just reweight the groups to fix it? (Not reliably: the missing users are not random, so reweighting by count does not remove the bias.)" },
    { q: "What is peeking and why is it a problem?",
      a: "Peeking is checking results repeatedly and stopping as soon as the p-value goes below 0.05. A p-value is valid for one look at the planned sample size; with many looks, the chance of a false positive across them rises well above 5%, to 20% or more with daily looks over a couple of weeks. Early estimates are also noisy and often inflated by novelty. The fix is a fixed horizon decided in advance, or a sequential testing method designed for continuous monitoring.",
      followUp: "When would you deliberately stop early? (A guardrail showing clear harm, using pre-agreed stopping rules; harm checks can be monitored continuously.)" },
    { q: "Explain CUPED in plain words.",
      a: "Much of the difference between users' outcomes is just who they are: heavy viewers watch a lot in both groups. CUPED uses a measurement taken before the experiment, such as each user's plays in the previous four weeks, to remove the part of the outcome it predicts. The adjusted metric has less variance, so the confidence interval is narrower with the same users, or you need fewer users for the same precision. Because the covariate is measured before assignment, it cannot be affected by the treatment, so the estimate stays unbiased.",
      followUp: "What if a user has no pre-period data (new users)? (Use a constant or a flag for missing, or another pre-period covariate; CUPED just helps less for them.)" },
    { q: "The primary metric is up but a guardrail is down. How do you decide?",
      a: "Quantify both in the same units of value if possible, and check whether the harm falls on a specific segment. Often a partial ship removes the harm while keeping most of the gain: here, autoplay on TV and Wi-Fi but not on mobile data. If the harm is to something critical, like crashes or trust, do not ship and iterate on the design. Record the trade-off and the reasoning in the decision log.",
      followUp: "Who should own guardrail thresholds? (Agreed in advance by product, engineering and the relevant owner, such as the mobile or support team.)" },
    { q: "Trap: 'The test was not significant, so the feature has no effect.' Agree?",
      a: "No. Not significant means we could not distinguish the effect from zero with this sample. Look at the confidence interval: if it is wide, say −1% to +3%, the test was underpowered and a meaningful effect is still possible. If it is narrow around zero, say −0.3% to +0.4%, we can say any effect is too small to matter. Also check the design: a wrong unit or diluted exposure pushes results towards zero.",
      followUp: "How would you report it? ('We could not detect an effect; the data rule out effects larger than +X%; to detect +1% we would need N users.')",
      trap: "The trap is treating absence of evidence as evidence of absence." }
  ];
})();
