/* ===== Session 1.1 steps 9-16 (part D) ===== */
(function () {
  var S = window.COURSE.modules.f1.steps, H = 3600000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 9, from: "app", to: "dbms", type: "write", ms: 1, info: "BEGIN · UPDATE stock · INSERT order · COMMIT",
    caption: "The app opens a connection to the PostgreSQL server on port 5432 and sends one transaction: take one pair out of stock, save the order, save the payment, commit.",
    why: "The DBMS, not the app, decides how to run this safely. The app only says what it wants in SQL; the DBMS parses it, plans it, locks the right row and runs it.",
    deep: "Inside the DBMS the statement passes through a parser (checks the SQL is valid and turns it into a tree), a planner or optimizer (picks the fastest way, for example 'use the index on sku' instead of reading every row), and an executor (does the work), which asks the storage manager for the data pages it needs. A page is the fixed-size block a database reads and writes, 8 KB in PostgreSQL. The UPDATE ... WHERE stock > 0 takes a row lock (a marker that makes a second writer of the same row wait). Session 1.3 opens this box fully.",
    say: "The conditional UPDATE plus a row lock makes overselling impossible without any locking code in the app.",
    tip: "Database type: relational. SQL in, parse, plan, execute, lock.",
    predict: { question: "Two shoppers pay for the last pair of SHOE-42 size 8 in the same millisecond. Both transactions run this same UPDATE. What does the DBMS do?",
      options: ["Both succeed and stock becomes −1", "The first locks the row and succeeds; the second waits, then sees stock = 0, its UPDATE changes 0 rows, and the app shows 'sold out'", "The database crashes because of the conflict"], answer: 1,
      explain: "This is concurrency control. The second transaction waits for the first one's row lock, then re-checks WHERE stock > 0 against the new value and matches nothing. No oversell, no crash. A shared file has none of this, which you will see in the 'Files instead of a DBMS' replay and in the lab." },
    decode: {
      parts: [{ name: "Connection", share: 25, fields: [
        f("Server", "db-primary:5432", "5432 is PostgreSQL's default TCP port. MySQL's is 3306.", true),
        f("Client", "app server, user shop_app", "The app logs in as a role that may only touch shop tables (least privilege, Session 1.6).", true)
      ] }, { name: "Inside the DBMS", share: 45, fields: [
        f("Parse", "SQL text → tree", "Syntax check: is this valid SQL, do these tables exist?"),
        f("Plan", "Index Scan on stock_pkey", "Optimizer chooses to jump to the one row via an index instead of reading the whole table.", true),
        f("Execute", "lock row, update, insert", "Does the work; a second writer of the same row waits here.")
      ] }, { name: "Result", share: 30, fields: [
        f("UPDATE", "1 row", "1 = we got the pair. 0 would mean sold out: the app rolls back and tells the shopper.", true),
        f("Time in DB", "about 1 ms so far", "Before the commit is flushed to disk.", true)
      ] }],
      raw: "BEGIN;\nUPDATE stock SET qty = qty - 1\n WHERE sku = 'SHOE-42' AND size = 8 AND qty > 0;   -- UPDATE 1\nINSERT INTO orders (order_id, user_id, total_inr, status)\n VALUES (50213, 8841, 3499, 'paid');\nINSERT INTO payments (order_id, ref, amount_inr)\n VALUES (50213, 'pay_Q8xT2', 3499);\nCOMMIT;"
    }
  });

  S.push({
    n: 10, from: "dbms", to: "disk", type: "write", ms: 2, info: "WAL record flushed (fsync) · pages changed in memory",
    caption: "On COMMIT, PostgreSQL writes a short description of all the changes to its write-ahead log on disk and waits for the disk to confirm. The table pages themselves are updated in memory and written out later.",
    why: "Writing one small log entry in order is far faster than rewriting scattered table pages, and it is enough to rebuild the change after a crash. This is how 'confirmed' can mean 'will survive a power cut'.",
    deep: "WAL (write-ahead log) is a file where every change is recorded before it is applied to the main data files. fsync is the operating-system call that forces data from memory caches onto the physical disk. Changed pages wait in the buffer cache (the DBMS's own memory area holding recently used pages) and a checkpoint (a periodic process) writes them to the data files later. After a crash, the DBMS replays the WAL from the last checkpoint: that is crash recovery. Tables really are just files: in PostgreSQL each table is one or more files under the data directory, split into 8 KB pages. Session 1.3 animates this.",
    say: "Durability comes from the WAL flush at commit, not from writing the table; recovery replays the log.",
    tip: "Durable on commit: log first, data pages later.",
    decode: {
      parts: [{ name: "Write-ahead log", share: 45, fields: [
        f("WAL record", "about 400 bytes", "Describes the stock update, two inserts and the commit.", true),
        f("fsync", "about 0.5 to 2 ms on SSD", "Wait until the disk really has it. This is most of the commit time.", true)
      ] }, { name: "Data files", share: 35, fields: [
        f("Table file", "base/16384/16402", "The orders table is a file on disk. Numbers are internal ids.", true),
        f("Page", "8 KB block", "The unit the DBMS reads and writes. One page holds many rows.")
      ] }, { name: "If power fails now", share: 20, fields: [
        f("Recovery", "replay WAL", "On restart the change is re-applied from the log. Nothing confirmed is lost.")
      ] }],
      raw: "-- what you can see from psql:\nSELECT pg_relation_filepath('orders');   →  base/16384/16402\nSHOW wal_level;                            →  replica\nSHOW block_size;                           →  8192"
    }
  });

  S.push({
    n: 11, from: "dbms", to: "app", type: "resp", ms: 0.5, info: "COMMIT ok · order 50213 saved",
    caption: "The DBMS replies 'COMMIT'. The order now exists, stock is 0 for size 8, and the payment is recorded, all at once.",
    why: "Only now may the app tell the shopper 'confirmed'. Telling them before COMMIT returns would risk confirming an order that a crash then erases.",
    deep: "Total database time for the checkout was about 3 ms. Most of the shopper's wait is the phone network, not the database. Response time inside a DB is usually measured as latency percentiles: p50 (half of requests are faster) and p99 (99 percent are faster). p99 matters because at 400 orders a second, 1 percent is 4 unhappy shoppers every second.",
    say: "I watch p99 latency on checkout queries, not the average; the tail is what users feel.",
    tip: "Commit confirmed. Now, and only now, tell the shopper.",
    decode: {
      parts: [{ name: "Reply", share: 55, fields: [
        f("Status", "COMMIT", "All statements in the transaction are now permanent."),
        f("order_id", "50213", "Generated by the database, unique.", true)
      ] }, { name: "Timing", share: 45, fields: [
        f("DB time", "about 3 ms total", "Parse, plan, lock, write, WAL flush.", true),
        f("p99 target", "under 50 ms", "A sensible goal for a checkout query.", true)
      ] }],
      raw: "COMMIT\n-- the app's driver sees: success, 1 row updated, 2 rows inserted"
    }
  });

  S.push({
    n: 12, from: "app", to: "shopper", type: "resp", ms: 45, info: "Order confirmed · 50213",
    caption: "The shopper sees 'Order confirmed'. The app also deletes the cart from the key-value store, since it has become an order.",
    why: "The two stores had different jobs: the cart was a disposable draft, the order is the permanent record. Notice we never had to keep them perfectly in sync.",
    deep: "That is the end of the OLTP (online transaction processing) part: many small, fast, concurrent reads and writes on current data, served to users in real time. In a busy shop thousands of these run every second, each touching a few rows through indexes.",
    say: "OLTP: short, indexed, concurrent transactions where latency and correctness are everything.",
    tip: "OLTP done: small, fast, correct, concurrent.",
    decode: {
      parts: [{ name: "Response", share: 60, fields: [
        f("HTTP status", "201 Created", "The order was created.", true),
        f("Body", "{ order_id: 50213, status: paid }", "What the phone shows.", true)
      ] }, { name: "Clean-up", share: 40, fields: [
        f("Key-value", "DEL cart:u8841", "Cart no longer needed.", true)
      ] }],
      raw: "HTTP/1.1 201 Created\nContent-Type: application/json\n\n{ \"order_id\": 50213, \"status\": \"paid\", \"eta\": \"3-5 days\" }"
    }
  });

  S.push({
    n: 13, from: "dbms", to: "etl", type: "hit", at: 6 * H + 18 * 60000, ms: 4 * 60000, info: "02:00 · extract yesterday's 120,000 orders",
    caption: "At 2 AM, when the shop is quiet, a scheduled ETL job reads yesterday's orders out of the operational database.",
    why: "Analysts need to ask big questions over years of data. Running those on the live checkout database would slow down shoppers, so the data is copied to a separate analytics store.",
    deep: "ETL means Extract (read from the source), Transform (clean, join, reshape), Load (write to the target). ELT loads raw data first and transforms inside the warehouse. A more modern alternative is CDC (change data capture), which streams every change from the database's log in near real time instead of a nightly batch. The extract usually reads from a replica (a read-only copy of the database, Session 1.5) so the primary is untouched.",
    say: "I keep analytics off the primary: batch ETL from a replica, or CDC from the WAL into the warehouse.",
    tip: "OLTP data copied to the analytics side.",
    decode: {
      parts: [{ name: "Job", share: 50, fields: [
        f("Schedule", "02:00 daily", "Quiet hours, so the extract barely affects shoppers.", true),
        f("Source", "orders, order_items, payments", "Read from a replica in a real setup.", true),
        f("Rows", "120,000 orders", "One day of a mid-size shop.", true)
      ] }, { name: "Transform", share: 50, fields: [
        f("Join + flatten", "one wide row per order item", "Warehouses prefer wide, flat 'fact' rows with descriptive columns.", true),
        f("Clean", "currency, time zone, test orders removed", "So every report uses the same rules.", true)
      ] }],
      raw: "SELECT o.order_id, o.created_at, o.user_id, i.sku, i.size,\n       i.qty, i.price_inr, o.status\n  FROM orders o JOIN order_items i USING (order_id)\n WHERE o.created_at >= current_date - 1\n   AND o.created_at <  current_date;"
    }
  });

  S.push({
    n: 14, from: "etl", to: "wh", type: "hit", ms: 6 * 60000, info: "Load into fact_orders (columnar, compressed)",
    caption: "The job loads the rows into the warehouse table fact_orders, which now holds about 400 million rows from five years.",
    why: "The warehouse stores data column by column, not row by row. All the 'amount' values sit together, compressed. A question about amounts reads only that column.",
    deep: "A row store keeps each record's fields together on a page, which is ideal for 'fetch or change order 50213'. A column store (also called columnar) keeps each column together; similar values compress very well (often 5 to 10 times), and queries read only the columns they name. Warehouses (Snowflake, BigQuery, Amazon Redshift, ClickHouse, Microsoft Fabric Warehouse, Databricks SQL) are column stores built for OLAP (online analytical processing). A star schema (a central fact table of events with dimension tables describing products, customers and dates) is the classic warehouse design: bonus topic later.",
    say: "Warehouses are columnar so scans read only the needed columns, compressed; that is why they beat row stores on aggregates.",
    tip: "Database type: data warehouse (columnar, built for big scans).",
    decode: {
      parts: [{ name: "Database type", share: 35, fields: [
        f("Type", "Data warehouse", "Analytics database: huge scans, few writers, many readers."),
        f("Layout", "column store", "Each column stored separately and compressed.")
      ] }, { name: "The table", share: 40, fields: [
        f("fact_orders", "about 400 M rows, 30 columns", "Five years of order items.", true),
        f("Size", "about 48 GB raw → 6 GB compressed", "Columns of similar values compress well.", true)
      ] }, { name: "Load", share: 25, fields: [
        f("Method", "bulk COPY of a file", "Warehouses load in big batches, not row by row.", true)
      ] }],
      raw: "COPY INTO fact_orders\n  FROM @stage/orders/2026-11-19/\n  FILE_FORMAT = (TYPE = PARQUET);\n-- 120,000 rows loaded"
    }
  });

  S.push({
    n: 15, from: "analyst", to: "wh", type: "req", at: 14 * H + 18 * 60000, ms: 50, info: "Revenue per month, last 24 months",
    caption: "At 10 AM an analyst's dashboard asks: total revenue per month for the last two years.",
    why: "This is the opposite of a checkout: one query that touches about 160 million rows but only two of the 30 columns (date and amount). That shape is what OLAP means.",
    deep: "OLAP queries scan, filter, group and aggregate (SUM, COUNT, AVG) huge numbers of rows, usually read-only, from a few analysts or dashboards. OLTP queries touch a few rows from thousands of concurrent users. The same SQL language serves both, but the engines are tuned in opposite directions. Some products blur the line (HTAP, hybrid transactional and analytical processing, for example TiDB or SingleStore), but most teams still separate them.",
    say: "OLAP is scan-heavy and read-mostly; I measure it in rows scanned and seconds, OLTP in milliseconds and transactions per second.",
    tip: "OLAP: one big scan, few columns, many rows.",
    predict: { question: "The same 24-month revenue query runs on the shop's primary row-store database instead of the warehouse. What happens?",
      options: ["Same speed, SQL is SQL", "Much slower (it reads all 30 columns of 160 M rows) and it competes with checkouts for disk and CPU, so shoppers feel it too", "Faster, because the primary has the freshest data"], answer: 1,
      explain: "A row store must read every column of every row to get two columns, and the primary is busy serving thousands of small checkout transactions. Running analytics on it slows the query and the shop together. That is the 'Analytics on the live database' replay, and the reason step 13 copies data to a column store every night." },
    decode: {
      parts: [{ name: "The query", share: 50, fields: [
        f("Columns read", "created_at, price_inr × qty", "2 or 3 of 30 columns: a column store skips the other 27.", true),
        f("Rows scanned", "about 160 M", "Two years of order items.", true)
      ] }, { name: "OLTP vs OLAP", share: 50, fields: [
        f("Rows per query", "OLTP: 1 to 100 · OLAP: millions+", "The single best way to tell them apart.", true),
        f("Users", "OLTP: thousands · OLAP: tens", "Many shoppers vs a few analysts and dashboards.", true)
      ] }],
      raw: "SELECT date_trunc('month', created_at) AS month,\n       SUM(price_inr * qty)          AS revenue_inr\n  FROM fact_orders\n WHERE created_at >= dateadd(month, -24, current_date)\n   AND status = 'paid'\n GROUP BY 1\n ORDER BY 1;"
    }
  });

  S.push({
    n: 16, from: "wh", to: "analyst", type: "resp", ms: 2100, info: "24 rows in 2.1 s",
    caption: "The warehouse answers with 24 rows, one per month, in about 2 seconds. Our order 50213 is now one of the rows inside November's total.",
    why: "One order, five databases: search found it, the document store described it, the key-value store held the cart, the relational database made it real and safe, and the warehouse turned it into a number for decisions.",
    deep: "The same revenue query on the row-based OLTP database would read every column of every row (all 48 GB): E.G. several minutes, while competing with checkouts. See the Compare tab chart, and the 'Analytics on the live database' replay under What breaks.",
    say: "Each store earned its place by an access pattern; the relational database stays the system of record.",
    tip: "Answer in seconds because only 2 columns were read.",
    decode: {
      parts: [{ name: "Result", share: 50, fields: [
        f("Rows", "24", "One per month.", true),
        f("Nov 2026", "₹41.8 crore so far", "Includes order 50213.", true)
      ] }, { name: "Work done", share: 50, fields: [
        f("Data read", "about 1.6 GB of 6 GB", "Only the needed columns, compressed.", true),
        f("Time", "2.1 s", "Parallel scan across many CPU cores.", true)
      ] }],
      raw: "month      | revenue_inr\n-----------+---------------\n2024-12-01 |   318,402,770\n...        |   ...\n2026-11-01 |   418,005,113   (month to date)\n(24 rows)  Time: 2.1 s"
    }
  });
})();
