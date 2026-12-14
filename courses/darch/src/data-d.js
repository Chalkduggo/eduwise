/* ===== Module 1 steps 10-17 (part D) ===== */
(function () {
  var S = window.COURSE.modules.a1.steps, MIN = 60000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 10, from: "transform", to: "wh", type: "write", ms: 40000, info: "gold: fct_orders (1 row per order) + daily_city_revenue",
    caption: "From the clean tables, the job builds gold tables: a fact table with exactly one row per order, and a small summary of net revenue per city per day.",
    why: "Gold is the published, agreed version. It encodes business rules once, such as 'net revenue = captured minus refunded, delivered orders only', so dashboards do not each invent their own.",
    deep: "Gold tables (marts, presentation layer) are shaped for consumers. A fact table records events at a declared grain (the meaning of one row: here, one order). Dimension tables describe the who, what, where (city, restaurant, customer). Aggregates such as daily_city_revenue make common dashboards fast. Module 5 teaches star schemas and grain properly.",
    say: "Every gold table declares its grain and owner, and business rules like net revenue are defined once there or in the semantic layer.",
    tip: "Layer: gold. Declared grain: one row per order.",
    decode: {
      parts: [{ name: "Layer", share: 20, fields: [
        f("Layer", "Gold (marts)", "Published, business-ready, owned.")
      ] }, { name: "Tables", share: 55, fields: [
        f("gold.fct_orders", "grain: 1 row per order", "Order 88213 appears exactly once, with captured ₹642 and refunded ₹0.", true),
        f("gold.daily_city_revenue", "grain: 1 row per city per day", "Kolkata, 18 Nov: 612 orders, ₹3,72,410 net.", true),
        f("Rule", "net = captured − refunded, delivered only", "Written once, here. Cancelled orders are excluded.")
      ] }, { name: "Cost", share: 25, fields: [
        f("Run time", "about 40 s", "", true)
      ] }],
      raw: "-- models/gold/daily_city_revenue.sql\nSELECT order_date_ist                  AS order_date,\n       city,\n       COUNT(*)                         AS orders,\n       SUM(captured_inr - refunded_inr) AS net_revenue_inr\nFROM {{ ref('fct_orders') }}\nWHERE status = 'delivered'\nGROUP BY 1, 2"
    }
  });

  S.push({
    n: 11, from: "transform", to: "catalog", type: "hit", ms: 500, info: "12 tests pass · lineage + freshness recorded",
    caption: "Before the new gold data is published, 12 automatic tests run. They all pass, and the catalog records the run, the lineage and the time the data was last refreshed.",
    why: "Tests stop bad data before a person sees it. Lineage and freshness let anyone answer 'where did this come from, and how old is it?' without asking an engineer.",
    deep: "Typical tests: unique and not-null keys, accepted values (status in placed, delivered, cancelled), relationships (every payment matches an order), row-count reconciliation against the source, and freshness (data newer than 90 minutes). A data catalog (DataHub, OpenMetadata, Unity Catalog, Microsoft Purview and others) holds descriptions, owners, classifications such as 'contains personal data', and lineage graphs gathered from the transformation code. Module 8 covers governance in depth.",
    say: "Quality is enforced as tests in the pipeline, with failing tests blocking publication, and the catalog makes ownership, lineage and freshness visible.",
    tip: "GOVERNANCE: tests, owner, lineage, freshness.",
    decode: {
      parts: [{ name: "Layer", share: 20, fields: [
        f("Layer", "Governance", "Runs across every layer, not after them.")
      ] }, { name: "Tests", share: 50, fields: [
        f("unique(order_id)", "pass", "Catches the duplicate from step 9 if dedupe ever breaks.", true),
        f("source reconciliation", "pass · 0.0% diff", "Rows in gold match delivered orders in the source.", true),
        f("freshness", "pass · 21:02", "Newest data is 2 minutes old.", true)
      ] }, { name: "Catalog entry", share: 30, fields: [
        f("Owner", "data-platform team", "Who to ask, who fixes it.", true),
        f("Classification", "no personal data", "Customer ids stay in silver; gold is safe to share widely.", true)
      ] }],
      raw: "21:02:10  test unique_fct_orders_order_id ............ PASS\n21:02:10  test not_null_fct_orders_city ............... PASS\n21:02:11  test accepted_values_status ................ PASS\n21:02:11  test reconcile_orders_vs_source ............ PASS (diff 0.00%)\n21:02:11  test freshness_daily_city_revenue .......... PASS (2 min)\nDone. PASS=12 WARN=0 ERROR=0\n→ catalog: lineage updated, last_refreshed = 2026-11-18 21:02 IST"
    }
  });

  S.push({
    n: 12, from: "person", to: "dash", type: "req", at: (13 * 60 + 18) * MIN, ms: 60, info: "09:00 · opens 'Net revenue by city, yesterday'",
    caption: "Next morning at 09:00 the Head of Operations opens the ops dashboard for yesterday's net revenue by city.",
    why: "Consumers are the point of the whole architecture. Their question (yesterday, by city, net of refunds) is what set the hourly freshness and the gold table's grain.",
    deep: "Consumption takes several forms: BI dashboards (Power BI, Tableau, Looker), ad hoc SQL, notebooks, machine-learning features, and data sent back into apps. A good architect starts design from these questions and works backwards to sources, rather than copying everything and hoping.",
    say: "I design backwards from the consumer: which decisions, which metrics, how fresh, then the layers that can deliver that.",
    tip: "Layer: CONSUMPTION. The question that drives the design.",
    decode: {
      parts: [{ name: "Layer", share: 30, fields: [
        f("Layer", "Consumption", "People, dashboards, models and apps that use the data.")
      ] }, { name: "The ask", share: 70, fields: [
        f("Metric", "Net revenue", "A business word that needs one precise definition.", true),
        f("Slice", "by city", "A dimension.", true),
        f("Period", "18 Nov (yesterday)", "Business day in IST, as fixed in the clean layer.", true),
        f("Freshness needed", "by 09:00", "The agreed SLA. Hourly runs meet it with margin.", true)
      ] }],
      raw: "GET https://bi.example/dashboards/ops-daily?city=all&date=yesterday\nUser: head.ops@example   Role: viewer · ops-leadership"
    }
  });

  S.push({
    n: 13, from: "dash", to: "semantic", type: "req", ms: 15, info: "Metric net_revenue by city, date = 18 Nov",
    caption: "The dashboard does not hold its own SQL. It asks the semantic layer for the metric 'net_revenue', grouped by city, for 18 November.",
    why: "If every dashboard wrote its own SQL, every dashboard would define revenue slightly differently. The semantic layer keeps one definition that all of them use.",
    deep: "A semantic layer (also called a metrics layer) stores business definitions as code: metrics (net_revenue = sum of captured minus refunded, delivered orders), dimensions (city, date) and how tables join. Tools turn a request like 'net_revenue by city' into SQL. Examples include dbt's semantic layer, LookML in Looker, semantic models in Power BI and Microsoft Fabric, and Cube. Module 7 compares them.",
    say: "Metrics are defined once in a governed semantic layer, so 'revenue' means the same thing in every dashboard, notebook and API.",
    tip: "Layer: SERVING. Ask by metric name, not by SQL.",
    decode: {
      parts: [{ name: "Layer", share: 25, fields: [
        f("Layer", "Serving · semantic layer", "Business words mapped to tables and SQL.")
      ] }, { name: "The request", share: 50, fields: [
        f("metric", "net_revenue", "Defined once, reviewed, version-controlled.", true),
        f("group_by", "city", "", true),
        f("filter", "order_date = 2026-11-18", "", true)
      ] }, { name: "The definition", share: 25, fields: [
        f("Owner", "finance analytics", "The team that signs off what 'net revenue' means.", true)
      ] }],
      raw: "# metric definition (YAML, simplified)\nmetrics:\n  - name: net_revenue\n    label: Net revenue (INR)\n    description: Captured minus refunded, delivered orders only\n    type: simple\n    expr: net_revenue_inr\n    model: daily_city_revenue\n\nrequest: { metrics: [net_revenue], group_by: [city], where: \"order_date = '2026-11-18'\" }"
    }
  });

  S.push({
    n: 14, from: "semantic", to: "wh", type: "req", ms: 5, info: "Generated SQL on gold.daily_city_revenue",
    caption: "The semantic layer writes the SQL and sends it to the warehouse, pointed at the small gold summary table, not the raw data.",
    why: "Reading a few hundred pre-built rows is fast and cheap. The heavy work was done once, last night, instead of on every dashboard click.",
    deep: "A warehouse (Snowflake, BigQuery, Redshift, Databricks SQL, Fabric Warehouse) or lakehouse stores tables column by column, so a query touching 3 columns reads only those 3. Separating storage from compute lets you size compute for dashboards separately from heavy transformation jobs, and pay for each.",
    say: "Dashboards hit small gold aggregates on isolated compute, so BI traffic never competes with transformation jobs or production.",
    tip: "Warehouse: columnar, isolated BI compute.",
    decode: {
      parts: [{ name: "Layer", share: 25, fields: [
        f("Layer", "Storage · warehouse", "Columnar SQL engine for analytics.")
      ] }, { name: "The query", share: 50, fields: [
        f("Table", "gold.daily_city_revenue", "Pre-aggregated: E.G. 9 cities × 730 days ≈ 6,600 rows.", true),
        f("Compute", "bi_small warehouse", "Separate from the transform jobs' compute.", true)
      ] }, { name: "Cost", share: 25, fields: [
        f("Data scanned", "under 1 MB", "Versus about 40 GB if it scanned raw orders.", true)
      ] }],
      raw: "SELECT city, SUM(net_revenue_inr) AS net_revenue\nFROM gold.daily_city_revenue\nWHERE order_date = DATE '2026-11-18'\nGROUP BY city\nORDER BY net_revenue DESC;"
    }
  });

  S.push({
    n: 15, from: "wh", to: "semantic", type: "resp", ms: 800, info: "9 rows (one per city) in 0.8 s",
    caption: "The warehouse returns nine rows, one per city, in under a second. Kolkata is ₹3,72,410, and order 88213's ₹642 is inside it.",
    why: "Our one order has become part of one number. That number is only as good as every layer it passed through.",
    deep: "This is the moment to check the full chain: source captured the right fields, ingestion caught every change, raw kept them, clean removed the duplicate and fixed units, gold applied the agreed rule, tests passed. Break any link and this number is wrong while still looking perfectly normal, which is why the What breaks replays matter.",
    say: "A trusted number is the product of the whole chain; I make each link testable so failures are loud, not silent.",
    tip: "One order, one row, one number.",
    decode: {
      parts: [{ name: "Result", share: 60, fields: [
        f("Rows", "9", "One per city.", true),
        f("Kolkata", "₹3,72,410 · 612 orders", "Includes order 88213 once.", true),
        f("Bengaluru", "₹9,84,120 · 1,571 orders", "", true)
      ] }, { name: "Timing", share: 40, fields: [
        f("Query time", "0.8 s", "Includes a small warm-up of the BI compute.", true)
      ] }],
      raw: " city       | net_revenue\n------------+------------\n Bengaluru  |    984120\n Mumbai     |    901455\n ...        |    ...\n Kolkata    |    372410\n(9 rows)  0.8 s"
    }
  });

  S.push({
    n: 16, from: "semantic", to: "dash", type: "resp", ms: 20, info: "Chart drawn · 'data as of 08:02' badge",
    caption: "The dashboard draws the bar chart and shows a small 'data as of 08:02' note taken from the pipeline's last successful run.",
    why: "Showing freshness on the dashboard itself prevents the most common trust question: 'is this number up to date?'",
    deep: "Good serving surfaces metadata to the consumer: the time of the last refresh, the metric definition on hover, and a link to the catalog. Some teams also cache results or use extracts for speed; every cache is another copy whose freshness must be shown.",
    say: "I surface freshness and definitions next to the number, so consumers can trust it without asking.",
    tip: "Freshness shown beside the number.",
    decode: {
      parts: [{ name: "What the viewer sees", share: 100, fields: [
        f("Chart", "Net revenue by city, 18 Nov", "", true),
        f("Freshness badge", "data as of 08:02 IST", "From the last successful run.", true),
        f("Definition on hover", "Captured minus refunded, delivered only", "Pulled from the semantic layer, not typed by hand.")
      ] }],
      raw: "{ \"chart\": \"bar\", \"metric\": \"net_revenue\", \"rows\": 9,\n  \"meta\": { \"as_of\": \"2026-11-19T08:02:00+05:30\", \"definition_ref\": \"metrics/net_revenue\" } }"
    }
  });

  S.push({
    n: 17, from: "catalog", to: "person", type: "resp", at: (13 * 60 + 21) * MIN, ms: 300, info: "'Where is this from?' Lineage: 2 sources → raw → clean → gold",
    caption: "The Head of Ops clicks 'Where is this from?' on the Kolkata bar. The catalog shows the lineage: orders DB and payments API, into raw, clean, gold, then this dashboard, with owners and the time each was refreshed.",
    why: "Trust is not a feeling; it is being able to trace a number to its sources and to a person who owns it.",
    deep: "Lineage answers two questions: upstream ('what feeds this number?') for trust and debugging, and downstream ('what breaks if this column changes?') for safe change. Column-level lineage goes further and shows that net_revenue depends on payments.amount and payments.refunded. That is exactly what you need in the 'source changed silently' replay.",
    say: "Lineage gives upstream trust and downstream impact analysis; I treat it as a required output of the platform, not an extra.",
    tip: "Lineage: from the number back to the sources.",
    decode: {
      parts: [{ name: "Upstream lineage", share: 70, fields: [
        f("Sources", "orders DB (CDC), payments API (hourly)", "Two systems of record.", true),
        f("Raw", "raw.orders_cdc, raw.payments", "", true),
        f("Clean", "clean.orders", "Deduplicated, joined.", true),
        f("Gold", "fct_orders → daily_city_revenue", "Owner: data-platform; metric owner: finance analytics.", true)
      ] }, { name: "Freshness", share: 30, fields: [
        f("Last refresh", "08:02 IST", "All tests passed.", true)
      ] }],
      raw: "orders DB.orders ──CDC──► raw.orders_cdc ─┐\n                                          ├─► clean.orders ─► gold.fct_orders ─► gold.daily_city_revenue ─► metric net_revenue ─► Ops dashboard\npayments API ──hourly──► raw.payments ────┘"
    }
  });
})();
