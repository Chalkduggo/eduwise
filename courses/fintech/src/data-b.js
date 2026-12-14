/* ===== Fintech Module 1 steps (part B) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({ n: 1, from: "viewer", to: "ott", type: "req", at: 0, ms: 400,
    info: "Viewer taps 'Pay ₹499' for the quarterly plan · app creates order ORD-7781 in state CREATED",
    caption: "Two minutes before the final, the viewer picks the ₹499 quarterly plan and taps Pay. Before any money moves, the app writes down an order: who, what plan, how much, and a state of CREATED.",
    why: "Every payment starts as an order you own. If you do not record your intent first, you have nothing to match the money against later, and no way to tell a retry from a new purchase.",
    deep: "The order is the merchant's source of truth. It gets a unique id (ORD-7781), the amount in paise (49900), currency, customer id and plan, and a state machine: CREATED → PENDING → PAID or FAILED (later REFUNDED). Only defined events may move it: the gateway's verified callback can move PENDING to PAID; nothing should move PAID back to PENDING. Writing the order before calling anyone else is the outbox idea in miniature: record intent locally, then talk to the outside world.",
    say: "I always create the order first, with its own id and a state machine, so every later message has something to attach to.",
    tip: "Order first, money second.",
    decode: { parts: [
      { name: "Order", share: 55, fields: [
        f("order_id", "ORD-7781", "Your id. Unique per purchase attempt. It will be sent to the gateway so both sides can refer to the same thing.", true),
        f("amount", "49900 (paise)", "₹499.00 stored as an integer in the smallest unit. Never 499.0 as a float."),
        f("state", "CREATED", "Start of the state machine. Moves only on defined events.") ] },
      { name: "Context", share: 45, fields: [
        f("customer_id", "CUS-20931", "Who is paying. Used for receipts, fraud features and later, churn analysis.", true),
        f("plan", "quarterly_499", "What is being bought. Revenue is recognised over the 3 months, not all today (step 12).", true) ] } ],
      raw: "INSERT INTO orders (order_id, customer_id, plan, amount_paise, currency, state, created_at)\nVALUES ('ORD-7781', 'CUS-20931', 'quarterly_499', 49900, 'INR', 'CREATED', '2026-11-21T20:58:04+05:30');" } });

  S.push({ n: 2, from: "ott", to: "pg", type: "write", ms: 250,
    info: "POST /orders to the gateway · amount 49900 · receipt ORD-7781 · Idempotency-Key k-7781-1 · returns pay_Q8x2",
    caption: "The app's server asks the payment gateway to open a payment for ₹499 and passes its own order id. The gateway replies with its own payment id. Now two companies have a record of the same intent.",
    why: "The gateway is the specialist that talks to banks and UPI for you. The idempotency key means that if this call times out and is sent again, the gateway returns the same payment instead of creating a second one.",
    deep: "Most merchants do not connect to NPCI directly; they use a payment gateway or payment aggregator. A PA in India is RBI-authorised and collects money for merchants into an escrow or nodal account before settling it to them. The create-order call is server to server, authenticated with API keys that must never ship inside the mobile app. The Idempotency-Key header (or an equivalent unique receipt field) lets the gateway store the first response and replay it for any repeat with the same key. From here on there are two ids for one purchase: ORD-7781 (yours) and pay_Q8x2 (the gateway's). Keep both on the order row.",
    say: "The server creates the gateway order with an idempotency key and stores the gateway's payment id against our order id, so retries are safe and matching is easy.",
    tip: "Idempotency key: safe retries.",
    decode: { parts: [
      { name: "Request", share: 50, fields: [
        f("amount", "49900", "Paise again. Gateways and card networks use minor units too."),
        f("receipt", "ORD-7781", "Your order id travels with the payment. This is what makes matching possible later.", true),
        f("Idempotency-Key", "k-7781-1", "Same key on a retry means 'same request'. A new attempt by the viewer gets a new key.", true) ] },
      { name: "Response", share: 50, fields: [
        f("id", "pay_Q8x2", "The gateway's id. Store it next to ORD-7781.", true),
        f("status", "created", "Nothing has been paid. It is an empty envelope waiting for the viewer.") ] } ],
      raw: "POST /v1/orders HTTP/1.1\nAuthorization: Basic <server key>\nIdempotency-Key: k-7781-1\nContent-Type: application/json\n\n{\"amount\": 49900, \"currency\": \"INR\", \"receipt\": \"ORD-7781\"}\n\n201 Created\n{\"id\": \"pay_Q8x2\", \"amount\": 49900, \"status\": \"created\"}" } });

  S.push({ n: 3, from: "pg", to: "upi", type: "req", ms: 3500,
    info: "UPI intent opens the viewer's UPI app · pa=streambox@bankx · am=499.00 · tr=pay_Q8x2",
    caption: "The checkout shows the viewer's UPI apps. They pick one, and it opens already filled in: pay StreamBox ₹499.00, with the gateway's reference attached.",
    why: "The intent link carries everything the UPI app needs, so the viewer types nothing but their PIN. Pre-filled amounts and payee names remove typing errors and make it harder to trick people into paying the wrong account.",
    deep: "A UPI intent is a deep link (upi://pay?...) with the payee VPA (pa), payee name (pn), amount (am), currency and a transaction reference (tr) that ties it back to the gateway's payment. On desktop the same link is shown as a QR code; an older flow, collect requests, pushes a request to the payer's app instead, and has been restricted because fraudsters abused it to get people to approve money going out. The VPA (streambox@bankx) is an address, not an account number: the merchant's bank maps it to the real account, so the account number is never shared.",
    say: "Intent and QR flows pre-fill payee and amount, so the payer only authenticates; the VPA hides the real account number.",
    tip: "Intent: payee and amount pre-filled.",
    decode: { parts: [
      { name: "Intent link", share: 70, fields: [
        f("pa (payee address)", "streambox@bankx", "The merchant's virtual payment address. Resolved to a real account by the merchant's bank.", true),
        f("pn (payee name)", "StreamBox Media", "Shown to the viewer so they can check who they are paying.", true),
        f("am (amount)", "499.00", "Rupees with two decimals in the link. Systems convert it to paise internally."),
        f("tr (reference)", "pay_Q8x2", "Ties the UPI payment back to the gateway's payment and your order.", true) ] },
      { name: "Choice", share: 30, fields: [
        f("Apps offered", "3 installed UPI apps", "The viewer picks. Success rates differ by app and bank, which is why gateways track them.", true) ] } ],
      raw: "upi://pay?pa=streambox@bankx&pn=StreamBox%20Media&am=499.00&cu=INR&tr=pay_Q8x2&tn=Quarterly%20plan" } });

  S.push({ n: 4, from: "upi", to: "npci", type: "req", ms: 6000,
    info: "Viewer enters UPI PIN · encrypted on the phone by NPCI's library · pay request sent with txn id UPI-9f31…",
    caption: "The viewer checks the name and amount and types their 6-digit UPI PIN. The phone encrypts the PIN before it leaves, and the UPI app sends the pay request to NPCI.",
    why: "The PIN is the viewer's signature on this payment. It is encrypted so that only the viewer's bank can check it: not the UPI app, not the gateway, not StreamBox.",
    deep: "UPI uses two factors: something you have (this phone, bound to your mobile number and bank account at registration) and something you know (the UPI PIN). NPCI provides a common library that captures the PIN in a secure screen and encrypts it with a key only the issuing bank's system can use. The PSP app wraps the encrypted PIN in a pay request with a unique transaction id, the payer's VPA, the payee's VPA and amount, and sends it to NPCI through its sponsor bank. The transaction id is the idempotency key for this leg.",
    say: "Authentication is device binding plus PIN, and the PIN is encrypted end to end to the issuing bank, so no app in the middle can see it.",
    tip: "PIN = signature, encrypted to the bank.",
    decode: { parts: [
      { name: "Who and how much", share: 45, fields: [
        f("payer", "viewer@okbank", "The viewer's VPA, registered to this phone.", true),
        f("payee", "streambox@bankx", "From the intent link.", true),
        f("amount", "499.00 INR", "Same amount the gateway created. Any mismatch is rejected later.") ] },
      { name: "Proof", share: 55, fields: [
        f("cred (PIN block)", "encrypted, ~ 300 bytes", "Only the viewer's bank can decrypt and check it."),
        f("device", "bound at registration", "Second factor: this SIM and phone were linked to the account earlier."),
        f("txn_id", "UPI-9f31c2…", "Unique per attempt. Lets every party detect duplicates and check status.", true) ] } ],
      raw: "ReqPay (simplified, E.G.)\n  txnId     = UPI-9f31c2a8\n  payer     = viewer@okbank   cred = <encrypted PIN block>\n  payee     = streambox@bankx\n  amount    = 499.00 INR      ref = pay_Q8x2\n  device    = <bound device fingerprint>" } });

  S.push({ n: 5, from: "npci", to: "bene", type: "req", ms: 150,
    info: "NPCI asks the merchant's bank: is streambox@bankx valid? · reply: yes, StreamBox Media, merchant category 4899",
    caption: "Before touching anyone's money, NPCI checks the payee address with the merchant's bank. The bank confirms it is a real, active merchant account and returns its details.",
    why: "Check the destination before taking the money. If the payee address were wrong or blocked, it is far better to stop now than to debit the viewer and then have to reverse it.",
    deep: "This address-resolution step lets the payee's bank (acting as payee PSP) confirm the VPA, the registered name and the merchant category code (MCC). MCC 4899 is the card-industry code for cable and other pay television services; categories matter for limits, reporting and fraud rules. Validating first is a general pattern in distributed money movement: do the cheap, reversible checks before the expensive, hard-to-undo step.",
    say: "NPCI validates the payee before debiting, so most bad-destination failures never touch the payer's balance.",
    tip: "Validate the payee first.",
    decode: { parts: [
      { name: "Check", share: 50, fields: [
        f("VPA", "streambox@bankx", "The address being checked.", true),
        f("Result", "VALID · active merchant", "If invalid, NPCI stops here and nobody is debited.") ] },
      { name: "Details back", share: 50, fields: [
        f("Name", "StreamBox Media Pvt Ltd", "What the payer's app can show as 'paying to'.", true),
        f("MCC", "4899", "Merchant category: cable and pay TV. Drives limits and risk rules.", true) ] } ],
      raw: "ReqValAdd / address check (simplified)\n  VPA streambox@bankx → VALID\n  name = StreamBox Media Pvt Ltd   type = MERCHANT   mcc = 4899" } });

  S.push({ n: 6, from: "npci", to: "remitter", type: "write", ms: 120,
    info: "Debit request to the viewer's bank · ₹499 · checks PIN, balance ₹12,340, daily limit, account status",
    caption: "NPCI sends a debit request to the viewer's bank. The bank decrypts and checks the PIN, confirms the account is active, the balance covers ₹499 and the viewer is within their daily UPI limit.",
    why: "Only the bank that holds the money can say yes. Every check here protects the viewer: wrong PIN, frozen account or a limit breach stops the payment before money moves.",
    deep: "The remitter (issuer) bank runs this in its UPI switch and core banking system (CBS). Checks: PIN validity (with lockout after repeated failures), account status, available balance, per-transaction and daily limits (₹1 lakh per transaction is the common UPI cap, with exceptions for some categories), and a call to the fraud engine. Response codes distinguish business declines (insufficient funds, wrong PIN: the customer's issue) from technical declines (bank system unavailable or slow: the bank's issue). Payments teams track these separately because only technical declines are fixable by engineering or routing.",
    say: "The issuer authorises: PIN, status, balance, limits and a fraud score, and it reports business and technical declines differently.",
    tip: "Issuer checks PIN, balance, limits.",
    decode: { parts: [
      { name: "Checks", share: 60, fields: [
        f("PIN", "match", "Three wrong attempts lock UPI PIN use for a period (E.G. 24 hours).", true),
        f("Balance", "₹12,340 ≥ ₹499", "Available balance, not ledger balance: holds are already subtracted.", true),
        f("Daily limit", "₹2,150 used of ₹1,00,000", "Bank-set limits sit within NPCI's caps.", true) ] },
      { name: "If it fails", share: 40, fields: [
        f("Business decline", "wrong PIN, low balance", "Viewer's issue. Shown as a clear message; no money moved."),
        f("Technical decline", "CBS timeout, bank down", "Bank's issue. Counts against the bank's success rate. Offer another option.") ] } ],
      raw: "Debit request (simplified)\n  txnId = UPI-9f31c2a8   amount = 499.00   account = XXXXXX4412\n  checks: PIN ✓  status ACTIVE ✓  avail ₹12,340.00 ✓  daily used ₹2,150 / ₹1,00,000 ✓\n  → call fraud engine" } });

  S.push({ n: 7, from: "remitter", to: "risk", type: "req", ms: 40,
    info: "Fraud score 12/100 · new merchant for this viewer but normal amount, usual device, usual city · approve",
    caption: "Inside the bank, the fraud engine scores the payment in about 40 milliseconds. Usual phone, usual city, normal amount for a subscription: low risk, approve.",
    why: "UPI is instant and irreversible for the payer, so fraud must be stopped before the money moves, not discovered afterwards. That means scoring in milliseconds, using what the bank already knows about the customer.",
    deep: "Fraud engines combine rules (block if device changed in the last hour and amount > ₹20,000) with machine-learning scores built from features: velocity (payments in the last 10 minutes), amount compared with the customer's history, device and SIM changes, location, payee risk (new merchant, mule-account signals) and time of day. The output is approve, decline or step-up. The hard trade-off is false positives: every honest payment declined loses a sale and annoys a customer, so thresholds are tuned against both fraud loss and decline rate. Module 5 builds this in detail.",
    say: "Fraud scoring is real-time rules plus a model on velocity, device, amount and payee features, tuned to balance fraud loss against false declines.",
    tip: "Score before the money moves.",
    predict: { question: "The fraud score comes back as 12 out of 100. What happens next?",
      options: ["The bank waits for a human to review it", "The bank debits the viewer's account and tells NPCI the debit succeeded", "NPCI credits the merchant first, then the bank debits the viewer"], answer: 1,
      explain: "Low score, so the bank approves and debits. Order matters: UPI debits the payer first and credits the payee second. If the credit then fails, the payer must be reversed, which is exactly the failure replay 'Credit leg times out'." },
    decode: { parts: [
      { name: "Features", share: 65, fields: [
        f("Velocity", "1 payment in 10 min", "Bursts of payments are a classic fraud signal.", true),
        f("Amount vs history", "₹499 vs median ₹380", "Normal. A ₹49,000 payment to a new merchant would score high.", true),
        f("Device + location", "usual phone, Kolkata", "A new device plus a new city is a strong signal.", true),
        f("Payee", "known merchant, MCC 4899", "Mule accounts and new payees raise the score.", true) ] },
      { name: "Decision", share: 35, fields: [
        f("Score", "12 / 100", "Below the step-up threshold (E.G. 60) and the block threshold (E.G. 85).", true),
        f("Action", "APPROVE", "Bank goes ahead with the debit.") ] } ],
      raw: "{\"txn\":\"UPI-9f31c2a8\",\"score\":12,\"rules_hit\":[],\"model\":\"upi_gbm_v14\",\"latency_ms\":38,\"decision\":\"APPROVE\"}" } });

  S.push({ n: 8, from: "remitter", to: "npci", type: "resp", ms: 180,
    info: "Account debited ₹499 · ledger: Dr viewer savings, Cr UPI settlement account · RRN 632514987201",
    caption: "The bank debits the viewer's account by ₹499 and tells NPCI the debit succeeded, with a reference number. The money now sits in the bank's UPI settlement account, owed to the network.",
    why: "Debit is a ledger write, not a message. The bank moves ₹499 from the viewer's account into an internal account that represents 'owed to other banks through UPI'. The books still balance: one debit, one credit.",
    deep: "This is double entry at the bank: Dr customer savings 499, Cr UPI outward settlement (a liability or suspense account) 499. The RRN (retrieval reference number) is the 12-digit id the whole network uses for this transaction; it appears on the viewer's bank statement and is what customer support asks for. From this moment the viewer's balance is ₹11,841, even though the merchant has not been credited yet. That gap is why the next step must succeed or be reversed.",
    say: "The issuer posts a balanced journal entry, customer to a settlement account, and returns an RRN that every party can use to trace the payment.",
    tip: "Debit = balanced ledger entry + RRN.",
    decode: { parts: [
      { name: "Journal entry", share: 60, fields: [
        f("Dr", "Viewer savings XXXX4412 · ₹499", "Money leaves the viewer's account."),
        f("Cr", "UPI outward settlement · ₹499", "Money waits in an internal account until banks settle (step 13)."),
        f("Balance after", "₹11,841.00", "What the viewer's app now shows.", true) ] },
      { name: "Reference", share: 40, fields: [
        f("RRN", "632514987201", "12-digit network reference. Shown on statements. Ask for it when tracing a payment.", true),
        f("Status", "DEBIT SUCCESS", "Only half the job. The credit leg comes next.") ] } ],
      raw: "JOURNAL  2026-11-21 20:58:19  ref RRN 632514987201\n  Dr  SB-XXXX4412 (customer)          499.00\n  Cr  GL-UPI-OUT-SETTLEMENT                499.00\n  ---- balanced: Dr 499.00 = Cr 499.00" } });

  S.push({ n: 9, from: "npci", to: "bene", type: "write", ms: 200,
    info: "Credit request to the merchant's bank · ₹499 to StreamBox's collection account via the gateway · CREDIT SUCCESS",
    caption: "NPCI tells the merchant's bank to credit ₹499. The bank credits the account that collects payments for StreamBox (held for the payment gateway) and confirms.",
    why: "Second half of the move. Until this succeeds the money is in limbo: gone from the viewer, not yet with the merchant. NPCI only reports success when both legs are done.",
    deep: "The beneficiary bank posts Dr UPI inward settlement 499, Cr collection account 499. For an aggregator, the collection account is typically an escrow or nodal account in the aggregator's name, ring-fenced for merchants under RBI's payment aggregator rules, not StreamBox's operating account. If this credit times out, NPCI does not know whether it happened. It asks again with a status check using the same transaction id (idempotency again: a repeat credit must not credit twice). If the credit definitely failed, the debit from step 8 is reversed.",
    say: "Credit is the second leg. If its reply is lost, we check status by transaction id rather than resend blindly, and a failed credit triggers reversal of the debit.",
    tip: "Credit leg completes the move.",
    predict: { question: "Suppose the merchant's bank never replies to this credit request. What should happen to the viewer's ₹499?",
      options: ["It is lost; the viewer must complain", "NPCI checks the credit's status by transaction id; if the credit did not happen, the debit is reversed, by T+1 at the latest under RBI rules", "NPCI sends the credit again without checking"], answer: 1,
      explain: "Sending blindly might credit twice. Doing nothing leaves the viewer out of pocket. The safe path is: check status with the same id, then either confirm or reverse. RBI's turnaround-time rules make the bank pay ₹100 a day if the reversal is late." },
    decode: { parts: [
      { name: "Journal entry", share: 60, fields: [
        f("Dr", "UPI inward settlement · ₹499", "Money owed by the network to this bank."),
        f("Cr", "Gateway escrow (for StreamBox) · ₹499", "The collection account. StreamBox gets paid from here later.", true) ] },
      { name: "Status", share: 40, fields: [
        f("Result", "CREDIT SUCCESS", "Now NPCI can tell everyone the payment is done."),
        f("On timeout", "status check, then confirm or reverse", "Never a blind resend.") ] } ],
      raw: "JOURNAL  2026-11-21 20:58:19  ref RRN 632514987201\n  Dr  GL-UPI-IN-SETTLEMENT             499.00\n  Cr  ESCROW-PGX-COLLECTIONS               499.00" } });

  S.push({ n: 10, from: "npci", to: "upi", type: "resp", ms: 220,
    info: "Final status SUCCESS to the UPI app and the merchant side · viewer sees green tick, RRN 632514987201",
    caption: "NPCI sends the final status. The viewer's UPI app shows a green tick with the amount, payee name and reference number. The whole round trip took about 7 seconds, most of it the viewer typing the PIN.",
    why: "The viewer needs certainty before they leave the screen. A clear success with a reference number also cuts support calls: 'did my payment go through?' is the most common payments complaint.",
    deep: "The same final response goes to both PSPs, so the payer's app and the merchant's side learn the result together. Excluding human time, the network legs took well under a second here (E.G.). Payment success rate (successes divided by attempts) is the headline metric for every checkout; it is broken down by app, bank and failure reason, because a 2-point drop at one bank on a launch night is many lakhs of lost revenue.",
    say: "The final status goes to both sides with the RRN; we measure success rate by bank, app and decline type.",
    tip: "Final status to both sides.",
    decode: { parts: [
      { name: "Shown to viewer", share: 60, fields: [
        f("Status", "SUCCESS ✓", "Green tick. The viewer goes back to the StreamBox app."),
        f("Paid to", "StreamBox Media", "Confirms the right payee."),
        f("UPI ref", "632514987201", "The RRN. What support will ask for.", true) ] },
      { name: "Timing", share: 40, fields: [
        f("Human time", "≈ 6 s", "Choosing an app and typing the PIN.", true),
        f("System time", "≈ 0.7 s", "All network and bank legs together, in this example.", true) ] } ],
      raw: "RespPay (simplified)\n  txnId = UPI-9f31c2a8   result = SUCCESS   rrn = 632514987201\n  payer debited 499.00 · payee credited 499.00" } });

  S.push({ n: 11, from: "pg", to: "ott", type: "resp", ms: 900,
    info: "Webhook payment.captured · signature verified · ORD-7781 PENDING → PAID once · plan activated",
    caption: "The gateway calls StreamBox's server with a signed message: payment pay_Q8x2 captured. The server checks the signature, checks the order is not already paid, marks it PAID and unlocks the plan. The viewer is watching before the toss.",
    why: "Only a verified message from the gateway's server may unlock the plan, never the app saying 'I paid'. And because the gateway may send the same webhook more than once, processing must be idempotent.",
    deep: "Webhooks are HTTP calls from the gateway to your server. Verify the signature (an HMAC of the body with a shared secret) so nobody can fake one. Then process idempotently: an UPDATE ... WHERE state = 'PENDING' or a unique constraint on payment id means a second delivery changes nothing. Respond 200 quickly and do slow work (emails, invoices, analytics events) from a queue, because gateways retry if you are slow, and retries plus slow handlers is how double processing happens. As a backstop, poll the gateway's payment status for orders stuck in PENDING.",
    say: "We trust only signed server-to-server webhooks, process them idempotently on payment id, acknowledge fast and poll for anything stuck.",
    tip: "Signed webhook, processed once.",
    decode: { parts: [
      { name: "Webhook", share: 50, fields: [
        f("event", "payment.captured", "The gateway's word for 'money received'."),
        f("payment_id", "pay_Q8x2", "Dedupe on this. Second delivery = no-op.", true),
        f("signature", "HMAC-SHA256 of body", "Recompute with your secret; reject if different.") ] },
      { name: "Your update", share: 50, fields: [
        f("SQL", "UPDATE … SET state='PAID' WHERE id='ORD-7781' AND state='PENDING'", "Changes 1 row the first time, 0 rows on any repeat."),
        f("Then", "activate plan, queue invoice", "Fast path first, slow work async.") ] } ],
      raw: "POST /webhooks/payments\nX-PG-Signature: 5d1c…e9a0\n{\"event\":\"payment.captured\",\"payment_id\":\"pay_Q8x2\",\"order_receipt\":\"ORD-7781\",\"amount\":49900,\"method\":\"upi\",\"rrn\":\"632514987201\"}\n\n-- handler\nUPDATE orders SET state='PAID', paid_at=now(), pg_payment_id='pay_Q8x2'\n WHERE order_id='ORD-7781' AND state='PENDING';   -- 1 row first time, 0 on repeats" } });

  S.push({ n: 12, from: "ott", to: "ledger", type: "write", ms: 300,
    info: "StreamBox books it: Dr gateway receivable ₹499 · Cr deferred revenue ₹422.88 · Cr GST payable ₹76.12",
    caption: "StreamBox's finance system records the payment. The gateway now owes StreamBox ₹499. Of that, ₹76.12 is GST owed to the government, and ₹422.88 is revenue that StreamBox earns gradually over the three months of the plan.",
    why: "Money received is not the same as revenue earned. A double-entry ledger records exactly who owes what, so finance, tax and the data team all start from the same, balanced numbers.",
    deep: "With 18% GST included in the ₹499 price, the taxable value is 499 / 1.18 = ₹422.88 and GST is ₹76.12 (E.G.; tax treatment depends on the service and is set by finance). Because the plan covers three months, the ₹422.88 is deferred revenue, a liability, released at about ₹140.96 a month. The debit side is a receivable from the gateway, not cash, because the gateway settles to StreamBox's bank a day or two later, minus any fee. Ledgers are append-only: corrections are new entries (a refund is a reversing entry), never edits. Module 2 builds this properly.",
    say: "We record a receivable from the gateway, split tax from deferred revenue, and never edit ledger rows; corrections are new entries.",
    tip: "Cash ≠ revenue; ledgers append only.",
    decode: { parts: [
      { name: "Entry", share: 70, fields: [
        f("Dr", "Gateway receivable · 49900", "The gateway owes us this until it settles to our bank.", true),
        f("Cr", "Deferred revenue · 42288", "Earned over 3 months: ≈ 14096 paise a month.", true),
        f("Cr", "GST output payable · 7612", "Owed to the government. Not StreamBox's money.", true) ] },
      { name: "Rules", share: 30, fields: [
        f("Balanced", "49900 = 42288 + 7612", "Debits always equal credits. A check, not a hope."),
        f("Append-only", "no UPDATE, no DELETE", "History is the audit trail.") ] } ],
      raw: "journal_id  account                 debit   credit   ref\nJ-55102     PG_RECEIVABLE           49900            ORD-7781 / pay_Q8x2\nJ-55102     DEFERRED_REVENUE                 42288   plan quarterly_499\nJ-55102     GST_OUTPUT_PAYABLE                7612\n-- sum(debit) = sum(credit) = 49900 ✓" } });

  S.push({ n: 13, from: "npci", to: "settle", type: "hit", ms: 9000000,
    info: "Settlement cycle: NPCI nets all UPI between each pair of banks · net amounts move between banks' RBI accounts",
    caption: "Hours later, at a scheduled settlement cycle, NPCI adds up every UPI payment between every bank and settles only the net amount each bank owes or is owed, through their accounts at RBI. Our ₹499 is one line among millions.",
    why: "Moving money between banks one payment at a time would be slow and costly. Netting turns millions of payments into a handful of transfers. It is also why the success screen and the real inter-bank money happen at different times.",
    deep: "NPCI runs several settlement cycles a day (the number has changed over time; check NPCI circulars). For each cycle it computes each bank's net position across all UPI transactions and posts it through RBI's settlement system, debiting or crediting the banks' current accounts at RBI. Banks then clear their settlement suspense accounts (the ones used in steps 8 and 9). Netting reduces liquidity needs dramatically: if Bank A owes B ₹900 crore and B owes A ₹870 crore, only ₹30 crore moves. Settlement risk (a bank failing before it settles) is why settlement goes through the central bank.",
    say: "Authorisation is real time; inter-bank settlement is deferred net settlement through RBI in cycles, which is why we separate payment status from settlement status.",
    tip: "Netting: millions of payments, few transfers.",
    decode: { parts: [
      { name: "Netting", share: 60, fields: [
        f("Viewer's bank → merchant's bank", "₹900 crore in this cycle", "Sum of all UPI payments one way.", true),
        f("Merchant's bank → viewer's bank", "₹870 crore", "Sum of all the other way.", true),
        f("Net moved", "₹30 crore", "Only the difference crosses RBI's books.", true) ] },
      { name: "Clean-up", share: 40, fields: [
        f("Suspense accounts", "cleared to zero", "Banks match their settlement accounts against NPCI's report."),
        f("Our ₹499", "inside the net figure", "Not separately visible at this level.") ] } ],
      raw: "UPI settlement report · cycle 4 (E.G.)\nbank            gross_debits     gross_credits    net_position\nOKBANK          9,00,00,00,000   8,70,00,00,000   -30,00,00,000\nBANKX           8,70,00,00,000   9,00,00,00,000   +30,00,00,000" } });

  S.push({ n: 14, from: "settle", to: "recon", type: "hit", ms: 43200000,
    info: "Next morning: three-way match · order ORD-7781 = gateway pay_Q8x2 = bank credit UTR in settlement batch · ✓ matched",
    caption: "Next morning you run reconciliation. Every PAID order should appear in the gateway's settlement report, and the gateway's payout should arrive as one bank credit that equals the report's total. ORD-7781 matches on all three. The unmatched list is where problems hide.",
    why: "Each party can be right on its own and still disagree with the others. Reconciliation is the only step that proves no money was lost, doubled or stuck, and it is usually owned by finance and data people.",
    deep: "Three sources: (1) your orders table (PAID, amount, pay id), (2) the gateway's settlement report (payment id, amount, fee, tax on fee, net, settlement id), (3) your bank statement (one credit per settlement batch, with a UTR). Match 1↔2 on payment id and amount; match the batch total in 2 to the bank credit in 3. Break types: in gateway but not in orders (webhook missed), in orders but not gateway (should not be PAID), amount mismatch, refund not netted, payout missing. Each break gets an owner and an age. Unmatched value and age of oldest break are the KPIs. Lab 1 builds a small version.",
    say: "I would run a three-way reconciliation: orders to gateway on payment id and amount, gateway batch to bank credit on settlement id and UTR, then track breaks by value and age.",
    tip: "Reconcile: orders = gateway = bank.",
    decode: { parts: [
      { name: "Match keys", share: 55, fields: [
        f("Orders ↔ gateway", "pay_Q8x2 and 49900", "Same id, same amount → matched.", true),
        f("Gateway ↔ bank", "settlement setl_77A = UTR … ₹18,42,310.55", "One bank credit covers thousands of payments.", true) ] },
      { name: "Outcome", share: 45, fields: [
        f("ORD-7781", "MATCHED", "Done. Nothing to do."),
        f("Breaks today", "3 of 41,902 · ₹1,497", "Small, but each one is real money and a reason.", true) ] } ],
      raw: "SELECT o.order_id, o.amount_paise, g.amount, g.settlement_id\nFROM orders o FULL OUTER JOIN gateway_settlement g ON g.payment_id = o.pg_payment_id\nWHERE o.state = 'PAID' OR g.payment_id IS NOT NULL;\n-- matched 41,899 · only_in_gateway 2 · only_in_orders 1 · amount_mismatch 0" } });
})();
