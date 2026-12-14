/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1, DAY = 86400000, H = 3600000;

  M.failures = [
    { id: "none", label: "Healthy (modelled in 3 levels)", note: "" },
    { id: "flat", label: "One flat table (no model)", killNodes: ["conceptual", "logical"],
      note: "Rewind. To ship fast, the team skips modelling and creates one table that looks like the order screen: orders_flat, with the customer's name, email, city and a text column listing the books.",
      fix: "Fix: model the entities. Customer, address, book and order each get their own table, so each fact (an email, a title, a price) is stored once and pointed at by key. Books in an order get their own rows in order_line. Module 2 names the three anomalies you just saw (update, insert, delete) and removes them step by step. Move the Load slider: the flat table also grows about 5 times faster.",
      patch: {
        4: null, 5: null, 6: null, 7: null,
        8: { from: "modeller", to: "physical", type: "write", info: "Skip modelling: one table orders_flat, 12 text columns",
             caption: "The table is copied from the checkout screen: order number, date, customer name, email, phone, address, city, books (as text), total.",
             why: "It feels faster because there is only one table. Every rule the business gave you in step 3 is now unenforced.", tip: "One wide table, built from a screen." },
        9: null,
        10: { info: "CREATE TABLE orders_flat (... books text, total text ...)", caption: "One table is created. No foreign keys, no CHECK rules, even the total is text.", why: "Nothing stops wrong data getting in, because there is nothing to check it against." },
        11: { info: "INSERT 1 row: books = 'The Long Monsoon; Data on a Napkin x2'",
              caption: "Asha's order is one row. Her name, email and full address are typed into the row, and will be typed again on every order she ever places. The books are one piece of text.",
              why: "Every order repeats facts about the customer and the books. Repeated facts drift apart." },
        12: { from: "db", to: "app", type: "fail", at: 20 * DAY, info: "Asha changes her email: 1 of 9 rows updated",
              caption: "Three weeks and 8 more orders later, Asha updates her email. The app updates only her newest row. Her other 8 orders still carry the old email, so the CRM now thinks she is two people.",
              why: "This is an update anomaly: the same fact stored many times, changed in only some places." },
        13: { info: "Sales per city: split the books text, parse the total text",
              caption: "The dashboard must cut the books text apart at semicolons, guess quantities from 'x2', and convert total from text to a number.",
              why: "Questions that were one join now need fragile string parsing.", tip: "Querying text instead of structure." },
        14: { type: "fail", ms: 34000, info: "Pune counted as 'Pune', 'pune ', 'PUNE': revenue off by 18%",
              caption: "After 34 seconds the report returns, with Pune split across three spellings and two-book orders priced wrongly. Sales stops trusting the dashboard.",
              why: "Free text has no single version of a city or a price. Wrong but confident numbers are worse than none." }
      } },
    { id: "wrongcard", label: "Wrong cardinality (one book per order)", killNodes: [],
      note: "Rewind to step 6. The modeller skips the clarifying question about many books per order and assumes one book per order, so book_id and quantity go straight onto orders. No order_line table.",
      fix: "Fix: ask the cardinality question in both directions (step 2) and resolve many-to-many with order_line. Then an order is one row however many books it has, and 'number of orders' means what Sales thinks it means. Migrating later means splitting every multi-book 'order' pair back into one order with lines: a painful V2.",
      patch: {
        6: { predict: null, type: "write", info: "Assume 1 book per order: book_id and quantity on orders",
             caption: "No middle table. Each order row holds one book_id, a quantity and a price.",
             why: "It matches the first screen mock-up, which showed a single book. The business rule BR-1 said otherwise.", tip: "Wrong maximum on one end of a line." },
        11: { type: "fail", info: "Asha's 2-book order is saved as orders 50213 and 50214",
              caption: "Asha buys two different books. The only way to store that is two order rows, each with its own order_id. She receives two confirmation emails and two delivery charges.",
              why: "When the model's cardinality is lower than reality, the app invents workarounds that change the meaning of the data." },
        12: { type: "fail", info: "Both rows COMMIT; delivery fee charged twice",
              caption: "The database happily commits both rows, because nothing in the model says they belong together.",
              why: "Constraints can only enforce the rules the model knows about." },
        14: { type: "fail", info: "October orders: about 232,000 shown, about 155,000 real",
              caption: "The dashboard counts every row as an order. Order count is inflated by about half, and average basket size looks about a third smaller than it is.",
              why: "Every metric built on 'one row = one order' is now wrong, including conversion rate and delivery cost per order." }
      } },
    { id: "emailpk", label: "Email as the primary key", killNodes: [],
      note: "Rewind to step 7. The team picks the customer's email as the primary key 'because it is unique', so orders and address store the email as their foreign key.",
      fix: "Fix: use a surrogate key (customer_id) as the primary key and keep email as UNIQUE. A primary key must never change; a surrogate never needs to. With a surrogate, Asha's email change is one UPDATE on one row, and nothing else moves.",
      patch: {
        7: { predict: null, type: "write", info: "Keys: customer PK = email; orders.customer_email FK",
             caption: "Customer's primary key is the email. Orders and addresses store the email to point at their customer.",
             why: "Email is unique today. A primary key must be unique forever and never change.", tip: "A natural key that changes, chosen as PK." },
        12: [
          { from: "db", to: "app", type: "hit", info: "COMMIT ok · email copied into 2 more tables",
            caption: "Orders work normally at first. Asha's email is now stored in customer, address and orders, plus every warehouse table built from them.",
            why: "A primary key is copied wherever it is referenced. A wide, changeable key gets copied everywhere." },
          { from: "app", to: "db", type: "fail", at: 20 * DAY, ms: 2, info: "Asha changes her email: UPDATE customer SET email = ...",
            caption: "Three weeks later Asha changes her email. Updating the customer row would break every order that points at the old value.",
            why: "Changing a primary key means changing every foreign key that points at it, everywhere, at once." },
          { from: "db", to: "app", type: "fail", ms: 1, info: "ERROR: violates FK constraint orders_customer_email_fkey",
            caption: "PostgreSQL refuses: orders still reference the old email. Support 'fixes' it by creating a new customer row with the new email.",
            why: "The constraint did its job, but the design forced a workaround. Asha is now two customers with split history." }
        ],
        14: { type: "fail", info: "Asha appears twice: her 9 orders split across 2 customer rows",
              caption: "Customer lifetime value, repeat-purchase rate and 'top customers' are now wrong for everyone who ever changed an email.",
              why: "Identity must not depend on a value people can change." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Find the entities, attributes and relationships in this sentence: 'A student enrols in courses; each course is taught by one teacher and has a start date and a fee.'",
      hint1: "Nouns that the business tracks separately are entities. Properties of a noun are attributes.",
      hint2: "'enrols in' joins student and course. Can a student take many courses? Can a course have many students?",
      solution: "Entities: Student, Course, Teacher, and a hidden Enrolment. Attributes: course start_date and fee. Relationships: student enrols in course (many-to-many, resolved by Enrolment), teacher teaches course (one teacher, many courses).",
      why: "Spotting the hidden entity (Enrolment, like Order in the scene) is the skill interviewers test most." },
    { level: "Easy", task: "Read these crow's foot lines as sentences: (a) Department ||——|< Employee, (b) Employee ||——o| Parking_Spot, (c) Product >o——o< Supplier.",
      hint1: "Read the mark next to the far entity: it says how many of that entity one of this entity has.",
      hint2: "Bar = one, circle = zero, crow's foot = many. Outer mark is the minimum, inner mark is the maximum.",
      solution: "(a) A department has one or more employees; each employee is in exactly one department. (b) An employee has zero or one parking spot; each spot belongs to exactly one employee. (c) Many-to-many, optional both ways: a product may have no or many suppliers, a supplier may supply no or many products.",
      why: "Reading crow's foot out loud is how reviews and interviews check your diagram." },
    { level: "Medium", task: "A food-delivery app: customers order from restaurants; an order has several dishes; a dish belongs to one restaurant; a delivery partner delivers each order. Draw the logical model: entities, primary keys, foreign keys, and the associative table.",
      hint1: "Which pair is many-to-many?",
      hint2: "Order and Dish. What attributes belong to the pair (quantity, price paid, special instructions)?",
      solution: "customer(customer_id PK) · restaurant(restaurant_id PK) · dish(dish_id PK, restaurant_id FK, price) · delivery_partner(partner_id PK) · orders(order_id PK, customer_id FK, restaurant_id FK, partner_id FK nullable until assigned, placed_at) · order_item(order_id FK, line_no, dish_id FK, quantity, unit_price, note; PK (order_id, line_no)).",
      why: "partner_id is nullable because an order exists before a partner is assigned: optionality is part of the model." },
    { level: "Interview", task: "Should a product's SKU be its primary key? Argue both sides, then decide, the way you would out loud in an interview.",
      hint1: "Test SKU against the three PK rules: unique, never empty, never changes.",
      hint2: "What happens when merchandising re-codes SKUs, or two suppliers clash after a merger?",
      solution: "For: SKU is unique, short and meaningful, and joins read nicely. Against: SKUs get re-coded, recycled and merged across systems, and every referencing table must change when they do. Decision: surrogate product_id as PK, SKU as a UNIQUE NOT NULL natural key, so I get stability and still block duplicates. If the business guarantees SKUs never change and are never reused, a natural key is acceptable, but I would ask that question first.",
      why: "Interviewers want the trade-off and the question you would ask, not a rule recited." },
    { level: "Debug", task: "This model has a bug. Find it and fix it: CREATE TABLE orders (order_id bigint PRIMARY KEY, customer_id bigint, book_ids text, total numeric(10,2)); Sales says 'an order can have several books, and we need revenue by book'.",
      hint1: "Look at book_ids: what kind of value goes in it?",
      hint2: "Can you join a comma-separated text column to the book table, or check each id exists? Where does each book's quantity and price go?",
      solution: "book_ids stores a list in one column (it breaks first normal form, Module 2), so revenue by book needs string splitting and nothing checks the ids exist. Also customer_id has no REFERENCES and no NOT NULL. Fix: remove book_ids, add order_line(order_id REFERENCES orders, line_no, book_id REFERENCES book, quantity CHECK > 0, unit_price, PRIMARY KEY (order_id, line_no)), make customer_id NOT NULL REFERENCES customer, and compute total from the lines instead of storing it.",
      why: "Lists in a column and missing foreign keys are the two most common bugs in real schemas." },
    { level: "Mini-project", task: "Mini-project 1 (keep it, Module 2 normalizes it and Module 4 turns it into a star) · Model one business question from your own work. Pick a question someone asked your team this month, such as 'which titles do new subscribers watch in their first week'. Acceptance criteria: (1) write the question in one sentence; (2) a conceptual model: 4 to 7 entities and the relationships between them in words; (3) cardinality for every relationship (1:1, 1:N or N:M) with one sentence of evidence each; (4) resolve every N:M with a bridge table; (5) a primary key for each table, saying natural or surrogate and why; (6) the CREATE TABLE statements for two of the tables with their foreign keys, run on the bookshop Postgres from Lab 1 (new schema).",
      hint1: "Underline the nouns in the question: those are your candidate entities. The verbs are your relationships.",
      hint2: "For cardinality, ask the question both ways: 'can one subscriber have many plays?' and 'can one play belong to many subscribers?'.",
      solution: "A strong answer for 'which titles do new subscribers watch in their first week': 'Entities: subscriber, subscription, profile, title, play_event, genre. Subscriber 1:N subscription (people cancel and rejoin). Subscriber 1:N profile (up to 5 per account). Profile 1:N play_event. Title 1:N play_event. Title N:M genre, resolved by title_genre (title_id, genre_id), composite key. Keys: subscriber_id surrogate bigint, because email can change; title_id the CMS id, natural but stable and owned by us; play_event_id surrogate, because the app sends no unique id. \"First week\" needs subscription.start_date, which is why subscription is its own entity and not a column on subscriber.' Then two CREATE TABLE statements with REFERENCES and NOT NULL, created in a schema mp1.",
      why: "Interviewers ask you to model a domain on a whiteboard in 15 minutes. Practising on your own data makes the cardinality questions automatic." }
  ];

  M.mistakes = [
    { m: "Drawing tables before agreeing the questions and rules.", fix: "List the business questions and number the rules first. Each table and constraint should trace back to one." },
    { m: "Modelling from the screen mock-up.", fix: "Screens show one view of the data. Model the business things and rules; screens are built on top." },
    { m: "Storing lists in one column ('Monsoon; Napkin').", fix: "A list means a missing table. Give each item its own row with a foreign key." },
    { m: "Asking cardinality in one direction only.", fix: "For every pair ask both: one A has how many B, and one B has how many A? Plus: can it be zero?" },
    { m: "Using a natural key that can change as the primary key.", fix: "Surrogate PK, natural key as UNIQUE NOT NULL." },
    { m: "Putting relationship attributes on the wrong entity.", fix: "Quantity and price paid belong to order_line, not to order or book." },
    { m: "Linking to 'current' values when history matters.", fix: "Copy the price paid onto the line, and point orders at an address row that is never edited in place." },
    { m: "Forgetting foreign keys 'because the app checks'.", fix: "Every script, import and future app bypasses your app's checks. Put REFERENCES in the database, and index the FK columns." }
  ];

  M.daily = [
    { p: "A stakeholder asks for 'a customers table' for a new dashboard.", fix: "Ask which questions it must answer, then which rules hold (can a customer have two accounts? two cities?). Model the entity and its relationships, not just a table." },
    { p: "A pipeline source has a column called tags with values like 'red,sale,new'.", fix: "In your model, split it into a child table (item_tag with item_id and tag) before anyone builds reports on it." },
    { p: "Two systems both have a 'customer id' and they do not match.", fix: "Keep each source's natural key as an attribute, give the warehouse its own surrogate key, and keep a mapping table. Module 7 formalises this." }
  ];

  M.spoken60 = "Data modelling is writing down what the business tracks and the rules between those things, at three levels. The conceptual model is for stakeholders: entities like Customer, Order and Book, and the verbs between them, in business words. The logical model adds attributes, identifiers and cardinality: one-to-one, one-to-many, many-to-many, with optionality, usually drawn in crow's foot notation. Many-to-many relationships become associative tables, like order_line, which also hold the relationship's own facts, such as quantity and the price actually paid. The physical model maps that to a real database: data types, NOT NULL, primary and foreign keys, unique and check constraints, and indexes that match the queries. For keys, I use surrogate primary keys because they never change, and I still enforce natural keys like email with a unique constraint. I always start from the business questions and confirm cardinality in both directions, because a wrong 'how many' is the most expensive mistake to fix later.";

  M.interview = [
    { q: "What is the difference between conceptual, logical and physical data models?",
      a: "Conceptual is the business picture: the main entities and how they relate, in business words, for stakeholders to agree. Logical adds every attribute, identifiers, cardinality and optionality, and resolves many-to-many relationships, but it is still independent of any database product, so analysts and engineers can review it. Physical is the implementation in a specific DBMS: table and column names, data types, NULL rules, constraints, indexes and partitions. Each level answers a different question for a different audience.",
      followUp: "Do you always build all three? (For a new subject area, yes, at least briefly. For a small change to an existing model, I often update the logical and physical models directly, but I still read the change back as business sentences.)" },
    { q: "How do you implement a many-to-many relationship in a relational database?",
      a: "With an associative table that holds a foreign key to each side, for example order_line with order_id and book_id, and usually a composite primary key or a line number. It also holds attributes of the relationship itself, such as quantity and the price paid, which belong neither to the order nor to the book. Each many-to-many becomes two one-to-many relationships pointing into the middle table.",
      followUp: "What goes wrong if you store a comma-separated list instead? (You cannot join, index or validate the items, counts need string parsing, and it breaks first normal form.)" },
    { q: "Natural key or surrogate key: which do you choose, and why?",
      a: "Usually a surrogate primary key, because a primary key must never change and it is copied into every referencing table, while natural values like email, phone or SKU do change, get recycled or collide across systems. Surrogates are also compact, which keeps joins and indexes small. But I always keep the natural key as a UNIQUE, NOT NULL constraint, otherwise duplicates appear. A natural key is fine when it is truly stable and controlled, like an ISO country code.",
      followUp: "Surrogate keys as integers or UUIDs? (Integers are smaller and index well; UUIDs can be generated anywhere without the database, useful across distributed systems. UUID version 7 is time-ordered, which helps index locality.)",
      trap: "Trap: saying 'surrogate keys always' and forgetting the unique natural key: you just allowed two Asha accounts with the same email." },
    { q: "Where would you store the price of a book in an order system?",
      a: "In two places, on purpose, because they are different facts. The book table holds the current list price. The order_line table holds the unit price actually paid at checkout, copied at that moment. If I only had the list price, every past order's revenue would change whenever marketing changed a price, and discounts would be invisible.",
      followUp: "Is that duplication a normalization violation? (No. The price paid is a fact about the sale, functionally dependent on the order line, not on the book. It only looks like a copy.)",
      trap: "Trap: storing only book.price and computing revenue from it." },
    { q: "Walk me through how you would start modelling a new domain, say a ride-hailing app.",
      a: "I start by listing the questions the business and the app must answer, like trips per city per hour and driver earnings per week, and the rules: a rider requests a trip, one driver accepts it, a trip has one payment, a driver can have several vehicles over time. From that I draw the conceptual model: Rider, Driver, Vehicle, Trip, Payment. Then I confirm cardinality both ways and optionality, for example a trip may have no driver yet. Then the logical model with keys and attributes, being careful about history, like which vehicle did this trip. Then the physical model and indexes for the top queries, and later a star schema for analytics.",
      followUp: "Which entity is the 'event' here? (Trip, and Payment. Events usually become the central tables, and later the fact tables in a warehouse.)" },
    { q: "What is cardinality vs optionality?",
      a: "Cardinality is the maximum: can one customer have one order or many? Optionality, sometimes called modality or participation, is the minimum: must a customer have at least one order, or is zero allowed? In crow's foot, the mark nearest the entity is the maximum and the outer mark is the minimum, so a circle then crow's foot reads 'zero or many'. In the physical model, optional on the child side usually means a nullable foreign key.",
      followUp: "How would you enforce 'every order has at least one line' in PostgreSQL? (Foreign keys cannot express 'at least one child'. Use the application inside one transaction, a deferred constraint trigger, or accept it and check with a data quality test.)" }
  ];
})();
