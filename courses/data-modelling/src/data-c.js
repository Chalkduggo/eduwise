/* ===== Module 1 steps 1-7 (part C): question, rules, conceptual, logical, keys ===== */
(function () {
  var S = window.COURSE.modules.m1.steps, MIN = 60000, H = 3600000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 1, from: "stakeholder", to: "modeller", type: "req", at: 0, ms: 15 * MIN, info: "'Which customers buy which books, and sales per city each month?'",
    caption: "The Head of Sales asks a business question in plain words. Nothing about tables yet: just what they want to know.",
    why: "A data model exists to answer questions and protect business rules. Starting from the question tells you what must be stored, and stops you modelling things nobody needs.",
    deep: "Read the sentence like a grammar exercise. Nouns are candidate entities (things the business tracks and can tell apart): customer, book, city, order. Verbs are candidate relationships: 'customers buy books'. Numbers and words like 'how much' are measures (values you add up): sales amount. Words like 'per city' and 'each month' tell you how results are grouped, which hints at what must be stored with each sale: where it went and when. Not every noun becomes an entity: 'city' may end up as an attribute (a property) of an address.",
    say: "Before I draw anything I list the questions the model must answer and the rules it must enforce. Nouns give me entities, verbs give me relationships, and 'per X' tells me what each fact must carry.",
    tip: "Business question in, before any tables exist.",
    decode: {
      parts: [{ name: "Nouns (candidate entities)", share: 40, fields: [
        f("customer", "who buys", "A person who places orders. Strong candidate entity."),
        f("book", "what is bought", "A product in the catalogue. Strong candidate entity."),
        f("city", "where it went", "Could be its own entity, or just an attribute of an address. Decided at step 5.")
      ] }, { name: "Verbs (candidate relationships)", share: 30, fields: [
        f("buy", "customer → book", "Hides a missing noun: a customer buys books through an order. Spotting hidden entities like this is the core modelling skill.")
      ] }, { name: "Measures and grouping", share: 30, fields: [
        f("how much", "sales amount (₹)", "A number to add up: quantity times the price paid."),
        f("per city, each month", "group by city and month", "So every sale must record a city and a date.")
      ] }],
      raw: "REQUIREMENT R-01   (from: Head of Sales, Day 1 10:00)\n\"Which customers buy which books, and how much\n do we sell per city each month?\"\n\nnouns    : customer, book, city, (order: hidden in 'buy')\nverbs    : buy\nmeasures : sales amount\ngroup by : city, month\nopen     : who is 'a customer'? which city: home or delivery?"
    }
  });

  S.push({
    n: 2, from: "modeller", to: "stakeholder", type: "req", ms: 20 * MIN, info: "4 clarifying questions: how many, which one, when",
    caption: "You ask four short questions. Each one settles a 'how many' or 'which one' that the sentence left open.",
    why: "Cardinality (how many of one thing can link to another) and the exact meaning of words are business decisions, not technical ones. Guessing them is the most common source of wrong models.",
    deep: "Good clarifying questions are concrete and closed: 'Can one order contain two different books?' is better than 'Tell me about orders'. Ask in both directions for every pair: one order, how many books? One book, how many orders? Also ask about optionality (must every customer have an order? can a book exist with no author on record?) and about time (if a customer moves city, should last month's sales move with them?). That last one is a history question and it decides whether you keep the old address.",
    say: "I ask cardinality questions in both directions, plus one about history, because each answer changes a table.",
    tip: "Ask both directions: one A has how many B, one B has how many A?",
    decode: {
      parts: [{ name: "Cardinality questions", share: 55, fields: [
        f("Q1", "Can one order hold several different books?", "Order to book, the 'many' direction."),
        f("Q2", "Can one book have more than one author?", "Book to author. Anthologies and co-written books say yes."),
        f("Q3", "Can a customer keep several delivery addresses?", "Customer to address.")
      ] }, { name: "Meaning and history", share: 45, fields: [
        f("Q4", "'Per city': home city or the city the order was delivered to? If a customer moves, do old sales move too?", "Decides where city is stored and whether the past is protected.")
      ] }],
      raw: "Q1  Can one order contain several different books?\nQ2  Can one book have more than one author?\nQ3  Can one customer have several delivery addresses?\nQ4  'Per city' = delivery city of that order?\n    If a customer moves, should last month's sales stay\n    in the old city?"
    }
  });

  S.push({
    n: 3, from: "stakeholder", to: "modeller", type: "resp", ms: 10 * MIN, info: "Rules: yes, yes, yes; city = delivery city at order time",
    caption: "Sales answers: yes, an order has many books; yes, a book can have several authors; yes, a customer can save several addresses; and 'city' means where that order was delivered, frozen at the time of the order.",
    why: "These four answers are business rules. Every one of them will become a table, a key or a constraint, so writing them down is the real start of the model.",
    deep: "Record rules in a numbered list in plain words. They become your test cases: rule BR-1 'an order contains one or more books' will later be enforced by the order_line table and a NOT NULL foreign key. Rule BR-4 (city frozen at order time) means the order must point to the exact address used, and that address must not be edited in place afterwards. A new address gets a new row. You are capturing history on purpose; Module 5 does this at scale with slowly changing dimensions.",
    say: "I turn every answer into a numbered business rule, because later each rule maps to a specific key or constraint I can point to.",
    tip: "Answers become numbered business rules.",
    decode: {
      parts: [{ name: "Business rules", share: 100, fields: [
        f("BR-1", "An order has one or more books; a book appears in many orders", "Many-to-many between order and book."),
        f("BR-2", "A book has one or more authors; an author writes many books", "Many-to-many between book and author."),
        f("BR-3", "A customer has one or more addresses; each address belongs to one customer", "One-to-many."),
        f("BR-4", "Each order ships to exactly one address, kept as it was on the day", "Order points to the address row it used. Addresses are not edited in place."),
        f("BR-5", "A customer places zero or more orders", "Zero is allowed: someone can sign up and not buy yet (optional relationship).")
      ] }],
      raw: "BUSINESS RULES v0.1 (signed: Head of Sales)\nBR-1  order 1..* book        book 0..* order\nBR-2  book 1..* author       author 1..* book\nBR-3  customer 1..* address  address 1..1 customer\nBR-4  order 1..1 ship address, frozen at order time\nBR-5  customer 0..* order    order 1..1 customer"
    }
  });

  S.push({
    n: 4, from: "modeller", to: "conceptual", type: "write", at: 1 * H, ms: 45 * MIN, info: "Conceptual: Customer, Order, Book, Author + 3 relationships",
    caption: "You draw the conceptual model: four boxes (Customer, Order, Book, Author) and three labelled lines (places, contains, written by). No columns, no keys.",
    why: "This level is for agreeing the business picture with non-technical people. Keeping it free of columns means Sales can check it in two minutes and spot a missing concept.",
    deep: "A conceptual model shows entities and named relationships, sometimes with rough cardinality, in business language. Notice that 'Order' appeared even though Sales never said it: 'customers buy books' really means customers place orders that contain books. Hidden entities like this are often events or transactions (order, payment, shipment, enrolment). Address is not drawn yet: at this level it is detail. Some teams skip this level for small changes; for a new subject area, it saves weeks.",
    say: "My conceptual model is boxes and verbs in business language, and its main job is to surface hidden entities, like Order hiding inside 'buy'.",
    tip: "Model level: conceptual. Entities and verbs only.",
    decode: {
      parts: [{ name: "Entities", share: 50, fields: [
        f("Customer", "a person who shops", "Strong entity: exists on its own."),
        f("Order", "one checkout event", "The hidden entity in 'buy'. Events are often entities."),
        f("Book", "a catalogue item", "One row per title or edition, not per physical copy."),
        f("Author", "a writer", "Separate because one author writes many books.")
      ] }, { name: "Relationships", share: 50, fields: [
        f("places", "Customer — Order", "Read as a sentence: a customer places orders."),
        f("contains", "Order — Book", "Many on both sides (BR-1)."),
        f("written by", "Book — Author", "Many on both sides (BR-2).")
      ] }],
      raw: "  [ Customer ] ──places──▶ [ Order ] ──contains──▶ [ Book ] ──written by──▶ [ Author ]\n\n  audience : Head of Sales, product owner\n  shows    : things + verbs, in business words\n  hides    : columns, keys, data types, database product"
    }
  });

  S.push({
    n: 5, from: "conceptual", to: "logical", type: "write", at: 4 * H, ms: 60 * MIN, info: "Logical: attributes + cardinality in crow's foot",
    caption: "The conceptual boxes become the logical model. Each entity gets its attributes (customer: name, email; book: title, ISBN, list price), Address joins as its own entity, and every line gets cardinality marks.",
    why: "The logical level pins down exactly what is stored and how many of each thing can connect, without committing to a database product yet. That makes it reviewable by analysts and engineers alike.",
    deep: "An attribute is a single property of an entity, and it should describe that entity and nothing else (a customer's email, not the book they last bought). City became an attribute of Address, because Sales never needs city facts of its own (population, region); if they did, City would be an entity. Cardinality is drawn in crow's foot notation: at each end of a line, the inner mark is the maximum (a bar means one, a three-pronged crow's foot means many) and the outer mark is the minimum (a circle means zero, so optional; a bar means one, so required). So 'customer ||——o< order' reads: one customer has zero or many orders; each order has exactly one customer.",
    say: "I read crow's foot from each side: the mark nearest the entity is the maximum, the one further out is the minimum, so I can say optional or mandatory and one or many.",
    tip: "Model level: logical. Attributes, identifiers, cardinality.",
    decode: {
      parts: [{ name: "Attributes", share: 45, fields: [
        f("Customer", "full_name, email", "Facts about the person only."),
        f("Address", "line1, city, pincode", "City lives here, so 'per city' means the city of an address."),
        f("Book", "isbn, title, list_price", "list_price is today's price. The price paid will live elsewhere (step 6)."),
        f("Order", "ordered_at, status", "When it happened. Note: no book columns here.")
      ] }, { name: "Cardinality (crow's foot)", share: 55, fields: [
        f("Customer ||—o< Order", "one customer, 0..many orders", "Circle = zero allowed (BR-5). Crow's foot = many."),
        f("Customer ||—|< Address", "one customer, 1..many addresses", "Bar then crow's foot = at least one, possibly many."),
        f("Order >o—|| Address", "each order ships to exactly one address", "Two bars on the address side = one and only one (BR-4)."),
        f("Order >o—|< Book", "many to many", "Crow's feet on both ends. Tables cannot hold this directly: next step.")
      ] }],
      raw: "CROW'S FOOT CHEAT\n  ||   exactly one        |<   one or many\n  o|   zero or one        o<   zero or many\n\nCustomer ||───o< Order        (BR-5)\nCustomer ||───|< Address      (BR-3)\nAddress  ||───o< Order        (BR-4, ship-to)\nOrder    >o───|< Book         (BR-1, many-to-many!)\nBook     >|───|< Author       (BR-2, many-to-many!)"
    }
  });

  S.push({
    n: 6, from: "modeller", to: "logical", type: "write", ms: 30 * MIN, info: "Resolve N:M: add order_line and book_author",
    caption: "You replace each many-to-many line with a table in the middle. Order and Book connect through Order Line (one row per book in an order). Book and Author connect through Book Author.",
    why: "A relational row can hold one value per column. A many-to-many relationship needs somewhere to keep each pair, and often the pair has facts of its own: how many copies, and at what price.",
    deep: "This middle table is called an associative entity (also junction, bridge or link table). Each order_line row says 'in order 50213, line 2 is book 19, quantity 2, at ₹350'. Quantity and unit_price are attributes of the relationship, not of the order (an order has many books) and not of the book (the price paid varies over time and by discount). Storing unit_price here is deliberate history: if the list price changes tomorrow, last month's revenue must not change. book_author holds only the pair (and could later hold author_order for 'first author').",
    say: "I resolve many-to-many with an associative table, and I put the relationship's own attributes, like quantity and price paid, on that table.",
    tip: "Many-to-many becomes two one-to-many lines through a middle table.",
    predict: { question: "Order and Book are many-to-many. How should the tables store which books are in which order?",
      options: ["A text column books in orders, such as 'Monsoon, Napkin'", "A book_id column in orders, and repeat the order row for each extra book", "A new table order_line with order_id, book_id, quantity and unit_price"], answer: 2,
      explain: "A list inside one column cannot be joined, counted or checked against the book table, and repeating order rows makes one order look like two (try the 'Wrong cardinality' replay). The associative table gives each book in an order its own row, with foreign keys to both sides and a place for quantity and the price actually paid." },
    decode: {
      parts: [{ name: "order_line (associative)", share: 60, fields: [
        f("order_id", "→ Order", "Which order. Many lines per order."),
        f("book_id", "→ Book", "Which book. Many lines per book over time."),
        f("quantity", "2", "How many copies of this book in this order. Belongs to the pair.", true),
        f("unit_price", "₹350.00", "Price actually paid, copied at checkout. Not the same fact as today's list price.", true)
      ] }, { name: "book_author (associative)", share: 40, fields: [
        f("book_id + author_id", "the pair", "One row per author of a book. A book with three authors has three rows."),
        f("Lines now", "Order ||—|< Order Line >o—|| Book", "Each N:M became two 1:N lines. Every crow's foot now points at the middle table.")
      ] }],
      raw: "BEFORE   Order >o────|< Book\n\nAFTER    Order ||──|< ORDER_LINE >o──|| Book\n                     order_id  (→ Order)\n                     book_id   (→ Book)\n                     quantity\n                     unit_price   ← price paid, history on purpose\n\n         Book  ||──|< BOOK_AUTHOR >|──|| Author"
    }
  });

  S.push({
    n: 7, from: "modeller", to: "logical", type: "write", ms: 30 * MIN, info: "Keys: surrogate PKs, FKs on the 'many' side, natural keys UNIQUE",
    caption: "You give every entity a primary key and draw every relationship as a foreign key. Customers, books and orders get generated ids; email and ISBN stay unique but are not the keys.",
    why: "A primary key must be unique, never empty and never change, because every relationship points at it. Business values such as email fail the 'never change' test.",
    deep: "Candidate keys are all the column sets that could identify a row (for a book: book_id, or ISBN). You choose one as the primary key (PK). A natural key comes from the real world (ISBN, email, PAN number); a surrogate key is generated by the database and means nothing (an identity number like 1042, or a UUID). Most teams use surrogate PKs for entities and still put a UNIQUE constraint on the natural key, so duplicates are blocked. A foreign key (FK) is a column whose value must exist as a PK in another table; it goes on the 'many' side of each one-to-many line (orders.customer_id). Associative tables often use a composite key: order_line's key is (order_id, line_no), book_author's key is (book_id, author_id).",
    say: "Surrogate primary keys for stability, natural keys enforced as UNIQUE so duplicates still cannot get in, and foreign keys always on the many side.",
    tip: "PK = identity of a row. FK = a pointer that must match a PK.",
    predict: { question: "Should the customer's email be the primary key of the customer table?",
      options: ["Yes: it is unique and people recognise it", "No: make customer_id a generated surrogate key, and keep email as a UNIQUE column", "No: use full_name instead, it is shorter"], answer: 1,
      explain: "Emails change, and a primary key is copied into every table that points at it, so one email change would ripple through orders, addresses and the warehouse. A surrogate key never changes. The UNIQUE constraint on email still stops two accounts with the same email. Names are not even unique. Replay 'Email as primary key' to watch it go wrong." },
    decode: {
      parts: [{ name: "Primary keys", share: 45, fields: [
        f("customer", "customer_id (surrogate)", "Generated number, never reused, never changes."),
        f("book", "book_id (surrogate)", "ISBN is a natural candidate key: kept UNIQUE but not used as the PK, since some items (old or self-published titles) may have no ISBN."),
        f("order_line", "(order_id, line_no) composite", "Two columns together identify a line.")
      ] }, { name: "Foreign keys", share: 35, fields: [
        f("orders.customer_id", "→ customer", "On the many side: many orders point to one customer."),
        f("orders.ship_address_id", "→ address", "The exact address row used (BR-4)."),
        f("order_line.book_id", "→ book", "Cannot sell a book that does not exist.")
      ] }, { name: "Natural keys kept unique", share: 20, fields: [
        f("customer.email", "UNIQUE", "Blocks duplicate accounts without being the key."),
        f("book.isbn", "UNIQUE", "Blocks the same edition being added twice.")
      ] }],
      raw: "customer    PK customer_id          UQ email\naddress     PK address_id           FK customer_id\nbook        PK book_id              UQ isbn\nauthor      PK author_id\nbook_author PK (book_id, author_id) FK book_id, FK author_id\norders      PK order_id             FK customer_id, FK ship_address_id\norder_line  PK (order_id, line_no)  FK order_id, FK book_id\n\n7 tables · 7 foreign keys · 2 natural keys enforced UNIQUE"
    }
  });
})();
