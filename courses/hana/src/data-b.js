/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 45-minute lab",
  title: "One query through SAP HANA",
  subtitle: "An ad-sales invoice posts in SAP S/4HANA, and 12 seconds later a finance dashboard includes it, from the same in-memory tables",
  scenario: "It is 09:14 on 2 December, day 2 of the November close, at an OTT company that runs its finance on SAP S/4HANA. At 09:14:58 the billing team posts an ad-sales invoice for an advertiser: the journal entry lines go into ACDOCA, the universal journal, a table of 2.3 billion rows held in memory as columns. The new rows land in a small write-friendly delta store and the commit is written to the redo log on disk. Twelve seconds later you open the Power BI report 'Ad revenue by advertiser, November' in DirectQuery mode. Power BI sends SQL to a calculation view; HANA's optimiser prunes to the 2026 partition, reads just six of ACDOCA's hundreds of columns, compares dictionary codes instead of text, scans main and delta in parallel across 64 cores and returns 1,240 rows in 62 ms, including the invoice posted a moment ago. Later a background delta merge folds the new rows into the compressed main store, and a savepoint writes changed pages to disk. The decode shows the real SQL, plan, monitoring view or posting at every hop.",
  fits: "Module 1 is the map. ACDOCA and the advertiser master data become Module 2 (SAP data for analysts), the SQL and the plan become Module 3, the calculation view becomes Module 4, partitioning, merges and memory become Module 5, the alternative of copying this data to your lakehouse becomes Module 6, the question of who may see which company code becomes Module 7, Power BI vs SAP Analytics Cloud becomes Module 8, and the redo log and savepoints lead to Module 9 (running HANA).",
  whyDefault: "Most confusion about SAP HANA for analytics people, 'is it just a database?', 'why is it so fast on billions of rows?', 'why does memory keep growing?', 'can I just connect Power BI to it?', comes from not seeing how a column store, its delta and its persistence work together. Following one posting and one query end to end gives you that picture before modelling or extraction.",
  goal: [
    "Explain what SAP HANA is: an in-memory, column-oriented database that runs SAP S/4HANA's transactions and analytics on the same data",
    "Explain columnar storage with dictionary compression, and why an analytical query reads only the columns it needs",
    "Explain main and delta storage, why new rows are visible immediately, and what a delta merge is",
    "Explain how in-memory data survives a power cut (redo log and savepoints), and what a calculation view and partition pruning do for a query"
  ],
  essential: [
    ["Essential", "SAP HANA keeps data in memory and stores most business tables column by column, not row by row"],
    ["Essential", "Each column is dictionary-compressed: distinct values are stored once and rows hold small integer codes"],
    ["Essential", "Writes go to a delta store; reads combine main and delta, so committed data is visible at once; a delta merge folds delta into main"],
    ["Essential", "Durability: every commit writes the redo log to disk; savepoints regularly write changed data pages to disk; restart = last savepoint + log replay"],
    ["Essential", "S/4HANA runs on HANA: ACDOCA (universal journal) holds every finance posting line, so finance reporting can query live data"],
    ["Essential", "Calculation views and CDS views are the modelling layer analysts should query, not raw tables"],
    ["Good to know", "Partitioning large tables (by fiscal year, for example) lets the optimiser skip whole partitions"],
    ["Good to know", "HANA Cloud is the managed service on SAP BTP; SAP Datasphere and Business Data Cloud build on it for analytics"],
    ["Optional now", "SQLScript, HDI containers, system replication and licensing details. Later modules"]
  ],
  preCheck: [
    { q: "A query sums net revenue by advertiser for one month from a 2.3-billion-row finance table with about 500 columns. Why is a column store good at this?",
      options: ["It keeps every row's columns together, so each row is read in one go", "It reads only the handful of columns the query uses, each stored contiguously and compressed", "It caches every possible query result in advance"], answer: 1,
      explain: "An analytical query touches a few columns of many rows. A column store reads just those columns, which are compressed well because each column holds similar values. A row store would drag all 500 columns of each row through memory." },
    { q: "An invoice is posted in S/4HANA and committed. A dashboard queries the same table 12 seconds later. Does it include the invoice?",
      options: ["No, not until the nightly data warehouse load", "Yes: committed rows are visible immediately, from the delta store", "Only after the next delta merge"], answer: 1,
      explain: "HANA reads main and delta together with consistent snapshots. The delta merge is a background reorganisation for efficiency; it does not decide visibility. This is why S/4HANA can report on live transactions." },
    { q: "HANA keeps the data in memory. The server loses power right after a commit. What happens to that committed invoice?",
      options: ["It is lost, because memory is volatile", "It survives: the commit was written to the redo log on disk, and restart replays the log on top of the last savepoint", "It survives only if a savepoint ran after it"], answer: 1,
      explain: "In-memory does not mean memory only. A commit returns only after the redo log entry is on persistent storage. On restart HANA loads the last savepoint and replays the log, so committed work is recovered." }
  ],
  analogy: {
    text: "Think of the finance team's ledger kept not as one thick book of full entries, but as a cabinet of separate cards per column: one card set for 'company code', one for 'account', one for 'amount', all kept open on a huge desk (memory) so nobody walks to the archive. Instead of writing 'Kolkata Media Pvt Ltd' a million times, the advertiser card set has a legend at the front, 'Kolkata Media = 4,117', and each line just says 4,117 (dictionary compression). New entries during the day go on a small clipboard beside the cards (delta), so writing is fast and anyone reading checks both cards and clipboard. In a quiet moment a clerk rewrites the cards with the clipboard folded in (delta merge). Every entry is also copied immediately into a fireproof logbook (redo log), and every few minutes a photocopy of the changed cards goes to the safe (savepoint), so a fire loses nothing that was committed. A reader asking 'November ad revenue by advertiser' only lifts three or four card sets and skips every drawer for other years (partition pruning).",
    breaksWhen: "A desk has unlimited patience; memory does not. If the clipboard grows for weeks without being folded in, or someone asks a question that copies the whole cabinet onto the desk, HANA runs out of memory, which is the commonest real HANA incident."
  },
  overview: {
    simple: "SAP HANA is SAP's database. It is the engine under SAP S/4HANA, the system many large companies use for finance, sales and supply chain. Its big idea is to keep data in memory and store business tables column by column, compressed, so it can both record transactions (an invoice being posted) and answer analytical questions (revenue by advertiser this month) on the same data, at the same time. That is why a finance dashboard on S/4HANA can show an invoice seconds after it is posted, without a nightly copy into a separate warehouse. For an analytics person, HANA is also where your company's SAP data lives, so knowing how it stores and serves data helps you query it well and get it out safely.",
    detailed: "HANA is an in-memory relational database with a row store (for small, frequently updated configuration tables) and a column store (for almost all business data). Each column of a column table consists of a main fragment, read-optimised, with a sorted dictionary of distinct values and a bit-packed vector of value IDs (often with further compression such as run-length or prefix encoding), and a delta fragment, write-optimised, with an unsorted dictionary appended to as rows arrive. Inserts, updates (new version) and deletes go to the delta; MVCC gives each statement a consistent snapshot across main and delta. A delta merge, triggered automatically by size and time rules or manually, builds a new main from old main plus delta, then switches over. Queries are parsed by the SQL processor in the index server; calculation views (graphical models deployed in HDI containers) and CDS views are unfolded into the plan; the optimiser pushes filters down, prunes partitions (range, hash or round-robin partitioning, up to 2 billion rows per partition), chooses join and aggregation strategies and executes in parallel across cores with SIMD scans on value IDs. Persistence: each commit synchronously writes redo log buffers to the log volume; savepoints (every 300 s by default) write changed pages to data volumes; restart loads the last savepoint and replays the log. Column tables can be loaded fully or on demand into memory, and native storage extension lets warm data live on disk.",
    interview: "Describe HANA as an in-memory, columnar, HTAP database: one copy of data serving S/4HANA transactions and live analytics. Explain why columnar plus dictionary encoding suits analytics (few columns, compressed, SIMD scans on integer codes), and how writes stay fast (delta store) with delta merges reorganising in the background. Make durability explicit: redo log on commit plus savepoints, plus system replication for high availability. Then talk like someone who has used SAP data: query released CDS views or calculation views rather than raw tables, respect company code and fiscal period semantics, use analytic privileges for row-level security, avoid heavy ad-hoc extraction from the production ERP database, and know the extraction options (ODP-based CDS extraction, SLT, SAP Datasphere, Business Data Cloud) and that licensing often restricts direct third-party access to the S/4HANA database. Name common incidents: out-of-memory from huge intermediate results, a delta store that never merged, unpruned queries scanning every year, and DirectQuery dashboards sending unaggregated queries."
  },
  tradeoffs: [
    "In-memory columnar storage makes analytical scans and aggregations very fast, but memory is the most expensive resource; data volume and growth must be planned and cold data aged out",
    "Running analytics directly on S/4HANA gives live numbers with no copy, but heavy reporting competes with transactions; many companies offload broad analytics to Datasphere, BW/4HANA or a lakehouse",
    "The delta store makes writes cheap, but a large unmerged delta slows reads and uses memory; merges cost CPU and temporary memory while they run",
    "Calculation views give a governed, reusable semantic layer, but complex stacked views can be hard to debug and can defeat optimisations; CDS views are now SAP's preferred layer for S/4HANA",
    "DirectQuery from Power BI keeps numbers live and data in SAP, but every click becomes a HANA query; import mode is cheaper per click but stale between refreshes"
  ],
  facts: {
    problem: "Companies used to run transactions in one database and analytics in another, copied overnight, so finance saw yesterday's numbers and kept aggregate tables in sync by hand. HANA keeps one in-memory, columnar copy fast enough for both, so reports run on live transactional data.",
    useWhen: "Your company runs SAP S/4HANA or SAP BW/4HANA (HANA is required), you need live operational reporting on SAP data, you build models in SAP Datasphere or HANA Cloud, or you need very fast analytics on large, wide business tables close to SAP applications.",
    avoidWhen: "You only need a general-purpose analytics warehouse with no SAP ties (cloud warehouses are usually cheaper per terabyte), the data is mostly semi-structured or files (a lakehouse fits better), or your queries would pull whole tables out of a production ERP every hour.",
    numbers: "E.G. ACDOCA 2.3 billion rows, about 380 GB in memory after compression; 2026 partition 410 M rows; a pruned 6-column scan over 410 M rows on 64 cores in tens of milliseconds; savepoint every 300 s by default; auto merge typically when delta reaches a size or row threshold; dictionary compression often 3 to 10× on business data.",
    tools: "SAP HANA (on-premise 2.0) and SAP HANA Cloud, SAP HANA cockpit and database explorer, SAP Business Application Studio (calculation views, HDI), SQLScript, ABAP CDS views in S/4HANA, SAP Datasphere, SAP Business Data Cloud, SAP Analytics Cloud, SAP BW/4HANA, the Power BI SAP HANA connector. Product names and editions change; check current SAP documentation and your licence.",
    failsHow: "Out-of-memory errors from huge intermediate results or cartesian joins; delta stores that grow because auto merge was switched off; queries that scan every fiscal year because the filter cannot be pushed down; analytical tables created as row tables; DirectQuery dashboards firing unaggregated queries; extraction jobs overloading the production ERP; users seeing other company codes without analytic privileges."
  },
  layers: { users: ["you", "pbi", "erp"], engine: ["sql", "calc", "optim"], store: ["main", "delta"], disk: ["log", "vol"] },
  seqOrder: ["erp", "you", "pbi", "sql", "calc", "optim", "main", "delta", "log", "vol"],
  zones: [
    { id: "usrz", x: 12, y: 18, w: 128, h: 470, label: "USERS + APPS", cls: "az" },
    { id: "engz", x: 148, y: 18, w: 236, h: 470, label: "HANA INDEX SERVER · SQL", cls: "region" },
    { id: "memz", x: 392, y: 18, w: 250, h: 470, label: "COLUMN STORE · IN MEMORY", cls: "region" },
    { id: "diskz", x: 650, y: 18, w: 218, h: 470, label: "PERSISTENCE · DISK", cls: "az" }
  ],
  nodes: [
    { id: "you", kind: "person", label: "You", short: "You", sub: "finance analytics", x: 76, y: 105 },
    { id: "pbi", kind: "chart", label: "Power BI", short: "Power BI", sub: "DirectQuery", x: 76, y: 270 },
    { id: "erp", kind: "laptop", label: "S/4HANA billing", short: "S/4 billing", sub: "posts invoices", x: 76, y: 430 },
    { id: "sql", kind: "gateway", label: "SQL processor", short: "SQL", sub: "index server · HN1", x: 266, y: 105 },
    { id: "calc", kind: "lens", label: "Calculation view", short: "Calc view", sub: "CV_AD_REVENUE", x: 266, y: 265 },
    { id: "optim", kind: "chip", label: "Optimiser + engine", short: "Optimiser", sub: "64 cores · parallel", x: 266, y: 425 },
    { id: "main", kind: "cylinder", label: "ACDOCA main", short: "ACDOCA main", sub: "2.3 bn rows · compressed", x: 517, y: 165 },
    { id: "delta", kind: "tray", label: "ACDOCA delta", short: "ACDOCA delta", sub: "recent writes", x: 517, y: 390 },
    { id: "log", kind: "doc", label: "Redo log volume", short: "Redo log", sub: "written on commit", x: 760, y: 150 },
    { id: "vol", kind: "fleet", label: "Data volume", short: "Data volume", sub: "savepoint every 300 s", x: 760, y: 390 }
  ],
  links: [
    { from: "erp", to: "sql" }, { from: "you", to: "pbi" }, { from: "pbi", to: "sql" }, { from: "sql", to: "calc" }, { from: "calc", to: "optim" },
    { from: "optim", to: "main" }, { from: "optim", to: "delta" }, { from: "sql", to: "delta" }, { from: "sql", to: "log" },
    { from: "delta", to: "main" }, { from: "main", to: "vol" }, { from: "optim", to: "sql" }
  ],
  infoAt: [14, 508],
  load: { min: 1, max: 600, start: 40, unit: "dashboard users clicking at once (DirectQuery)" },
  loadModel: function (u, f) {
    var use = {}, id = f && f.id, qps = u * 0.5, cpuMs = 62 * 24, cores = 64,
      cpu = qps * cpuMs / 1000 / cores, mem = 0.62 + u * 0.0004;
    use.optim = Math.min(1.4, cpu); use.sql = Math.min(1.3, qps / 400); use.main = Math.min(1.3, mem);
    use.calc = 0.1; use.delta = 0.15; use.log = 0.1; use.vol = 0.1; use.pbi = 0.1; use.you = 0.05; use.erp = 0.1;
    if (id === "delta") { use.delta = 1.2; use.optim = Math.min(1.4, cpu * 20 + 0.6); }
    if (id === "row") use.optim = Math.min(1.4, cpu * 40 + 0.8);
    if (id === "oom") use.main = 1.3;
    var over = Object.keys(use).some(function (q) { return use[q] != null && use[q] >= 1; });
    return { use: use, ok: !over,
      line1: u + " USERS · ≈ " + Math.round(qps * 10) / 10 + " QUERIES/S · EACH ≈ 62 MS × 24 THREADS · CPU ≈ " + Math.round(cpu * 100) + "% OF 64 CORES · MEMORY ≈ " + Math.round(mem * 100) + "% OF ALLOCATION",
      line2: id === "delta" ? "Every query also scans a 120 M-row unsorted delta: the same users now need about 20× the CPU" :
        id === "row" ? "A row table makes each query read whole rows: CPU per query explodes, whatever the user count" :
        id === "oom" ? "One runaway statement holds most of the memory: other users' queries and even postings start failing" :
        use.optim >= 1 ? "CPU saturated: queries queue and the close dashboard crawls. Use import mode or aggregates for broad audiences, workload classes to protect transactions" :
        u > 200 ? "E.G. heavy for a production ERP: consider serving this audience from a replicated copy (Datasphere or a lakehouse) rather than S/4HANA itself" :
        "E.G. comfortable: pruned, few-column scans keep each click cheap" };
  },
  steps: []
};
