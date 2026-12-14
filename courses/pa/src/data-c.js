/* ===== Module 1 steps 1-8 (part C). t is computed from ms and at. ===== */
(function () {
  var M = window.COURSE.modules.m1, S = M.steps, H = 3600000, MIN = 60000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  var CFG = "# experiments/autoplay-preview-v2.yaml  (E.G. platform-neutral)\nname: autoplay-preview-v2\nhypothesis: >\n  Playing a muted trailer in the home hero (instead of a still) will raise\n  7-day plays started per user by at least 2%, without raising crashes,\n  mobile data per user (> +2%) or 'too much autoplay' complaints.\nunit: user_id\nsalt: autoplay-preview-v2\neligibility: country == 'IN' and platform in ['android', 'android_tv', 'fire_tv']\nallocation: 20%            # of eligible users\nvariants:\n  control:   { buckets: [0, 999],    hero_mode: still }\n  treatment: { buckets: [1000, 1999], hero_mode: muted_autoplay }\nexposure_event: home_hero_rendered\nprimary_metric: plays_started_per_user_7d\nguardrails: [crash_rate, mobile_mb_per_user, autoplay_complaint_rate, cancel_rate_14d]\npower: { alpha: 0.05, power: 0.80, mde_relative: 0.02, baseline_mean: 3.1, baseline_sd: 4.2 }\nplanned_sample: 72,000 users per arm\nduration: 14 days (5 Nov 00:00 to 18 Nov 23:59 IST)\nsegments_preregistered: [platform_group, network_type]";
  M.code = CFG;

  S.push({
    n: 1, from: "pm", to: "you", type: "req", at: 0, ms: 1200, info: "Question: will a muted autoplay trailer in the home hero increase plays? · decision: roll out to all of India or not",
    caption: "On 3 November the home screen PM asks: if the hero banner plays a muted trailer instead of showing a still image, will people start more titles? The decision depends on it: build it properly for every platform, or drop it.",
    why: "An experiment starts with a decision, not a dashboard. Knowing what will be decided tells you which metric matters and how big an effect is worth detecting.",
    deep: "Turn the question into a falsifiable hypothesis: the change, the expected direction and size, the metric, the population and the time window. Ask what would make you not ship even if plays rise: more mobile data use for people on prepaid plans, more crashes on older TVs, complaints that autoplay is annoying. Those become guardrails. Also ask whether an experiment is even needed: a cheap, reversible, obviously good change may not deserve two weeks of traffic.",
    say: "I start from the decision the test informs, then write a hypothesis with one primary metric, an expected effect size and guardrails before any data is collected.",
    tip: "A decision that needs evidence.",
    decode: {
      parts: [{ name: "Question", share: 50, fields: [
        f("Change", "still image → muted autoplay trailer in the home hero", "One change at a time, so the result has one explanation."),
        f("Decision", "roll out to all of India, or not", "The reason for the test.", true),
        f("Owner", "home screen PM", "Owns the decision; you own the method and the readout.", true)
      ] }, { name: "Hypothesis", share: 50, fields: [
        f("Primary metric", "plays started per user, 7 days after first exposure", "Measures the outcome the business cares about, not just clicks on the banner."),
        f("Expected effect", "at least +2%", "Below that the engineering cost is not worth it, so it sets the MDE.", true),
        f("Guardrails", "crashes, mobile data, complaints, cancellations", "Things that must not get worse.")
      ] }],
      raw: "From: Home PM\nSubject: Autoplay in the hero?\n\nCompetitors autoplay trailers on the home screen. If we do it, do people actually\nstart more titles, or just get annoyed and burn their data? Need a yes/no for\nthe December roadmap."
    }
  });

  S.push({
    n: 2, from: "you", to: "flags", type: "write", at: 28 * H, ms: 2000, info: "Create experiment autoplay-preview-v2 · unit user_id · 20% of eligible, 50/50 · 72,000 per arm planned · 14 days",
    caption: "You write the experiment config: randomise by user, 20% of eligible Indian Android and TV users split evenly, one primary metric, four guardrails, and a plan of at least 72,000 users per arm over 14 days.",
    why: "Every choice here is made before seeing any data, which is what makes the result trustworthy. Changing the metric or the duration after looking is how teams fool themselves.",
    deep: "Sample size per arm for a difference in means ≈ 2 × (z₁₋α/₂ + z₁₋β)² × σ² / δ². With α 0.05 (z 1.96), power 80% (z 0.84), σ 4.2 plays and δ = 2% of 3.1 = 0.062 plays: 2 × 2.8² × 17.64 / 0.0038 ≈ 72,000 users per arm. Twenty per cent of about 1.2 million eligible weekly users reaches that within a week, but you run 14 days to cover two full weekly cycles (weekends look very different on a streaming app) and to let novelty settle. The unit is the user, not the session or device, because a viewer who sees the trailer on Monday carries that experience into Tuesday. The salt is the experiment's name, so this test's split is independent of other running tests.",
    say: "I size the test from the baseline variance and the smallest effect worth acting on, round the duration up to whole weeks, and randomise at the user level.",
    tip: "Every choice is fixed before data arrives.",
    decode: {
      parts: [{ name: "Design", share: 50, fields: [
        f("Unit", "user_id", "Consistent experience across sessions and devices."),
        f("Allocation", "20% of eligible · 50/50", "Leaves room for other tests and limits risk.", true),
        f("Buckets", "control 0-999 · treatment 1000-1999 of 10,000", "Each bucket is 0.01% of users.")
      ] }, { name: "Power", share: 50, fields: [
        f("Baseline", "3.1 plays/user/7d, sd 4.2", "From the last 4 weeks of the same population.", true),
        f("MDE", "2% relative (0.062 plays)", "The smallest effect worth shipping for."),
        f("Sample", "≈ 72,000 per arm", "At α 0.05 and 80% power. Fewer users means real 2% effects are often missed.", true),
        f("Duration", "14 days", "Two full weeks, whatever the count reaches.")
      ] }],
      raw: CFG
    }
  });

  S.push({
    n: 3, from: "app", to: "flags", type: "req", at: 57 * H + 31 * MIN, ms: 1, info: "Riya opens the app · SDK evaluates autoplay-preview-v2 locally: hash('autoplay-preview-v2:u0418827') mod 10,000 = 1,384",
    caption: "On 5 November at 20:31 Riya opens the app on her Android phone in Pune. The flag SDK, which already holds the experiment rules, hashes her user ID with the experiment's name and gets bucket 1,384 out of 10,000.",
    why: "No coin is tossed and nothing is stored. The same hash gives the same bucket on every device and every day, which is what keeps Riya's experience consistent.",
    deep: "Flag SDKs download rules (targeting, allocations, salts) and evaluate them locally in microseconds, so assignment adds no network call. Bucketing uses a good hash (for example SHA-256 or MurmurHash) of salt + unit ID, taken modulo the number of buckets. Eligibility is checked first: she is in India on Android, so she qualifies. Users outside the 20% (buckets 2,000 to 9,999) are not in the experiment at all and see the normal product. Logged-out users need a stable device ID, which is a reason many streaming apps test only logged-in users.",
    say: "Assignment is a deterministic hash of the experiment salt and the user ID, evaluated locally by the flag SDK.",
    tip: "Hash says bucket 1,384.",
    predict: { question: "Next morning Riya opens the app on her Android TV, logged in as the same user. Which variant does she get?",
      options: ["Treatment again: same salt, same user ID, same hash, same bucket", "A new random draw for the new device", "Control, to balance the groups"], answer: 0,
      explain: "The bucket is a pure function of the salt and the user ID. Any device that evaluates the same rules gets 1,384, so she sees autoplay everywhere. If the unit were the device, she could see both versions and the effect would be blurred (that is one of the replays)." },
    decode: {
      parts: [{ name: "Evaluation", share: 60, fields: [
        f("Eligible?", "country IN · platform android → yes", "Checked before bucketing.", true),
        f("Hash input", "'autoplay-preview-v2:u0418827'", "Salt + unit ID. A new salt reshuffles everyone for a new test."),
        f("Bucket", "1,384", "Illustrative value for this scene.", true)
      ] }, { name: "Speed", share: 40, fields: [
        f("Where", "on the device, in the SDK", "Rules were fetched at app start and cached."),
        f("Time", "< 1 ms", "No server round trip on the critical path.", true)
      ] }],
      raw: "# pseudo-code of what the SDK does\nh = sha256(b'autoplay-preview-v2:u0418827').hexdigest()\nbucket = int(h[:8], 16) % 10_000          # -> 1384\nif 0 <= bucket <= 999:      variant = 'control'\nelif 1000 <= bucket <= 1999: variant = 'treatment'\nelse:                        variant = None   # not in experiment"
    }
  });

  S.push({
    n: 4, from: "flags", to: "app", type: "resp", ms: 1, info: "variant = treatment · hero_mode = muted_autoplay · nothing logged yet",
    caption: "Bucket 1,384 falls in 1,000 to 1,999, so Riya is in the treatment group: hero_mode = muted_autoplay. Nothing is logged yet, because she has not reached the home screen's hero.",
    why: "Being assigned is not the same as being exposed. Riya might go straight to 'Continue watching' from a notification and never see the hero.",
    deep: "Many platforms log an 'assignment' event at evaluation time and a separate 'exposure' (or trigger) event at the point of difference. Analysing everyone assigned, including people who never reached the home hero, adds users who could not possibly be affected and dilutes the effect, so the test needs far more users. Analysing only exposed users is called triggered analysis; it is valid as long as the trigger is logged the same way in both variants.",
    say: "Assignment happens early; exposure is logged only at the point where the variants actually differ, identically in both groups.",
    tip: "Assigned to treatment. Not exposed yet.",
    decode: {
      parts: [{ name: "Result", share: 100, fields: [
        f("Variant", "treatment", "Muted autoplay trailer in the hero.", true),
        f("Parameters", "hero_mode = muted_autoplay", "The app reads a parameter, not the experiment name, so the code can ship before the test starts."),
        f("Logged", "nothing yet", "Exposure waits until the hero is on screen.")
      ] }],
      raw: "flags.getVariant('autoplay-preview-v2', user)  ->  { variant: 'treatment', params: { hero_mode: 'muted_autoplay' } }"
    }
  });

  S.push({
    n: 5, from: "app", to: "coll", type: "write", ms: 2100, info: "Exposure event home_hero_rendered · variant treatment · first exposure for this user",
    caption: "Riya lands on the home screen and the hero renders with the Monsoon Files trailer playing silently. Only now does the app send an exposure event: user u0418827 saw autoplay-preview-v2 as treatment, at 20:31:04.",
    why: "From this moment Riya counts in the experiment, and her 7-day metric window starts. Control users get exactly the same event when their still image renders.",
    deep: "The exposure event carries the experiment, variant, user, timestamp and context (platform, app version, network type). Its definition must be identical in both arms: if treatment logged on 'trailer started' but control on 'image shown', a trailer that fails to load would remove users from treatment only, creating bias and an SRM. Events go through the collector to Kafka and on to the warehouse (your Kafka course follows that path).",
    say: "The exposure event fires when the hero renders, in both variants, and starts each user's metric window.",
    tip: "Exposed: the trailer is on screen.",
    decode: {
      parts: [{ name: "Event", share: 100, fields: [
        f("event", "home_hero_rendered", "The trigger defined in the config."),
        f("experiment / variant", "autoplay-preview-v2 / treatment", "Logged with the event so analysis needs no lookup."),
        f("network", "4g", "Pre-registered segment and needed for the mobile data guardrail.", true),
        f("ts", "2026-11-05T20:31:04.120+05:30", "Starts her 7-day window: 5 to 12 Nov.", true)
      ] }],
      raw: "{\n  \"event\": \"home_hero_rendered\",\n  \"user_id\": \"u0418827\",\n  \"experiment\": \"autoplay-preview-v2\",\n  \"variant\": \"treatment\",\n  \"hero_title_id\": \"T-MONSOON-FILES\",\n  \"platform\": \"android\",\n  \"app_version\": \"9.4.1\",\n  \"network\": \"4g\",\n  \"ts\": \"2026-11-05T20:31:04.120+05:30\"\n}"
    }
  });

  S.push({
    n: 6, from: "app", to: "coll", type: "write", ms: 41000, info: "41 s later: play_started · Monsoon Files S1E1 · from the hero",
    caption: "Forty-one seconds later Riya taps the hero and starts episode 1 of Monsoon Files. The app logs play_started, the event the primary metric counts.",
    why: "This play counts towards Riya's 7-day plays whether it started from the hero or anywhere else. The metric is about her total behaviour, not credit for the banner.",
    deep: "Measuring all plays per user, rather than plays from the hero only, captures substitution: if autoplay just moves plays from the 'Continue watching' row to the hero, hero plays rise but total plays do not. Banner click-through would be a misleading primary metric for the same reason. Plays from the hero can still be a diagnostic secondary metric to explain how the effect happened.",
    say: "The primary metric counts all plays per exposed user in a fixed window, so moving plays from one row to another is not mistaken for growth.",
    tip: "A play: what the metric counts.",
    decode: {
      parts: [{ name: "Event", share: 100, fields: [
        f("event", "play_started", "Counted in plays_started_per_user_7d."),
        f("source", "home_hero", "Diagnostic only; the primary metric counts every source.", true),
        f("title", "Monsoon Files · S1E1", "Fictional title.", true)
      ] }],
      raw: "{ \"event\": \"play_started\", \"user_id\": \"u0418827\", \"title_id\": \"T-MONSOON-FILES\",\n  \"episode\": \"S1E1\", \"source\": \"home_hero\", \"ts\": \"2026-11-05T20:31:45.300+05:30\" }"
    }
  });

  S.push({
    n: 7, from: "coll", to: "wh", type: "write", ms: 95000, info: "Events land in the warehouse (via Kafka) · exposures table and play_events table · about 95 s later",
    caption: "Both events travel through the collector and Kafka into the warehouse, where they land in an exposures table and a play events table about a minute and a half later.",
    why: "Experiment analysis is a warehouse job: join exposures to outcome events per user. If either table loses events for one variant, the comparison is biased.",
    deep: "A good setup records first exposure per user and experiment (the earliest timestamp), keeps late events from offline devices, and deduplicates by event ID. Data quality checks on event volume by variant and app version catch logging bugs early. Many platforms run this analysis directly on your warehouse (warehouse-native experimentation), so metrics use the same definitions as your dashboards.",
    say: "Exposures and outcome events are joined in the warehouse per user, using first exposure time to start each user's window.",
    tip: "Both events in the warehouse.",
    decode: {
      parts: [{ name: "Tables", share: 100, fields: [
        f("analytics.exposures", "one row per exposure event", "First exposure per user is what analysis uses.", true),
        f("analytics.play_events", "one row per play", "About 4.2 M a day across the app.", true),
        f("Latency", "≈ 95 s", "Fine: this analysis is daily, not real time.", true)
      ] }],
      raw: "select user_id, variant, min(ts) as first_exposure\nfrom analytics.exposures\nwhere experiment = 'autoplay-preview-v2'\ngroup by 1, 2;"
    }
  });

  S.push({
    n: 8, from: "wh", to: "stats", type: "hit", at: 379 * H, ms: 48000, info: "19 Nov 06:00 · day 14 complete · per-user 7-day plays for 238,500 exposed users + their pre-period plays",
    caption: "On 19 November, after the planned 14 days, the stats engine pulls one row per exposed user: variant, plays in the 7 days after first exposure, and plays in the 4 weeks before the test started.",
    why: "One row per randomisation unit is the right shape for the analysis: the unit of analysis must match the unit of randomisation.",
    deep: "Users exposed late in the test (after 12 November) do not have a full 7-day window yet; either wait, or analyse only users with complete windows, as here. The pre-period column is for CUPED. Analysing per play or per session while randomising per user would treat a heavy viewer's 40 plays as 40 independent observations and make the uncertainty look far smaller than it is.",
    say: "I aggregate to one row per user with complete outcome windows, plus a pre-period covariate for variance reduction.",
    tip: "One row per user, ready to compare.",
    decode: {
      parts: [{ name: "Dataset", share: 100, fields: [
        f("Rows", "238,500 exposed users with full 7-day windows", "Above the 72,000 per arm planned.", true),
        f("Columns", "user_id, variant, plays_7d, plays_pre_28d", "Outcome and covariate."),
        f("Unit", "user", "Same as the randomisation unit.")
      ] }],
      raw: "with exp as (\n  select user_id, variant, min(ts) as t0\n  from analytics.exposures where experiment = 'autoplay-preview-v2'\n  group by 1, 2\n  having min(ts) < '2026-11-12'\n)\nselect e.user_id, e.variant,\n  count_if(p.ts >= e.t0 and p.ts < e.t0 + interval '7 days') as plays_7d,\n  count_if(p.ts >= '2026-10-08' and p.ts < '2026-11-05')    as plays_pre_28d\nfrom exp e left join analytics.play_events p using (user_id)\ngroup by 1, 2;"
    }
  });
})();
