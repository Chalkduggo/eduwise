/* ===== Module 1 steps 8-14 (part D): physical, sign-off, first order, dashboard ===== */
(function () {
  var S = window.COURSE.modules.m1.steps, MIN = 60000, H = 3600000, DAY = 86400000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 8, from: "logical", to: "physical", type: "write", at: DAY, ms: 45 * MIN, info: "Physical: types, NOT NULL, CHECK, UNIQUE, FK indexes (DDL)",
    caption: "Next morning you turn the logical model into PostgreSQL tables: exact data types, which columns may be empty, rules such as quantity above zero, and indexes for the joins the dashboard will need.",
    why: "The physical model is where rules become impossible to break. A rule that lives only in a diagram or a wiki will be broken by the first script that forgets it.",
    deep: "Choices made here: data types (bigint for ids, numeric(10,2) for money so ₹350.10 is stored exactly, never a float; timestamptz for moments in time; text for strings), NULL rules (NOT NULL wherever the business says 'must have'), constraints (PRIMARY KEY, FOREIGN KEY via REFERENCES, UNIQUE, CHECK), defaults (ordered_at defaults to now()), and indexes. PostgreSQL creates indexes for PRIMARY KEY and UNIQUE automatically but not for foreign keys, so you add indexes on orders.customer_id, orders.ordered_at and order_line.book_id to keep joins and date filters fast. 'orders' is plural because ORDER is a reserved SQL word. Module 3 goes deep on these choices.",
    say: "In the physical model I make the business rules executable: NOT NULL, foreign keys, UNIQUE and CHECK constraints, exact money types, and indexes that match the real queries.",
    tip: "Model level: physical. Database-specific DDL.",
    decode: {
      parts: [{ name: "Types", share: 35, fields: [
        f("ids", "bigint GENERATED ALWAYS AS IDENTITY", "A surrogate key the database counts up by itself. bigint will not run out."),
        f("money", "numeric(10,2)", "Exact decimals. Floats would store 0.1 as 0.1000000000000000055 and totals drift."),
        f("moments", "timestamptz", "A point in time, stored in UTC and shown in your time zone (IST).")
      ] }, { name: "Rules made real", share: 40, fields: [
        f("NOT NULL", "on every 'must have'", "An order without a customer is refused."),
        f("CHECK (quantity > 0)", "order_line", "Nobody can buy zero or minus two books."),
        f("REFERENCES", "7 foreign keys", "A line pointing to book 999 that does not exist is refused.")
      ] }, { name: "Indexes", share: 25, fields: [
        f("Automatic", "every PK and UNIQUE", "PostgreSQL builds these for you."),
        f("Added by hand", "orders(customer_id), orders(ordered_at), order_line(book_id)", "Foreign keys are not indexed automatically in PostgreSQL. These match the dashboard's joins and date filter.")
      ] }],
      raw: "CREATE TABLE customer (\n  customer_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  email       text NOT NULL UNIQUE,\n  full_name   text NOT NULL,\n  created_at  timestamptz NOT NULL DEFAULT now()\n);\nCREATE TABLE address (\n  address_id  bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  customer_id bigint NOT NULL REFERENCES customer,\n  line1       text NOT NULL,\n  city        text NOT NULL,\n  pincode     char(6) NOT NULL\n);\nCREATE TABLE book (\n  book_id     bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  isbn        char(13) UNIQUE,\n  title       text NOT NULL,\n  list_price  numeric(10,2) NOT NULL CHECK (list_price >= 0)\n);\nCREATE TABLE author (\n  author_id   bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  full_name   text NOT NULL\n);\nCREATE TABLE book_author (\n  book_id     bigint NOT NULL REFERENCES book,\n  author_id   bigint NOT NULL REFERENCES author,\n  PRIMARY KEY (book_id, author_id)\n);\nCREATE TABLE orders (\n  order_id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  customer_id     bigint NOT NULL REFERENCES customer,\n  ship_address_id bigint NOT NULL REFERENCES address,\n  ordered_at      timestamptz NOT NULL DEFAULT now(),\n  status          text NOT NULL DEFAULT 'placed'\n);\nCREATE TABLE order_line (\n  order_id   bigint NOT NULL REFERENCES orders,\n  line_no    smallint NOT NULL,\n  book_id    bigint NOT NULL REFERENCES book,\n  quantity   int NOT NULL CHECK (quantity > 0),\n  unit_price numeric(10,2) NOT NULL,\n  PRIMARY KEY (order_id, line_no)\n);\nCREATE INDEX ON orders (customer_id);\nCREATE INDEX ON orders (ordered_at);\nCREATE INDEX ON order_line (book_id);"
    }
  });

  S.push({
    n: 9, from: "modeller", to: "stakeholder", type: "resp", ms: 30 * MIN, info: "ER diagram review: Sales signs off rules BR-1 to BR-5",
    caption: "You walk the Head of Sales through the diagram as sentences: 'a customer places zero or more orders; each order ships to exactly one address'. They confirm, and ask one new thing: can we see sales by author later? Yes, through book_author.",
    why: "Reading the model back as plain sentences is the cheapest test there is. A wrong crow's foot costs one minute to fix today and a data migration next quarter.",
    deep: "Run the review from the logical diagram, not the DDL. Read every relationship both ways out loud, then test it with the questions the model must answer: 'which customers bought book 19?' follows order_line to orders to customer. Note new requirements as they come (sales by author) and check the model can already answer them; if not, it is a change request, not a silent edit. Store the diagram as code (DBML or migrations) so it is versioned with the database.",
    say: "I review by reading every relationship as a sentence in both directions and walking each required question through the joins.",
    tip: "Sign-off: the diagram read back as sentences.",
    decode: {
      parts: [{ name: "Read-back sentences", share: 60, fields: [
        f("Customer–Order", "A customer places zero or more orders; each order belongs to exactly one customer", "From ||—o<."),
        f("Order–Book", "An order has one or more lines; each line is for exactly one book", "Through order_line."),
        f("Order–Address", "Each order ships to exactly one saved address", "BR-4: the city is the one used that day.")
      ] }, { name: "Question walk-through", share: 40, fields: [
        f("Sales per city per month", "orders → address (city), order_line (amount), orders.ordered_at (month)", "Answerable."),
        f("Sales by author (new)", "order_line → book → book_author → author", "Answerable without changes. Note: a book with 2 authors counts for both, so author totals add up to more than total sales.")
      ] }],
      raw: "Table customer {\n  customer_id bigint [pk, increment]\n  email text [unique, not null]\n  full_name text [not null]\n}\nTable orders {\n  order_id bigint [pk, increment]\n  customer_id bigint [not null, ref: > customer.customer_id]\n  ship_address_id bigint [not null, ref: > address.address_id]\n  ordered_at timestamptz [not null]\n}\nTable order_line {\n  order_id bigint [ref: > orders.order_id]\n  line_no smallint\n  book_id bigint [ref: > book.book_id]\n  quantity int\n  unit_price numeric(10,2)\n  indexes { (order_id, line_no) [pk] }\n}\n// DBML for dbdiagram.io (excerpt). '>' means many-to-one."
    }
  });

  S.push({
    n: 10, from: "physical", to: "db", type: "write", at: DAY + 4 * H, ms: 140, info: "Migration V1 applied: 7 tables, 7 FKs, 3 extra indexes",
    caption: "The DDL runs as migration V1 against the bookshop database. Seven empty tables now exist, with every rule switched on.",
    why: "Applying the model as a versioned migration, not by hand, means every environment (laptop, test, production) has exactly the same structure, and the next change is V2, not a mystery edit.",
    deep: "A migration is a numbered script that moves the schema from one version to the next (V1 create, V2 add a column). Tools such as Flyway, Liquibase or a framework's migration system record which versions have run. Running DDL inside a transaction is possible in PostgreSQL, so a failed migration leaves nothing half-created. The physical model is now the source of truth for engineers; the logical diagram stays the source of truth for discussions.",
    say: "Schemas change through versioned migrations so every environment matches and changes are reviewable.",
    tip: "The model becomes real, empty tables.",
    decode: {
      parts: [{ name: "Result", share: 60, fields: [
        f("Tables", "customer, address, book, author, book_author, orders, order_line", "All empty, all rules active."),
        f("Constraints", "7 PK · 7 FK · 2 UNIQUE · 2 CHECK", "Every business rule that can be enforced, is."),
        f("Time", "about 0.14 s", "Creating empty tables is instant. Changing full tables later is not.", true)
      ] }, { name: "Versioning", share: 40, fields: [
        f("Migration", "V1__create_bookshop.sql", "The file name carries the version.", true),
        f("Next change", "V2, never an edit to V1", "History of the schema is kept like code history.")
      ] }],
      raw: "$ flyway migrate\nSuccessfully validated 1 migration\nCreating Schema History table \"public\".\"flyway_schema_history\" ...\nMigrating schema \"public\" to version \"1 - create bookshop\"\nSuccessfully applied 1 migration to schema \"public\", now at version v1\n\nbookshop=# \\dt\n public | address     | table\n public | author      | table\n public | book        | table\n public | book_author | table\n public | customer    | table\n public | order_line  | table\n public | orders      | table"
    }
  });

  S.push({
    n: 11, from: "app", to: "db", type: "write", at: 2 * DAY + 23 * H + 41 * MIN + 7000, ms: 4, info: "Order 50213: 1 orders row + 2 order_line rows, one transaction",
    caption: "Launch day, 09:41. Asha (customer 1042) buys one copy of The Long Monsoon at ₹499 and two of Data on a Napkin at ₹350, delivered to her Pune address. The app writes one order row and two line rows together.",
    why: "One real-world event (an order) becomes several rows in several tables. The model decides where each fact lives: who in orders, what and how much in order_line, where in address.",
    deep: "Notice what is not written: Asha's name, email, the book titles and the city. Those already live in customer, book and address, and the order only points at them by key. That is normalization at work (Module 2): each fact stored once. The two INSERTs run inside BEGIN and COMMIT, so the order is never saved without its lines. unit_price is copied from the book's list price at this moment, so a price change tomorrow will not rewrite this sale.",
    say: "One business event maps to one header row and N line rows in one transaction, and only keys point to customer, book and address.",
    tip: "A real order lands across 2 tables, pointing to 3 others.",
    decode: {
      parts: [{ name: "orders row", share: 40, fields: [
        f("order_id", "50213", "Generated by the database (RETURNING gives it back to the app).", true),
        f("customer_id", "1042", "Asha. Her name and email are NOT copied here.", true),
        f("ship_address_id", "3310", "Her Pune address row, frozen for this order (BR-4).", true)
      ] }, { name: "order_line rows", share: 45, fields: [
        f("line 1", "book 7 · qty 1 · ₹499.00", "The Long Monsoon.", true),
        f("line 2", "book 19 · qty 2 · ₹350.00", "Data on a Napkin. Quantity lives on the line.", true),
        f("Order total", "₹1,199.00", "Not stored: it is computed as sum(quantity × unit_price). Stored totals drift from their lines.")
      ] }, { name: "Cost", share: 15, fields: [
        f("Time", "about 4 ms", "3 inserts, 5 foreign key checks, 1 commit.", true)
      ] }],
      raw: "BEGIN;\nINSERT INTO orders (customer_id, ship_address_id)\nVALUES (1042, 3310)\nRETURNING order_id;            -- 50213\n\nINSERT INTO order_line (order_id, line_no, book_id, quantity, unit_price)\nVALUES (50213, 1,  7, 1, 499.00),\n       (50213, 2, 19, 2, 350.00);\nCOMMIT;"
    }
  });

  S.push({
    n: 12, from: "db", to: "app", type: "hit", ms: 1, info: "All 5 FK checks + CHECK pass · COMMIT",
    caption: "PostgreSQL checks every rule: customer 1042 exists, address 3310 exists, books 7 and 19 exist, quantities are above zero. All pass, so it commits.",
    why: "This is the payoff of the physical model. The database, not the app's code, guarantees that no order can point to a missing customer or book, whichever app or script writes the data.",
    deep: "Referential integrity means every foreign key value matches an existing primary key. Without it you get orphan rows: order lines for books that were deleted, which silently vanish from joins and make totals wrong. Constraint checks cost microseconds per row, using the primary key indexes. You can also choose what happens when a parent row is deleted: ON DELETE RESTRICT (refuse, the default behaviour), CASCADE (delete the children too) or SET NULL. For orders, refusing is right: you never want deleting a customer to silently delete their sales history.",
    say: "Foreign keys give referential integrity in the database itself, so no client can create orphan rows, and I choose delete behaviour deliberately, usually RESTRICT for financial history.",
    tip: "Rules checked by the database: nothing orphaned.",
    decode: {
      parts: [{ name: "Checks", share: 70, fields: [
        f("orders → customer", "1042 found", "FK check via customer's primary key index."),
        f("orders → address", "3310 found", "FK check."),
        f("order_line → book", "7 and 19 found", "FK checks, one per line."),
        f("CHECK quantity > 0", "1 and 2: pass", "A quantity of 0 would be refused with an error.")
      ] }, { name: "Result", share: 30, fields: [
        f("Rows written", "3", "1 order, 2 lines."),
        f("If a rule failed", "the whole transaction rolls back", "No half-saved order. The app shows an error instead.")
      ] }],
      raw: "INSERT 0 1\n order_id\n----------\n    50213\nINSERT 0 2\nCOMMIT\n\n-- what a broken write would have returned:\nERROR:  insert or update on table \"order_line\" violates foreign key\n        constraint \"order_line_book_id_fkey\"\nDETAIL: Key (book_id)=(999) is not present in table \"book\"."
    }
  });

  S.push({
    n: 13, from: "bi", to: "db", type: "req", at: 33 * DAY - H, ms: 2, info: "Sales per city, October: 3-table join + GROUP BY",
    caption: "A month later, the dashboard asks the database for October's orders and revenue per delivery city.",
    why: "The question from step 1 is now a straightforward join, because the model put city, date and amount exactly where the question needs them.",
    deep: "The query joins orders (the date and which address), order_line (the money) and address (the city). Revenue is sum(quantity × unit_price), using the price paid. count(DISTINCT order_id) is needed because the join produces one row per line, so a plain count would count lines, not orders: a classic trap. The index on orders.ordered_at lets the database read only October. For heavy, repeated reporting, Module 4 reshapes this into a star schema in a warehouse, but the facts come from this model.",
    say: "Because the model stores the delivery address and price paid per line, the business question is one join and a GROUP BY, and I count distinct orders to avoid fan-out from the line join.",
    tip: "The original question, as SQL.",
    decode: {
      parts: [{ name: "Joins", share: 45, fields: [
        f("orders", "date + which address", "Filtered to October using the ordered_at index."),
        f("order_line", "quantity × unit_price", "One row per book in an order."),
        f("address", "city", "The delivery city frozen per order (BR-4).")
      ] }, { name: "Watch out", share: 55, fields: [
        f("count(DISTINCT o.order_id)", "orders", "The join repeats each order once per line. Plain count(*) would count lines and inflate orders by about 1.6 times.", true),
        f("Date range", ">= Oct 1 and < Nov 1", "Half-open range: includes all of 31 October, avoids BETWEEN edge bugs with timestamps."),
        f("Rows scanned", "about 248,000 lines", "E.G. 155,000 orders × 1.6 lines.", true)
      ] }],
      raw: "SELECT a.city,\n       count(DISTINCT o.order_id)       AS orders,\n       sum(ol.quantity * ol.unit_price) AS revenue\nFROM   orders o\nJOIN   order_line ol ON ol.order_id  = o.order_id\nJOIN   address    a  ON a.address_id = o.ship_address_id\nWHERE  o.ordered_at >= '2026-10-01'\n  AND  o.ordered_at <  '2026-11-01'\nGROUP  BY a.city\nORDER  BY revenue DESC;"
    }
  });

  S.push({
    n: 14, from: "db", to: "bi", type: "resp", ms: 190, info: "24 cities · top: Bengaluru ₹14.6 L from 18,940 orders · 0.19 s",
    caption: "In about 0.19 seconds the database returns one row per city. The Head of Sales has the answer to the question asked on Day 1, and every number traces back to a business rule.",
    why: "A good model makes correct answers the easy path. Nothing here needed cleaning, guessing or splitting text, because the structure already matched the question.",
    deep: "Check the numbers make sense together (a habit interviewers love): 155,000 orders a month at an average of about ₹770 per order is about ₹1.2 crore of revenue across 24 cities; the top five cities here add up to about ₹58.9 lakh from 75,830 orders, about half of both, and their average order (about ₹780) matches the overall one. If one city's average were three times the rest, that is a question for Sales (a bulk buyer?) or a sign of a join bug. The same model also answers 'which customers buy which books' with order_line joined to orders and customer. All figures are E.G.",
    say: "I sanity-check results against the volumes I know, which also tests that the grain and joins are right.",
    tip: "Answer delivered. Every number traceable to the model.",
    decode: {
      parts: [{ name: "Result rows", share: 70, fields: [
        f("Bengaluru", "18,940 orders · ₹14,58,000", "Top city by revenue. Indian grouping: 14.58 lakh.", true),
        f("Pune", "13,180 orders · ₹10,42,000", "Asha's order 50213 (₹1,199) is inside this total.", true),
        f("…22 more", "", "One row per distinct delivery city.")
      ] }, { name: "Cost", share: 30, fields: [
        f("Time", "about 0.19 s", "Index range scan on October plus two joins.", true),
        f("Correct because", "price paid + frozen address + DISTINCT", "Three modelling decisions, all visible in earlier steps.")
      ] }],
      raw: "   city    | orders |   revenue\n-----------+--------+-------------\n Bengaluru |  18940 | 1458000.00\n Mumbai    |  15020 | 1172000.00\n Chennai   |  14280 | 1123000.00\n Delhi     |  14410 | 1095000.00\n Pune      |  13180 | 1042000.00\n ...\n(24 rows)\nTime: 190.412 ms        -- E.G. illustrative values"
    }
  });
})();
