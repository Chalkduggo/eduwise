/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.f1 = {
  id: "f1",
  label: "Module 1",
  duration: "about 35 minutes plus a 30-minute lab",
  title: "Foundations",
  subtitle: "One store sale, from the till to a Direct Lake report, inside one Fabric workspace",
  scenario: "At 18:05 on Wednesday 18 November, a shopper at Bazaarline's Park Street store in Kolkata pays ₹1,284 for groceries (Bazaarline is a fictional 420-store retail chain). The till writes the bill to the sales database in Azure. At 02:00 a Fabric data pipeline copies yesterday's bills into OneLake, a Spark notebook turns them into clean and gold Delta tables, the SQL analytics endpoint makes them queryable with T-SQL, and a Direct Lake semantic model picks up the new version in seconds. At 09:00 the East regional manager opens 'Daily store sales' in Power BI. Every step runs in one workspace on one capacity, and every step reads and writes the same copy of the data in OneLake. The decode shows the real item, path, code or query at each hop.",
  fits: "Module 1 of 10. It is the map of Fabric: every later module zooms into one box of this scene. OneLake (Module 2), Data Factory (3), Spark and the lakehouse (4), the warehouse (5), Direct Lake and Power BI (6), real time (7), security and governance (8), capacity, cost and CI/CD (9), and the interview and certification round (10).",
  whyDefault: "Following one sale end to end shows Fabric's two big ideas at work: every engine reads and writes one copy of the data in OneLake, and every engine draws from one shared pool of compute, the capacity. Most Fabric design questions, and most Fabric incidents, come back to one of those two.",
  goal: [
    "Explain what Microsoft Fabric is in one sentence, and how tenant, capacity, workspace and item fit together",
    "Describe OneLake and why Fabric stores tables as Delta Parquet, so Spark, T-SQL and Power BI share one copy",
    "Tell a lakehouse from a warehouse, and say what the SQL analytics endpoint and a Direct Lake semantic model add",
    "Explain capacity units, smoothing and throttling well enough to say why a heavy notebook at 03:00 can slow a report at 09:00"
  ],
  essential: [
    ["Essential", "Fabric = one SaaS analytics platform: Data Factory, Spark, warehouse, real time and Power BI on one lake and one bill"],
    ["Essential", "Tenant → capacity (the compute you pay for) → workspace (a folder with access rules) → items (lakehouse, notebook, report …)"],
    ["Essential", "OneLake: one logical lake per tenant; tables are stored as Delta Parquet and every engine reads the same files"],
    ["Essential", "Lakehouse (files + Delta tables, Spark-first) vs warehouse (T-SQL-first, full read-write SQL)"],
    ["Essential", "SQL analytics endpoint: a read-only T-SQL view of a lakehouse's tables, created for you"],
    ["Essential", "Direct Lake: Power BI reads Delta files straight from OneLake; refresh only re-points to the new version (framing)"],
    ["Essential", "Capacity units (CUs): every operation costs CU seconds from one shared pool; smoothing spreads cost, overuse leads to throttling"],
    ["Good to know", "Medallion layers (bronze, silver, gold) are a convention you build, not a Fabric feature"],
    ["Good to know", "Shortcuts and mirroring bring outside data in without copy pipelines (Module 2)"],
    ["Optional now", "Exact SKU prices and licensing rules (they change; check the Microsoft pricing and licensing pages when you plan)"]
  ],
  preCheck: [
    { q: "A Spark notebook writes a Delta table into a lakehouse. A Power BI analyst wants to query it with T-SQL. What do they need to do first?",
      options: ["Copy the table into a Fabric warehouse with a pipeline", "Nothing extra: the lakehouse's SQL analytics endpoint already exposes the Delta table to T-SQL", "Export it to CSV and import it into SQL Server"], answer: 1,
      explain: "Every lakehouse comes with a SQL analytics endpoint that reads the same Delta files. No copy is made. The catch, which you will see in the scene, is that it is read-only and its metadata sync can lag the notebook by a little." },
    { q: "Your team's Fabric capacity is an F64. A colleague runs a huge backfill notebook overnight. At 09:00, reports in a different workspace on the same capacity are slow or failing. Why?",
      options: ["Coincidence: reports and notebooks do not share anything", "Both workspaces draw from the same capacity's compute, and the backfill used up the CU budget, so Fabric throttles new work", "The notebook locked the report's tables"], answer: 1,
      explain: "A capacity is one shared pool of capacity units. Background jobs are smoothed over 24 hours, so a very heavy night keeps 'costing' the next morning. Once the capacity runs far enough ahead of its budget, Fabric delays and then rejects interactive work such as report queries. This is the first failure replay in this module." },
    { q: "A Direct Lake semantic model is 'refreshed' after the nightly load. What does that refresh mainly do?",
      options: ["Copies every row from OneLake into the model again, like Import mode", "Points the model at the newest version of each Delta table (metadata only), so it takes seconds", "Nothing: Direct Lake does not need refreshing at all"], answer: 1,
      explain: "Direct Lake refresh is called framing: the model records which Delta version (which Parquet files) to read. Data is loaded into memory later, column by column, when queries need it. It is fast because no data is copied at refresh time." }
  ],
  analogy: {
    text: "Think of Fabric as a shared office building for data work. OneLake is the building's single central filing room: every team keeps its documents there in the same standard binder format (Delta Parquet), so anyone with a key can read anyone else's files without photocopying them. Workspaces are the locked rooms on each floor; items are the desks, tools and binders inside each room. The capacity is the building's electricity contract: every desk lamp, printer and kitchen kettle draws from the same meter, and if one team runs an industrial oven all night, the building can ration power to everyone in the morning. The different 'experiences' (Data Factory, Spark, SQL, Power BI) are different kinds of workers, but they all walk to the same filing room.",
    breaksWhen: "A filing room has one copy of each paper; OneLake can also hold shortcuts, which are pointers to files that live in another building (ADLS, S3) and are read in place. Electricity cannot be borrowed from tomorrow, but Fabric's smoothing effectively lets a burst today be paid over the next 24 hours, which is both its strength and why a heavy night can hurt the morning. And a building's rooms are physical; workspace permissions are a choice you can get wrong."
  },
  overview: {
    simple: "Microsoft Fabric is one software-as-a-service (SaaS) platform for the whole analytics job: bringing data in, storing it, cleaning it with Spark or SQL, analysing it in real time, and showing it in Power BI. Before Fabric, a team on Azure would stitch together a storage account, Data Factory, Synapse or Databricks, and Power BI, each with its own security, bill and copy of the data. In Fabric all of those are 'experiences' in one product. Two ideas make it hang together. First, OneLake: one lake for the whole organisation, where tables are stored in one open format (Delta Parquet), so the Spark notebook, the SQL endpoint and the Power BI model all read the same files instead of each keeping a copy. Second, capacity: the organisation buys a pool of compute (for example an F64), and every job, query and report view in the workspaces attached to it draws from that pool.",
    detailed: "Hierarchy: a tenant (your organisation's Microsoft Entra ID tenant) has one OneLake. You buy one or more capacities (F SKUs, F2 to F2048; the number is the capacity units, so an F64 has 64 CUs). Each workspace is assigned to one capacity and holds items: lakehouses, warehouses, notebooks, data pipelines, Dataflow Gen2, semantic models, reports, eventstreams, eventhouses and more. OneLake is built on Azure Data Lake Storage Gen2 and is addressed like ADLS (abfss://<workspace>@onelake.dfs.fabric.microsoft.com/<item>.Lakehouse/Tables/<table>). A lakehouse has a Files area (any files, unmanaged) and a Tables area (managed Delta tables). Every lakehouse automatically gets a SQL analytics endpoint, a read-only T-SQL surface over its Delta tables, and can feed a semantic model. A warehouse is the T-SQL-first item with full DML (INSERT, UPDATE, DELETE, MERGE) and multi-table transactions, also storing Delta Parquet in OneLake. Direct Lake semantic models read the Delta columns from OneLake into Power BI's in-memory engine on demand; refresh just re-frames the model to the latest table versions. Compute is metered in CU seconds. Interactive operations (report queries) are smoothed over at least 5 minutes and background operations (pipelines, notebooks, refreshes) over 24 hours. A short burst above 100% is allowed (bursting), but when the smoothed future usage gets too far ahead, Fabric throttles in stages: first delaying interactive work, then rejecting it, then rejecting background jobs too (check Microsoft's current throttling thresholds).",
    interview: "Lead with the two design consequences rather than the product list. One copy: because every engine reads Delta in OneLake, I avoid 'copy to the warehouse, then import into Power BI' chains; I land once, transform in place, and serve with the SQL endpoint and Direct Lake. One pool: because every workload shares capacity units, I separate production from development and from ad hoc work with different capacities or at least schedules, watch the Capacity Metrics app, and size the SKU from measured CU usage, not guesses. Then pick engines per team skill: lakehouse and Spark for engineers who write Python, warehouse for SQL-heavy teams who need multi-table transactions, Dataflow Gen2 for low-code ingestion. Name the trade-offs: SaaS means less control over infrastructure and some features still maturing; capacity sharing means noisy neighbours; Direct Lake is fast but has guardrails and can fall back to DirectQuery. Close with governance: workspace roles, OneLake security, sensitivity labels, endorsement and lineage."
  },
  tradeoffs: [
    "One platform and one bill simplify a lot, but you accept Microsoft's pace and feature set; a few things that are mature in Databricks or Snowflake may still be newer in Fabric (check current release notes)",
    "One copy in OneLake removes copy pipelines, but means many teams depend on the same tables; schema changes need care and lineage",
    "A shared capacity is cheaper than one per team, but a heavy job can throttle everyone; production usually gets its own capacity",
    "Lakehouse plus Spark is flexible and good for big or messy data; warehouse plus T-SQL is easier for SQL teams and gives multi-table transactions",
    "Direct Lake gives import-like speed without import copies, but has per-SKU guardrails and can fall back to slower DirectQuery",
    "Pay-as-you-go capacity can be paused and scaled; reservations are cheaper for steady use but are a commitment"
  ],
  facts: {
    problem: "Analytics on Azure used to mean five or six separate services, each with its own storage copy, security model, bill and team. Data was copied from lake to warehouse to Power BI, so numbers drifted and costs grew. Fabric puts the whole chain on one lake and one compute pool, managed as SaaS.",
    useWhen: "Your organisation already uses Power BI and Microsoft 365; you want ingestion, engineering, SQL and BI under one governance model; teams mix Python and SQL skills; you want to avoid copying data between lake, warehouse and BI.",
    avoidWhen: "You need deep control of infrastructure or a specific engine version; your platform is standardised on another cloud and Power BI is not used; a tiny workload is already well served by a database and Power BI Pro; or capacity costs cannot be monitored and owned by someone.",
    numbers: "E.G. F64 = 64 CUs; Spark gets 2 Spark VCores per CU; starter pool sessions often start in about 5 to 10 s; Direct Lake framing a few seconds; SQL endpoint metadata sync usually seconds to a minute; interactive smoothing at least 5 min, background 24 h. Prices: pay-as-you-go is billed per CU hour and varies by region (check the Azure pricing page).",
    tools: "Lakehouse, Warehouse, SQL analytics endpoint, Notebook, Spark job definition, Data pipeline, Copy job, Dataflow Gen2, Mirrored database, Eventstream, Eventhouse (KQL), Activator, Semantic model, Report, OneLake catalog, Capacity Metrics app.",
    failsHow: "A heavy job throttles the shared capacity; a Direct Lake model silently falls back to DirectQuery; a query on the SQL endpoint reads a table before its metadata sync; a pipeline rerun appends duplicates; everyone is workspace Admin; data is copied into extra lakehouses 'just in case'."
  },
  layers: { src: ["pos", "salesdb"], ingest: ["salesdb", "pipeline", "onelake"], eng: ["pipeline", "notebook", "onelake"], serve: ["onelake", "sqlep", "semantic", "report", "analyst", "manager"], cap: ["capacity", "pipeline", "notebook", "catalog", "manager"] },
  seqOrder: ["pos", "salesdb", "pipeline", "notebook", "capacity", "onelake", "sqlep", "analyst", "semantic", "report", "manager", "catalog"],
  zones: [
    { id: "src", x: 12, y: 18, w: 152, h: 446, label: "SOURCE · AZURE SQL", cls: "az" },
    { id: "fab", x: 172, y: 18, w: 520, h: 514, label: "FABRIC · CAPACITY F64 · WORKSPACE SALES-PROD", cls: "region" },
    { id: "use", x: 700, y: 18, w: 168, h: 514, label: "CONSUME", cls: "az" }
  ],
  nodes: [
    { id: "pos", kind: "laptop", label: "Store till (POS)", short: "Till", sub: "Park Street · till 3", x: 86, y: 108 },
    { id: "salesdb", kind: "cylinder", label: "Sales DB", short: "Sales DB", sub: "Azure SQL Database", x: 86, y: 310 },
    { id: "pipeline", kind: "tray", label: "Data pipeline", short: "Pipeline", sub: "pl_nightly_sales · 02:00", x: 262, y: 112 },
    { id: "notebook", kind: "gateway", label: "Spark notebook", short: "Notebook", sub: "nb_silver_gold", x: 438, y: 112 },
    { id: "capacity", kind: "scale", label: "Capacity F64", short: "Capacity", sub: "64 CUs · shared pool", x: 614, y: 112 },
    { id: "onelake", kind: "lake", label: "OneLake · lh_sales", short: "OneLake", sub: "Files + Delta Tables", x: 330, y: 300 },
    { id: "sqlep", kind: "cylinder", label: "SQL analytics endpoint", short: "SQL endpoint", sub: "T-SQL · read-only", x: 560, y: 262 },
    { id: "semantic", kind: "chip", label: "Semantic model", short: "Semantic", sub: "Direct Lake · Store Sales", x: 560, y: 404 },
    { id: "catalog", kind: "lens", label: "OneLake catalog", short: "Catalog", sub: "lineage · labels · owners", x: 330, y: 430 },
    { id: "analyst", kind: "person", label: "BI analyst", short: "Analyst", sub: "SQL query editor", x: 784, y: 150 },
    { id: "report", kind: "chart", label: "Power BI report", short: "Report", sub: "Daily store sales", x: 784, y: 320 },
    { id: "manager", kind: "person", label: "Regional manager", short: "Manager", sub: "East · 09:00", x: 784, y: 470 }
  ],
  links: [
    { from: "pos", to: "salesdb" }, { from: "pipeline", to: "salesdb" }, { from: "pipeline", to: "onelake" },
    { from: "pipeline", to: "notebook" }, { from: "notebook", to: "onelake" }, { from: "notebook", to: "capacity" },
    { from: "pipeline", to: "capacity" }, { from: "onelake", to: "sqlep" }, { from: "sqlep", to: "analyst" },
    { from: "pipeline", to: "semantic" }, { from: "semantic", to: "onelake" }, { from: "semantic", to: "sqlep" },
    { from: "report", to: "semantic" }, { from: "manager", to: "report" }, { from: "catalog", to: "manager" }, { from: "catalog", to: "onelake" }
  ],
  infoAt: [14, 522],
  load: { min: 5, max: 5000, start: 45, unit: "report viewers at 09:00" },
  loadModel: function (r, f) {
    var use = {}, thr = f.id === "throttle", fb = f.id === "fallback";
    var bg = thr ? 1.35 : 0.3; /* E.G. smoothed background share of the F64 */
    use.capacity = bg + r / (fb ? 1500 : 3200);
    use.semantic = r / (fb ? 9000 : 4200);
    use.sqlep = fb ? r / 700 : r / 20000;
    var over = Object.keys(use).some(function (k) { return use[k] >= 1; });
    return { use: use, ok: !over,
      line1: r.toLocaleString("en-IN") + " VIEWERS · " + (thr ? "AFTER A HEAVY NIGHT" : fb ? "DIRECTQUERY FALLBACK" : "DIRECT LAKE"),
      line2: thr ? "E.G. smoothed background use is already above 100%: interactive queries get delayed, then rejected" :
        fb ? (over ? "E.G. every visual becomes SQL on the endpoint: it saturates first" : "Works, but every visual is a SQL query: slower and more CUs") :
        over ? "E.G. the F64 itself is the limit: scale up or spread the 09:00 peak" : "Columns are cached in memory after the first view: viewers add little load" };
  },
  steps: []
};
