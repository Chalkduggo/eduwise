/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.a1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Data architecture", "The plan for how data flows, where it lives and how it stays trustworthy.", "The structure of data stores, flows, models, standards and policies that turn source data into usable, governed information.", "'All dashboards read gold tables through one semantic layer; raw is immutable.'"),
    g("Source system", "Where data is born.", "An operational application or service that creates records as part of running the business.", "The orders database; the payments provider."),
    g("System of record", "The one copy that is the truth for a fact.", "The authoritative source for a data element; other copies are derived and reconcile to it.", "Orders DB for orders; payments provider for refunds."),
    g("OLTP", "Systems that run the business.", "Online transaction processing: many small, concurrent, indexed reads and writes on current state.", "Insert order 88213 in 3 ms."),
    g("OLAP", "Systems that help understand the business.", "Online analytical processing: few large scans and aggregations over history, usually on columnar storage.", "Net revenue by city for 2 years."),
    g("Ingestion", "Copying data in from sources.", "Extracting data from source systems by batch, CDC, API, file or stream and landing it in the platform.", "Hourly pull from the payments API."),
    g("CDC", "Reading a database's change log to copy changes.", "Change data capture: emitting inserts, updates and deletes from the transaction log as ordered events.", "Debezium reading PostgreSQL's WAL."),
    g("Incremental load", "Only fetch what is new since last time.", "Loading records after a stored high-water mark (cursor), often with a small overlap for late data.", "updated ≥ 18:55."),
    g("ETL / ELT", "Clean then load, or load then clean.", "Extract-transform-load transforms before loading; extract-load-transform lands raw first and transforms inside the platform.", "dbt models on raw tables = ELT."),
    g("Data lake", "Cheap storage for files of any kind.", "Object storage holding raw and processed data in open file formats, queried by separate engines.", "s3://…/raw/orders/dt=2026-11-18/."),
    g("Data warehouse", "A database built for analytics questions.", "A columnar SQL system optimised for scans and aggregations, often with storage separated from compute.", "Snowflake, BigQuery, Redshift, Fabric Warehouse."),
    g("Lakehouse", "Warehouse-style tables directly on lake files.", "Architecture using open table formats (Iceberg, Delta Lake) to add transactions, schemas and time travel to lake storage.", "Databricks or Fabric on Delta tables."),
    g("Parquet", "A compressed file format stored by column.", "Open columnar file format with per-column encoding and statistics, standard for analytics data.", "part-0007.parquet, 14 MB."),
    g("Partition", "A folder or slice of a table, usually by date.", "Physical division of data by a key so queries can skip irrelevant parts.", "dt=2026-11-18."),
    g("Raw / clean / gold", "As arrived; correct and consistent; ready for business use.", "Layered (medallion) design: bronze immutable landing, silver conformed records, gold consumer-shaped marts.", "raw.orders_cdc → clean.orders → gold.fct_orders."),
    g("Grain", "What one row means.", "The level of detail of a fact table, declared before choosing its columns.", "One row per order."),
    g("Idempotent", "Running it twice gives the same result as once.", "An operation whose repeated execution has no additional effect.", "Rerunning the 21:00 job does not double revenue."),
    g("At-least-once", "Every record arrives, sometimes twice.", "Delivery guarantee where duplicates are possible but loss is not; consumers must deduplicate.", "CDC replay after a restart."),
    g("Semantic layer", "One shared dictionary of business metrics.", "A layer that defines metrics, dimensions and joins as code and generates queries for tools.", "net_revenue = captured − refunded, delivered."),
    g("Data catalog", "A searchable list of all data, with owners.", "Metadata system for discovery, descriptions, ownership, classification and lineage.", "DataHub, OpenMetadata, Unity Catalog, Purview."),
    g("Lineage", "The family tree of a number.", "Graph of how data flows from sources through transformations to outputs, at table or column level.", "net_revenue ← payments.refunded."),
    g("Freshness SLA", "A promise about how up to date data is.", "Service level agreement on maximum age of data at the point of use.", "Yesterday's numbers ready by 09:00."),
    g("Data contract", "A written agreement on what a source sends.", "Agreed schema, semantics, quality rules and change process between a data producer and its consumers.", "'refunded' is an integer in paise, never renamed without 30 days' notice."),
    g("Schema drift", "A source's shape changes without warning.", "Unplanned change to field names, types or meaning in incoming data.", "'refunded' becomes 'amount_refunded'.")
  ];

  M.flashcards = [
    { q: "Data architecture in one line?", a: "The blueprint for how data flows from sources to decisions, where it lives, and how it stays trustworthy." },
    { q: "The six layers?", a: "Sources, ingestion, storage, transformation, serving, consumption, with governance across all." },
    { q: "System of record?", a: "The single authoritative copy of a fact; every other copy is derived and reconciles to it." },
    { q: "Why not report on production?", a: "Scans compete with customers, there is no history, and other sources are missing." },
    { q: "CDC in one line?", a: "Read the database's change log and emit every insert, update and delete as ordered events, with little load." },
    { q: "Why keep raw immutable?", a: "So any bug in logic can be fixed and history replayed; it is also the audit trail." },
    { q: "Clean (silver) does what?", a: "Deduplicates, types, normalises units and time zones, conforms keys. No business metrics yet." },
    { q: "Gold does what?", a: "Publishes consumer-ready tables at a declared grain with agreed business rules and an owner." },
    { q: "Semantic layer solves?", a: "Conflicting definitions: one governed definition per metric for every tool." },
    { q: "At-least-once means?", a: "No loss, possible duplicates: deduplicate on business keys and test uniqueness." },
    { q: "Batch vs streaming rule of thumb?", a: "Pick the freshness the decision needs; streaming only when minutes or seconds change the outcome." },
    { q: "Worst failure type?", a: "Silent: a plausible wrong number. Prevent with contracts, schema checks, reconciliation tests and lineage." }
  ];

  M.summary = [
    "Data architecture is the blueprint for moving data from source systems to decisions while keeping it correct, secure and explainable.",
    "Six layers: sources, ingestion, storage, transformation, serving and consumption. Governance (owners, tests, lineage, access) runs across all of them.",
    "Each fact has one system of record. Every other copy is derived and must reconcile to it.",
    "OLTP runs the business and OLAP helps people understand it. Copy data out of production instead of reporting on it.",
    "Ingestion: log-based CDC for databases, incremental pulls with a cursor for APIs. Expect duplicates (at-least-once delivery).",
    "Keep raw immutable. Clean makes records consistent, and gold publishes agreed rules at a declared grain.",
    "One definition per metric, served through gold or a semantic layer, with freshness shown to the viewer.",
    "Design backwards from consumers' questions and freshness needs, and build the smallest platform that meets them."
  ];

  M.cheatsheet = [
    "LAYERS   sources → ingestion → storage (raw) → transform (clean → gold) → serving → consumption",
    "ACROSS   governance: catalog · owners · tests · freshness SLA · lineage · access + privacy",
    "TRUTH    one system of record per fact · derived copies reconcile to it",
    "INGEST   DB → log-based CDC · SaaS → incremental API pull + overlap · expect at-least-once",
    "RAW      immutable · partitioned by date · Parquet or original JSON · your replay button",
    "CLEAN    dedupe on business key · types · units · time zone · conform keys",
    "GOLD     declared grain · agreed rules · owner · small aggregates for dashboards",
    "SERVE    one definition per metric (semantic layer) · show freshness + definition",
    "FRESH    set per use case · daily < hourly < minutes < seconds in cost and complexity",
    "FAILS    reports on prod · dueling definitions · silent schema drift · no raw copy · no owner",
    "ASK 1ST  which decisions? how fresh? how much data? who consumes? what compliance?"
  ];

  M.checklist = [
    { kind: "Explain", text: "data architecture vs data engineering vs data modelling" },
    { kind: "Explain", text: "the six layers and governance, placing a real tool in each" },
    { kind: "Explain", text: "system of record vs derived copy, and OLTP vs OLAP" },
    { kind: "Do", text: "build raw → clean → gold with tests on your laptop (Lab 1)" },
    { kind: "Debug", text: "a duplicated or silently wrong number, using raw, tests and lineage" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Source changed silently' replay, why did every test pass while Kolkata revenue was 7% too high, and which two changes to the architecture would have made the failure loud?";

  M.whatChanged = "What changed: one ₹642 order became a row in the orders DB, a charge at the payments provider, a change event, two raw files, one clean row joined to its payment, one row in gold.fct_orders, a share of Kolkata's ₹3,72,410, and a line in the lineage graph. Only the first two are systems of record; everything else is derived and rebuildable.";

  M.progressNote = "PROGRESS NOTE · Data Architecture course\nDone: Module 1 Foundations (six layers + governance; system of record; OLTP vs OLAP; raw/clean/gold; semantic layer; lineage)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nMini-project 1 (my report's architecture): [sent / not sent]\nWeak spots: [fill in from quiz misses, or leave for me to fill]\nNext: Module 2 Ingestion patterns (full vs incremental, CDC, APIs, files, streams, ETL vs ELT, idempotent loads)";

  M.next = { id: "a2", label: "Module 2", title: "Ingestion patterns",
    text: "We zoom into the INGEST box. You will compare full and incremental loads, watch CDC turn inserts, updates and deletes into events, pull a paginated API with a cursor and overlap window, see what happens when a load runs twice, and learn when ETL still beats ELT.",
    how: "Take the 5-question quiz, send me your score and your teach-back, then say \"next module\"." };
})();
