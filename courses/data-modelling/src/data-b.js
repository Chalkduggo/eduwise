/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 25-minute lab",
  title: "From question to schema",
  subtitle: "One business question becomes a conceptual, logical and physical model",
  scenario: "Pageturn, an online bookshop, takes about 5,000 orders a day. The Head of Sales asks: 'Which customers buy which books, and how much do we sell per city each month?' You are the data modeller. Follow the question as it becomes a conceptual model (the business words), a logical model (attributes, keys and cardinality), and a physical model (real PostgreSQL tables). Then watch a real order land in those tables, and the dashboard answer the original question a month later. Every decode shows the model artifact at that stage: the entity list, the crow's foot notation, the DDL, the rows and the SQL.",
  fits: "Module 1 of 10. It gives you the vocabulary and the three-level workflow that every later module uses. Module 2 (normalization) explains why we split data the way we do here; Module 3 tunes the physical model; Modules 4 to 7 build the analytics side (star schemas, history, warehouse layers), which is closest to your data and BI work.",
  whyDefault: "Following one question from a stakeholder's sentence to a working dashboard shows that a data model is a set of business rules written down, not a drawing for its own sake.",
  goal: [
    "Explain conceptual, logical and physical models in one sentence each, and say who each one is for",
    "Find entities, attributes and relationships in a plain business sentence, and set cardinality (1:1, 1:N, N:M) by asking the right questions",
    "Resolve a many-to-many relationship with an associative (junction) table, and choose primary, foreign, natural and surrogate keys with reasons",
    "Read and draw a simple ER diagram in crow's foot notation, and turn it into CREATE TABLE statements"
  ],
  essential: [
    ["Essential", "Conceptual vs logical vs physical model, and the audience for each"],
    ["Essential", "Entity, attribute, relationship, cardinality (1:1, 1:N, N:M), optionality (zero or one, one and only one)"],
    ["Essential", "Resolving N:M with an associative table such as order_line"],
    ["Essential", "Primary key, foreign key, natural key, surrogate key, composite key"],
    ["Essential", "Reading crow's foot notation"],
    ["Good to know", "Weak entities, attributes of a relationship (quantity lives on the line, not the order)"],
    ["Good to know", "Price at time of sale vs current price: storing history on purpose"],
    ["Optional now", "Chen notation, UML class diagrams, IDEF1X (other ways to draw the same ideas)"]
  ],
  preCheck: [
    { q: "A customer can place many orders, and each order belongs to exactly one customer. Where does the link between them usually live?",
      options: ["A customer_id column in the orders table", "An order_id column in the customer table", "A separate table with customer_id and order_id"], answer: 0,
      explain: "In a one-to-many relationship the 'many' side carries the foreign key. Each order row points at its one customer. Putting order_id on customer would allow only one order per customer." },
    { q: "One order can contain many books, and one book appears in many orders. What kind of relationship is that?",
      options: ["One-to-one", "One-to-many", "Many-to-many"], answer: 2,
      explain: "Many on both sides is many-to-many (N:M). Relational tables cannot store it directly; you add a table in the middle (order_line). That is step 6 of the scene." },
    { q: "Is a customer's email address a good primary key?",
      options: ["Yes, it is unique and meaningful", "Usually no: it can change, and every table that points to it would have to change too", "Yes, as long as it is stored in lower case"], answer: 1,
      explain: "A primary key should never change. Emails change. Keep email as a UNIQUE column, and use a meaningless surrogate key (customer_id) as the primary key. The 'Email as primary key' replay shows the damage." }
  ],
  analogy: {
    text: "Think of building a house. The conceptual model is the conversation with the family: 'we need three bedrooms, a kitchen next to the dining room, and the kids' rooms near ours'. Rooms and how they connect, no measurements. The logical model is the architect's floor plan: every room has a size, every door is drawn, and it says which room opens into which, but it does not yet say brick or concrete. The physical model is the builder's construction drawing: exact materials, wiring, plumbing, the local building code. You would never pour concrete from the family conversation, and you would never show the family the wiring diagram to agree the layout. Each level is for a different person and answers a different question.",
    breaksWhen: "A house is built once. A data model changes every month as the business changes, so you keep all three levels alive and versioned (as migrations), not as a one-off drawing. Also, a house's rooms are physical; entities in a model are business concepts, and some (like order_line) exist only because tables need them."
  },
  overview: {
    simple: "A data model is a written-down agreement about what the business keeps track of and how those things connect. You build it in three levels. Conceptual: the main things (entities) such as Customer, Order and Book, and how they relate ('a customer places orders'), in business words. Logical: each entity's details (attributes such as name and email), a unique identifier for each one (the primary key), and how many of each can connect (cardinality: one-to-one, one-to-many, many-to-many). Physical: the real tables, column types and rules in a specific database, such as PostgreSQL. A good model makes wrong data hard to store and the business's questions easy to answer.",
    detailed: "Conceptual model: entities (things the business cares about and can tell apart), relationships (verbs between them) and business rules, with no columns or keys; audience is stakeholders. Logical model: adds attributes (properties of an entity), identifiers, cardinality and optionality (is the relationship required? zero or one, exactly one, zero or many, one or many), and resolves many-to-many relationships into associative entities, independent of any database product. Physical model: maps to a DBMS with table names, data types (bigint, numeric(10,2), timestamptz), NULL rules, primary and foreign key constraints, CHECK and UNIQUE constraints, indexes and sometimes partitions. Keys: a candidate key is any column set that uniquely identifies a row; the chosen one is the primary key; a natural key comes from the business (ISBN, email), a surrogate key is generated and meaningless (an identity number or UUID); a composite key uses several columns; a foreign key is a column that must match a primary key in another table, which is how relationships are enforced. Draw it as an ER diagram (entity relationship diagram), most often in crow's foot notation: a bar means one, a circle means zero (optional), a three-pronged crow's foot means many.",
    interview: "Show the workflow, not just the boxes: start from the business questions and rules, confirm the grain and cardinality by asking concrete questions ('can one order ship to two addresses?'), then go conceptual, logical, physical. Say why each key is what it is: surrogate primary keys because natural keys change and are wide; natural keys still enforced with UNIQUE so duplicates cannot sneak in. Point out attributes that belong to a relationship (quantity and price paid live on order_line, not on order or book) and history you must capture on purpose (price at time of sale, the shipping address used). Mention the trade-off: an OLTP model is normalized for correct writes, and the analytics model (a star schema, Module 4) is reshaped for fast reads. Avoid drawing tables before you know what questions they must answer."
  },
  tradeoffs: [
    "More entities and tables make each fact live in one place (easy to keep correct), but answering a question needs more joins",
    "Surrogate keys are stable and compact, but they mean nothing to people, so you must still enforce the natural key with UNIQUE or duplicates appear",
    "Modelling every possible future rule up front slows delivery; modelling too little forces painful migrations later. Model what today's questions and rules need, and leave room to grow",
    "Copying the price onto order_line duplicates data on purpose, because the price at the time of sale is a different fact from today's price",
    "A model that is perfect for writing orders (normalized) is rarely the fastest for dashboards; analytics usually gets its own reshaped model (Module 4)"
  ],
  facts: {
    problem: "Different people store the same business facts in different, inconsistent ways, so data contradicts itself, wrong data gets in, and every new question needs custom code.",
    useWhen: "Before building any database, pipeline, warehouse table or dashboard that more than one person will rely on, and every time the business adds a new kind of thing to track.",
    avoidWhen: "Do not over-model a throwaway prototype or a one-off analysis file. Do not skip straight to physical tables for a shared system: that is where most expensive mistakes start.",
    numbers: "E.G. Pageturn: 5,000 orders a day, about 1.6 books per order, 7 tables, 7 foreign keys. An order is about 60 bytes and each order line about 40 bytes before indexes. A month of order lines (about 240,000 rows) joins and sums in well under a second with the right indexes.",
    tools: "Drawing: dbdiagram.io (DBML), draw.io, Lucidchart, erwin Data Modeler, ER/Studio, SqlDBM. From a live database: DBeaver and pgAdmin ER views. As code: migrations (Flyway, Liquibase, Alembic), dbt for warehouse models.",
    failsHow: "One flat spreadsheet-style table (update anomalies, wrong totals), wrong cardinality (one book per order), keys that change (email as primary key), missing foreign keys (orphan rows), or modelling from the screens instead of from business rules."
  },
  layers: { biz: ["stakeholder", "modeller"], model: ["conceptual", "logical", "physical"], db: ["physical", "app", "db"], bi: ["db", "bi"] },
  seqOrder: ["stakeholder", "modeller", "conceptual", "logical", "physical", "app", "db", "bi"],
  zones: [
    { id: "bizz", x: 12, y: 18, w: 150, h: 470, label: "BUSINESS", cls: "az" },
    { id: "modz", x: 170, y: 18, w: 392, h: 470, label: "MODEL · CONCEPTUAL → LOGICAL → PHYSICAL", cls: "region" },
    { id: "dbz", x: 570, y: 18, w: 150, h: 470, label: "DATABASE · OLTP", cls: "region" },
    { id: "biz2", x: 728, y: 18, w: 140, h: 470, label: "ANALYTICS", cls: "az" }
  ],
  nodes: [
    { id: "stakeholder", kind: "person", label: "Head of Sales", short: "Sales", sub: "asks the question", x: 88, y: 140 },
    { id: "modeller", kind: "laptop", label: "Data modeller", short: "Modeller", sub: "you · whiteboard", x: 88, y: 370 },
    { id: "conceptual", kind: "cloud", label: "Conceptual model", short: "Conceptual", sub: "4 entities · no columns", x: 260, y: 120 },
    { id: "logical", kind: "doc", label: "Logical model", short: "Logical", sub: "7 entities · keys · 1:N", x: 455, y: 245 },
    { id: "physical", kind: "tray", label: "Physical model (DDL)", short: "Physical", sub: "PostgreSQL · 7 tables", x: 290, y: 405 },
    { id: "app", kind: "phone", label: "Shop app", short: "App", sub: "about 5,000 orders/day", x: 645, y: 110 },
    { id: "db", kind: "cylinder", label: "Orders database", short: "Database", sub: "PostgreSQL · bookshop", x: 645, y: 320 },
    { id: "bi", kind: "chart", label: "Sales dashboard", short: "Dashboard", sub: "per city · per month", x: 798, y: 220 }
  ],
  links: [
    { from: "stakeholder", to: "modeller" }, { from: "modeller", to: "conceptual" }, { from: "conceptual", to: "logical" },
    { from: "modeller", to: "logical" }, { from: "logical", to: "physical" }, { from: "physical", to: "db" },
    { from: "app", to: "db" }, { from: "bi", to: "db" }
  ],
  infoAt: [14, 508],
  load: { min: 100, max: 200000, start: 58, unit: "orders/day" },
  loadModel: function (r, f) {
    var use = {}, flat = f.id === "flat", card = f.id === "wrongcard", gb;
    if (flat) { use.db = r / 12000; use.bi = r / 16000; gb = r * 365 * 1.6 * 700 / 1e9; }
    else { use.db = r / (card ? 95000 : 120000); use.bi = r / (card ? 130000 : 160000); gb = r * 365 * 200 / 1e9; }
    var over = Object.keys(use).some(function (k) { return use[k] >= 1; });
    function g(x) { return x < 1 ? Math.round(x * 1000) + " MB" : (Math.round(x * 10) / 10) + " GB"; }
    return { use: use, ok: !over,
      line1: r.toLocaleString("en-IN") + " ORDERS/DAY · " + (flat ? "ONE FLAT TABLE" : card ? "ONE BOOK PER ORDER ROW" : "7 NORMALIZED TABLES") + " · E.G. " + g(gb) + " PER YEAR",
      line2: flat ? (over ? "Every dashboard query splits comma lists and scans wide text rows: E.G. the monthly report passes 30 seconds and times out" : "Works at this size, but each row repeats the customer's name, email and every book title, and totals are already wrong") :
        card ? (over ? "Duplicated order rows double the scan and the counts: E.G. the report slows and still shows the wrong number of orders" : "Fast enough, but every two-book order is stored as two orders, so order counts and basket size are wrong") :
        over ? "E.G. past about 120,000 orders a day the live database should not serve monthly reports: move them to a replica or a star-schema warehouse (Module 4)" : "E.G. monthly sales per city joins 3 tables and returns in about 0.2 s with indexes on the foreign keys" };
  },
  steps: []
};
