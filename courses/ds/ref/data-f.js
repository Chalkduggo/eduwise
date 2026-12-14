/* ===== Session 1.1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.f1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Data", "Recorded facts.", "Raw values such as numbers, text, dates. With context they become information.", "3499, 'SHOE-42', 2026-11-19."),
    g("Database", "An organised, shared collection of related data.", "Data stored with a structure so it can be found, changed and protected. One DBMS server can host many databases.", "The shop's 'shop_prod' database with orders, stock and payments tables."),
    g("DBMS", "The software that runs databases.", "Database management system: provides storage, a query language, concurrency control, durability, security and optimization.", "PostgreSQL, MySQL, MongoDB, Redis."),
    g("Client", "The program that asks.", "Connects to a server over a network and sends requests or queries.", "The app server is a client of PostgreSQL."),
    g("Server", "The program that answers.", "Listens on a network port, accepts connections and executes requests.", "PostgreSQL listening on port 5432."),
    g("Port", "A numbered door on a machine.", "A TCP port number identifies which server program a connection is for.", "5432 PostgreSQL, 3306 MySQL, 27017 MongoDB, 6379 Redis."),
    g("Query", "A question or command sent to a database.", "A statement in a query language (SQL) or API call that reads or changes data.", "SELECT * FROM orders WHERE order_id = 50213;"),
    g("SQL", "The standard language for relational databases.", "Structured Query Language: declarative, you say what you want and the DBMS decides how.", "UPDATE stock SET qty = qty - 1 WHERE sku = 'SHOE-42';"),
    g("NoSQL", "An umbrella for non-relational databases.", "Originally 'not only SQL': document, key-value, wide-column and graph stores, each with its own model.", "MongoDB (document) and Redis (key-value)."),
    g("Transaction", "A group of changes that succeed or fail together.", "A unit of work with ACID guarantees, started with BEGIN and ended with COMMIT or ROLLBACK.", "Stock − 1, insert order, insert payment."),
    g("Concurrency control", "Stopping simultaneous users from corrupting each other's work.", "Locks, versions (MVCC) and isolation levels that order conflicting operations.", "The second buyer waits for the row lock, then sees 0 left."),
    g("Lost update", "One write silently erasing another.", "A race where two clients read the same value and both write back, losing one change.", "Two servers both write stock = 0 from stock = 1."),
    g("Write-ahead log (WAL)", "A diary of changes written before the data itself.", "Append-only log flushed on commit; replayed after a crash to restore committed changes.", "PostgreSQL's pg_wal directory."),
    g("Page", "The fixed-size block a database reads and writes.", "Storage unit holding many rows; PostgreSQL uses 8 KB, InnoDB 16 KB by default.", "The orders table file is a sequence of 8 KB pages."),
    g("Index", "A lookup structure that finds rows without reading everything.", "A separate sorted or hashed structure (often a B-tree) mapping values to row locations. Session 1.3.", "The primary-key index finds order 50213 in about 3 page reads."),
    g("OLTP", "Day-to-day transactions.", "Online transaction processing: many short, concurrent, indexed reads and writes on current data.", "Place an order, book a seat."),
    g("OLAP", "Big analytical questions.", "Online analytical processing: few long, read-mostly scans and aggregations over history.", "Revenue per month for 2 years."),
    g("Row store", "Keeps each record's fields together.", "Storage layout where a page holds whole rows. Ideal for OLTP.", "PostgreSQL and MySQL tables."),
    g("Column store", "Keeps each field's values together.", "Columnar layout: reads only named columns and compresses well. Ideal for OLAP.", "Snowflake, BigQuery, ClickHouse."),
    g("Data warehouse", "A database built for analytics.", "Central columnar store of cleaned historical data from many sources, for reporting and BI.", "fact_orders with 400 M rows."),
    g("ETL", "Copy data from one system to another, reshaping it on the way.", "Extract, Transform, Load (ELT loads first, transforms inside the warehouse).", "The 02:00 job from orders to fact_orders."),
    g("System of record", "The authoritative copy.", "The store whose data wins when copies disagree; others are derived.", "PostgreSQL for orders; search index is derived."),
    g("Access pattern", "How data is actually read and written.", "Which keys, how often, how much, how fresh, and how bad if lost. Drives database choice.", "Carts: by user id, every click, low cost of loss."),
    g("Document database", "Stores flexible JSON-like records.", "Records (documents) grouped in collections, each with its own fields and nesting.", "MongoDB product documents."),
    g("Key-value store", "A giant dictionary: key in, value out.", "Lookup by exact key, often in memory, with optional TTL.", "Redis cart:u8841."),
    g("Wide-column store", "Huge tables spread across many machines.", "Rows by partition key, flexible columns per row, built for massive write throughput.", "Cassandra storing chat message history."),
    g("Graph database", "Stores things and their relationships.", "Nodes and edges with properties; traverses relationships quickly.", "Neo4j finding a fraud ring of shared cards."),
    g("Time-series database", "Stores measurements over time.", "Optimised for timestamped appends, time-range queries and downsampling.", "TimescaleDB or InfluxDB for server CPU per second."),
    g("Vector database", "Finds things that are similar in meaning.", "Stores embeddings (lists of numbers from an AI model) and runs nearest-neighbour search.", "pgvector, Pinecone, Qdrant for 'products like this'."),
    g("Search engine", "Finds and ranks text matches.", "Inverted index plus relevance scoring for full-text search.", "OpenSearch matching 'running shoes'."),
    g("NewSQL", "Relational and SQL, but spread across many machines.", "Distributed SQL databases with ACID transactions and horizontal scaling.", "CockroachDB, Google Spanner, TiDB, YugabyteDB.")
  ];

  M.flashcards = [
    { q: "Database vs DBMS?", a: "Database = the organised data. DBMS = the software that manages it (PostgreSQL, MongoDB)." },
    { q: "Four things a DBMS adds over files?", a: "Concurrency control, transactions with crash recovery (WAL), query language with indexes, access control." },
    { q: "OLTP in one line?", a: "Many tiny, concurrent, indexed transactions on current data; milliseconds matter." },
    { q: "OLAP in one line?", a: "Few huge scans and aggregations over history; seconds are fine." },
    { q: "Best single test for OLTP vs OLAP?", a: "Rows touched per query: a handful vs millions." },
    { q: "Why are warehouses columnar?", a: "Queries read only the columns they need, and similar values compress well." },
    { q: "Default ports?", a: "PostgreSQL 5432, MySQL 3306, MongoDB 27017, Redis 6379." },
    { q: "What is a lost update?", a: "Two clients read the same value and both write back; one change silently disappears." },
    { q: "Why write the WAL before table pages?", a: "Small sequential log writes are fast and enough to replay committed changes after a crash." },
    { q: "Key-value store: for and NOT for?", a: "For caches, sessions, carts, counters. Not as the only copy of money or orders." },
    { q: "Name a use for graph, time-series and vector DBs.", a: "Graph: fraud rings, recommendations. Time-series: metrics. Vector: similarity search over embeddings." },
    { q: "What is NewSQL?", a: "Relational SQL with ACID, distributed across machines: CockroachDB, Spanner, TiDB." }
  ];

  M.summary = [
    "Data is facts, a database is the organised shared collection, and a DBMS is the software that manages it.",
    "A DBMS gives what files cannot: concurrency control, all-or-nothing transactions, crash recovery through a write-ahead log, fast queries through indexes, and access control.",
    "Apps are clients that talk to database servers over the network on a port; phones and browsers talk to the app, never to the database.",
    "OLTP is many tiny indexed transactions on current data; OLAP is a few huge scans over history. Keep them on separate systems.",
    "Row stores suit OLTP; column stores (warehouses) suit OLAP because they read only the needed columns, compressed.",
    "Database types match access patterns: relational, document, key-value, wide-column, graph, time-series, vector, search, warehouse, NewSQL.",
    "Default: one relational system of record, plus specialist stores only when a measured need appears."
  ];

  M.cheatsheet = [
    "TERMS    data = facts · database = organised collection · DBMS = the software",
    "DBMS     data model · query language · concurrency · durability (WAL) · security · optimizer",
    "FLOW     phone → app (DB client) → DB server:port → parse → plan → execute → pages / WAL",
    "PORTS    PostgreSQL 5432 · MySQL 3306 · MongoDB 27017 · Redis 6379 · SQL Server 1433",
    "OLTP     few rows/query · thousands of users · ms latency · row store · indexes",
    "OLAP     millions of rows/query · few users · seconds · column store · warehouse",
    "MOVE     OLTP → OLAP by ETL/ELT (batch, from a replica) or CDC (stream from the log)",
    "",
    "TYPE           SHAPE                     FITS                       EXAMPLES",
    "Relational     tables + SQL + joins      orders, money, accounts    PostgreSQL, MySQL",
    "Document       JSON-like records         catalogues, content        MongoDB",
    "Key-value      key → value, in RAM       cache, sessions, carts     Redis, Valkey",
    "Wide-column    partitioned sparse rows   huge write volume          Cassandra",
    "Graph          nodes + edges             fraud, recommendations     Neo4j",
    "Time-series    timestamped points        metrics, IoT               TimescaleDB, InfluxDB",
    "Vector         embeddings                AI similarity search       pgvector, Qdrant",
    "Search         inverted index            full-text, ranking         OpenSearch",
    "Warehouse      columnar                  analytics, BI              Snowflake, BigQuery",
    "NewSQL         distributed SQL           global ACID at scale       CockroachDB, Spanner",
    "",
    "CHOOSE   access pattern → consistency need → cost of loss → scale → team skills",
    "NEVER    files for shared writes · reports on the primary · cache as only copy"
  ];

  M.checklist = [
    { kind: "Explain", text: "data vs database vs DBMS, and four things a DBMS adds over files" },
    { kind: "Explain", text: "client, server and database, with ports, using the shop scene" },
    { kind: "Explain", text: "OLTP vs OLAP, and why warehouses are columnar" },
    { kind: "Explain", text: "ten database types with one fitting job each" },
    { kind: "Do", text: "start a PostgreSQL server in Docker, connect with psql, and find a table's file on disk (Lab 1.1)" },
    { kind: "Debug", text: "a lost update in a file, and fix it with one SQL statement (Lab 1.1)" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Files instead of a DBMS' replay, why was one pair of shoes sold twice, and which two things the DBMS does in step 9 stop that from happening?";

  M.whatChanged = "What changed: one order became five records in five databases. Search found it, the document store described it, the key-value store held the cart, the relational DBMS made it real (locked, logged, committed), and the warehouse turned it into one row inside a monthly total. Only the relational database is the system of record.";

  M.progressNote = "PROGRESS NOTE · Database Management course\nDone: Prompt 1, Session 1.1 (data, database, DBMS; files vs DBMS; client-server; OLTP vs OLAP; landscape map)\nLab 1.1: [done / not done]   Quiz 1.1: [score] of 5\nWeak spots: [fill in from quiz misses, or leave for me to fill]\nMini-project 1.1 (ride-hailing database map): [sent / not sent]\nNext: Session 1.2 Data modelling (ER diagrams, keys, 1NF to 3NF, denormalization)";

  M.next = { id: "f2", label: "Session 1.2", title: "Data modelling",
    text: "We open the relational box. You will turn the shop (and your ride-hailing mini-project) into entities, attributes and relationships, draw the ER diagram, choose primary and foreign keys, normalize step by step from 1NF to 3NF while watching duplicate data disappear, and then denormalize on purpose where reads demand it.",
    how: "Take the 5-question quiz, send me your score, your teach-back and the mini-project, then say \"next session\"." };
})();
