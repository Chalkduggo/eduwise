/* ===== Logistics Module 1: failures, practice, mistakes, interview (part C) ===== */
(function () {
  var M = window.COURSE.modules.m1, MIN = 60000, H = 3600000;

  M.failures = [
    { id: "none", label: "Healthy (promise kept, first attempt)", note: "" },
    { id: "phantom", label: "Phantom stock at the shelf", killNodes: ["inv"],
      note: "Same order, but the system's count for bin A-14-03-2 is wrong: it says 6, the bin is empty. A miscount at receiving last week was never corrected. Watch where the problem surfaces.",
      fix: "Fix: scan-to-confirm at every pick and put-away, cycle counts driven by exceptions (short picks, zero-count bins, high-value SKUs), and automatic reallocation to another bin or FC on a short pick. Measure inventory record accuracy (bins where system = physical) and treat it as a promise metric, not a warehouse detail.",
      patch: {
        5: [{ from: "picker", to: "wms", type: "fail", ms: 2 * MIN, info: "Bin A-14-03-2 empty · short pick reported · system expected 6",
              caption: "P-27 reaches the bin and it is empty. They report a short pick on the handheld. The system had promised six sticks that do not exist.",
              why: "The promise and the reservation were made against a wrong record. The error happened days ago; it only shows up now, at the shelf." },
            { from: "wms", to: "inv", type: "req", ms: 40 * MIN, info: "Reallocate: no other bin at KOL-DK1 holds the SKU · nearest stock at Patna FC · cycle count raised for A-14-03-2",
              caption: "The system looks for another bin in the building and finds none: all six were phantom. The nearest real stock is at the Patna warehouse. A cycle count is raised for the bin.",
              why: "Phantom stock is rarely one unit. When a record is wrong, it is usually wrong for the whole bin." }],
        6: { from: "picker", to: "sorter", type: "fail", at: 5 * H, ms: 30 * MIN, info: "Shipped from Patna FC on Saturday evening · new transit 2 days · promise now Monday",
             caption: "The order ships from Patna that evening. Transit is two days, so the new date is Monday. The customer gets a 'delivery date changed' message.",
             why: "A one-bin counting error broke a promise 300 km away. The cost: a longer, costlier lane and an annoyed customer." },
        7: null, 8: null, 9: null, 10: null, 11: null,
        12: { type: "fail", at: 2 * 86400000, ms: 3 * H, info: "Delivered Monday 15:10 · on time vs promise: NO · in full: yes",
              caption: "The stick arrives Monday afternoon. In full, but a day late against the promise the customer saw.",
              why: "The customer only sees the broken promise, not its cause." },
        13: { type: "fail", ms: 6 * H, info: "Tower: OTIF miss, first late stage = short_pick · cycle count found 0 of 6 · 14 other orders hit the same bin",
              caption: "In the control tower the miss is traced to a short pick. The cycle count confirms the bin was empty, and 14 other orders promised from it were also hit.",
              why: "Root-cause by stage turns 'deliveries were late' into 'fix inventory accuracy at Dankuni', which is actionable." } } },
    { id: "cutoff", label: "Pack backlog misses the van", killNodes: ["truck"],
      note: "Same order, but a big sale is running. The 11:30 wave is released at 12:40 because an earlier wave overran, and packing has a queue. Our parcel is packed at 14:06.",
      fix: "Fix: release waves by cut-off, not by clock; watch 'packed after cut-off' in real time; flex labour to packing before the cut-off; add a second, later van on sale days; and make the promise engine see the live backlog so it stops promising 'tomorrow' it cannot keep.",
      patch: {
        3: { type: "fail", at: 98 * MIN, ms: 10 * MIN, info: "Wave W-1130 released at 12:40, 70 minutes late · previous wave overran",
             caption: "The 11:30 wave is not released until 12:40 because the earlier wave is still being picked. Our order now has 80 minutes to make a 14:00 van.",
             why: "Late release is the most common reason orders miss the van, and it is a planning decision, not a picking problem." },
        6: { type: "fail", ms: 50 * MIN, info: "Packing queue 600 parcels · our parcel packed 14:06 · 6 minutes after cut-off",
             caption: "Packing stations have a queue of 600 parcels. Ours is packed at 14:06, six minutes after the cut-off.",
             why: "The bottleneck moved from picking to packing as volume rose. Adding pickers would have made the queue longer." },
        8: { type: "fail", ms: 4 * MIN, info: "Van KA-17 departed 13:58 · parcel in 'packed not dispatched' · next van Sunday 08:00",
             caption: "The van has left. The parcel sits on the dock as 'packed, not dispatched'. The next van to Salt Lake is Sunday 08:00.",
             why: "Missing a cut-off by minutes costs a whole day, because vehicles run on schedules, not on demand." },
        9: { type: "resp", at: 21 * H, ms: 95 * MIN, info: "Arrives station Sunday 10:15 · after riders left at 09:00",
             caption: "The parcel reaches the station on Sunday morning, after the riders have already gone out.",
             why: "Missed handoffs cascade: late for the van means late for the riders." },
        10: null, 11: null,
        12: { type: "fail", at: 2 * 86400000, ms: 3 * H, info: "Delivered Monday 13:30 · promise was Sunday · OTIF miss",
              caption: "The parcel goes out on Monday and is delivered at 13:30, a day late.",
              why: "One late wave release became a one-day delay through two missed handoffs." },
        13: { type: "fail", ms: 6 * H, info: "Tower: 18% of Sunday's promises missed · first late stage = missed_cutoff · cause: wave release",
              caption: "The tower shows 18% of Sunday's promises missed, and most first went late at the cut-off. The fix is in wave planning and the promise engine, not the riders.",
              why: "Stage attribution stops the usual blame game between warehouse and last mile." } } },
    { id: "attempt", label: "Failed delivery attempt", killNodes: ["rider"],
      note: "Same order, but the address was typed as 'DL Block, near water tank' with no house number, and the customer is out. Watch what a failed attempt costs.",
      fix: "Fix: validate and geocode addresses at checkout (pincode match, house number required, landmark separate), let customers confirm the window and give instructions, call before the stop when the geocode confidence is low, offer pickup points, and for cash on delivery, use confirmation calls or prepaid nudges to cut RTO.",
      patch: {
        10: { info: "Route plan · our stop has geocode confidence 0.41 · placed at street level, not building",
              caption: "When the route is planned, the system can only place our address at street level: confidence 0.41. It goes into the route anyway.",
              why: "Bad addresses are visible before the rider leaves. Low-confidence geocodes should trigger a call or a message, not a guess." },
        12: [{ from: "rider", to: "customer", type: "fail", ms: 25 * MIN, info: "14:20 rider cannot find the house · calls twice, no answer · attempt failed: customer unavailable",
               caption: "The rider reaches DL Block but cannot find the house. Two calls, no answer. The attempt is marked failed and the parcel goes back to the station.",
               why: "A failed attempt costs nearly a full delivery and delivers nothing. With cash on delivery the risk of refusal and RTO is even higher." },
             { from: "hub", to: "rider", type: "write", at: 2 * 86400000, ms: 4 * H, info: "Monday: second attempt after the customer adds house number · delivered 12:40",
               caption: "The customer replies to the 'we missed you' message with the house number. Monday's second attempt succeeds.",
               why: "Recoverable this time, but after a set number of failed attempts parcels are returned to origin, which costs both legs and the sale." }],
        13: { type: "fail", ms: 6 * H, info: "Tower: first-attempt rate in 700091 dropped to 84% · 61% of failures have geocode confidence < 0.5",
              caption: "The tower shows first-attempt success in this pincode falling, and most failures share low geocode confidence. The fix starts at the checkout address form.",
              why: "The cheapest place to fix a last-mile problem is often the first screen of the order." } } }
  ];

  M.practice = [
    { level: "Easy", task: "Put these events in order and name the system that records each: DELIVERED, PACKED, RESERVED, OUT_FOR_DELIVERY, PICK_CONFIRMED, DEPARTED, INSCAN, ORDER_PLACED.",
      hint1: "Order systems first, then the warehouse, then transport, then the last mile.",
      hint2: "INSCAN happens at the delivery station, after the van departs.",
      solution: "ORDER_PLACED (OMS) → RESERVED (inventory) → PICK_CONFIRMED (WMS) → PACKED (WMS) → DEPARTED (TMS / sort) → INSCAN (station / TMS) → OUT_FOR_DELIVERY (rider app) → DELIVERED (rider app).",
      why: "This sequence is the backbone of every tracking page and every OTIF root-cause query." },
    { level: "Medium", task: "A warehouse can pick 4,200, pack 3,600, sort 9,000 and load 7,000 parcels per hour. Orders arrive at 4,000 per hour for 6 hours. What is the throughput, where does the queue build, and how big is it after 6 hours?",
      hint1: "Find the slowest stage.",
      hint2: "Queue grows at arrival rate minus bottleneck rate.",
      solution: "Packing is the bottleneck at 3,600/h, so throughput is 3,600/h. Picking keeps up (4,200 > 4,000), so the queue builds before packing: 400 parcels per hour × 6 h = 2,400 parcels waiting. Adding pickers changes nothing; adding pack stations (or flexing pickers to packing) does.",
      why: "Bottleneck reasoning is the most reusable operations idea, from warehouses to data pipelines." },
    { level: "Medium", task: "Compute volumetric weight for a 30×20×10 cm parcel weighing 0.8 kg with a divisor of 5,000. Which weight is billed? What would you change?",
      hint1: "Volumetric = L × W × H / divisor.",
      hint2: "Billed = the higher of actual and volumetric.",
      solution: "30×20×10/5000 = 1.2 kg, higher than 0.8 kg, so 1.2 kg is billed. Use a smaller carton (e.g. 25×15×8 gives 0.6 kg, so 0.8 kg actual is billed).",
      why: "Cartonisation is free money: the same item ships cheaper in the right box." },
    { level: "Interview", task: "Delivery promises in Kolkata slipped from 95% to 82% kept during last week's sale. You have scan events. How do you find out why and what would you recommend?",
      hint1: "Build the timeline and find the first stage that ran late for each miss.",
      hint2: "Compare stage capacity with volume by hour; check whether the promise engine saw the backlog.",
      solution: "Join events per order into a timeline; for each missed promise find the first late stage (late wave release, packed after cut-off, line-haul late, failed attempt, short pick). Rank by count and by hour. Compare hourly volume against each stage's capacity to see where the bottleneck moved. Check whether the promise engine kept promising 'tomorrow' while backlog grew. Recommendations follow the biggest bucket: e.g. wave release by cut-off, flex labour to packing, a second van, backlog-aware promises, address validation if failed attempts dominate. Track OTIF and the bucket mix daily during the next sale.",
      why: "Interviewers score structure (timeline, attribution), evidence (by stage and hour) and recommendations tied to the evidence." },
    { level: "Debug", task: "Your OTIF dashboard shows 99%, but customer complaints about late delivery are rising. Name three ways the metric could be lying and how to check each.",
      hint1: "What is the promise date compared with? Which orders are counted?",
      hint2: "Think about re-promised dates, missing scans and cancelled orders.",
      solution: "(1) Measured against the latest re-promised date instead of the first promise shown to the customer: check which date column is used. (2) Orders without a DELIVERED scan or cancelled after delay are excluded from the denominator: count orders due, not orders delivered. (3) Time zone or day-boundary errors mark late deliveries as on time: compare timestamps around midnight. Also check whether 'in full' is per order or per line.",
      why: "A KPI is only as honest as its definition and denominator. Interviewers love this question." },
    { level: "Mini-project", task: "Mini-project 1 · Take your last three online orders (any app). From the tracking pages, write each order's timeline of scans with times, the promise you were shown, and whether it was on time and in full. Which stage took longest? Paste the table in chat.",
      hint1: "Most tracking pages show a list of scan events. The first promise is often in the order confirmation email.",
      hint2: "Note gaps: a long time between 'packed' and 'shipped' usually means a missed cut-off.",
      solution: "A good answer has a row per scan, the first promise date, an OTIF verdict per order and one sentence on the slowest stage.",
      why: "Reading real tracking data builds intuition you can cite in interviews." }
  ];

  M.mistakes = [
    { m: "Thinking logistics is only trucks and riders.", fix: "Most promise failures start in planning and the warehouse: stock records, wave release, cut-offs." },
    { m: "Using average transit time to set promises.", fix: "Use a high percentile (p90 or p95) of the lane's transit time; variance breaks promises." },
    { m: "Adding capacity where it is easy instead of at the bottleneck.", fix: "Find the slowest stage first. Capacity anywhere else only grows queues." },
    { m: "Measuring OTIF against re-promised dates.", fix: "Measure against the first promise the customer saw, and say so in the definition." },
    { m: "Ignoring address quality.", fix: "Validate and geocode at checkout; it is the cheapest last-mile fix." },
    { m: "Trusting scan data as complete and ordered.", fix: "Handle missing and out-of-order scans explicitly when building timelines." }
  ];

  M.daily = [
    { p: "Your OTT business is shipping set-top boxes or streaming sticks with a bundle offer.", fix: "Ask for the device delivery timeline by stage; activation delays often trace back to failed attempts or address issues, not the app." },
    { p: "Operations asks for 'a delivery dashboard'.", fix: "Agree definitions first: OTIF per order against the first promise, first-attempt rate, cost per shipment, exceptions by stage. Then build." },
    { p: "Interview case: 'Our delivery costs are rising.'", fix: "Split cost by stage (warehouse, line-haul, last mile, returns) and by driver (failed attempts, RTO, carton waste) before suggesting fixes." }
  ];

  M.spoken60 = "An online order starts as a promise: the order system checks stock available to promise at nearby warehouses, the next cut-off the warehouse can make, and the lane's transit time, and shows a date. It reserves the stock and releases the order to the warehouse in a wave prioritised by that promise. Pickers follow an optimised path, scan to confirm the item, and the parcel is packed in the smallest suitable carton, weighed and labelled with a tracking number. The transport system picks a carrier and adds it to a manifest; it is sorted by destination, bagged, scanned onto a van and line-hauled to a delivery station, where arrivals are checked against the manifest. Next morning a routing system plans riders' stops, the customer gets a window, and the rider records proof of delivery. Every handoff is a scan, so the control tower can build a timeline per order, compute OTIF and first-attempt rates, and trace each miss to the first stage that slipped. Under load the bottleneck moves, so capacity planning follows it.";

  M.interview = [
    { q: "Walk me through what happens after I place an order on an e-commerce site.",
      a: "The order management system calls a promise engine that checks available-to-promise stock at warehouses serving my pincode, the next cut-off they can make and the transit time, and shows a date. It reserves the stock and releases my order to the warehouse in a wave. A picker follows a pick path, scans the bin and item, the parcel is packed, weighed and labelled with an AWB. The transport system allocates a carrier and vehicle; the parcel is sorted, bagged, scanned onto a van and taken to a delivery station, scanned in against the manifest, routed to a rider, and delivered with proof such as an OTP. Every handoff is a scan, which powers tracking and the KPIs.",
      followUp: "Where would you expect most promise failures to start? (Usually in planning and the warehouse: phantom stock, late wave release, missed cut-offs; and in the last mile: failed attempts.)",
      trap: "Trap: describing only the delivery van. Interviewers want the systems (OMS, WMS, TMS) and the data." },
    { q: "What is OTIF and how would you measure it?",
      a: "On time, in full: the share of orders (or lines) delivered by the promised date with the full quantity. I would define the unit (order or line), the reference date (first promise shown to the customer, not a later re-promise), the denominator (all orders due in the period, including cancelled-after-delay ones), and the time zone. Then I would break misses down by the first stage that ran late, so the number points to a fix.",
      followUp: "Why is OTIF lower than both on-time and in-full rates? (An order must pass both tests; failures on each can be different orders.)" },
    { q: "How do you set safety stock?",
      a: "Safety stock covers demand variability during the replenishment lead time at a chosen service level. A common formula is z × σ(daily demand) × √(lead time in days); for 95% service, z ≈ 1.65. The reorder point is average demand over the lead time plus safety stock. With 40 units a day, σ = 12 and a 4-day lead time, safety stock ≈ 1.65 × 12 × 2 ≈ 40 and the reorder point ≈ 200. I would adjust for lead-time variability and segment items (ABC-XYZ) so we do not hold the same buffer for everything.",
      followUp: "What happens to safety stock if you halve lead time? (It falls by a factor of √2, about 29%, because it scales with the square root of lead time.)" },
    { q: "What is the vehicle routing problem and how is it solved in practice?",
      a: "Assigning stops to vehicles and ordering them to minimise distance or time, subject to capacity, shift length and delivery windows. It is NP-hard, so practical systems use heuristics such as savings or nearest neighbour to get a good route fast, then improve it with local search, often through a solver like Google OR-Tools. Data quality matters as much as the algorithm: bad geocodes make the best route wrong.",
      followUp: "How would you measure whether a new routing engine is better? (A/B by station or day: kilometres per stop, stops per hour, on-time within window, first-attempt rate, rider shift overrun.)" },
    { q: "Our sale-day delivery performance collapses every year. What would you do?",
      a: "First diagnose with data: hourly volume against each stage's capacity, and missed promises by first late stage. Usually the bottleneck moves from picking to packing to the last mile as volume rises, and the promise engine keeps promising next day. Then fix in order: make promises backlog-aware, pre-position stock nearer demand before the sale, release waves by cut-off, flex labour to the bottleneck, add later vans and extra riders, and validate addresses at checkout. Finally, rehearse with a load test or a smaller sale and track OTIF hourly on the day.",
      followUp: "If you could only do one thing? (Make the promise engine aware of real-time backlog: it stops creating promises that cannot be kept, which protects trust even when capacity is short.)" }
  ];
})();
