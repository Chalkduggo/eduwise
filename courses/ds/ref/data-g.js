/* ===== Session 1.1: compare tab, lab, quiz (part G) ===== */
(function () {
  var M = window.COURSE.modules.f1;

  M.compare = {
    bars: [
      { title: "Same data, two layouts: row store vs column store",
        sub: "Time in ms, log scale (each gridline is 10 times the last). E.G. illustrative numbers for 400 M order rows, 30 columns.",
        series: [["Row store (OLTP database)", "var(--c-req)"], ["Column store (warehouse)", "var(--c-hit)"]],
        groups: [
          { label: "Fetch one order by id", values: [0.2, 300], notes: ["index jumps to 1 row", "no row index; reads a block"] },
          { label: "Revenue per month, 24 months", values: [360000, 2100], notes: ["reads every column: 48 GB", "reads 2 columns: 1.6 GB"] }
        ],
        note: "Each layout is about 1,000 times faster at its own job and about 1,000 times slower at the other's. That is the whole reason OLTP and OLAP live on different systems." },
      { title: "Where the time went for our one order",
        sub: "Time in ms per hop, log scale. E.G. typical values, not a benchmark.",
        series: [["Time for this step", "var(--c-write)"]],
        groups: [
          { label: "Key-value write (cart)", values: [0.4] },
          { label: "Relational checkout (whole transaction)", values: [3] },
          { label: "Document fetch (20 products)", values: [4] },
          { label: "Search query", values: [9] },
          { label: "Phone to server, one way (4G)", values: [45] },
          { label: "Warehouse scan, 160 M rows", values: [2100] }
        ],
        note: "Every database hop for the shopper was faster than the phone network. When an app feels slow, measure before blaming the database, and when the database is slow, it is usually one bad query, not the database type." }
    ],
    grid: {
      title: "Landscape map: which database type fits which job",
      sub: "Best = the usual first choice; Can = workable; · = poor fit. Typical, not absolute.",
      lab: { Y: "Best", S: "Can", P: "·" },
      layers: ["Relational", "Document", "Key-value", "Wide-column", "Graph", "Time-series", "Vector", "Search engine", "Warehouse", "NewSQL"],
      cols: ["Orders + money", "Product catalogue", "Carts + sessions", "Text search", "Who-knows-whom", "Metrics per second", "AI similar items", "Monthly reports", "Global scale writes"],
      cells: [
        ["Y", "S", "S", "S", "S", "S", "S", "S", "P"],
        ["S", "Y", "S", "S", "P", "S", "S", "P", "S"],
        ["P", "P", "Y", "P", "P", "S", "S", "P", "S"],
        ["P", "S", "S", "P", "P", "Y", "P", "P", "Y"],
        ["P", "P", "P", "P", "Y", "P", "P", "P", "P"],
        ["P", "P", "P", "P", "P", "Y", "P", "S", "S"],
        ["P", "P", "P", "S", "P", "P", "Y", "P", "P"],
        ["P", "S", "P", "Y", "P", "S", "S", "S", "P"],
        ["P", "P", "P", "P", "P", "S", "P", "Y", "P"],
        ["Y", "S", "S", "P", "P", "S", "S", "P", "Y"]
      ],
      note: "Notice the relational row has 'Can' almost everywhere: with extensions (JSONB, full-text, pgvector, TimescaleDB), PostgreSQL covers many jobs well enough. That is why 'start with one relational database' is a sound default."
    },
    tables: [
      { title: "The database landscape",
        head: ["Type", "Data shape", "Strong at", "Weak at", "Examples (check current status)", "In our shop"],
        rows: [
          ["Relational", "Tables, fixed columns, keys, SQL", "Transactions, joins, strict rules, ad hoc queries", "Very large horizontal write scale (without extra work)", "PostgreSQL, MySQL, SQL Server, Oracle, SQLite", "Orders, stock, payments"],
          ["Document", "JSON-like documents in collections", "Varying shapes, read whole record, fast iteration", "Many-to-many joins, cross-document rules", "MongoDB, Couchbase, Firestore", "Product catalogue"],
          ["Key-value", "Key → value (often in RAM)", "Sub-millisecond reads by key, counters, TTL", "Any query not by key; durability if persistence off", "Redis, Valkey, Memcached, DynamoDB", "Carts, sessions"],
          ["Wide-column", "Rows by partition key, many sparse columns", "Massive write throughput across many machines", "Joins, ad hoc queries, transactions across rows", "Apache Cassandra, ScyllaDB, HBase, Bigtable", "Click-stream at huge scale"],
          ["Graph", "Nodes and edges with properties", "Multi-hop relationship queries", "Bulk aggregates, simple CRUD at scale", "Neo4j, Amazon Neptune", "'Bought together' graph"],
          ["Time-series", "Timestamped points", "Fast appends, time windows, downsampling", "Updates, relational joins", "TimescaleDB, InfluxDB, Prometheus", "Server and app metrics"],
          ["Vector", "Embeddings (number lists)", "Similarity search for AI and RAG", "Exact filters and transactions (alone)", "pgvector, Pinecone, Milvus, Qdrant, Weaviate", "'Shoes like this one'"],
          ["Search engine", "Inverted index over text", "Full-text, typos, ranking, facets", "System of record, transactions", "Elasticsearch, OpenSearch, Solr", "Product search box"],
          ["Warehouse / lakehouse", "Columnar tables, often on object storage", "Huge scans and aggregates, BI", "Single-row lookups and frequent small writes", "Snowflake, BigQuery, Redshift, ClickHouse, Fabric, Databricks", "Monthly revenue"],
          ["NewSQL / distributed SQL", "Relational, spread over nodes", "SQL + ACID with horizontal scale, multi-region", "Higher latency per write, more complex to run", "CockroachDB, Google Spanner, TiDB, YugabyteDB", "If the shop went global"]
        ] },
      { title: "OLTP vs OLAP",
        head: ["", "OLTP", "OLAP"],
        rows: [
          ["Purpose", "Run the business", "Understand the business"],
          ["Typical query", "Place order 50213", "Revenue per month for 2 years"],
          ["Rows per query", "1 to 100", "Millions to billions"],
          ["Users", "Thousands at once", "Tens of analysts and dashboards"],
          ["Latency target", "Milliseconds", "Seconds to minutes"],
          ["Writes", "Constant small writes", "Bulk loads, mostly reads"],
          ["Data", "Current state", "History, cleaned and combined"],
          ["Storage layout", "Row store + indexes", "Column store + compression"],
          ["Design", "Normalized (Session 1.2)", "Star schema, denormalized"],
          ["Examples", "PostgreSQL, MySQL", "Snowflake, BigQuery, ClickHouse"]
        ] },
      { title: "Files vs a DBMS",
        head: ["Need", "Plain files (CSV, JSON, Excel)", "DBMS"],
        rows: [
          ["Two writers at once", "Lost updates, corrupted files", "Row locks and isolation"],
          ["Crash mid-write", "Half-written data, no undo", "WAL replay, all-or-nothing"],
          ["Find one record", "Read the whole file", "Index lookup in about 3 page reads"],
          ["Ask a new question", "Write a new program", "Write a query"],
          ["Who can see what", "Folder permissions, all or nothing", "Roles, per-table and per-row rules"],
          ["Good for", "Exports, configs, one-person data", "Shared, long-lived, changing data"]
        ] },
      { title: "Where SQL and NoSQL sit inside database management",
        head: ["Discipline area", "Applies to SQL", "Applies to NoSQL", "This course"],
        rows: [
          ["Data modelling", "ER, normalization", "Embed vs reference, access-pattern design", "1.2, P4 S5"],
          ["Storage and indexing", "B-tree, pages", "B-tree, LSM trees, hash, in-memory", "1.3, P2 S7, P4 S6"],
          ["Transactions and consistency", "ACID, isolation levels", "Often tunable: read and write concern, BASE", "1.4, P4 S7, P5 S5"],
          ["Scale and reliability", "Replicas, partitioning", "Replica sets, sharding, clusters", "1.5, P2 S9, P4 S7, P5 S6"],
          ["Security and operations", "Roles, RLS, backups, monitoring", "Roles, ACLs, backups, monitoring", "1.6, P2 S10, P3 S5"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1.1 · A file breaks, a real database server does not",
    time: "about 25 minutes · free · needs Python 3 and Docker Desktop",
    intro: "Part A reproduces a lost update with a plain file. Part B starts a real PostgreSQL server in Docker, connects a client to it, runs the same 'sell the last pair' race safely, and finds the table's file on disk. Commands are shown for Windows PowerShell; Mac and Linux differences are noted. Version note: the lab uses the postgres:18 image; if a newer major version is out, check hub.docker.com/_/postgres and the commands stay the same.",
    steps: [
      { t: "A1 · Make a folder and a stock file", body: "The file holds one number: pairs left of SHOE-42 size 8.",
        code: "mkdir db-lab\ncd db-lab\nSet-Content stock.txt 1        # Mac/Linux:  echo 1 > stock.txt\nGet-Content stock.txt          # Mac/Linux:  cat stock.txt",
        out: "1",
        fix: "'mkdir: already exists': just run  cd db-lab .\n'Set-Content not recognized': you are in cmd.exe, not PowerShell. Open Windows Terminal or PowerShell instead." },
      { t: "A2 · Write the checkout script", body: "It reads the stock, waits 3 seconds (pretending to charge the card), then writes stock minus one. Save as buy.py in db-lab (notepad buy.py on Windows, nano buy.py on Mac).",
        code: "import time, sys\nname = sys.argv[1]\nstock = int(open('stock.txt').read())\nprint(name, 'sees stock =', stock)\nif stock > 0:\n    time.sleep(3)                      # charging the card...\n    open('stock.txt', 'w').write(str(stock - 1))\n    print(name, 'SOLD. stock now', stock - 1)\nelse:\n    print(name, 'sold out')",
        out: "(no output, it is just saved)",
        fix: "Notepad saved it as buy.py.txt: in Save As choose 'All files' or rename with  Rename-Item buy.py.txt buy.py ." },
      { t: "A3 · Race two shoppers", body: "Open a second terminal in the same folder. Within 3 seconds, run one command in each terminal (Mac: python3).",
        code: "python buy.py Asha      # terminal 1\npython buy.py Ben       # terminal 2, quickly\nGet-Content stock.txt   # afterwards",
        out: "Asha sees stock = 1\nAsha SOLD. stock now 0\n---\nBen sees stock = 1\nBen SOLD. stock now 0\n---\n0      ← two pairs sold, only one existed. A lost update.",
        fix: "Ben says 'sold out': you were slower than 3 seconds. Run  Set-Content stock.txt 1  and try again faster, or change sleep(3) to sleep(10).\n'python' opens the Microsoft Store: use  py buy.py Asha ." },
      { t: "B1 · Check Docker is running", body: "Docker runs the PostgreSQL server in an isolated container, so you install nothing else. Start Docker Desktop first.",
        code: "docker --version\ndocker info --format \"{{.ServerVersion}}\"",
        out: "Docker version 27.x or newer\n27.x.x          (any recent version is fine)",
        fix: "'docker not recognized': install Docker Desktop from docker.com, then reopen the terminal.\n'Cannot connect to the Docker daemon' / 'error during connect': Docker Desktop is not running. Start it and wait for 'Engine running'.\nLinux 'permission denied ... docker.sock': run  sudo usermod -aG docker $USER , log out and back in." },
      { t: "B2 · Start a PostgreSQL server", body: "This starts the DBMS server in the background, sets the password of the built-in postgres user, and maps port 5432 on your machine to the container.",
        code: "docker run --name shopdb -e POSTGRES_PASSWORD=learn123 -p 5432:5432 -d postgres:18\ndocker ps",
        out: "Unable to find image 'postgres:18' locally ... Pull complete   (first time only)\n3f9c1e...a7  (container id)\nCONTAINER ID  IMAGE        STATUS        PORTS                    NAMES\n3f9c1e2b7d0a  postgres:18  Up 5 seconds  0.0.0.0:5432->5432/tcp   shopdb",
        fix: "'port is already allocated' / 'address already in use': another PostgreSQL is using 5432. Use  -p 5433:5432  instead, and port 5433 in later host connections.\n'name \"/shopdb\" is already in use': an old container exists. Run  docker rm -f shopdb  and start again.\nContainer exits at once: run  docker logs shopdb . 'superuser password is not specified' means the -e POSTGRES_PASSWORD part was missing." },
      { t: "B3 · Connect a client", body: "psql is PostgreSQL's command-line client. Here we run the copy inside the container, so you do not need to install it.",
        code: "docker exec -it shopdb psql -U postgres\nSELECT version();\n\\l",
        out: "psql (18.x)\nType \"help\" for help.\npostgres=# SELECT version();\n PostgreSQL 18.x on x86_64-pc-linux-gnu ...\npostgres=# \\l\n  postgres | template0 | template1    (the databases this server hosts)",
        fix: "'connection refused' or 'the database system is starting up': the server needs a few seconds after docker run. Wait 5 seconds and retry.\n'role \"root\" does not exist': you forgot  -U postgres .\nFrom a tool on your computer (DBeaver, pgAdmin) use host localhost, port 5432 (or 5433), user postgres, password learn123. 'password authentication failed': wrong password, or another local PostgreSQL is answering on that port." },
      { t: "B4 · Create the shop table", body: "Still inside psql. A database is created inside the server, then a table inside the database.",
        code: "CREATE DATABASE shop;\n\\c shop\nCREATE TABLE stock (sku text, size int, qty int, PRIMARY KEY (sku, size));\nINSERT INTO stock VALUES ('SHOE-42', 8, 1);\nSELECT * FROM stock;",
        out: "CREATE DATABASE\nYou are now connected to database \"shop\" as user \"postgres\".\nCREATE TABLE\nINSERT 0 1\n   sku   | size | qty\n---------+------+-----\n SHOE-42 |    8 |   1",
        fix: "'syntax error at or near': check every SQL line ends with a semicolon. A prompt like  shop-#  means psql is waiting for one: type  ;  and Enter.\n'relation \"stock\" already exists': it was made earlier; carry on." },
      { t: "B5 · Race two shoppers, safely", body: "Open a second terminal and connect again:  docker exec -it shopdb psql -U postgres -d shop . Run the lines in the order shown. Terminal 2's UPDATE will hang: that is the row lock working.",
        code: "-- terminal 1\nBEGIN;\nUPDATE stock SET qty = qty - 1 WHERE sku='SHOE-42' AND size=8 AND qty > 0;\n\n-- terminal 2 (it waits)\nUPDATE stock SET qty = qty - 1 WHERE sku='SHOE-42' AND size=8 AND qty > 0;\n\n-- terminal 1\nCOMMIT;",
        out: "terminal 1: UPDATE 1      (Asha got the pair)\nterminal 2: (waits...) then UPDATE 0 as soon as terminal 1 commits   (Ben: sold out)\nSELECT qty FROM stock;   →  0     never −1",
        fix: "Terminal 2 says UPDATE 1 straight away: terminal 1 did not run BEGIN first, so its change was already committed. Reset with  UPDATE stock SET qty = 1;  and repeat.\nTerminal 2 hangs forever: you forgot COMMIT in terminal 1." },
      { t: "B6 · See the table as a file on disk", body: "A table really is a file inside the server's data directory, split into 8 KB pages.",
        code: "SHOW data_directory;\nSELECT pg_relation_filepath('stock');\nSHOW block_size;\n\\q",
        out: " /var/lib/postgresql/18/docker      (older images: /var/lib/postgresql/data)\n base/16384/16389                   (numbers will differ)\n 8192",
        fix: "Want to see it? Exit psql and run  docker exec shopdb ls -l /var/lib/postgresql/18/docker/base/16384/16389  with your path. 'No such file': use the exact data_directory and path printed above." },
      { t: "B7 · Stop or remove the server", body: "Stop keeps the data for next session; rm deletes the container and its data.",
        code: "docker stop shopdb        # keep for Session 1.2\ndocker start shopdb       # later, to resume\ndocker rm -f shopdb       # only if you want to delete everything",
        out: "shopdb",
        fix: "'No such container': it was already removed. Re-run step B2." }
    ]
  };

  M.quiz = { pass: 4, items: [
    { q: "Which statement is most accurate?",
      options: ["MongoDB is a database; PostgreSQL is a DBMS", "PostgreSQL and MongoDB are both DBMSs; the data each one manages is a database", "A database and a DBMS are the same thing"], answer: 1,
      explain: "Both are database management systems (software). 'shop' inside PostgreSQL is a database. Mixing the two words is a common interview slip." },
    { q: "In Lab part A, two scripts sold the last pair twice. Which DBMS feature prevents this?",
      options: ["Indexes", "Concurrency control (row locks with a re-checked condition)", "The SQL language itself"], answer: 1,
      explain: "The second UPDATE waits for the first one's row lock, then re-evaluates qty > 0 and matches 0 rows. Indexes make it fast, not safe." },
    { q: "Why can a database say 'committed' safely before it has rewritten the table pages on disk?",
      options: ["It cannot; it always rewrites the pages first", "Because the change was flushed to the write-ahead log, which can be replayed after a crash", "Because RAM keeps data after a power cut"], answer: 1,
      explain: "WAL first, pages later. On restart, the DBMS replays the log from the last checkpoint." },
    { q: "A dashboard query sums revenue over 300 million rows using 2 of 40 columns. Where should it run?",
      options: ["On the primary OLTP database, during the day", "On a columnar data warehouse (or at least a read replica)", "In the key-value cache"], answer: 1,
      explain: "It is an OLAP scan. A column store reads only 2 columns, compressed, and does not slow checkout. A replica is the minimum if no warehouse exists yet." },
    { q: "Best fit for 'find products similar in meaning to this description' in an AI feature?",
      options: ["Key-value store", "Vector database or vector index (for example pgvector)", "Time-series database"], answer: 1,
      explain: "Similarity in meaning is nearest-neighbour search over embeddings: a vector index. pgvector adds this to PostgreSQL (Prompt 2, Session 8)." }
  ] };
})();
