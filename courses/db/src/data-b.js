/* ===== Session 1.1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.f1 = {
  id: "f1",
  label: "Session 1.1",
  duration: "about 35 minutes plus a 25-minute lab",
  title: "What a database is",
  subtitle: "One online-shop order, through every kind of database",
  scenario: "A shopper on an online shoe store searches for running shoes, adds a pair to the cart and pays. The next night, that order is copied into the data warehouse, and in the morning an analyst asks for monthly revenue. Five different databases touch this one order: a search engine, a document database, a key-value store, a relational database and a warehouse. At every hop the decode shows what kind of database it is, why that kind was chosen, and the real command or query.",
  fits: "Session 1 of Prompt 1 (Foundations). It is the map for the whole course: the relational box becomes Prompts 2 and 3 (PostgreSQL, MySQL), the document box is Prompt 4 (MongoDB), the key-value box is Prompt 5 (Redis), and Prompt 6 ties them together. Sessions 1.2 to 1.6 open up the relational box: modelling, internals, transactions, scale, security.",
  whyDefault: "Following one order end to end shows why a real system uses more than one database, and why the DBMS, not the file on disk, is what makes data safe to share.",
  goal: [
    "Explain data, a database and a DBMS in one sentence each, and say what a DBMS adds over plain files",
    "Describe the client, server and database roles, and trace one query from an app to disk and back",
    "Tell OLTP from OLAP by the shape of their queries, and say why analytics usually runs on a separate warehouse",
    "Name the main database types (relational, document, key-value, wide-column, graph, time-series, vector, search, warehouse, NewSQL) with one fitting job each"
  ],
  essential: [
    ["Essential", "Data vs database vs DBMS (database management system)"],
    ["Essential", "What a DBMS gives you over files: concurrency, crash safety, a query language, access control"],
    ["Essential", "Client, server, database: who talks to whom, on which port"],
    ["Essential", "OLTP (many tiny reads and writes) vs OLAP (few huge scans)"],
    ["Essential", "The landscape map: one fitting job per database type"],
    ["Good to know", "Row store vs column store, and why warehouses are columnar"],
    ["Good to know", "SQL vs NoSQL is about data model and trade-offs, not good vs bad"],
    ["Optional now", "Exact product rankings and licence histories (they change; check DB-Engines and vendor pages)"]
  ],
  preCheck: [
    { q: "Two people book the last seat on a bus at the same moment. The booking data is a shared spreadsheet file. What is the most likely result?",
      options: ["The file refuses the second booking", "Both bookings may succeed and the seat is sold twice", "The computer crashes"], answer: 1,
      explain: "A plain file has no idea two people are changing it. Both read 'one seat left', both write 'zero left', and both think they won. Stopping this is one of the main jobs of a DBMS (concurrency control, deep dive in Session 1.4)." },
    { q: "Which query looks most like OLAP (analytics) rather than OLTP (day-to-day transactions)?",
      options: ["Fetch order 50213", "Total revenue per month for the last two years", "Reduce the stock of one product by 1"], answer: 1,
      explain: "OLAP questions summarise lots of rows (millions or billions). OLTP queries touch a handful of rows and must answer in milliseconds." },
    { q: "Is 'NoSQL' a single kind of database?",
      options: ["Yes, it means a database with no structure", "No, it is an umbrella for several models: document, key-value, wide-column, graph and more", "No, it means a database that cannot be queried"], answer: 1,
      explain: "NoSQL groups very different tools. MongoDB (documents) and Redis (key-value) are both 'NoSQL' but are used for completely different jobs. Many of them even have SQL-like query languages." }
  ],
  analogy: {
    text: "Data is the facts themselves: 'Riya bought shoes, size 8, for 3,499'. A database is an organised library that holds those facts. The DBMS is the librarian team: it decides where each book goes on the shelves, keeps an index card catalogue so you can find anything in seconds, makes sure two people cannot write in the same book at the same moment, keeps a logbook of every change so nothing is lost if the lights go out, and checks your library card before you enter. You (the app) never walk into the stacks; you hand a request slip (a query) to the front desk. Different libraries specialise: a reference library (relational), a magazine archive where every issue has a different layout (document), a coat check with numbered tickets (key-value), a map room of who-knows-whom (graph), and a statistics office that only ever answers 'how many in total' (warehouse).",
    breaksWhen: "A real librarian serves people one by one. A DBMS serves thousands of requests a second in parallel, and it can copy the whole library to other buildings (replication) or split it across many buildings (sharding), which Sessions 1.4 and 1.5 cover. Also, the library 'shelves' are just files on disk; the magic is entirely in the librarian software."
  },
  overview: {
    simple: "Data is facts. A database is an organised, shared collection of those facts. A DBMS (database management system) is the software that stores them, finds them fast, lets many people use them at once without clashing, and keeps them safe if the power goes out. Your app is a client: it sends questions to the database server and gets answers back. There are two big kinds of work: OLTP, the shop counter (many tiny, fast transactions like 'place this order'), and OLAP, the head office (a few huge questions like 'revenue per month'). And there are many database types because data comes in different shapes: tables, documents, key-value pairs, graphs, time series, vectors. A real product often uses several.",
    detailed: "A DBMS sits between applications and files. It offers a data model (how data is shaped: tables, documents, keys), a query language (SQL, or an API like MongoDB's find), concurrency control (many users at once without corrupting each other's work), durability (a change, once confirmed, survives a crash, usually via a write-ahead log: changes are written to a log file before the main data), access control (who may read or change what), and an optimizer (it picks the fastest way to answer a query). Apps connect over the network as clients, for example to PostgreSQL on TCP port 5432 or MySQL on 3306. OLTP systems store data row by row and use indexes to touch only a few rows per query; OLAP warehouses store data column by column and compress it, so summing one column across a billion rows reads only that column. The landscape: relational (tables and SQL), document (JSON-like records), key-value (a giant dictionary, often in memory), wide-column (huge sparse tables spread over many machines), graph (nodes and relationships), time-series (timestamped measurements), vector (embeddings for similarity search), search engines (full-text ranked retrieval), warehouses and lakehouses (analytics), and NewSQL (relational and SQL, but distributed across machines).",
    interview: "Define a DBMS by what it guarantees, not by the files: a data model and query language, concurrency control, durability through logging, access control and query optimization. Separate workloads clearly: OLTP is many short, indexed, read-write transactions where latency matters; OLAP is few long, scan-heavy, read-mostly queries where throughput matters, usually on a columnar warehouse fed by ETL or change data capture. Show judgement on the landscape: pick the data model that matches the access pattern, start with one relational database for most products, and add a specialist store (cache, search, warehouse) only when a measured need appears. Avoid 'NoSQL scales, SQL does not'. Both scale; they make different trade-offs on schema, joins and consistency."
  },
  tradeoffs: [
    "One general-purpose relational database is simpler to run than five specialist stores; add a new type only when a real access pattern demands it",
    "Every extra database means another copy of data to keep in sync, back up, secure and monitor",
    "Row stores are fast for 'get or change one record'; column stores are fast for 'summarise one field over everything', and each is slow at the other's job",
    "In-memory key-value stores answer in well under a millisecond but hold less data per rupee or dollar than disk, and can lose recent writes if persistence is off",
    "Flexible schemas (documents) speed up early change but move validation into the application unless you add schema rules"
  ],
  facts: {
    problem: "Many people and programs need to read and change the same data at once, quickly, without corrupting it, losing it in a crash, or seeing what they should not.",
    useWhen: "Almost any app with shared, long-lived data: orders, accounts, bookings, catalogues, messages, metrics, reports.",
    avoidWhen: "A single person's small config or a one-off script's output: a plain file is fine. Avoid adding a second or third database type before one good relational database is clearly not enough.",
    numbers: "E.G. indexed OLTP lookup 0.1 to 2 ms; in-memory key-value read 0.1 to 0.5 ms; search query 5 to 50 ms; warehouse scan of hundreds of millions of rows 1 to 10 s. Network hop inside a data centre about 0.5 ms; phone to server 20 to 100 ms.",
    tools: "Relational: PostgreSQL, MySQL, SQL Server, Oracle, SQLite. Document: MongoDB. Key-value: Redis, Valkey, DynamoDB. Search: Elasticsearch, OpenSearch. Warehouse: Snowflake, BigQuery, Redshift, ClickHouse. Check current rankings on DB-Engines.",
    failsHow: "Shared files with no concurrency control (lost updates), heavy analytics run on the live OLTP database (checkout slows down), a cache used as the only copy of data (lost on restart), or the wrong data model forcing awkward workarounds."
  },
  layers: { app: ["shopper", "app"], oltp: ["app", "dbms", "disk"], nosql: ["app", "kv", "search", "doc"], olap: ["dbms", "etl", "wh", "analyst"] },
  seqOrder: ["shopper", "app", "search", "doc", "kv", "dbms", "disk", "etl", "wh", "analyst"],
  zones: [
    { id: "users", x: 12, y: 18, w: 136, h: 470, label: "CLIENTS", cls: "az" },
    { id: "appz", x: 156, y: 18, w: 144, h: 470, label: "APP · DB CLIENT", cls: "region" },
    { id: "oltp", x: 308, y: 18, w: 332, h: 470, label: "OPERATIONAL DATA · OLTP", cls: "region" },
    { id: "olap", x: 648, y: 18, w: 220, h: 470, label: "ANALYTICS · OLAP", cls: "az" }
  ],
  nodes: [
    { id: "shopper", kind: "phone", label: "Shopper app", short: "Shopper", sub: "mobile · 4G", x: 80, y: 160 },
    { id: "app", kind: "fleet", label: "App server", short: "App", sub: "API · 3 instances", x: 228, y: 250 },
    { id: "search", kind: "lens", label: "Search engine", short: "Search", sub: "OpenSearch · 40k items", x: 560, y: 100 },
    { id: "kv", kind: "chip", label: "Key-value store", short: "Key-value", sub: "Redis · carts · 8 GB RAM", x: 385, y: 100 },
    { id: "doc", kind: "doc", label: "Document DB", short: "Document", sub: "MongoDB · catalogue", x: 470, y: 405 },
    { id: "dbms", kind: "gateway", label: "Relational DBMS", short: "DBMS", sub: "PostgreSQL · :5432", x: 410, y: 255 },
    { id: "disk", kind: "cylinder", label: "Data files + WAL", short: "Disk", sub: "8 KB pages · SSD", x: 570, y: 255 },
    { id: "etl", kind: "tray", label: "Nightly ETL", short: "ETL", sub: "02:00 · extract + load", x: 710, y: 110 },
    { id: "wh", kind: "lake", label: "Data warehouse", short: "Warehouse", sub: "columnar · 400M rows", x: 795, y: 260 },
    { id: "analyst", kind: "person", label: "Analyst", short: "Analyst", sub: "BI dashboard", x: 710, y: 405 }
  ],
  links: [
    { from: "shopper", to: "app" }, { from: "app", to: "search" }, { from: "app", to: "doc" }, { from: "app", to: "kv" },
    { from: "app", to: "dbms" }, { from: "dbms", to: "disk" }, { from: "dbms", to: "etl" }, { from: "etl", to: "wh" }, { from: "analyst", to: "wh" }
  ],
  infoAt: [14, 508],
  load: { min: 10, max: 6000, start: 60, unit: "orders/s" },
  loadModel: function (r, f) {
    var use = {}, files = f.id === "files", olap = f.id === "olaponoltp";
    use.app = r / 4500; use.kv = r / 60000;
    if (files) { use.disk = r / 40; }
    else { use.dbms = r / (olap ? 600 : 3000); use.disk = r / 8000; }
    var over = Object.keys(use).some(function (k) { return use[k] >= 1; });
    return { use: use, ok: !over,
      line1: r.toLocaleString("en-IN") + " ORDERS/S · " + (files ? "SHARED FILE, WHOLE-FILE LOCK" : olap ? "OLTP + ANALYTICS ON ONE DB" : "DBMS, ROW-LEVEL LOCKS"),
      line2: files ? (over ? "A file can only be safely written by one writer at a time: E.G. about 40 orders/s, then requests queue and time out" : "E.G. works at this rate, but only because writers take turns on the whole file") :
        olap ? (over ? "The 6-minute revenue scan eats CPU and disk: E.G. capacity drops from about 3,000 to 600 orders/s" : "Survives at this rate, but checkout latency is already up") :
        over ? "E.G. one primary DBMS saturates near 3,000 simple orders/s: next steps are tuning, a bigger machine, then replicas or sharding (Session 1.5)" : "E.G. checkout transaction about 3 ms inside the DB; plenty of headroom" };
  },
  steps: []
};
