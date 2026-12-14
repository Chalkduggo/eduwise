/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 40-minute lab",
  title: "How Databricks runs your work",
  subtitle: "One scheduled job: a notebook in the workspace becomes a fresh Delta table that Power BI reads at 05:30",
  scenario: "Yesterday at 16:40 you saved a notebook, daily_revenue, and a job that runs it every night at 02:00 as a service principal (a robot identity), sp-retail-etl. Tonight the job starts, Databricks creates a short-lived cluster inside the company's own Azure subscription, Unity Catalog checks that the job may read retail.silver.orders and hands it a short-lived storage credential, the workers read 41 GB of yesterday's orders, write 320 rows to retail.gold.daily_revenue as one atomic Delta commit, and the cluster is deleted. At 05:30 Power BI asks a SQL warehouse for the data, and Unity Catalog checks again. You follow the run across the two halves of Databricks (the control plane it runs and the compute plane in your cloud) and the decode shows the real job setting, grant, log file, commit or SQL at every hop.",
  fits: "Module 1 is the map for the whole course. The cluster and warehouse choices become Module 2 (compute and cost), the transaction log and commit become Module 3 (Delta Lake), the grant checks and credentials become Module 4 (Unity Catalog), the silver table's origin is Module 5 (ingestion), the job itself is Modules 6 and 7 (pipelines and jobs), the 05:30 warehouse query is Module 8 (SQL and BI), and the timings become Module 9 (tuning).",
  whyDefault: "Most Databricks confusion at work, 'where does my code run?', 'why did the job wait four minutes?', 'who can see this table?', 'why is the bill high?', comes from not having one picture of the platform. Following one real job end to end builds that picture before you learn any feature in depth.",
  goal: [
    "Explain the control plane and the compute plane: what Databricks runs for you, what runs in your cloud account, and where your data actually lives",
    "Explain what a cluster, a job cluster, serverless compute and a SQL warehouse are, and why a scheduled job pays a start-up cost",
    "Explain how Unity Catalog decides who may read or write a table and how compute gets access to the files without anyone holding storage keys",
    "Explain what makes a Delta table more than a folder of Parquet files: the transaction log, atomic commits and versions, and why you never edit the files directly"
  ],
  essential: [
    ["Essential", "Databricks is a managed platform around Apache Spark, Delta Lake and SQL, running on your cloud (Azure, AWS or Google Cloud)"],
    ["Essential", "Control plane = Databricks' side: workspace UI, notebooks, jobs scheduler, cluster manager, Unity Catalog"],
    ["Essential", "Compute plane = where the machines run your code: classic compute in your cloud account, serverless in Databricks' account"],
    ["Essential", "Your data stays in your cloud storage (ADLS, S3, GCS) as Delta tables: Parquet files plus a _delta_log folder"],
    ["Essential", "Unity Catalog: three-level names catalog.schema.table, grants, and short-lived credentials handed to compute"],
    ["Essential", "A Delta write is invisible until one commit file appears in _delta_log; then the whole new version is visible at once"],
    ["Good to know", "Job clusters start for one run and are deleted after; all-purpose clusters are for interactive notebooks; SQL warehouses serve SQL and BI"],
    ["Good to know", "You pay Databricks in DBUs (Databricks units) plus, for classic compute, your cloud provider for the VMs"],
    ["Optional now", "Networking (VNet injection, private links) and the legacy Hive metastore. Module 10 touches the first; the second is being retired in favour of Unity Catalog"]
  ],
  preCheck: [
    { q: "Your company 'uses Databricks'. Where are the Parquet files of the company's sales tables most likely stored?",
      options: ["Inside Databricks' own database, which you rent", "In the company's own cloud storage account (for example ADLS), managed as Delta tables", "On the cluster's local disks"], answer: 1,
      explain: "Databricks keeps data in your cloud object storage, in open formats (Delta, which is Parquet plus a log). Clusters come and go; their local disks are only scratch space. This is the 'lakehouse' idea: warehouse-like tables on cheap, open lake storage." },
    { q: "A nightly job is set to run on a new job cluster. The run starts at 02:00 but the notebook's first cell runs at about 02:04. What were the four minutes?",
      options: ["Databricks queues jobs to save money", "The cloud provider creating VMs and Databricks starting Spark on them", "Unity Catalog scanning every table"], answer: 1,
      explain: "Classic job clusters are created fresh for each run: request VMs from Azure, boot the Databricks Runtime image, start the driver and workers. Three to seven minutes is normal. Serverless jobs compute and pools exist to cut that wait (Module 2)." },
    { q: "A writer is in the middle of writing new files into a Delta table when a dashboard queries it. What does the dashboard see?",
      options: ["A mix of old and half-written new rows", "The previous complete version of the table", "An error until the write finishes"], answer: 1,
      explain: "Readers read the table version named by the transaction log. New files are invisible until the writer adds one commit file to _delta_log, which happens atomically. So readers see either the old complete version or the new complete version, never a half-way state." }
  ],
  analogy: {
    text: "Think of a well-run research library that owns no shelves of its own. The library's head office (the control plane) keeps the catalogue, the membership rules, the reading-room timetable and the staff who set up rooms. The books themselves stay in your company's own warehouse (your cloud storage). When a researcher is booked for 02:00 (a job), head office has a temporary reading room built in your building (a cluster in your subscription), checks the researcher's membership against the catalogue (Unity Catalog grants) and gives them a day pass that opens only the shelves they may use (a short-lived credential). Each shelf has a ledger at its end (the _delta_log): a new edition only counts once it is written into the ledger, so anyone arriving mid-shelving reads the last listed edition. When the researcher leaves, the room is taken down and you stop paying for it. Later the morning reading desk (a SQL warehouse) serves managers who only need answers, and it checks their membership too.",
    breaksWhen: "A real library could let staff walk into the warehouse and swap books. With Databricks, anyone who bypasses the catalogue and edits files in storage directly can break the ledger, which is why storage access should belong to Unity Catalog, not to people. And unlike a reading room, the cluster can grow and shrink while the researcher works (autoscaling)."
  },
  overview: {
    simple: "Databricks is a cloud platform for doing data work at scale: engineering pipelines, SQL analytics, dashboards and machine learning, in one place. It is built around Apache Spark (the engine that splits big work across many machines), Delta Lake (a table format that gives files in a data lake the reliability of a database table) and Unity Catalog (one place to name tables and decide who may use them). The important picture is that Databricks is split in two. Databricks runs the 'office' for you: the website, notebooks, the job scheduler and the catalogue. The machines that actually crunch your data run in a compute plane, often inside your own cloud account, and your data stays in your own cloud storage. A job asks for machines, gets permission from the catalogue, reads and writes tables, and the machines go away when the work is done.",
    detailed: "The control plane is the Databricks-managed backend: the workspace web app, notebook and file storage for code, Lakeflow Jobs (the scheduler, formerly called Workflows), the cluster manager, the REST APIs, and Unity Catalog, which holds the metastore: catalogs, schemas, tables, views, volumes, grants, lineage and audit. The compute plane runs your code. Classic compute (all-purpose clusters, job clusters, classic or pro SQL warehouses) runs as VMs in your own cloud subscription or account, usually in a VNet or VPC you control; serverless compute (serverless notebooks and jobs, serverless SQL warehouses) runs in a Databricks-managed account in the same region, starts in seconds and is billed only in DBUs. A cluster runs a Databricks Runtime (DBR) image: Apache Spark plus Delta, Photon (a vectorised C++ engine) and libraries. When code touches retail.silver.orders, the cluster asks Unity Catalog to resolve the name and check privileges for the identity running the code; if allowed, UC vends a short-lived, path-scoped storage credential, so no notebook needs storage keys. Tables are Delta: Parquet data files plus a _delta_log folder of ordered JSON commits and periodic Parquet checkpoints. Reads resolve the latest version from the log, use per-file min and max statistics to skip files (data skipping), and read only the files that version lists. Writes add new files, then atomically create the next commit file; concurrent writers use optimistic concurrency, so a conflicting writer fails and retries rather than corrupting the table.",
    interview: "Describe Databricks as a lakehouse platform: open storage (Delta on ADLS, S3 or GCS), compute separated from storage, and one governance layer (Unity Catalog). Then show the architecture split: control plane vs compute plane, classic vs serverless, and why that matters for security reviews (data never leaves your storage; classic VMs sit in your network) and for cost (DBUs plus VM cost for classic, DBUs only for serverless). Explain how access works end to end: identity (user, group or service principal) to UC privilege check (USE CATALOG, USE SCHEMA, SELECT or MODIFY) to credential vending to storage. Explain Delta's guarantees: ACID via the log and optimistic concurrency, snapshot isolation for readers, time travel. Name the choices a strong engineer makes: job clusters or serverless for scheduled work, not an always-on all-purpose cluster; service principals, not personal accounts, for production jobs; grants to groups at schema level; managed tables; never writing into table folders directly. Mention what you would check when a job is slow or failing: the run page, cluster event log, Spark UI and query profile, and system tables for cost."
  },
  tradeoffs: [
    "Classic job clusters give you full control (instance types, your network, init scripts) but pay a 3 to 7 minute start-up per run; serverless starts in seconds and needs no capacity planning, but gives less control and runs outside your subscription",
    "All-purpose clusters are convenient for notebooks, but leaving one running for scheduled jobs costs far more (higher DBU rate, idle time) than a job cluster or serverless",
    "Managed tables let Unity Catalog own the storage path, layout and cleanup; external tables keep files where another system expects them, at the cost of more care with access and deletes",
    "Granting at schema or catalog level to groups is easy to run and survives table rebuilds, but is broader than per-table grants; choose the level that matches who really needs what",
    "Databricks unifies engineering, SQL and ML on one copy of the data, but it is a powerful general platform: for a few small, mostly-SQL datasets a warehouse or Fabric alone may be simpler"
  ],
  facts: {
    problem: "Teams had data in a lake (cheap, open, but unreliable files) and a warehouse (reliable, but a second copy, closed format, separate permissions). Databricks puts reliable tables, one set of permissions and every kind of compute on top of one copy of the data in your own storage.",
    useWhen: "You have large or growing data, Spark or Python pipelines, a mix of engineering, SQL and ML on the same tables, many teams needing one permission model, or a company already standardised on Databricks on Azure, AWS or GCP.",
    avoidWhen: "The data is small and the team only needs SQL and reports (a warehouse or Power BI alone is simpler); you need millisecond single-row lookups for an app (use an operational database); or nobody will own cost and permission hygiene.",
    numbers: "E.G. classic job cluster start 3 to 7 min, serverless jobs and serverless SQL warehouse start in seconds; Unity Catalog checks and credential vending in tens of milliseconds; credentials valid for about an hour; a Delta commit is one small JSON file; 41 GB read by 48 cores in about 2.5 min with Photon; one nightly run about 7 min end to end.",
    tools: "Databricks workspace and notebooks, Lakeflow Jobs, Lakeflow Declarative Pipelines, Unity Catalog and Catalog Explorer, Databricks SQL warehouses, Delta Lake, Photon, Git folders, the Databricks CLI and bundles, Power BI and Tableau connectors, system tables. Product names change often; check the current docs.",
    failsHow: "Missing grants after a table is dropped and recreated; cluster launch failures from cloud quota or capacity; jobs run as a person who then leaves; all-purpose clusters left running overnight; files edited or deleted directly in storage breaking a table; dashboards silently showing yesterday because a job failed without an alert."
  },
  layers: { ctrl: ["ws", "jobs", "cm", "uc"], compute: ["driver", "workers", "sqlwh"], gov: ["uc", "silver", "gold"], store: ["silver", "gold", "bi"] },
  seqOrder: ["you", "ws", "jobs", "cm", "uc", "driver", "workers", "sqlwh", "silver", "gold", "bi"],
  zones: [
    { id: "usez", x: 12, y: 18, w: 128, h: 470, label: "YOU + BI", cls: "az" },
    { id: "ctrlz", x: 148, y: 18, w: 176, h: 470, label: "CONTROL PLANE · DATABRICKS", cls: "region" },
    { id: "compz", x: 332, y: 18, w: 300, h: 470, label: "COMPUTE PLANE", cls: "region" },
    { id: "stz", x: 640, y: 18, w: 228, h: 470, label: "YOUR STORAGE · ADLS", cls: "az" }
  ],
  nodes: [
    { id: "you", kind: "person", label: "You", short: "You", sub: "data engineer · browser", x: 76, y: 130 },
    { id: "bi", kind: "chart", label: "Power BI", short: "Power BI", sub: "refresh 05:30", x: 76, y: 395 },
    { id: "ws", kind: "doc", label: "Workspace", short: "Workspace", sub: "notebooks · Git folder", x: 236, y: 80 },
    { id: "jobs", kind: "rocket", label: "Lakeflow Jobs", short: "Jobs", sub: "daily 02:00 IST", x: 236, y: 195 },
    { id: "cm", kind: "scale", label: "Cluster manager", short: "Cluster mgr", sub: "creates + ends VMs", x: 236, y: 305 },
    { id: "uc", kind: "lens", label: "Unity Catalog", short: "Unity Catalog", sub: "names · grants · tokens", x: 236, y: 410 },
    { id: "driver", kind: "chip", label: "Driver", short: "Driver", sub: "job cluster · DBR LTS", x: 420, y: 120 },
    { id: "workers", kind: "fleet", label: "Workers", short: "Workers", sub: "autoscale 2 to 8 · 8 cores", x: 420, y: 300 },
    { id: "sqlwh", kind: "gateway", label: "SQL warehouse", short: "SQL wh", sub: "serverless · Small", x: 560, y: 395 },
    { id: "silver", kind: "lake", label: "retail.silver.orders", short: "silver.orders", sub: "Delta · 14 TB · 2 years", x: 760, y: 110 },
    { id: "gold", kind: "cylinder", label: "retail.gold.daily_revenue", short: "gold.daily_rev", sub: "Delta · managed table", x: 760, y: 320 }
  ],
  links: [
    { from: "you", to: "ws" }, { from: "ws", to: "jobs" }, { from: "ws", to: "driver" },
    { from: "jobs", to: "cm" }, { from: "jobs", to: "driver" },
    { from: "cm", to: "driver" }, { from: "cm", to: "workers" }, { from: "driver", to: "workers" },
    { from: "driver", to: "uc" }, { from: "uc", to: "sqlwh" },
    { from: "driver", to: "silver" }, { from: "silver", to: "workers" },
    { from: "workers", to: "gold" }, { from: "driver", to: "gold" },
    { from: "gold", to: "sqlwh" }, { from: "sqlwh", to: "bi" }
  ],
  infoAt: [14, 508],
  load: { min: 1, max: 5000, start: 44, unit: "GB of orders per night" },
  loadModel: function (gb, f) {
    var use = {}, id = f && f.id, tasks = Math.max(1, Math.ceil(gb * 8)),
      workers = Math.min(8, Math.max(2, Math.ceil(tasks / 56))), slots = workers * 8,
      waves = Math.ceil(tasks / slots), stage = waves * 0.35, total = 3.8 + stage + 0.6,
      dbu = Math.round((workers + 1) * 2 * total / 60 * 10) / 10;
    use.workers = Math.min(1.3, total / 210);
    use.driver = Math.min(1.3, tasks / 200000);
    use.cm = 0.15; use.uc = 0.05; use.sqlwh = 0.1; use.silver = 0.1; use.gold = 0.05;
    if (id === "quota") { use.workers = null; use.driver = null; use.cm = 1.2; }
    if (id === "perm") use.uc = 1.1;
    if (id === "bypass") use.gold = 1.1;
    var over = Object.keys(use).some(function (k) { return use[k] != null && use[k] >= 1; });
    return { use: use, ok: !over,
      line1: gb.toLocaleString("en-IN") + " GB · " + tasks.toLocaleString("en-IN") + " TASKS · " + workers + " WORKERS × 8 CORES · " + waves.toLocaleString("en-IN") + " WAVES · RUN ABOUT " + Math.round(total * 10) / 10 + " MIN · E.G. " + dbu + " DBU",
      line2: id === "quota" ? "No VMs, no run: at any data size the job fails before Spark starts. Size does not matter when capacity is the problem" :
        id === "perm" ? "Unity Catalog says no in milliseconds: the data size is irrelevant until the grant is fixed" :
        id === "bypass" ? "The job is fine; the table is broken because files were deleted outside Delta" :
        use.workers >= 1 ? "Autoscaling has hit its 8-worker cap and the run no longer fits 02:00 to 05:30: raise the cap, read less (data skipping, fewer columns) or split the work" :
        use.workers >= 0.6 ? "Still fits the window, but a retry or a slow cluster start would make the 05:30 refresh late" :
        gb < 4 ? "E.G. at this size the 4-minute cluster start is most of the run: serverless jobs compute, or a SQL query on a warehouse, would be cheaper and faster" :
        "E.G. autoscaling adds workers until about 7 waves of tasks: the run fits easily, and start-up is still more than half the time" };
  },
  steps: []
};
