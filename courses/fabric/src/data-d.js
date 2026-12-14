/* ===== Module 1 steps 11-19 (part D) ===== */
(function () {
  var S = window.COURSE.modules.f1.steps, MIN = 60000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 11, from: "onelake", to: "sqlep", type: "hit", ms: 20000, info: "SQL endpoint metadata sync · sees fact_sales version 213 · E.G. 20 s",
    caption: "The lakehouse's SQL analytics endpoint notices the new Delta versions and updates its table metadata, so T-SQL now sees 18 November.",
    why: "The endpoint does not copy data; it reads the same Delta files. But it keeps its own catalogue of tables, and that catalogue catches up a little after Spark commits.",
    deep: "Every lakehouse gets a SQL analytics endpoint automatically: a read-only T-SQL surface (SELECT, views, functions, security, but no INSERT or UPDATE on the tables) over its Delta tables. A background metadata sync keeps it in step with the lake. It is usually quick, but under load or with many tables it can lag, so a query fired the instant the notebook finishes can read the previous version. Many teams add a sync step (Microsoft documents a refresh API for the endpoint metadata; check the current method) or a short wait before downstream reads. The third failure replay shows the lag.",
    say: "The SQL analytics endpoint is a read-only T-SQL view over the same Delta files; I account for its metadata sync before anything reads it straight after a load.",
    tip: "SQL endpoint: same files, its own metadata.",
    decode: {
      parts: [{ name: "Endpoint", share: 55, fields: [
        f("Item", "lh_sales (SQL analytics endpoint)", "Created with the lakehouse. Same name."),
        f("Can do", "SELECT, views, T-SQL functions, GRANT, RLS", "Read and secure."),
        f("Cannot do", "INSERT, UPDATE, DELETE on lakehouse tables", "Writes go through Spark, pipelines or Dataflow. Need T-SQL writes? Use a warehouse.")
      ] }, { name: "Sync", share: 45, fields: [
        f("Now sees", "fact_sales v213, silver_sales v213, dim_store v41", "", true),
        f("Lag", "E.G. about 20 s", "Usually seconds; can be longer. Not a copy, a catalogue update.", true)
      ] }],
      raw: "Lakehouse lh_sales\n├── Tables (Delta in OneLake)        ← written by Spark\n└── SQL analytics endpoint           ← reads the same files\n    dbo.fact_sales   (v213, synced 02:04:51)\n    dbo.dim_store    (v41)\n    dbo.silver_sales (v213)"
    }
  });

  S.push({
    n: 12, from: "pipeline", to: "semantic", type: "hit", ms: 6000, info: "Refresh Direct Lake model 'Store Sales' · framing to v213 · E.G. 6 s",
    caption: "The last pipeline activity refreshes the Direct Lake semantic model. It takes about six seconds because it only records which version of each Delta table to read.",
    why: "No data is copied into Power BI. The model now points at version 213, so reports show 18 November as soon as anyone queries.",
    deep: "Power BI semantic models have storage modes. Import copies data into the model's memory on each refresh (fast queries, slow and heavy refresh, a second copy). DirectQuery sends every visual's query to the source (fresh, but slower and load on the source). Direct Lake reads Delta Parquet columns from OneLake into the same in-memory engine on demand, so you get near-Import speed without the copy. Its refresh is called framing: a metadata operation that pins the model to the latest table versions. Automatic framing can also be switched on so the model follows the lake by itself; pipelines usually refresh explicitly so reports never see half a night's load.",
    say: "Direct Lake gives import-like query speed with no import copy; refresh is just framing to the new Delta version, which I trigger at the end of the load so reports switch atomically.",
    tip: "Direct Lake: refresh = re-point, not copy.",
    predict: { question: "What will the 'refresh' of a Direct Lake semantic model do with the 48,190 new rows?",
      options: ["Copy them into the model's memory, like an Import refresh", "Nothing with the rows themselves: it frames the model to the new Delta version, and columns are loaded into memory later when queries need them", "Send them to the SQL endpoint, which serves every visual"], answer: 1,
      explain: "Framing is metadata only, which is why it takes seconds even for billions of rows. The first query after framing loads the needed columns from OneLake into memory (transcoding), which is why the very first visual can be a little slower than the rest." },
    decode: {
      parts: [{ name: "Activity", share: 35, fields: [
        f("Type", "Semantic model refresh", "Last step of the pipeline.", true),
        f("Model", "Store Sales", "Built on lh_sales tables.", true)
      ] }, { name: "Direct Lake", share: 45, fields: [
        f("Storage mode", "Direct Lake", "Reads Delta from OneLake into memory on demand."),
        f("Refresh does", "Framing: fact_sales → v213, dim_store → v41", "Metadata only. Rows stay in OneLake."),
        f("Memory now", "evicted · columns reload on first query", "After framing, cached columns are reloaded as needed.", true)
      ] }, { name: "Cost", share: 20, fields: [
        f("Duration", "E.G. about 6 s", "Import of the same data might take minutes.", true)
      ] }],
      raw: "Pipeline activity: Semantic model refresh\n{ \"type\": \"PBISemanticModelRefresh\", \"typeProperties\": { \"datasetId\": \"Store Sales\", \"waitOnCompletion\": true } }\n\nRefresh history: 02:05:03  Direct Lake framing  Succeeded  6 s\nTables framed: fact_sales (v213), dim_store (v41), dim_date (v3)"
    }
  });

  S.push({
    n: 13, from: "analyst", to: "sqlep", type: "req", at: 845 * MIN, ms: 60, info: "08:10 T-SQL check: Park Street total for 18 Nov",
    caption: "At 08:10 a BI analyst opens the SQL query editor on the lakehouse's endpoint and checks yesterday's Park Street total before the regional review.",
    why: "The same table serves Spark, T-SQL and Power BI, so a SQL-only analyst can check exactly the rows the report will use, with no access to Spark needed.",
    deep: "You can query the endpoint from the Fabric web editor, or from SSMS, Azure Data Studio's successors, VS Code or any SQL Server client using its connection string. Cross-database queries let you join lakehouse and warehouse tables in the same workspace with three-part names. Permissions are checked by the endpoint: the analyst needs at least Read on the item, or a workspace role.",
    say: "SQL users query lakehouse tables through the endpoint with ordinary T-SQL, under the same permissions and on the same copy the report reads.",
    tip: "T-SQL over Delta, same copy.",
    decode: {
      parts: [{ name: "Query", share: 70, fields: [
        f("Client", "Fabric SQL query editor", "Could be SSMS with the endpoint's connection string.", true),
        f("Reads", "dbo.fact_sales join dbo.dim_store", "The gold tables.", true),
        f("Permission", "Viewer role on Sales-Prod", "Enough to read via SQL. Fine-grained rules come in Module 8.", true)
      ] }, { name: "Cost", share: 30, fields: [
        f("Kind", "Interactive", "Smoothed over a few minutes, not 24 hours.")
      ] }],
      raw: "SELECT s.store_name, COUNT(*) AS bills, SUM(f.total_inr) AS sales_inr\nFROM dbo.fact_sales AS f\nJOIN dbo.dim_store  AS s ON s.store_id = f.store_id\nWHERE f.bill_date = '2026-11-18' AND s.store_id = 118\nGROUP BY s.store_name;"
    }
  });

  S.push({
    n: 14, from: "sqlep", to: "analyst", type: "resp", ms: 700, info: "Park Street · 412 bills · ₹4,86,320 · matches the till system",
    caption: "The endpoint returns 412 bills and ₹4,86,320 for Park Street. The analyst compares it with the till system's end-of-day report: they match.",
    why: "A quick reconciliation against the source before a meeting is cheap insurance. Fabric moves the data, but trust comes from checks.",
    deep: "Here the check is manual; Module 4 automates it as a test in the notebook (row counts and totals per store against the source), failing the pipeline before Power BI is refreshed.",
    say: "I reconcile key totals to the source system automatically and fail the load before the BI refresh if they differ.",
    tip: "Reconciled with the till report.",
    decode: {
      parts: [{ name: "Result", share: 70, fields: [
        f("Bills", "412", "Includes B-77019.", true),
        f("Sales", "₹4,86,320", "Average bill ≈ ₹1,180.", true),
        f("Till report", "₹4,86,320", "Same number: the copy is complete.", true)
      ] }, { name: "Cost", share: 30, fields: [
        f("Duration", "about 0.7 s", "", true)
      ] }],
      raw: "store_name            bills   sales_inr\nPark Street, Kolkata  412     486320.00\n\n(1 row affected) · 0.7 s"
    }
  });

  S.push({
    n: 15, from: "manager", to: "report", type: "req", at: 895 * MIN, ms: 300, info: "09:00 · opens 'Daily store sales' in Power BI",
    caption: "At 09:00 the East regional manager opens the 'Daily store sales' report in the Power BI app, on the same capacity.",
    why: "Report viewing is interactive capacity use. On an F64 or larger, viewers can generally read content without their own paid Power BI licence; smaller F SKUs need viewer licences (check current licensing).",
    deep: "Reports, semantic models and lakehouses are all items in Fabric workspaces. The manager reaches the report through a Power BI app or the workspace. Interactive operations are smoothed over a short window, so the 09:00 rush of 40 regional managers is absorbed easily unless the capacity is already in overage from the night.",
    say: "Report use is interactive load on the same capacity, so I protect the morning peak by keeping heavy background work in check.",
    tip: "Interactive load starts.",
    decode: {
      parts: [{ name: "Request", share: 70, fields: [
        f("Report", "Daily store sales", "Built on the Store Sales semantic model.", true),
        f("Viewer", "East regional manager", "Has Viewer access through the Power BI app.", true),
        f("Licence", "F64 or above: viewers generally need no Pro licence", "Below F64 they do. Licensing changes; check Microsoft's page.", false)
      ] }, { name: "Cost", share: 30, fields: [
        f("Kind", "Interactive", "Short smoothing window.")
      ] }],
      raw: "GET https://app.powerbi.com/groups/<Sales-Prod>/reports/<Daily store sales>\nUser: east.manager@bazaarline.example   (fictional)\nCapacity: F64 · state: healthy"
    }
  });

  S.push({
    n: 16, from: "report", to: "semantic", type: "req", ms: 30, info: "Visual sends DAX: sales by store, 18 Nov, region East",
    caption: "Each visual on the page sends a DAX query to the semantic model, for example 'sales by store for 18 November in the East region'.",
    why: "The report never reads files itself. It asks the model, and the model decides where the data comes from: memory, OneLake, or in a fallback, the SQL endpoint.",
    deep: "DAX (Data Analysis Expressions) is Power BI's query and measure language. Measures such as [Sales] = SUM(fact_sales[total_inr]) live once in the semantic model, so every report shares one definition, which is the semantic-layer idea from the Data Architecture course.",
    say: "Business logic lives in the semantic model's measures, so every report shares one definition.",
    tip: "Report asks the model in DAX.",
    decode: {
      parts: [{ name: "Query", share: 100, fields: [
        f("Measure", "[Sales] = SUM(fact_sales[total_inr])", "Defined once in the model.", true),
        f("Filters", "bill_date = 18 Nov, region = East", "", true)
      ] }],
      raw: "EVALUATE\nSUMMARIZECOLUMNS ( dim_store[store_name],\n  TREATAS ( { DATE(2026,11,18) }, dim_date[date] ),\n  TREATAS ( { \"East\" }, dim_store[region] ),\n  \"Sales\", [Sales] )"
    }
  });

  S.push({
    n: 17, from: "semantic", to: "onelake", type: "req", ms: 1100, info: "First query after framing: load 3 columns from OneLake into memory",
    caption: "The model does not yet hold the new columns in memory, so it loads just the ones this query needs (store_id, bill_date, total_inr) from the Delta files in OneLake.",
    why: "Only the columns that are used get loaded, and only once. The first viewer waits about a second; everyone after reads from memory.",
    deep: "Loading Parquet columns into the in-memory (VertiPaq) format is called transcoding. V-Ordered files make it faster. Columns that nobody queries are never loaded, which keeps memory small. Direct Lake has guardrails per SKU (such as maximum rows per table and model memory); if a table exceeds them, or the model uses features Direct Lake on SQL cannot handle, queries can fall back to DirectQuery through the SQL endpoint. The second failure replay shows that.",
    say: "Direct Lake loads only queried columns on demand, so the first query after framing is warm-up and later ones run from memory.",
    tip: "Cold start: columns paged in.",
    decode: {
      parts: [{ name: "Load", share: 70, fields: [
        f("Columns", "fact_sales.store_id, bill_date, total_inr", "Only what the visual needs.", true),
        f("From", "OneLake Delta v213", "Same files Spark wrote; no copy.", true),
        f("Mode", "Direct Lake (no fallback)", "Good. Fallback would show as DirectQuery in Performance analyzer.", true)
      ] }, { name: "Cost", share: 30, fields: [
        f("Cold load", "E.G. about 1.1 s", "Once per column after framing.", true)
      ] }],
      raw: "Performance analyzer · visual 'Sales by store'\nDAX query     1,140 ms   (Direct Lake: transcoding fact_sales[total_inr], [store_id], [bill_date])\nNext refresh of the same visual:   38 ms   (from memory)"
    }
  });

  S.push({
    n: 18, from: "semantic", to: "report", type: "resp", ms: 40, info: "Bars drawn · Park Street ₹4,86,320 · East region ₹1.92 crore",
    caption: "The visual draws: Park Street ₹4,86,320, top of Kolkata, and the East region at ₹1.92 crore for 18 November. Other visuals now answer from memory in tens of milliseconds.",
    why: "The ₹1,284 bill from 18:05 is now part of a number a manager acts on, and it was stored once, in OneLake, the whole way.",
    deep: "Count the copies: the source database row, the bronze Parquet file, the silver and gold Delta tables. The SQL endpoint and the Power BI model added no copies. In a pre-Fabric Azure design there would typically be a warehouse load and an Import model on top: two more copies, two more refresh jobs, and two more places to drift.",
    say: "End to end there is one analytical copy per layer in OneLake, and both T-SQL and Power BI serve from it without extra loads.",
    tip: "The number the manager sees.",
    decode: {
      parts: [{ name: "Shown", share: 70, fields: [
        f("Park Street", "₹4,86,320 · 412 bills", "Same as the analyst's SQL: one copy, one answer.", true),
        f("East region", "₹1.92 crore", "Sum across 104 East stores.", true)
      ] }, { name: "Cost", share: 30, fields: [
        f("Warm visuals", "E.G. 20 to 60 ms", "From memory.", true)
      ] }],
      raw: "store_name                  Sales\nPark Street, Kolkata        486,320\nSalt Lake Sec V, Kolkata    471,880\nGariahat, Kolkata           455,090\n... 101 more East stores ...\nTotal East                  1,92,04,600"
    }
  });

  S.push({
    n: 19, from: "catalog", to: "manager", type: "resp", at: 899 * MIN, ms: 400, info: "Lineage: Sales DB → pipeline → lh_sales → Store Sales → report · Certified · Confidential",
    caption: "The manager asks where the number comes from. The lineage view shows the chain from the sales database through the pipeline and lakehouse to the model and this report, with the model marked Certified and labelled Confidential.",
    why: "Because everything lives in one platform, lineage, endorsement and sensitivity labels come with it instead of being a separate project.",
    deep: "Each workspace has a lineage view, and the OneLake catalog lets people discover items they can access, with owners, endorsement (Promoted, Certified) and Microsoft Purview sensitivity labels that follow the data into exports. Microsoft Purview adds wider governance. Module 8 covers roles, OneLake security, row-level security and labels.",
    say: "Lineage, endorsement and sensitivity labels are built into Fabric's item model, which makes governance a configuration task rather than a separate integration.",
    tip: "Governance: lineage and labels.",
    decode: {
      parts: [{ name: "Lineage", share: 60, fields: [
        f("Upstream", "Azure SQL · dbo.sales", "The system of record.", true),
        f("Path", "pl_nightly_sales → lh_sales → nb_silver_gold → Store Sales", "Each box is an item you can open.", true)
      ] }, { name: "Trust signals", share: 40, fields: [
        f("Endorsement", "Certified", "Reviewed by the data team.", true),
        f("Label", "Confidential", "Purview sensitivity label; travels with exports.", true),
        f("Owner", "Retail Data Platform team", "", true)
      ] }],
      raw: "[Azure SQL: dbo.sales] ─► [pl_nightly_sales] ─► [lh_sales: Files/bronze] ─► [nb_silver_gold] ─► [lh_sales: silver_sales, fact_sales, dim_store]\n                                                                         ├─► [SQL analytics endpoint]\n                                                                         └─► [Store Sales (Direct Lake) · Certified] ─► [Daily store sales]"
    }
  });
})();
