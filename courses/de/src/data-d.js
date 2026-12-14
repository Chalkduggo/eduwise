/* ===== Module 1 steps 8-14 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps, MIN = 60000, H = 3600000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 8, from: "spark", to: "lake", type: "write", ms: 21 * MIN, info: "Write silver · dedupe 1.1 M · 310.9 M clean events",
    caption: "The job cleans the day: removes 1.1 million duplicate events by event_id, drops test devices, fixes types, adds the India-time date, and writes the result to the silver layer.",
    why: "Silver is the single cleaned version of each event that everyone builds on. Doing the cleaning once, in one place, stops five teams from cleaning it five slightly different ways.",
    deep: "Typical silver work: deduplicate (keep one row per event_id; duplicates come from at-least-once delivery and device retries), conform types (strings to timestamps), standardise (UTC to IST, codes to agreed values), filter (internal test accounts, bots), and flag rather than drop suspicious rows. The day is written by overwriting the dt=2026-11-18 partition, so a rerun replaces it instead of adding to it. That property, same input, same output, no matter how many times it runs, is idempotency.",
    say: "Silver is deduplicated and conformed once, written as an idempotent partition overwrite.",
    tip: "Transform: bronze → silver (clean, deduped).",
    decode: {
      parts: [{ name: "Cleaning", share: 55, fields: [
        f("Duplicates removed", "1.1 M (0.35%)", "Same event_id seen more than once: keep the first by ingest time.", true),
        f("Test devices dropped", "0.4 M", "Internal QA TVs, flagged by a device list.", true),
        f("Time fixed", "event_date_ist", "Business days are in India time: 00:10 IST on the 19th is still 18:40 UTC on the 18th, so dates must be cut in IST, not UTC.")
      ] }, { name: "Write", share: 45, fields: [
        f("Target", "silver.play_events, dt=2026-11-18", "One partition for the day.", true),
        f("Mode", "overwrite partition", "Rerun safe: replaces the day, never adds a second copy."),
        f("Rows", "310.9 M", "312.4 M minus duplicates and test devices.", true)
      ] }],
      raw: "INSERT OVERWRITE silver.play_events PARTITION (dt = '2026-11-18')\nSELECT event_id, event_type, user_id, content_id,\n       event_time,\n       to_date(from_utc_timestamp(event_time, 'Asia/Kolkata')) AS event_date_ist,\n       position_s, device.type AS device_type, device.app_version\n  FROM (SELECT *, row_number() OVER (PARTITION BY event_id ORDER BY ingest_time) AS rn\n          FROM bronze.play_events\n         WHERE dt = '2026-11-18'\n           AND device.id NOT IN (SELECT id FROM ref.test_devices))\n WHERE rn = 1;"
    }
  });

  S.push({
    n: 9, from: "spark", to: "wh", type: "write", ms: 28 * MIN, info: "Build gold fact_viewing_session · 11.2 M sessions · overwrite day",
    caption: "Events become business facts. The job stitches each viewer's play, heartbeat and stop events into viewing sessions (our viewer: one 47-minute session), joins the title and the subscription plan, and replaces 18 November in the gold table.",
    why: "Nobody wants to count heartbeats. Analysts want 'sessions', 'minutes watched', 'by title', 'by plan'. Gold is shaped for the questions the business actually asks.",
    deep: "Gold is the modelled, business-ready layer, usually a star schema (Module 4): a fact table of measurable events at a clear grain (here one row per viewing session), surrounded by dimension tables that describe them (dim_title, dim_subscription, dim_date). Sessionising means grouping a user's events on the same title into one session, ending it at a stop event or after a gap (E.G. 30 minutes of silence). The joins use yesterday's extracted subscriptions from step 6. Writing with a partition overwrite (or DELETE plus INSERT in one transaction, or a MERGE on session_id) keeps the step idempotent.",
    say: "Gold is a fact at an explicit grain plus conformed dimensions, written idempotently per day.",
    tip: "Transform: silver → gold (modelled for the business).",
    predict: { question: "At 61% the job loses a worker and fails. The orchestrator retries the whole task. This step overwrites the day's partition. After the retry succeeds, how many copies of our viewer's session are in gold?",
      options: ["Two: one from the failed attempt, one from the retry", "One: the retry replaces the whole day, including anything the failed attempt wrote", "Zero: the failed attempt deletes the day"], answer: 1,
      explain: "Overwrite is idempotent: the final state depends only on the input, not on how many attempts it took. If this step used a plain INSERT (append), the half-finished attempt's rows would stay and the retry would add them again. Replay 'Retry appends twice' under What breaks to watch exactly that." },
    decode: {
      parts: [{ name: "Our viewer's row", share: 45, fields: [
        f("session_id", "s_88412_20261118_1445", "Built from user, date and start time, so a rerun creates the same id.", true),
        f("title", "Monsoon Files S1 E3", "From dim_title.", true),
        f("watch_minutes", "47", "From 47 heartbeats, one per minute played.", true),
        f("plan", "Premium (₹299/month)", "From the subscription extract.", true)
      ] }, { name: "The table", share: 55, fields: [
        f("Grain", "one row per viewing session", "Always state the grain first. Mixing grains is how numbers double."),
        f("Rows for the day", "11.2 M", "310.9 M events collapse into sessions.", true),
        f("Write mode", "overwrite partition dt", "Same as silver: rerun safe.")
      ] }],
      raw: "INSERT OVERWRITE gold.fact_viewing_session PARTITION (dt = '2026-11-18')\nSELECT s.session_id, s.user_id, t.title_key, p.plan_key,\n       s.started_at_ist, s.watch_minutes, s.device_type\n  FROM sessionised_events s                   -- play/heartbeat/stop → sessions\n  JOIN gold.dim_title        t ON t.content_id = s.content_id\n  LEFT JOIN gold.dim_subscription p ON p.user_id = s.user_id AND p.is_current;\n\n-- our row:\n-- s_88412_20261118_1445 | u_88412 | T-MONSOON-S1E3 | PREMIUM | 20:15 | 47 | smart_tv"
    }
  });

  S.push({
    n: 10, from: "wh", to: "spark", type: "resp", ms: 90000, info: "Quality checks: 14 of 14 pass",
    caption: "Before anyone sees the data, 14 checks run on the new gold day: is session_id unique, is title never null, is the row count within the normal range for a Wednesday, did data arrive for every hour?",
    why: "A pipeline that runs without errors can still produce wrong numbers. Checks turn 'it ran' into 'it is right', and they run here, between building and publishing, so bad data stops before a dashboard.",
    deep: "Quality checks (dbt tests, Great Expectations, Soda, or plain SQL assertions) come in a few families: schema (columns and types as expected), validity (not null, accepted values, no negative minutes), uniqueness (one row per grain key), volume (row count close to the last 7 same weekdays), freshness (latest event recent enough) and reconciliation (gold minutes match silver heartbeats). A failing blocking check stops the DAG before refresh_bi and pages the on-call engineer: a late dashboard is better than a wrong one.",
    say: "I put blocking tests between build and publish: uniqueness on the grain, null and range checks, volume against history, and freshness.",
    tip: "Quality gate: build, test, then publish.",
    decode: {
      parts: [{ name: "Checks (sample)", share: 60, fields: [
        f("unique(session_id)", "PASS · 0 duplicates", "One row per grain key: the check that catches double counting."),
        f("not_null(title_key)", "PASS · 0 nulls", "A null here usually means an upstream field was renamed."),
        f("row_count vs last 7 Wednesdays", "PASS · 11.2 M, normal range 10.1 to 12.4 M", "Catches missing hours and doubled loads.", true),
        f("hours with data", "PASS · 24 of 24", "Catches a stalled stream for one hour.", true)
      ] }, { name: "Policy", share: 40, fields: [
        f("On failure", "stop DAG, page on-call", "Do not refresh the dashboard with suspect data."),
        f("Time", "about 90 s", "Cheap compared with a wrong number in a leadership meeting.", true)
      ] }],
      raw: "-- unique(session_id): must return 0 rows\nSELECT session_id, count(*) FROM gold.fact_viewing_session\n WHERE dt = '2026-11-18' GROUP BY session_id HAVING count(*) > 1;\n\n-- volume vs history\nSELECT count(*) BETWEEN 0.85 * avg_7 AND 1.15 * avg_7 AS ok\n  FROM gold.fact_viewing_session, (SELECT avg(n) AS avg_7 FROM ops.daily_counts\n        WHERE table_name = 'fact_viewing_session' AND weekday = 'Wed' LIMIT 7)\n WHERE dt = '2026-11-18';\n\n14 passed, 0 warned, 0 failed"
    }
  });

  S.push({
    n: 11, from: "spark", to: "orch", type: "resp", ms: 200, info: "03:14 · all tasks success · SLA 06:00 met",
    caption: "The job reports success. At 03:14 the orchestrator marks the run for 18 November green, records how long each task took, and moves on to the dashboard refresh.",
    why: "Every run leaves a record: which date, which code version, how many rows, how long. When a number is questioned next month, this is where you start.",
    deep: "The SLA (service level agreement, here an internal promise) is 'yesterday's data in the dashboard by 06:00'. The orchestrator alerts if a run fails, and freshness monitors alert if the data is late even when nothing failed (for example, the DAG never started). Recording the row counts and the code version per run is the beginning of observability and lineage (which table was built from which, by which run), Module 8.",
    say: "I alert on freshness against the SLA, not only on task failure, because a pipeline that silently never ran raises no error.",
    tip: "Run recorded, SLA met.",
    decode: {
      parts: [{ name: "Run record", share: 60, fields: [
        f("Run", "daily_watch_time · ds 2026-11-18", "One row in the orchestrator's history.", true),
        f("Duration", "02:00 → 03:14 (74 min)", "Includes 40 s read, 21 min silver, 28 min gold, 90 s checks.", true),
        f("Attempts", "1", "No retries needed tonight.", true)
      ] }, { name: "Promise", share: 40, fields: [
        f("SLA", "dashboard fresh by 06:00 IST", "Agreed with the content team.", true),
        f("Headroom", "2 h 46 min", "Room for a retry or a slow night.", true)
      ] }],
      raw: "[2026-11-19 03:14:09 IST] DagRun daily_watch_time @ 2026-11-18: success\n  extract_subscriptions  success  1m35s  rows=41208\n  build_silver           success  21m02s rows=310.9M\n  build_gold             success  28m11s rows=11.2M\n  quality_checks         success  1m30s  14/14\n  refresh_bi             queued   (scheduled 05:30)"
    }
  });

  S.push({
    n: 12, from: "wh", to: "bi", type: "hit", at: 9 * H + 15 * MIN, ms: 40000, info: "05:30 · refresh agg_watch_daily · 1,480 rows for the day",
    caption: "At 05:30 the dashboard's dataset refreshes. It does not load 11.2 million sessions: it loads a small daily aggregate, watch minutes and viewers per title, plan and device.",
    why: "Dashboards should read small, pre-shaped tables. Summing 11 million rows every time someone opens a chart is slow and expensive; summing them once at 05:30 is not.",
    deep: "Serving is the last stage. Gold often has two levels: detailed facts for analysts who need to drill (sessions), and aggregates for dashboards (daily totals). BI tools either import data into their own in-memory model on a schedule (fast to use, as fresh as the last refresh) or query the warehouse live (always fresh, slower and costlier per click). Other consumers of the same gold layer include data scientists' notebooks, ML features (for example 'minutes watched in the last 7 days') and reverse ETL, which pushes results back into business tools like a CRM.",
    say: "I serve dashboards from aggregates at the grain they display, and keep detailed facts for drill-down.",
    tip: "Serve: small aggregate into the dashboard.",
    decode: {
      parts: [{ name: "Refresh", share: 50, fields: [
        f("Source", "gold.agg_watch_daily", "Built from fact_viewing_session.", true),
        f("Rows added", "1,480", "Titles × plans × devices for one day.", true),
        f("Mode", "scheduled import", "Fast charts; fresh as of 05:30.", true)
      ] }, { name: "Consumers of gold", share: 50, fields: [
        f("Dashboards", "content, marketing", "This refresh."),
        f("Notebooks, ML", "churn model features", "Read the detailed fact table directly.", true)
      ] }],
      raw: "CREATE OR REPLACE TABLE gold.agg_watch_daily AS\nSELECT dt, title_key, plan_key, device_type,\n       count(DISTINCT user_id) AS viewers,\n       sum(watch_minutes)      AS watch_minutes\n  FROM gold.fact_viewing_session\n WHERE dt >= current_date - 90\n GROUP BY ALL;"
    }
  });

  S.push({
    n: 13, from: "analyst", to: "bi", type: "req", at: 13 * H + 15 * MIN, ms: 300, info: "09:30 · open 'Daily watch time' · filter 18 Nov",
    caption: "At 09:30 the content analyst opens the 'Daily watch time' dashboard and filters to yesterday, to prepare for the stand-up.",
    why: "This is the moment the whole pipeline exists for. If the number is late, missing or wrong here, the work upstream did not matter.",
    deep: "Consumers judge a pipeline only by what they see: is it there (freshness), is it complete, and does it match other numbers they trust (consistency with finance, with the app's own counters). A 'last refreshed' timestamp and a data-quality badge on the dashboard build that trust openly.",
    say: "I show freshness and quality status on the dashboard itself, so consumers do not have to ask.",
    tip: "Consumer opens the dashboard.",
    decode: {
      parts: [{ name: "Request", share: 100, fields: [
        f("Dashboard", "Daily watch time", "Content team's main report.", true),
        f("Filter", "date = 18 Nov 2026", "Yesterday.", true),
        f("Data as of", "05:30 IST today", "Shown in the dashboard header.", true)
      ] }],
      raw: "GET /reports/daily-watch-time?date=2026-11-18\nvisual: Top titles by watch minutes · source table agg_watch_daily"
    }
  });

  S.push({
    n: 14, from: "bi", to: "analyst", type: "resp", ms: 250, info: "'Monsoon Files' 4.1 M minutes · our 47 are inside",
    caption: "The chart shows 'Monsoon Files' as the top title on 18 November with 4.1 million minutes watched by 212,000 viewers. Our viewer's 47 minutes are a tiny, correctly counted part of that bar.",
    why: "One tap on a TV remote became one event, one bronze row, one silver row, one gold session and one contribution to one number, each step repeatable and checked.",
    deep: "Trace the lineage backwards: this bar comes from agg_watch_daily, built from fact_viewing_session, built from silver.play_events and the subscription extract, built from bronze, written by the stream sink, fed by the collector. If the analyst asks 'is this right?', a data engineer can walk exactly this path, which is the core skill of the job.",
    say: "Every number should be traceable back through gold, silver and bronze to the source event.",
    tip: "Dashboard answers; the event is now a trusted number.",
    decode: {
      parts: [{ name: "Result", share: 55, fields: [
        f("Top title", "Monsoon Files", "Fictional title in this scenario.", true),
        f("Watch minutes", "4.1 M", "Sum over 212,000 viewers.", true),
        f("Our viewer", "47 min of it", "Counted once, thanks to dedupe and idempotent writes.", true)
      ] }, { name: "Lineage", share: 45, fields: [
        f("Path", "collector → stream → bronze → silver → gold → aggregate → dashboard", "Every hop is a step in this scene.")
      ] }],
      raw: "title             | viewers | watch_minutes\n------------------+---------+--------------\nMonsoon Files     | 212,004 |   4,108,377\nCricket Live      | 388,950 |   3,972,410\nKolkata Nights    | 141,322 |   2,251,906\n...               |         |\n(source: gold.agg_watch_daily, dt = 2026-11-18, as of 05:30 IST)"
    }
  });
})();
