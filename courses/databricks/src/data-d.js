/* ===== Module 1 steps 11-19 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps, H = 3600000, RUN = 9 * H + 20 * 60000; /* 19 Nov 02:00 */
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 11, from: "workers", to: "gold", type: "write", ms: 5200, info: "Write 1 new Parquet file (320 rows, 18 KB) into the table folder · not visible yet",
    caption: "The final task writes the 320 result rows as one new Parquet file into the gold table's folder. Anyone querying the table right now still sees the old version: the new file is not part of the table yet.",
    why: "In Delta, writing files and publishing them are two separate moves. Files on their own mean nothing until the log lists them.",
    deep: "Delta never edits files in place. Every change writes new Parquet files and then records, in the next commit, which files were added and which are logically removed. Here replaceWhere order_date = '2026-11-18' means the commit will remove yesterday's earlier file for that date (if the job ran before) and add the new one; files for other dates are untouched. Removed files stay on storage, so older versions can still be read (time travel) until VACUUM deletes files older than the retention period, 7 days by default.",
    say: "Delta writes new files first and publishes them in one commit; files are never modified in place.",
    tip: "New file written. Nobody can see it yet.",
    decode: {
      parts: [{ name: "File", share: 60, fields: [
        f("Name", "part-00000-7f3a…-c000.snappy.parquet", "Random unique name, so concurrent writers never clash on file names.", true),
        f("Rows", "320 (8 regions × 40 categories)", "One row per region and category for 18 Nov.", true),
        f("Size", "18 KB", "Tiny. Daily appends of tiny files are what OPTIMIZE later compacts (Module 3).", true)
      ] }, { name: "State", share: 40, fields: [
        f("Visible to readers", "no", "Not referenced by any commit yet."),
        f("Old 18 Nov file", "still current", "If this were a rerun, readers keep seeing the previous result until the commit.")
      ] }],
      raw: "abfss://…/daily_revenue/\n  _delta_log/\n    …00411.json        <- latest commit (17 Nov load)\n  part-00000-1c9e…c000.snappy.parquet   (17 Nov, in version 411)\n  part-00000-7f3a…c000.snappy.parquet   (18 Nov, NEW, not committed)"
    }
  });

  S.push({
    n: 12, from: "driver", to: "gold", type: "write", ms: 300, info: "Commit _delta_log/…00412.json · version 412 visible all at once",
    caption: "The driver writes one small file, _delta_log/00000000000000000412.json, saying 'add the new file'. Only if that exact name does not exist yet does the write succeed. From this moment every reader sees version 412.",
    why: "One atomic file creation is the whole transaction. That is how files on cheap object storage get database-style ACID guarantees.",
    deep: "Delta uses optimistic concurrency. A writer reads the latest version (411), does its work, and tries to create commit 412 with a put-if-absent (mutual exclusion) operation. If another writer created 412 first, this writer checks whether the two changes conflict: if they touched different files or data, it retries as 413; if they conflict (for example both overwrote the same date), it fails with a ConcurrentModification-type exception rather than corrupting the table. Readers always load a consistent snapshot, the version that was latest when their query started (snapshot isolation). DESCRIBE HISTORY shows each version's operation, user, time and metrics, and SELECT ... VERSION AS OF 411 reads the previous state.",
    say: "A Delta commit is one atomic log entry; readers get snapshot isolation and writers use optimistic concurrency, so there are no partial writes.",
    tip: "One tiny file publishes the whole change.",
    predict: { question: "At 02:06:30, between step 11 and this commit, an analyst queries retail.gold.daily_revenue for 18 November. What do they get?",
      options: ["Half of the new 320 rows, because the file is being written", "The previous complete version (411): no rows for 18 November yet", "An error: the table is locked during writes"], answer: 1,
      explain: "Readers read the version listed in the log. Until 412.json exists, the new file is invisible, so the analyst sees version 411 in full. There is no lock and no half-state. One moment later, every new query sees version 412 in full." },
    decode: {
      parts: [{ name: "Commit", share: 55, fields: [
        f("File", "_delta_log/00000000000000000412.json", "Version numbers are zero-padded so files sort in order."),
        f("Actions", "commitInfo · remove (none) · add 1 file", "A first run for this date removes nothing.", true),
        f("Operation", "WRITE · mode Overwrite · replaceWhere", "Recorded in history with the job run ID.")
      ] }, { name: "Guarantee", share: 45, fields: [
        f("Atomic", "put-if-absent on 412.json", "Either the commit exists in full or not at all."),
        f("Readers", "snapshot of 411 until now, 412 after", "No reader ever sees half."),
        f("Time travel", "VERSION AS OF 411 still works", "Until VACUUM removes old files (7 days default).")
      ] }],
      raw: "_delta_log/00000000000000000412.json  (trimmed)\n{\"commitInfo\":{\"timestamp\":1795034211000,\"operation\":\"WRITE\",\n  \"operationParameters\":{\"mode\":\"Overwrite\",\n    \"predicate\":\"[\\\"(order_date = '2026-11-18')\\\"]\"},\n  \"job\":{\"jobId\":\"812\",\"runId\":\"4417\"},\"isBlindAppend\":false}}\n{\"add\":{\"path\":\"part-00000-7f3a…c000.snappy.parquet\",\"size\":18432,\n  \"dataChange\":true,\"stats\":\"{\\\"numRecords\\\":320,…}\"}}\n\nDESCRIBE HISTORY retail.gold.daily_revenue LIMIT 2;\nversion  timestamp            operation  userName       job\n412      2026-11-19 02:06:51  WRITE      sp-retail-etl  812/4417\n411      2026-11-18 02:07:03  WRITE      sp-retail-etl  812/4402"
    }
  });

  S.push({
    n: 13, from: "driver", to: "uc", type: "req", ms: 50, info: "Lineage recorded: silver.orders + silver.stores → gold.daily_revenue (job 812, run 4417)",
    caption: "Unity Catalog records lineage automatically: gold.daily_revenue was built from silver.orders and silver.stores, by job 812, run 4417, column by column.",
    why: "When a number looks wrong at 09:00, lineage tells you where it came from and what else breaks if you change a source. You get it for free by using table names, not paths.",
    deep: "Lineage is captured for queries that run on Unity Catalog-enabled compute and use UC table names, down to column level, and shown in Catalog Explorer's Lineage tab and in system tables (system.access.table_lineage, column_lineage). Combined with the audit log and the job run history, you can answer 'who changed this table, when, from what' without reading code.",
    say: "Using Unity Catalog names gives me automatic table and column lineage across notebooks, jobs and SQL.",
    tip: "Where this table came from, recorded.",
    decode: {
      parts: [{ name: "Lineage", share: 100, fields: [
        f("Upstream", "retail.silver.orders, retail.silver.stores", "Shown in Catalog Explorer › Lineage."),
        f("Column", "net_revenue ← amount, discount", "Column-level lineage, useful for impact analysis.", true),
        f("Entity", "job 812 · run 4417 · notebook daily_revenue", "Links the table version to the exact run.", true)
      ] }],
      raw: "SELECT source_table_full_name, target_table_full_name, entity_type, event_time\nFROM system.access.table_lineage\nWHERE target_table_full_name = 'retail.gold.daily_revenue'\nORDER BY event_time DESC LIMIT 2;\n\nretail.silver.orders  retail.gold.daily_revenue  JOB  2026-11-19 02:06:51\nretail.silver.stores  retail.gold.daily_revenue  JOB  2026-11-19 02:06:51"
    }
  });

  S.push({
    n: 14, from: "driver", to: "jobs", type: "resp", ms: 200, info: "Run 4417 SUCCEEDED · 6 min 51 s (3 min 48 s of it start-up)",
    caption: "The notebook finishes and the driver reports success. The run took 6 minutes 51 seconds, and more than half of that was building the cluster.",
    why: "For short nightly jobs, start-up is often the biggest part of run time and cost. That observation is the starting point of Module 2.",
    deep: "The run page shows each task's status, duration, output and a link to the cluster. Run durations and costs are also queryable in system tables: system.lakeflow.job_run_timeline for runs, and system.billing.usage for DBUs, which carry job_id and run_id tags so you can price every run. If a task fails, the job's retry policy and notifications take over.",
    say: "I track run time and DBUs per job from system tables; start-up time is the first thing I look at for short jobs.",
    tip: "Success. Start-up was more than half the run.",
    decode: {
      parts: [{ name: "Run", share: 55, fields: [
        f("State", "SUCCEEDED", "Other end states: FAILED, TIMEDOUT, CANCELED."),
        f("Duration", "6 min 51 s", "02:00:00 to 02:06:51.", true),
        f("Of which start-up", "3 min 48 s", "56% of the run.", true)
      ] }, { name: "Cost", share: 45, fields: [
        f("DBUs", "about 1.6", "E.G. (6 VMs on average) × about 2 DBU per VM-hour × 0.11 h. Real rates depend on instance, tier and contract.", true),
        f("Plus", "Azure VM cost", "Classic compute is billed twice: DBUs to Databricks, VMs to Azure.")
      ] }],
      raw: "SELECT usage_date, sku_name, SUM(usage_quantity) AS dbus\nFROM system.billing.usage\nWHERE usage_metadata.job_run_id = '4417'\nGROUP BY ALL;\n\n2026-11-19  PREMIUM_JOBS_COMPUTE_PHOTON  1.6   (E.G.)"
    }
  });

  S.push({
    n: 15, from: "jobs", to: "cm", type: "resp", ms: 60000, info: "Terminate job cluster · VMs deleted · billing stops",
    caption: "The scheduler tells the cluster manager the run is over. The job cluster is terminated and its VMs are deleted from your subscription. Billing for this run stops.",
    why: "Compute is temporary; data is permanent. Nothing about the result depends on the cluster still existing.",
    deep: "Separating storage from compute is the core of the lakehouse. Because the gold table lives in your storage with its log, any later compute (another cluster, a SQL warehouse, a serverless notebook, even other engines that read Delta) sees exactly version 412. Cluster logs can be delivered to storage for later debugging; the Spark UI of a terminated cluster stays available from the run page for a while.",
    say: "Job clusters are ephemeral; the results live in Delta tables in our storage, so compute can be thrown away after every run.",
    tip: "Machines gone, table stays.",
    decode: {
      parts: [{ name: "Shutdown", share: 100, fields: [
        f("Cluster state", "TERMINATED (job completed)", "Shown in the cluster event log."),
        f("VMs", "deleted", "Nothing left running in your subscription for this job.", true),
        f("Kept", "logs, Spark UI link, run output", "Plus the table itself, of course.")
      ] }],
      raw: "Cluster event log\n02:06:52  TERMINATING   Reason: JOB_FINISHED\n02:07:52  TERMINATED"
    }
  });

  S.push({
    n: 16, from: "bi", to: "sqlwh", type: "req", at: RUN + 3.5 * H, ms: 5600, info: "05:30 Power BI refresh · SQL over the Databricks connector · warehouse starts in seconds",
    caption: "At 05:30 Power BI's scheduled refresh connects to a serverless SQL warehouse with the Databricks connector and sends a SQL query. The warehouse was stopped; it starts in about five seconds.",
    why: "Engineering jobs and BI use different compute on the same table. The warehouse is built for many short SQL queries; the job cluster was built for one big batch.",
    deep: "A SQL warehouse is compute for SQL only, used by the SQL editor, dashboards and BI tools over JDBC or ODBC. Serverless warehouses run in Databricks' serverless compute plane and start in seconds; classic and pro warehouses run in your subscription and start in minutes. Sizes (2X-Small to 4X-Large) set the cluster size; scaling settings add clusters when many queries queue; auto stop turns it off after idle minutes. Power BI connects with Azure Databricks or Databricks connectors, in Import mode (copy data into the model on refresh, as here) or DirectQuery (send SQL on every visual interaction).",
    say: "BI tools hit a SQL warehouse, sized and scaled for concurrent SQL, not the ETL cluster.",
    tip: "Power BI asks a SQL warehouse for gold.",
    decode: {
      parts: [{ name: "Connection", share: 50, fields: [
        f("Host", "adb-…azuredatabricks.net", "The workspace URL.", true),
        f("HTTP path", "/sql/1.0/warehouses/9f2c…", "Picks which warehouse runs the query.", true),
        f("Auth", "OAuth (Microsoft Entra ID)", "The query runs as the identity Power BI uses, here group bi-readers.", true)
      ] }, { name: "Warehouse", share: 50, fields: [
        f("Type", "serverless · Small", "E.G. size for a few dashboards.", true),
        f("Start", "about 5 s from stopped", "Serverless. A classic warehouse would take minutes.", true),
        f("Mode", "Import", "Power BI copies the result into its model.")
      ] }],
      raw: "-- Sent by the Power BI connector (simplified)\nSELECT order_date, region, category, net_revenue, lines\nFROM retail.gold.daily_revenue\nWHERE order_date >= DATE'2026-01-01';"
    }
  });

  S.push({
    n: 17, from: "sqlwh", to: "uc", type: "req", ms: 60, info: "Check SELECT for bi-readers · resolve table · read credential vended",
    caption: "The warehouse asks Unity Catalog the same questions as the job did, now for the BI identity: may it read retail.gold.daily_revenue? Yes, through a grant to the group bi-readers.",
    why: "One set of rules for every tool. The same grant controls notebooks, jobs, SQL, Power BI and anything else that connects.",
    deep: "Because permissions live in Unity Catalog, you do not maintain separate security for the warehouse, the lake and the BI tool. Row filters and column masks (Module 4) are also applied here, so a regional manager can see only their region even through Power BI. The BI identity needs no access at all to silver.",
    say: "Unity Catalog applies the same grants, row filters and masks to every engine, so BI security is not a separate system.",
    tip: "Same checkpoint, different identity.",
    decode: {
      parts: [{ name: "Check", share: 100, fields: [
        f("Identity", "group bi-readers", "Power BI's service principal is a member.", true),
        f("Privileges", "USE CATALOG · USE SCHEMA · SELECT on gold", "No access to silver, and none needed."),
        f("Row filter", "none on this table", "Module 4 adds one: managers see only their region.")
      ] }],
      raw: "SHOW GRANTS `bi-readers` ON SCHEMA retail.gold;\n\nprincipal   actionType  objectType  objectKey\nbi-readers  SELECT      SCHEMA      retail.gold\nbi-readers  USE SCHEMA  SCHEMA      retail.gold"
    }
  });

  S.push({
    n: 18, from: "gold", to: "sqlwh", type: "hit", ms: 700, info: "Read version 412: log + data files · new 18 Nov rows included",
    caption: "The warehouse reads the gold table's log, sees version 412 as the latest, and reads the files it lists, including the one written at 02:06.",
    why: "The warehouse and the job cluster never talked to each other. The Delta log in storage is the only handshake they need.",
    deep: "Any Delta-aware engine reading the table sees the same versioned state. The warehouse keeps a local disk cache and a result cache, so repeated identical queries during the morning are very fast until the table changes (a new version invalidates cached results). The query profile in Databricks SQL shows exactly which files were read and how long each operator took (Module 8).",
    say: "Different compute engines share tables through the Delta log; that is the decoupling of storage and compute.",
    tip: "Latest version 412 includes last night.",
    decode: {
      parts: [{ name: "Read", share: 100, fields: [
        f("Version", "412", "Committed at 02:06:51."),
        f("Files", "about 320 small daily files", "One per day so far this year. OPTIMIZE would merge them (Module 3).", true),
        f("Rows", "102,400 since 1 Jan", "320 per day.", true)
      ] }],
      raw: "Query profile (summary)\nScan retail.gold.daily_revenue  version 412\n  files read: 323   bytes: 5.8 MB   rows: 102,400\nTotal wall time: 1.4 s"
    }
  });

  S.push({
    n: 19, from: "sqlwh", to: "bi", type: "resp", ms: 300, info: "102,400 rows in 1.4 s · dataset refreshed · dashboard shows 18 Nov",
    caption: "Power BI receives the rows and the 'Daily net revenue' dashboard now includes 18 November. The warehouse will stop itself after its idle timeout.",
    why: "End to end: code in the control plane, compute in your cloud, data in your storage, one catalogue checking every access, and a log that makes the table reliable.",
    deep: "Recap of the whole run: 19 steps, two kinds of compute, three permission checks, one commit. Every later module zooms into one part of this picture. The same pattern also holds if you swap the notebook for a declarative pipeline, the job cluster for serverless jobs, or Power BI for a Databricks AI/BI dashboard.",
    say: "Control plane orchestrates, compute plane executes, Unity Catalog governs, Delta in our storage holds the truth.",
    tip: "Dashboard is fresh. The whole platform in 19 steps.",
    decode: {
      parts: [{ name: "Result", share: 100, fields: [
        f("Rows", "102,400", "Year to date.", true),
        f("Time", "1.4 s", "E.G. small table, warm warehouse.", true),
        f("Auto stop", "after 10 idle minutes", "E.G. setting. Serverless makes a short auto stop cheap to live with.", true)
      ] }],
      raw: "Power BI · Refresh history\nDaily net revenue   Scheduled   05:30:00   05:30:07   Completed"
    }
  });
})();
