/* ===== Fintech Module 1: glossary, wrap-up, compare, lab, quiz (part D) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("UPI", "India's instant bank-to-bank payment system you use from a phone.", "Unified Payments Interface: a real-time retail payment system operated by NPCI, settling between banks through RBI.", "The viewer paying ₹499 to StreamBox."),
    g("NPCI", "The organisation that runs UPI and routes payments between banks.", "National Payments Corporation of India, an umbrella organisation for retail payments set up by RBI and the Indian Banks' Association.", "The switch in the middle of the scene."),
    g("PSP", "The app or bank that connects a user to UPI.", "Payment service provider: a bank (or a third-party app through a sponsor bank) that offers UPI to customers.", "The viewer's UPI app."),
    g("VPA", "A UPI address like name@bank, so you never share account numbers.", "Virtual payment address, mapped by a PSP to a bank account.", "streambox@bankx"),
    g("Payment gateway / aggregator", "The company that collects payments for merchants.", "A gateway provides the technical connection; a payment aggregator (RBI-authorised) also collects and settles funds for merchants via an escrow account.", "The gateway in step 2."),
    g("Remitter / issuer bank", "The payer's bank.", "The bank that holds the payer's account and authorises the debit.", "The viewer's bank in step 6."),
    g("Beneficiary / acquirer bank", "The payee's bank.", "The bank that holds the payee's account and posts the credit.", "The merchant's bank in step 9."),
    g("RRN", "The 12-digit reference everyone uses to find one UPI payment.", "Retrieval reference number assigned to a UPI transaction.", "632514987201"),
    g("Idempotency", "Doing it twice has the same effect as doing it once.", "A property of an operation whose repeated execution with the same input does not change the result beyond the first.", "A retried create-order call returns the same pay_Q8x2."),
    g("Minor units", "Store money in the smallest unit as a whole number.", "Representation of amounts as integers in the currency's smallest denomination.", "49900 paise for ₹499."),
    g("Double entry", "Every money movement is written twice: where it came from and where it went.", "An accounting method in which each transaction is recorded as equal debits and credits across accounts.", "Dr viewer savings, Cr UPI settlement."),
    g("Authorisation", "The real-time yes or no to a payment.", "Approval of a transaction by the payer's institution, with accounts debited or funds reserved.", "Steps 6 to 10."),
    g("Settlement", "The actual movement of money between institutions, later.", "Discharge of obligations between participants, here by net settlement through RBI accounts.", "Step 13."),
    g("Netting", "Only the difference between what two sides owe each other is paid.", "Offsetting mutual obligations to a single net amount per participant.", "₹30 crore instead of ₹1,770 crore."),
    g("Reconciliation", "Checking that every system's records of the money agree.", "Matching transactions across internal and external records and investigating breaks.", "Step 14's three-way match."),
    g("Reversal", "Undoing a payment by posting the opposite entry.", "A compensating transaction that returns funds after a failed or disputed payment.", "Credit leg failed, viewer refunded by T+1."),
    g("Business vs technical decline", "Was it the customer's problem or the system's?", "Declines caused by the customer's account state vs by unavailability or errors in participants' systems.", "Wrong PIN vs bank server down."),
    g("Webhook", "A server calling your server to tell you something happened.", "An HTTP callback sent on an event, delivered at least once.", "payment.captured in step 11.")
  ];

  M.flashcards = [
    { q: "Who validates the payee before the debit?", a: "NPCI, by asking the payee's bank (payee PSP) to confirm the VPA." },
    { q: "Who decides yes or no to the debit?", a: "The payer's (remitter) bank: PIN, status, balance, limits, fraud score." },
    { q: "Debit or credit first in UPI?", a: "Debit the payer first, then credit the payee. A failed credit means reversing the debit." },
    { q: "Authorisation vs settlement?", a: "Authorisation: real-time yes or no, accounts updated. Settlement: inter-bank money later, in net, via RBI." },
    { q: "What is the RRN?", a: "The 12-digit reference number for a UPI transaction, used by every party and shown to the customer." },
    { q: "Why integer paise?", a: "Floats cannot store most decimal fractions exactly; sums drift and recon breaks." },
    { q: "How do you make a webhook handler idempotent?", a: "Dedupe on payment id: conditional update or unique constraint; return 200 for repeats with no side effects." },
    { q: "Debited but not credited: RBI rule?", a: "Auto-reversal by T+1; ₹100 per day compensation after that (2019 TAT framework)." },
    { q: "Three sources in merchant recon?", a: "Your orders, the gateway's settlement report, your bank statement." },
    { q: "Collections vs revenue?", a: "Collections = money captured. Revenue = earned over the service period, net of tax." },
    { q: "Business vs technical decline?", a: "Business: customer's issue (PIN, balance). Technical: a system or bank unavailable." }
  ];

  M.summary = [
    "A UPI payment passes through the merchant app, a gateway, the payer's UPI app, NPCI, the payer's bank and the payee's bank.",
    "Messages (authorisation) take seconds; inter-bank money (settlement) moves later, in net, through RBI.",
    "Each hop has its own id. Idempotency on those ids makes retries safe.",
    "Money is integers in minor units, and every movement is a balanced double entry.",
    "Partial failures are normal: model PENDING, check status, reverse on failure, never let the customer pay twice.",
    "Merchants trust only signed, idempotent webhooks or status calls.",
    "Reconciliation is the proof: orders = gateway = bank, with every break owned and aged.",
    "For a data person, payments produce the core metrics: success rate by bank and decline type, pending age, unmatched value."
  ];

  M.cheatsheet = [
    "PARTIES    merchant → gateway → UPI app (PSP) → NPCI → payer bank (debit) → payee bank (credit)",
    "ORDER      CREATED → PENDING → PAID | FAILED → REFUNDED  (only defined events move it)",
    "IDS        order_id · pg payment_id · UPI txn id · RRN · settlement id / UTR",
    "SAFE       idempotency keys · integer paise · signed webhooks · append-only ledger",
    "FAILURE    timeout → status check (same id) → confirm or reverse · show PENDING",
    "RBI TAT    debit without credit → auto-reverse by T+1, then ₹100/day",
    "MONEY      authorisation (seconds) ≠ settlement (hours, net, via RBI)",
    "RECON      orders ↔ gateway (payment id + amount) ↔ bank (batch total + UTR)",
    "METRICS    success rate by bank/app · business vs technical declines · pending age · breaks by value and age"
  ];

  M.checklist = [
    { kind: "Explain", text: "every party in a UPI merchant payment and what each does" },
    { kind: "Explain", text: "authorisation vs settlement, and why the success screen comes before the money moves between banks" },
    { kind: "Do", text: "write an idempotent webhook update and a balanced journal entry in paise" },
    { kind: "Do", text: "run a three-way reconciliation and classify the breaks (Lab 1)" },
    { kind: "Debug", text: "a 'charged but failed' complaint, from RRN to root cause" },
    { kind: "Debug", text: "a settlement that does not match the day's PAID orders" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Credit leg times out' replay, why is it wrong for the StreamBox app to say 'Payment failed', and what three things together make sure the viewer ends up paying exactly once?";

  M.whatChanged = "What changed: you followed one ₹499 payment through seven systems and saw that a payment is a chain of messages that move money in ledgers, with real inter-bank money settling later. You saw the tools that keep it correct: ids at every hop, idempotency, encryption of the PIN, double entry, status checks, reversals and reconciliation. Then you broke it three ways and saw that the hard part of fintech is not the happy path but the half-finished one.";

  M.progressNote = "PROGRESS NOTE · Fintech course\nDone: Module 1 (UPI parties and flow, authorisation vs settlement, idempotency, paise, double entry, pending and reversal, three-way reconciliation)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nMini-project 1: [flow drawing shared / not done]\nWeak spots: [fill in from quiz misses, or leave for me to fill]";

  M.next = { id: "m2", label: "Module 2", title: "Ledgers and double-entry for engineers",
    text: "We zoom into step 12 and build a real ledger: accounts and their types, journal entries, why balances are computed from entries instead of stored, how refunds, fees and GST post, suspense accounts, and the database design (append-only tables, unique business keys) that payment companies use. You will build a tiny ledger in Python and break it on purpose.",
    how: "Take the 5-question quiz, send me your score, your teach-back and your Lab 1 output, then say \"next module\"." };

  var rupee = function (v) { return "₹" + Number(v).toLocaleString("en-IN"); };
  M.compare = {
    bars: [
      { title: "How long each kind of 'done' takes for one ₹499 payment",
        sub: "E.G. times from this module's healthy flow. The viewer sees success after seconds; StreamBox's bank receives the money more than a day later.",
        log: { lo: 1, hi: 6, ticks: ["10 ms", "100 ms", "1 s", "10 s", "100 s", "17 min", "2.8 h", "28 h"].slice(0, 6).concat([]), fmt: null },
        series: [["Time from tap", "var(--c-req)"]],
        groups: [
          { label: "Fraud score at the payer's bank", values: [40], notes: ["inside the authorisation"] },
          { label: "All network and bank legs", values: [700], notes: ["system time only"] },
          { label: "Viewer sees the green tick", values: [7000], notes: ["includes typing the PIN"] },
          { label: "Plan activated by webhook", values: [8000], notes: ["StreamBox's own step"] },
          { label: "Inter-bank net settlement via RBI", values: [9000000], notes: ["next settlement cycle, E.G."] },
          { label: "Gateway pays StreamBox's bank (T+1)", values: [97200000], notes: ["E.G. settlement terms vary by contract"] }
        ],
        note: "Three different 'done's: the viewer's, StreamBox's and the banks'. Dashboards that mix them disagree with finance." }
    ],
    grid: {
      title: "Which safeguard protects against which failure",
      sub: "Fixes = prevents it · Helps = reduces or detects it · None = no effect.",
      lab: { Y: "Fixes", S: "Helps", P: "None" },
      layers: ["Double charge on retry", "Webhook processed twice", "Debited, merchant not credited", "Viewer pays again while pending", "Amounts drift by a paisa", "Bank down at peak"],
      cols: ["Idempotency keys", "PENDING state + status poll", "Auto-reversal", "Integer paise", "Fallback methods", "Daily recon"],
      cells: [
        ["Y", "S", "P", "P", "P", "S"],
        ["Y", "P", "P", "P", "P", "S"],
        ["P", "S", "Y", "P", "P", "S"],
        ["S", "Y", "P", "P", "P", "S"],
        ["P", "P", "P", "Y", "P", "S"],
        ["P", "P", "P", "P", "Y", "P"]
      ],
      note: "Reconciliation helps with almost everything but fixes nothing by itself: it finds problems after they happen. Prevention lives in the other columns."
    },
    tables: [
      { title: "The ids one ₹499 payment collects",
        head: ["Id", "Created by", "Example", "Used for"],
        rows: [
          ["order_id", "StreamBox", "ORD-7781", "Your source of truth; sent to the gateway as receipt"],
          ["payment_id", "Gateway", "pay_Q8x2", "Webhooks, refunds, gateway reports"],
          ["UPI txn id", "Payer's UPI app", "UPI-9f31c2a8", "Idempotency and status checks inside UPI"],
          ["RRN", "UPI network", "632514987201", "Customer support, bank statements, tracing"],
          ["settlement_id / UTR", "Gateway / bank", "setl_77A / UTR …", "Matching the payout to the bank credit"]
        ] },
      { title: "UPI, cards and bank transfers at a glance",
        head: ["Rail", "Who authorises", "Customer sees money move", "Settles between institutions", "Typical merchant fee"],
        rows: [
          ["UPI", "Payer's bank via NPCI", "Seconds", "Net, several cycles a day, via RBI", "Zero MDR on most P2M (rule since 2020); gateways may charge platform fees"],
          ["Cards", "Card issuer via Visa, Mastercard, RuPay", "Seconds (as a hold)", "Clearing and settlement T+1 or so", "MDR, roughly 1 to 2% on credit cards (E.G.)"],
          ["IMPS", "Payer's bank via NPCI", "Seconds", "Net via RBI", "Bank charges per transfer"],
          ["NEFT", "Payer's bank via RBI", "Within ~30 min (half-hourly batches)", "Batches via RBI", "Usually free online"],
          ["RTGS", "Payer's bank via RBI", "Real time, gross", "Gross, real time", "For ≥ ₹2 lakh; charges vary"]
        ] },
      { title: "Fintech roles you will meet in GCC and Big 4 work",
        head: ["Role", "Main question", "Where in this scene"],
        rows: [
          ["Payments engineer", "Does every payment end in exactly one correct state?", "Steps 2, 9, 11"],
          ["Risk / fraud analyst or data scientist", "How do we stop fraud without blocking good customers?", "Step 7"],
          ["Finance operations / recon analyst", "Does every rupee match?", "Steps 12, 14"],
          ["Payments product manager", "How do we lift success rate and conversion?", "Steps 3, 10, bank-down replay"],
          ["Compliance / regulatory tech", "Do we meet RBI, NPCI and PCI rules, and can we prove it?", "Steps 4, 9, 13"],
          ["Data / analytics engineer", "Are payment, settlement and revenue numbers trustworthy and explained?", "All of it"]
        ] }
    ]
  };
  M.compare.bars[0].log = { lo: 1, hi: 8, ticks: ["10 ms", "100 ms", "1 s", "10 s", "100 s", "17 min", "2.8 h", "28 h"] };

  M.lab = {
    title: "Lab 1 · Build an idempotent payment and a three-way reconciliation",
    time: "about 30 minutes · free · Python 3.9+ only, no installs, no internet",
    intro: "You will write a tiny payment system in one Python file: an order table, a webhook handler that is safe to call twice, a journal in paise, and a reconciliation that compares your orders with a fake gateway report. Then you will break it the way the 'Webhook processed twice' replay did, and watch reconciliation catch it.",
    steps: [
      { t: "1 · Create the file", body: "Make a folder fintech-lab and a file lab1.py. Paste the starter code. It uses Python's built-in sqlite3, so nothing to install.",
        code: "import sqlite3\ndb = sqlite3.connect(':memory:')\ndb.executescript('''\nCREATE TABLE orders(order_id TEXT PRIMARY KEY, amount INTEGER, state TEXT, pay_id TEXT);\nCREATE TABLE journal(id INTEGER PRIMARY KEY, pay_id TEXT, account TEXT, debit INTEGER, credit INTEGER,\n                     UNIQUE(pay_id, account));\n''')\nfor i in range(1, 6):\n    db.execute(\"INSERT INTO orders VALUES (?, 49900, 'PENDING', NULL)\", (f'ORD-{7780+i}',))\nprint(db.execute('SELECT count(*) FROM orders').fetchone())",
        out: "(5,)",
        fix: "'python' not found: try python3 lab1.py. On Windows use py lab1.py." },
      { t: "2 · Add an idempotent webhook handler", body: "Append this function. It moves PENDING to PAID only once and posts a balanced journal entry that cannot be posted twice for the same payment.",
        code: "def on_captured(order_id, pay_id, amount):\n    cur = db.execute(\"UPDATE orders SET state='PAID', pay_id=? WHERE order_id=? AND state='PENDING'\", (pay_id, order_id))\n    if cur.rowcount == 0:\n        return 'duplicate, ignored'\n    gst = amount - round(amount / 1.18)\n    db.executemany('INSERT INTO journal(pay_id, account, debit, credit) VALUES (?,?,?,?)', [\n        (pay_id, 'PG_RECEIVABLE', amount, 0), (pay_id, 'DEFERRED_REVENUE', 0, amount - gst), (pay_id, 'GST_PAYABLE', 0, gst)])\n    return 'processed'\n\nprint(on_captured('ORD-7781', 'pay_Q8x2', 49900))\nprint(on_captured('ORD-7781', 'pay_Q8x2', 49900))   # the retry\nprint(db.execute('SELECT sum(debit), sum(credit) FROM journal').fetchone())",
        out: "processed\nduplicate, ignored\n(49900, 49900)",
        fix: "If you see processed twice, check the WHERE clause includes AND state='PENDING'." },
      { t: "3 · Write your prediction", body: "Before step 4: the fake gateway report will contain 4 captured payments, but you will only process webhooks for 3 of them. How many breaks will reconciliation find, and of which type?",
        code: "My prediction: breaks = __ · type: only_in_gateway / only_in_orders / amount_mismatch",
        out: "(your note, keep it for chat)",
        fix: "Think: which side knows about the payment whose webhook was lost?" },
      { t: "4 · Reconcile against the gateway report", body: "Append this. It processes 3 webhooks, loads a gateway report with 4 payments, and does a full outer match in Python.",
        code: "on_captured('ORD-7782', 'pay_Q8x3', 49900); on_captured('ORD-7783', 'pay_Q8x4', 49900)\ngateway = {'pay_Q8x2': 49900, 'pay_Q8x3': 49900, 'pay_Q8x4': 49900, 'pay_Q8x5': 49900}\nours = dict(db.execute(\"SELECT pay_id, amount FROM orders WHERE state='PAID'\").fetchall())\nfor pid in sorted(set(gateway) | set(ours)):\n    g, o = gateway.get(pid), ours.get(pid)\n    status = 'MATCHED' if g == o else 'only_in_gateway' if o is None else 'only_in_orders' if g is None else 'amount_mismatch'\n    print(pid, g, o, status)",
        out: "pay_Q8x2 49900 49900 MATCHED\npay_Q8x3 49900 49900 MATCHED\npay_Q8x4 49900 49900 MATCHED\npay_Q8x5 49900 None only_in_gateway",
        fix: "KeyError or NameError: make sure steps 1 and 2 are above step 4 in the same file." },
      { t: "5 · Break it on purpose", body: "Remove AND state='PENDING' from the UPDATE in step 2 and remove UNIQUE(pay_id, account) from the journal table. Run again. Then put both back.",
        code: "# after removing both safeguards, add:\nprint(db.execute(\"SELECT pay_id, sum(debit) FROM journal GROUP BY pay_id HAVING sum(debit) > 49900\").fetchall())",
        out: "E.G. [('pay_Q8x2', 99800)]   ← the duplicate webhook double-booked ₹499",
        fix: "If you get sqlite3.IntegrityError instead, the UNIQUE constraint is still there: that is the constraint doing its job." }
    ],
    done: "Send me in chat: your prediction, the reconciliation output from step 4, the duplicate query result from step 5, and one sentence on which single safeguard you would add first in a real system and why. I will review it as a payments lead would."
  };

  M.quiz = { pass: 4, items: [
    { q: "A UPI payment shows SUCCESS to the payer. Which statement is true at that moment?",
      options: ["The two banks have already moved the money between their RBI accounts", "The payer was debited and the payee credited in their accounts; inter-bank settlement happens later in net", "Nothing has happened until the merchant's webhook arrives"], answer: 1,
      explain: "Authorisation and account postings are real time; inter-bank settlement is deferred and netted through RBI." },
    { q: "Your webhook handler sometimes runs twice for the same payment. What is the right fix?",
      options: ["Ask the gateway to stop retrying", "Make the handler idempotent: dedupe on payment id with a conditional update or unique key, and return 200 for repeats", "Add a sleep before processing"], answer: 1,
      explain: "Webhooks are delivered at least once by design. Idempotency on your side is the only reliable fix." },
    { q: "The credit leg times out after the payer was debited. What should the network do first?",
      options: ["Send the credit again immediately", "Check the credit's status using the same transaction id, then confirm or reverse", "Ask the payer to raise a complaint"], answer: 1,
      explain: "A blind resend can credit twice. Status by id gives a definite answer; reversal is the compensating action if the credit failed." },
    { q: "₹499 including 18% GST for a 3-month plan. What is deferred revenue on day 0, in paise?",
      options: ["49900", "42288", "7612"], answer: 1,
      explain: "49900 / 1.18 ≈ 42288 taxable value; 7612 is GST payable, which is never revenue." },
    { q: "In daily reconciliation, a payment is in the gateway's report but your order is still PENDING. Most likely cause?",
      options: ["Fraud", "A missed or failed webhook; poll status and mark the order PAID or refund it", "The bank settled twice"], answer: 1,
      explain: "only_in_gateway breaks are usually lost or mishandled callbacks. Status polling for old PENDING orders prevents them." }
  ] };
})();
