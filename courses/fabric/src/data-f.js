/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.f1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Microsoft Fabric", "Microsoft's all-in-one analytics platform, delivered as a service.", "A SaaS platform combining Data Factory, data engineering, data warehousing, data science, real-time intelligence and Power BI on OneLake and shared capacity.", "Bazaarline's whole nightly sales flow runs in one Fabric workspace."),
    g("Tenant", "Your organisation's account.", "The Microsoft Entra ID tenant; it has exactly one OneLake.", "bazaarline.example"),
    g("Capacity", "The compute you pay for, shared by its workspaces.", "A pool of capacity units (an F SKU) that every operation in assigned workspaces consumes.", "F64 = 64 CUs."),
    g("Capacity unit (CU)", "One unit of Fabric compute.", "The billing and sizing unit; usage is measured in CU seconds. For Spark, 1 CU = 2 Spark VCores.", "16 VCores for 210 s ≈ 1,680 CU s."),
    g("F SKU", "A capacity size.", "Fabric capacity SKUs F2 to F2048, bought pay-as-you-go or reserved in Azure.", "F2, F64, F256."),
    g("Smoothing", "Spreading a job's compute cost over time.", "Interactive usage is averaged over at least 5 minutes, background usage over 24 hours, before comparing with capacity.", "A 5-hour backfill still 'costs' the next morning."),
    g("Throttling", "Fabric slowing or refusing work when you overspend.", "Staged protection when smoothed future usage exceeds limits: interactive delay, interactive rejection, then background rejection.", "Report visuals fail with a capacity error."),
    g("Workspace", "A folder of Fabric items with its own permissions.", "A collaboration container assigned to one capacity, with roles Admin, Member, Contributor and Viewer; a container in OneLake.", "Sales-Prod."),
    g("Item", "One thing you create in a workspace.", "A Fabric artefact such as a lakehouse, warehouse, notebook, data pipeline, semantic model or report.", "lh_sales, nb_silver_gold."),
    g("Experience / workload", "A family of Fabric tools for one kind of job.", "Data Factory, Data Engineering, Data Warehouse, Data Science, Real-Time Intelligence, Power BI and others.", "Data Factory holds pipelines and Dataflow Gen2."),
    g("OneLake", "One data lake for the whole organisation.", "Fabric's tenant-wide logical data lake on ADLS Gen2, addressed with abfss://<workspace>@onelake.dfs.fabric.microsoft.com/…", "lh_sales.Lakehouse/Tables/fact_sales."),
    g("Delta Lake / Delta table", "Parquet files plus a log of every change.", "An open table format adding a transaction log (_delta_log) to Parquet for ACID commits, schema enforcement and time travel.", "fact_sales version 213."),
    g("Parquet", "A compressed, column-by-column file format.", "An open columnar file format; the data files under every Delta table.", "part-0000.parquet, 3.1 MB."),
    g("V-Order", "A Microsoft tweak to Parquet that speeds up reads.", "A write-time sorting and encoding optimisation, still valid Parquet, that helps Power BI and SQL engines.", "Enabled for gold tables."),
    g("Lakehouse", "Files and Delta tables, Spark-first.", "A Fabric item with a Files area (unmanaged files) and a Tables area (managed Delta tables), plus a SQL analytics endpoint.", "lh_sales."),
    g("Warehouse", "A SQL database for analytics with full T-SQL writes.", "A Fabric item offering T-SQL DML, multi-table transactions and stored procedures, storing Delta Parquet in OneLake.", "wh_finance (Module 5)."),
    g("SQL analytics endpoint", "A read-only SQL door into a lakehouse.", "An automatically created T-SQL surface over a lakehouse's Delta tables, with its own metadata sync.", "SELECT … FROM dbo.fact_sales."),
    g("Data pipeline", "A scheduled chain of steps.", "A Data Factory item orchestrating activities such as Copy, Notebook, Script and semantic model refresh.", "pl_nightly_sales at 02:00."),
    g("Copy activity", "The step that copies data from a source.", "A pipeline activity that reads from a connector and writes to a destination such as lakehouse Files or Tables.", "48,210 rows from Azure SQL."),
    g("Notebook", "Code cells that run on Spark.", "A Fabric item for PySpark, Spark SQL, Scala or R, attached to a default lakehouse.", "nb_silver_gold."),
    g("Starter pool", "Ready-to-go Spark that starts in seconds.", "Pre-warmed Fabric Spark clusters for fast session start; custom pools take longer.", "Session in about 9 s."),
    g("Medallion (bronze, silver, gold)", "Raw, clean, business-ready layers.", "A layering convention for lakehouse data; not enforced by Fabric.", "Files/bronze → silver_sales → fact_sales."),
    g("MERGE", "Update if it exists, insert if not.", "An upsert keyed on a business key; makes loads idempotent.", "MERGE silver_sales ON bill_id."),
    g("Semantic model", "Power BI's model of tables, relationships and measures.", "Formerly 'dataset'; holds DAX measures, relationships, security and storage mode.", "Store Sales."),
    g("Direct Lake", "Power BI reading Delta files straight from OneLake.", "A storage mode that loads Delta columns into the VertiPaq engine on demand, with refresh as metadata framing.", "Store Sales refresh in 6 s."),
    g("Framing", "Pointing a Direct Lake model at the latest table versions.", "The Direct Lake refresh operation: a metadata update that pins each table to a Delta version.", "fact_sales → v213."),
    g("DirectQuery fallback", "Direct Lake quietly switching to slower SQL queries.", "When Direct Lake on SQL cannot serve a query (views, endpoint RLS, guardrails), queries go to the SQL endpoint as DirectQuery.", "Pages take 9 s."),
    g("Capacity Metrics app", "The dashboard of what used your capacity.", "Microsoft's app showing CU usage, smoothing, overage and throttling per item and operation.", "Finds the finance backfill."),
    g("Lineage view", "A map of what feeds what.", "Workspace view showing data sources, items and their dependencies.", "Sales DB → pipeline → lakehouse → model → report."),
    g("Endorsement", "A trust badge on an item.", "Promoted or Certified status set by owners or authorised reviewers.", "Store Sales · Certified."),
    g("Sensitivity label", "A tag saying how confidential data is.", "A Microsoft Purview Information Protection label applied to items and carried into exports.", "Confidential.")
  ];

  M.flashcards = [
    { q: "Fabric in one line?", a: "Microsoft's SaaS analytics platform: ingestion, Spark, warehouse, real time and Power BI on one lake (OneLake) and one compute pool (capacity)." },
    { q: "Tenant, capacity, workspace, item?", a: "Organisation → compute you buy (F SKU) → folder of items with roles, assigned to a capacity → lakehouse, notebook, report …" },
    { q: "How many OneLakes per tenant?", a: "One, built on ADLS Gen2." },
    { q: "Default table format in OneLake?", a: "Delta Parquet." },
    { q: "Lakehouse vs warehouse?", a: "Lakehouse: Files + Delta tables, Spark-first, read-only SQL endpoint. Warehouse: T-SQL-first with full DML and transactions." },
    { q: "What is the SQL analytics endpoint?", a: "An auto-created, read-only T-SQL surface over a lakehouse's Delta tables, with a metadata sync that can lag." },
    { q: "Direct Lake refresh does what?", a: "Framing: re-points the model to the latest Delta versions. Metadata only; columns load on demand." },
    { q: "When does Direct Lake fall back to DirectQuery?", a: "Direct Lake on SQL: views, endpoint-defined security, or exceeding SKU guardrails. Set 'Direct Lake only' to make it fail loudly." },
    { q: "F64 daily CU budget?", a: "64 × 86,400 ≈ 5.5 million CU seconds." },
    { q: "Smoothing windows?", a: "Interactive: at least 5 minutes. Background: 24 hours." },
    { q: "Throttling stages?", a: "Interactive delay, then interactive rejection, then background rejection, as overage grows (roughly 10 min, 1 h, 24 h)." },
    { q: "Spark to CU conversion?", a: "1 CU = 2 Spark VCores." }
  ];

  M.summary = [
    "Fabric is one SaaS platform for the analytics chain: Data Factory, Spark, warehouse, real time and Power BI.",
    "Tenant → capacity → workspace → item. You pay for capacity; workspaces hold items and permissions.",
    "OneLake is one lake per tenant. Tables are Delta Parquet, so Spark, T-SQL and Power BI share one copy.",
    "A lakehouse is Spark-first with Files and Tables; its SQL analytics endpoint is read-only T-SQL. A warehouse gives full T-SQL writes.",
    "Direct Lake serves Power BI from Delta files with near-Import speed; refresh is framing. Watch for DirectQuery fallback.",
    "Every operation consumes CU seconds from the shared capacity. Background work is smoothed over 24 hours; overspending leads to throttling.",
    "Idempotent loads: fixed date windows, raw kept unchanged, MERGE on keys, replaceWhere per date, checks before the model refresh."
  ];

  M.cheatsheet = [
    "HIERARCHY  tenant (1 OneLake) → capacity (F2…F2048) → workspace (roles) → items",
    "PATH       abfss://<workspace>@onelake.dfs.fabric.microsoft.com/<item>.Lakehouse/Tables/<table>",
    "FORMAT     Delta Parquet everywhere · V-Order for Power BI reads",
    "LAKEHOUSE  Files (any) + Tables (Delta) · Spark writes · SQL endpoint = read-only T-SQL",
    "WAREHOUSE  T-SQL INSERT/UPDATE/MERGE · transactions · same OneLake storage",
    "POWER BI   Import = copy · DirectQuery = every query to source · Direct Lake = read Delta, refresh = framing",
    "CAPACITY   F64 = 64 CU ≈ 5.5 M CU s/day · Spark 1 CU = 2 VCores · smooth: interactive ≥5 min, background 24 h",
    "THROTTLE   overage ~10 min → delay interactive · ~1 h → reject interactive · ~24 h → reject background",
    "RERUNS     fixed window · MERGE on key · replaceWhere per date · check before refresh",
    "WATCH      Capacity Metrics app · Performance analyzer (fallback) · endpoint sync · lineage view"
  ];

  M.checklist = [
    { kind: "Explain", text: "what Fabric is, and tenant → capacity → workspace → item" },
    { kind: "Explain", text: "OneLake and Delta, and why one copy serves Spark, SQL and Power BI" },
    { kind: "Explain", text: "lakehouse vs warehouse vs SQL endpoint, and Import vs DirectQuery vs Direct Lake" },
    { kind: "Do", text: "build a lakehouse, load a table, query it in SQL and report on it with Direct Lake (Lab 1)" },
    { kind: "Debug", text: "throttling, Direct Lake fallback and an endpoint sync lag from symptoms alone" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Heavy backfill throttles the capacity' replay, why did a finance notebook that finished before midnight break sales reports at 09:00 the next day, and what two changes would stop it happening again?";
  M.whatChanged = "What changed: one ₹1,284 bill became a row in the sales database, a row in a bronze Parquet file, a row in silver_sales (Delta v213), a row in fact_sales, part of ₹4,86,320 for Park Street, and a node in the lineage graph. The SQL endpoint and the Direct Lake model added no copies, and every step drew CU seconds from the same F64.";
  M.progressNote = "PROGRESS NOTE · Microsoft Fabric course\nDone: Module 1 Foundations (tenant/capacity/workspace/item; OneLake + Delta; lakehouse vs warehouse; SQL endpoint; Direct Lake; CUs, smoothing, throttling)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nMini-project 1 (my report mapped onto Fabric): [sent / not sent]\nWeak spots: [fill in from quiz misses, or leave for me to fill]\nNext: Module 2 OneLake in depth (shortcuts, mirroring, paths, OneLake file explorer)";
  M.next = { id: "f2", label: "Module 2", title: "OneLake in depth: shortcuts and mirroring",
    text: "We zoom into the OneLake box. You will see a shortcut read Parquet in ADLS or S3 in place, mirror an Azure SQL database into Fabric without a pipeline, compare a copy with a shortcut on cost and freshness, browse OneLake from Windows Explorer, and decide when a copy is still the right answer.",
    how: "Take the 5-question quiz, send me your score and your teach-back, then say \"next module\"." };
})();
