/* ===== Module 1: compare tab, lab, quiz (part G) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  M.compare = {
    bars: [
      { title: "Where the time goes in run 4417", sub: "Wall-clock time per part of the run, log scale. E.G. illustrative numbers from the scene.",
        lo: 2, hi: 6, ticks: ["100 ms", "1 s", "10 s", "100 s", "17 min"], series: [["Time", "var(--c-req)"]],
        groups: [
          { label: "Unity Catalog checks + credentials (steps 6, 7, 10)", values: [290], notes: ["three round trips"] },
          { label: "Commit to _delta_log (step 12)", values: [300], notes: ["one small file"] },
          { label: "Read the Delta log + skip files (step 8)", values: [1400], notes: ["61,400 files → 328"] },
          { label: "Write the result file (step 11)", values: [5200], notes: ["18 KB"] },
          { label: "Scan, join, aggregate on workers (step 9)", values: [150000], notes: ["the real work"] },
          { label: "Create VMs + boot runtime (step 3)", values: [228000], notes: ["56% of the run"] }
        ],
        note: "Governance and the transaction log cost milliseconds. The biggest single item is building the cluster. For short scheduled jobs, the compute choice (Module 2) matters more than code tuning." },
      { title: "Wait before the first cell runs, by compute type", sub: "Typical time from 'run starts' to 'code runs', log scale. E.G. ranges vary by cloud, region and size.",
        lo: 3, hi: 6, ticks: ["1 s", "10 s", "100 s", "17 min"], series: [["Wait", "var(--c-write)"]],
        groups: [
          { label: "All-purpose cluster already running", values: [1000], notes: ["but billed every idle hour"] },
          { label: "Serverless jobs compute", values: [12000], notes: ["seconds; Databricks holds capacity"] },
          { label: "Job cluster from an instance pool", values: [70000], notes: ["warm VMs, runtime still starts"] },
          { label: "Classic job cluster from nothing", values: [228000], notes: ["3 to 7 min"] }
        ],
        note: "The fastest option is not the cheapest: an always-on cluster bills all night for minutes of work. Serverless removes the wait and the idle cost, at a different DBU rate. Module 2 prices all four." },
      { title: "Bytes read for one day of orders", sub: "Data read from storage for the same query, log scale. E.G.",
        lo: 4, hi: 7, unit: "MB", ticks: ["10 GB", "100 GB", "1 TB", "10 TB"], series: [["Read", "var(--c-hit)"]],
        groups: [
          { label: "Delta with statistics (data skipping)", values: [41000], notes: ["328 files"] },
          { label: "Plain Parquet folder, no log, filter in code", values: [14200000], notes: ["list + open 61,400 files"] }
        ],
        note: "The log's per-file statistics are why a 14 TB table can answer a one-day question by reading 41 GB. Good layout makes skipping work (Module 3)." }
    ],
    grid: { title: "Which compute for which job", sub: "Best = usual first choice; Can = workable; · = poor fit. Typical, not absolute; check current feature limits.",
      lab: { Y: "Best", S: "Can", P: "·" },
      layers: ["All-purpose cluster", "Classic job cluster", "Job cluster + instance pool", "Serverless jobs / notebooks", "SQL warehouse (serverless)"],
      cols: ["Interactive notebook development", "Nightly batch ETL", "Short jobs every 15 min", "Power BI and dashboards", "Must run in your own VNet", "Custom libraries or init scripts"],
      cells: [
        ["Y", "P", "P", "P", "Y", "Y"],
        ["P", "Y", "S", "P", "Y", "Y"],
        ["P", "Y", "Y", "P", "Y", "Y"],
        ["Y", "Y", "Y", "P", "P", "S"],
        ["S", "S", "S", "Y", "P", "P"]
      ],
      note: "Interactive work on all-purpose or serverless notebooks, scheduled pipelines on job or serverless jobs compute, BI on SQL warehouses. Classic compute wins when VMs must sit in your own network or you need full control of the image." },
    tables: [
      { title: "Control plane vs compute plane vs your storage", head: ["", "Control plane", "Compute plane", "Your storage"],
        rows: [
          ["Run by", "Databricks", "Classic: VMs in your account. Serverless: Databricks' account", "You (ADLS, S3, GCS)"],
          ["Holds", "Workspace, notebooks, job definitions, Unity Catalog metadata and grants", "Running driver and workers, temporary disks and caches", "Delta tables: Parquet files and _delta_log; volumes"],
          ["In the scene", "Steps 1, 2, 5, 6, 7, 13, 14, 15", "Steps 3, 4, 9, 11, 16, 18", "Steps 8, 11, 12, 18"],
          ["Lives", "Always on", "Minutes to hours, then deleted", "Permanent"]
        ] },
      { title: "Delta table vs a folder of Parquet files", head: ["", "Delta table", "Plain Parquet folder"],
        rows: [
          ["What is current", "Whatever the latest log version lists", "Whatever files happen to be there"],
          ["Half-written writes", "Invisible until the commit", "Visible to readers mid-write"],
          ["Two writers at once", "Optimistic concurrency: retry or clean failure", "Can corrupt or duplicate"],
          ["Old versions", "Time travel until VACUUM", "Gone once overwritten"],
          ["Skipping files", "Per-file min and max stats in the log", "Folder partitions only"],
          ["Update or delete rows", "UPDATE, DELETE, MERGE", "Rewrite the files yourself"]
        ] },
      { title: "Managed vs external tables in Unity Catalog", head: ["", "Managed", "External"],
        rows: [
          ["Who owns the files' location", "Unity Catalog", "You name a path in an external location"],
          ["DROP TABLE", "Data removed (after a retention period)", "Only metadata removed; files stay"],
          ["Maintenance", "UC can optimise automatically", "Your job"],
          ["Use when", "Default for new tables", "Files must also be written or read by another system by path"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · Your first Delta table, its history, and a job",
    time: "about 40 minutes · free · a browser and an email address · Databricks Free Edition (serverless only). Outputs below show the expected shape; your numbers and IDs will differ",
    intro: "You will build a tiny version of tonight's scene on the free workspace: create a schema and a managed Delta table from the built-in TPC-H sample data, read its details and history, break it on purpose and travel back in time, check its grants, then schedule it as a job and see the job's run in the table history. Free Edition runs on serverless compute only, so there is no cluster to start; you will see the seconds-not-minutes start-up from Module 2 for yourself.",
    steps: [
      { t: "1 · Sign up and find your way around",
        body: "Search for 'Databricks Free Edition' and sign up with your personal email (not a work account). In the left bar find Workspace (your files), Catalog (Unity Catalog's Catalog Explorer), Jobs & Pipelines, SQL Editor and Compute. In Catalog, open the samples catalog, then tpch, then orders, and look at its Overview and Sample Data tabs.",
        code: "Left bar:  Workspace · Catalog · Jobs & Pipelines · SQL Editor · Compute\nCatalog › samples › tpch › orders   (Overview · Sample Data · Details · Permissions)",
        out: "Catalogs you should see: workspace (yours, writable) and samples (read-only)\norders: columns o_orderkey, o_custkey, o_orderstatus, o_totalprice, o_orderdate, ...",
        fix: "Menu names move between releases; if Jobs & Pipelines is called Workflows, it is the same thing.\nIf you see no samples catalog, skip to step 2 and use the spark.range fallback shown there." },
      { t: "2 · Create a schema and a managed Delta table",
        body: "Open the SQL Editor (or a new notebook with SQL cells) and run these. This is the scene's gold table in miniature: revenue per nation for one day.",
        code: "CREATE SCHEMA IF NOT EXISTS workspace.retail_lab;\n\nCREATE OR REPLACE TABLE workspace.retail_lab.daily_revenue AS\nSELECT o.o_orderdate      AS order_date,\n       n.n_name           AS nation,\n       SUM(o.o_totalprice) AS revenue,\n       COUNT(*)           AS orders\nFROM samples.tpch.orders   o\nJOIN samples.tpch.customer c ON o.o_custkey   = c.c_custkey\nJOIN samples.tpch.nation   n ON c.c_nationkey = n.n_nationkey\nWHERE o.o_orderdate = DATE'1998-07-01'\nGROUP BY ALL;\n\nSELECT * FROM workspace.retail_lab.daily_revenue ORDER BY revenue DESC;",
        out: "about 25 rows, one per nation, order_date = 1998-07-01\n(TPC-H dates run from 1992 to mid-1998)",
        fix: "PERMISSION_DENIED on workspace: use the catalog Free Edition gave you (shown in Catalog), and replace workspace in every statement.\nNo samples catalog: in a Python notebook cell, spark.range(1000).selectExpr('id % 25 AS nation', 'id * 10.0 AS revenue').write.saveAsTable('workspace.retail_lab.daily_revenue') and continue." },
      { t: "3 · Look inside: details and history",
        body: "Find out where the files are and what the log says. Note that you never typed a storage path: Unity Catalog chose the location because this is a managed table.",
        code: "DESCRIBE DETAIL  workspace.retail_lab.daily_revenue;\nDESCRIBE HISTORY workspace.retail_lab.daily_revenue;",
        out: "DETAIL : format delta · location (a UC-managed path) · numFiles 1 · sizeInBytes a few KB\nHISTORY: version 0 · operation CREATE OR REPLACE TABLE AS SELECT · userName = your email",
        fix: "If the location is hidden or shortened, that is normal for managed tables; the point is that you never handle it." },
      { t: "4 · Add a day, break it, travel back in time",
        body: "Load a second day in a rerun-safe way, then delete everything by mistake, read the old version, and restore it. Watch the version number grow with each statement.",
        code: "-- version 1: add 2 July (rerun-safe: replaces only that day)\nINSERT INTO workspace.retail_lab.daily_revenue\nREPLACE WHERE order_date = DATE'1998-07-02'\nSELECT o.o_orderdate, n.n_name, SUM(o.o_totalprice), COUNT(*)\nFROM samples.tpch.orders o\nJOIN samples.tpch.customer c ON o.o_custkey = c.c_custkey\nJOIN samples.tpch.nation n   ON c.c_nationkey = n.n_nationkey\nWHERE o.o_orderdate = DATE'1998-07-02'\nGROUP BY ALL;\n\n-- version 2: the mistake\nDELETE FROM workspace.retail_lab.daily_revenue;\n\nSELECT COUNT(*) FROM workspace.retail_lab.daily_revenue;                    -- now\nSELECT COUNT(*) FROM workspace.retail_lab.daily_revenue VERSION AS OF 1;   -- before\n\n-- version 3: undo\nRESTORE TABLE workspace.retail_lab.daily_revenue TO VERSION AS OF 1;\nDESCRIBE HISTORY workspace.retail_lab.daily_revenue;",
        out: "count now: 0\ncount VERSION AS OF 1: about 50 (two days × 25 nations)\nHISTORY: 3 RESTORE · 2 DELETE · 1 WRITE (REPLACE WHERE) · 0 CREATE OR REPLACE TABLE AS SELECT",
        fix: "Run the INSERT twice and count again: the total stays the same. That is what 'rerun-safe' means.\nIf REPLACE WHERE is not accepted, check that the column names match the table (order_date, nation, revenue, orders); the SELECT columns go in table order." },
      { t: "5 · Check permissions and lineage",
        body: "See who can do what, and where the table came from. In Catalog Explorer open the table and look at the Permissions and Lineage tabs too.",
        code: "SHOW GRANTS ON TABLE workspace.retail_lab.daily_revenue;\nDESCRIBE TABLE EXTENDED workspace.retail_lab.daily_revenue;   -- look for Owner, Type",
        out: "Owner: you · Type: MANAGED\nLineage tab: upstream samples.tpch.orders, customer, nation (lineage may take a few minutes to appear)",
        fix: "SHOW GRANTS can be short on Free Edition: you are the owner, and owners have every privilege. On a company workspace this list is where you check group grants." },
      { t: "6 · Make it a job and see the run in the history",
        body: "Put the step 4 INSERT ... REPLACE WHERE statement (for 1998-07-03) into a notebook or SQL file. In Jobs & Pipelines create a job with one task that runs it on serverless compute, press Run now, open the run page, then check the table history again.",
        code: "Jobs & Pipelines › Create › Job\n  Task name : build_gold\n  Type      : Notebook (or SQL file)\n  Compute   : Serverless\n  › Create › Run now\n\nDESCRIBE HISTORY workspace.retail_lab.daily_revenue LIMIT 1;",
        out: "Run page: Succeeded · start-up a few seconds (serverless) · total under a minute\nHISTORY version 4: operation WRITE · job column shows the job ID and run ID",
        fix: "Note the run-as on the job page: it is you here. On a company workspace you would set it to a service principal (step 1 of the scene)." }
    ],
    done: "Send me in chat: the history list from step 4 (versions 0 to 3 and their operations), the count you got for VERSION AS OF 1, and the run time of your job in step 6. Then try the quiz."
  };

  M.quiz = {
    pass: 4,
    items: [
      { q: "Which of these runs in the Databricks control plane?",
        options: ["The VMs that read your Parquet files on a classic job cluster", "The job scheduler and Unity Catalog's grants", "The _delta_log folder"], answer: 1,
        explain: "The scheduler, cluster manager, workspace and Unity Catalog are Databricks-managed control plane services. Classic VMs run in your subscription (compute plane), and the log sits with the data in your storage." },
      { q: "A scheduled job fails with INSUFFICIENT_PERMISSIONS on a table, but the same notebook works when you run it. What is the most likely cause?",
        options: ["The cluster is too small", "The job runs as a different identity (a service principal) that lacks SELECT on that table", "Unity Catalog is down at night"], answer: 1,
        explain: "Interactive runs use your identity; scheduled runs use the job's run-as. Grant the right privilege to the job's group, ideally at schema level." },
      { q: "How does a cluster get access to a Unity Catalog table's files?",
        options: ["A storage key saved in the workspace", "Unity Catalog checks privileges and vends a short-lived credential scoped to that table's path", "The files are copied into the cluster at start-up"], answer: 1,
        explain: "Credential vending: no user or job holds storage keys, and every access is checked and audited." },
      { q: "A dashboard queries a Delta table while a job is writing new files to it. What does the dashboard see?",
        options: ["The last committed version, complete", "Some of the new rows", "An error because the table is locked"], answer: 0,
        explain: "New files are invisible until the commit file is created atomically. Readers always get a consistent snapshot." },
      { q: "A nightly job has 2 minutes of work and spends 5 minutes starting a classic job cluster. What is the best first change?",
        options: ["Move it to the team's always-on all-purpose cluster", "Run it on serverless jobs compute (or a pool)", "Double the number of workers"], answer: 1,
        explain: "Serverless starts in seconds and has no idle cost; a pool keeps warm VMs. An always-on all-purpose cluster removes the wait but bills all day at a higher rate; more workers do not shorten start-up." }
    ]
  };
})();
