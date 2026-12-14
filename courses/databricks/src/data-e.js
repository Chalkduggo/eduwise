/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1, MIN = 60000, H = 3600000, RUN = 9 * H + 20 * MIN;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  function dec(raw, fields) { return { parts: [{ name: "In this variant", share: 100, fields: fields }], raw: raw }; }
  var stale18 = { info: "Latest version is still 411: no rows for 18 Nov", caption: "The warehouse reads the gold table normally. Its latest version is still 411, from the night before, so there are no rows for 18 November.",
    why: "Nothing is broken from the warehouse's point of view. The table is simply old.", tip: "The table is a day old." };
  var stale19 = { type: "fail", info: "Refresh 'Completed' · dashboard shows 17 Nov as the latest day",
    caption: "Power BI's refresh succeeds, so no BI alert fires. Regional managers open the dashboard at 09:00 and see 17 November as the latest day, without any warning.",
    why: "A stale dashboard that looks fine is worse than a red error. The failure alert on the job, plus a freshness check, is what catches this.", tip: "Silent staleness." };

  M.failures = [
    { id: "none", label: "Healthy run", note: "" },
    { id: "perm", label: "Grant lost after a table rebuild",
      note: "In this variant the job's only right on silver was a table-level grant, GRANT SELECT ON TABLE retail.silver.orders TO sp-retail-etl. At 18:00 on 18 November a teammate fixed a column type by running DROP TABLE and CREATE TABLE. The new table is a new object, and it has no grants.",
      fix: "Fix: GRANT SELECT ON TABLE retail.silver.orders TO `etl-jobs`, then repair the run (Repair run reruns only failed tasks). Prevent it: grant to groups (put service principals in them) at schema level, GRANT USE SCHEMA, SELECT ON SCHEMA retail.silver TO `etl-jobs`, so new and rebuilt tables are covered; change tables with ALTER TABLE or CREATE OR REPLACE TABLE (which keeps the same table and its history) rather than DROP and CREATE, and check grants afterwards; keep the failure alert and add a freshness check on gold. Never 'fix' it by putting a storage key in the notebook: that bypasses Unity Catalog, its audit and lineage.",
      patch: {
        6: { info: "Check SELECT on retail.silver.orders for sp-retail-etl", caption: "The driver asks Unity Catalog whether sp-retail-etl may read retail.silver.orders. The table was recreated yesterday evening.",
             why: "Grants belong to the table object. A dropped and recreated table starts with none, unless rights come from the schema or catalog above it.", tip: "Same question, new table." },
        7: { from: "uc", to: "driver", type: "fail", ms: 90, info: "PERMISSION_DENIED: no SELECT on Table 'retail.silver.orders' for sp-retail-etl",
             caption: "Unity Catalog says no. No credential is vended, so no file can be read. The notebook cell fails within a second of starting.",
             why: "This is governance working as designed: no grant, no data, whatever the cluster or the code.", tip: "No grant, no pass.",
             decode: dec("[INSUFFICIENT_PERMISSIONS] Insufficient privileges:\nUser does not have SELECT on Table 'retail.silver.orders'. SQLSTATE: 42501\n\n-- check:\nSHOW GRANTS ON TABLE retail.silver.orders;   -- (empty)",
               [f("Error", "INSUFFICIENT_PERMISSIONS · SQLSTATE 42501", "The text to recognise in run output."), f("Identity", "sp-retail-etl", "The job's run-as, not you. It works when you test in your notebook, because you have rights."), f("Cause", "table recreated at 18:00 · grants gone", "Check DESCRIBE HISTORY: version 0 at 18:00 yesterday.", true)]) },
        8: null, 9: null, 10: null, 11: null, 12: null, 13: null,
        14: { type: "fail", ms: 400, info: "Run 4417 FAILED after 4 min 6 s · alert email to data-oncall",
              caption: "The task fails and the run ends as FAILED. Retries would not help, so none are configured. The failure email goes to the on-call address at 02:04.",
              why: "The alert is what turns a silent problem into a fixable one before 05:30.", tip: "Failed, and someone is told." },
        18: stale18, 19: stale19
      } },
    { id: "quota", label: "Cluster cannot start (cloud quota)", killNodes: ["driver", "workers"],
      note: "Last week another team started large clusters of the same VM family in the same Azure region. The subscription's vCPU quota for that family is now almost used up, so Azure refuses to create tonight's three VMs.",
      fix: "Fix now: ask the Azure owner to raise the regional vCPU quota for the VM family, or switch the job cluster to an instance family with free quota, then repair the run. Prevent it: monitor quota, use cluster policies that allow a fallback instance type, use instance pools for steady jobs, or move this job to serverless jobs compute, where Databricks manages capacity and start-up is seconds. Retries help with brief capacity shortages, not with an exhausted quota.",
      patch: {
        3: [
          { type: "fail", ms: 300000, info: "CLOUD_PROVIDER_LAUNCH_FAILURE · QuotaExceeded for the DDSv5 family in Central India",
            caption: "The cluster manager asks Azure for three VMs. Azure refuses: the subscription has no vCPU quota left for this VM family in this region. No driver, no workers.",
            why: "Classic compute lives in your subscription, so your subscription's limits apply. Databricks cannot create machines Azure will not give you.", tip: "Azure says no VMs.",
            decode: dec("Cluster event log\n02:00:00  CREATING\n02:05:00  TERMINATED  Reason: CLOUD_PROVIDER_LAUNCH_FAILURE\n  azure_error_code: QuotaExceeded\n  azure_error_message: Operation could not be completed as it results in\n  exceeding approved standardDDSv5Family Cores quota.",
              [f("Reason", "CLOUD_PROVIDER_LAUNCH_FAILURE", "Any 'cloud provider' reason means the problem is on the Azure side, not in your code."), f("Azure code", "QuotaExceeded", "Other common ones: capacity not available for this VM size in the region, subnet out of IP addresses."), f("Region", "Central India", "Quotas are per subscription, per region, per VM family.", true)]) },
          { from: "cm", to: "jobs", type: "fail", ms: 2 * 15 * MIN, info: "2 retries, 10 min apart · same QuotaExceeded each time",
            caption: "The job's retry policy waits 10 minutes and tries again, twice. Each attempt fails the same way, because the quota has not changed.",
            why: "Retries absorb short capacity blips. A hard limit needs a person, or compute that is not limited by your subscription.", tip: "Retries cannot create quota." }
        ],
        4: null, 5: null, 6: null, 7: null, 8: null, 9: null, 10: null, 11: null, 12: null, 13: null,
        14: { from: "cm", to: "jobs", type: "fail", ms: 400, info: "Run 4417 FAILED after 3 attempts · alert email at 02:35",
              caption: "After three attempts the run ends as FAILED and the on-call email goes out at about 02:35. Not one line of the notebook ran.",
              why: "A failure before your code runs is still your incident: the dashboard depends on it.", tip: "Failed before any code ran." },
        15: null, 18: stale18, 19: stale19
      } },
    { id: "bypass", label: "Files deleted outside Delta",
      note: "The run succeeds as normal. Then at 05:05 someone with Storage Blob Data Contributor on the storage account opens Azure Storage Explorer, sees 'too many small Parquet files' in the gold table's folder and deletes the ones that look like duplicates, including the file written at 02:06.",
      fix: "Recover: if the storage account has soft delete for blobs turned on, undelete the files; otherwise rerun the job for the lost dates (the replaceWhere overwrite is rerun-safe). As a last resort FSCK REPAIR TABLE removes log entries for missing files, accepting the data loss. Prevent it: use managed tables, take away human write roles on the storage account so only Unity Catalog's identity can write there, compact small files with OPTIMIZE and clean old ones with VACUUM, never with a file browser, and turn on soft delete.",
      patch: {
        15: [
          { decode: null },
          { from: "you", to: "gold", type: "fail", at: RUN + 3 * H + 5 * MIN, ms: 4000, info: "05:05 manual delete of 'duplicate' Parquet files in Azure Storage Explorer",
            caption: "A person deletes 41 Parquet files straight from the table's folder in storage, including today's. The Delta log still lists them as part of version 412.",
            why: "The log is the truth about which files make up the table. Changing files behind its back breaks the table for every reader.", tip: "Files gone, log unchanged.",
            decode: dec("Azure Storage activity log\n05:05:12  DeleteBlob  …/daily_revenue/part-00000-7f3a…c000.snappy.parquet\n05:05:12  DeleteBlob  …/daily_revenue/part-00000-1c9e…c000.snappy.parquet\n…  (41 blobs)\nCaller: a person, role Storage Blob Data Contributor",
              [f("Who", "a person with a storage role", "Unity Catalog never saw this: it went straight to storage.", true), f("What", "41 data files deleted", "They looked like small duplicates; each was a different day.", true), f("Log", "unchanged, version 412", "Still lists the deleted files.")]) }
        ],
        18: { type: "fail", info: "DELTA_FILE_NOT_FOUND: a file listed in version 412 is missing",
              caption: "The warehouse reads version 412 from the log and tries to open the files it lists. One of them no longer exists. The query fails.",
              why: "Readers trust the log. A missing file is a broken table, not 'slightly fewer rows'.", tip: "The log points at nothing.",
              decode: dec("[DELTA_FILE_NOT_FOUND_DETAILED] File abfss://…/part-00000-7f3a…c000.snappy.parquet\nreferenced in the transaction log cannot be found. This can occur when data\nhas been manually deleted from the file system rather than using the table\nDELETE statement.",
                [f("Error", "DELTA_FILE_NOT_FOUND_DETAILED", "Means files were changed outside Delta."), f("Fix order", "undelete (soft delete) · rerun job · FSCK REPAIR as last resort", "Rerunning works because the write is rerun-safe.")]) },
        19: { type: "fail", info: "Refresh FAILED · dashboard keeps yesterday's data",
              caption: "The Power BI refresh fails and the dashboard keeps showing the previous refresh. This time at least there is an error to see.",
              why: "Every consumer of the table is now broken, not just this dashboard.", tip: "Broken for every reader." }
      } }
  ];
  /* bypass step 15 keeps the healthy decode */
  M.failures[3].patch[15][0] = Object.assign({}, M.steps[14]);

  M.practice = [
    { level: "Easy", task: "Sort each of these into control plane, compute plane or your storage: (1) the notebook's source code (2) the job's 02:00 schedule (3) the VMs that read silver.orders (4) the Parquet files of gold.daily_revenue (5) the _delta_log folder (6) Unity Catalog grants (7) a serverless SQL warehouse (8) the Spark UI's task metrics while the run is going.",
      hint1: "Ask: is it code or metadata Databricks manages, a machine doing work, or the data itself?",
      hint2: "Serverless compute is still compute plane, just in Databricks' account instead of yours. The log lives next to the data files.",
      solution: "Control plane: 1, 2, 6. Compute plane: 3, 7 (serverless compute plane), 8 (the metrics are produced on the driver; the UI is served through the control plane). Your storage: 4 and 5, the log sits in the table's folder with the data files.",
      why: "This split is the first question in any Databricks security review or architecture interview." },
    { level: "Medium", task: "A 9-minute nightly job runs on a classic job cluster: 4 min start-up, 5 min of work. (a) What share of the run is start-up? (b) Name two ways to cut it. (c) Someone suggests 'use the team's all-purpose cluster that is always on'. Give two reasons against.",
      hint1: "Start-up / total.",
      hint2: "Think pools and serverless. For (c), think cost rate, idle hours and isolation.",
      solution: "(a) 4 / 9, about 44%. (b) Serverless jobs compute (starts in seconds, Databricks manages capacity) or an instance pool with idle warm VMs; also combine several small jobs into one job with several tasks sharing one job cluster. (c) All-purpose compute is billed at a higher DBU rate than jobs compute and an always-on cluster bills 24 hours a day for a few minutes of work; it is shared with interactive users, so a heavy notebook can slow or break the job; and it ties the production job's identity and libraries to a human workspace.",
      why: "Choosing the right compute for each job is the cheapest performance and cost fix on Databricks." },
    { level: "Interview", task: "'What happens, end to end, when a scheduled Databricks job reads one Unity Catalog table and writes another?' Give a 90-second answer.",
      hint1: "Scheduler, compute, identity, Unity Catalog check, credential, Delta log, commit, shutdown.",
      hint2: "Mention where each part runs and what makes the write safe for readers.",
      solution: "The job scheduler in the control plane starts a run as the job's run-as identity, ideally a service principal, and requests compute: a job cluster in our cloud subscription or serverless compute. The notebook or script is sent to the driver. When Spark plans the read by its catalog.schema.table name, the driver asks Unity Catalog to resolve the table and check USE CATALOG, USE SCHEMA and SELECT; if allowed, UC vends a short-lived credential scoped to that table's storage path. The driver reads the Delta log to get the current version's file list and uses file statistics to skip files; workers read the remaining files straight from our storage, transform and aggregate. For the write, UC checks MODIFY and vends a write credential; workers write new Parquet files, then the driver atomically creates the next commit file in _delta_log, so readers switch from the old snapshot to the new one in one step. UC records lineage and audit, the run reports success, and the job cluster is terminated. The data never left our storage.",
      why: "This one answer shows you understand architecture, governance and Delta at once." },
    { level: "Debug", task: "A job works perfectly when you click 'Run now' while testing as yourself in a notebook, but every scheduled run fails at 02:00 with INSUFFICIENT_PERMISSIONS on retail.silver.customers, a table added last week. What is going on, how do you confirm it, and what is the right fix?",
      hint1: "Who is the code running as in each case?",
      hint2: "Compare SHOW GRANTS on the new table with SHOW GRANTS on the schema.",
      solution: "Interactive runs use your identity, which has rights; the scheduled run uses the job's run-as service principal, which does not have SELECT on the new table. Confirm with the job's settings (Run as) and SHOW GRANTS ON TABLE retail.silver.customers, and the audit log entry for the denied request. The existing grants were probably table by table, so the new table is not covered. Right fix: add the service principal to a group such as etl-jobs and GRANT USE SCHEMA, SELECT ON SCHEMA retail.silver TO `etl-jobs`. Wrong fixes: switching the job to run as you, or giving it storage keys.",
      why: "'Works for me, fails in the job' is the most common Unity Catalog ticket on real teams." },
    { level: "Mini-project", task: "Mini-project 1 (every module builds on it): take one dashboard you own at work. Draw (on paper is fine) how it would run on Databricks: source tables as catalog.schema.table names in bronze, silver and gold; the job that builds gold, its schedule, compute choice and run-as identity; the groups and the grants each needs; the SQL warehouse and connection mode Power BI would use. Acceptance: every table has a three-level name, every arrow says which identity it runs as, and no person or job holds a storage key.",
      hint1: "Start from the dashboard's visuals and work back to the gold table and its grain.",
      hint2: "Two groups are usually enough to start: one for the ETL service principal, one for report readers.",
      solution: "No single answer. Send it to me in chat and I will review it against the acceptance criteria. Module 2 adds cost per run, Module 4 adds row-level security for regional managers.",
      why: "Mapping your own report onto the platform is how this becomes a work skill and an interview story." }
  ];

  M.mistakes = [
    { m: "Running production jobs as your own user account.", fix: "Run as a service principal in a group with exactly the grants the job needs." },
    { m: "Leaving an all-purpose cluster on for scheduled jobs.", fix: "Use job clusters or serverless jobs compute; set auto-termination on interactive clusters." },
    { m: "Putting storage account keys or SAS tokens in notebooks.", fix: "Read by Unity Catalog table or volume names; let UC vend credentials." },
    { m: "Granting table by table to individual people.", fix: "Grant to groups, usually at schema level, and manage membership in your identity provider." },
    { m: "Deleting or copying files in a Delta table's folder by hand.", fix: "Use DELETE, OPTIMIZE, VACUUM and RESTORE; remove human write access to table storage." },
    { m: "Thinking 'the data is in Databricks'.", fix: "It is in your cloud storage, in open Delta format. Clusters are temporary." },
    { m: "Reading and writing by abfss:// paths in Unity Catalog workspaces.", fix: "Use catalog.schema.table so permissions, lineage and audit apply." },
    { m: "No failure alert and no freshness check on gold tables.", fix: "Alert on job failure and check that the latest date in gold is yesterday." }
  ];

  M.daily = [
    { p: "A manager says the dashboard still shows the day before yesterday.", fix: "Check the job's Runs tab for last night's run state and error; check DESCRIBE HISTORY on the gold table for the latest version's time; then the Power BI refresh history. Fix the cause, repair the run, then refresh." },
    { p: "A new analyst cannot see a table in Catalog Explorer.", fix: "They need USE CATALOG, USE SCHEMA and SELECT (or BROWSE to see it exists). Add them to the right group rather than granting to the person." },
    { p: "Finance asks why Databricks cost went up this month.", fix: "Query system.billing.usage grouped by sku and job or warehouse; look for always-on all-purpose clusters, oversized warehouses with long auto stop, and jobs on all-purpose compute." }
  ];

  M.spoken60 = "Databricks is a lakehouse platform: reliable tables in open formats on our own cloud storage, with compute separated from storage and one governance layer. Architecturally it has a control plane, which Databricks runs, holding the workspace, notebooks, the job scheduler, the cluster manager and Unity Catalog; and a compute plane where code runs, either classic clusters and warehouses in our own cloud subscription or serverless compute in Databricks' account. Data stays in our storage as Delta tables, which are Parquet files plus a transaction log. When a job reads a table, the driver asks Unity Catalog to check the run identity's privileges, and Unity Catalog vends a short-lived credential scoped to that table, so nobody needs storage keys. Writes add new files and then atomically add one commit to the Delta log, which gives ACID guarantees and snapshot isolation for readers, plus time travel. In practice I run production jobs as service principals on job or serverless compute, grant to groups at schema level, use managed tables, serve BI from SQL warehouses, and watch cost and failures in system tables.";

  M.interview = [
    { q: "Explain the Databricks control plane and compute plane.",
      a: "The control plane is the part Databricks operates: the web app and workspace, notebook and job definitions, the jobs scheduler, the cluster manager, APIs and Unity Catalog's metastore. The compute plane is where data is processed. With classic compute, clusters and classic or pro SQL warehouses are VMs inside our own cloud account and network; with serverless, Databricks runs the compute in its own account in the same region, isolated per workspace. In both cases our data stays in our storage; the control plane holds metadata, code and results we choose to display, and compute reads and writes storage directly.",
      followUp: "Why might a security team prefer classic compute, and why might the platform team prefer serverless? (Classic: VMs in our VNet, our network controls. Serverless: instant start, no capacity or quota management, no VM bill.)" },
    { q: "How does Unity Catalog control access to a table?",
      a: "Every securable is addressed as catalog.schema.table. To read, an identity needs USE CATALOG, USE SCHEMA and SELECT, granted directly or inherited from the schema or catalog; to write it needs MODIFY. Grants go to users, groups or service principals, best to groups. When compute accesses a table, it asks Unity Catalog, which checks privileges, applies row filters and column masks, and if allowed vends a short-lived credential scoped to that table's location. Everything is audited and lineage is captured. Because users never hold storage credentials, revoking a grant really removes access.",
      followUp: "What does a managed table give you over an external one? (UC owns the location and lifecycle, cleanup on drop, and optimisations such as predictive optimization; external tables are for files other systems must also own or read by path.)" },
    { q: "What is a Delta table, physically, and how does it give ACID transactions on object storage?",
      a: "A folder of Parquet data files and a _delta_log folder of ordered JSON commits with periodic Parquet checkpoints. Each commit lists files added and removed and the table's metadata. A writer writes new files, then tries to create the next numbered commit file with a put-if-absent operation; that single atomic step is the transaction. Concurrent writers use optimistic concurrency: if someone committed first, the writer checks for conflicts and either retries on the new version or fails cleanly. Readers resolve a version and read only its files, so they get snapshot isolation and never see partial writes, and older versions remain readable for time travel until VACUUM removes their files.",
      followUp: "What happens if you set VACUUM retention to 0 hours? (Files that running readers or writers still need can be deleted, which can break queries in flight and removes time travel; that is why there is a safety check.)" },
    { q: "Job cluster, all-purpose cluster, serverless, SQL warehouse: when do you use which?",
      a: "All-purpose clusters are for interactive development in notebooks, shared or personal, with auto-termination. Job clusters are created for one job run and deleted after; they are cheaper per DBU and isolated, at the cost of a few minutes of start-up. Serverless jobs and notebooks start in seconds and Databricks manages capacity; good for short or bursty work and when you do not want to tune clusters. SQL warehouses serve SQL: the SQL editor, dashboards and BI tools, with sizing and scaling for many concurrent queries; serverless warehouses are the usual choice for BI.",
      followUp: "A nightly job takes 2 minutes of work and 5 minutes of start-up. What would you change? (Serverless jobs compute, a pool, or group it with other jobs as tasks on one shared job cluster.)" },
    { q: "A scheduled job fails with a permission error but works when you run it yourself. How do you debug it?",
      a: "First, check who the job runs as: scheduled runs use the run-as identity, often a service principal, not me. Then SHOW GRANTS on the table, schema and catalog in the error, and look at the audit log for the denied request. Usually the grant was made to a person or to a single table and the job's identity is not covered, often after a table was recreated. The fix is a group-based grant at the right level, then repair the run. I would not switch the job to run as myself or add storage keys.",
      followUp: "How would you prevent it recurring? (Schema-level grants to groups, infrastructure as code for grants, and a pre-deployment check in CI.)" },
    { q: "Trap: 'Our data is safe because it is stored in Databricks, so we do not need to manage our storage account's access.' Agree?",
      a: "No. With Databricks the data sits in our own cloud storage. Unity Catalog governs access that goes through Databricks, but anyone with a storage role on the account, or a storage key, can read or change the files directly, bypassing grants, row filters, audit and the Delta log. We must lock storage down so that only Unity Catalog's managed identity can write to table locations, remove broad human roles, use private networking where required and turn on soft delete.",
      followUp: "What can go wrong if a person edits files directly? (Broken tables with missing files, data leaks around row filters and masks, and no audit trail in Unity Catalog.)",
      trap: "The trap is believing governance in Databricks also protects the storage layer underneath. It only governs access through Databricks." }
  ];
})();
