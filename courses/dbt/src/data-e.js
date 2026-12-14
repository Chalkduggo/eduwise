/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1, MIN = 60000, H = 3600000, RUN = 12 * H + 40 * MIN;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  function dec(raw, fields) { return { parts: [{ name: "In this variant", share: 100, fields: fields }], raw: raw }; }
  var stale15 = { info: "07:30 refresh reads FCT_DAILY_VIEWING as it was yesterday", caption: "Power BI refreshes on schedule. The fact table was not rebuilt this morning, so it still ends on 18 November.",
    why: "From Snowflake's point of view nothing is wrong: the table is simply old.", tip: "Yesterday's table." };
  var stale16 = { type: "fail", info: "Refresh 'Completed' · 'Title performance' ends on 18 Nov · banner from the freshness alert",
    caption: "The refresh succeeds, so Power BI raises no alarm. Because the dbt job failed loudly at 06:00, the on-call engineer has already posted a 'data delayed' note in the content team's channel.",
    why: "A stale dashboard is far better than a wrong one, but only if someone says it is stale. The job alert is what makes that possible.", tip: "Stale, but people were told." };

  M.failures = [
    { id: "none", label: "Healthy build", note: "" },
    { id: "fresh", label: "Raw data did not arrive (freshness error)",
      note: "In this variant the ingestion connector that copies play events into RAW stalled at 16:50 yesterday after an API token expired. Nothing has been loaded for 13 hours, but every query still works: the raw table is simply old.",
      fix: "Fix now: renew the connector's credential, let ingestion catch up, then rerun the job (dbt retry, or rerun from the platform). Prevent it: keep source freshness with error_after on critical sources as the first step of the job, alert the ingestion owner as well as the dbt owner, and monitor the connector itself. Do not 'fix' it by removing the freshness step: the build would succeed on stale data and the dashboard would look current.",
      patch: {
        5: { type: "fail", ms: 300, info: "max_loaded_at 19 Nov 16:50 · 13 h 10 min old · ERROR (error_after 12 h)",
             caption: "Snowflake answers: the newest raw play was loaded at 16:50 yesterday. That is past the 12-hour error threshold, so dbt source freshness fails and the job stops before building anything.",
             why: "This is the check doing its job: no model is rebuilt on data that is 13 hours behind, and someone is told now rather than at 10:00.", tip: "Raw data is 13 hours old: stop.",
             decode: dec("06:00:04  1 of 22 ERROR STALE freshness of events.plays .... [ERROR STALE in 1.4s]\n06:00:09  Done. PASS=21 WARN=0 ERROR=1\n\n-- check\nselect max(_loaded_at) from RAW.EVENTS.PLAYS;   -- 2026-11-19 16:50:02",
               [f("Status", "ERROR STALE", "error_after (12 h) exceeded. The job's next command, dbt build, does not run."), f("Age", "13 h 10 min", "The connector stopped at 16:50.", true), f("Root cause", "connector token expired", "Upstream of dbt. dbt's job is to notice, not to ingest.", true)]) },
        6: null, 7: null, 8: null, 9: null, 10: null, 11: null, 12: null, 13: null,
        14: { from: "dbt", to: "orch", type: "fail", ms: 500, info: "Job FAILED at step 1 of 2 · alert to #data-oncall and the ingestion owner",
              caption: "The job ends as failed on its first command. The alert goes to the data on-call channel and to the owner of the ingestion connector at 06:00.",
              why: "Failing early and loudly gives 90 minutes to fix ingestion and rerun before the 07:30 refresh.", tip: "Stopped early, people told." },
        15: stale15, 16: stale16
      } },
    { id: "test", label: "A test fails: plays of an unknown title",
      note: "In this variant a new series, 'Shadow Ghats', went live at midnight. Its plays arrived in RAW, but the title catalogue feed that builds dim_titles runs weekly, so dim_titles does not know the new title_id yet.",
      fix: "Fix now: look at the failing rows (the compiled test query, or the store_failures table), confirm they are the new title, refresh the title catalogue feed, then run dbt retry, which reruns only the failed and skipped nodes. Prevent it: load the title catalogue daily before the plays models, or let fct_daily_viewing use a left join with an 'Unknown title' row so it never drops plays, and keep the relationships test as warn with a threshold if the business accepts a few hours of unknowns. Never just delete the test to get a green run.",
      patch: {
        10: { type: "fail", ms: 1900, info: "relationships_stg_plays_title_id FAIL 1 (8,214 rows) · unique PASS · not_null PASS",
              caption: "Two tests pass, but the relationships test returns 8,214 rows: plays of title_id T-90412, which dim_titles does not contain. With severity error, dbt build marks everything downstream of stg_plays as skipped.",
              why: "If the fact table had built, its inner join would have silently dropped 8,214 plays of the most promoted new show. Skipping is the safer failure.", tip: "Orphan title: stop downstream.",
              decode: dec("06:01:01  60 of 580 FAIL 8214 relationships_stg_plays_title_id_ [FAIL 8214 in 0.83s]\n\nFailure in test relationships_stg_plays_title_id__title_id__ref_dim_titles_\n  Got 8214 results, configured to fail if != 0\n  compiled code at target/compiled/.../relationships_stg_plays_....sql\n\n-- run the compiled query to see them\ntitle_id   count\nT-90412    8214",
                [f("Failing rows", "8,214", "Each is a play whose title is not in dim_titles.", true), f("Cause", "new title, weekly catalogue feed", "The data is right; the reference data is late.", true), f("Effect", "downstream SKIP", "fct_daily_viewing, the two reports and their tests do not run.")]) },
        11: null, 12: null, 13: null,
        14: { type: "fail", ms: 6000, info: "Build done · PASS=380 ERROR=1 SKIP=179 · job FAILED · alert to #data-oncall",
              caption: "The build finishes with one error and 179 skipped nodes, all downstream of stg_plays. The job is marked failed and the on-call channel is alerted.",
              why: "run_results.json lists exactly what failed and what was skipped, so dbt retry can rerun just those after the fix.", tip: "1 error, 179 skipped." },
        15: stale15, 16: stale16
      } },
    { id: "late", label: "Incremental model misses late events",
      note: "In this variant fct_daily_viewing's incremental filter was written as 'where started_at > (select max(started_at) from {{ this }})', with no lookback, and the build runs every morning. A play recorded on a phone that was offline for a day arrives with an old started_at, so it is behind the high-water mark and is never selected.",
      fix: "Fix: filter on a lookback window that covers the latest arrival you expect (here 3 days), merge on the grain key so rebuilt days are replaced not duplicated, then backfill the affected period (a --full-refresh at a quiet time, or a targeted rebuild with a var for the date range). Prevent it: add a reconciliation test comparing total plays per day in the mart with stg_plays, and measure arrival lag (_loaded_at minus started_at) so the lookback is based on data, not a guess. Better still, filter on _loaded_at, the time the row arrived, rather than the event time.",
      patch: {
        11: { info: "Incremental filter: started_at > max(started_at) in FCT · no lookback",
              caption: "dbt adds the incremental filter as written: only plays that started after the latest one already in the table. Late events with an older started_at fall outside it.",
              why: "A high-water mark on event time assumes events arrive in order. Mobile and TV apps break that assumption every day.", tip: "Filter only looks forward." },
        12: { type: "fail", ms: 31000, info: "MERGE: 0 updated, 409 inserted · 61,300 late plays for 17 to 19 Nov never selected",
              caption: "The merge inserts yesterday's rows and updates nothing. About 61,000 plays that arrived late for the previous three days are skipped, today and every day after.",
              why: "Nothing errors. The build is green and faster than usual. The loss is permanent until someone backfills.", tip: "Green build, missing rows.",
              decode: dec("06:06:11  OK created sql incremental model MARTS.fct_daily_viewing [SUCCESS 409 in 31.0s]\n\n-- reconciliation that would catch it\nselect play_date, count(*) from STAGING.STG_PLAYS group by 1   -- 4,214,880 for 18 Nov\nselect play_date, sum(plays) from MARTS.FCT_DAILY_VIEWING group by 1  -- 4,156,020 for 18 Nov",
                [f("Updated", "0", "A healthy build updates the recent days with late plays."), f("Missing", "about 1.4% of plays", "Small enough to pass every test, large enough to change a title's rank.", true), f("Signal", "rows_affected dropped from ~1,600 to 409", "Watching run_results over time would show it.", true)]) },
        13: { info: "4 tests PASS · none of them checks completeness",
              caption: "All four tests pass. They check uniqueness, nulls, ranges and keys, and the missing rows break none of those rules.",
              why: "Tests only find what you ask about. Completeness needs its own test: compare the mart with its source.", tip: "Every test green." },
        16: { type: "fail", ms: 2400, info: "Dashboard undercounts plays by about 1.4% for every day since the change",
              caption: "'Title performance' looks normal, but every day is short by about 1.4%, and more for shows watched on phones while travelling. Nobody notices until finance's numbers disagree a month later.",
              why: "The quietest failure in analytics engineering: correct-looking numbers that are slightly wrong. Reconciliation tests and a lookback window prevent it.", tip: "Quietly wrong numbers." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "For each item say whether dbt does it, the warehouse does it, or neither: (1) work out that stg_plays must build before fct_daily_viewing (2) aggregate 12.6 M plays (3) copy play events from the app's API into RAW (4) turn {{ ref('stg_plays') }} into ANALYTICS.STAGING.STG_PLAYS (5) store the result rows of a view (6) run the unique test query.",
      hint1: "dbt plans and renders; the warehouse executes SQL; something else ingests.",
      hint2: "A view stores a query, not rows.",
      solution: "(1) dbt, from the DAG. (2) The warehouse. (3) Neither: an ingestion tool such as Fivetran, Airbyte or a custom loader. (4) dbt, during compile. (5) Neither: a view stores no rows. (6) The warehouse runs it; dbt renders it and reads the result.",
      why: "This split answers the most common interview opener: 'Is dbt an ETL tool?'" },
    { level: "Medium", task: "Write the YAML and tests for a new model dim_users with columns user_id, signup_date, plan (values: free, basic, premium) and country. Which tests would you add, and which one protects the grain?",
      hint1: "Every model gets a primary-key test.",
      hint2: "accepted_values fits a column with a fixed list.",
      solution: "models:\n  - name: dim_users\n    description: One row per user.\n    columns:\n      - name: user_id\n        data_tests: [unique, not_null]\n      - name: plan\n        data_tests:\n          - accepted_values:\n              arguments: { values: ['free', 'basic', 'premium'] }\n      - name: signup_date\n        data_tests: [not_null]\nThe unique + not_null pair on user_id protects the grain (one row per user). Country might get not_null with severity warn if some users never give it.",
      why: "Primary-key tests on every model are the habit reviewers look for first." },
    { level: "Interview", task: "'Walk me through what happens when you run dbt build in production.' Give a 90-second answer.",
      hint1: "Parse, DAG, select, compile, materialize, test, skip, artifacts.",
      hint2: "Say who does the work, and what happens on a failure.",
      solution: "dbt parses the project, every model, YAML and macro, into a manifest and a DAG from ref() and source(). It selects the nodes to run, then walks the DAG with N threads. For each model it compiles Jinja into plain SQL with environment-specific names, wraps it in the materialization's DDL or DML, a view, a table, or an incremental merge, and sends it to the warehouse, which does all the computation. Right after each model, its tests run as queries that return failing rows; an error-severity failure marks everything downstream as skipped, so bad data stops at the first layer. At the end dbt writes artifacts, manifest and run_results, used for docs, lineage, slim CI and monitoring. In our job freshness runs first so we never build on stale sources.",
      why: "This answer shows you understand dbt as a compiler and orchestrator, not a magic box." },
    { level: "Debug", task: "A teammate says: 'My model fct_watch_minutes works when I run it, but in the prod job it reads last week's data.' Their model starts with 'select * from ANALYTICS.PROD.STG_PLAYS_OLD'. What is wrong, and what two problems does it cause?",
      hint1: "How does dbt know about this dependency?",
      hint2: "Think about run order and environments.",
      solution: "The table name is hard-coded instead of using {{ ref('stg_plays') }}. (1) dbt does not know about the dependency, so there is no edge in the DAG: the model may run before stg_plays is rebuilt, and lineage and slim CI miss it. (2) The name does not change per environment, so dev and CI runs read production (or, here, an old copy). Fix: use ref(), and if it reads raw data, declare it as a source and use source().",
      why: "Hard-coded names are the most common dbt code-review comment." },
    { level: "Mini-project", task: "Mini-project 1 (every module builds on it): pick one dashboard you own at work. Write down its sources (raw tables), the staging models you would create (one per source table), the mart it should read (with its grain in one sentence), and three tests you would put on the mart. Draw the DAG on paper.",
      hint1: "Start from the dashboard's visuals, find the grain, then work back to sources.",
      hint2: "The grain sentence looks like 'one row per title per day'.",
      solution: "No single answer. Send it to me in chat and I will review the layering, the grain and the tests. Module 2 turns your sources into a real sources.yml with freshness, Module 3 picks materializations.",
      why: "Mapping your own report onto dbt is how this becomes a work skill and an interview story." }
  ];

  M.mistakes = [
    { m: "Hard-coding table names instead of ref() and source().", fix: "Always ref() models and source() raw tables, so the DAG, lineage and environments work." },
    { m: "Running dbt run in production and dbt test later (or never).", fix: "Use dbt build so each model's tests gate its downstream models." },
    { m: "Making every model incremental from day one.", fix: "Start with views and tables; go incremental when a full rebuild is too slow or costly, with a lookback for late data." },
    { m: "No primary-key test on a model.", fix: "unique + not_null (or unique_combination_of_columns) on the grain of every model." },
    { m: "Joins and business logic in staging models.", fix: "Staging is one-to-one cleaning; joins go in intermediate models and marts." },
    { m: "Deleting or loosening a failing test to get a green run.", fix: "Read the failing rows first; fix the data or the logic; change severity only by agreement." },
    { m: "Developing against the production schema.", fix: "Each developer has a dev target and schema; CI builds in a PR schema." },
    { m: "Thinking dbt moves or stores data.", fix: "dbt sends SQL; the warehouse stores and computes. Ingestion is a separate tool." }
  ];

  M.daily = [
    { p: "The content team says yesterday's numbers are missing at 09:00.", fix: "Open the job's last run: did freshness fail (ingestion), did a test fail (look at the failing rows), or did the run never start? Fix the cause and run dbt retry, then post a short note to the team." },
    { p: "You must change a column used by many dashboards.", fix: "Check lineage (dbt docs or the platform's lineage view) and exposures for everything downstream, open a PR, let slim CI build the modified model and its children, and tell the owners before merging." },
    { p: "A model has become slow and the warehouse bill is up.", fix: "Sort run_results.json by execution_time, read the compiled SQL of the slowest models, and check whether a big table should become incremental or a view chain should become a table." }
  ];

  M.spoken60 = "dbt is the transformation layer of an ELT stack. Data is loaded raw into the warehouse by an ingestion tool, and dbt turns it into clean, tested models using SQL that lives in Git. Each model is a SELECT in its own file; ref() and source() declare dependencies, so dbt builds a DAG and runs models in the right order. dbt itself is a compiler and runner: it renders Jinja into plain SQL with environment-specific names, wraps it in the right materialization, view, table or incremental merge, and the warehouse does all the work. Tests are queries that return bad rows, run right after each model in dbt build, and a failure skips everything downstream. Every run writes artifacts that power docs, lineage, slim CI and monitoring. In my own work that means staging views over raw events, incremental facts with a lookback for late plays, primary-key and relationship tests everywhere, freshness checks before the build, and dashboards that read only from tested marts.";

  M.interview = [
    { q: "Is dbt an ETL tool?",
      a: "No, it is the T in ELT. dbt does not extract or load data; an ingestion tool lands raw data in the warehouse. dbt then transforms it inside the warehouse with SQL: it compiles models, orders them by their ref() and source() dependencies, runs them through the warehouse's own engine and tests the results. Because dbt only sends SQL, it scales with the warehouse and can run on a small container.",
      followUp: "What does dbt add over scheduled SQL scripts? (Dependency ordering from ref, environments, tests that gate downstream models, documentation and lineage, code review in Git, slim CI.)" },
    { q: "Explain ref() and why it matters.",
      a: "ref('model') returns the fully qualified name of another model for the current target and records a dependency. That one function gives you three things: the DAG, so models run in the right order and can be selected with graph operators; environments, because the same code resolves to a dev, CI or prod schema; and lineage and documentation. source() does the same for raw tables and adds freshness checks.",
      followUp: "What breaks if someone hard-codes a table name? (No DAG edge so wrong run order, dev and CI read prod, lineage and slim CI miss it.)" },
    { q: "View, table, incremental, ephemeral: how do you choose?",
      a: "Views for light staging models: free to build and always current, but each read re-runs the SQL. Tables for marts that dashboards and many models read: a build cost, fast reads. Incremental for big facts where rebuilding everything daily is too slow or expensive, with a unique key and a lookback for late data. Ephemeral for small reusable logic that should be inlined as a CTE rather than built. I start simple and change a model's materialization when its build time or read cost says so.",
      followUp: "What is the main risk of incremental models? (Late or changed data outside the filter is missed, and logic changes need a full refresh or backfill.)" },
    { q: "How do dbt tests work, and what is your testing strategy?",
      a: "A test compiles to a query that returns failing rows; zero rows passes. Generic tests come from YAML (unique, not_null, accepted_values, relationships, package tests), singular tests are custom SQL files. In dbt build they run right after their model and an error skips downstream nodes. My strategy: primary-key tests on every model, relationships on foreign keys into marts, accepted values on status columns, freshness on sources, a reconciliation test on key facts, unit tests for complex logic, and severity warn with thresholds only where the business agrees a few bad rows are acceptable.",
      followUp: "How would you stop tests on a 2-billion-row table from costing too much? (A where config to test recent partitions, sampling, or testing at the incremental grain.)" },
    { q: "What is slim CI?",
      a: "Running only what a pull request changed. CI compares the PR's project with the production manifest.json, selects state:modified+ (changed nodes and everything downstream), and uses --defer so unchanged upstream refs read production objects instead of being rebuilt. It builds in a throwaway PR schema and reports test results on the PR. It makes CI fast and cheap even with thousands of models.",
      followUp: "Why include downstream nodes? (A change to a column or grain can break the models that read it.)" },
    { q: "Trap: 'All tests passed, so the numbers are correct.' Agree?",
      a: "No. Tests only check the assumptions you wrote down. A green build can still be wrong: an incremental model can miss late events, a join can drop rows without violating any key test, a source can be stale if freshness is not checked, and a metric can be defined differently from finance. Passing tests mean those specific rules hold. I add completeness and reconciliation checks, freshness, and agreed metric definitions to close the gaps.",
      followUp: "Give an example of a test that would catch silent row loss. (Compare row counts or sums per day between the mart and its staging source, within a tolerance.)",
      trap: "The trap is treating test coverage as proof of correctness. Tests prove only what they test." }
  ];
})();
