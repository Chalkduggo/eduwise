/* ===== Performance Marketing Module 1: glossary, wrap-up, compare, lab, quiz (part D) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Performance marketing", "Advertising paid for and judged by measurable results.", "Marketing where spend is optimised against tracked outcomes such as purchases, sign-ups or leads.", "The Final-Live-499 campaign."),
    g("Ad auction", "The instant contest that decides which ad you see.", "A per-impression auction ranking ads by bid, predicted outcome rates and quality.", "Step 2."),
    g("CPM", "Cost for 1,000 ad views.", "Cost per mille: spend ÷ impressions × 1,000.", "₹180."),
    g("CTR", "Share of viewers who click.", "Click-through rate: clicks ÷ impressions.", "0.88%."),
    g("CPC", "Cost per click.", "Spend ÷ clicks.", "≈ ₹20.4."),
    g("CVR", "Share of visitors who convert.", "Conversion rate: conversions ÷ clicks or sessions.", "5.3% landing to paid."),
    g("CPA / CAC", "Cost of one conversion / one new customer.", "Spend ÷ conversions; CAC counts only newly acquired customers.", "₹385."),
    g("ROAS", "Revenue per rupee of ad spend.", "Return on ad spend: attributed revenue ÷ ad spend.", "1.30 first-order."),
    g("LTV", "What a customer is worth over their life.", "Lifetime value; for decisions, contribution after variable costs, from cohort retention.", "≈ ₹873 (E.G.)."),
    g("Payback period", "How long until a customer has repaid their CAC.", "Time for cumulative contribution per acquired customer to exceed CAC.", "About two quarters here."),
    g("UTM parameters", "Tags on a link that say where a visitor came from.", "utm_source, utm_medium, utm_campaign, utm_content, utm_term query parameters.", "utm_campaign=final_live_499_wb."),
    g("Pixel", "A snippet on your site that tells the ad platform what visitors do.", "Browser-side tag sending events to an ad platform.", "PageView in step 5."),
    g("Conversions API", "Your server telling the platform about conversions directly.", "Server-to-server event API; deduplicated with pixel events by event_id.", "Step 7."),
    g("Attribution window", "How long after a click or view a conversion still counts for an ad.", "Lookback rule for crediting conversions, e.g. 7-day click, 1-day view.", "Step 8."),
    g("Learning phase", "The period when the algorithm is still figuring out who converts.", "Initial delivery phase until enough optimisation events accrue (Meta: around 50 per ad set per week).", "Exited in step 8."),
    g("Incrementality", "Results the ads caused, not just accompanied.", "Difference in outcomes between exposed and comparable unexposed groups.", "The geo holdout in step 12."),
    g("Diminishing returns", "Each extra rupee buys less.", "Concave response of conversions to spend; marginal CPA exceeds average CPA.", "Marginal CAC ≈ ₹550 at ₹2 lakh."),
    g("Creative fatigue", "People stop responding to an ad they have seen too often.", "Declining CTR and rising CPA as frequency increases.", "Ad C4 in step 13.")
  ];

  M.flashcards = [
    { q: "Funnel formula from spend to purchases?", a: "Impressions = spend ÷ CPM × 1,000; clicks = impressions × CTR; purchases = clicks × CVR." },
    { q: "CAC decomposed?", a: "CAC = CPM ÷ (1,000 × CTR × CVR). Find which term moved." },
    { q: "How does Meta rank ads?", a: "Total value ≈ bid × estimated action rate + ad quality." },
    { q: "Why send server-side events?", a: "Recover conversions the browser pixel misses; dedupe with a shared event_id; better matching." },
    { q: "Why do platforms over-claim?", a: "Own windows, view-through, cross-device matching, and each credits itself for shared customers." },
    { q: "Source of truth for CAC?", a: "Your own subscriptions or orders table, counting new customers once." },
    { q: "First-order ROAS vs LTV:CAC for subscriptions?", a: "Use LTV:CAC and payback from cohorts; first-order ROAS ignores renewals." },
    { q: "Marginal vs average CAC?", a: "Marginal is the cost of the next customer; with diminishing returns it is higher. Scale on marginal." },
    { q: "Attributed vs incremental?", a: "Attributed: credited by a rule. Incremental: caused by the ads, measured with holdouts." },
    { q: "Least incremental channels, usually?", a: "Brand search, retargeting, coupon affiliates." },
    { q: "What does a broken pixel do to the algorithm?", a: "Removes its teacher; delivery drifts, costs rise, and rules may pause working campaigns." }
  ];

  M.summary = [
    "The loop: setup → auction → impression → click → landing → purchase → conversion signal → better delivery.",
    "Auctions rank by bid × predicted conversion + quality, so signal and creative are cost levers.",
    "Funnel maths: spend, CPM, CTR, CVR give purchases and CAC; decompose CAC to diagnose.",
    "Send conversions from browser and server, deduped by event_id, with hashed identifiers under consent.",
    "Count customers once in your own data; platform numbers are self-graded.",
    "Judge subscriptions on CAC vs contribution LTV and payback, using real cohorts.",
    "Scale on marginal CAC: each extra rupee buys less.",
    "Attributed is not incremental; holdouts and lift tests tell you what ads cause."
  ];

  M.cheatsheet = [
    "FUNNEL     impressions = spend/CPM×1000 · clicks = impr×CTR · conv = clicks×CVR",
    "COST       CPC = spend/clicks · CAC = spend/new customers = CPM/(1000·CTR·CVR)",
    "VALUE      ROAS = revenue/spend · LTV = price × margin × expected paid periods (from cohorts)",
    "RATIOS     LTV:CAC (≈3 rule of thumb) · payback = time to recover CAC",
    "AUCTION    bid × est. action rate + quality (Meta) · ad rank (Google)",
    "TRACKING   UTMs · pixel + server API · event_id dedup · hashed ids · consent",
    "TRUTH      own table counts customers once · platforms = platform-attributed",
    "SCALE      marginal CAC ≈ avg CAC / elasticity (0.7 here) · stop where marginal = target",
    "CAUSAL     holdout / lift / geo test · MMM for long-run, cross-channel"
  ];

  M.checklist = [
    { kind: "Explain", text: "the full loop from campaign setup to conversion signal and back" },
    { kind: "Explain", text: "why platforms, GA4 and the warehouse disagree, and which number to use for what" },
    { kind: "Do", text: "compute CPM, CTR, CVR, CAC, ROAS, LTV:CAC and marginal CAC (Lab 1)" },
    { kind: "Do", text: "write a measurement plan with UTMs, events and a source of truth (Mini-project 1)" },
    { kind: "Debug", text: "a CAC spike by decomposing it and checking tracking first" },
    { kind: "Debug", text: "an over-claiming channel, and design the holdout that proves it" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Optimising for sign-ups' replay, the platform showed the best results of the week while the business lost money. How can both be true, and what rule would you set so it cannot happen again?";

  M.whatChanged = "What changed: you followed one subscriber from an auction you never see to a number on a dashboard, and saw that performance marketing is a loop where your conversion data steers the algorithm. You computed CAC, ROAS and LTV and saw why first-order ROAS misleads for subscriptions. Then you broke the loop three ways and saw that the biggest losses come from measurement: a silent tracking break, numbers counted twice, and an algorithm told to chase the wrong thing.";

  M.progressNote = "PROGRESS NOTE · Performance marketing course\nDone: Module 1 (the loop, auctions, funnel maths, CAPI and dedup, platform vs warehouse, CAC/ROAS/LTV/payback, diminishing returns, incrementality)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nMini-project 1: [measurement plan shared / not done]\nWeak spots: [fill in from quiz misses, or leave for me to fill]";

  M.next = { id: "m2", label: "Module 2", title: "Channels and how ad auctions work",
    text: "We put StreamBox's ₹2 lakh a day across search, social, YouTube, programmatic and app stores, and open each auction: second-price vs first-price, quality scores, ad rank, reserve prices, and why your CPM rises before a big match. You will run a small auction simulator and see how a better predicted conversion rate beats a bigger bid.",
    how: "Take the 5-question quiz, send me your score, your teach-back and your Lab 1 output, then say \"next module\"." };

  var inr = function (v) { return "₹" + Math.round(v).toLocaleString("en-IN"); };
  M.compare = {
    bars: [
      { title: "CAC by channel: platform-claimed vs warehouse truth",
        sub: "E.G. one week, four channels. Same spend; only the denominator changes. LTV per subscriber ≈ ₹873.",
        linear: { max: 1000, ticks: ["₹0", "₹200", "₹400", "₹600", "₹800", "₹1,000"], fmt: inr },
        series: [["CAC on platform-claimed purchases", "var(--c-resp)"], ["CAC on warehouse new subscribers", "var(--c-write)"]],
        groups: [
          { label: "Meta · Cricket final (₹2,00,000)", values: [313, 385], notes: ["640 claimed", "520 real"] },
          { label: "Google · Brand search (₹60,000)", values: [132, 146], notes: ["455 claimed", "410 real, but how many incremental?"] },
          { label: "Google · YouTube (₹90,000)", values: [429, 947], notes: ["210 claimed", "95 real: CAC above LTV"] },
          { label: "Affiliate · Coupons (₹40,000)", values: [250, 250], notes: ["160 claimed", "160 real, likely low incrementality"] }
        ],
        note: "Platform numbers make YouTube look affordable; warehouse numbers show it costs more than a subscriber is worth. Brand search and coupons look cheapest on both, which is exactly why they need an incrementality test." },
      { title: "Average vs marginal CAC as the daily budget grows",
        sub: "E.G. response curve purchases = 520 × (budget / ₹2 lakh)^0.7 from Lab 1.",
        linear: { max: 1000, ticks: ["₹0", "₹200", "₹400", "₹600", "₹800", "₹1,000"], fmt: inr },
        series: [["Average CAC", "var(--c-req)"], ["Marginal CAC (next subscriber)", "var(--c-fail)"]],
        groups: [
          { label: "₹50,000 a day", values: [254, 363] },
          { label: "₹1,00,000 a day", values: [312, 446] },
          { label: "₹2,00,000 a day", values: [385, 550] },
          { label: "₹4,00,000 a day", values: [474, 677] },
          { label: "₹8,00,000 a day", values: [583, 833] }
        ],
        note: "Average CAC hides the cost of the last subscriber. At ₹8 lakh a day the next subscriber costs almost a full lifetime's contribution." }
    ],
    grid: {
      title: "Which practice protects against which failure",
      sub: "Fixes = prevents it · Helps = reduces or detects it · None = no effect.",
      lab: { Y: "Fixes", S: "Helps", P: "None" },
      layers: ["Silent tracking break", "Double counting across platforms", "Optimising for a cheap proxy", "Over-scaling", "Crediting demand ads did not create"],
      cols: ["Warehouse source of truth", "Platform vs warehouse alert", "Server events + dedup", "Marginal CAC rule", "Holdout / lift tests", "Value-based optimisation"],
      cells: [
        ["S", "Y", "S", "P", "P", "P"],
        ["Y", "P", "P", "P", "S", "P"],
        ["S", "P", "P", "P", "S", "Y"],
        ["S", "P", "P", "Y", "S", "P"],
        ["P", "P", "P", "P", "Y", "P"]
      ],
      note: "The warehouse source of truth helps almost everywhere but proves causation nowhere; only holdouts answer the last row."
    },
    tables: [
      { title: "Main paid channels for a streaming subscription",
        head: ["Channel", "Buys", "Best for", "Watch out for"],
        rows: [
          ["Meta (Instagram, Facebook)", "Impressions in feeds, Reels, Stories", "Scale and discovery with strong creative", "Creative fatigue, view-through over-claiming"],
          ["Google Search", "Clicks on search intent", "Capturing people already looking", "Brand terms over-claim; competitors bidding on your name"],
          ["YouTube", "Video views", "Trailers, awareness that drives later search", "Low direct conversion; judge with lift studies"],
          ["Programmatic / CTV", "Impressions across sites and smart TVs", "Reach, retargeting", "Fraud and viewability; hard attribution"],
          ["App stores (Apple Search Ads, Google App campaigns)", "Installs", "App-first products", "Install ≠ subscriber; privacy limits on iOS"],
          ["Affiliates and coupons", "Pay per conversion", "Price-sensitive users", "Harvesting customers who would have converted"]
        ] },
      { title: "Who uses which number",
        head: ["Number", "Who uses it", "For what", "Trust level"],
        rows: [
          ["Platform-reported conversions", "Platform algorithm, channel manager", "In-platform optimisation", "Directional; self-graded"],
          ["GA4 / analytics conversions", "Marketing team", "Cross-channel journeys and landing pages", "Medium; cookie and consent gaps"],
          ["Warehouse new customers", "Analytics, finance", "CAC, LTV, reporting", "High for counts; attribution is a model"],
          ["Holdout / lift results", "Leadership, budget owners", "Budget allocation, channel strategy", "Highest for causation, slow and periodic"],
          ["MMM estimates", "Leadership, finance", "Annual and quarterly budget mix", "Model-dependent; calibrate with tests"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · CAC, LTV:CAC, over-claiming and diminishing returns from a campaign table",
    time: "about 25 minutes · free · Python 3 (or a spreadsheet with the same formulas)",
    intro: "You will turn a week of four campaigns into the numbers a growth review uses, find which channel the platforms flatter most, and see diminishing returns on the budget curve. If you prefer, do the same in Excel or Google Sheets: the formulas are in the code.",
    steps: [
      { t: "1 · Predict first", body: "Look at the table in step 2 before running it. Write down which channel you think has the best and the worst real CAC, and which platform over-claims most.",
        code: "My prediction: best CAC = ______ · worst CAC = ______ · biggest over-claimer = ______",
        out: "(your note, keep it for chat)",
        fix: "Hint: view-heavy channels claim more customers they did not get the last click for." },
      { t: "2 · Channel economics", body: "Save as campaigns.py and run.",
        code: "campaigns = [  # name, spend, clicks, purchases (warehouse), platform_claimed\n    (\"Meta · Cricket final\", 200000, 9800, 520, 640),\n    (\"Google · Search brand\", 60000, 7200, 410, 455),\n    (\"Google · YouTube\", 90000, 2100, 95, 210),\n    (\"Affiliate · Coupons\", 40000, 3000, 160, 160),\n]\nprice, margin, quarters = 499, 0.70, 2.5\nltv = price * margin * quarters\nprint(f\"LTV (contribution) = Rs {ltv:.0f}\")\nfor n, s, c, p, claimed in campaigns:\n    cac = s / p\n    print(f\"{n:24} CAC Rs {cac:5.0f} · CVR {100*p/c:4.1f}% · LTV:CAC {ltv/cac:4.2f} · platform over-claims {100*(claimed/p-1):3.0f}%\")\ntot_s = sum(x[1] for x in campaigns); tot_p = sum(x[3] for x in campaigns); tot_c = sum(x[4] for x in campaigns)\nprint(f\"TOTAL spend Rs {tot_s:,} · purchases {tot_p} (platforms claim {tot_c}) · blended CAC Rs {tot_s/tot_p:.0f}\")",
        out: "LTV (contribution) = Rs 873\nMeta · Cricket final     CAC Rs   385 · CVR  5.3% · LTV:CAC 2.27 · platform over-claims  23%\nGoogle · Search brand    CAC Rs   146 · CVR  5.7% · LTV:CAC 5.97 · platform over-claims  11%\nGoogle · YouTube         CAC Rs   947 · CVR  4.5% · LTV:CAC 0.92 · platform over-claims 121%\nAffiliate · Coupons      CAC Rs   250 · CVR  5.3% · LTV:CAC 3.49 · platform over-claims   0%\nTOTAL spend Rs 390,000 · purchases 1185 (platforms claim 1465) · blended CAC Rs 329",
        fix: "UnicodeEncodeError on Windows: replace the · characters with - or run in a UTF-8 terminal." },
      { t: "3 · Diminishing returns", body: "Save as curve.py and run. It uses the module's response curve.",
        code: "for budget in [50000, 100000, 200000, 400000, 800000]:\n    purchases = 520 * (budget / 200000) ** 0.7\n    print(f\"budget Rs {budget:>7,} -> purchases {purchases:5.0f} · CAC Rs {budget/purchases:4.0f}\")",
        out: "budget Rs  50,000 -> purchases   197 · CAC Rs  254\nbudget Rs 100,000 -> purchases   320 · CAC Rs  312\nbudget Rs 200,000 -> purchases   520 · CAC Rs  385\nbudget Rs 400,000 -> purchases   845 · CAC Rs  474\nbudget Rs 800,000 -> purchases  1372 · CAC Rs  583",
        fix: "Add a column for marginal CAC: (budget2 − budget1) ÷ (purchases2 − purchases1) between rows." },
      { t: "4 · Interpret", body: "Answer in two lines each: (a) Which channel would you cut, and why? (b) Brand search has the best CAC. Would you triple it? (c) Where on the curve would you set Meta's budget if marginal LTV:CAC must stay ≥ 2?",
        code: "(a) ______\n(b) ______\n(c) ______",
        out: "E.G. (a) YouTube direct-response: CAC ₹947 above LTV, but test with a lift study first since it may drive later search. (b) No: brand search is capped by demand and likely low incrementality; test with a holdout. (c) Around ₹1 lakh a day, where marginal CAC is near ₹437.",
        fix: "Stuck on (c)? Marginal CAC between ₹50k and ₹1 lakh is 50,000 ÷ (320 − 197) ≈ ₹407." }
    ],
    done: "Send me in chat: your prediction from step 1, the outputs of steps 2 and 3, and your three answers from step 4. I will review them as a head of growth analytics would, including what you would test before acting."
  };

  M.quiz = { pass: 4, items: [
    { q: "Spend ₹1,00,000, CPM ₹250, CTR 1%, CVR 5%. How many purchases?",
      options: ["200", "400", "2,000"], answer: 0,
      explain: "Impressions 4,00,000 → clicks 4,000 → purchases 200. CAC ₹500." },
    { q: "Meta's dashboard shows ROAS 3.1; the warehouse shows 2.2 for the same campaign and week. What do you report?",
      options: ["3.1, it is Meta's campaign", "The warehouse figure as the business number, with Meta's labelled as platform-attributed and the gap explained", "The average, 2.65"], answer: 1,
      explain: "One source of truth for business reporting; platform numbers are useful context, not truth." },
    { q: "A campaign's average CAC is ₹300 at its current budget, with purchases ∝ budget^0.7. What does the next subscriber roughly cost?",
      options: ["₹300", "≈ ₹430", "₹210"], answer: 1,
      explain: "Marginal ≈ average ÷ 0.7 ≈ ₹430. Scale decisions use the marginal number." },
    { q: "Why might switching the optimisation event from Purchase to Sign-up hurt?",
      options: ["It cannot hurt; more events help learning", "The algorithm will find people who sign up, many of whom never pay, so real CAC rises", "Sign-ups cost more"], answer: 1,
      explain: "The algorithm optimises exactly for the event you give it. Proxies must be validated against the real outcome." },
    { q: "Which test best answers 'how many subscribers did paid social cause?'",
      options: ["Compare last-click and first-click attribution", "A holdout: compare similar people or regions with and without ads", "Check the platform's attributed conversions"], answer: 1,
      explain: "Only a controlled comparison measures incrementality. Attribution models just redistribute credit." }
  ] };
})();
