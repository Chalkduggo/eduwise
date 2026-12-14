/* ===== Module 1: compare tab and quiz (part G) ===== */
(function () {
  var M = window.COURSE.modules.a1, MIN = 60000, H = 3600000;

  M.compare = {
    bars: [
      { title: "Freshness: how old is the newest order on the dashboard?",
        sub: "Worst-case age of data when viewed, log scale (each gridline is 10 times the last). E.G. typical values, not a benchmark.",
        series: [["Worst-case data age", "var(--c-write)"]],
        groups: [
          { label: "Nightly batch ETL (02:00 run)", values: [26 * H], notes: ["an order at 23:59 waits up to about a day"] },
          { label: "Hourly ELT (this scene)", values: [70 * MIN], notes: ["1 h schedule + run time"] },
          { label: "Micro-batch every 5 min", values: [8 * MIN] },
          { label: "CDC + streaming aggregate", values: [10000], notes: ["seconds, at the cost of 24x7 operation"] }
        ],
        note: "Each step down is roughly 10 times fresher and noticeably harder to build, run and debug. The Head of Ops reviews at 09:00, so hourly is plenty; a fraud model would need the bottom row." },
      { title: "Where the time went for order 88213",
        sub: "Time per hop in ms, log scale. E.G. typical values from the scene.",
        series: [["Time for this step", "var(--c-req)"]],
        groups: [
          { label: "Insert into orders DB", values: [3] },
          { label: "Phone to app server", values: [45] },
          { label: "Payments API charge", values: [380] },
          { label: "Dashboard query on gold", values: [800] },
          { label: "CDC lag to ingestion", values: [1800] },
          { label: "Clean model run", values: [90000] },
          { label: "Waiting for the next hourly run", values: [78 * MIN] }
        ],
        note: "Almost all of the delay is waiting for a schedule, not doing work. That is why freshness is a design decision: change the schedule and the architecture behind it, not the hardware." }
    ],
    grid: {
      title: "Which store fits which job",
      sub: "Best = usual first choice; Can = workable; · = poor fit. Typical, not absolute.",
      lab: { Y: "Best", S: "Can", P: "·" },
      layers: ["OLTP database", "Read replica", "Data lake (files)", "Warehouse", "Lakehouse", "Event stream", "Semantic layer"],
      cols: ["System of record", "Keep raw history cheaply", "BI SQL on gold", "ML on large files", "Sub-minute events", "One metric definition"],
      cells: [
        ["Y", "P", "P", "P", "S", "P"],
        ["P", "P", "S", "P", "P", "P"],
        ["P", "Y", "P", "Y", "P", "P"],
        ["P", "S", "Y", "S", "S", "S"],
        ["P", "Y", "Y", "Y", "S", "S"],
        ["P", "S", "P", "P", "Y", "P"],
        ["P", "P", "S", "P", "P", "Y"]
      ],
      note: "The lakehouse row is strong almost everywhere, which is why many new platforms start there. It still needs a semantic layer for shared definitions, and it never replaces the OLTP database as the system of record."
    },
    tables: [
      { title: "The six layers plus governance",
        head: ["Layer", "Job", "In this scene", "Example tools (check current)", "Typical failure"],
        rows: [
          ["Sources", "Create data while running the business", "Orders DB, payments API", "PostgreSQL, MySQL, SaaS APIs, event logs", "Missing fields, no join keys, unannounced changes"],
          ["Ingestion", "Copy data in without hurting sources", "CDC + hourly API pull", "Debezium, Fivetran, Airbyte, Kafka Connect, cloud DMS", "Missed deletes, duplicates, lag, rate limits"],
          ["Storage", "Keep data cheaply and durably", "Raw zone + warehouse", "S3, ADLS, GCS with Iceberg or Delta; Snowflake, BigQuery, Redshift", "Raw deleted, no partitions, many drifting copies"],
          ["Transformation", "Clean, conform, apply business rules", "clean.orders, gold tables", "dbt, Spark, SQL, Airflow, Dagster", "No dedupe, silent defaults, logic in dashboards"],
          ["Serving", "Expose agreed data and metrics", "Semantic layer", "dbt semantic layer, LookML, Power BI semantic models, Cube", "Dueling definitions, stale extracts"],
          ["Consumption", "Use data for decisions and products", "Ops dashboard", "Power BI, Tableau, Looker, notebooks, ML, apps", "Wrong number trusted, or right number distrusted"],
          ["Governance (across)", "Ownership, quality, lineage, access", "Tests, catalog, lineage", "DataHub, OpenMetadata, Unity Catalog, Purview, Great Expectations", "No owner, no lineage, open access to personal data"]
        ] },
      { title: "Who does what",
        head: ["Role", "Main question", "Produces"],
        rows: [
          ["Data architect", "What should exist, and why?", "Layer and store choices, standards, principles, target architecture, decision records"],
          ["Data engineer", "How do we build and run it?", "Pipelines, models, orchestration, monitoring, tests"],
          ["Analytics engineer", "How do raw tables become trusted business tables?", "Clean and gold models, metric definitions, documentation"],
          ["Data modeller", "What does each table and row mean?", "Grain, keys, star schemas, conceptual and logical models"],
          ["Data governance / steward", "Who owns it, who may use it, is it right?", "Catalog entries, policies, classifications, quality rules"]
        ] },
      { title: "Raw, clean, gold at a glance",
        head: ["", "Raw (bronze)", "Clean (silver)", "Gold (marts)"],
        rows: [
          ["Contains", "Exactly what arrived", "Correct, consistent records", "Business-ready tables and aggregates"],
          ["Edited?", "Never, append only", "Rebuilt by code", "Rebuilt by code"],
          ["Duplicates", "Allowed", "Removed on business key", "None"],
          ["Business rules", "None", "Shared technical rules (units, time zone)", "Agreed metrics, declared grain"],
          ["Who reads it", "Engineers, replays, audits", "Analysts, data scientists", "Everyone, dashboards, semantic layer"],
          ["In this scene", "raw.orders_cdc, raw.payments", "clean.orders", "gold.fct_orders, gold.daily_city_revenue"]
        ] }
    ]
  };

  M.quiz = { pass: 4, items: [
    { q: "Which statement best separates data architecture from data engineering?",
      options: ["They are the same job with different titles", "Architecture decides the structure, flows, sources of truth and standards; engineering builds and runs the pipelines that implement it", "Architecture is only about drawing diagrams of databases"], answer: 1,
      explain: "Architecture decisions (layers, system of record, freshness, governance rules) are expensive to reverse. Engineering implements and operates them." },
    { q: "In the 'Source changed silently' replay, why did all 12 tests pass?",
      options: ["The tests were broken", "No test compared refunds with the provider, and a COALESCE default turned the missing field into 0, so nothing was null or duplicated", "The warehouse skipped the tests at night"], answer: 1,
      explain: "Tests only catch what they check. Schema checks at ingestion, no silent defaults and a reconciliation test against the source would make it loud." },
    { q: "Raw holds order 88213 twice after a CDC restart. Where should the duplicate be removed?",
      options: ["Delete it from raw by hand", "In the clean (silver) layer, deduplicating on order_id and keeping the latest change, with a uniqueness test", "In each dashboard with DISTINCT"], answer: 1,
      explain: "Raw stays exactly as it arrived. The clean layer applies shared rules once, so every consumer gets the fix." },
    { q: "The Head of Ops reviews numbers once a day at 09:00. Which freshness is the sensible design?",
      options: ["Streaming with sub-second updates", "Hourly or daily batch with a freshness SLA of 'ready by 09:00'", "Monthly exports"], answer: 1,
      explain: "Freshness should match the decision. Streaming would add cost and on-call for no change in the decision." },
    { q: "Two dashboards show different revenue for the same day, and both SQL queries are correct. What is the best long-term fix?",
      options: ["Delete the older dashboard", "One owned definition of net_revenue in gold or a semantic layer, used by every dashboard; other meanings get other names", "Ask analysts to be more careful"], answer: 1,
      explain: "This is a definition problem, not a data problem. Governance plus a semantic layer removes it at the source." }
  ] };
})();
