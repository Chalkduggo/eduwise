/* ===== Logistics Module 3: Inventory and demand forecasting ===== */
(function () {
  var C = window.COURSE, S = LGX.S, D = LGX.D, F = LGX.F;
  LGX.status("m3");
  C.modules.m3 = {
    id: "m3", label: "Module 3", duration: "about 40 minutes plus a 25-minute lab",
    title: "Inventory and demand forecasting",
    subtitle: "Twelve weeks of sales of one streaming stick turned into a forecast, an error, a safety stock, a reorder point and an order size",
    scenario: "Monday 09:00, the replenishment planner's desk for the Dankuni fulfilment centre. The streaming stick (STK-4K-01) sold 62, 58, 71, 66, 80, 74, 69, 88, 95, 83, 91 and 102 units in the last twelve weeks. The supplier takes two weeks to deliver. The planner needs three answers by 10:00: how many will we sell next week, when do we reorder, and how many do we order? Too little stock means stock-outs and lost orders; too much ties up cash and warehouse space. You follow the numbers through forecast, error, safety stock, reorder point, EOQ and a 52-week simulation, then rank the whole catalogue with ABC-XYZ.",
    fits: "Module 2 was where stock sits and how fast it leaves. This module decides how much there should be. Module 4 moves it, Module 7 (network design) decides which warehouse should hold it, and Module 8 (control towers) tracks forecast bias and stock-outs as KPIs.",
    whyDefault: "Most stock problems are forecast problems wearing a different hat: a stock-out is often a biased forecast, and an overstock is a forecast that was never checked. If you can compute an error, a safety stock and a reorder point on one SKU, you can reason about any inventory case.",
    goal: [
      "Compute a simple forecast (naive, moving average, exponential smoothing) and its error (MAPE) and bias",
      "Explain why a trending series makes moving averages under-forecast, and what bias tells you",
      "Compute safety stock, reorder point and EOQ, and explain what each protects against",
      "Classify SKUs by ABC (value) and XYZ (variability) and say what policy each cell needs"
    ],
    essential: [
      ["Essential", "Forecast error and bias are two different things: MAPE says how far off, bias says which direction (persistently low or high)"],
      ["Essential", "Safety stock covers forecast error during the lead time: z × error std dev × √lead time"],
      ["Essential", "Reorder point = demand during lead time + safety stock"],
      ["Essential", "EOQ balances ordering cost against holding cost: √(2 × D × S / H)"],
      ["Essential", "Service level (fill rate) is a trade-off with cash: going from 95% to 99% costs a lot more than 90% to 95%"],
      ["Good to know", "Demand is not sales: a stock-out or a missing promo flag makes history under-state demand"],
      ["Good to know", "ABC by revenue contribution, XYZ by variability, decide how much attention each SKU gets"],
      ["Optional now", "Multi-echelon inventory, newsvendor models and machine-learning forecasts build on these basics"]
    ],
    preCheck: [
      { q: "Your 3-week moving average forecast is below actual sales in 9 of the last 9 weeks. What does it show?", options: ["Random noise", "A consistent negative bias, typical for a trend", "A perfect forecast"], answer: 1, explain: "Always too low is a bias, not noise. A moving average lags a rising trend." },
      { q: "Lead time doubles from 2 to 4 weeks. By what factor does the safety stock (for the same service level) rise?", options: ["×2", "×√2 ≈ 1.41", "No change"], answer: 1, explain: "Safety stock scales with √ lead time. The reorder point rises more, because demand during the lead time doubles." },
      { q: "A SKU is 'AX'. What does that mean?", options: ["High value, stable demand", "Low value, erratic demand", "Seasonal"], answer: 0, explain: "A = high revenue share; X = low variability. These SKUs deserve tight, automated control." }
    ],
    analogy: { text: "Inventory is like keeping water in a tank for a village. The forecast is your guess at daily use. The reorder point is the level at which you phone the tanker, knowing it takes two days to arrive. Safety stock is the extra water kept because use is never exactly as guessed. Order size is a trade-off: a big tanker costs less per litre but the tank has to be bigger and the water sits.",
      breaksWhen: "A tank is not hurt by a surprise festival. Real demand has promotions, stock-outs that hide demand, and suppliers whose lead time varies. Those are where the formulas need a human." },
    overview: {
      simple: "Inventory planning answers three questions: how much will we sell, when do we reorder, and how much do we order? A forecast guesses next week's sales from the past. The guess is always a little wrong, so you keep extra (safety stock) to cover the error while waiting for the supplier. You reorder when stock, including what is already on the way, falls to the demand you expect during the wait plus that safety stock. The order size balances the cost of placing orders against the cost of storing goods.",
      detailed: "Forecasting uses simple time-series methods: naive (last value), moving average (average of the last k periods) and exponential smoothing (a weighted average with weight α on the latest value). Error is measured as MAPE (mean absolute percentage error) and bias (mean of forecast minus actual). A trending series makes lagging methods biased. Safety stock = z × σ_e × √L where σ_e is the standard deviation of one-period forecast error and L the lead time in periods; z is the normal quantile for the service level (1.65 for 95%). The reorder point is forecast per period × L + safety stock, compared against inventory position (on hand + on order − backorders). EOQ minimises ordering plus holding cost: Q* = √(2DS/H). ABC ranks SKUs by cumulative revenue (A ≈ top 80%) and XYZ by coefficient of variation; policies differ by cell.",
      interview: "State the three questions, then give the formulas with a worked number: safety stock 19 units from error std dev 8.3 and lead time 2 weeks, reorder point 205, EOQ 204. Distinguish error from bias, explain why a trend biases a moving average, and why demand is not sales. Mention service level trade-offs, ABC-XYZ policy and promotion handling."
    },
    tradeoffs: [
      "Higher service level vs cash tied up: moving from 95% to 99% raises z from 1.65 to 2.33, about 41% more safety stock",
      "Bigger order vs more orders: EOQ minimises total cost, but supplier minimums, pallet sizes and cash often override it",
      "Simple forecast vs sophisticated model: a moving average is transparent and cheap; ML models win only when there is signal (promotions, seasonality) and discipline to maintain them",
      "Central stock vs local stock: pooling in one warehouse needs less safety stock but longer delivery; Module 7 covers this",
      "Planner override vs automatic forecast: overrides catch promotions the model cannot see, but must be tracked, or they add bias"
    ],
    facts: {
      problem: "Demand is uncertain and supply takes time. Stock is the buffer, and the question is how large it should be and when it should be refilled.",
      useWhen: "Replenishment planning, stock-out and overstock reviews, setting service levels by SKU class, explaining a sudden stock-out after a promotion.",
      avoidWhen: "Do not use a single formula for every SKU (slow, lumpy items need different treatment), and do not use sales history as demand when stock-outs or promos distorted it.",
      numbers: "E.G. this scene: weekly demand 62 to 102, MAPE 9% to 11.5%, bias −3 to −8 units/week, error std dev 8.3, safety stock 19, reorder point 205, EOQ 204 units (21.6 orders a year, ₹77,584 a year in ordering and holding cost).",
      tools: "ERP planning modules (SAP IBP, Oracle), Blue Yonder, o9, Increff, spreadsheets, Python (statsmodels, Prophet), BI dashboards for bias and stock cover.",
      failsHow: "Promotions not in the forecast, lead-time changes not reflected in the reorder point, history polluted by stock-outs, bias unmonitored for months, and the same service level set for every SKU."
    },
    layers: { cust: ["sales"], orders: ["fcst", "err"], fc: ["ss", "eoq", "stock"], move: ["po", "supplier"], tower: ["abc"] },
    seqOrder: ["sales", "fcst", "err", "ss", "eoq", "po", "supplier", "stock", "abc"],
    zones: [
      { id: "dtz", x: 12, y: 18, w: 150, h: 470, label: "DEMAND DATA", cls: "az" },
      { id: "plz", x: 172, y: 18, w: 330, h: 470, label: "PLANNING DESK", cls: "region" },
      { id: "spz", x: 512, y: 18, w: 356, h: 470, label: "SUPPLY + CONTROL", cls: "az" }
    ],
    nodes: [
      { id: "sales", kind: "cylinder", label: "Sales history", short: "History", sub: "12 weeks of STK-4K-01", x: 87, y: 150 },
      { id: "fcst", kind: "chip", label: "Forecast model", short: "Forecast", sub: "naive · MA3 · SES", x: 250, y: 100 },
      { id: "err", kind: "scale", label: "Error + bias", short: "Error", sub: "MAPE, bias", x: 420, y: 100 },
      { id: "ss", kind: "chart", label: "Safety stock + ROP", short: "Safety + ROP", sub: "z × σ × √L", x: 250, y: 280 },
      { id: "eoq", kind: "scale", label: "Order size (EOQ)", short: "EOQ", sub: "√(2DS/H)", x: 420, y: 280 },
      { id: "po", kind: "doc", label: "Purchase order", short: "PO", sub: "204 units", x: 610, y: 110 },
      { id: "supplier", kind: "truck", label: "Supplier", short: "Supplier", sub: "lead time 2 weeks", x: 770, y: 110 },
      { id: "stock", kind: "cylinder", label: "Stock position", short: "Stock", sub: "on hand + on order", x: 610, y: 300 },
      { id: "abc", kind: "chart", label: "ABC-XYZ board", short: "ABC-XYZ", sub: "policy by SKU", x: 770, y: 400 }
    ],
    links: [
      { from: "sales", to: "fcst" }, { from: "fcst", to: "err" }, { from: "err", to: "ss" }, { from: "ss", to: "eoq" }, { from: "eoq", to: "po" },
      { from: "po", to: "supplier" }, { from: "supplier", to: "stock" }, { from: "stock", to: "ss" }, { from: "stock", to: "abc" }, { from: "ss", to: "stock" }
    ],
    infoAt: [14, 508],
    load: { min: 100, max: 100000, start: 40, unit: "SKUs in the planning run" },
    loadModel: function (n, f) {
      var id = f.id, use = {};
      use.fcst = Math.min(1, n / 120000); use.err = Math.min(1, n / 150000); use.ss = Math.min(1, n / 200000); use.eoq = Math.min(1, n / 300000);
      use.stock = Math.min(1, n / 80000); use.sales = Math.min(1, n / 100000); use.abc = 0.05; use.po = Math.min(1, n * 0.1 / 8000); use.supplier = Math.min(1, n * 0.1 / 6000);
      var head = n.toLocaleString("en-IN") + " SKUS · E.G. " + Math.round(n * 0.1).toLocaleString("en-IN") + " POs A WEEK";
      if (id === "promo") return { use: use, ok: false, line1: head + " · PROMO NOT IN FORECAST", line2: "The more SKUs on promotion, the more planner overrides are needed. Without a promo flag the model forecasts the baseline and the sale empties the shelf." };
      if (id === "lead") return { use: use, ok: false, line1: head + " · LEAD TIME MISMATCH", line2: "Reorder points use the old lead time on every SKU from that supplier at once. Detect lead-time drift from receipts, not from emails." };
      if (id === "censor") return { use: use, ok: false, line1: head + " · HISTORY CENSORED BY STOCK-OUTS", line2: "Stock-out days sold zero, so the model learns that demand is lower. The cure is to treat in-stock days only, or to impute demand on stock-out days." };
      return { use: use, ok: true, line1: head, line2: n < 5e4 ? "E.G. comfortable. A nightly planning run covers every SKU in seconds; the limit is planner attention, not compute." : "E.G. the run is large: segment by ABC-XYZ and automate AX/BX, review only exceptions." };
    },
    steps: [
      S(1, "sales", "fcst", "req", 600000, "STK-4K-01 · weeks 1 to 12 · 62, 58, 71, 66, 80, 74, 69, 88, 95, 83, 91, 102 · average 78.2 · upward trend",
        "The planner pulls twelve weeks of sales for the stick. They climb from about 60 to about 100. The simple average is 78, but the last month is much higher than the first.",
        "Always look at the history before choosing a method: level, trend, seasonality, gaps, and promotions.",
        "A rising series means any method that averages the past will lag. Check for data problems too: stock-out weeks (sales fall because there was nothing to sell), promotion weeks, and returns or cancellations counted as demand. Here no weeks were stock-outs, which is why sales stand in for demand.",
        "I look at level and trend first, and I check that sales equal demand (no stock-outs, no promos).",
        "Look at the history before choosing a method.",
        D([{ name: "History", share: 100, fields: [F("Weeks", "12", "62 to 102 units"), F("Average", "78.2", "Last 3 weeks average 92"), F("Shape", "upward trend", "Every method that averages the past will lag")] }], "wk: 1  2  3  4  5  6  7  8  9  10 11 12\nu : 62 58 71 66 80 74 69 88 95 83 91 102")),
      S(2, "fcst", "err", "req", 60000, "Next-week forecast · naive 102 · 3-week moving average 92 · exponential smoothing (α 0.4) 93",
        "Three simple methods give three answers for week 13: naive repeats last week (102), the 3-week moving average gives 92, exponential smoothing gives 93.",
        "There is no single right method. The question is which one has been less wrong on this series.",
        "Naive is the benchmark every other method must beat. Moving average smooths noise but lags a trend. Exponential smoothing weights recent weeks more (α = 0.4) and reacts faster, but a higher α passes noise to the forecast. Seasonal and promo effects need extra terms.",
        "Naive, moving average and exponential smoothing give different answers; I compare them by error, not by taste.",
        "Naive is the benchmark."),
      S(3, "err", "ss", "resp", 120000, "Error one-step-ahead · MAPE naive 11.5% · MA3 9.0% · SES 10.1% · bias −3.4 · −6.7 · −7.8 units/week (all low)",
        "Replaying the last 9 weeks, all three methods forecast too low on average: bias is −3.4 (naive), −6.7 (MA3) and −7.8 (SES) units a week. MA3 has the lowest MAPE (9.0%) but a clear bias.",
        "MAPE says how big the misses are; bias says whether they lean one way. A forecast that is always low empties the shelf.",
        "In a rising series every lagging method under-forecasts. Naive has the smallest bias but the largest MAPE. If the trend continues, a trend-aware model (Holt) or a planner override fixes the bias. Track bias as a KPI; a persistent bias is a modelling problem, not bad luck.",
        "MAPE measures size; bias measures direction; a trend makes lagging methods biased low.",
        "Error is size, bias is direction.",
        D([{ name: "Errors", share: 100, fields: [F("Naive", "MAPE 11.5% · bias −3.4", "Wrong in size, nearly unbiased"), F("3-week MA", "MAPE 9.0% · bias −6.7", "Lowest error, leans low"), F("Exp. smoothing", "MAPE 10.1% · bias −7.8", "Leans low most")] }], "method              MAPE  bias\nnaive               11.5%  -3.4\n3-week moving avg    9.0%  -6.7\nexp. smoothing a.4  10.1%  -7.8")),
      S(4, "ss", "ss", "write", 60000, "Safety stock · error std dev 8.3/week · lead time 2 weeks · z 1.65 (95%) → 1.65 × 8.3 × √2 = 19 units",
        "The spread of the forecast errors (8.3 units a week) is the uncertainty to protect against. Over a two-week wait at 95% service, the buffer is 19 units.",
        "Safety stock is not 'extra for luck': it is sized from the observed error, the lead time and the service level you chose.",
        "z = 1.65 means you accept stock-outs in about 5% of cycles. Going to 99% (z 2.33) raises safety stock by 41%. Safety stock grows with the square root of lead time, so halving the lead time cuts it by 29%. The formula assumes errors are independent and roughly normal; for lumpy items use a different method.",
        "Safety stock = z × error std dev × √lead time, sized from observed error and a chosen service level.",
        "z × σ × √L.",
        D([{ name: "Formula", share: 100, fields: [F("σ (error)", "8.3 units/week", "From the replay"), F("Lead time", "2 weeks", "Supplier SLA"), F("z", "1.65", "95% service"), F("Safety stock", "19 units", "1.65 × 8.3 × 1.414")] }], "SS = z × σ × sqrt(L) = 1.65 × 8.3 × sqrt(2) = 19.4")),
      S(5, "ss", "eoq", "resp", 30000, "Reorder point · forecast 93 × lead time 2 weeks + safety stock 19 = 205 units (inventory position, on hand + on order)",
        "The reorder point adds the demand expected during the wait (93 × 2 = 186) and the safety stock (19). When on hand plus on order drops to 205, a new order is placed.",
        "The reorder point is a trigger on inventory position, not on shelf quantity. Counting what is already on the way prevents duplicate orders.",
        "ROP = d × L + SS. A common mistake is to compare against on-hand only, which re-triggers an order every day while the first is still in transit. Review period matters too: if you check weekly, the lead time in the formula becomes lead time plus review period.",
        "ROP = demand during lead time + safety stock, compared against inventory position.",
        "Trigger on position, not on shelf.",
        D([{ name: "ROP", share: 100, fields: [F("Demand in lead time", "93 × 2 = 186", "Forecast × weeks"), F("Safety stock", "19", "From step 4"), F("Reorder point", "205 units", "Position, not shelf")] }], "ROP = 93 × 2 + 19 = 205")),
      S(6, "eoq", "po", "req", 60000, "EOQ · demand 4,400/year · order cost ₹1,800 · holding ₹380/unit/year → 204 units, 21.6 orders a year · cost ₹77,584 (vs ₹98,200 at 100 units, ₹197,920 at 1,000)",
        "The order size that minimises yearly cost is about 204 units. Ordering 100 at a time costs ₹98,200 a year; ordering 1,000 at a time costs ₹197,920.",
        "Order size is a trade-off: small orders raise order cost, large orders raise holding cost. The best size sits where the two meet.",
        "EOQ = √(2DS/H) with D 4,400, S ₹1,800 and H = 20% of the ₹1,900 unit cost = ₹380. The cost curve is flat near the minimum, so rounding to a pallet or supplier pack size costs little. EOQ ignores discounts, capacity and perishability, and any of these can dominate.",
        "EOQ balances order cost against holding cost; the curve is flat, so rounding to pack sizes is cheap.",
        "Order cost meets holding cost at EOQ.",
        D([{ name: "EOQ", share: 100, fields: [F("D · S · H", "4,400 · ₹1,800 · ₹380", "Annual demand, cost per order, holding per unit-year"), F("Q*", "204 units", "21.6 orders a year"), F("Cost at 100 / 204 / 1,000", "₹98,200 / ₹77,584 / ₹197,920", "Flat near the minimum")] }], "Q* = sqrt(2 × 4400 × 1800 / 380) = 204")),
      S(7, "po", "supplier", "req", 3600000, "PO P-88120 · 204 units STK-4K-01 · requested delivery +14 days · inventory position 205 → 409 after the order",
        "The ERP raises a purchase order for 204 units and sends it to the supplier. The inventory position jumps to 409 (stock plus what is on the way), so no second order is triggered.",
        "A purchase order turns a calculation into a commitment. Lead time starts now, so every day of supplier delay is a day of exposure.",
        "The supplier confirms a delivery date; the planner tracks confirmed versus requested date. Lead-time variability is as important as the average: a supplier who delivers in 1 to 3 weeks needs more safety stock than one who always delivers in 2. Measure it from receipts.",
        "The PO creates on-order stock and starts the lead-time clock; I track confirmed versus actual delivery.",
        "PO starts the lead-time clock."),
      S(8, "supplier", "stock", "write", 1209600000, "Week 15 · 204 units received · position back to 205+ · 52-week simulation: no safety stock 95.8% fill (188 short) · SS 40 → 98.7% · SS 83 → 100%",
        "Two weeks later the units arrive. A 52-week simulation with noisier demand (σ 30) shows what safety stock buys: 95.8% of units on time with none, 98.7% with 40, 100% with 83.",
        "Safety stock is insurance: you buy a few units to avoid many lost sales. The simulation lets you price it.",
        "The simulation uses a reorder point of 2 × base demand + safety stock and an order of 300. With σ = 30 per week, the formula gives about 70 units (1.65 × 30 × √2); 83 clears all 52 weeks in this run. Real service levels vary run to run, so check with several seeds.",
        "Safety stock turns a fill rate from about 96% to 100% here, at the cost of holding extra units.",
        "Simulate to price the insurance.",
        D([{ name: "52 weeks", share: 100, fields: [F("No safety stock", "95.8% · 188 short", "Reorder point only covers average demand"), F("Safety stock 40", "98.7% · 57 short", "Covers part of the spread"), F("Safety stock 83", "100% · 0 short", "Covers the spread in this run")] }], "policy              fill rate  units short\nno safety stock      95.8%      188\nsafety stock 40      98.7%       57\nsafety stock 83     100.0%        0")),
      S(9, "stock", "abc", "resp", 86400000, "ABC-XYZ · STK-4K-01 62% of revenue, cv 11% → AX · STK-LITE BX · REM-BT CX · low-value erratic items CZ",
        "The whole catalogue is ranked by revenue (A, B, C) and by variability (X, Y, Z). The stick is AX: 62% of revenue and steady demand.",
        "One policy does not fit all SKUs. Spend planner attention and cash where the value and the risk are.",
        "AX: tight automatic control, high service level (98%+), frequent review. CZ: low value and erratic, hold little or none, make to order, accept stock-outs. AZ is the hard cell: valuable and unpredictable, which needs planner judgement and closer supplier terms. Revisit the classes quarterly.",
        "ABC by revenue, XYZ by variability, and each cell gets a different policy.",
        "A and X: automate. C and Z: minimise.",
        D([{ name: "Classes", share: 100, fields: [F("STK-4K-01", "AX · 62% of revenue", "Automated, 98% service"), F("STK-LITE", "BX · 27%", "Standard policy"), F("REM-BT", "CX · 6%", "Low attention"), F("Others", "CY, CZ", "Minimum stock or order on demand")] }], "name       revenue    cum%   class\nSTK-4K-01  14,695,800 62.0%  AX\nSTK-LITE    6,497,400 89.4%  BX\nREM-BT      1,348,500 95.1%  CX")),
      S(10, "abc", "fcst", "hit", 604800000, "Control · weekly bias report · STK-4K-01 bias −7.8 → switch to a trend-aware model + planner flag for the 12 Dec sale",
        "The weekly review spots a persistent negative bias on the stick, switches it to a trend-aware method, and adds a planner flag for the coming sale.",
        "A forecast that nobody monitors drifts. The control loop is the part that keeps inventory sensible month after month.",
        "Control: weekly bias and MAPE by class, stock cover (days of supply) and stock-outs, with exceptions listed for a planner. Promotions and launches enter as overrides with an owner and a post-event review so the model can learn. Without this loop, the safety-stock formula is just arithmetic.",
        "I close the loop with bias monitoring, stock cover and tracked promo overrides.",
        "Monitor bias; track overrides.")
    ],
    failures: [
      { id: "none", label: "Healthy (forecast, safety stock, ROP, EOQ)", note: "" },
      { id: "promo", label: "A promotion missing from the forecast", killNodes: ["fcst"],
        note: "A sale lifts demand to 233 units in week 14 (2.5 × baseline), but nobody adds a promo flag, so the forecast stays near 93. The planner's reorder point is based on a normal week.",
        fix: "Fix: a promo calendar feeding the forecast (uplift factors by event type), planner overrides with owners, a pre-event stock build, and a post-event review. Safety stock cannot cover a 2.5× spike: it is sized for noise, not for events.",
        patch: {
          "2": { type: "fail", ms: 60000, info: "Forecast week 14 = 93 · promo uplift ×2.5 not in the model · expected 233", caption: "The model forecasts 93 for week 14. The marketing team has planned a sale that will push demand to about 233.", why: "A model that has not been told about an event cannot predict it." },
          "5": { type: "fail", ms: 30000, info: "ROP 205 triggers an order only when position falls to 205 · order arrives 2 weeks later", caption: "The reorder point is set for a 93-unit week. During the sale the shelf empties in one week, long before the new order arrives.", why: "The lead time makes the gap unavoidable once the sale starts." },
          "8": { type: "fail", ms: 1209600000, info: "Sale week demand 233 vs on hand 205 → 28 short · next week order arrives too late for the sale peak", caption: "In the sale week 233 units are demanded and only 205 are there: 28 units short, and the sale's peak days have nothing left.", why: "The shortage is at the exact moment marketing is spending money to create demand." },
          "10": { type: "fail", ms: 604800000, info: "Post-sale review: demand 233 vs forecast 93 · bias +140 this week · promo flag added for next time", caption: "The review finds the miss and adds a promo calendar so the next sale has an uplift in the forecast.", why: "A miss that is reviewed becomes data; one that is not repeats." }
        } },
      { id: "lead", label: "Supplier lead time slips from 2 to 4 weeks", killNodes: ["supplier"],
        note: "The supplier switches to sea freight and delivery now takes four weeks. The system still uses two, so the reorder point is too low and every order arrives late.",
        fix: "Fix: measure lead time from actual receipts (PO date to GRN), update it in the system on a schedule, and raise both safety stock (√L) and reorder point (d × L). At L = 4: safety stock 27, reorder point 93 × 4 + 27 = 399.",
        patch: {
          "5": { type: "fail", ms: 30000, info: "ROP uses L = 2 · 205 · correct for L = 4 would be 93 × 4 + 27 = 399", caption: "The system computes the reorder point with the old lead time. The right number is 399, almost twice the current trigger.", why: "A wrong lead time silently breaks both the safety stock and the reorder point." },
          "7": { type: "fail", ms: 3600000, info: "PO P-88120 · supplier confirms delivery in 28 days, not 14", caption: "The supplier's confirmation says four weeks. Nobody updates the master data.", why: "The warning arrives on the confirmation, but only a process catches it." },
          "8": { type: "fail", ms: 1209600000, info: "Stock covers 205 / 93 = 2.2 weeks · order arrives at week 4 · about 167 units short in weeks 3 and 4", caption: "The shelf holds 2.2 weeks of stock but the order takes 4. For almost two weeks nothing is on the shelf.", why: "A late supplier looks like a demand problem until you check receipts." }
        } },
      { id: "censor", label: "History censored by stock-outs", killNodes: ["sales"],
        note: "Three weeks of last quarter had stock-outs on 2 to 3 days each. Those days sold zero, so the history understates demand by about 20%, and every forecast and safety stock built from it is too low.",
        fix: "Fix: flag stock-out days in the history, compute demand only from in-stock days (or impute), and track lost sales. Do not treat sales as demand when availability was below 100%.",
        patch: {
          "1": { type: "fail", ms: 600000, info: "History includes 8 stock-out days · weekly sales understate demand by about 20% (79 vs about 98)", caption: "On stock-out days the system recorded zero sales, which the model reads as zero demand. Average weekly sales look 20% lower than true demand.", why: "Sales are what you sold; demand is what customers wanted. They differ when you were out of stock." },
          "3": { type: "fail", ms: 120000, info: "Bias −7.8 hides a second error: the level is 20% low · safety stock 19 sized on a distorted error", caption: "The error looks like a trend problem but part of it is censored history. The safety stock is also sized from a distorted spread.", why: "A level that is wrong in history makes every later number wrong in the same direction." },
          "8": { type: "fail", ms: 1209600000, info: "Stock-outs recur · fill rate 95.8% · lost sales not recorded anywhere", caption: "Stock-outs keep happening and keep teaching the model that demand is low. A vicious circle.", why: "Without lost-sales data, the loop only gets worse." }
        } }
    ],
    practice: [
      { level: "Easy", task: "Last 4 weeks of sales: 80, 90, 100, 110. Compute the next-week forecast by (a) naive, (b) 3-week moving average. Which is closer if the trend continues?", hint1: "Naive uses the last value; MA3 averages the last three.", hint2: "A trend makes MA lag.", solution: "(a) 110. (b) (90 + 100 + 110) / 3 = 100. If the trend continues (about 120), naive is closer; the moving average lags.", why: "Lagging methods under-forecast a trend." },
      { level: "Easy", task: "Forecast error std dev is 10 units a week, lead time 4 weeks, z = 1.65. Compute safety stock.", hint1: "SS = z × σ × √L.", hint2: "√4 = 2.", solution: "1.65 × 10 × 2 = 33 units.", why: "Safety stock grows with the square root of lead time." },
      { level: "Medium", task: "Demand 50 a week, lead time 2 weeks, safety stock 20. On hand 60, on order 40. Should you order now?", hint1: "ROP = d × L + SS.", hint2: "Compare to position (on hand + on order).", solution: "ROP = 50 × 2 + 20 = 120. Position = 60 + 40 = 100 ≤ 120, so order now. Comparing against on-hand only (60) would also trigger, but would re-trigger every day until the PO arrives.", why: "Use inventory position, not shelf quantity." },
      { level: "Medium", task: "D = 12,000 a year, S = ₹500 per order, H = ₹24 per unit per year. EOQ and orders per year?", hint1: "Q = √(2DS/H).", hint2: "Orders = D / Q.", solution: "√(2 × 12,000 × 500 / 24) = √500,000 = 707 units; 12,000 / 707 = 17 orders a year.", why: "EOQ rises with the square root of demand." },
      { level: "Hard", task: "Your forecast bias is −8 units a week for 6 weeks on a SKU with σ = 8. Safety stock was sized for σ = 8. What is really happening, and what do you change?", hint1: "Bias is not noise.", hint2: "Safety stock cannot fix a consistent miss.", solution: "The forecast is systematically low, so stock runs out earlier than the buffer assumes: a bias of −8 over a 2-week lead time is −16 units, almost equal to the whole safety stock. Fix the forecast (trend-aware model or level correction) rather than raising safety stock indefinitely.", why: "Fix bias in the model; use safety stock for noise." },
      { level: "Hard", task: "Interview: 'Service level target moves from 95% to 99%. By how much does safety stock change, and who should decide?'", hint1: "z goes from 1.65 to 2.33.", hint2: "Think about cost of a stock-out versus cost of holding.", solution: "Safety stock rises by 2.33 / 1.65 − 1 ≈ 41%. The decision is commercial: compare the margin lost per stock-out and the cost of holding the extra units, and set different levels by ABC class rather than one for all.", why: "Service level is a cost trade-off, not a technical default." }
    ],
    mistakes: [
      { m: "Using sales as demand when there were stock-outs or promos", fix: "Flag stock-out days and events; model demand, not sales." },
      { m: "Judging a forecast by MAPE alone", fix: "Track bias as well; a low MAPE with persistent bias still empties the shelf." },
      { m: "Setting reorder point on on-hand stock", fix: "Compare against inventory position (on hand + on order − backorders)." },
      { m: "Using one service level for every SKU", fix: "Use ABC-XYZ: high for AX, low for CZ." },
      { m: "Believing safety stock covers promotions", fix: "Promotions need forecast uplift and stock build; safety stock is sized for noise." },
      { m: "Forgetting lead-time variability", fix: "Measure lead time from receipts; include its variation in safety stock." },
      { m: "Applying EOQ without pack sizes or discounts", fix: "Round to pallet/pack size and check discounts and capacity." },
      { m: "Never reviewing the forecast", fix: "Weekly bias and MAPE by class with exceptions for planners." }
    ],
    daily: [
      { p: "A fast SKU keeps running out although safety stock looks fine.", fix: "Check bias and lead time. A persistent bias or a slipped lead time breaks safety stock." },
      { p: "Overstock builds after a sale.", fix: "Check the promo uplift was removed from the baseline afterwards; compare forecast and demand." },
      { p: "A planner overrides the forecast every week.", fix: "Track override accuracy; if overrides are better, learn from them; if not, retire them." }
    ],
    spoken60: "I answer three questions: how much will we sell, when do we reorder, how much do we order. I forecast with a simple method, measure MAPE and bias, and watch for a trend that makes lagging methods lean low. Safety stock is z times the error standard deviation times the square root of lead time. Reorder point is demand during lead time plus safety stock, compared against inventory position. Order size comes from EOQ. I classify SKUs ABC-XYZ and give each class its own policy, and I watch for promotions and stock-outs that make sales a bad stand-in for demand.",
    interview: [
      { q: "How do you set safety stock and a reorder point?", a: "Reorder point = forecast demand per period × lead time + safety stock; safety stock = z × forecast error std dev × √lead time, where z follows the service level (1.65 for 95%). Compare against inventory position.", followUp: "What if the lead time is variable?", trap: "Trap: using the standard deviation of demand instead of forecast error." },
      { q: "MAPE versus bias: which would you watch?", a: "Both: MAPE shows the size of misses, bias their direction. A persistent bias is a model problem and drives stock-outs or overstock.", followUp: "Which is worse for stock-outs?", trap: "Trap: quoting only MAPE." },
      { q: "A SKU's service level was 98% and fell to 90% after a promotion. Why?", a: "Promotion demand was not in the forecast, so the reorder point and safety stock were sized for baseline. Safety stock covers noise, not events.", followUp: "What would you build?", trap: "Trap: 'raise safety stock'." },
      { q: "What is ABC-XYZ?", a: "A, B, C rank SKUs by revenue contribution; X, Y, Z by demand variability. It drives policy: AX is automated with a high service level, CZ is minimal stock or make to order.", followUp: "What is the hardest cell?", trap: "Trap: treating ABC as a ranking of importance only." }
    ],
    glossary: [
      { term: "Forecast", plain: "A guess at next period's demand.", formal: "A statistical estimate of future demand from history and known events.", example: "93 units for week 13." },
      { term: "MAPE", plain: "How far off the forecast is on average, as a percentage.", formal: "Mean absolute percentage error.", example: "9% for the 3-week moving average." },
      { term: "Bias", plain: "Whether the forecast is usually too low or too high.", formal: "Mean of forecast minus actual.", example: "−7.8 units a week: usually low." },
      { term: "Lead time", plain: "Time from order to arrival.", formal: "The supplier's delay from PO to goods receipt.", example: "2 weeks." },
      { term: "Safety stock", plain: "Extra stock for forecast error while waiting.", formal: "z × σ_error × √lead time.", example: "19 units." },
      { term: "Reorder point", plain: "The stock level at which you order.", formal: "Demand during lead time plus safety stock, compared with inventory position.", example: "205 units." },
      { term: "Inventory position", plain: "On hand plus on order minus what is owed.", formal: "On hand + on order − backorders.", example: "205 then 409 after the PO." },
      { term: "EOQ", plain: "The order size with the lowest total cost.", formal: "√(2DS/H).", example: "204 units." },
      { term: "Service level", plain: "How often you have the stock when asked.", formal: "Probability of no stock-out in a cycle (cycle service level) or fill rate.", example: "95%, z = 1.65." },
      { term: "Fill rate", plain: "Share of demanded units delivered from stock.", formal: "Units served ÷ units demanded.", example: "95.8% with no safety stock in the simulation." },
      { term: "Censored demand", plain: "Demand you could not see because stock ran out.", formal: "Observed sales truncated by availability.", example: "Zero-sale stock-out days." },
      { term: "ABC-XYZ", plain: "Ranking SKUs by value and by predictability.", formal: "ABC: revenue contribution classes; XYZ: coefficient of variation classes.", example: "STK-4K-01 is AX." }
    ],
    flashcards: [
      { q: "Safety stock formula?", a: "z × σ_error × √lead time." }, { q: "Reorder point?", a: "Forecast × lead time + safety stock, compared with inventory position." },
      { q: "EOQ?", a: "√(2DS/H)." }, { q: "Bias negative means?", a: "Forecast usually below actual: stock-outs." }, { q: "Why does MA lag a trend?", a: "It averages old values, which are lower than the current level." },
      { q: "z for 95% / 99%?", a: "1.65 / 2.33." }, { q: "Demand vs sales?", a: "Sales are censored by stock-outs; model demand." },
      { q: "AX policy?", a: "Automated, high service level, tight review." }, { q: "CZ policy?", a: "Minimal stock or make to order." }, { q: "What does safety stock not cover?", a: "Promotions and planned events: they need forecast uplift." }
    ],
    summary: [
      "Forecast with a simple method, then measure MAPE and bias.",
      "A trend makes lagging methods lean low; bias is a model problem.",
      "Safety stock = z × σ_error × √lead time; ROP = demand in lead time + safety stock.",
      "Compare ROP against inventory position, not shelf stock.",
      "EOQ balances ordering and holding cost; the curve is flat near the minimum.",
      "Promotions and stock-outs distort sales: model demand.",
      "ABC-XYZ gives each SKU class its own policy.",
      "Close the loop: weekly bias, MAPE and stock cover."
    ],
    cheatsheet: [
      "FORECAST  naive · MA(k) · SES α · judge by MAPE and bias",
      "SS        z × σ_error × √L        z: 90% 1.28 · 95% 1.65 · 99% 2.33",
      "ROP       d × L + SS vs inventory position (on hand + on order)",
      "EOQ       √(2DS/H) · round to pack size",
      "ABC-XYZ   A top ~80% revenue · X steady · Z erratic",
      "LAB       MAPE 9–11.5% · bias −3 to −8 · SS 19 · ROP 205 · EOQ 204 · fill 95.8% → 100%",
      "FAIL      promo not in forecast · lead time slip · history censored by stock-outs"
    ],
    checklist: [
      { kind: "Explain", text: "MAPE versus bias, and why a trend biases a moving average" },
      { kind: "Explain", text: "safety stock, reorder point and EOQ, each with its formula" },
      { kind: "Do", text: "compute SS, ROP and EOQ from a small data set" },
      { kind: "Do", text: "classify SKUs by ABC-XYZ and name a policy per cell" },
      { kind: "Run", text: "Lab 3 and compare fill rates with and without safety stock" }
    ],
    teachBack: "In chat, explain in your own words: in the promo failure, safety stock was correctly sized and the shelf still emptied. What does safety stock protect against, what does it not protect against, and what two changes would you make before the next sale?",
    whatChanged: "What changed: you turned twelve weeks of sales into a forecast, measured its error and bias, sized safety stock, reorder point and order quantity, and classified the catalogue by value and variability.",
    progressNote: "PROGRESS NOTE · Logistics course\nDone: Module 1, Module 2 (warehouse), Module 3 (inventory and forecasting)\nNext: Module 4 transportation and routing\nHabits to keep: error and bias, inventory position, demand not sales\nOpen: Lab 3 output and teach-back",
    next: { id: "m4", label: "Module 4", title: "Transportation and route optimisation", text: "We move from stock to the movement of it: choosing between courier, part-load and full truck, then ordering ten stops into a route with nearest neighbour, 2-opt and a brute-force check.", how: "Take the 5-question quiz, send me your score, your teach-back and your Lab 3 output, then say \"next module\"." },
    recall: [
      { q: "From Module 2: what triggers replenishment of a pick face?", options: ["The face reaching zero", "The face falling below its minimum", "A weekly schedule only"], answer: 1, explain: "Min-max triggers prevent empty faces and idle pickers." },
      { q: "From Module 2: why do bigger waves have diminishing returns?", options: ["Pickers get tired", "A tour cannot be shorter than visiting each needed bin once", "Carts are small"], answer: 1, explain: "Walking per line falls quickly, then flattens as the tour already touches most bins." },
      { q: "From Module 1: what does ATP mean?", options: ["Available to promise", "Average transport price", "Automatic tracking protocol"], answer: 0, explain: "The stock that can still be promised to new orders." }
    ],
    compare: {
      bars: [
        { title: "Forecast error by method (last 9 weeks)", sub: "From the lab.", unit: "%", linear: { max: 12, ticks: ["0", "3", "6", "9", "12"] }, series: [["MAPE %", "var(--c-req)"]],
          groups: [{ label: "Naive", values: [11.5], notes: ["bias −3.4"] }, { label: "3-week MA", values: [9.0], notes: ["bias −6.7"] }, { label: "Exp. smoothing α 0.4", values: [10.1], notes: ["bias −7.8"] }], note: "The lowest MAPE is not the least biased. Check both." },
        { title: "Fill rate over 52 weeks by safety stock", sub: "Demand σ 30/week, lead time 2 weeks.", unit: "%", linear: { max: 100, ticks: ["90", "92.5", "95", "97.5", "100"] }, series: [["Fill rate %", "var(--c-hit)"]],
          groups: [{ label: "No safety stock", values: [95.8], notes: ["188 units short"] }, { label: "Safety stock 40", values: [98.7], notes: ["57 short"] }, { label: "Safety stock 83", values: [100], notes: ["0 short"] }], note: "The last few points of service are the expensive ones." }
      ],
      grid: { title: "Which tool fits which inventory problem", sub: "Catches = fixes it · Helps = reduces · None.", lab: { Y: "Catches", S: "Helps", P: "None" },
        layers: ["Random weekly noise", "Persistent forecast bias", "Promotion spike", "Longer lead time", "Stock-out censoring"], cols: ["Safety stock", "Better forecast model", "Promo calendar", "Update lead time", "Clean history"],
        cells: [["Y", "S", "P", "P", "P"], ["S", "Y", "P", "P", "S"], ["P", "S", "Y", "P", "P"], ["S", "P", "P", "Y", "P"], ["P", "S", "P", "P", "Y"]], note: "Safety stock only covers noise. Events, bias and data quality need their own fix." },
      tables: [{ title: "ABC-XYZ policy", head: ["", "X (steady)", "Y (some variability)", "Z (erratic)"],
        rows: [["A (top ~80% revenue)", "Automated, 98%+, weekly review", "Higher safety stock, planner review", "Planner judgement, close supplier terms"], ["B", "Standard automated policy", "Standard", "Review exceptions only"], ["C", "Low attention, big pack", "Low stock", "Minimum stock or make to order"]] }]
    },
    lab: {
      title: "Lab 3 · Forecast, safety stock, reorder point and EOQ", time: "about 25 minutes · free · Python 3.8 or later",
      intro: "forecast_lab.py uses the twelve weeks from this module. It computes three forecasts, their error and bias, safety stock, reorder point, EOQ, a 52-week simulation and an ABC-XYZ table.",
      steps: [
        { t: "1 · Get the script", body: "Download forecast_lab.py (logistics-explorer/lab3/forecast_lab.py).", code: "logistics-explorer/lab3/forecast_lab.py", out: "One file, standard library only.", fix: "No Python? Use a spreadsheet for steps 2 to 4." },
        { t: "2 · Predict, then run", body: "Predict which method has the lowest MAPE and which has the largest bias.", code: "python forecast_lab.py", out: "naive               MAPE  11.5%   bias   -3.4\n3-week moving average MAPE   9.0%   bias   -6.7\nexp. smoothing a=0.4  MAPE  10.1%   bias   -7.8", fix: "'python' not found on Windows: try py." },
        { t: "3 · Safety stock and EOQ", body: "Change z to 2.33 and the lead time to 4 and re-run.", code: "L, z = 4, 2.33", out: "safety stock about 39 units · reorder point 93 × 4 + 39 = 411", fix: "Keep a note of both before and after." },
        { t: "4 · Simulation", body: "Compare the three fill rates. Change the demand σ to 15 and re-run.", code: "python forecast_lab.py", out: "no safety stock 95.8% · safety stock 40 98.7% · safety stock 83 100.0%", fix: "Results shift with the seed; try a second seed." },
        { t: "5 · ABC-XYZ", body: "Read the last table. Add a SKU of your own and classify it.", code: "python forecast_lab.py", out: "STK-4K-01  revenue Rs 14,695,800 · cumulative 62.0% · AX", fix: "Thresholds (80/95%, 20/50%) are conventions, not laws." }
      ],
      done: "Send me in chat: MAPE and bias for the three methods, your safety stock and reorder point with z = 2.33 and L = 4, and the three fill rates."
    },
    quiz: { pass: 4, items: [
      { q: "Which statement about a forecast with bias −8 is correct?", options: ["It is usually too high", "It is usually too low, so stock-outs are likely", "It has no effect on stock"], answer: 1, explain: "Bias = forecast − actual; negative means forecast is below actual." },
      { q: "Safety stock for σ 8.3, lead time 2 weeks, z 1.65 is about:", options: ["8", "19", "33"], answer: 1, explain: "1.65 × 8.3 × √2 = 19.4." },
      { q: "Reorder point is compared against:", options: ["Shelf stock only", "Inventory position (on hand + on order − backorders)", "Last week's sales"], answer: 1, explain: "Using on-hand alone re-orders while the first order is still in transit." },
      { q: "Why does safety stock not protect against a 2.5× promotion?", options: ["It is sized for forecast noise, not planned events", "It is too small to count", "Promotions are random"], answer: 0, explain: "Events need forecast uplift and a stock build; safety stock covers noise." },
      { q: "An AX SKU should get which policy?", options: ["Minimal stock", "Automated control, high service level", "No forecast"], answer: 1, explain: "High value and steady demand reward tight, automated control." }
    ] }
  };
  C.current = "m3";
  C.tracker.rows = [
    ["Course", "Logistics technologies · 10 modules · started 21 Nov 2026"],
    ["Angle", "How physical goods move and the software and data behind every move, for an analytics person who may be asked logistics cases in GCC, Big 4 and AI-company rounds"],
    ["Now", "Module 3 · Inventory and demand forecasting"],
    ["Modules done", "2 of 10 (Module 3 built, waiting for your quiz, teach-back and Lab 3)"],
    ["Hands-on", "0 of 3 · Lab 3: forecast, safety stock, reorder point and EOQ"],
    ["Quizzes", "None taken · Quiz 3 (5 questions) is in the Teach panel"]
  ];
})();
