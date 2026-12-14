/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.f1, MIN = 60000;

  M.failures = [
    { id: "none", label: "Healthy (one lake, one capacity)", note: "" },
    { id: "throttle", label: "Heavy backfill throttles the capacity", killNodes: [],
      note: "At 22:00 a finance analyst starts a one-off notebook in the Finance-Prod workspace to rebuild three years of ledger history. Finance-Prod sits on the same F64 as Sales-Prod. The job runs for five hours on a large custom pool.",
      fix: "Fix: (1) give production its own capacity, and put ad hoc, development and backfill work on another; (2) run big backfills in slices across several nights and check their CU cost on a small slice first; (3) watch the Capacity Metrics app and set alerts on utilisation and overage; (4) use the capacity's surge protection setting to cap background use (check current options); (5) in an emergency, scale the SKU up temporarily, or pause and resume, which bills the carried-forward usage and clears it. Move the Load slider: after the heavy night even a few dozen viewers push the capacity over.",
      patch: {
        10: [
          { from: "notebook", to: "capacity", type: "hit", ms: 200, info: "Sales notebook billed · E.G. 1,700 CU s (normal)",
            caption: "The sales notebook bills its usual 1,700 CU seconds. On its own, it is fine.",
            why: "The problem is not this job. It is what else is drawing from the same pool.", tip: "Normal job, shared pool." },
          { from: "notebook", to: "capacity", type: "fail", ms: 300, info: "Finance backfill: E.G. 7.5 M CU s in 5 h · smoothed use 135% of the F64",
            caption: "The finance backfill alone used about 7.5 million CU seconds, more than the F64's whole daily budget of 5.5 million. Smoothed over 24 hours, the capacity is now committed to about 135% use for the next day.",
            why: "Smoothing spreads the cost forward, so a heavy night keeps 'costing' tomorrow morning. Usage above 100% piles up as overage.", tip: "One job, one shared budget, overspent." }
        ],
        15: { from: "manager", to: "report", type: "req", info: "09:00 · opens report · capacity in overage",
              caption: "At 09:00 the manager opens the report. The capacity's carried-forward usage is now hours ahead of its budget.",
              why: "Fabric protects the capacity in stages: beyond about 10 minutes of future use interactive work is delayed, beyond about an hour it is rejected, and beyond about 24 hours background jobs are rejected too (check current thresholds).", tip: "Interactive work meets a throttled capacity." },
        16: { from: "report", to: "semantic", type: "fail", ms: 20000, info: "Interactive delay → then rejection: 'capacity limit exceeded'",
              caption: "Visuals spin, then fail with a capacity error. Sales-Prod did nothing wrong; it shares the pool with Finance-Prod.",
              why: "Throttling is per capacity, not per workspace. A noisy neighbour hurts everyone on the same SKU." },
        17: null,
        18: { from: "semantic", to: "report", type: "fail", ms: 100, info: "Regional review postponed · 40 managers affected",
              caption: "Forty regional managers see errors. The 09:30 review is postponed, and the platform team spends the morning in the Capacity Metrics app finding the cause.",
              why: "Capacity planning is a production concern. The fix is isolation and limits, not hoping jobs are small." }
      } },
    { id: "fallback", label: "Direct Lake falls back to DirectQuery", killNodes: [],
      note: "A developer built the Store Sales model on a SQL view, dbo.vw_sales_secure, in the SQL analytics endpoint, because the view applies row-level security by region. Direct Lake on the SQL endpoint cannot read views as Direct Lake, so every query on that table falls back to DirectQuery.",
      fix: "Fix: build Direct Lake models on Delta tables, not SQL views; define row-level security in the semantic model instead of in the endpoint; set the model's Direct Lake behaviour to 'Direct Lake only' so a fallback fails loudly instead of silently slowing down; check Performance analyzer for DirectQuery events; keep tables within your SKU's Direct Lake guardrails. Direct Lake on OneLake models do not fall back to DirectQuery at all (check current availability and differences).",
      patch: {
        12: { info: "Refresh 'Store Sales' · framing · vw_sales_secure is a view: marked for DirectQuery",
              caption: "Framing succeeds for dim_store, but the main fact table is a SQL view, so Power BI will send its queries to the SQL endpoint as DirectQuery.",
              why: "The refresh looks healthy. Nothing warns the report users.", tip: "A view in a Direct Lake model." },
        17: [
          { from: "semantic", to: "sqlep", type: "req", ms: 300, info: "Fallback: DAX becomes T-SQL on the endpoint",
            caption: "Instead of reading columns into memory, the model translates the visual's query into T-SQL and sends it to the SQL analytics endpoint, which applies the view's security and scans the data.",
            why: "DirectQuery fallback works, but every visual on every page view is now a SQL query.", tip: "Silent fallback." },
          { from: "sqlep", to: "onelake", type: "req", ms: 5200, info: "Endpoint scans fact_sales with RLS predicate · E.G. 5.2 s",
            caption: "The endpoint scans the Delta table with the security filter. It takes about five seconds, and it happens again for every visual and every viewer.",
            why: "Memory caching is lost, so 40 managers mean 40 times the SQL work and many more CUs." }
        ],
        18: { from: "semantic", to: "report", type: "fail", ms: 300, info: "Page loads in E.G. 9 s instead of under 1 s",
              caption: "The page appears after about nine seconds. Managers complain that 'Fabric is slow'. The numbers are right; the storage mode is wrong.",
              why: "Performance analyzer would show DirectQuery events on a model everyone believes is Direct Lake." }
      } },
    { id: "synclag", label: "SQL check runs before metadata sync", killNodes: [],
      note: "The team added a T-SQL quality check to the pipeline: right after the notebook, a Script activity counts 18 November rows through the SQL analytics endpoint and stops the pipeline if the count is zero. Tonight the endpoint's metadata sync is slow.",
      fix: "Fix: (1) run data checks in the notebook against the Delta table itself, where the data was just written; or (2) if the check must use T-SQL, refresh the endpoint's metadata first (Microsoft documents an API for this; check the current method) and wait for it; (3) make the failure message say 'endpoint not yet synced' versus 'no data', so on-call knows which; (4) alert on stale reports, not only failed runs.",
      patch: {
        11: [
          { from: "pipeline", to: "sqlep", type: "req", ms: 800, info: "02:04:12 Script activity: SELECT COUNT(*) … bill_date = '2026-11-18'",
            caption: "Seconds after the notebook commits, the pipeline's Script activity asks the SQL endpoint how many rows fact_sales has for 18 November.",
            why: "The data is in OneLake, but the endpoint's catalogue has not caught up yet.", tip: "A check reads too early." },
          { from: "sqlep", to: "pipeline", type: "fail", ms: 200, info: "Returns 0 rows (still on version 212) · pipeline stops",
            caption: "The endpoint still sees version 212, which has no 18 November rows, and returns zero. The check fails and the pipeline stops before refreshing the model.",
            why: "A false alarm. The check is right to be strict, but it is reading through a layer that lags." },
          { from: "onelake", to: "sqlep", type: "hit", ms: 6 * MIN, info: "02:10 metadata sync finally completes · v213 visible",
            caption: "Six minutes later the endpoint finishes its sync. Version 213 is now visible, but the pipeline has already ended.",
            why: "Nothing reruns the pipeline automatically." }
        ],
        12: null,
        14: { info: "08:10 analyst sees all 412 Park Street bills · the data was fine",
              caption: "At 08:10 the analyst's T-SQL shows the full day. The data was in the lakehouse all along; only the check ran too early.",
              why: "Confusing for on-call: the pipeline says 'no data', the SQL editor says otherwise." },
        17: { info: "Model still framed to 17 Nov (v212)", caption: "The semantic model was never re-framed, so it still points at version 212.", why: "The report is stale, not wrong." },
        18: { type: "fail", info: "Report shows 17 Nov as the latest day · '18 Nov missing'",
              caption: "The manager sees 17 November as the latest day and asks why yesterday is missing. Someone reruns the pipeline at 09:20.",
              why: "One timing assumption cost the morning review its data." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Put these in order from biggest to smallest container, and say what each one is: workspace, item, capacity, tenant, OneLake folder for a table.",
      hint1: "Which one do you pay for? Which one is a folder with permissions?",
      hint2: "OneLake is per tenant; a workspace is assigned to a capacity.",
      solution: "Tenant (your organisation; one OneLake) → capacity (compute you buy, e.g. F64; one or more workspaces assigned to it) → workspace (a folder of items with roles; a container in OneLake) → item (lakehouse, notebook, report …; a folder in that container) → table folder (Tables/fact_sales with its Parquet files and _delta_log).",
      why: "Most Fabric design and permission questions start with 'which capacity and which workspace'." },
    { level: "Easy", task: "Lakehouse, warehouse or SQL analytics endpoint? (a) A Python team writes Spark transforms on semi-structured JSON. (b) A SQL team needs UPDATE and multi-table transactions in T-SQL. (c) A Power BI analyst wants to SELECT from tables a notebook built. (d) You must store raw CSV and image files.",
      hint1: "Which one is read-only?",
      hint2: "Only one of them has a Files area for arbitrary files.",
      solution: "a lakehouse (Spark-first) · b warehouse (full T-SQL DML and transactions) · c the lakehouse's SQL analytics endpoint (read-only T-SQL, no copy) · d lakehouse Files area.",
      why: "Choosing the item by the team's skills and write needs is the most common Fabric architecture question." },
    { level: "Medium", task: "Your F64 shows nightly background use of 70% of the daily budget and morning interactive peaks of 45%. Finance wants to add a backfill that would cost an estimated 3 M CU seconds. Is it safe to run tonight? Show the arithmetic, then say what you would do.",
      hint1: "Daily budget = 64 × 86,400 CU s.",
      hint2: "Background is smoothed over 24 hours, so add the backfill to the background share.",
      solution: "Budget ≈ 5.53 M CU s per day. 3 M ÷ 5.53 M ≈ 54%, so background goes from 70% to about 124% for the next 24 hours, before any interactive use: the capacity would be in overage and morning reports would be delayed or rejected. Instead: run it on a separate (pay-as-you-go, paused afterwards) capacity, or split it into four nightly slices of about 0.75 M CU s (about 14% each, total background ≈ 84%), and test the cost on one slice first.",
      why: "Interviewers love capacity arithmetic because it shows you understand smoothing, not just the product names." },
    { level: "Interview", task: "'We have Azure SQL, ADLS, Synapse pipelines and Power BI Premium with Import models. Why would we move to Fabric, and what would you migrate first?' Answer in 5 or 6 sentences.",
      hint1: "Name the concrete pain Fabric removes, and the risk it brings.",
      hint2: "Start with a slice that proves Direct Lake and capacity sizing.",
      solution: "Fabric would let us keep one copy of each table in OneLake and serve it to Spark, T-SQL and Power BI, which removes the lake-to-warehouse load and the Import refreshes, along with their drift and refresh windows. It also puts ingestion, engineering and BI under one security and lineage model and one capacity bill. I would start with one domain, such as daily store sales: shortcut the existing ADLS data into a lakehouse, rebuild the gold tables as Delta, and put a Direct Lake model behind one existing report, measuring CU use and query times against today. If that holds, move pipelines over gradually. The main risks are capacity sizing and noisy neighbours, Direct Lake guardrails and fallback, and features that differ from Synapse, so I would plan isolation and a parallel run.",
      why: "A strong answer is incremental, names the benefit in terms of copies and refreshes, and names the risks." },
    { level: "Debug", task: "Reports on the Store Sales model were fast for months. Since last Tuesday they take 8 to 10 seconds per page. The data volume did not change much. Nobody changed the capacity. What do you check, in order?",
      hint1: "Which storage mode is each table actually using now?",
      hint2: "Look at what changed in the model last Tuesday, and at Performance analyzer.",
      solution: "1) Performance analyzer or a trace: are queries showing DirectQuery events? If yes, the model is falling back. 2) Model change history: did someone add a SQL view, endpoint-defined RLS, or a table that exceeds the SKU's Direct Lake guardrails? 3) Capacity Metrics: is the capacity throttling (interactive delay) because of a new background job? 4) Table health: did a change turn off V-Order or create thousands of small files? Fix the cause (tables not views, RLS in the model, compaction with OPTIMIZE), and set Direct Lake behaviour to 'Direct Lake only' so a future fallback fails loudly.",
      why: "Slow Direct Lake is almost always fallback, throttling or table layout. Checking in that order saves hours." },
    { level: "Mini-project", task: "Mini-project 1 (keep it, later modules build on it) · Map one report you own at work onto Fabric. Pick a real Power BI report your team reads every week. Acceptance criteria: (1) name its sources and how often each changes; (2) draw its path in Fabric terms: where the data lands (lakehouse or warehouse, which Files and Tables folders), which item moves it (pipeline, notebook, Dataflow Gen2) and when; (3) name the bronze, silver and gold tables with their grain in one line each; (4) say which storage mode the model would use (Direct Lake, Import or DirectQuery) and one reason; (5) estimate the busiest hour on the capacity and what else runs then; (6) list one thing that would break it, from this module's failures.",
      hint1: "Start from the report and walk backwards: which tables does the model read, and where does each come from today?",
      hint2: "Grain in one line: 'one row per bill line per day', 'one row per store'. If you cannot say it, the table is not ready for gold.",
      solution: "A strong answer, for a weekly content-performance report: 'Sources: the playback events export (hourly files), the titles catalogue (Azure SQL, changes daily) and the subscriber table (daily). Path: a 01:00 pipeline copies yesterday's event files into lh_content Files/bronze/events/ and copies titles with a watermark; a notebook MERGEs silver_events (one row per play event, deduped on event_id) and silver_titles; a second notebook builds gold fact_viewing (one row per profile per title per day) and dim_title (one row per title). The model uses Direct Lake on gold because the tables are Delta, the report needs to be fresh by 09:00 and the fact table is 400 M rows, too slow to import twice a day. Busiest hour: 08:30 to 09:30, when the gold build finishes and 60 managers open the report; the finance backfill must not run then. What breaks it: a backfill throttling the capacity, as in the replay.'",
      why: "You will explain this exact mapping in interviews and to your team. Doing it once on your own report makes every later module concrete." }
  ];

  M.mistakes = [
    { m: "Thinking Fabric is 'just Power BI Premium renamed'.", fix: "Power BI is one experience. Fabric adds OneLake, Data Factory, Spark, warehouse, real time and more, all on one capacity." },
    { m: "Putting development, ad hoc and production workspaces on one capacity.", fix: "Isolate production capacity; heavy experiments go elsewhere or run in a scheduled, sized window." },
    { m: "Copying the same table into several lakehouses 'for each team'.", fix: "Use shortcuts and permissions to share one copy (Module 2)." },
    { m: "Expecting to INSERT or UPDATE through a lakehouse's SQL analytics endpoint.", fix: "It is read-only. Write with Spark, pipelines or Dataflow, or use a warehouse for T-SQL writes." },
    { m: "Appending in notebooks that pipelines may retry.", fix: "MERGE on the business key, or overwrite one partition with replaceWhere." },
    { m: "Building Direct Lake models on SQL views or with endpoint RLS, then wondering why it is slow.", fix: "Model on Delta tables; define RLS in the semantic model; set 'Direct Lake only' to catch fallback." },
    { m: "Sizing the SKU by guesswork.", fix: "Trial or pay-as-you-go first, measure in the Capacity Metrics app, then reserve." },
    { m: "Making everyone workspace Admin.", fix: "Use Admin, Member, Contributor and Viewer roles deliberately; give report readers app access, not workspace roles (Module 8)." }
  ];

  M.daily = [
    { p: "'Fabric is slow today' from several teams at once.", fix: "Open the Capacity Metrics app first: check utilisation, overage and throttling, then find the top background items for the last 24 hours." },
    { p: "A notebook finished but SQL users do not see the new rows yet.", fix: "Check the SQL analytics endpoint's metadata sync; refresh it or wait, and query the Delta table from Spark to confirm the data is there." },
    { p: "A manager asks 'how fresh is this number and where does it come from?'", fix: "Show the model's last refresh in refresh history, then the workspace lineage view back to the source." }
  ];

  M.spoken60 = "Microsoft Fabric is Microsoft's SaaS analytics platform: Data Factory, Spark data engineering, a SQL warehouse, real-time analytics and Power BI in one product, on one lake and one compute bill. Two ideas matter most. First, OneLake: one logical lake per tenant, built on ADLS Gen2, where tables are stored as Delta Parquet, so a notebook, the SQL analytics endpoint and a Direct Lake Power BI model all read the same copy. Second, capacity: you buy an F SKU, like an F64 with 64 capacity units, and every job and query in its workspaces draws from that pool, with background work smoothed over 24 hours and throttling if you overspend. In a typical design I land raw data with a pipeline into a lakehouse, build silver and gold Delta tables idempotently with Spark or T-SQL, serve SQL users through the endpoint and reports through Direct Lake, and isolate production capacity and monitor it in the Capacity Metrics app. Governance comes from workspace roles, labels, endorsement and lineage.";

  M.interview = [
    { q: "What is Microsoft Fabric, in two minutes?",
      a: "Fabric is a SaaS analytics platform that brings ingestion, data engineering, warehousing, data science, real-time analytics and Power BI into one product. Everything stores data in OneLake, one lake per tenant built on ADLS Gen2, with tables in the open Delta Parquet format, so different engines share one copy instead of copying data between services. Compute comes from capacities: you buy an F SKU and every workspace on it shares those capacity units. You organise work in workspaces, which hold items such as lakehouses, warehouses, pipelines, notebooks, semantic models and reports, with roles and lineage built in. The value is fewer copies, fewer integrations and one governance model; the cost is that you accept a shared, SaaS-managed environment.",
      followUp: "How is it different from Azure Synapse Analytics? (Synapse is PaaS you provision piece by piece with its own storage accounts and pools; Fabric is SaaS with OneLake and shared capacity built in, and Power BI is a native part of it.)" },
    { q: "Lakehouse or warehouse in Fabric? How do you choose?",
      a: "Both store Delta Parquet in OneLake and both can be queried with T-SQL, so the choice is mostly about how you write data and who writes it. A lakehouse is Spark-first: it has a Files area for any files plus Delta tables, it suits Python and Spark teams and semi-structured data, and its SQL analytics endpoint is read-only. A warehouse is T-SQL-first: full INSERT, UPDATE, DELETE and MERGE, multi-table transactions, stored procedures, which suits SQL teams and classic dimensional loading. Many platforms use both: lakehouse for bronze and silver, warehouse or lakehouse for gold, joined with cross-database queries or shortcuts.",
      followUp: "Can a report use tables from both? (Yes. A semantic model can use tables from both, and the endpoint and warehouse can be joined with three-part names in the same workspace.)",
      trap: "Trap: saying the lakehouse cannot be queried with SQL. It can, read-only, through its SQL analytics endpoint." },
    { q: "Explain Direct Lake. Why does it matter, and what can go wrong?",
      a: "Direct Lake is a Power BI storage mode where the semantic model reads Delta Parquet columns straight from OneLake into its in-memory engine when queries need them. Import mode copies all data into the model on each refresh, and DirectQuery sends every query to the source. Direct Lake gets close to Import speed without the copy or long refreshes: refresh is just framing, a metadata update to the latest Delta version. What can go wrong: guardrails per SKU on table size and memory, and fallback to DirectQuery on the SQL endpoint for things like views or endpoint-defined security, which silently slows reports. I model on tables, keep RLS in the model, use V-Order and compaction, and set the model to Direct Lake only so fallback is visible.",
      followUp: "Why is the first query after a refresh slower? (Columns are evicted at framing and must be transcoded into memory again on first use.)" },
    { q: "Our reports were throttled this morning. Walk me through what happened and how you would stop it recurring.",
      a: "Every workspace on a capacity shares its capacity units. Background operations such as notebooks and pipelines are smoothed over 24 hours, interactive ones over a few minutes. If a heavy job, say a backfill, consumes more than the capacity's budget, the smoothed future usage builds up as overage. Past roughly ten minutes of overage Fabric delays interactive requests, past about an hour it rejects them, and past a day it rejects background work too. I would confirm it in the Capacity Metrics app and find the item. To stop it recurring: isolate production on its own capacity, cap or schedule heavy jobs, test their cost on a slice, alert on utilisation, and use surge protection. Short term, scaling up or pause and resume clears the overage at a cost.",
      followUp: "Why didn't the problem show up while the backfill was running at 23:00? (Bursting let it run above 100% and smoothing pushed the cost forward; the overage became visible as throttling the next morning.)",
      trap: "Trap: blaming the report or the workspace. Throttling is a capacity-level effect, so look at everything on that capacity." },
    { q: "What is OneLake and what problem does it solve?",
      a: "OneLake is a single, logical data lake for the whole tenant, provisioned automatically with Fabric and built on ADLS Gen2, so it speaks the same APIs. Workspaces act as containers and items as folders, and tables are stored as Delta Parquet. It solves data sprawl: instead of every team and every engine having its own storage account and copy, all Fabric engines read and write the same files, and shortcuts can point to data in ADLS, S3 or other workspaces without copying it. Governance and security can then be applied in one place.",
      followUp: "When would you still copy data rather than use a shortcut? (When the source is slow or far away, needs reshaping, or when you need an isolated snapshot; Module 2.)" },
    { q: "How would you make a Fabric nightly load safe to rerun?",
      a: "Give every run a fixed business date or watermark window from the pipeline, land raw files unchanged in a date folder, MERGE silver on the business key, and overwrite gold one date slice at a time with replaceWhere. Test uniqueness and reconcile totals to the source before refreshing the semantic model, so reports only ever switch to a complete, checked version. Then a retry or a manual rerun for any day produces the same result.",
      followUp: "What does the Delta log give you here? (Atomic commits so readers never see half a write, and time travel to compare or roll back versions.)" }
  ];
})();
