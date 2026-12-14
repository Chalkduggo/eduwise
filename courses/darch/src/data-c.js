/* ===== Module 1 steps 1-9 (part C). t is computed from ms and at. ===== */
(function () {
  var S = window.COURSE.modules.a1.steps, MIN = 60000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 1, from: "customer", to: "app", type: "req", at: 0, ms: 45, info: "POST /orders · ₹642 · Kolkata",
    caption: "A customer in Kolkata orders dinner for ₹642. The phone sends the order to the company's orders service.",
    why: "This is where the data is born. Everything the Head of Ops sees tomorrow morning starts as this one request, so its fields decide what can be reported later.",
    deep: "Data architecture starts at the source system (the operational app that creates the data). Fields the app never captures, such as which promo banner the customer tapped, can never appear in a report. That is why data architects review new app features: 'if you will want to measure it, capture it here, with a clear meaning'.",
    say: "I start from the sources: what data is created, by which system, and with what meaning, because no layer downstream can add facts that were never captured.",
    tip: "Layer: SOURCES. The order is created by the app.",
    decode: {
      parts: [{ name: "Layer", share: 30, fields: [
        f("Architecture layer", "Sources", "Operational systems that run the business. Built for customers, not for reports.")
      ] }, { name: "The request", share: 45, fields: [
        f("Order total", "₹642", "What the customer will pay. Not yet what the company earns: refunds and fees come later.", true),
        f("City", "Kolkata", "A field reports will group by. Its spelling and meaning must be consistent ('Kolkata' vs 'Calcutta').", true),
        f("Client time", "19:42:00 IST", "The time on the phone. The server time is more trustworthy for reporting.", true)
      ] }, { name: "Cost", share: 25, fields: [
        f("Network", "about 45 ms", "Phone to data centre.", true)
      ] }],
      raw: "POST /v2/orders HTTP/1.1\nHost: api.fooddelivery.example\nAuthorization: Bearer eyJhbGciOi...\nContent-Type: application/json\n\n{ \"restaurant_id\": \"r_5521\", \"items\": [ {\"sku\": \"biryani-chk\", \"qty\": 2} ],\n  \"delivery_city\": \"Kolkata\", \"promo_code\": null, \"total_inr\": 642 }"
    }
  });

  S.push({
    n: 2, from: "app", to: "oltp", type: "write", ms: 3, info: "INSERT order 88213 · COMMIT",
    caption: "The orders service writes order 88213 into the orders database in one transaction and commits it.",
    why: "This database is the system of record for orders: the one copy that is the truth. Every other copy you will see today is derived from it and must agree with it.",
    deep: "An OLTP database (online transaction processing) is tuned for many small, fast, safe writes: row storage, indexes, locks and a write-ahead log (WAL, the file where every change is written first so it survives a crash). It keeps the current state, not always the history: if the status later changes from 'placed' to 'delivered', the old value is overwritten. That is one reason the data platform keeps its own history.",
    say: "Each fact has exactly one system of record. Downstream copies are derived and reconcilable back to it.",
    tip: "System of record: the orders DB owns 'order 88213 exists'.",
    decode: {
      parts: [{ name: "Layer", share: 30, fields: [
        f("Layer", "Sources · OLTP", "Run the business: small, fast, transactional."),
        f("Role", "System of record", "The authoritative copy of each order.")
      ] }, { name: "The write", share: 45, fields: [
        f("Table", "orders", "One row per order. Current state only.", true),
        f("Status", "placed", "Will change to 'delivered' at 20:31. The row is updated in place.", true),
        f("created_at", "server clock, UTC", "Store times in UTC and convert for display, or 'yesterday' means different things to different reports.")
      ] }, { name: "Cost", share: 25, fields: [
        f("Time in DB", "about 3 ms", "Typical indexed insert with commit.", true)
      ] }],
      raw: "BEGIN;\nINSERT INTO orders (order_id, customer_id, restaurant_id, city, total_inr, status, created_at)\nVALUES (88213, 'c_40219', 'r_5521', 'Kolkata', 642, 'placed', '2026-11-18 14:12:00+00');\nCOMMIT;\n-- WAL record written and flushed before COMMIT returns"
    }
  });

  S.push({
    n: 3, from: "app", to: "pay", type: "req", ms: 380, info: "Charge ₹642 · idempotency key ord-88213",
    caption: "The app asks an outside payments provider to charge ₹642, using the order id as an idempotency key so a retry cannot charge twice.",
    why: "Money data lives in a system the company does not own. A data architecture must plan for sources reached only through someone else's API, with their limits and their field names.",
    deep: "Third-party SaaS sources (payments, CRM, marketing, support tools) cannot be queried with SQL or read through CDC. You get data through their API (application programming interface), webhooks (they call you when something happens) or scheduled exports. Each has rate limits, pagination and its own schema that can change. An idempotency key (a unique id sent with a request so repeating it has no extra effect) is the app-side habit that also makes pipelines safe to retry.",
    say: "Half the sources in a real platform are SaaS APIs, so I plan for rate limits, schema drift and late-arriving records, not just database tables.",
    tip: "Second source: a SaaS API the company does not own.",
    decode: {
      parts: [{ name: "Layer", share: 30, fields: [
        f("Layer", "Sources · SaaS", "Outside system, reached only through its API.")
      ] }, { name: "The request", share: 45, fields: [
        f("Amount", "64200 (paise)", "Many payment APIs use the smallest currency unit. ₹642 = 64,200 paise. Units are a classic source of 100x errors.", true),
        f("Idempotency key", "ord-88213", "Same key twice = one charge. Retries are safe.", true)
      ] }, { name: "Cost", share: 25, fields: [
        f("Round trip", "about 380 ms", "Outside network call plus bank checks.", true)
      ] }],
      raw: "POST /v1/charges HTTP/1.1\nHost: api.payments.example\nIdempotency-Key: ord-88213\nAuthorization: Bearer sk_live_...   (secret key, never in logs)\n\namount=64200&currency=inr&metadata[order_id]=88213&method=upi"
    }
  });

  S.push({
    n: 4, from: "pay", to: "app", type: "resp", ms: 20, info: "captured · pay_8Qd3 · 64,200 paise",
    caption: "The provider confirms the payment was captured and returns its own id, pay_8Qd3, with the order id stored in its metadata.",
    why: "Now one order exists in two systems with two ids. The data platform will need a join key to put them back together, and here it is: metadata.order_id.",
    deep: "Joining data across systems needs a shared key. If the app had not passed order_id into the payment's metadata, analysts would have to match on amount and time, which breaks for two ₹642 orders in the same minute. Designing these keys early is a cheap architecture decision with a big payoff.",
    say: "I make sure cross-system join keys exist at the source; matching on amount and timestamp is a reconciliation nightmare.",
    tip: "Two systems, two ids, one join key.",
    decode: {
      parts: [{ name: "Response", share: 60, fields: [
        f("Payment id", "pay_8Qd3", "The provider's own primary key.", true),
        f("metadata.order_id", "88213", "The join key back to the orders database. Without it, reconciliation is guesswork.", true),
        f("Status", "captured", "Money taken. Refunds arrive later as a separate event.", true)
      ] }, { name: "Why it matters", share: 40, fields: [
        f("Data lesson", "Same order, two systems", "The platform must combine them; neither alone gives net revenue.")
      ] }],
      raw: "HTTP/1.1 200 OK\n{ \"id\": \"pay_8Qd3\", \"amount\": 64200, \"currency\": \"inr\",\n  \"status\": \"captured\", \"refunded\": 0,\n  \"created\": 1795529532, \"metadata\": { \"order_id\": \"88213\" } }"
    }
  });

  S.push({
    n: 5, from: "oltp", to: "ingest", type: "hit", at: 2000, ms: 1800, info: "CDC: insert event read from the WAL · lag 1.8 s",
    caption: "About two seconds later, the ingestion tool reads the new order from the database's change log, not from the table, and passes it on as a change event.",
    why: "Reading the log captures every insert, update and delete, in order, without running heavy queries against the database customers are using.",
    deep: "CDC (change data capture) tools such as Debezium, or managed connectors in Fivetran, Airbyte, AWS DMS and others, read the database's replication log (PostgreSQL's WAL, MySQL's binlog). Each change becomes an event with 'before' and 'after' values and an operation code. Compared with a nightly SELECT, CDC catches deletes, keeps intermediate states (placed, then delivered) and adds almost no load. The cost: more setup, a replication slot to monitor, and events that can arrive more than once, which the clean layer must handle.",
    say: "For relational sources I prefer log-based CDC: complete, ordered, low impact on production, at the cost of handling at-least-once delivery downstream.",
    tip: "Layer: INGESTION. CDC reads the log, not the table.",
    predict: { question: "Analysts need every order, including ones later cancelled or deleted. Which way of copying from the orders DB gives that without slowing down customers?",
      options: ["Run SELECT * FROM orders on the primary every 5 minutes", "Read the database's change log (CDC) and land each change event", "Copy only orders where status = 'delivered' once a night"], answer: 1,
      explain: "Polling the primary adds load and misses deletes and in-between states. A nightly filtered copy loses cancellations entirely. CDC reads the log the database already writes, so it sees every change in order and barely touches production." },
    decode: {
      parts: [{ name: "Layer", share: 25, fields: [
        f("Layer", "Ingestion · CDC", "Copies changes out of the source as they happen.")
      ] }, { name: "The change event", share: 50, fields: [
        f("op", "c (create)", "u = update, d = delete. Deletes are what nightly SELECTs miss.", true),
        f("before / after", "null / the new row", "For updates you see both values, so history is kept.", true),
        f("source.lsn", "0/1A3F2C8", "Position in the WAL. Lets ingestion resume exactly where it stopped.", true)
      ] }, { name: "Freshness", share: 25, fields: [
        f("Lag", "about 1.8 s", "Time from commit to event. Watch it: growing lag means ingestion is falling behind.", true)
      ] }],
      raw: "{ \"op\": \"c\", \"ts_ms\": 1795529522800,\n  \"source\": { \"db\": \"orders\", \"table\": \"orders\", \"lsn\": \"0/1A3F2C8\" },\n  \"before\": null,\n  \"after\": { \"order_id\": 88213, \"customer_id\": \"c_40219\", \"city\": \"Kolkata\",\n             \"total_inr\": 642, \"status\": \"placed\",\n             \"created_at\": \"2026-11-18T14:12:00Z\" } }"
    }
  });

  S.push({
    n: 6, from: "ingest", to: "pay", type: "req", at: 18 * MIN, ms: 2400, info: "20:00 hourly pull: GET /charges updated since 19:00 · 1,840 rows",
    caption: "At 20:00 the ingestion tool calls the payments API and asks only for charges created or changed since its last run at 19:00.",
    why: "An incremental pull, driven by a saved cursor, moves only new data. Re-reading everything each hour would hit rate limits and cost far more.",
    deep: "Incremental loading keeps a high-water mark (the largest updated_at or id already loaded) and asks for records after it. Safe pipelines overlap the window slightly, for example from 18:55, because records can arrive late, and then remove the duplicates in the clean layer. The pull must page through results and back off when the API says 'too many requests' (HTTP 429).",
    say: "API sources get incremental pulls with a stored cursor, a small overlap window for late records, pagination and back-off; duplicates are removed downstream.",
    tip: "Incremental API pull with a cursor.",
    decode: {
      parts: [{ name: "Layer", share: 25, fields: [
        f("Layer", "Ingestion · API pull", "Batch, hourly, incremental.")
      ] }, { name: "The pull", share: 50, fields: [
        f("Cursor", "updated ≥ 18:55", "Last run's high-water mark minus a 5-minute overlap for late records.", true),
        f("Pages", "19 pages × 100", "APIs return results in pages; the tool follows the 'next' link.", true),
        f("Rows", "1,840", "New or changed charges this hour, including refunds of older orders.", true)
      ] }, { name: "Limits", share: 25, fields: [
        f("Rate limit", "E.G. 100 requests/s", "Exceed it and the API answers 429. Check the provider's current limits.", true)
      ] }],
      raw: "GET /v1/charges?updated[gte]=1795527900&limit=100&starting_after=pay_8Pz1 HTTP/1.1\nHost: api.payments.example\nAuthorization: Bearer rk_live_...   (read-only key)\n\n→ 200 OK  { \"data\": [ ... 100 charges ... ], \"has_more\": true }"
    }
  });

  S.push({
    n: 7, from: "ingest", to: "lake", type: "write", ms: 4000, info: "Land as-is: raw/orders + raw/payments, dt=2026-11-18",
    caption: "Both feeds are written unchanged into the raw zone of the data lake, as files in folders named by date.",
    why: "Raw is kept exactly as it arrived and never edited. If any later step has a bug, you fix the logic and rebuild from here instead of asking the sources again.",
    deep: "A data lake is cheap object storage (Amazon S3, Azure Data Lake Storage, Google Cloud Storage) holding files. Raw data is often saved as Parquet (a compressed, column-oriented file format) or as the original JSON. Partitioning by date (folders like dt=2026-11-18) lets later jobs read only the days they need. This layer is also called bronze or landing. It is append-only: corrections arrive as new records, not edits.",
    say: "The raw layer is immutable and partitioned; it is my replay button and my audit trail.",
    tip: "Layer: STORAGE · raw. Append-only, never edited.",
    decode: {
      parts: [{ name: "Layer", share: 25, fields: [
        f("Layer", "Storage · raw (bronze)", "Untouched copy of what each source sent.")
      ] }, { name: "The files", share: 50, fields: [
        f("Path", "raw/orders/dt=2026-11-18/", "Folder per day = a partition. Queries for one day skip all other folders.", true),
        f("Format", "Parquet", "Columnar and compressed: E.G. 5 to 10 times smaller than CSV.", true),
        f("Extra columns", "_ingested_at, _source", "Added by ingestion so you know when and from where each row came.")
      ] }, { name: "Rules", share: 25, fields: [
        f("Edits", "Never", "Bad data stays here; it is fixed in the clean layer.")
      ] }],
      raw: "s3://acme-data-raw/orders/dt=2026-11-18/part-0007.parquet      14.2 MB\ns3://acme-data-raw/orders/dt=2026-11-18/part-0008.parquet      13.9 MB\ns3://acme-data-raw/payments/dt=2026-11-18/hour=20/page-001.json  0.3 MB\n...\n(bucket name is an example)"
    }
  });

  S.push({
    n: 8, from: "lake", to: "transform", type: "req", at: 78 * MIN, ms: 30000, info: "21:00 run: read raw files added since the last run",
    caption: "At 21:00 the hourly transform job starts. It reads only the raw files that arrived since its previous run.",
    why: "Transformation is a separate step on a schedule (or triggered by new data), so it can be tested, rerun and monitored on its own, apart from ingestion.",
    deep: "This is ELT (extract, load, then transform inside the platform) rather than ETL (transform before loading). ELT keeps raw data available and uses the warehouse's own compute. An orchestrator (Airflow, Dagster, or the platform's scheduler) runs jobs in dependency order and retries failures. dbt is a common tool for writing these transformations as version-controlled SQL models with tests.",
    say: "I separate ingestion from transformation and run models incrementally under an orchestrator, so each can fail, retry and be tested on its own.",
    tip: "Layer: TRANSFORMATION starts. ELT, incremental.",
    decode: {
      parts: [{ name: "Layer", share: 25, fields: [
        f("Layer", "Transformation", "Turns raw records into clean, combined, trustworthy tables.")
      ] }, { name: "The job", share: 50, fields: [
        f("Pattern", "ELT", "Load raw first, transform inside the platform. Raw stays for replay."),
        f("Input", "new files since 20:00", "Incremental: E.G. 1 hour of data, not the whole history.", true),
        f("Schedule", "hourly at :00", "Freshness for this dashboard is 'within about an hour', which the business agreed to.", true)
      ] }, { name: "Cost", share: 25, fields: [
        f("Read time", "about 30 s", "Scanning a few hundred MB of Parquet.", true)
      ] }],
      raw: "[21:00:00] orchestrator  run hourly_orders  trigger=schedule\n[21:00:01] task stg_orders        reading raw/orders/dt=2026-11-18 (files 0007-0008)\n[21:00:01] task stg_payments      reading raw/payments/dt=2026-11-18/hour=20\n[21:00:31] read 142,880 rows (288 MB)"
    }
  });

  S.push({
    n: 9, from: "transform", to: "wh", type: "write", ms: 90000, info: "clean.orders: dedupe, fix types, join payment",
    caption: "The job removes duplicate events, converts paise to rupees and UTC to IST dates, keeps the latest status of each order, and joins each order to its payment.",
    why: "This is where messy facts become consistent ones. Order 88213 arrived twice in raw (a CDC retry); the clean layer keeps exactly one.",
    deep: "The clean layer (silver, staging or conformed) applies the rules that every use shares: deduplicate by a business key, cast types, standardise units, time zones and spellings, and conform keys across sources so orders and payments line up. It does not yet decide business metrics such as 'net revenue'; that is the gold layer's job.",
    say: "Silver is where I make records correct and consistent: deduplicated on the business key, typed, unit-normalised and conformed, but not yet aggregated.",
    tip: "Layer: clean (silver). One row per order, latest state.",
    predict: { question: "Raw holds order 88213 twice because the CDC tool replayed one event after a restart. If the clean step simply copies raw, what does tomorrow's dashboard show for this order?",
      options: ["₹642, because the warehouse ignores duplicates automatically", "₹1,284: the order is counted twice and Kolkata revenue is overstated", "Nothing: duplicate rows are rejected by the lake"], answer: 1,
      explain: "Nothing downstream removes duplicates unless you tell it to. CDC and API pulls are usually 'at least once', so the clean layer must deduplicate on the business key (order_id, keeping the latest change). A uniqueness test then proves it." },
    decode: {
      parts: [{ name: "Layer", share: 20, fields: [
        f("Layer", "Clean (silver)", "Correct and consistent, not yet business metrics.")
      ] }, { name: "Rules applied", share: 60, fields: [
        f("Deduplicate", "1 row per order_id", "Keep the latest event by WAL position.", true),
        f("Units", "64200 paise → ₹642", "One unit everywhere downstream.", true),
        f("Time zone", "14:12 UTC → 18 Nov IST", "'Yesterday' is the business day in India.", true),
        f("Join", "orders ⋈ payments on order_id", "Uses the join key designed in step 4.")
      ] }, { name: "Cost", share: 20, fields: [
        f("Run time", "about 90 s", "Incremental merge of the last hour.", true)
      ] }],
      raw: "-- models/clean/orders.sql (simplified)\nWITH latest AS (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY _lsn DESC) AS rn\n  FROM raw.orders_cdc\n)\nSELECT o.order_id, o.city,\n       DATE(o.created_at AT TIME ZONE 'Asia/Kolkata') AS order_date_ist,\n       o.status, p.amount / 100.0 AS captured_inr, p.refunded / 100.0 AS refunded_inr\nFROM latest o\nLEFT JOIN raw.payments p ON p.order_id = o.order_id\nWHERE o.rn = 1;"
    }
  });
})();
