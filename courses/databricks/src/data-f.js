/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Databricks", "A cloud platform for data engineering, SQL analytics and ML on one copy of the data.", "A managed lakehouse platform built around Apache Spark, Delta Lake and Unity Catalog, running on Azure, AWS and Google Cloud.", "The whole scene: job, cluster, catalogue, tables, warehouse."),
    g("Lakehouse", "Warehouse-style reliable tables, stored as open files in a cheap data lake.", "An architecture combining data lake storage with table formats that add transactions, schema and governance.", "retail.gold.daily_revenue: Delta files in ADLS, queried like a warehouse table."),
    g("Workspace", "Your team's Databricks environment in the browser.", "A deployment unit holding notebooks, files, Git folders, jobs, compute definitions, queries and dashboards, attached to a Unity Catalog metastore.", "Where you saved daily_revenue at 16:40."),
    g("Control plane", "The part Databricks runs for you.", "Databricks-managed backend services: web app, APIs, scheduler, cluster manager, notebook storage, Unity Catalog.", "Lakeflow Jobs starting run 4417 at 02:00."),
    g("Compute plane", "Where the machines that process data run.", "Classic compute in the customer's cloud account, or serverless compute in a Databricks-managed account in the same region.", "The driver and six workers in your Azure subscription."),
    g("Cluster", "A group of machines running Spark for you.", "One driver node plus worker nodes running a Databricks Runtime; all-purpose (interactive) or job (one run).", "The 'etl' job cluster, deleted at 02:07."),
    g("Job cluster", "A cluster created for one job run and deleted after.", "Ephemeral classic compute defined in a job, billed at the jobs compute rate.", "3 min 48 s to start, then 3 minutes of work."),
    g("Serverless compute", "Compute Databricks runs and starts in seconds; no VMs in your account.", "Databricks-managed compute for notebooks, jobs, pipelines and SQL warehouses, billed in DBUs only.", "The 05:30 SQL warehouse, up in about 5 s."),
    g("Databricks Runtime (DBR)", "The software image a cluster runs.", "A versioned bundle of Apache Spark, Delta Lake, Photon and libraries; LTS versions get long-term support.", "17.3 LTS in the job's spark_version (E.G.)."),
    g("Photon", "A faster engine inside Databricks for SQL-like work.", "A native, vectorised query engine compatible with Spark APIs, used on supported compute.", "The 41 GB scan and aggregate."),
    g("DBU", "Databricks' unit of billing.", "Databricks Unit: normalised processing capability per hour; the rate per DBU depends on compute type, tier and cloud.", "About 1.6 DBU for run 4417 (E.G.)."),
    g("Unity Catalog", "One catalogue that names every table and decides who may use it.", "Databricks' governance layer: metastore, three-level namespace, privileges, credential vending, lineage, audit.", "Checking SELECT for sp-retail-etl."),
    g("Three-level name", "The full address of a table.", "catalog.schema.object in Unity Catalog.", "retail.silver.orders"),
    g("Service principal", "A robot identity for jobs and tools.", "A non-human identity in the account, used for automated workloads and API access.", "sp-retail-etl runs the job."),
    g("Credential vending", "Unity Catalog handing compute a temporary pass to one table's files.", "Issuing short-lived, path-scoped storage credentials after a privilege check.", "The one-hour read token in step 7."),
    g("Managed table", "A table whose files Unity Catalog owns and manages.", "A UC table stored in a UC-managed location; dropping it removes data after a retention period.", "retail.gold.daily_revenue."),
    g("Delta Lake", "A table format that makes lake files behave like a database table.", "Open-source storage layer of Parquet files plus a transaction log, giving ACID transactions, versioning and schema enforcement.", "Both tables in the scene."),
    g("Transaction log (_delta_log)", "The ledger listing which files make up each version.", "Ordered JSON commit files and Parquet checkpoints recording add and remove actions and metadata.", "00000000000000000412.json"),
    g("Commit", "The single step that publishes a change.", "Atomic creation of the next numbered log entry; optimistic concurrency resolves conflicts.", "Version 412 at 02:06:51."),
    g("Data skipping", "Not reading files that cannot match your filter.", "Using per-file min and max statistics in the Delta log to prune files before reading.", "61,400 files cut to 328."),
    g("SQL warehouse", "Compute built for SQL queries and BI tools.", "Databricks SQL compute endpoint (serverless, pro or classic) with sizing, scaling and auto stop.", "Serving Power BI at 05:30."),
    g("Lineage", "A record of which tables built which.", "Automatically captured table and column dependencies for UC workloads, in Catalog Explorer and system tables.", "silver.orders → gold.daily_revenue."),
    g("System tables", "Databricks' own tables about usage, cost, jobs and audit.", "Read-only UC tables under the system catalog, e.g. system.billing.usage, system.access.audit.", "Pricing run 4417.")
  ];

  M.flashcards = [
    { q: "Control plane vs compute plane?", a: "Control: Databricks runs the workspace, scheduler, cluster manager, Unity Catalog. Compute: machines that run code, in your account (classic) or Databricks' (serverless)." },
    { q: "Where does the data live?", a: "In your cloud storage (ADLS, S3, GCS) as Delta tables. Never 'inside' Databricks." },
    { q: "Why does a classic job cluster take minutes to start?", a: "VMs are created in your subscription and the Runtime boots. Pools or serverless cut it." },
    { q: "Job cluster vs all-purpose cluster?", a: "Job: one run, then deleted, cheaper DBU rate. All-purpose: interactive notebooks, shared, auto-terminate." },
    { q: "What does a SQL warehouse serve?", a: "SQL editor, dashboards and BI tools such as Power BI, with sizing and scaling for many queries." },
    { q: "Three privileges to read a table?", a: "USE CATALOG, USE SCHEMA, SELECT. Writing needs MODIFY." },
    { q: "How does compute get access to the files?", a: "Unity Catalog vends a short-lived credential scoped to the table's path after the privilege check." },
    { q: "What is a Delta table on disk?", a: "Parquet data files plus _delta_log: ordered JSON commits and Parquet checkpoints." },
    { q: "When do readers see a write?", a: "Only after the commit file appears; then the whole new version at once (snapshot isolation)." },
    { q: "Two writers commit at once?", a: "Optimistic concurrency: one wins; the other retries if no conflict, or fails cleanly." },
    { q: "Who should production jobs run as?", a: "A service principal in a group with exactly the needed grants." },
    { q: "Why never delete files in a table folder by hand?", a: "The log still lists them: the table breaks for every reader. Use DELETE, OPTIMIZE, VACUUM." }
  ];

  M.summary = [
    "Databricks is a lakehouse platform: Spark, Delta Lake and Unity Catalog over your own cloud storage.",
    "The control plane (Databricks-run) holds the workspace, code, jobs, cluster manager and Unity Catalog.",
    "The compute plane runs code: classic clusters and warehouses in your account, serverless in Databricks' account.",
    "Job clusters live for one run; classic ones pay minutes of start-up; serverless starts in seconds.",
    "Unity Catalog names everything catalog.schema.table, checks privileges for the running identity and vends short-lived credentials.",
    "A Delta table is Parquet files plus a transaction log; one atomic commit publishes each new version.",
    "Readers get consistent snapshots and can time travel; the log's statistics let queries skip most files.",
    "BI uses SQL warehouses on the same tables, with the same grants.",
    "Production habits: service principals, group grants at schema level, managed tables, alerts, no storage keys, no hand-editing files."
  ];

  M.cheatsheet = [
    "PLANES   control = workspace · notebooks · jobs · cluster manager · Unity Catalog   (Databricks runs it)",
    "         compute = classic (VMs in YOUR subscription) | serverless (Databricks' account)",
    "         data    = YOUR storage (ADLS/S3/GCS) as Delta: *.parquet + _delta_log/",
    "",
    "COMPUTE  all-purpose  = interactive notebooks · auto-terminate · higher DBU rate",
    "         job cluster  = one run, then deleted · 3-7 min start (classic)",
    "         serverless   = seconds to start · DBUs only · no capacity planning",
    "         SQL warehouse= SQL editor, dashboards, Power BI · size + scaling + auto stop",
    "",
    "UC       name     catalog.schema.table      e.g. retail.gold.daily_revenue",
    "         read     USE CATALOG + USE SCHEMA + SELECT      write  + MODIFY",
    "         grant    GRANT USE SCHEMA, SELECT ON SCHEMA retail.silver TO `etl-jobs`;",
    "         check    SHOW GRANTS ON TABLE x;   audit + lineage in system tables",
    "",
    "DELTA    DESCRIBE DETAIL t;   DESCRIBE HISTORY t;   SELECT * FROM t VERSION AS OF 411;",
    "         write = new files, then ONE atomic commit · readers = snapshot · VACUUM default 7 days",
    "",
    "COST     system.billing.usage (DBUs by sku, job, warehouse)   classic = DBUs + VM bill",
    "",
    "RULES",
    "  1  jobs run as a service principal, on job or serverless compute",
    "  2  grant to groups, at schema level",
    "  3  use table names, never abfss:// paths or storage keys",
    "  4  managed tables; never touch table folders by hand",
    "  5  alert on failure + check gold freshness",
    "  6  BI on a SQL warehouse, not the ETL cluster"
  ];

  M.checklist = [
    { kind: "Explain", text: "the control plane, the compute plane and where the data lives, using the nightly revenue job" },
    { kind: "Explain", text: "job clusters, all-purpose clusters, serverless and SQL warehouses, and why classic job clusters start slowly" },
    { kind: "Explain", text: "how Unity Catalog checks access and vends credentials, so nobody needs storage keys" },
    { kind: "Explain", text: "what a Delta commit is and why readers never see a half-written table" },
    { kind: "Do", text: "create a Delta table, read its history, time travel and run it as a job (Lab 1)" },
    { kind: "Debug", text: "a lost grant, a cluster that cannot start and files deleted outside Delta (the three replays)" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Files deleted outside Delta' replay, why did the dashboard break even though the job succeeded, why would the same delete be impossible if only Unity Catalog could write to that storage, and how would you recover the lost day?";

  M.whatChanged = "What changed: a notebook saved at 16:40 became run 4417 at 02:00. Three VMs appeared in your subscription, grew to seven, read 41 GB of a 14 TB table after skipping 99.7% of its files, wrote one 18 KB file, published it with one commit, and were deleted at 02:07. Unity Catalog checked three identities' rights and handed out three short-lived passes. At 05:30 a different compute engine read version 412 for Power BI. The data never left your storage.";

  M.progressNote = "PROGRESS NOTE · Databricks course\nDone: Module 1 Foundations (control plane vs compute plane; classic, job, serverless and SQL warehouse compute; Unity Catalog names, privileges and credential vending; Delta log, commits, snapshots, data skipping; lost grant, launch failure and out-of-band delete)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nWeak spots: [fill in from quiz misses, or 'none']\nMini-project 1: [your dashboard mapped onto Databricks]\nNext: Module 2 Compute and cost";

  M.next = { id: "m2", label: "Module 2", title: "Compute and cost",
    text: "We zoom into the compute plane and the bill. You will compare all-purpose, job, serverless and SQL warehouse compute on the same workload, read a Databricks Runtime version, see what autoscaling and Photon do, write a cluster policy, and price a run from system.billing.usage, so you can answer 'why did this cost that much?' with numbers.",
    how: "Take the 5-question quiz, send me your score, your teach-back and the mini-project, then say \"next module\"." };
})();
