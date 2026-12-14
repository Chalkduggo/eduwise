/* ===== FINTECH COURSE: config, roadmap, Module 1 core (part A) ===== */
(function () {
  function fmt(v) {
    v = v || 0;
    if (v === 0) return "0";
    if (v < 1000) return Math.round(v) + " ms";
    if (v < 60000) return (Math.round(v / 100) / 10) + " s";
    if (v < 3600000) return (Math.round(v / 6000) / 10) + " min";
    return (Math.round(v / 360000) / 10) + " h";
  }
  window.COURSE = {
    title: "Fintech Technologies",
    current: "m1",
    storeKey: "fintechx-",
    types: { req: "Request / instruction", resp: "Response / confirmation", write: "Money moves (ledger write)", hit: "Settled / matched", fail: "Decline, timeout or mismatch" },
    fmtDur: fmt,
    fmtAt: function (v) { return "t+" + fmt(v); },
    layers: [["all", "All"], ["customer", "Customer"], ["merchant", "Merchant"], ["network", "Network"], ["bank", "Banks"], ["back", "Back office"]],
    groups: [["all", "All"], ["core", "Core"], ["payments", "Payments"], ["risk", "Risk + rules"], ["lending", "Lending"], ["data", "Data"], ["final", "Cases + interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score, your teach-back and your Lab 1 output in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try UPI, VPA, PSP, NPCI, RRN, idempotency, webhook, ledger, paise, reversal, settlement, reconciliation or MDR.",
    roadmap: [
      { id: "m1", n: "1", title: "How a UPI payment moves", group: "core", gist: "One ₹499 streaming subscription paid by UPI, traced through the app, payment gateway, NPCI switch, both banks, the ledger, settlement and reconciliation", status: "active" },
      { id: "m2", n: "2", title: "Ledgers and double-entry for engineers", group: "core", gist: "Accounts, journal entries, immutable ledgers, balances as sums, suspense accounts, why fintechs never UPDATE a balance" },
      { id: "m3", n: "3", title: "Cards: authorisation, clearing, settlement, chargebacks", group: "payments", gist: "Issuer, acquirer, network, 3-D Secure, tokenisation, MDR, interchange, disputes and chargeback timelines" },
      { id: "m4", n: "4", title: "Payment gateways and reconciliation at scale", group: "payments", gist: "Aggregator vs gateway, routing for success rate, retries, webhooks, settlement files, three-way matching, refunds" },
      { id: "m5", n: "5", title: "KYC, AML and fraud detection", group: "risk", gist: "Video KYC and CKYC, transaction monitoring, rules plus ML scoring, mule accounts, false positives vs losses" },
      { id: "m6", n: "6", title: "Lending tech and credit scoring", group: "lending", gist: "Loan lifecycle, bureau data, scorecards and ML models, BNPL, co-lending, collections, default metrics" },
      { id: "m7", n: "7", title: "Open finance: Account Aggregator and new rails", group: "lending", gist: "Consent-based data sharing, cash-flow underwriting, UPI credit lines, e-mandates and recurring payments" },
      { id: "m8", n: "8", title: "Regulation, security and compliance", group: "risk", gist: "RBI payment aggregator rules, PCI DSS, data localisation, DPDP, audit trails, encryption and key management" },
      { id: "m9", n: "9", title: "Fintech data platforms and analytics", group: "data", gist: "Payment success-rate dashboards, funnel and cohort metrics, risk features, real-time vs batch, GMV, take rate" },
      { id: "m10", n: "10", title: "Case studies and the interview", group: "final", gist: "Design a wallet, a ledger service and a UPI checkout; metrics cases; how to talk fintech in GCC, Big 4 and AI-company rounds" }
    ],
    tracker: {
      rows: [
        ["Course", "Fintech technologies · 10 modules · started 20 Nov 2026"],
        ["Angle", "How money systems actually work, explained for a data and analytics person: payments, ledgers, risk, lending and the data they produce"],
        ["Now", "Module 1 · How a UPI payment moves"],
        ["Modules done", "0 of 10"],
        ["Hands-on", "0 of 1 · Lab 1: build an idempotent payment and a three-way reconciliation in Python"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and Lab 1 output set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();

window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 30-minute lab",
  title: "How a UPI payment moves",
  subtitle: "One ₹499 streaming subscription, from a tap in Kolkata to money settled between two banks",
  scenario: "Saturday, 20:58. A viewer in Kolkata wants to watch the cricket final on your streaming app (an example service called StreamBox). They tap 'Pay ₹499' for the quarterly plan and choose UPI. Follow the payment from that tap, through the app and its payment gateway, into the viewer's UPI app, across the NPCI switch, into the viewer's bank and the merchant's bank, back as a green tick, then into the company ledger, the inter-bank settlement and next morning's reconciliation. Every step is one of the jobs a payment system must do, and every failure replay shows what goes wrong when one is skipped.",
  fits: "Module 1 is the map. Ledgers (Module 2) zoom into the ledger write at step 12. Cards (3) run the same story on a different rail. Gateways and reconciliation (4) zoom into steps 2, 11 and 14. Fraud (5) zooms into step 7. Regulation (8) explains why the rules at steps 4, 9 and 13 exist. Data (9) is everything these steps log.",
  whyDefault: "Fintech interviews keep returning to one question: what happens, step by step, when someone pays, and what happens when a step fails half way? A payment is a message that moves money, and money cannot be lost or doubled. Follow one payment and you meet every core idea: identifiers, idempotency, authentication, ledgers, settlement, reconciliation.",
  goal: [
    "Name every party in a UPI merchant payment (payer app, payment gateway, NPCI, payer's bank, merchant's bank, RBI) and say what each one does",
    "Explain why a payment is two separate movements, a message (authorisation, seconds) and money (settlement, hours), and why they can disagree",
    "Explain idempotency and why money amounts are stored as integer paise, and spot the bugs when they are missing",
    "Describe what happens when a payment times out half way, and how reversal, status checks and reconciliation make the books right again"
  ],
  essential: [
    ["Essential", "UPI is a real-time account-to-account rail run by NPCI. Apps (PSPs) talk to NPCI; NPCI talks to the banks that hold the money"],
    ["Essential", "The 'payment success' screen comes from messages. The banks' actual money settles later, in net, through RBI, in settlement cycles"],
    ["Essential", "Every request carries a unique id, so a retry never pays twice (idempotency). Every party keeps its own ids: order id, payment id, RRN, UTR"],
    ["Essential", "Money is stored as integers in the smallest unit (49,900 paise), never as floating point rupees"],
    ["Essential", "Every money movement is double entry: a debit somewhere equals a credit somewhere else, so the books always balance"],
    ["Good to know", "If the payer is debited but the merchant is not credited, RBI rules require automatic reversal by T+1, with compensation after that"],
    ["Good to know", "Reconciliation matches your orders, the gateway's report and the bank's settlement credit. It is where hidden failures show up"],
    ["Optional now", "The exact NPCI API names (ReqPay, RespPay, check status) and response codes: useful in a payments team, not needed to understand the flow"]
  ],
  preCheck: [
    { q: "A viewer's UPI app says 'Payment successful'. Has the merchant's bank received the money from the viewer's bank at that moment?",
      options: ["Yes, the money moved between banks instantly", "Not yet as real inter-bank money: the banks have agreed by message, and the net amounts settle later through RBI in settlement cycles", "No, money only moves at the end of the month"], answer: 1,
      explain: "UPI is real-time for the customer: the payer is debited and the merchant credited in their bank accounts within seconds. But between the two banks, money settles later in net amounts through their RBI accounts, several times a day. Message and money are two different movements." },
    { q: "The app sends 'pay ₹499', the network times out, and the app automatically sends the same request again. What must be true so the viewer is not charged twice?",
      options: ["The second request must be faster", "Both requests carry the same unique id, so the receiver sees the second one as a repeat and returns the first result (idempotency)", "The bank checks if the viewer has enough money"], answer: 1,
      explain: "Retries are normal in payments because networks fail. A unique transaction id that the receiver remembers turns 'do it again' into 'tell me what happened last time'. This is idempotency, and it is the most asked fintech engineering concept." },
    { q: "Why do payment systems store ₹499.00 as 49900?",
      options: ["To save disk space", "Floating point numbers cannot represent most decimal fractions exactly, so sums drift by fractions of a paisa; integers in the smallest unit add up exactly", "Because UPI only accepts whole rupees"], answer: 1,
      explain: "0.1 + 0.2 is not exactly 0.3 in floating point. Over millions of transactions those tiny errors break reconciliation. Integer paise (or a decimal type with fixed scale) keeps every sum exact." }
  ],
  analogy: {
    text: "A UPI payment is like a cheque that clears in seconds, handled by a very fast post office. The viewer writes the cheque in their UPI app and signs it with the PIN. NPCI is the central post office: it reads the addresses, asks the merchant's bank 'is this address real?', takes the cheque to the viewer's bank to be honoured, and tells the merchant's bank to credit the shop. Everyone gets a receipt number within seconds. But the banks do not carry cash to each other for each cheque: at set times in the day, the central office adds up who owes whom and settles only the net difference through their accounts at RBI. Next morning, the shop's accountant ticks every receipt against the bank statement.",
    breaksWhen: "A real post office loses letters slowly and visibly. Payment messages fail in milliseconds and silently: the debit can succeed while the reply is lost, so both sides must assume any message might vanish and design for it, with unique ids, status checks and automatic reversals. And unlike a cheque, UPI has no clearing delay for the customer, which is exactly why fraud checks must happen in milliseconds."
  },
  overview: {
    simple: "Fintech is software that moves, stores, lends or protects money. The heart of it is the payment: one person's money becomes another's. In this module a viewer pays ₹499 to a streaming app using UPI, India's instant bank-to-bank payment system. You watch the payment travel from the app, through a payment gateway, into the viewer's UPI app, through NPCI (the national switch that connects every bank), into the viewer's bank (money out) and the streaming company's bank (money in), and back as a green tick. Then you follow what happens after the tick: the company records the money in its ledger, the banks settle with each other through RBI, and next morning someone checks that every rupee matches. Every step has a rule that stops money being lost, doubled or stolen.",
    detailed: "UPI (Unified Payments Interface) is operated by NPCI and settles between banks through RBI. A merchant like StreamBox usually integrates through a payment gateway or payment aggregator (PA), licensed by RBI, which creates the order, hands the viewer to a UPI app by intent or QR, receives the result, and later settles the collected money to the merchant's account, usually T+1 or T+2 (E.G.). The UPI app is a PSP (payment service provider) app: it captures the UPI PIN through NPCI's common library, which encrypts it on the device so the app never sees it. NPCI validates the payee's virtual payment address (VPA), sends a debit request to the payer's (remitter) bank, which checks PIN, balance, limits and fraud scores, debits the account and replies; NPCI then sends a credit request to the payee's (beneficiary) bank and returns the final status to both sides. Each leg carries ids (transaction id, RRN) so status can be checked and duplicates rejected. Money between banks moves in net settlement cycles through RBI. Failures in the middle (debited but not credited) are resolved by status checks and, under RBI's 2019 turnaround-time framework, automatic reversal by T+1 or compensation of ₹100 per day of delay. The merchant then books the payment in a double-entry ledger and reconciles orders, gateway reports and bank credits.",
    interview: "Interviewers want three things: that you know the parties, that you separate authorisation from settlement, and that you design for partial failure. Say 'a payment is a distributed transaction across organisations with no shared database, so there is no rollback; we get correctness from idempotency keys, a state machine with a PENDING state, status polling, compensating actions like reversals and refunds, and daily reconciliation.' Name the ids at each hop. Mention integer minor units. If asked to design a checkout, draw the order state machine (CREATED, PENDING, PAID, FAILED, REFUNDED) and say who is allowed to move it. Trade-offs to volunteer: showing success fast versus being certain; retrying for success rate versus the risk of duplicates; strict fraud rules versus false declines. For data roles, add the metrics: payment success rate by bank and app, technical vs business declines, time to reconcile, unmatched value."
  },
  tradeoffs: [
    "Speed vs certainty: confirm the plan the moment the gateway says SUCCESS, or wait for a signed webhook and a status check. Fast feels better; certain avoids giving away service for payments that later reverse",
    "Retries vs duplicates: retrying a timed-out request raises success rate but can double charge unless every hop is idempotent",
    "Fraud strictness vs conversion: every extra rule blocks some fraud and some honest viewers. A 1% false-decline rate on a big launch night is real lost revenue",
    "One gateway vs several: a single gateway is simpler; routing across two or three lifts success rate when one bank or gateway degrades, at the cost of more reconciliation",
    "Real-time vs batch reconciliation: real-time matching catches problems in minutes but costs more to build; daily files are cheaper but problems surface a day late"
  ],
  facts: {
    problem: "Moving money between two people who use different banks, instantly, with no chance of losing it, doubling it or letting the wrong person take it, even when networks and systems fail half way.",
    useWhen: "Use this mental model for any payment flow: UPI, cards, wallets, bank transfers, refunds, subscriptions. The parties change, the pattern (ids, authorise, move, confirm, settle, reconcile) does not.",
    avoidWhen: "Do not treat the success screen as proof the money is settled, do not store money as floats, do not trust a webhook without checking its signature, and do not design retries without idempotency.",
    numbers: "UPI handled about 20 billion transactions a month in 2025 (NPCI data; check the latest). Common per-transaction limit ₹1 lakh, higher for some categories. Zero MDR on most UPI merchant payments by government rule since 2020. Failed debit-without-credit: auto-reversal by T+1, then ₹100 per day compensation (RBI, 2019). E.G. checkout success rate 85 to 95%, varying by bank and app.",
    tools: "Payment gateways and aggregators (Razorpay, PayU, Cashfree, Juspay and others), NPCI UPI APIs via sponsor banks, core banking systems (Finacle, Flexcube), ledger services, Kafka for payment events, Postgres with unique constraints, reconciliation tools, BigQuery or Databricks for payment analytics.",
    failsHow: "Debited but not credited after a timeout, duplicate charges from retries without idempotency, webhooks processed twice, payer's bank down at peak (technical declines), amounts drifting by a paisa from float maths, and unmatched settlements nobody looks at."
  },
  layers: { customer: ["viewer", "upi"], merchant: ["ott", "pg"], network: ["npci"], bank: ["remitter", "risk", "bene"], back: ["ledger", "settle", "recon"] },
  seqOrder: ["viewer", "ott", "pg", "upi", "npci", "remitter", "risk", "bene", "ledger", "settle", "recon"],
  zones: [
    { id: "custz", x: 12, y: 18, w: 140, h: 470, label: "CUSTOMER", cls: "az" },
    { id: "merz", x: 160, y: 18, w: 160, h: 470, label: "MERCHANT SIDE", cls: "region" },
    { id: "netz", x: 328, y: 18, w: 180, h: 300, label: "UPI NETWORK", cls: "az" },
    { id: "bankz", x: 516, y: 18, w: 352, h: 300, label: "BANKS", cls: "region" },
    { id: "backz", x: 328, y: 326, w: 540, h: 162, label: "BACK OFFICE · AFTER THE TICK", cls: "az" }
  ],
  nodes: [
    { id: "viewer", kind: "person", label: "Viewer", short: "Viewer", sub: "Kolkata · ₹499", x: 82, y: 120 },
    { id: "upi", kind: "phone", label: "UPI app", short: "UPI app", sub: "payer PSP", x: 82, y: 370 },
    { id: "ott", kind: "laptop", label: "StreamBox app", short: "OTT app", sub: "order + plans", x: 240, y: 120 },
    { id: "pg", kind: "gateway", label: "Payment gateway", short: "Gateway", sub: "aggregator", x: 240, y: 370 },
    { id: "npci", kind: "fleet", label: "NPCI UPI switch", short: "NPCI", sub: "central router", x: 418, y: 175 },
    { id: "remitter", kind: "cylinder", label: "Viewer's bank", short: "Payer bank", sub: "core banking", x: 600, y: 105 },
    { id: "risk", kind: "chip", label: "Fraud engine", short: "Fraud", sub: "score in ms", x: 790, y: 105 },
    { id: "bene", kind: "cylinder", label: "Merchant's bank", short: "Merchant bank", sub: "payee PSP", x: 700, y: 255 },
    { id: "ledger", kind: "doc", label: "Company ledger", short: "Ledger", sub: "double entry", x: 418, y: 415 },
    { id: "settle", kind: "scale", label: "RBI settlement", short: "Settlement", sub: "net, per cycle", x: 620, y: 415 },
    { id: "recon", kind: "chart", label: "Reconciliation", short: "Recon", sub: "you, next day", x: 800, y: 415 }
  ],
  links: [
    { from: "viewer", to: "ott" }, { from: "ott", to: "pg" }, { from: "pg", to: "upi" }, { from: "upi", to: "npci" },
    { from: "npci", to: "remitter" }, { from: "remitter", to: "risk" }, { from: "npci", to: "bene" }, { from: "bene", to: "pg" },
    { from: "ott", to: "ledger" }, { from: "npci", to: "settle" }, { from: "settle", to: "recon" }, { from: "ledger", to: "recon" }
  ],
  infoAt: [14, 508],
  load: { min: 10, max: 20000, start: 53, unit: "payments per second at checkout" },
  loadModel: function (n, f) {
    var id = f.id, use = {};
    use.ott = n / 1500;          /* E.G. StreamBox order service + webhook handler */
    use.pg = n / 8000;           /* E.G. gateway capacity reserved for this merchant */
    use.npci = Math.min(1, n / 60000);
    use.remitter = (n * 0.28) / 1200;   /* E.G. 28% of payers bank with one large bank whose UPI path handles ~1,200/s spare */
    use.risk = (n * 0.28) / 5000;
    use.bene = n / 9000;
    var head = n.toLocaleString("en-IN") + " PAYMENTS/S · E.G. ≈ ₹" + Math.round(n * 499 * 60 / 100000) + " LAKH PER MINUTE";
    if (id === "bankdown") { use.remitter = null;
      return { use: use, ok: false, line1: head + " · ONE BANK DOWN", line2: "About 28% of payers hit a technical decline whatever the load. Offer another bank account, another app or a card, and do not count these as viewers who did not want to pay." }; }
    if (id === "dupwebhook") { use.ott = Math.min(1.2, use.ott * 1.6);
      return { use: use, ok: false, line1: head + " · WEBHOOKS RETRIED", line2: "Slow webhook handling makes the gateway retry, which adds load, which makes handling slower. Acknowledge fast, process from a queue, and dedupe on payment id." }; }
    if (id === "timeout") {
      return { use: use, ok: false, line1: head + " · CREDIT LEG TIMED OUT", line2: "Pending payments pile up in proportion to load. Each needs a status check, a clear 'pending' screen and, if it fails, an automatic reversal by T+1." }; }
    var worst = use.ott > use.remitter ? "your own order service" : "the biggest payer bank";
    return { use: use, ok: n <= 1000, line1: head,
      line2: n <= 300 ? "E.G. a normal evening: every hop has headroom, success rate is set by banks and viewers, not capacity." :
        n <= 1000 ? "E.G. match-start spike: still fine, but watch the payer banks' technical-decline rate on the success dashboard." :
        "Past this the first thing to saturate is " + worst + ". Queue webhooks, scale the order service, and route to other payment options when one bank degrades." };
  },
  steps: []
};
