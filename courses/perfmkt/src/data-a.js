/* ===== PERFORMANCE MARKETING COURSE: config, roadmap, Module 1 core (part A) ===== */
(function () {
  function fmt(v) {
    v = v || 0;
    if (v === 0) return "0";
    if (v < 1000) return Math.round(v) + " ms";
    if (v < 60000) return (Math.round(v / 100) / 10) + " s";
    if (v < 3600000) return Math.round(v / 60000) + " min";
    if (v < 86400000 * 2) return (Math.round(v / 360000) / 10) + " h";
    return (Math.round(v / 8640000) / 10) + " days";
  }
  window.COURSE = {
    title: "Performance Marketing",
    current: "m1",
    storeKey: "perfmktx-",
    types: { req: "Ad request / user action", resp: "Ad served / page shown", write: "Conversion or money event", hit: "Measured result", fail: "Lost signal or wrong number" },
    fmtDur: fmt,
    fmtAt: function (v) { return "t+" + fmt(v); },
    layers: [["all", "All"], ["team", "Marketer"], ["platform", "Ad platform"], ["user", "Viewer"], ["site", "StreamBox"], ["measure", "Measurement"]],
    groups: [["all", "All"], ["core", "Core"], ["channels", "Channels"], ["measure", "Measurement"], ["optimise", "Optimisation"], ["business", "Business"], ["final", "Cases + interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score, your teach-back and your Lab 1 output in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try auction, CPM, CTR, CVR, CAC, ROAS, LTV, payback, UTM, pixel, CAPI, attribution, incrementality or learning phase.",
    roadmap: [
      { id: "m1", n: "1", title: "How a paid ad becomes a measured customer", group: "core", gist: "One StreamBox subscription traced from campaign setup and the ad auction, through click, landing page and purchase, back to the platform as a conversion signal, into CAC, ROAS and LTV", status: "active" },
      { id: "m2", n: "2", title: "Channels and how ad auctions work", group: "channels", gist: "Search, social, video, programmatic, app stores and affiliates; second-price vs first-price, ad rank, quality, what you really pay" },
      { id: "m3", n: "3", title: "Tracking and attribution", group: "measure", gist: "UTMs, pixels, server-side Conversions APIs, MMPs for apps, consent and privacy limits, attribution models and why platforms disagree" },
      { id: "m4", n: "4", title: "Creative and landing-page testing", group: "optimise", gist: "Hooks and formats, creative fatigue, A/B test design and sample size, landing-page speed and conversion rate optimisation" },
      { id: "m5", n: "5", title: "Bidding, budgets and the algorithm", group: "optimise", gist: "Manual vs automated bidding, target CPA and ROAS, learning phase, budget pacing, diminishing returns and scaling" },
      { id: "m6", n: "6", title: "Incrementality and marketing mix modelling", group: "measure", gist: "Conversion lift and geo holdouts, why brand search and coupons over-claim, MMM with open tools like Robyn and Meridian" },
      { id: "m7", n: "7", title: "Unit economics: CAC, LTV and payback", group: "business", gist: "Contribution margin, cohort LTV for subscriptions, payback periods, LTV:CAC, blended vs paid CAC, setting target bids from economics" },
      { id: "m8", n: "8", title: "Lifecycle and retention marketing", group: "business", gist: "CRM, push, email and WhatsApp, onboarding, win-back and churn prevention for subscription and OTT products" },
      { id: "m9", n: "9", title: "The martech and data stack", group: "measure", gist: "GA4, BigQuery exports, CDPs, reverse ETL, audience syncs, consent management, building the marketing dashboard" },
      { id: "m10", n: "10", title: "Case studies and the interview", group: "final", gist: "Launch a campaign plan, diagnose a CAC spike, allocate a budget across channels; performance marketing cases for analytics and growth roles" }
    ],
    tracker: {
      rows: [
        ["Course", "Performance marketing · 10 modules · started 21 Nov 2026"],
        ["Angle", "Paid acquisition for a subscription streaming product, seen through the analyst's eyes: tools, tracking, economics and how to prove what worked"],
        ["Now", "Module 1 · How a paid ad becomes a measured customer"],
        ["Modules done", "0 of 10"],
        ["Hands-on", "0 of 1 · Lab 1: compute CAC, LTV:CAC and over-claiming from a campaign table"],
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
  duration: "about 35 minutes plus a 25-minute lab",
  title: "How a paid ad becomes a measured customer",
  subtitle: "One Instagram ad for the cricket final, from campaign setup to a ₹499 subscription and the numbers that decide next week's budget",
  scenario: "Thursday, two days before the cricket final. StreamBox's performance marketer launches a Meta campaign: 'Watch the final live, ₹499 for 3 months', ₹2 lakh a day, optimised for purchases. Follow one viewer in Kolkata from an ad auction that runs while they scroll, to a click, a landing page, a ₹499 payment, a server-side conversion event that teaches the algorithm, and into the warehouse where you, the analyst, turn a day of spend into CAC, ROAS and LTV, and argue about what the ads really caused.",
  fits: "Module 1 is the loop every later module zooms into. Channels and auctions (Module 2) zoom into steps 2 and 3. Tracking and attribution (3) zoom into steps 4, 7, 8 and 10. Creative and landing pages (4) are steps 3 to 6. Bidding (5) is steps 1, 8 and 9. Incrementality (6) is step 12. Unit economics (7) is step 11.",
  whyDefault: "Performance marketing is a feedback loop: spend buys impressions, impressions buy clicks, clicks buy customers, and the customers' conversion events teach the algorithm whom to show the ad to next. Every interview question about CAC, ROAS, attribution or 'why did performance drop?' is about one link in this loop.",
  goal: [
    "Describe the full loop: campaign setup, auction, impression, click, landing page, conversion, conversion signal back to the platform, optimisation",
    "Compute and interpret the funnel and money metrics: CPM, CTR, CVR, CPA or CAC, ROAS, LTV, LTV:CAC and payback",
    "Explain why ad platforms, analytics tools and the warehouse report different numbers for the same campaign",
    "Explain why attributed conversions are not the same as incremental conversions, and how a holdout test answers it"
  ],
  essential: [
    ["Essential", "The funnel: impressions × CTR = clicks; clicks × CVR = conversions; spend ÷ conversions = CPA (or CAC for new customers)"],
    ["Essential", "Ad platforms run an auction for every impression. Winning depends on your bid times the predicted chance the person converts, plus ad quality"],
    ["Essential", "Conversion events sent back to the platform (pixel and server-side API) are the algorithm's teacher. Broken tracking means a blind algorithm"],
    ["Essential", "ROAS = revenue ÷ ad spend. LTV:CAC compares lifetime contribution with acquisition cost. First-month ROAS undervalues subscriptions"],
    ["Essential", "Every platform claims credit by its own rules. Sum the claims and you get more customers than you have. Use one source of truth"],
    ["Good to know", "More budget buys more customers at a rising cost (diminishing returns). Scale until marginal CAC hits your target"],
    ["Good to know", "Attributed ≠ incremental. Brand search and coupon affiliates often claim customers who would have come anyway"],
    ["Optional now", "Auction maths in detail, attribution model maths and MMM (Modules 2, 3, 6)"]
  ],
  preCheck: [
    { q: "A campaign spent ₹2,00,000 and got 520 new subscribers. What is the CAC?",
      options: ["₹520", "About ₹385", "₹2,00,000"], answer: 1,
      explain: "CAC = spend ÷ new customers = 2,00,000 ÷ 520 ≈ ₹385. Whether that is good depends on what a subscriber is worth (LTV)." },
    { q: "Meta reports 640 purchases, Google reports 455, your database shows 930 new subscribers in total from both. What is most likely?",
      options: ["Your database is missing subscribers", "Each platform counts conversions by its own attribution rules, and some subscribers are claimed by both", "The platforms are lying on purpose"], answer: 1,
      explain: "Platforms count a conversion if their ad was clicked or seen within their window. A viewer who saw a Meta ad and then clicked a Google search ad is counted by both. Your database counts each subscriber once." },
    { q: "Doubling the daily budget of a campaign usually...",
      options: ["Doubles subscribers at the same CAC", "Adds subscribers, but each extra one costs more, because the platform reaches less likely buyers", "Halves the CAC"], answer: 1,
      explain: "The algorithm shows ads to the most likely buyers first. More budget reaches further down the list, so marginal CAC rises. This is diminishing returns." }
  ],
  analogy: {
    text: "Performance marketing is like fishing with a sonar boat that learns. You pay for every cast (impressions), some fish bite (clicks), a few are landed (conversions). Each time you land a fish you radio the boat's sonar with what kind of fish it was (the conversion event), and the sonar steers you toward water where similar fish swim. If the radio breaks, the sonar keeps steering, but at random. At the end of the day you weigh the catch against the fuel bill (CAC versus LTV). And the fishermen on the next boats all claim they caught your fish too.",
    breaksWhen: "Fish do not decide to swim into your net on their own; customers sometimes do. Some people who bought after seeing an ad would have bought anyway, so the catch you see is not all caused by your casting. That gap, attributed versus incremental, is the hardest question in the field and the one interviewers enjoy most."
  },
  overview: {
    simple: "Performance marketing is advertising you pay for and measure by results: sign-ups, purchases, subscriptions. In this module StreamBox runs an Instagram ad for the cricket final. Each time someone scrolls, the platform holds a tiny auction to decide which ad to show. Our viewer sees the StreamBox ad, taps it, lands on a page, and pays ₹499. StreamBox's server tells the platform about the purchase, which helps the platform find more people like this viewer. Then the analyst adds up the day: how much was spent, how many real subscribers came, what each cost, and whether they are worth more than they cost over their lifetime.",
    detailed: "A campaign defines an objective (purchase), a budget, an audience, creatives and a bid strategy. For each impression opportunity the platform runs an auction; on Meta, the winner is chosen by total value, roughly bid × estimated action rate + ad quality, and the price paid is generally below the bid. Delivery produces impressions (cost per mille, CPM), clicks (click-through rate, CTR) and landing-page sessions tagged with UTM parameters and a click id. The site and the payment system record the purchase; the browser pixel and a server-side Conversions API send a Purchase event with a shared event_id for deduplication and hashed customer identifiers for matching. The platform attributes it to the ad under its attribution setting (for example 7-day click, 1-day view) and uses it to train delivery: ad sets need a steady volume of conversions (Meta suggests around 50 per week) to exit the learning phase. The warehouse joins sessions and purchases to compute paid CAC, ROAS, contribution LTV and payback, independently of the platform's view, and incrementality tests estimate what the ads actually caused.",
    interview: "Interviewers want a loop and numbers. Say 'impressions × CTR × CVR gives conversions; spend over conversions gives CAC; I compare CAC with contribution LTV and payback, not first-month ROAS, because this is a subscription.' Explain the auction as bid × predicted conversion probability plus quality, so better creative and better conversion signal lower your cost. Name the measurement problem: platform-reported conversions over-claim, so I keep a single source of truth in the warehouse and use holdouts or geo tests for incrementality. Volunteer trade-offs: scale versus marginal CAC, optimising for cheap signals (installs, sign-ups) versus valuable ones (paid, retained), and creative freshness versus learning stability. For an analytics role, add data engineering: server-side events, deduplication by event_id, UTM governance, consent."
  },
  tradeoffs: [
    "Scale vs efficiency: each extra rupee buys customers at a higher marginal CAC. Stop scaling where marginal, not average, CAC meets the target",
    "Cheap events vs valuable events: optimising for clicks or sign-ups gives cheap volume; optimising for paid or retained subscribers gives fewer, better customers and needs enough conversions to learn",
    "Platform numbers vs your own: platform dashboards are fast and granular but self-interested; warehouse numbers are honest but slower and coarser",
    "Attributed vs incremental: last-click and platform attribution are easy; holdout tests are slower and cost some sales but tell you what ads cause",
    "Stability vs freshness: changing bids, budgets and creatives often resets learning; never changing them lets creative fatigue raise costs"
  ],
  facts: {
    problem: "Turning ad spend into profitable customers, predictably, and proving which spend worked, when every platform measures its own success.",
    useWhen: "Any product sold or subscribed online: OTT, e-commerce, fintech apps, edtech, B2B SaaS lead generation. Especially when the business needs growth that can be measured and scaled.",
    avoidWhen: "Do not judge subscriptions on first-purchase ROAS, do not sum platform-reported conversions, do not scale a campaign whose tracking you have not verified, and do not credit brand search with demand that TV, word of mouth or the cricket final created.",
    numbers: "E.G. for this campaign: CPM ₹180, CTR 0.9%, landing-to-purchase CVR 5.3%, CAC ₹385. Real numbers vary widely by country, category and season; treat any benchmark as a starting guess. Meta suggests about 50 optimisation events per ad set per week to exit learning. LTV:CAC of 3 or more is a common rule of thumb, not a law.",
    tools: "Meta Ads Manager and Conversions API, Google Ads and GA4, YouTube, programmatic DSPs, app MMPs (AppsFlyer, Adjust, Branch), BigQuery or Databricks for the warehouse, Looker Studio or Power BI dashboards, experiment and MMM tools (Robyn, Meridian).",
    failsHow: "Broken pixels after a site release, double counting across platforms, optimising for the wrong event, creative fatigue, budget pushed far past diminishing returns, and decisions made on attributed rather than incremental results."
  },
  layers: { team: ["marketer"], platform: ["algo", "auction"], user: ["viewer", "feed"], site: ["lp", "subs"], measure: ["capi", "wh", "dash"] },
  seqOrder: ["marketer", "algo", "auction", "feed", "viewer", "lp", "subs", "capi", "wh", "dash"],
  zones: [
    { id: "teamz", x: 12, y: 18, w: 140, h: 220, label: "STREAMBOX MARKETING", cls: "region" },
    { id: "platz", x: 160, y: 18, w: 210, h: 220, label: "AD PLATFORM", cls: "az" },
    { id: "userz", x: 378, y: 18, w: 260, h: 220, label: "VIEWER · KOLKATA", cls: "region" },
    { id: "sitez", x: 646, y: 18, w: 222, h: 470, label: "STREAMBOX SITE + PAYMENTS", cls: "az" },
    { id: "measz", x: 12, y: 246, w: 626, h: 242, label: "MEASUREMENT · YOU", cls: "az" }
  ],
  nodes: [
    { id: "marketer", kind: "group", label: "Performance marketer", short: "Marketer", sub: "₹2 lakh/day", x: 82, y: 125 },
    { id: "algo", kind: "chip", label: "Delivery algorithm", short: "Algorithm", sub: "learns who buys", x: 215, y: 90 },
    { id: "auction", kind: "scale", label: "Ad auction", short: "Auction", sub: "per impression", x: 315, y: 170 },
    { id: "feed", kind: "phone", label: "Instagram feed", short: "Feed", sub: "ad slot", x: 445, y: 125 },
    { id: "viewer", kind: "person", label: "Viewer", short: "Viewer", sub: "cricket fan, 29", x: 570, y: 125 },
    { id: "lp", kind: "laptop", label: "Landing page", short: "Landing", sub: "2.1 s load", x: 757, y: 125 },
    { id: "subs", kind: "cylinder", label: "Subscriptions DB", short: "Subs DB", sub: "₹499 paid", x: 757, y: 390 },
    { id: "capi", kind: "tray", label: "Conversions API", short: "CAPI", sub: "server events", x: 525, y: 390 },
    { id: "wh", kind: "lake", label: "Warehouse", short: "Warehouse", sub: "UTM + orders", x: 325, y: 390 },
    { id: "dash", kind: "chart", label: "Growth dashboard", short: "Dashboard", sub: "CAC, ROAS, LTV", x: 120, y: 390 }
  ],
  links: [
    { from: "marketer", to: "algo" }, { from: "algo", to: "auction" }, { from: "auction", to: "feed" }, { from: "feed", to: "viewer" },
    { from: "viewer", to: "lp" }, { from: "lp", to: "subs" }, { from: "subs", to: "capi" }, { from: "capi", to: "algo" },
    { from: "subs", to: "wh" }, { from: "lp", to: "wh" }, { from: "wh", to: "dash" }, { from: "dash", to: "marketer" }
  ],
  infoAt: [14, 508],
  load: { min: 10000, max: 2000000, start: 57, unit: "₹ daily budget" },
  loadModel: function (n, f) {
    var id = f.id, use = {}, ltv = 873;
    var p = 520 * Math.pow(n / 200000, 0.7), cac = n / p, mcac = cac / 0.7;
    use.auction = Math.min(1.2, n / 900000);          /* audience saturation, E.G. */
    use.feed = Math.min(1.2, 0.2 + n / 1000000);      /* frequency rising: same people see it more */
    use.algo = Math.max(0.15, Math.min(1, 50 / Math.max(1, p * 7) * 3));  /* learning stress at low volume */
    use.lp = n / 2500000; use.subs = n / 4000000;
    var head = "₹" + Math.round(n / 1000) + "K/DAY · E.G. " + Math.round(p) + " SUBSCRIBERS · AVG CAC ₹" + Math.round(cac) + " · MARGINAL CAC ₹" + Math.round(mcac);
    if (id === "pixel") { use.capi = null; use.algo = 1;
      return { use: use, ok: false, line1: head + " · NO CONVERSION SIGNAL", line2: "With no purchases reported, the algorithm optimises blind and the platform shows near-zero results. More budget just buys more random reach." }; }
    if (id === "double") {
      return { use: use, ok: false, line1: head + " · PLATFORMS OVER-CLAIM", line2: "Platform ROAS looks ~25% better than reality at every budget, so the team scales past the point where real marginal CAC still pays back." }; }
    if (id === "cheap") { use.subs = 0.05;
      return { use: use, ok: false, line1: head.replace("SUBSCRIBERS", "SIGN-UPS") + " · OPTIMISING FOR SIGN-UPS", line2: "Cheap sign-ups at any budget, but only a small share pay. The algorithm finds people who sign up, exactly as asked." }; }
    return { use: use, ok: cac <= ltv / 2,
      line1: head,
      line2: cac <= ltv / 3 ? "E.G. efficient: LTV:CAC above 3. Room to scale; watch marginal CAC, not the average." :
        cac <= ltv / 2 ? "E.G. acceptable: LTV:CAC between 2 and 3. Scaling further raises marginal CAC above what a subscriber earns back quickly." :
        "Past diminishing returns: the extra subscribers cost more than they are worth within a sensible payback period. Hold budget or find a new audience or creative." };
  },
  steps: []
};
