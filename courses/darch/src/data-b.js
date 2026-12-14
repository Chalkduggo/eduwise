/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.a1 = {
  id: "a1",
  label: "Module 1",
  duration: "about 35 minutes plus a 20-minute lab",
  title: "Foundations",
  subtitle: "One food order, from the app to the morning dashboard",
  scenario: "At 19:42 a customer in Kolkata orders dinner for ₹642 on a food-delivery app. That one order is written to the orders database and charged through an outside payments provider. Overnight it is copied into the data platform, cleaned, joined to its payment and turned into one row of a gold table. At 09:00 the Head of Operations opens 'Net revenue by city, yesterday' and asks where the Kolkata number comes from. At every hop the decode shows which layer of the architecture you are in, why it exists, and the real command, event or query.",
  fits: "Module 1 of 10. It is the map for the whole course: every later module zooms into one box of this scene. Ingestion (Module 2), storage (3), layers (4), modelling (5), streaming (6), serving (7), governance (8), organisation and cost (9), and the interview round (10).",
  whyDefault: "Following one record end to end shows why a data platform has layers, which copy is the truth, and where numbers usually go wrong.",
  goal: [
    "Explain data architecture in one sentence, and how it differs from data engineering and data modelling",
    "Name the six layers (sources, ingestion, storage, transformation, serving, consumption) plus governance, and say what each one is for",
    "Tell a system of record from a derived copy, and OLTP from OLAP, and say why analytics does not run on the production database",
    "Trace one record from source to dashboard and point to where freshness, duplicates and conflicting definitions can creep in"
  ],
  essential: [
    ["Essential", "Data architecture = the blueprint for how data is collected, stored, changed, served and governed"],
    ["Essential", "The six layers and the governance band that runs across all of them"],
    ["Essential", "System of record vs derived data: only one copy is the truth for each fact"],
    ["Essential", "OLTP (run the business) vs OLAP (understand the business)"],
    ["Essential", "Raw, clean, gold: keep the raw copy, fix things in the middle, publish one agreed version"],
    ["Good to know", "Batch vs streaming, and that freshness is a requirement you choose and pay for"],
    ["Good to know", "Semantic layer: one definition of each metric, shared by every dashboard"],
    ["Optional now", "Vendor feature lists and pricing (they change; check vendor pages when you choose)"]
  ],
  preCheck: [
    { q: "The CEO's dashboard says Kolkata made ₹4.1 lakh yesterday; the finance report says ₹3.7 lakh. Both are 'correct' SQL. What is the most likely cause?",
      options: ["One database has a bug", "The two reports define revenue differently (for example one subtracts refunds and one does not)", "The network lost some rows"], answer: 1,
      explain: "Most 'wrong numbers' are two honest definitions of the same word. A data architecture fixes this by publishing one agreed definition in one place (a gold table or a semantic layer), not by hoping every analyst writes the same SQL." },
    { q: "Analysts want yesterday's orders. Which source is the safest to read them from?",
      options: ["Run SELECT * on the live production orders database every few minutes", "A copy fed from the database's change log or a read replica, landed in the data platform", "Ask the app team to email a CSV every morning"], answer: 1,
      explain: "Heavy reads on the live database slow down customers, and emailed files break silently. Change data capture (reading the database's own log of changes) or a replica gives a complete copy without hurting production. Module 2 goes deep." },
    { q: "Why keep the raw data exactly as it arrived, even after it has been cleaned?",
      options: ["It is not needed; delete it to save money", "So you can rebuild the clean tables if a transformation had a bug, or answer a new question later", "Because raw data is faster to query"], answer: 1,
      explain: "Storage is cheap and mistakes are certain. With the raw copy you can fix the logic and replay history. Without it, a bug in cleaning is permanent." }
  ],
  analogy: {
    text: "Think of a city's water system. Sources are rivers and wells (the apps and outside services where data is born). Ingestion is the pipes and pumps that bring water in. The raw zone is the reservoir: everything is kept, untreated. Transformation is the treatment plant: it filters, tests and blends water to a standard. The warehouse is the clean-water tank, and the semantic layer is the meter and the label on the tap that says what you are getting. Dashboards are the taps in people's homes. Governance is the water board: it tests quality, knows which pipe feeds which neighbourhood (lineage), and decides who may open which valve. Data architecture is the city plan for all of it, drawn before anyone digs.",
    breaksWhen: "Water is used up; data is copied, so the same order exists in five places at once and they can disagree. Water flows one way; data also flows back (reverse ETL sends scores to apps, Module 7). And a bad batch of water is thrown away, but bad data can be fixed by replaying from the raw copy, which is why the reservoir is never emptied."
  },
  overview: {
    simple: "Data architecture is the plan for how a company's data gets from where it is born to where it is used, and how it stays correct and safe on the way. Data is born in source systems: the app's orders database, a payments provider, a marketing tool. Those systems run the business, so you do not run heavy reports on them. Instead, data is copied (ingested) into a data platform, kept raw, cleaned and combined (transformed), and published as a few trusted tables. Dashboards, analysts and machine-learning models then read from those trusted tables through one shared set of metric definitions. Around everything sits governance: who owns each table, who may see it, whether it passed its tests, and where every number came from.",
    detailed: "The usual reference shape has six layers plus a cross-cutting band. (1) Sources: operational systems (OLTP, online transaction processing: many small, fast reads and writes), SaaS (software-as-a-service) tools reached through APIs, files and event streams. (2) Ingestion: batch extracts, CDC (change data capture: reading inserts, updates and deletes from the database's own write-ahead log), API pulls with an incremental cursor, and streaming. (3) Storage: a data lake on object storage (cheap files such as Parquet, a column-oriented file format), a warehouse (a columnar SQL database for analytics), or a lakehouse (warehouse-style tables built directly on lake files using an open table format such as Apache Iceberg or Delta Lake). (4) Transformation: SQL or code jobs, often ELT (load first, transform inside the platform), that move data through layers commonly called bronze or raw, silver or clean, gold or marts. (5) Serving: gold tables, a semantic layer (metric and dimension definitions turned into SQL on demand), extracts, data APIs and reverse ETL. (6) Consumption: BI dashboards, ad hoc SQL, notebooks, ML features, and apps. Governance spans all six: a catalog (searchable inventory with owners and descriptions), lineage (which inputs feed each output), data quality tests and freshness SLAs (service level agreements), access control and privacy rules.",
    interview: "Open with the requirements that shape the architecture, not with tools: which questions must be answered, how fresh (daily, hourly, seconds), how much data and growth, who consumes it (BI, ML, apps), and compliance limits. Then sketch the layers and justify each choice: CDC off the primary for completeness without load, raw kept immutable for replay, ELT in a columnar warehouse or lakehouse, a clean layer that deduplicates and conforms keys, gold marts at an explicit grain, and one semantic definition per KPI. Name the trade-offs out loud: freshness costs money and complexity; a lakehouse saves copies but asks more of the team; centralised platforms are consistent but can bottleneck, which is the argument for data mesh. Close with how you would know it works: tests, freshness monitors, lineage, ownership and a cost budget."
  },
  tradeoffs: [
    "Fresher data (minutes instead of a day) means more moving parts, more compute and more on-call; set freshness per use case, not for everything",
    "Keeping raw data costs storage but buys you replay, audits and new questions later; deleting it saves little and risks a lot",
    "Every extra copy (lake, warehouse, extract, cache) is another place that can drift; prefer fewer copies with clear ownership",
    "ELT in a powerful warehouse is simple to start but can get expensive per query; heavy, repeated logic belongs in scheduled models, not dashboards",
    "A semantic layer gives one definition per metric but adds a tool and a review step; worth it once more than a couple of teams build dashboards"
  ],
  facts: {
    problem: "Data is born in many systems that were built to run the business, not to answer questions. Without a plan, every team copies it differently, reports disagree, production slows down, and nobody can say which number is right.",
    useWhen: "More than one source system feeds reports; more than one team builds dashboards; numbers go to leadership, finance, regulators or ML models; or questions span history that the apps do not keep.",
    avoidWhen: "A single small app with one analyst: a read replica and a BI tool may be enough. Avoid building streaming, a lake and a warehouse at once before one daily batch pipeline is trusted.",
    numbers: "E.G. CDC lag 1 to 10 s; hourly batch freshness up to about 70 min; daily batch up to about 26 h; warehouse query on a gold mart 0.5 to 5 s; raw storage on object storage roughly tens of US dollars per TB per month (check your cloud's current price).",
    tools: "Sources: PostgreSQL, MySQL, SaaS APIs. Ingestion: Debezium, Fivetran, Airbyte, Kafka. Storage: S3, ADLS, GCS with Iceberg or Delta; Snowflake, BigQuery, Redshift, Databricks, Microsoft Fabric. Transform: dbt, Spark, Airflow or Dagster. Serve: semantic layers in dbt, Looker, Power BI, Cube. Govern: Unity Catalog, DataHub, OpenMetadata, Purview.",
    failsHow: "Reports read straight from production; two dashboards define the same metric differently; a source changes a column and the pipeline publishes wrong numbers silently; no raw copy, so a bug cannot be replayed; no owner, so nobody fixes it."
  },
  layers: { src: ["customer", "app", "oltp", "pay"], ingest: ["oltp", "pay", "ingest", "lake"], model: ["lake", "transform", "wh"], serve: ["wh", "semantic", "dash", "person"], gov: ["catalog", "transform", "person"] },
  seqOrder: ["customer", "app", "oltp", "pay", "ingest", "lake", "transform", "wh", "catalog", "semantic", "dash", "person"],
  zones: [
    { id: "src", x: 12, y: 18, w: 196, h: 446, label: "SOURCES · RUN THE BUSINESS", cls: "az" },
    { id: "ing", x: 216, y: 18, w: 212, h: 446, label: "INGEST + LAND", cls: "region" },
    { id: "mod", x: 436, y: 18, w: 212, h: 400, label: "TRANSFORM + STORE", cls: "region" },
    { id: "srv", x: 656, y: 18, w: 212, h: 514, label: "SERVE + CONSUME", cls: "az" },
    { id: "gov", x: 436, y: 426, w: 212, h: 106, label: "GOVERNANCE · ACROSS ALL LAYERS", cls: "region" }
  ],
  nodes: [
    { id: "customer", kind: "phone", label: "Customer app", short: "Customer", sub: "Kolkata · 4G", x: 60, y: 88 },
    { id: "app", kind: "fleet", label: "Orders service", short: "App", sub: "API · 6 instances", x: 152, y: 172 },
    { id: "oltp", kind: "cylinder", label: "Orders DB", short: "Orders DB", sub: "PostgreSQL · primary", x: 58, y: 292 },
    { id: "pay", kind: "cloud", label: "Payments provider", short: "Payments", sub: "SaaS · REST API", x: 158, y: 382 },
    { id: "ingest", kind: "tray", label: "Ingestion", short: "Ingest", sub: "CDC + API pulls", x: 300, y: 150 },
    { id: "lake", kind: "lake", label: "Raw zone (lake)", short: "Raw", sub: "object storage · Parquet", x: 352, y: 320 },
    { id: "transform", kind: "gateway", label: "Transform jobs", short: "Transform", sub: "SQL models · hourly", x: 520, y: 150 },
    { id: "wh", kind: "cylinder", label: "Warehouse", short: "Warehouse", sub: "clean + gold tables", x: 572, y: 320 },
    { id: "catalog", kind: "lens", label: "Catalog + lineage", short: "Catalog", sub: "owners · tests · lineage", x: 500, y: 468 },
    { id: "semantic", kind: "chip", label: "Semantic layer", short: "Semantic", sub: "metric: net_revenue", x: 730, y: 130 },
    { id: "dash", kind: "chart", label: "Ops dashboard", short: "Dashboard", sub: "BI · 40 viewers", x: 800, y: 290 },
    { id: "person", kind: "person", label: "Head of Ops", short: "Head of Ops", sub: "09:00 review", x: 730, y: 440 }
  ],
  links: [
    { from: "customer", to: "app" }, { from: "app", to: "oltp" }, { from: "app", to: "pay" },
    { from: "oltp", to: "ingest" }, { from: "pay", to: "ingest" }, { from: "ingest", to: "lake" },
    { from: "lake", to: "transform" }, { from: "transform", to: "wh" }, { from: "transform", to: "catalog" },
    { from: "wh", to: "semantic" }, { from: "semantic", to: "dash" }, { from: "person", to: "dash" }, { from: "catalog", to: "person" }
  ],
  infoAt: [14, 482],
  load: { min: 5, max: 5000, start: 30, unit: "orders/s" },
  loadModel: function (r, f) {
    var use = {}, prod = f.id === "prodreports";
    use.app = r / 4000;
    use.oltp = r / (prod ? 450 : 2500);
    if (!prod) { use.ingest = r / 20000; use.lake = r / 100000; use.transform = r / 1800; use.wh = r / 6000; }
    var over = Object.keys(use).some(function (k) { return use[k] >= 1; });
    return { use: use, ok: !over,
      line1: r.toLocaleString("en-IN") + " ORDERS/S · " + (prod ? "REPORTS ON PROD" : "LAYERED"),
      line2: prod ? (over ? "E.G. report scans cut the orders DB from 2,500 to 450 orders/s" : "Works, but every refresh competes with customers") :
        use.transform >= 1 ? "E.G. hourly job now takes over an hour: freshness slips" :
        over ? "The orders DB itself is the limit (an app problem)" : "CDC reads the log: analytics adds almost no load to prod" };
  },
  steps: []
};
