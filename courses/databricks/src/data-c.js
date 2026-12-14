/* ===== Module 1 steps 1-10 (part C). t is computed from ms and at. ===== */
(function () {
  var S = window.COURSE.modules.m1.steps, H = 3600000, RUN = 9 * H + 20 * 60000; /* 19 Nov 02:00 */
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  var CODE = "# Notebook: /Repos/retail/etl/daily_revenue   (Python, Databricks)\nfrom datetime import date, timedelta\nfrom pyspark.sql import functions as F\n\ndbutils.widgets.text(\"run_date\", \"\")\nrun_date = date.fromisoformat(dbutils.widgets.get(\"run_date\"))   # 2026-11-19\nds = str(run_date - timedelta(days=1))                                # 2026-11-18\n\norders = spark.table(\"retail.silver.orders\").where(F.col(\"order_date\") == ds)\nstores = spark.table(\"retail.silver.stores\")\n\ndaily = (orders.where(\"status = 'paid'\")\n    .withColumn(\"net\", F.col(\"amount\") - F.col(\"discount\"))\n    .join(stores.select(\"store_id\", \"region\"), \"store_id\")\n    .groupBy(\"region\", \"category\")\n    .agg(F.sum(\"net\").alias(\"net_revenue\"), F.count(\"*\").alias(\"lines\"))\n    .withColumn(\"order_date\", F.lit(ds).cast(\"date\")))\n\n(daily.write.mode(\"overwrite\")\n      .option(\"replaceWhere\", f\"order_date = '{ds}'\")\n      .saveAsTable(\"retail.gold.daily_revenue\"))";
  var JOB = "{\n  \"name\": \"daily_revenue\",\n  \"schedule\": { \"quartz_cron_expression\": \"0 0 2 * * ?\",\n                \"timezone_id\": \"Asia/Kolkata\" },\n  \"run_as\": { \"service_principal_name\": \"sp-retail-etl\" },\n  \"tasks\": [{\n    \"task_key\": \"build_gold\",\n    \"notebook_task\": {\n      \"notebook_path\": \"/Repos/retail/etl/daily_revenue\",\n      \"base_parameters\": { \"run_date\": \"{{job.start_time.iso_date}}\" }\n    },\n    \"job_cluster_key\": \"etl\"\n  }],\n  \"job_clusters\": [{\n    \"job_cluster_key\": \"etl\",\n    \"new_cluster\": {\n      \"spark_version\": \"17.3.x-scala2.13\",\n      \"node_type_id\": \"Standard_D8ds_v5\",\n      \"autoscale\": { \"min_workers\": 2, \"max_workers\": 8 },\n      \"data_security_mode\": \"SINGLE_USER\"\n    }\n  }],\n  \"email_notifications\": { \"on_failure\": [\"data-oncall@retailco.example\"] }\n}";
  window.COURSE.modules.m1.code = CODE;

  S.push({
    n: 1, from: "you", to: "ws", type: "req", at: 0, ms: 1200, info: "Save notebook daily_revenue + job definition (schedule 02:00, run as sp-retail-etl)",
    caption: "Yesterday at 16:40 you saved the notebook in a Git folder in the workspace and created a job that runs it every night at 02:00 on its own cluster, as the service principal sp-retail-etl.",
    why: "Your code and the job's settings live in the control plane, run by Databricks. Nothing has touched data yet, and no machine is running for this job.",
    deep: "A workspace is your team's Databricks environment: notebooks, files, Git folders, jobs, cluster definitions, SQL queries and dashboards. It lives in the control plane. A job (Lakeflow Jobs, formerly Workflows) is a scheduled or triggered set of tasks; each task runs a notebook, Python file, SQL, a pipeline or more, on job compute. 'Run as' sets which identity the run uses for every permission check. Production jobs should run as a service principal, a non-human identity, so the job does not break when a person changes team or leaves, and so its permissions can be exactly what the job needs.",
    say: "I keep production code in Git folders and run scheduled jobs as a service principal on job compute, never on my own account or an always-on cluster.",
    tip: "Code and schedule are saved. No machines yet.",
    decode: {
      parts: [{ name: "Notebook", share: 35, fields: [
        f("Path", "/Repos/retail/etl/daily_revenue", "A Git folder: the notebook is versioned in your Git provider and reviewed like code.", true),
        f("Language", "Python (PySpark) + one widget", "dbutils.widgets lets the job pass run_date in, instead of hard-coding a date.")
      ] }, { name: "Job", share: 40, fields: [
        f("Schedule", "0 0 2 * * ? · Asia/Kolkata", "Quartz cron: second 0, minute 0, hour 2, every day, in IST. Always set the time zone explicitly."),
        f("Run as", "sp-retail-etl", "A service principal. Every table check tonight is made for this identity, not for you.", true),
        f("Compute", "new job cluster, autoscale 2 to 8", "Created for this run only and deleted after. Module 2 compares this with serverless.", true)
      ] }, { name: "Alerts", share: 25, fields: [
        f("On failure", "email data-oncall", "Without this, a failed run is discovered by the business at 10:00.", true),
        f("Retries", "default: none", "Retries help with flaky capacity, never with a missing permission.")
      ] }],
      raw: "# Job definition (Jobs API 2.2 JSON, trimmed)\n" + JOB + "\n\n" + CODE
    }
  });

  S.push({
    n: 2, from: "jobs", to: "cm", type: "req", at: RUN, ms: 300, info: "02:00 trigger fires · run 4417 · request a job cluster",
    caption: "At exactly 02:00 IST the scheduler starts run 4417 of daily_revenue, with run_date = 2026-11-19 (so the notebook processes ds = 2026-11-18), and asks the cluster manager for the job cluster described in the job.",
    why: "The scheduler and the cluster manager are both Databricks services in the control plane. They decide when and what to run; they never see your data.",
    deep: "Each job run gets a run ID and its own page with task status, timings, the notebook output and links to the cluster's logs and Spark UI. The job's parameters are filled in from dynamic value references such as {{job.start_time.iso_date}}, the run's start date; the notebook subtracts one day to get the day it processes, so a rerun on any date processes the day before it. A run can also be started by a file arriving, a table changing, another job, the API or the 'Run now' button.",
    say: "The control plane schedules the run and requests compute; it holds metadata and code, not my data.",
    tip: "Run 4417 starts and asks for machines.",
    decode: {
      parts: [{ name: "Run", share: 50, fields: [
        f("Run ID", "4417", "Find it on the job's Runs tab. Every log and metric links back to it.", true),
        f("Trigger", "schedule · 02:00:00 IST", "Other triggers: file arrival, table update, continuous, API, manual."),
        f("Parameter", "run_date = 2026-11-19 → ds = 2026-11-18", "Passing the date in, instead of calling now() in the code, makes reruns for any day easy.", true)
      ] }, { name: "Compute request", share: 50, fields: [
        f("Cluster", "job cluster 'etl' · new", "A fresh cluster per run: clean, isolated, and billed at the lower jobs compute rate."),
        f("Identity", "sp-retail-etl", "The cluster is tied to this identity (dedicated or single user access mode)."),
        f("Who runs this", "Databricks control plane", "Managed by Databricks; you do not operate these services.")
      ] }],
      raw: "POST /api/2.2/jobs/run-now   (internally, by the scheduler)\n{ \"job_id\": 812, \"job_parameters\": { \"run_date\": \"2026-11-19\" } }\n\nrun_id: 4417   state: PENDING   cluster: creating job cluster 'etl'"
    }
  });

  S.push({
    n: 3, from: "cm", to: "driver", type: "req", ms: 228000, info: "Create 1 driver + 2 worker VMs in your Azure subscription · boot Databricks Runtime",
    caption: "The cluster manager calls Azure, inside the company's own subscription, to create three Standard_D8ds_v5 VMs, boots the Databricks Runtime image on them and starts Spark. This takes almost four minutes.",
    why: "Classic compute runs in your cloud account, in your network, on VMs you pay Azure for. Creating them from nothing is the start-up cost every classic job cluster pays.",
    deep: "The compute plane is where code actually runs. For classic compute it is your Azure subscription (or AWS or GCP account), often in a virtual network you control (VNet injection), which is what security teams like. The Databricks Runtime (DBR) is a tested bundle of Apache Spark, Delta Lake, Photon, Python, Java and common libraries; LTS (long-term support) versions are the safe choice for production jobs. Typical classic start-up is 3 to 7 minutes. Ways to shorten it: instance pools (keep idle VMs warm), or serverless jobs compute, where Databricks runs the machines in its own serverless compute plane and starts them in seconds. You then pay only DBUs, no separate VM bill.",
    say: "Classic clusters are VMs in our own subscription and network; serverless runs in Databricks' account. Classic job clusters cost us a few minutes of start-up per run.",
    tip: "About 4 minutes building VMs in your subscription.",
    decode: {
      parts: [{ name: "Cloud", share: 40, fields: [
        f("Where", "your Azure subscription · managed resource group", "Databricks creates and deletes these VMs for you, but they are yours: you see them, and Azure bills you for them."),
        f("VMs", "3 × Standard_D8ds_v5 (8 vCPU, 32 GB)", "One driver and two workers to start with; autoscaling can add up to 6 more workers.", true),
        f("Network", "your VNet (VNet injection)", "Traffic to your storage can stay on private endpoints.", true)
      ] }, { name: "Runtime", share: 35, fields: [
        f("DBR", "17.3 LTS (Spark 4.0)", "E.G. a recent LTS release. Pin an LTS version in jobs and upgrade on purpose.", true),
        f("Photon", "on", "Databricks' vectorised engine for SQL and DataFrame work. Faster scans and aggregations, at a higher DBU rate.", true)
      ] }, { name: "Time", share: 25, fields: [
        f("Start-up", "about 3 min 48 s", "Normal for classic. Serverless jobs compute usually starts in seconds.", true),
        f("Billing starts", "when VMs are up", "Both Azure (VM cost) and Databricks (DBUs) bill from here on.")
      ] }],
      raw: "Cluster event log  (cluster 1119-020000-ab12cd34)\n02:00:00  CREATING           Requesting 3 nodes of Standard_D8ds_v5\n02:02:41  INIT_SCRIPTS_*     (none configured)\n02:03:39  STARTING           Spark driver started\n02:03:48  RUNNING            Cluster is running with 2 workers"
    }
  });

  S.push({
    n: 4, from: "driver", to: "workers", type: "resp", ms: 6000, info: "2 workers register with the driver · 16 task slots ready",
    caption: "Spark starts on the driver VM and the two worker VMs register as executors. The cluster now has 16 cores ready for tasks, and can autoscale to 8 workers if work queues up.",
    why: "This is the same driver and executor picture as in the PySpark course. Databricks wraps it, but inside the cluster it is plain Spark.",
    deep: "On Databricks, one driver node hosts the Spark driver (and your notebook's Python process), and each worker node runs one executor that uses all its cores. Autoscaling watches the queue of pending tasks: if tasks wait, it adds workers up to max_workers; if workers sit idle, it removes them. Job clusters use optimised autoscaling that scales down fairly quickly. Access mode matters for governance: 'dedicated' (formerly single user) and 'standard' (formerly shared) are the Unity Catalog-enabled modes; the old 'no isolation' mode cannot use Unity Catalog securely.",
    say: "Inside, a Databricks cluster is one Spark driver plus one executor per worker node, with autoscaling between min and max workers.",
    tip: "Spark is up: 16 slots, room to grow to 64.",
    decode: {
      parts: [{ name: "Cluster", share: 60, fields: [
        f("Driver", "1 node · 8 cores · 32 GB", "Runs the notebook and plans the work.", true),
        f("Workers now", "2 × 8 cores = 16 slots", "Each core runs one task at a time.", true),
        f("Autoscale", "min 2, max 8", "Max 8 workers = 64 slots. The max is also your cost cap.")
      ] }, { name: "Mode", share: 40, fields: [
        f("Access mode", "Dedicated (single user: sp-retail-etl)", "UC-enabled. Only this identity's code runs here."),
        f("Spark UI", "linked from the run page", "Same Spark UI as open-source Spark, plus a query profile for SQL.")
      ] }],
      raw: "Spark UI · Executors\nID      Address        Cores  Memory   Status\ndriver  10.20.4.5      8      ~18 GB   Active\n0       10.20.4.6      8      ~18 GB   Active\n1       10.20.4.7      8      ~18 GB   Active"
    }
  });

  S.push({
    n: 5, from: "ws", to: "driver", type: "req", ms: 900, info: "Notebook source from Git folder + ds parameter sent to the driver · cell 1 runs",
    caption: "The control plane sends the notebook's code and the parameter run_date = 2026-11-19 to the driver, and the first cell runs. Everything up to the write is lazy Spark: it only builds a plan.",
    why: "Code travels from the control plane to compute at run time. The data never travels the other way to the control plane; only results, logs and status do.",
    deep: "In a notebook task the driver runs each cell in order. spark is created for you (a ready SparkSession), as are dbutils (utilities for widgets, secrets and files) and display(). spark.table('retail.silver.orders') refers to a table by its Unity Catalog name instead of a storage path; that one change is what lets governance, lineage and auditing work. The read and transformations are lazy, exactly as in the PySpark course; the write at the end is the action that starts the Spark job.",
    say: "In Databricks I read and write tables by their three-level Unity Catalog name, not by storage path, so permissions and lineage apply.",
    tip: "Code arrives. Tables are named, not paths.",
    decode: {
      parts: [{ name: "Code", share: 55, fields: [
        f("Read", "spark.table(\"retail.silver.orders\")", "catalog.schema.table. No abfss:// path, no keys in the notebook."),
        f("Filter", "order_date == ds", "Only yesterday. Delta will use file statistics to skip the other 729 days."),
        f("Write", "saveAsTable(...) with replaceWhere", "Overwrites only that day's rows, so a rerun replaces instead of doubling.")
      ] }, { name: "Notebook objects", share: 45, fields: [
        f("spark", "ready-made SparkSession", "No builder code needed on Databricks."),
        f("dbutils.widgets", "run_date = 2026-11-19", "Job parameters arrive as widget values; the code derives ds = 2026-11-18.", true)
      ] }],
      raw: CODE
    }
  });

  S.push({
    n: 6, from: "driver", to: "uc", type: "req", ms: 120, info: "Resolve retail.silver.orders · check USE CATALOG, USE SCHEMA, SELECT for sp-retail-etl",
    caption: "When Spark plans the read, the driver asks Unity Catalog two things: where is retail.silver.orders, and may sp-retail-etl read it?",
    why: "Every table access goes through one checkpoint. Permissions are not in the notebook or the cluster; they are in Unity Catalog, the same for every workspace and tool.",
    deep: "Unity Catalog is the governance layer: one metastore per region holds catalogs, schemas (databases) and objects (tables, views, volumes, functions, models). To read a table, the identity needs USE CATALOG on retail, USE SCHEMA on retail.silver and SELECT on the table (or inherited from the schema or catalog). Privileges are usually granted to groups, and service principals are added to groups. Ownership, row filters and column masks are also checked here. Every check is written to the audit log, which you can query in system tables.",
    say: "Unity Catalog checks USE CATALOG, USE SCHEMA and SELECT for the run's identity before any file is read; grants go to groups, ideally at schema level.",
    tip: "May this identity read this table?",
    decode: {
      parts: [{ name: "Name", share: 40, fields: [
        f("Catalog", "retail", "Top level, often one per business domain or environment (dev, prod).", true),
        f("Schema", "silver", "A group of tables. Here, one medallion layer.", true),
        f("Table", "orders", "A managed Delta table.", true)
      ] }, { name: "Check", share: 60, fields: [
        f("Identity", "sp-retail-etl (member of group etl-jobs)", "The 'run as' of the job, not you.", true),
        f("Needs", "USE CATALOG retail · USE SCHEMA retail.silver · SELECT", "All three. Missing any one gives PERMISSION_DENIED."),
        f("Found", "SELECT ON SCHEMA retail.silver TO etl-jobs", "Granted at schema level, so it covers every table in silver, including new ones.")
      ] }],
      raw: "-- What the admin granted (once):\nGRANT USE CATALOG ON CATALOG retail TO `etl-jobs`;\nGRANT USE SCHEMA, SELECT ON SCHEMA retail.silver TO `etl-jobs`;\nGRANT USE SCHEMA, SELECT, MODIFY ON SCHEMA retail.gold TO `etl-jobs`;\n\n-- Check it yourself:\nSHOW GRANTS ON SCHEMA retail.silver;"
    }
  });

  S.push({
    n: 7, from: "uc", to: "driver", type: "resp", ms: 80, info: "Allowed · table location + short-lived credential scoped to that path",
    caption: "Unity Catalog says yes and returns the table's storage location together with a temporary credential that can read only that table's folder, for about an hour.",
    why: "No one, not even the job, holds a storage key. Access is granted per table, per run, and expires, so revoking a grant in Unity Catalog actually stops access.",
    deep: "This is called credential vending. An admin once registered a storage credential (on Azure, usually an Access Connector for Azure Databricks, which is a managed identity with rights on the storage account) and an external location or a metastore-managed storage root. When a check passes, UC uses that identity to mint a short-lived token scoped to the table's path and gives it to the compute. The cluster never sees the managed identity's own secrets. That is why notebooks should not contain storage account keys or SAS tokens: they bypass Unity Catalog's checks, audit and lineage.",
    say: "Unity Catalog vends short-lived, path-scoped credentials to compute, so users never need storage keys and every access is checked and audited.",
    tip: "A one-hour pass to one table's folder.",
    predict: { question: "The service principal has no storage keys and no rights on the storage account at all. How will the workers read the files?",
      options: ["The workspace stores the storage account key and injects it into every notebook", "Unity Catalog hands the cluster a short-lived credential that works only for this table's path", "The control plane copies the files into Databricks first"], answer: 1,
      explain: "Unity Catalog checked the grant and vended a temporary, path-scoped credential, using an identity only it controls. Nothing is copied; the data stays in your storage. And because users and jobs never hold storage keys, a grant revoked in Unity Catalog really removes access." },
    decode: {
      parts: [{ name: "Location", share: 45, fields: [
        f("Path", "abfss://uc@retailcolake.dfs.core.windows.net/…/orders", "Managed tables live under a UC-managed root; the path is an internal detail you do not use in code.", true),
        f("Type", "MANAGED", "Unity Catalog owns the files' layout and cleanup.")
      ] }, { name: "Credential", share: 55, fields: [
        f("Kind", "temporary, path-scoped token", "Valid only under this table's folder.", true),
        f("Lifetime", "about 1 hour, refreshed if needed", "E.G. Long jobs get it refreshed automatically.", true),
        f("Minted with", "Access Connector (managed identity)", "Registered once by an admin as a storage credential. Never handed to users.")
      ] }],
      raw: "DESCRIBE DETAIL retail.silver.orders;\n\nformat     location                                              numFiles  sizeInBytes\ndelta      abfss://uc@retailcolake.dfs.core.windows.net/__unitystorage/…  61,400    14.2 TB\n\n(credential vending is internal; the audit log shows it as a\n generateTemporaryTableCredential event for sp-retail-etl)"
    }
  });

  S.push({
    n: 8, from: "driver", to: "silver", type: "hit", ms: 1400, info: "Read _delta_log → version 8,215 · 61,400 files · stats skip to 328 files (41 GB)",
    caption: "The driver reads the table's transaction log, finds the latest version, 8,215, and its list of 61,400 data files with min and max values per column. Only 328 files can hold order_date 2026-11-18, so only those will be read.",
    why: "A Delta table is a folder of Parquet files plus a log that says which files make up the current version. The log turns 'list a huge folder' into 'read a small index', and its statistics skip most files.",
    deep: "_delta_log contains ordered commit files (00000000000000008215.json and so on) and a Parquet checkpoint every so often (by default every 10 commits in open-source Delta; Databricks may tune this), so a reader loads the last checkpoint plus the few JSON files after it. Each commit records actions: add file (with path, size and per-column statistics), remove file, metadata and protocol changes. Data skipping compares the query's filter to each file's min and max for order_date and drops files that cannot match. Data laid out by date (partitioning, Z-ordering or liquid clustering, Module 3) makes this skipping work well.",
    say: "Readers resolve a table version from the Delta log and use per-file min and max statistics to skip files before reading any data.",
    tip: "The log says which files; stats skip 99.5%.",
    decode: {
      parts: [{ name: "Log", share: 45, fields: [
        f("Latest version", "8,215", "Two years of hourly loads and maintenance.", true),
        f("Read", "checkpoint at 8,210 + 5 JSON commits", "Small and fast, whatever the table size.", true)
      ] }, { name: "Skipping", share: 55, fields: [
        f("Files in version", "61,400 (14.2 TB)", "The whole table.", true),
        f("After stats", "328 files (41 GB)", "Only files whose order_date range includes 18 Nov.", true),
        f("Saved", "99.7% of bytes never read", "This is why layout (Module 3) is a cost lever.")
      ] }],
      raw: "_delta_log/00000000000000008215.json  (one 'add' action, trimmed)\n{\"add\":{\"path\":\"part-00042-…c000.snappy.parquet\",\n  \"size\":131204411,\"dataChange\":true,\n  \"stats\":\"{\\\"numRecords\\\":991230,\n           \\\"minValues\\\":{\\\"order_date\\\":\\\"2026-11-18\\\"},\n           \\\"maxValues\\\":{\\\"order_date\\\":\\\"2026-11-18\\\"}}\"}}"
    }
  });

  S.push({
    n: 9, from: "silver", to: "workers", type: "hit", ms: 150000, info: "Autoscale 2 → 6 workers · 328 tasks read 41 GB with Photon · join + aggregate",
    caption: "The write action starts the Spark job. 328 read tasks queue up, autoscaling adds four workers, and 48 cores read the 41 GB straight from your storage using the vended credential, filter, join and aggregate.",
    why: "Data goes from your storage to your compute and back, inside your cloud. Databricks' control plane only sees task status and metrics.",
    deep: "This is ordinary Spark: one task per file split, a broadcast join with the small stores table, partial aggregation, a small shuffle and a final aggregation (see the PySpark course, Module 1). On Databricks, Photon executes the scan, filter, join and aggregation in native vectorised code, which is often several times faster for this kind of SQL-shaped work. Autoscaling added workers because tasks were waiting; it will remove them as the queue empties. Workers cache read data on local SSD (the disk cache), which speeds up repeat reads within the cluster's life.",
    say: "The heavy work runs on workers in the compute plane, reading straight from our storage; autoscaling sized the cluster to the queue.",
    tip: "6 workers, 48 cores, 2.5 minutes of real work.",
    decode: {
      parts: [{ name: "Scale", share: 40, fields: [
        f("Workers", "2 → 6 (max 8)", "Autoscaling reacted to 312 waiting tasks.", true),
        f("Slots", "48 cores", "328 tasks in 7 waves.", true)
      ] }, { name: "Work", share: 60, fields: [
        f("Read", "41 GB · 328 tasks", "Only the files left after data skipping, and only the columns used.", true),
        f("Engine", "Photon", "Shown as Photon operators in the query profile.", true),
        f("Shuffle", "about 5 MB", "Partial aggregation shrank the data before it moved.", true)
      ] }],
      raw: "Spark UI · Stages (job 0)\nStage  Tasks    Input     Shuffle write  Duration\n0      328/328  41.0 GB   5.1 MB         2.4 min\n1      1/1      5.1 MB    —              2.6 s\n\nCluster event log\n02:04:12  RESIZING   Autoscaling from 2 to 6 workers"
    }
  });

  S.push({
    n: 10, from: "driver", to: "uc", type: "req", ms: 90, info: "Write check: MODIFY on retail.gold.daily_revenue · write credential vended",
    caption: "Before writing, the driver asks Unity Catalog again: may sp-retail-etl modify retail.gold.daily_revenue? Yes, so UC vends a credential that can write under that table's folder only.",
    why: "Reading silver and writing gold are separate rights. A job that can read raw data should not automatically be able to change the tables the business reports from.",
    deep: "Writing to a table needs MODIFY (insert, update, delete, overwrite) plus USE CATALOG and USE SCHEMA; creating a new table needs CREATE TABLE on the schema. The same vending applies, now with write scope. Least privilege in practice: the ETL group can read silver and modify gold; analysts' groups can only SELECT gold; nobody but admins and UC itself can touch storage directly.",
    say: "Read and write are separate privileges, SELECT and MODIFY; I grant writers only the schemas they produce.",
    tip: "May it write gold? Yes, with a write-scoped pass.",
    decode: {
      parts: [{ name: "Check", share: 60, fields: [
        f("Needs", "USE CATALOG · USE SCHEMA · MODIFY", "CREATE TABLE too, if the table does not exist yet."),
        f("Found", "MODIFY ON SCHEMA retail.gold TO etl-jobs", "Schema level, so new gold tables are covered.", true)
      ] }, { name: "Credential", share: 40, fields: [
        f("Scope", "write, under gold.daily_revenue's folder only", "Cannot touch silver or any other table.", true),
        f("Audited", "yes", "Visible later in system.access.audit.")
      ] }],
      raw: "-- Who can change gold?\nSHOW GRANTS ON SCHEMA retail.gold;\n\nprincipal     actionType\netl-jobs      USE SCHEMA\netl-jobs      SELECT\netl-jobs      MODIFY\nbi-readers    USE SCHEMA\nbi-readers    SELECT"
    }
  });
})();
