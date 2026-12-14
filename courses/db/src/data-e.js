/* ===== Session 1.1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.f1, H = 3600000;

  M.failures = [
    { id: "none", label: "Healthy (right tool per job)", note: "" },
    { id: "files", label: "Files instead of a DBMS", killNodes: ["dbms"],
      note: "Rewind to a shop that keeps orders and stock in CSV files on a shared drive, written directly by the app servers. No DBMS in between.",
      fix: "Fix: put a DBMS between the app and the files. It gives concurrency control (row locks, so the last pair is sold once), transactions (all or nothing), a write-ahead log (crash recovery), indexes and SQL (fast questions), and access control. Move the Load slider: a whole-file lock chokes at about 40 orders a second.",
      patch: {
        9: { predict: null, from: "app", to: "disk", type: "write", info: "Read stock.csv: size 8 has 1 left",
             caption: "App server A opens stock.csv, finds 1 pair left of size 8, and starts writing the order. At the same moment app server B, serving another shopper, reads the same file and also sees 1.",
             why: "A file has no idea two programs are using it. Nothing makes B wait for A.", tip: "Two readers, both see 1 left." },
        10: { from: "app", to: "disk", type: "fail", info: "Both write stock = 0: one pair sold twice",
              caption: "A writes stock = 0 and appends its order line. B does the same. Two orders, one pair of shoes. This is a lost update.",
              why: "Without locks, the second write silently overwrites the first one's view of the world." },
        11: { from: "disk", to: "app", type: "fail", info: "Power cut mid-write: half a line in orders.csv",
              caption: "During the next order the server loses power halfway through writing a line. orders.csv now ends with a broken half row, and stock was already reduced.",
              why: "No transaction and no log: there is no way to know what was half done, or to undo it." },
        12: { type: "fail", info: "Both shoppers told 'confirmed'; one will be refunded",
              caption: "Both shoppers see 'Order confirmed'. Tomorrow support has to cancel one and apologise.", why: "The customer finds the bug before you do." },
        13: { from: "disk", to: "etl", type: "hit", info: "ETL reads 3 GB of CSV; skips broken rows", caption: "The nightly job has to parse the whole file every time and guess what to do with the broken row.", why: "No indexes and no query language: every question means reading everything." },
        15: { from: "analyst", to: "disk", type: "fail", info: "Analyst opens orders.csv: Excel row limit hit",
              caption: "The analyst tries to open the file directly. It has more rows than the spreadsheet can show (Excel stops at 1,048,576), and numbers do not match the warehouse.", why: "Files do not scale to many users, many questions or many rows." },
        16: null
      } },
    { id: "olaponoltp", label: "Analytics on the live database", killNodes: ["etl", "wh"],
      note: "No warehouse yet. To save money, the analyst's revenue dashboard runs directly on the production PostgreSQL database during the day.",
      fix: "Fix: move analytics off the primary. Start with a read replica for reports (cheap, same SQL), and add a columnar warehouse fed by ETL or CDC when scans get big. Also set a statement timeout for reporting users so one query cannot hold the primary hostage.",
      patch: {
        13: null, 14: null,
        15: [
          { from: "analyst", to: "dbms", type: "req", info: "Revenue per month: full scan of 160 M rows on the primary",
            caption: "At 10 AM, peak shopping time, the dashboard sends the revenue query to the live database. With no column store, it must read every column of every row.",
            why: "A row store has to read whole rows even when the query needs two columns: E.G. about 48 GB from disk.", tip: "OLAP query sent to the OLTP database." },
          { from: "dbms", to: "app", type: "fail", info: "Checkout p99: 8 ms → 1.4 s",
            caption: "The scan floods the disk and buffer cache. Checkout transactions now wait behind it: p99 goes from 8 ms to 1.4 seconds.",
            why: "OLTP and OLAP compete for the same disk, memory and CPU. The big scan also pushes hot checkout pages out of memory." },
          { from: "app", to: "shopper", type: "fail", info: "Payment page spins · 3% of carts abandoned",
            caption: "Shoppers see a spinning Pay button. Some give up.", why: "An internal report has cost real sales. E.G. 3% of 400 orders/s is 12 lost orders every second." }
        ],
        16: { from: "dbms", to: "analyst", type: "resp", ms: 6 * 60000, info: "24 rows after 6 min", caption: "The dashboard finally loads after about 6 minutes.", why: "Slow for the analyst AND harmful to shoppers: the worst of both." }
      } },
    { id: "kvonly", label: "Key-value store as the only copy", killNodes: ["kv"],
      note: "A team stores carts AND confirmed orders only in Redis, with persistence turned off, because 'it is so fast'. The key-value server restarts after a memory upgrade.",
      fix: "Fix: the system of record for money lives in a durable, transactional database. Use the key-value store for data you can rebuild or afford to lose (cache, carts, sessions), or turn on persistence and replication knowingly (Prompt 5, Sessions 4 and 6).",
      patch: {
        7: { type: "write", info: "HSET cart:u8841 ... (memory only, no persistence)", caption: "The cart is written to RAM only.", why: "Fast, but nothing is on disk." },
        9: { predict: null, from: "app", to: "kv", type: "write", info: "SET order:50213 {...} (memory only)", caption: "The checkout writes the order and stock change into the key-value store, not a relational database.", why: "It is fast, but there is no transaction across keys here and nothing is on disk.", tip: "Order stored in RAM only." },
        10: { from: "app", to: "kv", type: "fail", info: "Key-value server restarts: all keys gone",
              caption: "That night the key-value server restarts after a memory upgrade. Memory is cleared and, with persistence off, every cart and every order stored there is gone.",
              why: "RAM forgets on restart. Speed came from not writing to disk, and that is exactly what was lost." },
        11: { from: "kv", to: "app", type: "fail", info: "Order 50213 not found; payment was taken", caption: "Next morning the shopper asks about delivery. The shop has no record of the order, but the bank shows ₹3,499 paid.", why: "Money without a durable record: the worst kind of data loss." },
        13: null, 14: null, 15: null, 16: null,
        12: { type: "fail", info: "Support ticket: 'paid but no order'", caption: "Support now has to match payments to shoppers by hand.", why: "Choosing a store by speed alone ignores the cost of loss." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "For each, say data, database or DBMS: (a) 'Order 50213, ₹3,499, paid', (b) PostgreSQL, (c) the shop's collection of orders, stock and payment tables, (d) MongoDB, (e) the number 8 meaning shoe size.",
      hint1: "Data = facts. Database = the organised collection. DBMS = the software.",
      hint2: "A product name you can download and install is software.",
      solution: "a data · b DBMS · c database · d DBMS · e data (with context it becomes information).",
      why: "People mix 'database' and 'DBMS' all the time. Interviewers notice when you do not." },
    { level: "Easy", task: "Label each query OLTP or OLAP: (a) show my last 5 orders, (b) average basket size by city for 2025, (c) reserve seat 14C, (d) count daily active users for 3 years, (e) update my delivery address.",
      hint1: "How many rows does each touch?",
      hint2: "OLAP summarises many rows; OLTP reads or changes a few.",
      solution: "a OLTP · b OLAP · c OLTP · d OLAP · e OLTP.",
      why: "The rows-per-query test works every time." },
    { level: "Medium", task: "A streaming service needs: user accounts and subscriptions, 'continue watching' position updated every 10 seconds, title search with typos, 'viewers who watched X also watched Y', and a monthly churn report. Pick a database type for each and give one reason.",
      hint1: "Think about access pattern and cost of loss for each.",
      hint2: "One of them is about relationships between things; one is a big scan.",
      solution: "Accounts and subscriptions: relational (money, strict rules, transactions). Continue-watching position: key-value (tiny, very frequent writes, keyed by user and title; losing a few seconds is fine). Search with typos: search engine (fuzzy text, ranking). Also-watched: graph database, or precomputed results from the warehouse (relationships between viewers and titles). Churn report: data warehouse (scan of all subscriptions over time).",
      why: "This is exactly how a system-design interviewer probes database choice: one reason per store, tied to access pattern." },
    { level: "Interview", task: "An interviewer says: 'NoSQL is faster and scales better than SQL, so new apps should use NoSQL.' Respond in 4 or 5 sentences.",
      hint1: "Is NoSQL one thing?",
      hint2: "Name what relational databases give you that some NoSQL stores trade away, and give an example of each scaling.",
      solution: "NoSQL is not one thing: document, key-value, wide-column and graph stores make very different trade-offs. Several of them scale writes horizontally by giving up joins, multi-record transactions or strict schemas, which is great when the access pattern is simple and known. Relational databases also scale: read replicas, partitioning, and distributed SQL systems like CockroachDB or Spanner. For most new apps with orders, users and money, I would start with PostgreSQL and add a specialist store when a measured need appears. The right question is the access pattern and consistency need, not SQL vs NoSQL.",
      why: "The trap is agreeing. A strong answer reframes it around trade-offs." },
    { level: "Debug", task: "A shop keeps stock in a JSON file. Each app server does: read file, if stock > 0 then stock = stock − 1, write file. On sale day they oversold 37 items. Find the bug and give two fixes, one without a DBMS and one with.",
      hint1: "What happens if two servers do 'read' before either does 'write'?",
      hint2: "Without a DBMS you need something that forces turns. With a DBMS, one SQL statement can check and change atomically.",
      solution: "Race condition (lost update): two servers read stock = 1, both decide to sell, both write 0. Without a DBMS: an exclusive file lock around read-check-write (correct but slow, one writer at a time, and breaks across machines on many network drives). With a DBMS: UPDATE stock SET qty = qty − 1 WHERE sku = ? AND qty > 0; and check that 1 row changed. The row lock and the WHERE re-check make it safe at thousands per second.",
      why: "Concurrency bugs are invisible in testing with one user. You will reproduce this one in the lab." },
    { level: "Mini-project", task: "Mini-project 1.1 · Database map for a ride-hailing app. Write a one-page design (text or a drawing) for a ride-hailing app's data. Acceptance criteria: (1) at least 6 kinds of data listed (riders, drivers, trips, payments, live driver locations, trip history analytics, plus any you add); (2) for each, a database type and a one-line reason using access pattern and cost of loss; (3) mark which store is the system of record for money; (4) mark each workload OLTP or OLAP; (5) one sentence on what you would NOT add yet, and why. Send it in chat for review; Session 1.2 will turn its relational part into an ER diagram.",
      hint1: "Live driver locations: very frequent writes, only the latest value matters, and 'find drivers near me' is a geo query.",
      hint2: "Trips and payments are money: strict and transactional. 'Earnings per city per week' is a scan.",
      solution: "A good answer: riders, drivers, trips, payments → relational (transactions, rules, system of record for money; OLTP). Live driver locations → key-value with geo commands (Redis GEO) or a geo index; latest value only; loss of a few seconds is fine; OLTP. Trip GPS traces → time-series or wide-column (huge append-only, by trip and time). Search for places → search engine. Earnings and demand reports → warehouse (OLAP) fed by CDC. Not yet: a graph database (no relationship-heavy query yet) or a vector database (no AI feature yet).",
      why: "This is Prompt 6's scenario drill in miniature. Doing it now lets you see how your answers sharpen by the end of the course." }
  ];

  M.mistakes = [
    { m: "Saying 'database' when you mean 'DBMS' (or the other way round).", fix: "PostgreSQL is a DBMS. 'shop_prod' running inside it is a database. Precise words sound senior." },
    { m: "Thinking a database is 'where files are kept'.", fix: "The files are the least interesting part. The value is the management: concurrency, durability, queries, security." },
    { m: "Treating SQL vs NoSQL as good vs bad.", fix: "They are families of data models with different trade-offs. Choose by access pattern, consistency need and cost of loss." },
    { m: "Running heavy reports on the live OLTP database.", fix: "Use a replica for light reporting and a warehouse for big scans. Add a statement timeout for report users." },
    { m: "Using a cache or in-memory store as the only copy of important data.", fix: "Keep a durable system of record. A cache is a copy you can rebuild." },
    { m: "Adding a new database type for every feature.", fix: "Each store adds sync, backup, security and on-call work. Start with one relational database and add specialists when a measured need appears." },
    { m: "Letting clients (phones, browsers) connect straight to the database.", fix: "Expose an API; only the app tier holds database credentials, with least-privilege roles." }
  ];

  M.daily = [
    { p: "A dashboard is slow every morning at 9 and the product team says the app is slow at the same time.", fix: "Check whether the dashboard queries the production database. Point it at a replica or the warehouse." },
    { p: "Two teams keep 'their own' copy of the customer list in spreadsheets, and the numbers never match.", fix: "Pick one system of record, load it into a database with owners and access rules, and have both reports read from it." },
    { p: "Someone asks 'should we use MongoDB or Postgres?' in a planning meeting.", fix: "Ask about the access patterns first: what is read together, what must be transactional, how the data changes shape. The answer follows from those." }
  ];

  M.spoken60 = "A database is an organised, shared collection of data, and a DBMS is the software that manages it. What the DBMS adds over plain files is the important part: a data model and query language, concurrency control so many users can change data at once without clashing, durability through a write-ahead log so committed data survives a crash, access control, and an optimizer that finds data quickly through indexes. Applications are clients that connect to the database server over the network. Workloads split into two shapes. OLTP is many tiny, indexed transactions, like placing an order, where milliseconds and correctness matter. OLAP is a few huge scans, like revenue per month, which run best on a columnar warehouse fed by ETL or change data capture. Beyond relational, there are document, key-value, wide-column, graph, time-series, vector and search databases, each matching a different access pattern. My default is one relational database as the system of record, and I add a specialist store only when a real access pattern needs it.";

  M.interview = [
    { q: "What is the difference between a database and a DBMS?",
      a: "The database is the organised data itself, for example the shop's orders and stock tables. The DBMS is the software that stores, retrieves and protects that data, such as PostgreSQL or MongoDB. The DBMS provides the data model, query language, concurrency control, durability, security and optimization. One DBMS server usually hosts many databases.",
      followUp: "Name three things a DBMS does that a folder of CSV files does not. (Concurrency control, transactions with crash recovery via a log, indexes and a query language, access control: any three.)" },
    { q: "Explain OLTP vs OLAP with an example of each.",
      a: "OLTP handles the business as it happens: placing an order, booking a seat, updating an address. Each transaction touches a few rows through indexes, many users run them concurrently, and latency is milliseconds. OLAP answers questions about the business: revenue per month, churn by region. Each query scans millions or billions of rows but only a few columns, few users run them, and seconds are fine. That is why OLTP uses row stores and OLAP uses columnar warehouses, kept separate so analytics cannot slow down checkout.",
      followUp: "How does data get from one to the other? (Batch ETL or ELT, usually from a replica, or change data capture streaming changes from the database log.)" },
    { q: "Walk me through what happens when an app runs a SQL query.",
      a: "The app's driver sends the SQL over a network connection to the database server, for example on port 5432. The server authenticates the user, then the parser checks the syntax and builds a tree, the planner picks an execution plan such as an index scan, and the executor runs it, asking the storage layer for the pages it needs, from the buffer cache if they are in memory or from disk if not. For writes, changes go to the write-ahead log first and the log is flushed on commit. Then the result rows go back to the app.",
      followUp: "Why write to a log instead of the table directly? (Sequential log writes are fast and are enough to replay changes after a crash; table pages can be written later in bulk.)" },
    { q: "When would you choose a document database over a relational one?",
      a: "When each record is mostly read and written as a whole, its shape varies a lot between records, and the relationships between records are few, for example a product catalogue with very different product types or content with flexible fields. I still add schema validation. When I need multi-table transactions, many-to-many relationships and ad hoc joins, such as orders, payments and inventory, I prefer relational.",
      followUp: "Can PostgreSQL do documents? (Yes, with JSONB columns and GIN indexes, which is often enough without adding a second database. Prompt 2, Session 8.)" },
    { q: "Name the main database types and a use case for each.",
      a: "Relational for orders and accounts. Document for catalogues and content. Key-value for caches, sessions and carts. Wide-column, like Cassandra, for huge write-heavy data spread over many machines, such as message history. Graph for relationship-heavy queries like fraud rings or recommendations. Time-series for metrics and IoT readings. Vector for similarity search over embeddings in AI apps. Search engines for full-text ranked search. Warehouses for analytics. NewSQL, such as CockroachDB or Spanner, for relational SQL that scales horizontally across regions.",
      followUp: "Which would you pick for 'drivers near me' in a ride-hailing app? (A store with geospatial indexes: Redis GEO for live positions, or PostGIS in PostgreSQL.)" },
    { q: "Trap: 'Our app is slow, so we should move from PostgreSQL to MongoDB because NoSQL is faster.' Do you agree?",
      a: "Not without evidence. First find what is slow: a missing index, a bad query, too many round trips, analytics on the primary, or too few connections. Most slowness is fixed inside the current database. Switching the data model only helps if the access pattern really fits documents better, and a migration costs months. I would measure with EXPLAIN and latency percentiles, fix the top queries, and revisit the database choice only if a structural mismatch remains.",
      followUp: "What would you look at first? (The slowest queries by total time, with their plans; Prompt 2, Session 7.)",
      trap: "Trap: the question invites you to agree that one family is 'faster'. Speed depends on the access pattern, indexing and design, not the label." }
  ];
})();
