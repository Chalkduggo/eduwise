/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1, MIN = 60000;
  /* every patched step gets its own deep / say text and its own decode */
  function x(o) {
    o.deep = o.deep || (o.caption + " " + o.why);
    o.say = o.say || o.why;
    o.decode = o.decode || { parts: [{ name: "In this variant", share: 100, fields: [
      { k: "What happens", v: o.info, note: o.caption, example: true }, { k: "Why it matters", v: o.tip || "", note: o.why }] }], raw: o.raw || (o.info + "\n\n" + o.caption) };
    return o;
  }

  M.failures = [
    { id: "none", label: "Healthy pipeline", note: "" },
    { id: "append", label: "Retry appends twice", killNodes: [],
      note: "Same night, but build_gold was written with a plain INSERT INTO (append) instead of overwriting the day, and the only check is 'table is not empty'. At 61% a worker is lost.",
      fix: "Fix: make every write idempotent. Overwrite the day's partition (INSERT OVERWRITE, or DELETE plus INSERT in one transaction, or MERGE on session_id), and add a blocking uniqueness test on the grain key plus a volume check against history. Then rerun 18 November: the same command fixes the data.",
      patch: {
        9: [
          x({ from: "spark", to: "wh", type: "write", ms: 17 * MIN, info: "INSERT INTO gold (append) · 6.8 M rows written, then a worker is lost",
            caption: "The gold step starts appending sessions for 18 November. At 61% one worker machine is lost and the task fails. The 6.8 million rows already written stay in the table.",
            why: "Append has no idea what it already wrote. A half-finished append leaves half a day behind.", tip: "Half a day appended." }),
          x({ from: "orch", to: "spark", type: "req", ms: 5 * MIN, info: "Retry 1 of 3 after 5 min",
            caption: "The orchestrator does exactly what it should: waits 5 minutes and retries the task from the start.",
            why: "Retries are normal and good. The problem is a task that is not safe to retry.", tip: "Retry from the start." }),
          x({ from: "spark", to: "wh", type: "fail", ms: 28 * MIN, info: "Retry appends all 11.2 M again → 18.0 M rows",
            caption: "The retry succeeds and appends the full day, 11.2 million sessions. The table now holds 18.0 million rows for 18 November: 6.8 million sessions are there twice, including our viewer's.",
            why: "Not idempotent: the result depends on how many attempts it took. Nothing errored, so nobody is told.", tip: "Double counting, silently." })
        ],
        10: x({ from: "wh", to: "spark", type: "fail", ms: 5000, info: "Only check: row_count > 0 → PASS",
          caption: "The single check asks 'is the table not empty?'. It is not empty. The check passes.",
          why: "A uniqueness test on session_id, or a volume test against the last 7 Wednesdays (18.0 M vs about 11 M), would have stopped the run here.", tip: "Weak checks pass bad data." }),
        11: x({ from: "spark", to: "orch", type: "resp", ms: 200, info: "04:02 · success (green) · SLA met",
          caption: "The run is marked green. Every task 'succeeded'.",
          why: "Green runs are not the same as correct data.", tip: "Green, but wrong." }),
        14: x({ from: "bi", to: "analyst", type: "fail", ms: 250, info: "'Monsoon Files' 6.6 M minutes · +61% · content team celebrates",
          caption: "The dashboard shows 'Monsoon Files' at 6.6 million minutes, 61% up on the day before. The content team shares it in the stand-up. Two days later finance's subscriber numbers do not match and the data team spends a day finding the doubled rows.",
          why: "The most expensive data bugs are the ones that look like good news.", tip: "Wrong number in a meeting." })
      } },
    { id: "schema", label: "Upstream field renamed", killNodes: [],
      note: "On 18 November the app team ships TV app 5.2, which renames content_id to title_id in the event. Nobody tells the data team, and the collector does not enforce the schema.",
      fix: "Fix: agree a data contract with the app team (a versioned schema with owners) and enforce it at the collector: reject or quarantine events that break it, so the app team sees the error on release day. Add a not-null test on content_id in silver, and a volume test per device and app version. In silver, map both names during the migration: coalesce(content_id, title_id).",
      patch: {
        1: x({ from: "viewer", to: "collector", type: "req", ms: 38, info: "POST /v1/events · app 5.2 sends title_id, not content_id",
          caption: "Our viewer's TV updated to app 5.2 that afternoon. The play_start event now carries title_id instead of content_id. About 38% of TVs have the new version by evening.",
          why: "Producers change their data for their own good reasons. The question is whether anyone downstream finds out.", tip: "Renamed field leaves the app.",
          raw: "{\n  \"event_id\":   \"7f3c9a1e-…\",\n  \"event_type\": \"play_start\",\n  \"user_id\":    \"u_88412\",\n  \"title_id\":   \"tt_monsoon_s1e3\",      <- was content_id\n  \"event_time\": \"2026-11-18T14:45:00.112Z\",\n  \"device\":     { \"type\": \"smart_tv\", \"app_version\": \"5.2.0\" }\n}" }),
        2: x({ from: "collector", to: "viewer", type: "resp", ms: 4, info: "202 Accepted · no schema enforcement",
          caption: "The collector accepts it. It only checks that the body is valid JSON.",
          why: "Without schema validation at the edge, a breaking change sails through silently.", tip: "Accepted, unchecked." }),
        8: x({ from: "spark", to: "lake", type: "fail", ms: 21 * MIN, info: "Silver: content_id is NULL for 38% of events",
          caption: "Silver selects content_id as before. For every 5.2 event that column is now empty, so 118 million clean events have no title.",
          why: "Selecting a missing field gives NULL, not an error, in most engines. The job still succeeds.", tip: "Silent NULLs." }),
        9: x({ predict: null, from: "spark", to: "wh", type: "fail", ms: 28 * MIN, info: "Gold: inner join to dim_title drops untitled sessions",
          caption: "The gold step joins sessions to dim_title on content_id. Sessions with a NULL id match nothing and are dropped by the inner join. Gold has 7.0 M sessions instead of 11.2 M.",
          why: "An inner join quietly removes rows that do not match. Data does not crash; it disappears.", tip: "Rows vanish in a join." }),
        10: x({ from: "wh", to: "spark", type: "fail", ms: 5000, info: "Checks: unique PASS, not_null(title_key) PASS · no volume check",
          caption: "Uniqueness passes. Even not-null on title_key passes, because the null rows were already dropped by the join. No check compares today's volume with history.",
          why: "Test the input of a join, not only its output. A volume check (7.0 M vs a normal 10 to 12 M) would have failed.", tip: "Checks in the wrong place." }),
        14: x({ from: "bi", to: "analyst", type: "fail", ms: 250, info: "TV watch time −38% overnight · 'is the new release flopping?'",
          caption: "The dashboard shows smart-TV watch time down 38%. The content team asks if 'Monsoon Files' episode 3 is a flop, and the app team starts investigating a playback bug that does not exist.",
          why: "Bad data causes bad decisions far from the pipeline. A contract would have turned this into one failed deploy check on 18 November.", tip: "Wrong conclusion drawn." })
      } },
    { id: "late", label: "Late events missed", killNodes: [],
      note: "Some viewers watch downloaded episodes offline on phones. Their events are uploaded when the phone reconnects, up to 3 days later. This pipeline reads bronze by arrival date and computes each day exactly once.",
      fix: "Fix: keep both times. Partition silver and gold by event date (when it happened), not arrival date. Each nightly run rebuilds the last 3 event days (a lookback window), overwriting them idempotently, so late events land in the right day. Label the most recent day 'provisional' on the dashboard. Streaming engines handle the same idea with watermarks (Module 7).",
      patch: {
        4: x({ from: "stream", to: "lake", type: "hit", at: 5 * MIN, ms: 2400, info: "Bronze is partitioned by arrival date",
          caption: "Bronze files land in folders by arrival date. A play on 18 November that is uploaded on the 20th lands in the 20th's folder.",
          why: "Arrival date is easy to know, but the business counts by when the viewing happened.", tip: "Partitioned by the wrong clock." }),
        7: x({ from: "lake", to: "spark", type: "req", ms: 40000, info: "Read only arrival dt = 2026-11-18",
          caption: "The job reads only events that arrived on 18 November. Offline viewing from the 18th that arrives on the 19th or 20th is never read for the 18th.",
          why: "Event time and processing time differ. Up to 6% of mobile viewing arrives a day or more late.", tip: "Late events left out." }),
        9: x({ predict: null, from: "spark", to: "wh", type: "write", ms: 28 * MIN, info: "Gold 18 Nov built once and never revisited",
          caption: "Gold for 18 November is written once, at 03:14 on the 19th, and never rebuilt.",
          why: "A day computed once is frozen with whatever had arrived by then.", tip: "Computed once, too early." }),
        14: x({ from: "bi", to: "analyst", type: "fail", ms: 250, info: "Mobile watch time 6% low · monthly report never matches finance",
          caption: "Mobile watch time for every day is about 6% lower than the truth. At month end the content report and the finance report, built later from the app's own counters, never agree, and nobody knows which one to trust.",
          why: "Late data is not an error, it is normal. A pipeline must expect it by design.", tip: "Systematic undercount." })
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Place each in the right stage (source, ingest, store, transform, serve, orchestrate): (a) the TV app, (b) Kafka topic play_events, (c) Parquet files in S3, (d) the SQL that dedupes events, (e) Power BI, (f) the 02:00 Airflow DAG, (g) the app's PostgreSQL database.",
      hint1: "Ask: does it create data, move it, keep it, change it, show it, or run the others?",
      hint2: "A database can be a source to the pipeline even though it is also 'storage' for the app.",
      solution: "a source · b ingest · c store · d transform · e serve · f orchestrate · g source.",
      why: "In interviews, naming the stage first and the tool second shows you think in systems, not products." },
    { level: "Easy", task: "Batch or streaming? (a) Daily watch-time dashboard for 07:00, (b) block a card that is used in two countries within 5 minutes, (c) monthly royalty report to studios, (d) 'trending now' row on the home screen, updated every few minutes, (e) churn model retrained weekly.",
      hint1: "How quickly does someone, or some system, act on the result?",
      hint2: "Minutes or seconds means streaming; hours or days means batch.",
      solution: "a batch · b streaming · c batch · d streaming (or frequent micro-batches) · e batch.",
      why: "The latency need picks the style, not the fashion. Batch is the cheaper default." },
    { level: "Medium", task: "Your current job: an Excel or Power BI report is built every morning by exporting CSVs from three systems and pasting them together. Redesign it as a pipeline. Name each stage, what lands in bronze, silver and gold, and one quality check.",
      hint1: "Sources are the three systems; the paste is the transform.",
      hint2: "Bronze = exact exports with a load date. Silver = typed, deduped, standard names. Gold = the table the report reads.",
      solution: "Sources: the three systems. Ingest: a scheduled extract (API, database query or file drop) into the lake each night, never by hand. Bronze: the raw files exactly as received, with a load date. Silver: one cleaned table per source with fixed types, standard column names, duplicates removed. Gold: one modelled table at the report's grain, for example one row per title per day, joining all three. Serve: the report reads gold only. Orchestrate: one DAG that runs extract, silver, gold, checks, refresh in order. Check: row counts per source within the normal range, and the join key never null.",
      why: "This is the move from 'analyst with a manual process' to 'data engineer with a pipeline', and a strong story for interviews." },
    { level: "Interview", task: "'Design the data pipeline behind a daily watch-time dashboard for a streaming company with 3 million daily viewers.' Give a 2-minute answer.",
      hint1: "Start with requirements: freshness, volume, consumers.",
      hint2: "Then the five stages, then reliability: idempotency, late data, quality, monitoring.",
      solution: "Requirements: dashboard by 06:00 for yesterday, about 300 M events a day, plus subscription data; consumers are content analysts and later data scientists. Design: apps send events to a stateless collector that validates a versioned schema; events go to Kafka (keyed by user, 7-day retention); a sink writes Parquet to bronze in the lake every few minutes, partitioned by date. Subscriptions are extracted incrementally from a read replica (later CDC). A 02:00 DAG builds silver (dedupe by event_id, IST dates, drop test devices) and gold (fact_viewing_session plus dimensions, and a daily aggregate), overwriting each day so reruns are safe, with a 3-day lookback for late events. Blocking checks on uniqueness, nulls and volume run before the BI refresh; freshness alerts fire if data is not in by 06:00. Trade-off: batch keeps cost low; if the business later wants 'trending now', I add a streaming job on the same Kafka topic without changing the batch path.",
      why: "The structure, requirements → stages → reliability → trade-off, works for any data design question." },
    { level: "Debug", task: "A gold table's watch minutes for 12 November jumped 48% overnight, but only for 12 November, and a rerun was done that day after a failure. The write step is: INSERT INTO gold.fact_viewing_session SELECT ... WHERE dt = '2026-11-12'. What happened, how do you prove it, and how do you fix both the data and the code?",
      hint1: "What does INSERT INTO do when the same rows already exist?",
      hint2: "How would you count rows per session_id for that day?",
      solution: "The failed first attempt appended part of the day, and the rerun appended the full day again: duplicates. Prove it: SELECT session_id, count(*) FROM gold.fact_viewing_session WHERE dt = '2026-11-12' GROUP BY 1 HAVING count(*) > 1, and compare the day's row count with silver's session count. Fix the data: rerun the day with an overwrite of that partition (or DELETE WHERE dt = '2026-11-12' and INSERT in one transaction). Fix the code: change the write to INSERT OVERWRITE or MERGE on session_id, and add a blocking unique test on session_id plus a volume check against history.",
      why: "Non-idempotent reruns are the most common real data incident. You will cause and fix one in the lab." },
    { level: "Mini-project", task: "Mini-project 1 (keep it, every module builds on it): pick one report you produce at work today. Write one page: (1) its sources, (2) how data gets in now and how it should, (3) bronze, silver and gold tables with their grain, (4) the DAG with its tasks in order and its schedule, (5) three quality checks, (6) its freshness SLA. Acceptance: every gold table states its grain; every write is idempotent (say how); at least one check would catch double counting and one would catch a missing source.",
      hint1: "Grain = what one row means, for example 'one row per title per day'.",
      hint2: "For each write, say 'overwrite partition dt' or 'MERGE on key', never just 'insert'.",
      solution: "No single answer. Send it to me in chat and I will review it against the acceptance criteria. In Module 2 you will replace its ingestion with incremental loads and CDC; in Module 4 you will model its gold layer as a star schema.",
      why: "A real pipeline you own, improved module by module, turns into a portfolio piece and interview story." }
  ];

  M.mistakes = [
    { m: "Writing loads as plain INSERT (append), so any retry or rerun double counts.", fix: "Overwrite the partition, DELETE plus INSERT in one transaction, or MERGE on a key. Test: run it twice; the result must not change." },
    { m: "Throwing away raw data after transforming it.", fix: "Keep bronze, immutable. It is your undo button for every future bug." },
    { m: "Partitioning and counting by arrival time when the business counts by event time.", fix: "Store both; partition analytics by event date; reprocess a lookback window for late events." },
    { m: "Trusting 'the job succeeded' as 'the data is right'.", fix: "Add blocking checks between build and publish: uniqueness on the grain, nulls, volume against history, freshness." },
    { m: "Running heavy extracts against the production database.", fix: "Read from a replica, extract incrementally, or use CDC from the change log." },
    { m: "Choosing streaming because it sounds modern.", fix: "Pick by the decision latency. Batch is cheaper and simpler; add streaming where someone acts within minutes." },
    { m: "Not stating the grain of a table.", fix: "Write 'one row per ...' at the top of every gold table's description. Most double counts are mixed grains." },
    { m: "Silent schema drift: accepting whatever producers send.", fix: "Versioned schemas and data contracts, validated at the edge, with quarantine for failures." }
  ];

  M.daily = [
    { p: "A stakeholder messages 'the numbers look off today'.", fix: "Check in order: did the run happen (freshness), did volumes change (rows per source vs history), did any upstream schema change, are there duplicates on the grain key. Then trace the number back gold → silver → bronze." },
    { p: "A job failed at 3 AM and someone reran it by hand.", fix: "Before rerunning, confirm the write is idempotent. If it is an append, delete the partial day first or the rerun will double count." },
    { p: "The app team plans a release that changes event fields.", fix: "Ask for the schema change in the contract before release; support both names in silver for the transition; add a test for the new field." }
  ];

  M.spoken60 = "Data engineering is building and running reliable paths from where data is created to where it is used. Every pipeline has five stages: sources such as app events and operational databases, ingestion by batch extracts or a stream like Kafka, storage in a data lake as raw files, usually Parquet, transformation through bronze, silver and gold layers, and serving to dashboards, analysts and ML. An orchestrator runs the steps in dependency order, and quality checks sit between building and publishing. I choose batch or streaming from how fast someone acts on the data, and default to ELT: land raw, then transform with SQL inside the platform. The reliability principles I always apply are: keep immutable raw data so I can replay; make every write idempotent, overwriting a partition or merging on a key, so retries are safe; handle late data by partitioning on event time with a lookback window; enforce schemas at the edge with a data contract; and alert on freshness, not only on failures.";

  M.interview = [
    { q: "What does a data engineer do, and how is it different from a data analyst or data scientist?",
      a: "A data engineer builds and runs the systems that move and shape data: ingestion from sources, storage in a lake or warehouse, transformations into clean, modelled tables, orchestration and quality checks. An analyst uses those tables to answer business questions and build reports; a data scientist uses them to build models and experiments. The analytics engineer sits in between, owning the SQL models in the gold layer. A data engineer's success is measured by reliability: data that is fresh, complete, correct and cheap enough, without anyone having to ask.",
      followUp: "Which part of your current analytics work is already data engineering? (Any scheduled extract, cleaning logic or shared table others depend on.)" },
    { q: "Batch vs streaming: how do you choose?",
      a: "From the consumer's decision latency. If someone acts on the data within seconds or minutes, like fraud blocking, live 'trending now' or operational alerts, I use streaming. If the result is used daily or hourly, like a morning dashboard or monthly royalties, I use batch, because it is cheaper, easier to rerun and easier to debug. Many platforms do both on the same events: a stream lands data continuously into the lake, and batch jobs build the daily models. Micro-batches every few minutes are a common middle ground.",
      followUp: "What new problems appear with streaming? (Out-of-order and late events, state, exactly-once processing, harder replays and testing: Module 7.)" },
    { q: "ETL vs ELT, and why has ELT become the default?",
      a: "ETL transforms data before loading it into the target, so only clean data lands. ELT loads raw data first and transforms it inside the warehouse or lakehouse with SQL. ELT became the default because cloud storage is cheap and warehouse compute is powerful and elastic, so you keep the raw copy, can re-transform history whenever logic changes, and analysts can work in SQL. ETL still fits when data must be filtered or masked before it lands, for example removing personal data at the edge for compliance.",
      followUp: "What risk does ELT add? (Raw sensitive data sits in the platform, so access control and masking on bronze matter: Module 9.)" },
    { q: "What does idempotent mean for a pipeline, and how do you achieve it?",
      a: "Running the same job for the same input any number of times gives the same final result. It matters because retries and reruns are normal: workers die, upstream data is corrected, logic is fixed and history is backfilled. I achieve it by parameterising each run by its logical date, and writing by overwriting that date's partition, or DELETE and INSERT in one transaction, or MERGE on a stable business key. Ids are derived deterministically from the data, not generated randomly per run. I check it by running a day twice and comparing.",
      followUp: "How do you make an API extract idempotent when the API has no stable ids? (Land the raw response per run in bronze, derive a hash key from the content, and dedupe on it in silver.)" },
    { q: "Explain bronze, silver and gold.",
      a: "They are layers of increasing refinement in a lake or lakehouse, often called the medallion architecture. Bronze is raw data exactly as received, append-only, with load metadata, so we can always replay. Silver is cleaned and conformed: types fixed, duplicates removed, names and time zones standardised, usually still at source grain. Gold is modelled for the business: facts and dimensions at a stated grain and aggregates for dashboards. Quality checks gate each promotion, and consumers should read gold, not bronze.",
      followUp: "Is medallion required? (No, it is a naming convention for the raw, clean, modelled idea; dbt projects often say staging, intermediate and marts.)" },
    { q: "Trap: 'Our dashboard showed watch time up 60% yesterday, and the pipeline run was green. So the number is right, isn't it?'",
      a: "Not necessarily. A green run means no task errored, not that the data is correct. A 60% jump overnight is a red flag to check before celebrating: was there a retry with an appending write that doubled part of the day, a duplicate source file, a changed join, or a real event like a big release? I would check uniqueness on the grain key, compare row counts with silver and with the last few same weekdays, and look at the run history for retries. Then I would add blocking uniqueness and volume tests so this cannot pass silently again.",
      followUp: "Which single test would have caught a doubled load? (unique(session_id) on the gold day, or a volume check against history.)",
      trap: "The trap is equating 'job succeeded' with 'data is correct'. Also beware the bug that looks like good news." }
  ];
})();
