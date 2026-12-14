/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 30-minute lab",
  title: "How a Snowflake query runs",
  subtitle: "One dashboard tile: 2.1 billion viewing rows become a 12-row answer in under 5 seconds",
  scenario: "An OTT streaming company keeps every viewing session in one Snowflake table, GOLD.FACT_VIEWING: 2.1 billion rows in 14,200 micro-partitions. At 05:30 on 19 November a load job on its own warehouse adds yesterday's 14.2 million rows. At 09:00 a content analyst opens the Power BI dashboard 'Daily watch time by region'. The tile sends one SQL query to Snowflake. You follow it through the cloud services layer (login, compile, pruning, result cache), a virtual warehouse that wakes up from sleep, the storage layer, and back, then watch a second viewer get the same answer from the result cache without any compute, and finally see the warehouse go back to sleep and what the morning cost. The decode shows the real SQL, metadata, Query Profile numbers and billing at every hop.",
  fits: "Module 1 is the map for the whole course. The 05:30 load becomes Module 2 (loading), the table and its columns Module 3, the warehouse size, sleep and bill Module 4 (cost), the pruning numbers and Query Profile Module 5 (performance), the load job itself Module 6 (pipelines), the table versions behind the result cache Module 7 (Time Travel and cloning), the BI_READER role Module 8 (security), and the Power BI connection Module 9.",
  whyDefault: "Almost every Snowflake question at work, why is this slow, why is this expensive, why did it not use the cache, comes down to which of the three layers did the work. Following one query through all three fixes that picture before any more SQL.",
  goal: [
    "Name Snowflake's three layers (cloud services, virtual warehouses, storage) and say what each one does for a single query, and which ones cost credits",
    "Explain micro-partitions and pruning, and read 'partitions scanned of total' to tell whether a query was efficient",
    "Tell the three caches apart (result cache, warehouse local disk cache, metadata) and predict which one answers a given query",
    "Explain how warehouses are billed (size, per-second with a 60-second minimum, auto-suspend, auto-resume) and spot the three classic failures: lost pruning, spilling on a too-small warehouse, queuing at a busy hour"
  ],
  essential: [
    ["Essential", "Storage and compute are separate: data sits in cloud object storage; virtual warehouses are compute you switch on and off"],
    ["Essential", "Cloud services = the brain: login, SQL compile and optimise, metadata, transactions, result cache"],
    ["Essential", "Virtual warehouse = a cluster of compute nodes, sized XS to 6XL; each size up doubles nodes and credits per hour"],
    ["Essential", "Tables are stored as micro-partitions: immutable, columnar files of about 50 to 500 MB uncompressed, with min/max stats per column"],
    ["Essential", "Pruning: the optimiser skips micro-partitions whose min/max cannot match the WHERE clause"],
    ["Essential", "Result cache (24 h, identical query, unchanged data) answers with no warehouse at all"],
    ["Essential", "Billing: per second, 60-second minimum per resume; auto-suspend stops the meter"],
    ["Good to know", "Warehouse local disk (SSD) cache is lost when the warehouse suspends"],
    ["Good to know", "Separate warehouses per workload (load vs BI) so they never slow each other down"],
    ["Optional now", "Editions, regions and exact credit prices (they vary by contract; Module 4 covers cost properly)"]
  ],
  preCheck: [
    { q: "Your company has one Snowflake account. The 05:30 data load runs on ETL_WH and the dashboards run on BI_WH. A huge load is running at 09:00. What happens to dashboard speed?",
      options: ["Dashboards slow down because the load uses the same database", "Dashboards are unaffected: each warehouse is its own compute, and both read the same storage", "Dashboards fail until the load finishes"], answer: 1,
      explain: "This is the core idea of Snowflake: storage is shared, compute is not. Each virtual warehouse is a separate set of machines. A load on one never takes CPU or memory from another. (Writes do create new table versions, which matters for caches, as you will see.)" },
    { q: "A query on a 2-billion-row table returns in 0.08 seconds, and the Query Profile says 'QUERY RESULT REUSE'. Which warehouse did the work?",
      options: ["The biggest warehouse in the account", "None: the cloud services layer returned a stored result from the result cache", "The warehouse's SSD cache"], answer: 1,
      explain: "The result cache lives in the cloud services layer. If the same query text ran in the last 24 hours and the data has not changed, Snowflake hands back the stored result. No warehouse runs and no warehouse credits are used." },
    { q: "A Medium warehouse costs 4 credits per hour. It wakes up for one 3-second query, then the account has auto-suspend set to 10 minutes. Roughly what is billed?",
      options: ["3 seconds", "60 seconds", "About 10 minutes"], answer: 2,
      explain: "Billing is per second while the warehouse is running, with a 60-second minimum each time it starts. With auto-suspend at 600 s it keeps running, idle, for 10 minutes after the last query. That idle tail is usually most of the bill for a quiet BI warehouse, and why auto-suspend settings matter (Module 4)." }
  ],
  analogy: {
    text: "Think of a huge public library with a front desk and rentable reading rooms. The stacks (storage) hold every book, shelved in labelled boxes (micro-partitions), and each box has a label on the outside: 'events from 18 Nov, regions 1 to 12'. The front desk (cloud services) checks your library card (login and role), reads your request, looks at the box labels in its catalogue (metadata) and writes a pick list of only the boxes that can contain your answer (pruning). It also keeps a tray of answers it already gave today (result cache): if someone asks exactly the same question and no new books arrived, the clerk just hands over a copy. Reading rooms (virtual warehouses) are where the actual reading happens. You rent them by the minute in sizes small to huge, the lights switch on when someone needs one (auto-resume) and switch off after ten quiet minutes (auto-suspend). A room keeps the boxes it recently fetched on its own table (local disk cache) until the lights go off. Two teams in two rooms never disturb each other, because they read the same stacks.",
    breaksWhen: "A library box holds whole books; a micro-partition stores each column separately, so a query that needs 4 of 18 columns only carries those 4 slices out of the stacks. And books never change, but Snowflake tables do: every load writes new boxes and a new catalogue version, which is what makes the tray of old answers (the result cache) go stale."
  },
  overview: {
    simple: "Snowflake is a cloud data warehouse: a place where a company keeps its analytics tables and runs SQL on them, without owning any servers. Its big idea is that the data and the computers that read it are separate. The data lives once, in cheap cloud storage. Computers, called virtual warehouses, are switched on only when someone runs a query and switched off when they are idle, and you pay for them by the second. A third part, the cloud services layer, is the brain: it checks who you are, understands your SQL, works out which small pieces of a table can contain the answer, and remembers recent answers so it can give them out again for free. For you in BI, that means a dashboard over billions of rows can answer in seconds, and two teams can run heavy work at the same time without slowing each other, as long as the tables and warehouses are set up sensibly.",
    detailed: "Snowflake has three layers. Storage: every table is split into micro-partitions, immutable files of about 50 to 500 MB of uncompressed data (much less once compressed), stored column by column in the cloud provider's object storage (S3, Azure Blob or Google Cloud Storage). For each micro-partition, Snowflake records metadata such as the min and max value, distinct count and null count of every column. Compute: a virtual warehouse is a cluster of compute nodes with CPU, memory and local SSD. Sizes go X-Small, Small, Medium, Large, X-Large and up; each step up doubles the compute and the credits per hour (standard warehouses: XS 1, S 2, M 4, L 8, XL 16). Warehouses are billed per second with a 60-second minimum every time they start, can auto-resume when a query arrives and auto-suspend after a set idle time. Cloud services: authentication, access control, SQL parsing and optimisation, metadata, transactions and the result cache. When a query arrives, the optimiser uses metadata to prune micro-partitions that cannot match the filters, checks the result cache (same query text, same role privileges, underlying data unchanged, deterministic functions only, kept 24 hours from last use), and only then sends work to the warehouse. The warehouse reads only the needed columns of the surviving micro-partitions from storage, keeps them on its local SSD for later queries (lost on suspend), runs the plan in parallel across its nodes and returns the result. Some queries need no warehouse at all: result cache hits and metadata-only queries such as COUNT(*) or MIN/MAX on a whole table.",
    interview: "Describe Snowflake as a multi-cluster, shared-data architecture: centralised storage in object storage, independent elastic compute clusters, and a services layer that coordinates them. Then connect each layer to cost and performance. Storage is billed per compressed terabyte-month and is cheap; compute is billed in credits by warehouse size and running time, and it is where most of the bill comes from; cloud services are billed only for the part above 10% of the day's warehouse usage. Performance comes from reading less, not computing faster: pruning on well-clustered micro-partitions, column projection, and caches. Name the levers precisely: scale up (bigger size) for a single heavy query that spills; scale out (multi-cluster warehouse, Enterprise Edition and above) for many concurrent users that queue; separate warehouses per workload for isolation; auto-suspend tuned to the workload (short for ad hoc and loads, longer when the SSD cache really helps a BI warehouse). Show you know how to verify: the Query Profile (partitions scanned vs total, percentage scanned from cache, bytes spilled to local and remote storage) and QUERY_HISTORY and WAREHOUSE_METERING_HISTORY in the SNOWFLAKE.ACCOUNT_USAGE share. Strong candidates also say what does not help: a bigger warehouse does not fix a query that scans every micro-partition because the table is badly clustered."
  },
  tradeoffs: [
    "Separate storage and compute means unlimited isolation and pay-per-second compute, but every cold start reads from remote storage: the first query after a resume is slower than the next ones",
    "A short auto-suspend (60 s) saves credits on spiky workloads but throws away the SSD cache more often; a longer one keeps the cache warm but pays for idle time. For most BI warehouses 5 to 10 minutes is a sensible start",
    "A bigger warehouse often costs about the same for one query (twice the credits per hour, half the time) and can be much cheaper if it stops spilling, but it does nothing for a query that is slow because it scans the whole table",
    "Multi-cluster warehouses remove queuing for many users at once but multiply cost at peak and need Enterprise Edition or above; a separate warehouse per team gives clearer cost ownership",
    "The result cache makes repeated dashboards free, but any write to the table invalidates it. Loading every 5 minutes means almost no cache hits; loading once at 05:30 means a whole morning of them"
  ],
  facts: {
    problem: "Analysts need SQL over billions of rows in seconds, many teams need to run work at the same time, and nobody wants to size, patch or tune database servers. Snowflake separates storage from compute so each team gets its own compute on the same data, billed only while it runs.",
    useWhen: "You need a managed SQL warehouse for analytics and BI, workloads are spiky (busy mornings, quiet nights), several teams share the same data, or you want to share data with partners without copying files.",
    avoidWhen: "The workload is an application database with many single-row updates per second (use PostgreSQL, SQL Server and similar, or Snowflake's hybrid tables only after testing), data is small enough for one database server, or strict data residency rules out the available cloud regions.",
    numbers: "E.G. FACT_VIEWING 2.1 B rows, 18 columns, 14,200 micro-partitions, about 230 GB compressed; one day = 96 micro-partitions; BI_WH Medium = 4 credits/h; cold query 4.7 s, result cache hit about 60 ms, warm-cache query 0.5 s; 19 minutes of runtime = about 1.3 credits.",
    tools: "Snowsight (web UI and worksheets), SnowSQL and the Snowflake CLI, Power BI and Tableau connectors, dbt, Fivetran and Airbyte for loading, Snowpipe, the Query Profile, SNOWFLAKE.ACCOUNT_USAGE views, resource monitors.",
    failsHow: "Full scans because the table is not clustered on the filter column, spilling to remote storage on a too-small warehouse, queries queuing at busy hours, warehouses left running with auto-suspend off, dashboards that never hit the result cache because the table is reloaded every few minutes."
  },
  layers: { client: ["analyst", "bi"], services: ["cs", "meta", "rcache"], compute: ["wh", "ssd", "etl"], storage: ["fact", "dim"] },
  seqOrder: ["analyst", "bi", "cs", "meta", "rcache", "wh", "ssd", "etl", "fact", "dim"],
  zones: [
    { id: "clz", x: 12, y: 18, w: 136, h: 470, label: "CLIENT", cls: "az" },
    { id: "csz", x: 156, y: 18, w: 178, h: 470, label: "CLOUD SERVICES (THE BRAIN)", cls: "region" },
    { id: "cpz", x: 342, y: 18, w: 290, h: 470, label: "VIRTUAL WAREHOUSES (COMPUTE)", cls: "region" },
    { id: "stz", x: 640, y: 18, w: 228, h: 470, label: "STORAGE", cls: "az" }
  ],
  nodes: [
    { id: "analyst", kind: "person", label: "Content analyst", short: "Analyst", sub: "09:00 · opens dashboard", x: 80, y: 130 },
    { id: "bi", kind: "chart", label: "Power BI report", short: "Power BI", sub: "DirectQuery · 'Daily watch time'", x: 80, y: 340 },
    { id: "cs", kind: "gateway", label: "Cloud services", short: "Services", sub: "login · compile · optimise", x: 245, y: 110 },
    { id: "meta", kind: "doc", label: "Metadata", short: "Metadata", sub: "min/max per micro-partition", x: 245, y: 275 },
    { id: "rcache", kind: "chip", label: "Result cache", short: "Result cache", sub: "24 h · same query, same data", x: 245, y: 420 },
    { id: "wh", kind: "fleet", label: "BI_WH", short: "BI_WH", sub: "Medium · 4 credits/h", x: 430, y: 130 },
    { id: "ssd", kind: "tray", label: "Local disk cache", short: "SSD cache", sub: "BI_WH's SSD · lost on suspend", x: 430, y: 300 },
    { id: "etl", kind: "fleet", label: "ETL_WH", short: "ETL_WH", sub: "Large · loads at 05:30", x: 560, y: 430 },
    { id: "fact", kind: "lake", label: "FACT_VIEWING", short: "Fact table", sub: "2.1 B rows · 14,200 partitions", x: 760, y: 130 },
    { id: "dim", kind: "doc", label: "DIM_REGION", short: "Dim table", sub: "12 rows · 1 partition", x: 760, y: 330 }
  ],
  links: [
    { from: "analyst", to: "bi" }, { from: "bi", to: "cs" },
    { from: "cs", to: "meta" }, { from: "cs", to: "rcache" }, { from: "cs", to: "wh" },
    { from: "wh", to: "ssd" }, { from: "fact", to: "wh" }, { from: "dim", to: "wh" },
    { from: "etl", to: "fact" }, { from: "etl", to: "meta" }
  ],
  infoAt: [14, 508],
  load: { min: 1, max: 300, start: 50, unit: "dashboard users opening at 09:00" },
  loadModel: function (u, f) {
    var use = {}, clusters = 1, perCluster = 40,
      need = Math.ceil(u / perCluster), active = Math.min(clusters, Math.max(1, need)),
      q = Math.max(0, u - active * perCluster), waitS = Math.round(q / perCluster * 4.6);
    use.wh = u / (perCluster * active);
    use.cs = u / 5000; use.rcache = u / 8000;
    if (f && f.id === "spill") use.ssd = Math.min(1.4, 0.9 + u / 300);
    var over = use.wh >= 1;
    var cr = Math.round(4 * active * 19 / 60 * 100) / 100;
    return { use: use, ok: !over,
      line1: u.toLocaleString("en-IN") + " USERS IN THE 09:00 MINUTE · " + active + " CLUSTER" + (active > 1 ? "S" : "") + " OF BI_WH · ABOUT " + cr + " CREDITS FOR THE MORNING",
      line2: over ? "E.G. one Medium cluster runs about 8 queries at once, enough for about 40 users a minute; the rest queue for about " + waitS + " s. Fix: multi-cluster (scale out), not a bigger size" :
        use.wh >= 0.6 ? "Still no queue, but a busier Monday would queue: consider a multi-cluster warehouse with a max of 2 or 3 clusters" :
        u <= 3 ? "E.G. after the first query, most of these users hit the result cache: no warehouse work at all" :
        "E.G. plenty of headroom; many identical tiles are answered by the result cache in about 60 ms" };
  },
  steps: []
};
