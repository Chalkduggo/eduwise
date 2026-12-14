/* ===== Fintech Module 1: failures, practice, mistakes, interview (part C) ===== */
(function () {
  var M = window.COURSE.modules.m1;

  M.failures = [
    { id: "none", label: "Healthy (every leg succeeds)", note: "" },
    { id: "timeout", label: "Credit leg times out", killNodes: ["bene"],
      note: "Same payment, but at step 9 the merchant's bank is slow and NPCI gets no reply to the credit request. The viewer has already been debited. Watch how a well-built system keeps the money safe and the viewer calm.",
      fix: "Fix: design for PENDING. Show a clear 'payment pending, do not pay again, we will confirm within minutes' screen; keep the order in PENDING and poll the gateway's status API; block a second payment on the same order; let the network's status check and auto-reversal (by T+1 under RBI rules) return the money if the credit failed; and make reconciliation flag any order still PENDING after an hour.",
      patch: {
        9: { type: "fail", ms: 30000, info: "Credit request to the merchant's bank gets no reply within the timeout · status unknown",
             caption: "NPCI sends the credit request and hears nothing back. It does not know whether StreamBox's account was credited. The viewer's ₹499 is already gone from their account.",
             why: "This is the classic partial failure: one leg done, the other unknown. Re-sending blindly could credit twice; doing nothing leaves the viewer out of pocket." },
        10: { from: "npci", to: "upi", type: "fail", ms: 200, info: "UPI app shows 'Payment pending' · ₹499 debited · ref 632514987201",
              caption: "The viewer's app shows 'Pending' with a reference number. Their bank balance is ₹499 lower. The final is starting.",
              why: "Pending is an honest state. Showing 'failed' here would be wrong (the credit may have worked) and would push the viewer to pay again." },
        11: [{ from: "viewer", to: "ott", type: "fail", ms: 20000, info: "StreamBox app (badly built) shows 'Payment failed, try again' · viewer pays a second ₹499 on a new order",
               caption: "The StreamBox app has no pending state: no webhook arrived, so after 20 seconds it says 'failed, try again'. The viewer pays again with another app, and that payment succeeds.",
               why: "A missing pending state turns one stuck payment into a double charge and an angry customer. The fix is in the merchant's app, not the bank." },
             { from: "npci", to: "bene", type: "req", ms: 60000, info: "NPCI status check on txn UPI-9f31c2a8 · merchant's bank: credit NOT posted · debit to be reversed",
               caption: "Within minutes, a status check with the original transaction id gets a firm answer: the credit never happened. The first payment is marked failed and the viewer's debit goes for reversal.",
               why: "Status checks with the same id turn 'unknown' into a definite answer without risking a double credit." }],
        12: { from: "npci", to: "remitter", type: "write", ms: 3600000, info: "Auto-reversal: Cr viewer savings ₹499 · Dr UPI settlement · same day here, T+1 at the latest under RBI rules",
              caption: "The viewer's bank reverses the first debit. The ₹499 comes back, the same day in this example. The viewer has paid once in the end, but spent the first innings worried and phoned support.",
              why: "Reversal is a compensating transaction: there is no rollback across companies, so you undo by posting the opposite entry." },
        13: null,
        14: { type: "fail", ms: 43200000, info: "Recon: ORD-7781 FAILED (reversed) · ORD-7790 PAID · 1 support ticket · 1 viewer who nearly churned",
              caption: "Next morning reconciliation shows two orders for one viewer: the first failed and reversed, the second paid. The books are right, but the experience was not.",
              why: "The system was safe because of status checks and reversal. It was unpleasant because the merchant app had no pending state and allowed a second payment." } } },
    { id: "dupwebhook", label: "Webhook processed twice", killNodes: [],
      note: "Same payment, but StreamBox's webhook handler does slow work (sending the invoice email, writing analytics) before replying, and has no idempotency check. The gateway times out waiting and sends the webhook again.",
      fix: "Fix: dedupe on payment id (a unique constraint, or UPDATE … WHERE state = 'PENDING'), acknowledge with 200 within a second, move slow work to a queue, and make the ledger posting itself idempotent with a unique business key such as pg_payment_id + event type. Then add a recon check: no payment id may appear twice in the ledger.",
      patch: {
        11: [{ from: "pg", to: "ott", type: "resp", ms: 12000, info: "Webhook 1 arrives · handler sends invoice, writes analytics, then activates · takes 12 s · gateway times out at 10 s",
               caption: "The first webhook arrives. The handler does the slow things first and takes 12 seconds. The gateway gave up waiting at 10 seconds and marks the delivery as failed.",
               why: "From the gateway's side, no reply means not delivered. It will retry, which is correct behaviour for the gateway." },
             { from: "pg", to: "ott", type: "fail", ms: 9000, info: "Webhook 2 (retry) · no dedupe · plan extended again · second invoice · second ledger entry",
               caption: "The retry arrives. The handler does not check whether this payment was already processed, so it extends the plan again, sends a second invoice and posts a second ledger entry.",
               why: "Without idempotency, at-least-once delivery becomes 'sometimes twice'. Every webhook system in the world delivers at least once." }],
        12: { type: "fail", info: "Ledger: two entries for pay_Q8x2 · deferred revenue overstated by ₹422.88 · GST overstated by ₹76.12",
              caption: "Finance now shows ₹998 received for one ₹499 payment. Revenue and GST are both overstated, and the viewer has a six-month plan for the price of three.",
              why: "Duplicates in a ledger are not a display bug. They change tax returns and revenue reports until someone finds them." },
        14: { type: "fail", info: "Recon break: ledger 99800 vs gateway 49900 for pay_Q8x2 · reversing entry needed · root cause: no dedupe",
              caption: "Reconciliation catches it: the gateway paid ₹499 for pay_Q8x2 but the ledger says ₹998. Someone posts a reversing entry and files a bug. On a launch night this could be thousands of orders.",
              why: "Reconciliation is the safety net that finds what idempotency should have prevented." } } },
    { id: "bankdown", label: "Viewer's bank down at peak", killNodes: ["remitter"],
      note: "Same payment, during the toss, when millions of viewers pay at once. The viewer's bank's UPI system is overloaded and stops answering debit requests in time.",
      fix: "Fix: you cannot fix another bank, but you can route around it. Show the decline reason honestly, offer the viewer another bank account or UPI app, a card, or a wallet; track success rate per bank in real time and nudge viewers of a degraded bank to another method; and for subscriptions, give a short grace period so a technical decline does not lose the viewer for the match.",
      patch: {
        6: { type: "fail", ms: 30000, info: "Debit request to the viewer's bank · no reply in time · technical decline (bank unavailable)",
             caption: "NPCI sends the debit request, and the viewer's bank does not answer in time. NPCI declines the payment as a technical decline. No money moved.",
             why: "Technical declines are the bank's failure, not the viewer's. They are the declines engineering and routing can do something about." },
        7: null, 8: null, 9: null,
        10: { from: "npci", to: "upi", type: "fail", ms: 200, info: "UPI app: 'Transaction declined: bank server unavailable' · no debit",
              caption: "The viewer's app says the bank is unavailable. Their balance has not changed.",
              why: "A clear reason helps: the viewer knows to try another option rather than retry the same failing bank." },
        11: { from: "pg", to: "ott", type: "resp", ms: 15000, info: "Gateway reports FAILED · StreamBox offers: another UPI app or bank account, card, or 'watch now, pay in 15 minutes'",
              caption: "StreamBox gets the failure and, instead of a dead end, offers another bank account, a card, or a 15-minute grace period. The viewer pays by card and is watching by the second over.",
              why: "Fallback options convert a technical decline into a sale. Grace periods are a product decision with a fraud cost, so they are capped." },
        12: null, 13: null,
        14: { type: "fail", ms: 43200000, info: "Next day: success rate 61% for this bank 20:55-21:10 vs 93% for others · ticket to gateway, routing rule added",
              caption: "Next morning your success-rate dashboard shows one bank collapsing during the toss. You raise it with the gateway and add a rule to nudge that bank's users to other methods during peaks.",
              why: "Payments analytics turns outages into routing and product decisions, which is where data people add real value in fintech." } } }
  ];

  M.practice = [
    { level: "Easy", task: "Put these in the order they happen for a UPI merchant payment, and name who does each: (a) payee address validated, (b) PIN entered and encrypted, (c) merchant's account credited, (d) order created, (e) viewer's account debited, (f) inter-bank net settlement, (g) reconciliation.",
      hint1: "The merchant records intent before anything else. The network checks the destination before taking money.",
      hint2: "Debit before credit. Settlement and reconciliation happen hours later.",
      solution: "(d) order created by the merchant · (b) PIN entered in the UPI app, encrypted by NPCI's library · (a) payee validated by NPCI with the merchant's bank · (e) viewer's bank debits · (c) merchant's bank credits · (f) NPCI nets and settles via RBI · (g) merchant reconciles orders, gateway report and bank credit.",
      why: "Knowing the order tells you where to look when something breaks: a debit without a credit is between (e) and (c)." },
    { level: "Medium", task: "Write the SQL that marks an order PAID from a webhook so that a second delivery of the same webhook changes nothing. Then say what else must be idempotent in the handler.",
      hint1: "Make the update conditional on the current state.",
      hint2: "Check the number of rows changed. If 0, it was already processed; return 200 and stop.",
      solution: "UPDATE orders SET state='PAID', pg_payment_id=:pid, paid_at=now() WHERE order_id=:oid AND state='PENDING'; if rowcount = 0, return 200 without side effects. Also idempotent: the ledger posting (unique key on pg_payment_id + entry type), the plan activation (set end date from the payment, do not add 3 months to whatever is there), and the invoice email (send only if not already sent for this payment id).",
      why: "Side effects are where duplicates hurt. The conditional update protects the state; unique keys protect the ledger." },
    { level: "Medium", task: "A viewer pays ₹499 including 18% GST for a 3-month plan. Write the journal entry on the day of payment and the entry at the end of month 1. Use paise.",
      hint1: "Taxable value = 49900 / 1.18. GST is the rest.",
      hint2: "Deferred revenue is released one third per month.",
      solution: "Day 0: Dr PG receivable 49900; Cr GST payable 7612; Cr deferred revenue 42288. End of month 1: Dr deferred revenue 14096; Cr subscription revenue 14096 (and 14096 again in month 2, 14096 in month 3: 42288 in total).",
      why: "Analysts who know this stop confusing collections with revenue in their dashboards, a classic data-versus-finance argument." },
    { level: "Interview", task: "Design the payment part of a subscription checkout for a streaming app on a cricket final night (peak 2,000 payments per second). Cover ids, states, failure handling and the three metrics you would put on the live dashboard.",
      hint1: "Start with the order state machine and the ids at each hop.",
      hint2: "Partial failures: what happens on timeout at each hop? What protects against duplicates? What do you watch live?",
      solution: "Order table with order_id, state machine CREATED → PENDING → PAID | FAILED → REFUNDED, amount in paise. Create gateway order with an idempotency key; store pg_payment_id. Activate only on a signed, idempotent webhook; acknowledge fast and process from a queue; poll status for anything PENDING over 2 minutes; never allow a new payment on an order that is PENDING. Show an honest pending screen. Offer fallback methods when a bank degrades. Ledger postings idempotent on payment id; daily three-way recon with break ageing. Live dashboard: success rate by bank and app (with technical vs business declines), count and age of PENDING orders, webhook lag and error rate. Capacity: scale order service and webhook consumers to 2x peak; load test beforehand.",
      why: "Interviewers score structure (state machine, ids), failure thinking (pending, retries, reversal) and measurement. Numbers and fallbacks show you have run something real." },
    { level: "Debug", task: "Finance reports that the gateway's settlement for 20 Nov is ₹2,994 higher than the PAID orders for that day. Six payments of ₹499. List three likely causes and the query or check that confirms each.",
      hint1: "Which side has extra records: the gateway or your orders?",
      hint2: "Think about missed webhooks, time zones, and orders stuck in PENDING.",
      solution: "(1) Missed or failed webhooks: payments captured at the gateway but orders still PENDING. Check: gateway payment ids not found among PAID orders, joined to orders in PENDING. (2) Date boundary: payments after 23:59 IST counted on different days because one side uses UTC. Check: compare timestamps around midnight in both time zones. (3) Late success after a timeout: payments first shown as failed in your app but later captured. Check: orders in FAILED whose payment id is captured at the gateway. Fix each: poll status, use one time zone for recon, and allow late successes to move FAILED to PAID or trigger an automatic refund.",
      why: "Most recon breaks come from state disagreements and time boundaries, not from fraud. Name the check, not just the guess." },
    { level: "Mini-project", task: "Mini-project 1 · Draw (on paper or in any tool) the payment flow of an app you use (food delivery, OTT, cab). Mark: every party, the ids you can see (order id, UPI ref, bank ref), where you think the idempotency keys are, and what you saw the last time a payment got stuck. Paste a photo or description in chat.",
      hint1: "Your UPI app's transaction history shows the UPI ref (RRN). The merchant's receipt shows their order id.",
      hint2: "Look in the app's help section for 'payment pending' text: it tells you how they handle step 10 in the timeout replay.",
      solution: "A good answer names at least: merchant app, gateway, UPI app, NPCI, two banks; shows at least two ids that refer to the same payment; and explains the pending screen and refund promise you have seen.",
      why: "Mapping a real product turns the module into something you can talk about from experience in an interview." }
  ];

  M.mistakes = [
    { m: "Treating the UPI success screen as proof that the merchant has the money.", fix: "Separate payment status (authorised, seconds) from settlement status (money in your bank, a day or two later). Track both." },
    { m: "Storing amounts as float rupees (499.0).", fix: "Use integer paise or a fixed-scale decimal type. Convert only for display." },
    { m: "Activating a plan because the app said 'I paid'.", fix: "Activate only on a verified server-to-server webhook or a status call to the gateway." },
    { m: "Retrying payment calls without an idempotency key.", fix: "Every create and every webhook handler must be safe to run twice." },
    { m: "Showing 'failed' when the true state is unknown.", fix: "Model a PENDING state, explain it to the user, poll for the answer, and block a second payment on the same order." },
    { m: "Editing ledger rows to correct mistakes.", fix: "Post reversing entries. The ledger is the audit trail." },
    { m: "Counting technical declines as customers who did not want to pay.", fix: "Split declines into business and technical in every success-rate report." }
  ];

  M.daily = [
    { p: "Your churn dashboard shows a spike of 'involuntary churn' on one evening.", fix: "Check payment success rate by bank for that evening before blaming the product. A bank outage looks exactly like churn in subscription data." },
    { p: "Finance and your BI dashboard disagree on yesterday's revenue.", fix: "Ask which they mean: collections (payments captured), settlements (money received) or recognised revenue (earned). Usually all three are right and labelled the same." },
    { p: "Support asks you to find a viewer's payment.", fix: "Ask for the UPI reference (RRN) from their app. Search the gateway report by RRN, then join to your orders by payment id." }
  ];

  M.spoken60 = "When someone pays by UPI, the merchant first creates an order and asks its payment gateway to open a payment, with an idempotency key so retries are safe. The viewer's UPI app collects the PIN, which is encrypted for their bank only, and sends a pay request to NPCI. NPCI validates the payee with the merchant's bank, asks the payer's bank to debit, which checks PIN, balance, limits and a fraud score, then asks the merchant's bank to credit, and returns the final status with a reference number to both sides. The merchant activates the service only on a signed, idempotent webhook. Between banks, real money settles later in net through RBI. The hard part is partial failure: if a leg times out, the system checks status using the same id and reverses the debit if the credit failed, and the merchant shows a pending state instead of letting the customer pay twice. Every day, reconciliation matches orders, the gateway's report and the bank credit, and every unmatched item gets an owner.";

  M.interview = [
    { q: "Walk me through what happens when I pay a merchant with UPI.",
      a: "The merchant creates an order and a gateway payment. My UPI app opens with the payee and amount filled in; I enter my PIN, which NPCI's library encrypts so only my bank can read it. The app sends a pay request to NPCI. NPCI checks the payee address with the merchant's bank, sends a debit request to my bank, which checks PIN, balance, limits and fraud and debits me, then sends a credit request to the merchant's bank. When both legs are done, NPCI sends success with a reference number to both sides, and the merchant is told by a signed webhook. Banks settle net amounts with each other later through RBI. Next day the merchant reconciles.",
      followUp: "Where in that flow can things go wrong, and which one is hardest? (Credit-leg timeouts: payer debited, payee unknown. Solved by status check with the same id and reversal by T+1.)",
      trap: "Trap: saying 'the money goes from my bank to the merchant's bank instantly'. The accounts update instantly; the inter-bank money settles later in net." },
    { q: "What is idempotency and where would you use it in payments?",
      a: "An operation is idempotent if doing it twice has the same effect as doing it once. In payments, networks time out and everyone retries, so every money-moving call carries a unique key and the receiver stores the result against that key: create payment with an idempotency key, the UPI transaction id on every leg, webhooks deduped on payment id, ledger postings unique on a business key. A retry then returns the original result instead of charging again.",
      followUp: "How long would you keep idempotency keys? (At least as long as any retry or status check could arrive, often 24 hours to several days; longer for ledger business keys, which are kept forever as unique constraints.)" },
    { q: "Why do we never store money as a float?",
      a: "Binary floating point cannot represent most decimal fractions exactly, so 0.1 + 0.2 is not exactly 0.3. Over millions of transactions sums drift by fractions of a paisa and reconciliation breaks. Store integer minor units, 49,900 paise, or a decimal type with fixed scale, and round only by explicit rules, for example when splitting tax.",
      followUp: "How would you split ₹499 into three monthly revenue amounts that add up exactly? (Allocate 14096, 14096, 14096 of 42288 here; when it does not divide evenly, give the remainder paise to the last period so the total is exact.)" },
    { q: "A customer says they were charged but the app says the payment failed. How do you investigate?",
      a: "Get the UPI reference from their bank app. Look it up in the gateway: was it captured, failed or pending? If captured but our order says FAILED, we missed or mishandled the webhook: mark it PAID or refund, and fix the handler. If the gateway says failed but the bank debited, it is a debit-without-credit case: the bank must auto-reverse by T+1 under RBI rules; we tell the customer the date. Then I check how many other orders have the same pattern, because one complaint usually means a hundred silent ones.",
      followUp: "What metric would have caught this before the customer did? (Count of gateway-captured payments whose orders are not PAID after 10 minutes, alerted in real time.)" },
    { q: "Authorisation versus settlement: explain the difference and why it matters to a data team.",
      a: "Authorisation is the real-time yes or no: the payer is debited and the payee credited in their accounts. Settlement is the actual movement of money between institutions, later and in net amounts: NPCI between banks through RBI, and the gateway to the merchant a day or two later minus fees. For a data team the difference decides which number you report: payments captured is a sales metric, settlements received is a cash metric, and recognised revenue is an accounting metric. Mixing them is why finance and BI dashboards disagree.",
      followUp: "Which would you use for a daily revenue dashboard for the CEO? (Label clearly: I would show captured payments for momentum, and recognised revenue for the P&L view, with a note on timing.)",
      trap: "Trap: answering only with the card-world definition of 'settlement'. Say that the idea is the same across rails." }
  ];
})();
