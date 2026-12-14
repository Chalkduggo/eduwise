/* ===== Module 1 steps 9-16 (part D) ===== */
(function () {
  var M = window.COURSE.modules.m1, S = M.steps, H = 3600000, MIN = 60000, RUN = 12 * H + 40 * MIN;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 9, from: "dbt", to: "wh", type: "req", ms: 2300, info: "3 tests on stg_plays: unique(play_id), not_null(play_id), relationships(title_id → dim_titles) · last 3 days",
    caption: "Right after stg_plays is built, dbt build runs its tests. Each test is compiled into a query that looks for bad rows: duplicate play IDs, missing play IDs, and plays of a title that does not exist in dim_titles.",
    why: "Tests run straight after the model they check and before anything that uses it, so a problem stops at the first table it appears in.",
    deep: "Generic tests (unique, not_null, accepted_values, relationships, plus package tests such as dbt_utils.accepted_range) are declared in YAML and compiled from macros into a SELECT returning failing rows. Singular tests are your own .sql files under tests/ with the same contract. The rule: zero rows returned = pass. Config controls severity (error or warn), thresholds (error_if: '>100'), a where filter (here only the last 3 days, so a unique test does not scan 400 M rows every morning) and store_failures to save the bad rows in a table.",
    say: "A dbt test is a query that returns the rows breaking an assumption; zero rows passes. I scope expensive tests with a where filter.",
    tip: "Look for bad rows; zero means pass.",
    predict: { question: "The unique test on play_id is compiled into a query. If the data is good, what does that query return?",
      options: ["One row saying TRUE", "Zero rows", "The count of all play IDs"], answer: 1,
      explain: "Every dbt test returns the rows that break the rule: here, play_ids that appear more than once. No rows means nothing broke it, so the test passes. That is also why a failing test tells you exactly which rows to look at." },
    decode: {
      parts: [{ name: "Unique test", share: 45, fields: [
        f("Declared", "columns: play_id: data_tests: [unique, not_null]", "Two words of YAML become two queries."),
        f("Compiled", "select play_id from … group by play_id having count(*) > 1", "Returns duplicates only."),
        f("Scope", "where play_date >= current_date - 3", "A config to keep a daily test cheap on a 400 M row source.", true)
      ] }, { name: "Relationships", share: 35, fields: [
        f("Rule", "every title_id exists in dim_titles", "Catches orphan keys that would vanish in an inner join later."),
        f("Compiled", "left join … where parent.title_id is null", "The rows with no parent are the failures.")
      ] }, { name: "Severity", share: 20, fields: [
        f("Default", "error", "A failure skips everything downstream of stg_plays."),
        f("Option", "warn · error_if / warn_if thresholds", "For checks that should alert but not block.")
      ] }],
      raw: "-- target/compiled/.../unique_stg_plays_play_id.sql\nselect play_id as unique_field, count(*) as n_records\nfrom (select * from ANALYTICS.STAGING.STG_PLAYS\n      where play_date >= current_date - 3) dbt_subquery\nwhere play_id is not null\ngroup by play_id\nhaving count(*) > 1\n\n-- relationships test\nselect child.title_id\nfrom (select title_id from ANALYTICS.STAGING.STG_PLAYS where play_date >= current_date - 3) child\nleft join ANALYTICS.PROD.DIM_TITLES parent on child.title_id = parent.title_id\nwhere child.title_id is not null and parent.title_id is null"
    }
  });

  S.push({
    n: 10, from: "raw", to: "stg", type: "hit", ms: 1900, info: "Tests read 12.6 M recent rows through the view · 0 failing rows each · PASS ×3",
    caption: "Snowflake runs the three test queries. Through the view they read the last three days of raw plays, 12.6 million rows, and each returns zero rows. All three tests pass.",
    why: "The tests just paid the view's cost: they scanned raw data via stg_plays. That is fine for a few tests a day, and a reason not to stack many heavy views.",
    deep: "Each test result is recorded with status, failure count and time. With store_failures the failing rows would be written to a table in a dbt_test__audit schema for investigation. In a mature project, primary-key tests (unique + not_null) exist on every model, relationships on foreign keys into marts, accepted_values on status-like columns, and freshness on sources. Module 4 adds unit tests (fixed input, expected output for tricky logic) and contracts (enforced column names and types on public models).",
    say: "All three tests returned zero rows, so the staging layer is clean for the last three days and downstream models can build.",
    tip: "Three tests, zero bad rows.",
    decode: {
      parts: [{ name: "Results", share: 100, fields: [
        f("unique_stg_plays_play_id", "PASS · 0 rows · 1.1 s", "No duplicate play IDs in the window.", true),
        f("not_null_stg_plays_play_id", "PASS · 0 rows · 0.4 s", "Every play has an ID.", true),
        f("relationships_stg_plays_title_id", "PASS · 0 rows · 0.8 s", "Every title is known to dim_titles.", true),
        f("Rows scanned", "12.6 M via the view", "About 4.2 M plays per day.", true)
      ] }],
      raw: "06:00:59  58 of 580 START test unique_stg_plays_play_id ...... [RUN]\n06:01:00  58 of 580 PASS unique_stg_plays_play_id ........ [PASS in 1.10s]\n06:01:00  59 of 580 PASS not_null_stg_plays_play_id ...... [PASS in 0.41s]\n06:01:01  60 of 580 PASS relationships_stg_plays_title_id_ [PASS in 0.83s]"
    }
  });

  S.push({
    n: 11, from: "dbt", to: "wh", type: "req", at: RUN + 5 * MIN + 40000, ms: 1200, info: "fct_daily_viewing is incremental: create temp table from the last 3 days · then MERGE on (play_date, title_id)",
    caption: "fct_daily_viewing already exists, so its incremental branch is on: dbt adds the filter 'only the last 3 days' to the SELECT, has Snowflake build those rows into a temporary table, and then merges them into the real table on play_date and title_id.",
    why: "The fact table holds two years of data. Rebuilding three days instead of 730 is the difference between under a minute and over an hour of warehouse time every morning.",
    deep: "is_incremental() is true when the table exists, the model is incremental and you did not pass --full-refresh. {{ this }} refers to the existing table, so the filter can say 'from three days before the latest date already loaded'. The lookback of 3 days exists because late events (a phone that was offline) can arrive up to 72 hours after the play. With incremental_strategy='merge' and a unique_key, rows for the same day and title are updated, new ones inserted; other strategies are append, delete+insert, insert_overwrite and microbatch, depending on the adapter. Module 6 is all about this.",
    say: "The fact table is incremental with a merge on its grain key and a 3-day lookback for late events; a full refresh is a deliberate, rare action.",
    tip: "Only the last three days are rebuilt.",
    decode: {
      parts: [{ name: "Incremental logic", share: 50, fields: [
        f("is_incremental()", "true", "Table exists, model is incremental, no --full-refresh."),
        f("Filter", "play_date >= max(play_date) - 3 days", "Late events within 72 hours are picked up.", true),
        f("{{ this }}", "ANALYTICS.MARTS.FCT_DAILY_VIEWING", "The existing table, used to find where to start.")
      ] }, { name: "Strategy", share: 50, fields: [
        f("Strategy", "merge", "Update matching rows, insert new ones."),
        f("unique_key", "(play_date, title_id)", "The grain. A wrong key creates duplicates or overwrites the wrong rows."),
        f("Temp table", "FCT_DAILY_VIEWING__DBT_TMP", "The 3-day result, merged then dropped.")
      ] }],
      raw: M.code.replace("{{ ref('stg_plays') }}", "ANALYTICS.STAGING.STG_PLAYS").replace("{{ ref('dim_titles') }}", "ANALYTICS.PROD.DIM_TITLES").replace("{{ this }}", "ANALYTICS.MARTS.FCT_DAILY_VIEWING").replace(/\{%[^%]*%\}\n?/g, "") + "\n\n-- run as: create temporary table ...__DBT_TMP as ( the select above );"
    }
  });

  S.push({
    n: 12, from: "stg", to: "fct", type: "write", ms: 44000, info: "MERGE: 1,236 rows updated, 409 inserted · scanned 12.6 M plays · 44 s on TRANSFORM_WH (Medium)",
    caption: "Snowflake reads three days of plays through stg_plays, aggregates them to one row per title per day, and merges: 1,236 existing rows are updated (late plays changed their numbers) and 409 rows for yesterday are new. It takes 44 seconds.",
    why: "Updated rows are the late events doing their job: 19 and 18 November get slightly bigger numbers today. Without the lookback, those plays would be lost forever.",
    deep: "A MERGE is atomic in Snowflake: readers see either the old table or the new one. The adapter response in run_results.json records rows affected. completion_rate now exists for the three rebuilt days only; older rows have NULL until someone backfills, which is why the PR plan included a one-off full refresh or a backfill with a wider lookback, and why the not_null test is scoped to recent rows. Cost is warehouse time: a Medium warehouse bills 4 credits per hour while running.",
    say: "The merge updated 1,236 rows and inserted 409; updates are late-arriving plays landing inside the 3-day lookback.",
    tip: "Late plays update old days; yesterday is inserted.",
    decode: {
      parts: [{ name: "MERGE", share: 60, fields: [
        f("Matched", "1,236 rows updated", "Days 17 to 19 November got late plays.", true),
        f("Not matched", "409 rows inserted", "Yesterday: one row per title watched.", true),
        f("Atomic", "yes", "Dashboards never see half a merge.")
      ] }, { name: "Cost", share: 40, fields: [
        f("Time", "44 s", "Most of the morning build's 11 minutes is spread across other models.", true),
        f("Warehouse", "TRANSFORM_WH · Medium · 4 credits/h", "E.G. about 0.05 credits for this model. Check your contract's price per credit.", true)
      ] }],
      raw: "merge into ANALYTICS.MARTS.FCT_DAILY_VIEWING as DBT_INTERNAL_DEST\nusing ANALYTICS.MARTS.FCT_DAILY_VIEWING__DBT_TMP as DBT_INTERNAL_SOURCE\non  DBT_INTERNAL_SOURCE.play_date = DBT_INTERNAL_DEST.play_date\nand DBT_INTERNAL_SOURCE.title_id  = DBT_INTERNAL_DEST.title_id\nwhen matched then update set\n    \"PLAYS\" = DBT_INTERNAL_SOURCE.\"PLAYS\", \"VIEWERS\" = ..., \"COMPLETION_RATE\" = ...\nwhen not matched then insert (...) values (...);\n\n-- adapter response: number of rows inserted 409, number of rows updated 1236\n06:06:24  OK created sql incremental model MARTS.fct_daily_viewing [SUCCESS 1645 in 44.1s]"
    }
  });

  S.push({
    n: 13, from: "dbt", to: "wh", type: "req", ms: 3100, info: "4 tests on fct_daily_viewing: unique(play_date,title_id), not_null, accepted_range 0..1, relationships · PASS ×4",
    caption: "Now the fact table's own tests run, including the two you added in PR #318: completion_rate is never null in the rebuilt days and always between 0 and 1. The grain test confirms one row per title per day. All four pass.",
    why: "The tests encode what the dashboard relies on. If completion_rate had come out as 1.4 because of a units bug, this is where the build would stop, before rpt_top_titles and the dashboard used it.",
    deep: "dbt_utils.unique_combination_of_columns tests a composite grain, the most important test on any fact table. accepted_range comes from the dbt_utils package (installed with dbt deps). From dbt 1.10, test arguments go under an arguments: key, as in the YAML in step 1; older projects put them directly under the test name. After these pass, the two reports downstream (rpt_top_titles, rpt_genre_weekly) build and are tested in turn.",
    say: "The grain test and the range test on the new column pass, so downstream reports build on a verified fact table.",
    tip: "The grain and the new column are verified.",
    decode: {
      parts: [{ name: "Tests", share: 100, fields: [
        f("unique_combination (play_date, title_id)", "PASS", "Exactly one row per title per day: the grain."),
        f("not_null completion_rate (last 3 days)", "PASS", "New column filled where it was rebuilt."),
        f("accepted_range 0..1", "PASS", "No impossible rates.", true),
        f("relationships title_id → dim_titles", "PASS", "No orphan titles in the mart.")
      ] }],
      raw: "-- accepted_range, compiled\nselect * from (\n  select * from ANALYTICS.MARTS.FCT_DAILY_VIEWING\n  where play_date >= current_date - 3\n) where not (completion_rate >= 0 and completion_rate <= 1)\n\n06:06:27  Done with fct_daily_viewing tests: PASS=4"
    }
  });

  S.push({
    n: 14, from: "dbt", to: "art", type: "write", at: RUN + 11 * MIN, ms: 6000, info: "Build done · PASS=558 WARN=2 ERROR=0 SKIP=0 · 11 min · write run_results.json, manifest.json, docs + lineage",
    caption: "At 06:11 the whole build finishes: 168 models, 384 tests, 6 seeds, two warnings, no errors. dbt writes its artifacts, and the job publishes documentation and lineage, so anyone can see that the dashboard's table comes from stg_plays and RAW.EVENTS.PLAYS.",
    why: "Artifacts are dbt's memory: tomorrow's slim CI compares against this manifest, observability tools read run_results for timings and failures, and lineage tells you what breaks if you change a column.",
    deep: "manifest.json describes every node, config, dependency and description. run_results.json records each node's status, timing, rows affected and the warehouse's query ID. catalog.json (from dbt docs generate) adds actual columns and types from the warehouse. sources.json holds freshness. The dbt platform stores these per run and builds its catalog and lineage from them; with dbt Core you upload them yourself (for example to object storage) for CI state and docs. Exposures in YAML can declare that the Power BI dashboard depends on fct_daily_viewing, so lineage reaches the dashboard.",
    say: "After every production run I keep the artifacts: the manifest drives slim CI and lineage, run_results drives monitoring of failures and slow models.",
    tip: "A record of everything that ran.",
    decode: {
      parts: [{ name: "Summary", share: 40, fields: [
        f("Status", "PASS=558 WARN=2 ERROR=0 SKIP=0", "Two warn-severity tests flagged something minor; nothing blocked.", true),
        f("Duration", "11 min 4 s", "Wall clock with 8 threads.", true)
      ] }, { name: "Artifacts", share: 60, fields: [
        f("manifest.json", "the whole project graph", "Used by slim CI tomorrow (state:modified)."),
        f("run_results.json", "status + timing per node", "Find the slowest models and repeated failures here."),
        f("catalog.json", "columns and types", "Feeds the documentation site."),
        f("Lineage", "RAW.EVENTS.PLAYS → stg_plays → fct_daily_viewing → Title performance", "With an exposure, lineage reaches the dashboard.")
      ] }],
      raw: "// run_results.json (one entry, trimmed)\n{\n  \"unique_id\": \"model.ott_analytics.fct_daily_viewing\",\n  \"status\": \"success\",\n  \"execution_time\": 44.1,\n  \"adapter_response\": { \"rows_affected\": 1645, \"query_id\": \"01b8…\" },\n  \"timing\": [ { \"name\": \"compile\", ... }, { \"name\": \"execute\", ... } ]\n}\n\n06:11:04  Finished running 6 seeds, 120 view models, 31 table models, 17 incremental models, 384 data tests in 0 hours 11 minutes\n06:11:04  Done. PASS=558 WARN=2 ERROR=0 SKIP=0 TOTAL=560"
    }
  });

  S.push({
    n: 15, from: "bi", to: "wh", type: "req", at: RUN + 90 * MIN, ms: 6500, info: "07:30 Power BI refresh: select … from ANALYTICS.MARTS.FCT_DAILY_VIEWING where play_date >= '2025-11-20'",
    caption: "At 07:30 Power BI's scheduled refresh connects to Snowflake as the reporting role and imports the last year of fct_daily_viewing, now with completion_rate.",
    why: "BI reads the mart, never the raw or staging layer, so every report gets the same tested definitions. The 90 minutes between 06:00 and 07:30 is the buffer for a rerun if the build fails.",
    deep: "Marts are the public layer: facts and dimensions named for the business, documented, tested and stable. BI tools connect with a read-only role to the marts schema. If a metric like completion_rate is used in many tools, Module 7 shows how to define it once in the semantic layer so Power BI, notebooks and AI assistants all compute it the same way, instead of each dashboard re-implementing the average.",
    say: "Dashboards read only from tested marts through a read-only role; staging and raw are internal.",
    tip: "The dashboard reads the tested mart.",
    decode: {
      parts: [{ name: "Query", share: 60, fields: [
        f("Source", "ANALYTICS.MARTS.FCT_DAILY_VIEWING", "The mart, not raw or staging."),
        f("Mode", "Import, scheduled 07:30", "DirectQuery would hit Snowflake on every click instead.", true),
        f("Role", "REPORTER (read-only on MARTS)", "BI cannot see staging or change anything.", true)
      ] }, { name: "Timing", share: 40, fields: [
        f("Buffer", "06:11 build done → 07:30 refresh", "Room for one rerun before the business day.", true)
      ] }],
      raw: "select play_date, title_id, title_name, genre, plays, viewers, watch_hours, completion_rate\nfrom ANALYTICS.MARTS.FCT_DAILY_VIEWING\nwhere play_date >= '2025-11-20';"
    }
  });

  S.push({
    n: 16, from: "fct", to: "bi", type: "resp", ms: 2400, info: "151,200 rows · 'Title performance' now shows completion rate for 17 to 19 Nov",
    caption: "Snowflake returns about 151,000 rows. The content team opens 'Title performance' and sees completion rate per title for the last three days, while older days show blank until the planned backfill runs.",
    why: "The end of the chain is a decision: a commissioning manager sees that Monsoon Files has many plays but low completion. Every step before this is what makes that number trustworthy.",
    deep: "Recap: 16 steps, one PR, two builds (CI and prod), one freshness check, two materializations (view and incremental), seven tests on our path, four artifacts. dbt rendered SQL and decided order; Snowflake did all the work; Git and tests made the change safe. Every later module zooms into one part of this picture.",
    say: "From PR to dashboard: reviewed code, slim CI, a freshness gate, a DAG-ordered build in the warehouse, tests gating each layer, and artifacts for lineage and monitoring.",
    tip: "The new number reaches the business.",
    decode: {
      parts: [{ name: "Result", share: 100, fields: [
        f("Rows", "151,200", "About 415 titles × 365 days.", true),
        f("New column", "completion_rate", "Filled for 17 to 19 Nov; NULL before until backfilled."),
        f("Next", "backfill: dbt build -s fct_daily_viewing --full-refresh (planned, off-peak)", "A deliberate, costly one-off. Module 6 shows safer backfills.", true)
      ] }],
      raw: "Title performance · 19 Nov 2026\ntitle            plays    viewers  watch_hours  completion_rate\nMonsoon Files    184,210  151,904  98,420       0.41\nKolkata Kitchen   62,880   48,115  24,301       0.78\nSecond Innings    91,455   80,212  55,190       0.66   (E.G.)"
    }
  });
})();
