/* ===== Module 1 steps 9-15 (part D) ===== */
(function () {
  var M = window.COURSE.modules.m1, S = M.steps, H = 3600000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 9, from: "stats", to: "dash", type: "write", ms: 200, info: "SRM check: control 119,412 vs treatment 119,088 · chi-square 0.44 · p = 0.51 · split healthy",
    caption: "Before looking at any result, the engine checks the split: 119,412 users in control and 119,088 in treatment, against a planned 50/50. A chi-square test gives p = 0.51, so the split is consistent with chance.",
    why: "If the groups are not the size the design says, something removed users unevenly (a crash, a logging bug), and every metric comparison is suspect. The SRM check is the first gate.",
    deep: "Sample ratio mismatch is tested with a chi-square goodness-of-fit test against the planned allocation. Here expected = 119,250 each; χ² = (162² + 162²) / 119,250 ≈ 0.44 with 1 degree of freedom, p ≈ 0.51. Platforms usually alarm at p < 0.001 because with hundreds of tests a stricter threshold avoids false alarms, and a real SRM is typically extreme (p like 10⁻²⁰). Common causes: a variant crashes before logging exposure, bots filtered unevenly, redirects, or exposure defined differently per arm.",
    say: "First I check for sample ratio mismatch; only with a healthy split do I read the metrics.",
    tip: "The split is healthy.",
    predict: { question: "Control has 119,412 users and treatment 119,088, a gap of 324 on a planned 50/50 split. Is that a problem?",
      options: ["Yes, treatment lost 324 users, so the test is broken", "No: a chi-square test gives p ≈ 0.5, a gap this size happens by chance", "Cannot tell without the metric results"], answer: 1,
      explain: "Random assignment never splits exactly evenly. With about 238,500 users the standard deviation of one group's count is about 244, so a 162-user deviation from the expected 119,250 is ordinary. An SRM looks like thousands of missing users and a p-value near zero, as in the SRM replay." },
    decode: {
      parts: [{ name: "SRM test", share: 100, fields: [
        f("Observed", "119,412 / 119,088", "Exposed users with full windows per arm.", true),
        f("Expected", "119,250 / 119,250", "50/50 of the total."),
        f("χ², p", "0.44, 0.51", "Alarm threshold is p < 0.001.", true),
        f("Verdict", "healthy, proceed", "Results can now be read.")
      ] }],
      raw: "from scipy.stats import chisquare\nchisquare([119412, 119088])\n# Power_divergenceResult(statistic=0.44, pvalue=0.51)"
    }
  });

  S.push({
    n: 10, from: "stats", to: "dash", type: "write", ms: 900, info: "Primary: 3.100 → 3.156 plays/user/7d · +1.8% · 95% CI +0.7% to +2.9% · p = 0.001 · CUPED CI +0.9% to +2.7%",
    caption: "Treatment users started 3.156 titles in their first 7 days against 3.100 in control: +1.8%. The 95% confidence interval runs from +0.7% to +2.9%, and p = 0.001. Using each user's past viewing (CUPED) narrows the interval to +0.9% to +2.7%.",
    why: "The interval is the result, not the p-value: the effect is very likely positive and probably between about 1% and 3%, slightly below the 2% the PM hoped for.",
    deep: "Difference in means: 0.056 plays. Standard error ≈ 4.2 × √(2 / 119,250) ≈ 0.0172, so 95% CI = 0.056 ± 0.034, or +0.7% to +2.9% relative; z ≈ 3.3, p ≈ 0.001. CUPED regresses the outcome on the pre-period metric: Y_adj = Y − θ (X − mean X), θ = cov(Y, X) / var(X). Because past viewing explains much of the variation between users, variance falls by about 38% here, the interval shrinks, and you could have reached the same precision with fewer users. CUPED does not change what is being estimated, only the noise.",
    say: "Plays per user rose 1.8% with a 95% interval of roughly +1% to +3%; CUPED tightened it using pre-period behaviour.",
    tip: "+1.8%, interval about +1% to +3%.",
    decode: {
      parts: [{ name: "Raw", share: 50, fields: [
        f("Control mean", "3.100", "Plays started in 7 days after first exposure.", true),
        f("Treatment mean", "3.156", "Same window and definition as control.", true),
        f("Lift", "+1.8% · CI [+0.7%, +2.9%] · p 0.001", "Welch's t-test; at this sample size the same as a z-test.", true)
      ] }, { name: "CUPED", share: 50, fields: [
        f("Covariate", "plays in 28 days before the test", "Measured before assignment, so the variant cannot affect it."),
        f("Variance cut", "≈ 38%", "Typical 20 to 50% for engagement metrics.", true),
        f("Lift", "+1.8% · CI [+0.9%, +2.7%]", "Same estimate, less noise.", true)
      ] }],
      raw: "diff  = 3.156 - 3.100 = 0.056\nse    = 4.2 * sqrt(2 / 119250) = 0.0172\nci95  = 0.056 ± 1.96 * 0.0172 = [0.022, 0.090]  ->  [+0.7%, +2.9%]\nz     = 3.26   p = 0.001\n\ncuped: theta = cov(y, x) / var(x);  y_adj = y - theta * (x - x.mean())\n       se_adj = 0.0135  ->  ci95 [+0.9%, +2.7%]"
    }
  });

  S.push({
    n: 11, from: "stats", to: "dash", type: "write", ms: 600, info: "Guardrails: crash rate 0.21% vs 0.21% (flat) · complaints flat · 14-day cancels flat · mobile data/user +4.1% (CI +3.2% to +5.0%) BREACH",
    caption: "Three guardrails are flat. One is not: on mobile networks, treatment users use 4.1% more data per user, above the +2% limit set in advance. Trailers that start by themselves cost data.",
    why: "A winning primary metric does not end the analysis. For viewers on prepaid mobile data, burning data unasked is a real cost that the plays metric cannot see.",
    deep: "Guardrails protect the user and the business from side effects. They are tested with the same method, usually with a pre-agreed threshold of harm rather than a significance test alone. Here the guardrail is clearly breached. Breaches often point to a variant of the design rather than a dead end: autoplay only on Wi-Fi and TVs would avoid it. Testing many metrics also raises false-positive risk, which is why the primary metric and guardrails were named in advance.",
    say: "Primary up, three guardrails flat, mobile data guardrail breached at +4.1%, so the decision cannot be a simple full rollout.",
    tip: "One guardrail breached: mobile data.",
    decode: {
      parts: [{ name: "Guardrails", share: 100, fields: [
        f("Crash rate", "0.21% vs 0.21%", "Flat.", true),
        f("Autoplay complaints", "0.02% vs 0.02% of users", "Flat.", true),
        f("14-day cancellations", "no detectable change", "Too early to see churn properly; the holdback will.", true),
        f("Mobile MB per user", "+4.1% · CI [+3.2%, +5.0%]", "Over the +2% limit: breach.", true)
      ] }],
      raw: "metric                   control   treatment  delta    ci95              limit   status\ncrash_rate               0.21%     0.21%      +0.0pp   [-0.02, +0.02]pp  +0.05pp ok\nautoplay_complaint_rate  0.02%     0.02%      +0.0pp   [-0.01, +0.01]pp  +0.02pp ok\ncancel_rate_14d          1.10%     1.12%      +0.02pp  [-0.06, +0.10]pp  +0.20pp ok\nmobile_mb_per_user       912       949        +4.1%    [+3.2%, +5.0%]    +2.0%   BREACH"
    }
  });

  S.push({
    n: 12, from: "dash", to: "you", type: "hit", ms: 900000, info: "You read the scorecard and the pre-registered segments: TV +2.6% (CI +1.3% to +3.9%) · mobile +1.2% (CI −0.2% to +2.6%)",
    caption: "You open the scorecard and the two segments you named in advance. On TVs the lift is +2.6%, clearly positive. On phones it is +1.2% with an interval that includes zero, and that is also where the extra data use is.",
    why: "Pre-registered segments are evidence; segments found by slicing until something looks good are not. The platform split was in the plan because autoplay behaves differently on a TV and a phone.",
    deep: "Segment results have wider intervals (fewer users each) and, if you look at many, some will look significant by chance. Treat unplanned segments as ideas for the next test. Also check novelty: compare the effect in week 1 and week 2. Here TV is +2.8% then +2.4%, a small fade, which is one reason for a holdback.",
    say: "In the pre-registered segments the effect is strongest on TV and uncertain on mobile, where the data guardrail also breaches.",
    tip: "TV wins clearly; mobile is unclear.",
    decode: {
      parts: [{ name: "Segments", share: 100, fields: [
        f("TV (Android TV, Fire TV)", "+2.6% · CI [+1.3%, +3.9%]", "Big screen, no data cost: the trailer helps.", true),
        f("Mobile", "+1.2% · CI [−0.2%, +2.6%]", "Might be zero; and costs data.", true),
        f("Week 1 vs week 2 (TV)", "+2.8% then +2.4%", "Slight novelty fade.", true)
      ] }],
      raw: "segment   n_control  n_treat   lift    ci95\nTV        41,820     41,705    +2.6%   [+1.3%, +3.9%]\nmobile    77,592     77,383    +1.2%   [-0.2%, +2.6%]"
    }
  });

  S.push({
    n: 13, from: "you", to: "pm", type: "resp", ms: 3600000, info: "Readout: ship autoplay on TV and on Wi-Fi; not on mobile data · keep a 5% holdback for 8 weeks",
    caption: "You send a one-page readout: the change works, about +1.8% plays overall and +2.6% on TV, but on mobile data it costs 4% more data for an uncertain gain. Recommendation: ship on TVs and on Wi-Fi, not on mobile data, and keep 5% of users without it for eight weeks to check the effect lasts.",
    why: "A readout is a decision with its evidence and its limits. Leading with the recommendation, then the interval, then the caveat, is what lets a PM act on it in five minutes.",
    deep: "A good readout has: the decision asked for, the recommendation, the primary result as an interval, guardrails, the trustworthiness checks (SRM, data quality, duration met), segments that were planned, what is still unknown (long-term retention), and the next test (autoplay on mobile Wi-Fi only, or a shorter trailer). Avoid 'significant' as the headline; say the size of the effect and the range.",
    say: "Recommend shipping on TV and Wi-Fi, not on mobile data, with a 5% eight-week holdback, because plays rise about 1.8% while mobile data use breaches its guardrail.",
    tip: "Decision, evidence, limits.",
    decode: {
      parts: [{ name: "Readout", share: 100, fields: [
        f("Recommendation", "ship on TV + Wi-Fi; not on mobile data", "Captures most of the gain, avoids the harm."),
        f("Evidence", "+1.8% [+0.9%, +2.7%] CUPED · TV +2.6%", "Size and range, not just 'significant'.", true),
        f("Checks", "SRM ok · 14 days · 2 weekly cycles", "Why the result can be trusted."),
        f("Unknown", "long-term retention", "The holdback answers it.")
      ] }],
      raw: "READOUT · autoplay-preview-v2 · 19 Nov\nDecision asked: roll out muted autoplay in the home hero?\nRecommendation: YES on TV and on Wi-Fi; NO on mobile data. Keep a 5% holdback for 8 weeks.\nPrimary: plays/user/7d +1.8% (95% CI +0.9% to +2.7%, CUPED). TV +2.6%, mobile +1.2% (CI includes 0).\nGuardrails: crashes, complaints, cancels flat. Mobile data +4.1% (limit +2%).\nTrust: SRM p=0.51, ran 14 days as planned, exposure logged at hero render in both arms.\nNext: test a 15-second trailer on mobile Wi-Fi only."
    }
  });

  S.push({
    n: 14, from: "pm", to: "log", type: "write", ms: 600000, info: "Decision logged: SHIP (TV + Wi-Fi) · holdback 5% until 14 Jan · readout and config attached",
    caption: "The PM accepts the recommendation and records it in the decision log with the readout, the config and the planned holdback end date of 14 January.",
    why: "A decision log turns individual tests into institutional memory: what was tried, what it did, what was decided and why, so the team does not re-run the same test next year.",
    deep: "Good programmes review experiments in a regular forum, keep a searchable log, and occasionally re-test old winners. Over many tests the log also shows the team's real hit rate (often only a minority of ideas win), which is a useful reality check for roadmaps. The holdback group is a small long-running control that measures whether the effect persists, and the combined effect of many shipped changes.",
    say: "Every decision is logged with its readout and config, and long-term effects are measured with a holdback.",
    tip: "Recorded, with a holdback.",
    decode: {
      parts: [{ name: "Entry", share: 100, fields: [
        f("Decision", "SHIP on TV and Wi-Fi", "Partial ship is a common, healthy outcome."),
        f("Holdback", "5% of eligible users until 14 Jan", "Measures persistence and retention.", true),
        f("Links", "config · readout · scorecard", "So anyone can audit it later.")
      ] }],
      raw: "decision_log/2026-11-19-autoplay-preview-v2.md\nstatus: shipped_partial\nscope: android_tv, fire_tv, android on wifi\nholdback: 5% until 2027-01-14\nowner: Home PM · analyst: you"
    }
  });

  S.push({
    n: 15, from: "log", to: "flags", type: "req", ms: 120000, info: "Rollout: hero_mode = muted_autoplay for TV and Wi-Fi · 95% of eligible users · holdback 5% stays on still",
    caption: "The flag is updated: 95% of eligible users get autoplay on TVs and on Wi-Fi, 5% stay on the still image as the holdback, and mobile-data sessions keep the still image. Riya will see the trailer at home on Wi-Fi, but not on her commute.",
    why: "Shipping through the same flag means the rollout is instant and reversible, and the holdback is measured with the same assignment machinery as the test.",
    deep: "Recap: 15 steps. A decision became a hypothesis with one primary metric and guardrails; a power calculation set the size and duration; a hash assigned users stably; exposure was logged where the variants differ; a 14-day dataset was checked for SRM, read as an interval with CUPED, checked against guardrails and planned segments; a readout led to a partial ship and a holdback. Every later module zooms into one part.",
    say: "The result shipped through the flag with a holdback, so it is reversible and its long-term effect stays measurable.",
    tip: "Shipped, reversibly, with a holdback.",
    decode: {
      parts: [{ name: "Rollout", share: 100, fields: [
        f("Rule", "platform TV or network wifi → muted_autoplay", "The partial ship from the readout."),
        f("Holdback", "5% → still", "Same salt family keeps it stable.", true),
        f("Rollback", "one config change", "No app release needed.")
      ] }],
      raw: "flag: hero_mode\nrules:\n  - if: experiment_holdback('autoplay-holdback', 5%)   -> still\n  - if: platform in [android_tv, fire_tv] or network == 'wifi' -> muted_autoplay\n  - else -> still"
    }
  });
})();
