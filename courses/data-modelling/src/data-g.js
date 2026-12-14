/* ===== Module 1: compare tab, lab, quiz (part G) ===== */
(function () {
  var M = window.COURSE.modules.m1;

  M.compare = {
    bars: [
      { title: "Answering 'sales per city for one month': modelled vs one flat table",
        sub: "Query time in ms, log scale (each gridline is 10 times the last). E.G. illustrative numbers on one PostgreSQL server.",
        series: [["7 modelled tables + FK indexes", "var(--c-hit)"], ["One flat table, books as text", "var(--c-fail)"]],
        groups: [
          { label: "155,000 orders in the month (Pageturn today)", values: [190, 34000], notes: ["index range scan + 2 joins", "full scan + string splitting"] },
          { label: "1.5 million orders in the month (10 times bigger)", values: [1600, 420000], notes: ["still interactive", "7 minutes: dashboard times out"] }
        ],
        note: "The modelled version is not just faster. The flat version is also wrong (three spellings of Pune, two-book orders mispriced), and it gets slower faster because every row repeats the customer and book text." },
      { title: "Changing one customer's email",
        sub: "Time in ms, log scale. E.G. a year of data: about 1.8 million orders.",
        series: [["Customer table, surrogate key", "var(--c-hit)"], ["Flat table, email repeated per order", "var(--c-fail)"]],
        groups: [
          { label: "UPDATE the email", values: [0.3, 650], notes: ["1 row, found by primary key", "scans every row; must change 9 rows, apps usually change 1"] }
        ],
        note: "Speed is the smaller problem. In the flat table the update usually misses rows, so the same customer ends up with two emails: an update anomaly, the first topic of Module 2." }
    ],
    grid: {
      title: "Key choices: what each kind of primary key is good at",
      sub: "Strong = a clear strength; OK = workable; Weak = a known problem. Typical, not absolute.",
      lab: { Y: "Strong", S: "OK", P: "Weak" },
      layers: ["Identity integer (surrogate)", "UUID v4, random (surrogate)", "UUID v7, time-ordered (surrogate)", "Natural key (email, SKU)", "Composite natural key"],
      cols: ["Never changes", "Small, fast joins", "Made without the database", "Meaningful to people", "Blocks business duplicates by itself"],
      cells: [
        ["Y", "Y", "P", "P", "P"],
        ["Y", "P", "Y", "P", "P"],
        ["Y", "S", "Y", "P", "P"],
        ["P", "S", "Y", "Y", "Y"],
        ["P", "P", "Y", "Y", "Y"]
      ],
      note: "No single key is strong everywhere. That is why the usual answer is a surrogate primary key (left-hand strengths) plus the natural key as a UNIQUE NOT NULL constraint (right-hand strength). Random UUIDs scatter inserts across the index; time-ordered UUID v7 reduces that."
    },
    tables: [
      { title: "The three levels of a data model",
        head: ["", "Conceptual", "Logical", "Physical"],
        rows: [
          ["Audience", "Stakeholders, product owners", "Analysts, data and software engineers", "Engineers, DBAs, the database itself"],
          ["Shows", "Entities and named relationships", "+ attributes, identifiers, cardinality, optionality, N:M resolved", "+ table names, data types, NULL rules, constraints, indexes, partitions"],
          ["Leaves out", "Columns, keys, technology", "Database product and its types", "Nothing: it is what runs"],
          ["Pageturn example", "Customer places Order contains Book", "order_line(order_id, book_id, quantity, unit_price)", "CREATE TABLE order_line (... numeric(10,2) ... CHECK ...)"],
          ["Changes when", "The business changes", "Rules or attributes change", "Performance or the platform changes"],
          ["Typical tool", "Whiteboard, draw.io, Miro", "dbdiagram.io, erwin, SqlDBM", "Migrations (Flyway, Liquibase), dbt for warehouses"]
        ] },
      { title: "Relationship types and how to build them",
        head: ["Type", "Example", "Crow's foot", "How to implement", "Watch out"],
        rows: [
          ["One-to-one (1:1)", "Employee and parking spot", "||——o|", "FK with UNIQUE on one side, or merge into one table", "Often a sign the two tables could be one"],
          ["One-to-many (1:N)", "Customer and orders", "||——o<", "FK on the many side (orders.customer_id)", "Index the FK; decide ON DELETE behaviour"],
          ["Many-to-many (N:M)", "Orders and books", ">o——|<", "Associative table with two FKs (order_line)", "Put relationship attributes (quantity, price paid) here"],
          ["Self-referencing", "Employee and their manager", "||——o< (to itself)", "FK to the same table (manager_id → employee)", "Deep hierarchies need recursive queries"],
          ["Optional", "Order and delivery partner (before assignment)", "o|——o<", "Nullable FK", "NULL means 'not yet' or 'none': document which"]
        ] },
      { title: "The keys, side by side",
        head: ["Key", "What it is", "Pageturn example", "Use it for"],
        rows: [
          ["Candidate key", "Any minimal column set that uniquely identifies a row", "book_id, isbn", "Finding your options"],
          ["Primary key", "The chosen candidate key", "book_id", "Identity, and the target of every FK"],
          ["Alternate key", "A candidate key not chosen as PK, kept UNIQUE", "isbn, customer.email", "Blocking duplicates"],
          ["Natural key", "Identifier from the business", "email, ISBN", "Matching with the outside world"],
          ["Surrogate key", "Generated, meaningless identifier", "customer_id 1042", "Stable primary keys"],
          ["Composite key", "Key of two or more columns", "order_line (order_id, line_no)", "Associative and child tables"],
          ["Foreign key", "Column that must match a key in another table", "order_line.book_id", "Relationships and referential integrity"]
        ] },
      { title: "Preview: the operational model vs the analytics model",
        head: ["", "Operational (this module)", "Analytics (Module 4)"],
        rows: [
          ["Built for", "Correct writes, one order at a time", "Fast reads over millions of rows"],
          ["Shape", "Many narrow tables, normalized", "A fact table surrounded by dimension tables (star)"],
          ["Sales per city", "orders ⋈ order_line ⋈ address", "fact_sales ⋈ dim_geography"],
          ["History", "Copied on purpose (price paid)", "Built in (slowly changing dimensions, Module 5)"],
          ["Where it lives", "PostgreSQL, MySQL", "Snowflake, BigQuery, Redshift, Databricks, Fabric"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · Build the bookshop model in PostgreSQL, then try to break it",
    time: "about 25 minutes · free · needs Docker Desktop",
    intro: "You will create the 7 Pageturn tables, load a few rows, watch the database refuse four kinds of bad data, answer the Head of Sales' question, and see the 'author totals add up to more than sales' effect for yourself. Commands work in Windows PowerShell, Mac Terminal and Linux. If you still have the shopdb container from another course, that is fine: this lab uses its own container on port 5433.",
    steps: [
      { t: "1 · Check Docker is running", body: "Docker runs PostgreSQL in an isolated container, so you install nothing else. Start Docker Desktop first.",
        code: "docker --version\ndocker info --format \"{{.ServerVersion}}\"",
        out: "Docker version 27.x or newer\n27.x.x          (any recent version is fine)",
        fix: "'docker not recognized': install Docker Desktop from docker.com, then reopen the terminal.\n'Cannot connect to the Docker daemon' or 'error during connect': Docker Desktop is not running. Start it and wait for 'Engine running'." },
      { t: "2 · Start a PostgreSQL server with a bookshop database", body: "POSTGRES_DB creates an empty database called bookshop on first start. Port 5433 on your machine avoids clashing with any other PostgreSQL on 5432.",
        code: "docker run --name bookshop -e POSTGRES_PASSWORD=learn123 -e POSTGRES_DB=bookshop -p 5433:5432 -d postgres:18\ndocker ps",
        out: "Unable to find image 'postgres:18' locally ... Pull complete   (first time only)\n8a1d...c2   (container id)\nCONTAINER ID  IMAGE        STATUS        PORTS                    NAMES\n8a1d7e3b90c2  postgres:18  Up 4 seconds  0.0.0.0:5433->5432/tcp   bookshop",
        fix: "'port is already allocated': something uses 5433. Change to  -p 5434:5432 .\n'name \"/bookshop\" is already in use': an old container exists. Run  docker rm -f bookshop  and start again.\nStatus shows 'Exited': run  docker logs bookshop  and read the last lines; usually the password variable is missing." },
      { t: "3 · Connect with psql", body: "psql is PostgreSQL's command-line client. We run the copy inside the container.",
        code: "docker exec -it bookshop psql -U postgres -d bookshop",
        out: "psql (18.x)\nType \"help\" for help.\n\nbookshop=#",
        fix: "'the database system is starting up' or 'connection refused': wait 5 seconds after docker run and retry.\n'database \"bookshop\" does not exist': the container was created earlier without POSTGRES_DB. Run  CREATE DATABASE bookshop;  then  \\c bookshop ." },
      { t: "4 · Create the physical model", body: "Paste the whole block at the bookshop=# prompt. This is the DDL from step 8 of the scene.",
        code: "CREATE TABLE customer (\n  customer_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  email text NOT NULL UNIQUE,\n  full_name text NOT NULL,\n  created_at timestamptz NOT NULL DEFAULT now());\nCREATE TABLE address (\n  address_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  customer_id bigint NOT NULL REFERENCES customer,\n  line1 text NOT NULL, city text NOT NULL, pincode char(6) NOT NULL);\nCREATE TABLE book (\n  book_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  isbn char(13) UNIQUE,\n  title text NOT NULL,\n  list_price numeric(10,2) NOT NULL CHECK (list_price >= 0));\nCREATE TABLE author (\n  author_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  full_name text NOT NULL);\nCREATE TABLE book_author (\n  book_id bigint NOT NULL REFERENCES book,\n  author_id bigint NOT NULL REFERENCES author,\n  PRIMARY KEY (book_id, author_id));\nCREATE TABLE orders (\n  order_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  customer_id bigint NOT NULL REFERENCES customer,\n  ship_address_id bigint NOT NULL REFERENCES address,\n  ordered_at timestamptz NOT NULL DEFAULT now(),\n  status text NOT NULL DEFAULT 'placed');\nCREATE TABLE order_line (\n  order_id bigint NOT NULL REFERENCES orders,\n  line_no smallint NOT NULL,\n  book_id bigint NOT NULL REFERENCES book,\n  quantity int NOT NULL CHECK (quantity > 0),\n  unit_price numeric(10,2) NOT NULL,\n  PRIMARY KEY (order_id, line_no));\nCREATE INDEX ON orders (customer_id);\nCREATE INDEX ON orders (ordered_at);\nCREATE INDEX ON order_line (book_id);\n\\dt",
        out: "CREATE TABLE     (7 times)\nCREATE INDEX     (3 times)\n           List of relations\n Schema |    Name     | Type  |  Owner\n--------+-------------+-------+----------\n public | address     | table | postgres\n public | author      | table | postgres\n public | book        | table | postgres\n public | book_author | table | postgres\n public | customer    | table | postgres\n public | order_line  | table | postgres\n public | orders      | table | postgres\n(7 rows)",
        fix: "'relation \"customer\" does not exist' on the address table: tables were pasted out of order. Parents (customer, book, author) must exist before children that reference them. Paste the block again from the top.\n'relation ... already exists': it was created earlier. Carry on, or start clean with  DROP TABLE order_line, orders, book_author, author, book, address, customer;\nA prompt like  bookshop(#  means psql is waiting for a closing bracket or semicolon." },
      { t: "5 · Load a few rows", body: "Two customers, two books, three authors (the second book has two authors), two orders. Identity columns start at 1 in a fresh database, so the ids below line up.",
        code: "INSERT INTO customer (email, full_name) VALUES ('asha@example.com','Asha Rao'), ('ben@example.com','Ben Das');\nINSERT INTO address (customer_id, line1, city, pincode) VALUES (1,'12 FC Road','Pune','411004'), (2,'4 MG Road','Bengaluru','560001');\nINSERT INTO book (isbn, title, list_price) VALUES ('9780000000001','The Long Monsoon',499), ('9780000000002','Data on a Napkin',350);\nINSERT INTO author (full_name) VALUES ('R. Iyer'), ('M. Khan'), ('L. Sen');\nINSERT INTO book_author VALUES (1,1), (2,2), (2,3);\nINSERT INTO orders (customer_id, ship_address_id) VALUES (1,1), (2,2);\nINSERT INTO order_line VALUES (1,1,1,1,499.00), (1,2,2,2,350.00), (2,1,2,1,350.00);",
        out: "INSERT 0 2\nINSERT 0 2\nINSERT 0 2\nINSERT 0 3\nINSERT 0 3\nINSERT 0 2\nINSERT 0 3",
        fix: "A foreign key error on address or orders: an earlier INSERT failed or ran twice, so ids shifted. Check with  SELECT * FROM customer;  and use the ids you see, or drop and recreate the tables (step 4 fix).\n'cannot insert a non-DEFAULT value into column \"customer_id\"': you tried to give an id to an identity column. Leave the id out; the database makes it." },
      { t: "6 · Try to break the rules", body: "Run these one at a time. Every one should fail. Each error names the constraint that stopped it: that is the physical model doing its job.",
        code: "INSERT INTO order_line VALUES (1, 3, 999, 1, 100);\nINSERT INTO customer (email, full_name) VALUES ('asha@example.com', 'Asha Again');\nINSERT INTO order_line VALUES (2, 2, 1, 0, 499);\nDELETE FROM book WHERE book_id = 2;",
        out: "ERROR:  insert or update on table \"order_line\" violates foreign key constraint \"order_line_book_id_fkey\"\nDETAIL:  Key (book_id)=(999) is not present in table \"book\".\n\nERROR:  duplicate key value violates unique constraint \"customer_email_key\"\nDETAIL:  Key (email)=(asha@example.com) already exists.\n\nERROR:  new row for relation \"order_line\" violates check constraint \"order_line_quantity_check\"\nDETAIL:  Failing row contains (2, 2, 1, 0, 499.00).\n\nERROR:  update or delete on table \"book\" violates foreign key constraint \"..._book_id_fkey\" on table \"order_line\" (or \"book_author\")\nDETAIL:  Key (book_id)=(2) is still referenced from table ...",
        fix: "One of them succeeded? Then that rule is missing from your table. Compare with  \\d order_line  (step 8) and look for the missing REFERENCES, UNIQUE or CHECK.\nThe last error may name book_author or order_line: both reference book 2, and either check can fire first. Both are correct." },
      { t: "7 · Answer the Head of Sales", body: "Sales per delivery city. Then change count(DISTINCT o.order_id) to count(*) and run it again to see the fan-out trap from step 13.",
        code: "SELECT a.city,\n       count(DISTINCT o.order_id)       AS orders,\n       sum(ol.quantity * ol.unit_price) AS revenue\nFROM   orders o\nJOIN   order_line ol ON ol.order_id  = o.order_id\nJOIN   address    a  ON a.address_id = o.ship_address_id\nGROUP  BY a.city\nORDER  BY revenue DESC;",
        out: "   city    | orders | revenue\n-----------+--------+---------\n Pune      |      1 | 1199.00\n Bengaluru |      1 |  350.00\n(2 rows)\n\nwith count(*):  Pune shows 2 orders   ← it counted lines, not orders",
        fix: "'column reference \"order_id\" is ambiguous': both tables have order_id; prefix it with o. or ol. as above.\nRevenue is 1549 for one city: the join to address is missing, so GROUP BY has nothing to split on." },
      { t: "8 · Sales by author, and why it adds up to more", body: "A book with two authors counts for both. This is correct for 'author performance', and wrong if you then add the author rows to get total sales.",
        code: "SELECT au.full_name, sum(ol.quantity * ol.unit_price) AS revenue\nFROM   order_line ol\nJOIN   book_author ba ON ba.book_id   = ol.book_id\nJOIN   author      au ON au.author_id = ba.author_id\nGROUP  BY au.full_name\nORDER  BY revenue DESC;\n\\d order_line",
        out: " full_name | revenue\n-----------+---------\n M. Khan   | 1050.00\n L. Sen    | 1050.00\n R. Iyer   |  499.00\n(3 rows)          sum = 2599, but real sales = 1549\n\n                Table \"public.order_line\"\n   Column   |     Type      | Nullable\n order_id   | bigint        | not null\n line_no    | smallint      | not null\n book_id    | bigint        | not null\n quantity   | integer       | not null\n unit_price | numeric(10,2) | not null\nIndexes:  \"order_line_pkey\" PRIMARY KEY, btree (order_id, line_no)\n          \"order_line_book_id_idx\" btree (book_id)\nCheck constraints:  \"order_line_quantity_check\" CHECK (quantity > 0)\nForeign-key constraints:  order_line_book_id_fkey, order_line_order_id_fkey",
        fix: "M. Khan and L. Sen may swap places: ties have no guaranteed order. Add  , au.full_name  to ORDER BY to fix it.\n\\d output has more columns (Collation, Default) and different spacing on your screen; the content is what matters." },
      { t: "9 · Optional: see the diagram", body: "In DBeaver (free), connect to host localhost, port 5433, database bookshop, user postgres, password learn123, then right-click the schema and choose View Diagram. Or paste the DBML from step 9 of the scene into dbdiagram.io.",
        code: "Host: localhost   Port: 5433   Database: bookshop\nUser: postgres    Password: learn123",
        out: "An ER diagram with 7 tables and 7 relationship lines.",
        fix: "'Connection refused': the container is stopped. Run  docker start bookshop .\n'password authentication failed': the password is the one you set in step 2." },
      { t: "10 · Stop or remove the server", body: "Keep it for Module 2: we will break this design on purpose and normalize it back.",
        code: "\\q\ndocker stop bookshop        # keep the data for Module 2\ndocker start bookshop       # later, to resume\ndocker rm -f bookshop       # only to delete everything",
        out: "bookshop",
        fix: "'No such container': it was already removed. Re-run steps 2, 4 and 5." }
    ]
  };

  M.quiz = { pass: 4, items: [
    { q: "Which belongs in the logical model but not the conceptual model?",
      options: ["The entity Customer", "Cardinality and attributes such as email, with customer_id as the identifier", "The data type numeric(10,2)"], answer: 1,
      explain: "Conceptual is entities and verbs only. Logical adds attributes, identifiers and cardinality. Data types such as numeric(10,2) belong to the physical model for a specific database." },
    { q: "A course has many students and a student takes many courses. Each enrolment has a grade. Where does grade go?",
      options: ["On the student table", "On the course table", "On an enrolment table with student_id and course_id"], answer: 2,
      explain: "Many-to-many becomes an associative table, and the grade is a fact about one student in one course: an attribute of the relationship." },
    { q: "Read this: Department ||——o< Employee",
      options: ["Each department has exactly one employee", "A department has zero or many employees; each employee belongs to exactly one department", "An employee can belong to many departments"], answer: 1,
      explain: "At the Employee end, o< means zero or many. At the Department end, || means exactly one." },
    { q: "Why keep email as UNIQUE when customer_id is already the primary key?",
      options: ["It is not needed; the primary key already prevents duplicates", "Because customer_id is generated, it would happily give the same person two ids. UNIQUE on email blocks duplicate accounts", "To make email the foreign key in orders"], answer: 1,
      explain: "A surrogate key is unique by construction, so it never detects a business duplicate. The natural key's UNIQUE constraint does." },
    { q: "A month's report joins orders to order_line and uses count(*) for 'orders'. What is wrong?",
      options: ["Nothing", "It counts lines, not orders, because the join repeats each order once per line; use count(DISTINCT o.order_id)", "count(*) ignores NULLs"], answer: 1,
      explain: "Joining a header to its lines fans out rows. Count the header key with DISTINCT, or aggregate the lines first. You saw this in Lab step 7." }
  ] };
})();
