/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Data model", "A written-down agreement about what is stored and how it connects.", "A structured description of entities, attributes, relationships and rules, at conceptual, logical or physical level.", "The Pageturn bookshop model: 7 tables, 7 foreign keys."),
    g("Conceptual model", "The business picture: things and verbs.", "Entities and named relationships in business language, without attributes or keys.", "Customer places Order contains Book written by Author."),
    g("Logical model", "The detailed plan, any database.", "Entities with attributes, identifiers, cardinality and optionality, many-to-many resolved, independent of DBMS.", "order_line(order_id, book_id, quantity, unit_price)."),
    g("Physical model", "The real tables in one database.", "DBMS-specific tables, data types, NULL rules, constraints, indexes, partitions.", "CREATE TABLE order_line (... numeric(10,2) ...) in PostgreSQL."),
    g("Entity", "A thing the business tracks and can tell apart.", "A class of objects with an identity, which becomes a table in a relational model.", "Customer, Book, Order."),
    g("Attribute", "A property of an entity.", "A single-valued characteristic of an entity, which becomes a column.", "customer.email, book.title."),
    g("Relationship", "A link between two entities, named by a verb.", "An association between entity instances, implemented with foreign keys.", "A customer places orders."),
    g("Cardinality", "How many: one or many.", "The maximum number of instances of one entity that can relate to one instance of another.", "One customer, many orders (1:N)."),
    g("Optionality", "Is zero allowed?", "The minimum participation in a relationship: optional (0) or mandatory (1). Also called modality.", "A customer may have zero orders."),
    g("One-to-many (1:N)", "One parent, many children.", "Implemented by a foreign key on the 'many' side.", "orders.customer_id → customer."),
    g("Many-to-many (N:M)", "Many on both sides.", "Cannot be stored directly in relational tables; resolved with an associative table.", "Order and Book, through order_line."),
    g("Associative entity", "The table in the middle.", "An entity that resolves N:M, holding foreign keys to both sides plus attributes of the relationship. Also junction, bridge or link table.", "order_line, book_author."),
    g("Primary key (PK)", "The column that identifies one row.", "A chosen candidate key: unique, not null, and stable.", "customer.customer_id = 1042."),
    g("Foreign key (FK)", "A pointer to another table's row.", "A column whose values must match a primary (or unique) key in the referenced table, enforcing referential integrity.", "order_line.book_id → book.book_id."),
    g("Candidate key", "Any column set that could be the PK.", "A minimal set of attributes that uniquely identifies each row.", "book_id, or isbn."),
    g("Natural key", "An identifier from the real world.", "A candidate key made of business data.", "Email, ISBN, PAN number, SKU."),
    g("Surrogate key", "A meaningless generated id.", "A system-generated key with no business meaning, such as an identity integer or UUID.", "customer_id 1042."),
    g("Composite key", "A key made of several columns.", "A primary or candidate key with more than one attribute.", "order_line (order_id, line_no)."),
    g("Referential integrity", "No pointer to nothing.", "Every foreign key value matches an existing key in the referenced table; enforced by FK constraints.", "Order line for book 999 is refused."),
    g("ER diagram", "The picture of the model.", "Entity relationship diagram: entities as boxes, relationships as lines, with notation for cardinality.", "The Pageturn diagram in crow's foot notation."),
    g("Crow's foot notation", "Bars, circles and three-pronged feet on line ends.", "ER notation where | means one, o means zero, and a crow's foot means many; inner mark is maximum, outer is minimum.", "Customer ||——o< Order."),
    g("Migration", "A numbered script that changes the schema.", "A versioned, repeatable DDL change applied in order to every environment.", "V1__create_bookshop.sql."),
    g("Grain", "What one row means.", "The level of detail of a table: one row per what. Central in analytics (Module 4).", "order_line: one row per book per order.")
  ];

  M.flashcards = [
    { q: "Conceptual vs logical vs physical, one line each?", a: "Business things and verbs · attributes, keys, cardinality (any DB) · real tables, types, constraints, indexes (one DB)." },
    { q: "Where does the foreign key go in a one-to-many?", a: "On the 'many' side: orders.customer_id." },
    { q: "How do you store a many-to-many?", a: "An associative table with an FK to each side, plus the relationship's own attributes (quantity, price paid)." },
    { q: "Three rules a primary key must satisfy?", a: "Unique, never null, never changes." },
    { q: "Natural vs surrogate key?", a: "Natural comes from the business (email, ISBN); surrogate is generated and meaningless (1042). Use surrogate PK + natural key UNIQUE." },
    { q: "Read: Customer ||——o< Order", a: "One customer has zero or many orders; each order has exactly one customer." },
    { q: "Cardinality vs optionality?", a: "Cardinality = maximum (one or many). Optionality = minimum (zero or one)." },
    { q: "Why copy unit_price onto order_line?", a: "The price paid is a different fact from today's list price; history must not change when prices do." },
    { q: "Why is a comma-separated list in a column a bug?", a: "It hides a missing table: cannot join, index, count or validate items." },
    { q: "Why count(DISTINCT order_id) after joining order_line?", a: "The join repeats each order once per line; plain count would count lines." },
    { q: "Does PostgreSQL index foreign keys automatically?", a: "No. PKs and UNIQUE get indexes automatically; add indexes on FK columns yourself." },
    { q: "Hidden entity in 'customers buy books'?", a: "Order (and its lines). Events and transactions are often hidden entities." }
  ];

  M.summary = [
    "A data model writes down what the business tracks and the rules between those things. Start from the questions and rules, not from tables or screens.",
    "Three levels: conceptual (entities and verbs, for stakeholders), logical (attributes, keys, cardinality, any database), physical (types, constraints, indexes in one database).",
    "Ask cardinality in both directions and ask whether zero is allowed. Write the answers as numbered business rules.",
    "One-to-many: foreign key on the many side. Many-to-many: an associative table that also holds the relationship's own facts.",
    "Surrogate primary keys for stability; natural keys enforced with UNIQUE so duplicates cannot get in.",
    "Make rules executable in the physical model: NOT NULL, REFERENCES, UNIQUE, CHECK, exact money types, and indexes on foreign keys.",
    "Capture history on purpose: price paid on the line, the exact address used on the order.",
    "A good model makes the business question a simple join; a flat table makes it string parsing and wrong totals."
  ];

  M.cheatsheet = [
    "LEVELS    conceptual = things + verbs · logical = + attributes, keys, cardinality · physical = + types, constraints, indexes",
    "READ      nouns → entities · verbs → relationships · 'how much' → measures · 'per X' → what each fact must carry",
    "ASK       one A has how many B? one B has how many A? can it be zero? does history matter?",
    "CROW      ||  one and only one · o|  zero or one · |<  one or many · o<  zero or many (inner = max, outer = min)",
    "1:N       FK on the many side            orders.customer_id → customer",
    "N:M       associative table              order_line(order_id, book_id, quantity, unit_price)",
    "1:1       FK + UNIQUE on either side     (or merge the two tables)",
    "KEYS      PK: unique, not null, never changes · surrogate PK + natural key UNIQUE NOT NULL",
    "TYPES     ids bigint identity · money numeric(p,s), never float · moments timestamptz",
    "RULES     NOT NULL · REFERENCES · UNIQUE · CHECK · index every FK used in joins (PostgreSQL won't)",
    "HISTORY   copy price paid onto the line · never edit an address used by an order, add a new row",
    "QUERY     joining header to lines? count(DISTINCT header_id)"
  ];

  M.checklist = [
    { kind: "Explain", text: "conceptual vs logical vs physical, and who each is for" },
    { kind: "Explain", text: "cardinality vs optionality, reading crow's foot out loud" },
    { kind: "Explain", text: "natural vs surrogate keys, and why both are kept" },
    { kind: "Do", text: "turn a business sentence into entities, rules and an ER diagram" },
    { kind: "Do", text: "write the DDL with PKs, FKs, UNIQUE and CHECK, and run it (Lab 1)" },
    { kind: "Debug", text: "a flat table, a list-in-a-column and a wrong cardinality, and fix each" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Wrong cardinality' replay, why did Sales see about 232,000 orders instead of about 155,000, which single question at step 2 would have prevented it, and which table fixes it?";

  M.whatChanged = "What changed: one sentence from Sales became 5 business rules, 4 conceptual entities, 7 logical entities with keys and cardinality, and 7 physical tables with 7 foreign keys. One real order became 3 rows that point to customer, book and address by key, and the original question became one join with a GROUP BY.";

  M.progressNote = "PROGRESS NOTE · Data Modelling course\nDone: Module 1 Foundations (conceptual, logical, physical; entities, attributes, relationships; 1:1, 1:N, N:M; PK, FK, natural, surrogate, composite keys; crow's foot)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nMini-project 1 (my business question modelled): [sent / not sent]\nWeak spots: [fill in from quiz misses, or leave for me to fill]\nTeach-back: [sent / not sent]\nNext: Module 2 Normalization and anomalies (1NF to BCNF, functional dependencies, denormalizing on purpose)";

  M.next = { id: "m2", label: "Module 2", title: "Normalization and anomalies",
    text: "We take the 'one flat table' from this module's What breaks replay and fix it by the book. You will see the three anomalies (update, insert, delete) happen live, learn functional dependencies in plain words, and normalize step by step through 1NF, 2NF, 3NF and BCNF while duplicate data disappears from the flow table. Then we denormalize on purpose, and you will learn when that is the right call (spoiler: analytics, which leads into star schemas in Module 4).",
    how: "Take the 5-question quiz, send me your score and your teach-back, then say \"next module\"." };
})();
