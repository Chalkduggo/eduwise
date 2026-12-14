/* ===== Session 1.1 steps 1-8 (part C). t is computed from ms and at. ===== */
(function () {
  var S = window.COURSE.modules.f1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 1, from: "shopper", to: "app", type: "req", at: 0, ms: 45, info: "GET /search?q=running+shoes",
    caption: "A shopper types 'running shoes' in the store's app. The phone sends the request over the internet to the shop's app server.",
    why: "The phone never talks to a database directly. The app server is the only database client, so it can check who you are and what you may see before any data is touched.",
    deep: "This is the client-server model (one program, the client, asks; another, the server, answers). The phone is a client of the app server. The app server will in turn be a client of several database servers. Letting phones connect straight to a database would expose its password and let anyone run any query, so every serious system puts an API (application programming interface: a fixed set of allowed requests) in between.",
    say: "I keep databases private behind the application tier: clients get an API, only the app holds database credentials.",
    tip: "Phone to app server. The app is the database client, not the phone.",
    decode: {
      parts: [{ name: "Who is who", share: 40, fields: [
        f("Client", "shopper's phone", "Asks the app server for things. Has no database password."),
        f("Server", "app server (API)", "Receives the request, decides which databases to ask, assembles the answer.")
      ] }, { name: "The request", share: 35, fields: [
        f("Method + path", "GET /search", "GET means 'read something, change nothing'."),
        f("Query text", "running shoes", "What the shopper typed. Free text, not an exact product id: a job for a search engine.", true)
      ] }, { name: "Cost", share: 25, fields: [
        f("Network time", "about 45 ms", "Phone to data centre over 4G. Usually much slower than any database step that follows.", true)
      ] }],
      raw: "GET /search?q=running+shoes&page=1 HTTP/1.1\nHost: api.shoeshop.example\nAuthorization: Bearer eyJhbGciOi...   (the shopper's login token)\nAccept: application/json"
    }
  });

  S.push({
    n: 2, from: "app", to: "search", type: "req", ms: 2, info: "Full-text match 'running shoes' over 40,000 products",
    caption: "The app asks the search engine for products whose name or description match 'running shoes', best match first.",
    why: "A search engine is a database built for fuzzy text: it finds 'run', 'running' and 'runner', ignores 'the', and ranks by relevance. A relational LIKE '%running%' would scan every row and could not rank.",
    deep: "Search engines (Elasticsearch, OpenSearch, Solr; also full-text features inside PostgreSQL and MongoDB Atlas) keep an inverted index: for every word, the list of documents that contain it, like the index at the back of a book. Analysis steps such as lowercasing and stemming (cutting 'running' to its stem 'run') happen when data is indexed and again on the query. Relevance scoring (commonly BM25) ranks results. Search engines are usually a secondary copy of data, rebuilt from the main database, not the system of record (the authoritative source).",
    say: "Search is a derived store: I index from the source of truth and accept a little lag, rather than making it the record.",
    tip: "Database type: search engine (inverted index, ranked text match).",
    decode: {
      parts: [{ name: "Database type", share: 35, fields: [
        f("Type", "Search engine", "Specialist store for full-text search and ranking."),
        f("Core structure", "inverted index", "word → list of products containing it, so 'running' finds matches without reading every product.")
      ] }, { name: "The query", share: 40, fields: [
        f("Fields searched", "name^3, description", "^3 means a match in the name counts three times as much as one in the description.", true),
        f("Filter", "in_stock = true", "Hide sold-out products.", true)
      ] }, { name: "Role", share: 25, fields: [
        f("System of record?", "No, a derived copy", "If the search index is lost, rebuild it from the main databases.")
      ] }],
      raw: "POST /products/_search\n{\n  \"query\": { \"bool\": {\n    \"must\":   { \"multi_match\": { \"query\": \"running shoes\",\n                                 \"fields\": [\"name^3\", \"description\"] } },\n    \"filter\": { \"term\": { \"in_stock\": true } } } },\n  \"size\": 20, \"_source\": false\n}"
    }
  });

  S.push({
    n: 3, from: "search", to: "app", type: "resp", ms: 9, info: "48 matches, top 20 product ids returned",
    caption: "The search engine returns the ids of the 20 best matches out of 48, ranked by score, in about 9 ms.",
    why: "It returns ids, not full product pages, because the full and current product details live elsewhere. One store finds, another store describes.",
    deep: "Returning only ids keeps the search index small and avoids showing stale prices: the price shown must come from the system of record. This split, one database to find and another to fetch, is a first taste of polyglot persistence (using several database types in one product), covered fully in Prompt 6.",
    say: "Search returns keys; the authoritative fetch comes from the primary store, so ranking and correctness are separate concerns.",
    tip: "Ranked ids come back; details are fetched from the catalogue next.",
    decode: {
      parts: [{ name: "Result", share: 55, fields: [
        f("Total hits", "48", "Products matching the words and the in-stock filter.", true),
        f("Returned", "20 ids, best first", "One page of results.", true),
        f("Top id", "SHOE-42, score 11.7", "Score is relative, only useful for ordering.", true)
      ] }, { name: "Timing", share: 45, fields: [
        f("took", "9 ms", "Time inside the search engine, typical for a small index.", true)
      ] }],
      raw: "{ \"took\": 9, \"hits\": { \"total\": { \"value\": 48 },\n  \"hits\": [ { \"_id\": \"SHOE-42\", \"_score\": 11.7 },\n            { \"_id\": \"SHOE-17\", \"_score\": 10.9 }, ... ] } }"
    }
  });

  S.push({
    n: 4, from: "app", to: "doc", type: "req", ms: 1, info: "find 20 product documents by _id",
    caption: "The app asks the document database for the full details of those 20 products: names, prices, photos, sizes.",
    why: "Products are all different shapes: shoes have sizes and sole type, socks have pack counts. A document database stores each product as one JSON-like record, so each can carry its own fields.",
    deep: "A document database (MongoDB, Couchbase, Firestore; also PostgreSQL's JSONB column type) stores records as documents: nested key-value structures similar to JSON (a text format of fields, lists and sub-objects). Documents live in collections (roughly, a table without a fixed column list). Reading one document gets everything about that product in one go, with no joins (combining rows from several tables). The trade-off: rules that a relational schema enforces, such as 'price must be a number', must be added as schema validation or checked in the app (Prompt 4, Session 5).",
    say: "I use a document model when each record is read as a whole and its shape varies; I still add schema validation so flexibility does not become garbage.",
    tip: "Database type: document (one flexible JSON-like record per product).",
    decode: {
      parts: [{ name: "Database type", share: 35, fields: [
        f("Type", "Document database", "Each record is a self-contained document with its own fields."),
        f("Grouping", "collection 'products'", "Like a table, but documents in it may have different fields.")
      ] }, { name: "The query", share: 40, fields: [
        f("Filter", "_id in 20 ids", "_id is every document's unique key, like a primary key.", true),
        f("Projection", "name, price, img, sizes", "Return only these fields, to save bandwidth.", true)
      ] }, { name: "Why not a table", share: 25, fields: [
        f("Shape", "varies per product type", "A table would need dozens of mostly-empty columns, or extra tables for each product type.")
      ] }],
      raw: "db.products.find(\n  { _id: { $in: [\"SHOE-42\", \"SHOE-17\", ...] } },\n  { name: 1, price: 1, img: 1, sizes: 1 }\n)"
    }
  });

  S.push({
    n: 5, from: "doc", to: "app", type: "resp", ms: 4, info: "20 documents back; app renders the results page",
    caption: "Twenty product documents come back. The app puts them in the ranked order from search and sends the results page to the phone.",
    why: "Look at the shape: one product's sizes are a nested list inside the record. In a relational design those would be rows in a separate sizes table, joined back.",
    deep: "This record is what 'denormalized' looks like: related data (sizes, stock per size) is nested inside its parent instead of split into separate tables. Reads are simple and fast; the cost is that if the same fact appears in many documents, updating it means touching all of them. Session 1.2 teaches normalization (splitting data so each fact is stored once) and when to break that rule on purpose.",
    say: "Embedding suits data that is read together and owned by one parent; shared or unbounded data I reference instead.",
    tip: "Documents carry nested data: no join needed to show a product.",
    decode: {
      parts: [{ name: "One document", share: 60, fields: [
        f("_id", "SHOE-42", "Unique key of this product.", true),
        f("price", "3499 (INR)", "Shown to the shopper. The final charged price is rechecked at checkout.", true),
        f("sizes", "list of {size, stock}", "Nested inside the product: a document can hold lists and sub-objects.", true),
        f("attrs", "{ sole: 'foam', drop_mm: 8 }", "Fields only shoes have. A sock document would have different ones.", true)
      ] }, { name: "Timing", share: 40, fields: [
        f("Fetch by key", "about 4 ms for 20", "Key lookups are fast in every database type, because they use an index.", true)
      ] }],
      raw: "{ \"_id\": \"SHOE-42\", \"name\": \"Stride Foam Runner\", \"price\": 3499,\n  \"img\": \"https://cdn.shoeshop.example/42.jpg\",\n  \"sizes\": [ { \"size\": 7, \"stock\": 4 }, { \"size\": 8, \"stock\": 1 },\n             { \"size\": 9, \"stock\": 0 } ],\n  \"attrs\": { \"sole\": \"foam\", \"drop_mm\": 8 } }"
    }
  });

  S.push({
    n: 6, from: "shopper", to: "app", type: "req", at: 8000, ms: 45, info: "Add SHOE-42, size 8 to cart",
    caption: "Eight seconds later the shopper taps 'Add to cart' for size 8.",
    why: "A cart changes often, is read on every page, and is fine to lose in a rare disaster (the shopper re-adds it). That access pattern points to a fast in-memory key-value store, not the main order database.",
    deep: "Choosing a database starts with the access pattern (how data is read and written: how often, by which key, how big, how fresh, how bad if lost). Carts: read and written on every click, always by the shopper's id, small, temporary. Orders: written once, must never be lost, queried in many ways later. Different patterns, different stores.",
    say: "I choose stores by access pattern and cost of loss, not by habit.",
    tip: "Temporary, hot, keyed by user: a key-value job.",
    decode: {
      parts: [{ name: "The request", share: 50, fields: [
        f("Method + path", "POST /cart/items", "POST means 'create or change something'."),
        f("Body", "{ sku: SHOE-42, size: 8, qty: 1 }", "SKU = stock keeping unit, the shop's product code.", true)
      ] }, { name: "Access pattern", share: 50, fields: [
        f("Read by", "user id only", "Always the same key, never 'all carts with shoes'."),
        f("Lifetime", "hours to days", "Expires if abandoned."),
        f("Cost of loss", "low", "Annoying, not money lost.")
      ] }],
      raw: "POST /cart/items HTTP/1.1\nHost: api.shoeshop.example\nAuthorization: Bearer eyJhbGciOi...\nContent-Type: application/json\n\n{ \"sku\": \"SHOE-42\", \"size\": 8, \"qty\": 1 }"
    }
  });

  S.push({
    n: 7, from: "app", to: "kv", type: "write", ms: 0.4, info: "HSET cart:u8841 SHOE-42:8 1 · EXPIRE 7 days",
    caption: "The app stores the cart in the key-value store under the key cart:u8841, and tells it to delete the cart automatically after 7 days.",
    why: "Key-value stores hold data in memory and look it up by exact key, so this takes well under a millisecond. The trade-off: no rich queries, and memory is far more expensive per gigabyte than disk.",
    deep: "A key-value store (Redis, Valkey, Memcached, Amazon DynamoDB) is a giant dictionary: give it a key, get the value. Redis keeps everything in RAM (random-access memory: fast, but cleared on power loss unless the data is also saved to disk) and offers structures like hashes, lists and sorted sets. EXPIRE sets a TTL (time to live) after which the key disappears. Redis can persist to disk (Prompt 5, Session 4), but is usually not the system of record for money. Licence note, verify before relying on it: Redis changed licences in 2024 and added an open-source AGPL option in 2025; Valkey is the Linux Foundation fork.",
    say: "Key-value gives sub-millisecond reads by key; I use it for caches, sessions, carts and counters, never as the only copy of orders.",
    tip: "Database type: key-value (in-memory dictionary, lookup by exact key).",
    predict: { question: "The key-value server restarts at 3 AM and was set up with no snapshots to disk. What happens to cart:u8841?",
      options: ["Nothing, the cart is safe on disk", "The cart is gone; the shopper sees an empty cart next time, but no order or payment is lost", "Order 50213 and every other order are lost too"], answer: 1,
      explain: "RAM is cleared on restart, so without snapshots every key is gone. That is acceptable for a cart (annoying, cheap to rebuild) and exactly why orders live in the relational database, not here. The 'Key-value store as the only copy' replay shows what happens when that rule is broken." },
    decode: {
      parts: [{ name: "Database type", share: 35, fields: [
        f("Type", "Key-value store", "Lookup by exact key only. Extremely fast, very simple."),
        f("Where data lives", "RAM", "Memory, not disk. Optional snapshots to disk.")
      ] }, { name: "The command", share: 40, fields: [
        f("Key", "cart:u8841", "Naming convention object:id keeps keys readable. u8841 is the shopper's user id.", true),
        f("Field + value", "SHOE-42:8 → 1", "Inside the cart (a hash): item size 8, quantity 1.", true),
        f("TTL", "604800 s = 7 days", "Auto-delete abandoned carts.", true)
      ] }, { name: "Cost", share: 25, fields: [
        f("Latency", "about 0.4 ms incl. network", "In-memory plus one short hop inside the data centre.", true)
      ] }],
      raw: "HSET cart:u8841 SHOE-42:8 1\n(integer) 1\nEXPIRE cart:u8841 604800\n(integer) 1"
    }
  });

  S.push({
    n: 8, from: "shopper", to: "app", type: "req", at: 60000, ms: 45, info: "POST /orders · pay ₹3,499",
    caption: "A minute later the shopper taps Pay. Now we are touching money and stock: this goes to the relational database.",
    why: "An order must be all-or-nothing (stock reduced AND order saved AND payment recorded, or none of them), correct under heavy concurrency, and never lost. That is exactly what a relational DBMS with transactions guarantees.",
    deep: "These guarantees are called ACID: Atomic (all steps or none), Consistent (rules such as 'stock never below 0' always hold), Isolated (two checkouts at once do not see each other's half-done work), Durable (once confirmed, it survives a crash). Session 1.4 covers them in depth. Relational databases (PostgreSQL, MySQL, SQL Server, Oracle, SQLite) store data in tables with fixed columns and enforce relationships between tables, which suits money, stock and anything with strict rules.",
    say: "Money and stock go in a relational store with ACID transactions; the faster, looser stores sit around it.",
    tip: "Order + payment + stock: a relational, transactional job.",
    decode: {
      parts: [{ name: "The request", share: 50, fields: [
        f("Method + path", "POST /orders", "Creates an order.", true),
        f("Idempotency key", "7f3c-...-a91e", "A unique id per checkout attempt, so a double tap or a retry cannot create two orders.", true)
      ] }, { name: "What must be true", share: 50, fields: [
        f("All or nothing", "stock − 1, order row, payment row", "If any part fails, none of it happens."),
        f("Never oversell", "stock ≥ 0", "Even if two shoppers pay at the same instant."),
        f("Never lose", "after 'confirmed'", "Even if power fails one second later.")
      ] }],
      raw: "POST /orders HTTP/1.1\nHost: api.shoeshop.example\nAuthorization: Bearer eyJhbGciOi...\nIdempotency-Key: 7f3c2d10-5b8e-4c61-9a2f-0d4e8b7ca91e\nContent-Type: application/json\n\n{ \"items\": [ { \"sku\": \"SHOE-42\", \"size\": 8, \"qty\": 1 } ],\n  \"payment_ref\": \"pay_Q8xT2\" }"
    }
  });
})();
