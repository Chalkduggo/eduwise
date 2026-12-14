/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.a1, MIN = 60000;

  M.failures = [
    { id: "none", label: "Healthy (layered platform)", note: "" },
    { id: "prodreports", label: "Dashboards read production", killNodes: ["ingest", "lake", "transform", "wh", "semantic", "catalog"],
      note: "Rewind to a company with no data platform. Each of 40 dashboards runs its own SQL directly against the live orders database, and payments data is pasted in from a monthly export.",
      fix: "Fix: copy data out with CDC into a raw layer, transform it into clean and gold tables on separate compute, and point dashboards at gold through one metric definition. Production then serves customers only. Move the Load slider to see the orders DB saturate far sooner when reports share it.",
      patch: {
        5: null, 6: null, 7: null, 8: null, 9: null, 10: null, 11: null,
        13: [
          { from: "dash", to: "oltp", type: "req", ms: 40, info: "40 dashboards refresh: full scans on the live orders DB",
            caption: "At 09:00 forty dashboards refresh at once. Each runs its own query straight on the production orders database, scanning months of orders.",
            why: "The database was built for small, fast transactions. Big scans compete with checkout for CPU, disk and memory.", tip: "Analytics on the OLTP database." },
          { from: "oltp", to: "app", type: "fail", ms: 1900, info: "Checkout p99: 6 ms → 1.9 s",
            caption: "Order inserts now wait behind the scans. The slowest 1% of checkouts take nearly 2 seconds instead of 6 ms.",
            why: "OLTP and OLAP on one machine: the report hurts the customer." },
          { from: "app", to: "customer", type: "fail", ms: 45, info: "Breakfast orders time out · E.G. 2% abandoned",
            caption: "Some morning customers see a spinner and give up.", why: "A reporting shortcut has cost real orders." }
        ],
        14: null,
        15: { from: "oltp", to: "dash", type: "resp", ms: 4 * MIN, info: "After 4 min: Kolkata ₹4,10,880 (gross, own SQL)",
              caption: "Four minutes later the dashboard shows Kolkata at ₹4,10,880. It summed order totals, including cancelled orders, and could not subtract refunds, which live in the payments provider.",
              why: "No join to payments and no agreed rule: the number is slow AND wrong." },
        16: null,
        17: { from: "person", to: "catalog", type: "fail", ms: 300, info: "'Where is this from?' No lineage, no owner",
              caption: "The Head of Ops asks where the number comes from. There is no catalog and no owner; the SQL lives inside one analyst's dashboard.",
              why: "Without lineage and ownership, nobody can explain or fix the number." }
      } },
    { id: "nometric", label: "No shared metric definition", killNodes: ["semantic"],
      note: "The platform exists, but there is no semantic layer and no agreed gold metric. The ops dashboard writes its own revenue SQL on fct_orders; finance's report writes different SQL.",
      fix: "Fix: define net_revenue once (in the gold layer or a semantic layer), give it an owner (finance analytics), put the definition on every dashboard, and retire hand-written copies. Different definitions can exist, but under different names, such as gross_order_value and net_revenue.",
      patch: {
        13: { from: "dash", to: "wh", type: "req", ms: 20, info: "Dashboard's own SQL: SUM(total_inr) from fct_orders",
              caption: "The ops dashboard sends its own SQL: the sum of order totals for yesterday, all statuses, no refunds.",
              why: "Its author meant 'how much was ordered'. The viewer reads it as 'how much we earned'.", tip: "A hand-written metric." },
        14: null,
        15: { from: "wh", to: "dash", type: "resp", ms: 900, info: "Kolkata ₹4,10,880",
              caption: "The dashboard shows Kolkata at ₹4,10,880. Finance's report, using captured minus refunded for delivered orders, says ₹3,72,410.",
              why: "Both queries are correct SQL. They answer different questions under the same word." },
        16: { from: "person", to: "dash", type: "fail", ms: 30 * MIN, info: "Two numbers in one meeting: 30 min lost reconciling",
              caption: "In the 10:00 review the two numbers clash. The meeting turns into an argument about whose data is right, and the decision is postponed.",
              why: "Conflicting definitions destroy trust faster than slow dashboards." },
        17: { info: "Lineage shows two different SQL paths from the same fct_orders",
              caption: "The catalog shows both reports read the same gold table, but apply different logic in their own SQL. The data is fine; the definition is missing.",
              why: "The fix is a governance decision (one owner, one definition), not a pipeline fix." }
      } },
    { id: "drift", label: "Source changed silently", killNodes: [],
      note: "Yesterday at 18:00 the payments provider moved the company to API version 2. In v2 the field 'refunded' is renamed 'amount_refunded'. Nobody told the data team.",
      fix: "Fix: (1) a data contract with each source: agreed fields, types and units, with change notice; (2) a schema check at ingestion that fails or alerts when expected fields vanish; (3) no silent defaults: a missing refunded column must be an error, not 0; (4) a reconciliation test against the provider's own refund totals; (5) column-level lineage to find every affected table fast.",
      patch: {
        6: { info: "20:00 pull · API v2: 'refunded' is now 'amount_refunded'",
             caption: "The hourly pull works, but the records have a new shape: 'refunded' is gone and 'amount_refunded' is new.",
             why: "The source changed its schema. Nothing in the pipeline was told.", tip: "Schema drift at the source." },
        7: { info: "Raw lands the new shape without complaint",
             caption: "Raw accepts whatever arrives, as it should. The new field is stored; the old one is simply absent.",
             why: "Raw is supposed to be permissive. The checks must happen when reading it." },
        9: { type: "fail", info: "clean: refunded missing → COALESCE(…, 0) → every refund becomes ₹0",
             caption: "The clean model still reads 'refunded'. It is null for every new record, and an old line, COALESCE(refunded, 0), quietly turns that into zero.",
             why: "A 'safe default' hid a broken input. Silent defaults turn loud failures into wrong numbers." },
        11: { type: "fail", info: "12 tests pass: none checks refunds against the provider",
              caption: "All tests pass. Keys are unique and nothing is null, because the default filled the gap.",
              why: "Tests only catch what they check. Nothing compared refund totals with the provider." },
        15: { type: "fail", info: "Kolkata ₹3,98,950: ₹26,540 of refunds vanished",
              caption: "The warehouse returns Kolkata at ₹3,98,950, about 7% too high. The chart looks perfectly normal.",
              why: "The worst failures produce plausible numbers." },
        17: { info: "Column lineage: net_revenue ← payments.refunded (renamed upstream)",
              caption: "Finance spots the gap two days later. Column-level lineage leads straight from net_revenue to payments.refunded, the field that disappeared in v2.",
              why: "Lineage turns a two-day hunt into a ten-minute fix, and shows every other table that used the field." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Put each item in its layer (sources, ingestion, storage, transformation, serving, consumption, governance): (a) the orders PostgreSQL database, (b) a CDC connector, (c) Parquet files in object storage, (d) a SQL model that removes duplicates, (e) a metric definition for net revenue, (f) a Power BI dashboard, (g) a list of table owners and lineage.",
      hint1: "Ask: does it create data, move it, keep it, change it, define it, use it, or watch over it?",
      hint2: "A metric definition is how data is served, not where it is stored.",
      solution: "a sources · b ingestion · c storage (raw) · d transformation (clean) · e serving (semantic layer) · f consumption · g governance (catalog).",
      why: "Placing tools in layers is the first thing an interviewer checks when you draw a data platform." },
    { level: "Easy", task: "System of record or derived copy? (a) orders table in the app's database, (b) gold.fct_orders, (c) payments provider's charge records, (d) a Power BI extract, (e) raw.orders_cdc.",
      hint1: "Which copies would you rebuild if they were deleted?",
      hint2: "Raw is a faithful copy, but it is still a copy.",
      solution: "a record (orders) · b derived · c record (payments) · d derived · e derived (a faithful copy, rebuildable from the source log within its retention, which is why you keep it).",
      why: "When numbers disagree, you reconcile derived copies back to the system of record, never the other way." },
    { level: "Medium", task: "A streaming service wants: a daily churn report, a 'trending now' row updated every 5 minutes, and finance's monthly revenue that must match the bank. For each, state the freshness you would set, the source(s), and the layer where its main business rule lives.",
      hint1: "Freshness is a choice per use case, not one setting for the platform.",
      hint2: "Finance numbers need reconciliation to an outside source of truth.",
      solution: "Churn: daily batch; sources subscriptions DB (CDC) and billing; rule in gold (definition of 'churned', owned by product analytics). Trending now: near real time, a few minutes; source app play events via a stream; rule in a streaming aggregate or a fast-refresh gold table, accepting approximate counts. Finance revenue: daily, closed monthly; sources billing system and payment provider settlements; rule in gold with a reconciliation test against bank settlements, owned by finance.",
      why: "This is how you justify architecture choices: each requirement sets freshness, sources and ownership." },
    { level: "Interview", task: "An interviewer asks: 'Our dashboards are slow and people do not trust the numbers. We have one PostgreSQL database and Tableau. What would you build first?' Answer in 5 or 6 sentences.",
      hint1: "Do not jump to streaming or a lakehouse. What is the smallest change that fixes both slowness and trust?",
      hint2: "Two problems: load on production, and definitions.",
      solution: "First I would take reporting load off production: replicate the database with CDC (or a read replica as a stopgap) into a warehouse, landing raw tables unchanged. Then build a small clean layer and two or three gold tables for the most-used dashboards, each with a declared grain and an owner. I would define the five most disputed metrics once, with finance and ops signing off, and point Tableau at those tables. Add tests for uniqueness, freshness and a source reconciliation so failures are loud. Only after that is trusted would I add more sources or faster freshness.",
      why: "Interviewers reward the smallest architecture that solves the stated problem, with a clear order of steps." },
    { level: "Debug", task: "After a release, gold.daily_city_revenue shows Kolkata at roughly double the usual value for 18 Nov only. Tests on unique(order_id) were disabled last week 'because they were slow'. Where do you look first, and what is the likely cause?",
      hint1: "Double, for one day, right after something restarted?",
      hint2: "Think about step 9 and the CDC tool's delivery guarantee.",
      solution: "Look in raw.orders_cdc for 18 Nov: count events per order_id. A CDC connector restart probably replayed events (at-least-once delivery), and the clean model's dedupe was changed or bypassed in the release. Fix the dedupe (one row per order_id, latest by WAL position), rerun the clean and gold models for that day from raw, and re-enable the uniqueness test, scoped to recent partitions if speed was the concern.",
      why: "Raw plus deterministic transforms means you can repair history by replaying. Disabled tests are how silent duplicates reach leadership." },
    { level: "Mini-project", task: "Mini-project 1 (keep it, every module redesigns one layer of it) · Draw the architecture behind one report you own at work. Pick a real report your team reads every week. Acceptance criteria: (1) the six layers from the scene (sources, ingestion, storage, transformation, serving, consumption) with the real system in each, or 'none'; (2) the system of record for its two most important fields; (3) where raw, clean and gold live today, or where they are missing; (4) where the metric is defined (one place, or copied into several reports?); (5) whether any dashboard reads a production database directly; (6) the one layer you would fix first and why, using a failure from this module.",
      hint1: "Walk backwards from the report: which tables does it read, which job builds them, where does that job read from?",
      hint2: "Most real answers have a missing layer. 'Gold is an Excel file a person refreshes' is a valid and useful answer.",
      solution: "A strong answer, for a weekly content-performance report: 'Sources: playback events from the app (system of record for watch time) and the titles catalogue in the CMS (system of record for genre). Ingestion: a nightly API pull of events and a full copy of titles. Storage: files in a data lake, no raw zone, the pull overwrites yesterday's file. Transformation: SQL views in the warehouse. Serving: none, each Power BI report defines \"watch hours\" in its own DAX. Consumption: 3 reports and an Excel export. Two reports disagree on watch hours by 4% because one excludes trailers. No dashboard reads production. Fix first: a semantic layer with one watch-hours measure, because the \"no shared metric\" failure is happening to us now; second, keep raw files so we can replay.'",
      why: "This is the 'walk me through an architecture you worked on' interview question, answered with your own system. Every later module redesigns one layer of it." }
  ];

  M.mistakes = [
    { m: "Starting with tools ('we need Kafka and a lakehouse') instead of requirements.", fix: "Start from the questions, freshness, volume and consumers. Tools follow." },
    { m: "Running dashboards on the production database.", fix: "Copy data out (CDC or a replica) and serve analytics from separate compute." },
    { m: "Deleting or editing raw data.", fix: "Keep raw immutable and partitioned. Fix logic downstream and replay." },
    { m: "Letting every dashboard define its own metrics.", fix: "One definition per KPI with an owner, in gold or a semantic layer. Different meanings get different names." },
    { m: "Silent defaults like COALESCE(x, 0) on inputs that should never be missing.", fix: "Fail loudly on missing fields; default only where a missing value genuinely means zero." },
    { m: "Assuming pipelines deliver each record exactly once.", fix: "Plan for at-least-once: deduplicate on business keys and test uniqueness." },
    { m: "Mixing up data architecture, data engineering and data modelling.", fix: "Architecture is the blueprint and its principles; engineering builds and runs the pipelines; modelling designs the tables inside it." },
    { m: "Making everything real time 'just in case'.", fix: "Set freshness per use case. Streaming costs more to build, run and debug." }
  ];

  M.daily = [
    { p: "A stakeholder asks 'why is this number different from finance?'", fix: "Check definitions before data: open the metric definition and lineage for both reports. Most gaps are definition gaps." },
    { p: "A source team plans a 'small refactor' of their tables.", fix: "Ask for the change in writing against the data contract, run downstream lineage to list affected models, and test on a copy first." },
    { p: "Someone wants a new dashboard by Friday straight from production.", fix: "Offer a gold table on the existing platform instead; if it truly cannot wait, use a read replica, never the primary." }
  ];

  M.spoken60 = "Data architecture is the blueprint for how data moves from where it is created to where decisions are made, and how it stays correct, secure and explainable on the way. I think of it as six layers plus governance. Sources are the operational systems, like an orders database and SaaS tools such as a payments provider; each fact has one system of record. Ingestion copies data out without hurting those systems, typically log-based CDC for databases and incremental API pulls for SaaS. Storage keeps an immutable raw copy, usually in a lake or lakehouse, so anything can be replayed. Transformation cleans and conforms data, then publishes gold tables with a declared grain. Serving exposes one definition per metric, often through a semantic layer, to dashboards, notebooks and models. Governance runs across all of it: owners, tests, freshness SLAs, lineage and access control. I always start from the consumers' questions and freshness needs, and build the smallest platform that meets them.";

  M.interview = [
    { q: "What is data architecture, and how is it different from data engineering?",
      a: "Data architecture is the blueprint: which layers and stores exist, how data flows between them, which copy is the source of truth for each fact, how fresh each output must be, and the principles for quality, security and ownership. Data engineering builds and operates that blueprint: the pipelines, models, orchestration and monitoring. Data modelling sits inside both and designs the tables themselves. In a small team one person does all three, but the decisions are different in kind: architecture decisions are expensive to reverse.",
      followUp: "Give an example of an architecture decision versus an engineering decision. (Architecture: 'all analytics reads from gold through a semantic layer' or 'raw is immutable'. Engineering: how a specific dbt model is incrementally materialised.)" },
    { q: "Walk me through the layers of a modern data platform.",
      a: "Sources, the operational systems and SaaS tools where data is born. Ingestion, which copies data out with CDC, API pulls, files or streams. Storage, usually a lake or lakehouse holding an immutable raw layer, plus warehouse tables. Transformation, which builds clean, conformed tables and then gold marts at an explicit grain. Serving, through gold tables, a semantic layer, extracts or data APIs. Consumption by BI, analysts, ML and apps. Governance crosses all of them: catalog, ownership, tests, lineage, access and privacy.",
      followUp: "Where does a semantic layer sit and what problem does it solve? (Serving; one governed definition per metric so every tool computes 'revenue' the same way.)" },
    { q: "Why not just run reports on the production database?",
      a: "Production is an OLTP system built for small, fast transactions on current state. Analytics queries scan large ranges and join across systems, so they compete with customers for CPU, memory and disk and can slow checkout. Production also lacks history, since updates overwrite rows, and lacks other sources such as payments or CRM. So we copy data out with CDC or a replica, keep history in the platform, and run analytics on separate compute. A read replica is an acceptable first step for a small company.",
      followUp: "What does CDC give you that a nightly SELECT does not? (Deletes, every intermediate state, ordering, low load on the source, and minutes-level freshness.)" },
    { q: "Batch or streaming: how do you decide?",
      a: "From the freshness the decision actually needs and the cost of getting there. If people act on the number once a day, daily or hourly batch is simpler, cheaper and easier to backfill. If a decision is automated or time-critical, like fraud scoring or live delivery ETAs, streaming earns its cost. Many platforms mix both: CDC streams into raw continuously, and models run on a schedule. I set freshness per data product and write it down as an SLA.",
      followUp: "What new problems appear with streaming? (Late and out-of-order events, state, exactly-once claims, harder debugging and backfills, 24x7 on-call.)" },
    { q: "Two dashboards show different revenue for the same day. How do you approach it?",
      a: "I first compare definitions, not data: what each counts (gross or net, which statuses, which currency and time zone). Lineage tells me which tables and logic each uses. Usually both are correct for different meanings. The fix is governance: agree one definition of net revenue with its owner, publish it once in gold or the semantic layer, rename the other metric, and add a reconciliation test against the source or finance system. If the definitions match, I look for data issues such as duplicates, late data or a schema change.",
      followUp: "How do you stop it happening again? (Single metric definitions with owners, dashboards built only on certified metrics, and a review step for new metrics.)",
      trap: "Trap: diving into SQL first. Senior answers start with definitions and ownership, because that is where most mismatches come from." }
  ];
})();
