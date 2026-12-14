/* ===== LOGISTICS COURSE: config, roadmap, Module 1 core (part A) ===== */
(function () {
  function fmt(v) {
    v = v || 0;
    if (v === 0) return "0";
    if (v < 60000) return Math.round(v / 1000) + " s";
    if (v < 3600000) return Math.round(v / 60000) + " min";
    if (v < 86400000 * 2) return (Math.round(v / 360000) / 10) + " h";
    return (Math.round(v / 8640000) / 10) + " days";
  }
  window.COURSE = {
    title: "Logistics Technologies",
    current: "m1",
    storeKey: "logisticsx-",
    types: { req: "Instruction / plan", resp: "Scan / confirmation", write: "Physical move or stock change", hit: "Delivered / promise kept", fail: "Exception (short, late, failed)" },
    fmtDur: fmt,
    fmtAt: function (v) { var d = new Date(Date.UTC(2026, 10, 21, 11, 2, 0) + (v || 0)); var days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]; return days[d.getUTCDay()] + " " + String(d.getUTCHours()).padStart(2, "0") + ":" + String(d.getUTCMinutes()).padStart(2, "0"); },
    layers: [["all", "All"], ["cust", "Customer"], ["orders", "Order systems"], ["fc", "Warehouse"], ["move", "Transport"], ["tower", "Control tower"]],
    groups: [["all", "All"], ["core", "Core"], ["ops", "Operations"], ["plan", "Planning"], ["data", "Data + tech"], ["final", "Cases + interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score, your teach-back and your Lab 1 output in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try OMS, WMS, TMS, ATP, cut-off, wave, pick, AWB, line-haul, sort, OTIF, RTO, POD or safety stock.",
    roadmap: [
      { id: "m1", n: "1", title: "From order to doorstep", group: "core", gist: "One streaming-stick order traced through order management, inventory, the warehouse, sortation, line-haul, the delivery station and the rider, with the data each step creates", status: "active" },
      { id: "m2", n: "2", title: "Warehouse operations and the WMS", group: "ops", gist: "Receiving, put-away, slotting, wave vs zone picking, pick rates, cartonisation, dock scheduling, labour planning" },
      { id: "m3", n: "3", title: "Inventory and demand forecasting", group: "plan", gist: "Safety stock, reorder points, EOQ, ABC-XYZ, forecasting methods and error (MAPE, bias), stock-outs vs holding cost" },
      { id: "m4", n: "4", title: "Transportation and route optimisation", group: "plan", gist: "FTL vs PTL vs courier, carrier allocation, the vehicle routing problem, heuristics vs solvers, freight cost per kg" },
      { id: "m5", n: "5", title: "Last mile and the delivery experience", group: "ops", gist: "Delivery stations, beats, first-attempt success, COD and RTO, address quality, ETA promises, proof of delivery" },
      { id: "m6", n: "6", title: "Tracking, IoT and event data", group: "data", gist: "Scan events, telematics and GPS, cold chain sensors, event streams, building a shipment timeline from messy events" },
      { id: "m7", n: "7", title: "Network design and fulfilment strategy", group: "plan", gist: "Hub and spoke, where to put warehouses, dark stores and quick commerce, cost vs speed trade-offs" },
      { id: "m8", n: "8", title: "Supply chain analytics and control towers", group: "data", gist: "OTIF, cost per shipment, fill rate, the bullwhip effect, exception management, what a control tower dashboard shows" },
      { id: "m9", n: "9", title: "The India logistics stack", group: "data", gist: "GST e-way bills, ONDC, ULIP and PM Gati Shakti, 3PLs and aggregators, pincode serviceability" },
      { id: "m10", n: "10", title: "Case studies and the interview", group: "final", gist: "Design a delivery tracking system, a promise-date engine, quick commerce economics; logistics cases in consulting and analytics rounds" }
    ],
    tracker: {
      rows: [
        ["Course", "Logistics technologies · 10 modules · started 21 Nov 2026"],
        ["Angle", "How physical goods move and the software and data behind every move, for an analytics person who may be asked logistics cases in GCC, Big 4 and AI-company rounds"],
        ["Now", "Module 1 · From order to doorstep"],
        ["Modules done", "0 of 10"],
        ["Hands-on", "0 of 1 · Lab 1: safety stock, a route and OTIF in Python"],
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
  title: "From order to doorstep",
  subtitle: "One ₹3,499 streaming stick, from a click in Salt Lake to a rider at the door the next afternoon",
  scenario: "Saturday, 11:02. A customer in Salt Lake, Kolkata, orders a ₹3,499 streaming stick from an online store, and the site promises 'Delivery tomorrow by 9 pm'. Follow the order as it becomes a promise, a stock reservation, a pick task in a warehouse at Dankuni, a packed parcel with a label, a bag on a van, a scan at a delivery station, a stop on a rider's route and finally a signature at the door. Every step creates a data event, and the last step is yours: turning those events into the numbers operations lives by.",
  fits: "Module 1 is the map. Warehouse operations (Module 2) zoom into steps 3 to 6. Inventory and forecasting (3) explain how step 2 had stock to reserve. Transport and routing (4) zoom into steps 7, 8 and 10. Last mile (5) zooms into steps 9 to 12. Event data and control towers (6, 8) are step 13.",
  whyDefault: "Logistics questions in interviews, from 'why did delivery promises slip during the sale?' to 'design a tracking system', all assume you can picture one order's journey and name the systems and handoffs. Follow one parcel and every logistics idea has a place: promise, reservation, pick, cut-off, sort, line-haul, route, proof of delivery, OTIF.",
  goal: [
    "Name the main systems (OMS, inventory, WMS, TMS, rider app, control tower) and the physical stages an e-commerce order passes through",
    "Explain how a delivery promise is made (available to promise plus cut-offs plus transit time) and why it breaks",
    "Explain the bottleneck idea: the slowest stage sets the throughput, and it moves as volume changes",
    "Compute and interpret core metrics: OTIF, first-attempt delivery rate, RTO, safety stock and reorder point"
  ],
  essential: [
    ["Essential", "Order systems decide (promise, reserve, release); the warehouse and transport do (pick, pack, sort, move, deliver)"],
    ["Essential", "A delivery promise = stock available to promise + the next cut-off you can make + transit time to the pincode"],
    ["Essential", "Every handoff is a scan. Scans are the event data that tracking, ETAs and every logistics KPI come from"],
    ["Essential", "The slowest stage limits the whole flow. During a sale the bottleneck moves: pick, then pack, then the last mile"],
    ["Essential", "OTIF (on time, in full) is the headline promise metric. It is lower than both on-time and in-full alone"],
    ["Good to know", "Phantom stock (system says yes, shelf says no) breaks promises before anything moves"],
    ["Good to know", "Failed delivery attempts and returns to origin (RTO) are the most expensive mistakes in Indian e-commerce, especially with cash on delivery"],
    ["Optional now", "Routing algorithms in detail (Module 4) and warehouse slotting maths (Module 2)"]
  ],
  preCheck: [
    { q: "The site promises 'delivery tomorrow'. What does that promise mostly depend on?",
      options: ["How fast the rider drives", "Whether stock is available near the customer, whether the order makes the warehouse's next cut-off, and the transit time to that pincode", "The customer's payment method"], answer: 1,
      explain: "Promise engines combine available-to-promise stock, cut-off times for the next outbound van, and lane transit times. Miss the cut-off by a minute and the promise slips a day." },
    { q: "A warehouse can pick 4,000 items an hour, pack 6,000 and sort 9,000. How many orders an hour can it ship?",
      options: ["9,000", "About 4,000: the slowest stage sets the pace", "19,000"], answer: 1,
      explain: "Throughput is set by the bottleneck. Adding packers here would change nothing; adding pickers would, until packing becomes the new bottleneck." },
    { q: "On-time delivery is 90% and in-full delivery is 90%. What is OTIF?",
      options: ["Exactly 90%", "At most 90%, and often lower: an order must be both on time and complete", "180%"], answer: 1,
      explain: "OTIF counts orders that are on time AND in full. Failures on the two measures can be different orders, so OTIF can be as low as 80% here." }
  ],
  analogy: {
    text: "An order's journey is like a relay race run by strangers who never meet. The order system hands a baton (a promise) to the warehouse, which hands a parcel to a van, which hands a bag to a delivery station, which hands a parcel to a rider. Each runner has a fixed departure time they cannot miss: the cut-off. Each handoff is marked by a scan, like a timing mat in a marathon, and the race's live results board is the tracking page. The slowest leg decides the finish time, and dropping the baton at any handoff, a wrong item, a missed van, a bad address, costs far more than running a little slower.",
    breaksWhen: "Relay runners carry one baton; logistics moves thousands at once, so the real problems are queues and batching, not speed. Also, a relay is a straight line; real networks branch and merge at hubs, and the same truck carries parcels from many races, so one late truck breaks many promises at once."
  },
  overview: {
    simple: "Logistics is getting the right item to the right place at the right time at the lowest cost. Logistics technology is the software that plans and records every move. In this module one customer orders a streaming stick. The order system checks stock and promises a date. The warehouse picks the item from a shelf, packs it and prints a label. The parcel is sorted by destination, loaded on a van, taken to a delivery station near the customer, and given to a rider with a planned route. At each handoff someone scans the parcel, which is how the tracking page knows where it is. At the end, all those scans become the numbers managers watch: was it on time, was it complete, what did it cost?",
    detailed: "The order management system (OMS) receives the order and calls a promise engine: available-to-promise (ATP) stock at fulfilment centres that can serve the pincode, the next outbound cut-off each one can make given current backlog, and lane transit times. It reserves stock in the inventory service, then releases the order to the warehouse management system (WMS), which groups orders into waves, generates pick tasks with a pick path, verifies each pick by barcode scan, chooses a carton (cartonisation), weighs the parcel and prints a label with an airway bill (AWB) number. The transport management system (TMS) allocates a carrier or own fleet based on serviceability, cost and SLA, and manifests the shipment. Parcels are sorted by destination, bagged, and loaded for line-haul to a delivery station, where inbound scans feed beat planning and route optimisation for riders. The rider app records out-for-delivery, attempts and proof of delivery (OTP, photo, signature). Every scan is an event; a control tower stitches them into a shipment timeline and computes OTIF, first-attempt success, cost per shipment and exceptions.",
    interview: "Interviewers look for end-to-end thinking and numbers. Structure answers as plan, execute, measure: 'The OMS promises using ATP, cut-offs and transit; the WMS and TMS execute; scans give us the event stream for tracking and KPIs.' Name the bottleneck principle and where it moves under load. Volunteer trade-offs: speed versus cost (more warehouses near customers, more stock, more cost), promise aggressiveness versus breach rate, wave size versus pick efficiency, cash on delivery versus RTO risk. For an analytics role, define metrics precisely (OTIF per order line or per order? promise date or customer-requested date?) and show how you would find root causes: break OTIF failures down by stage using scan timestamps. In consulting rounds, size it: 'one FC shipping 50,000 parcels a day at ₹45 to ₹60 last-mile cost per parcel, E.G.'"
  },
  tradeoffs: [
    "Speed vs cost: stocking items in more warehouses near customers makes next-day promises possible but multiplies inventory and safety stock",
    "Promise aggressiveness vs reliability: promising 'tomorrow' lifts conversion; breaking the promise hurts trust more than promising 'in 2 days' would have",
    "Batching vs latency: big pick waves and full vans are cheaper per unit but make orders wait; small batches are fast but costly",
    "Own fleet vs third-party carriers: control and data quality versus flexibility and lower fixed cost",
    "Cash on delivery vs RTO: COD widens the market in India but raises failed deliveries and returns to origin"
  ],
  facts: {
    problem: "Turning a click into a physical delivery on a promised date, through many hands and systems, at a cost the business can afford, and knowing at every moment where each item is.",
    useWhen: "Use this mental model for e-commerce, quick commerce, B2B distribution, spare parts, and any media or telecom business that ships devices (set-top boxes, streaming sticks, routers).",
    avoidWhen: "Do not treat logistics as only transport, do not judge a network by average delivery time alone (variance breaks promises), and do not promise dates the warehouse cut-offs cannot support.",
    numbers: "E.G. pick rates 60 to 150 units per picker-hour by method; pick accuracy targets of 99.9%+; first-attempt delivery 85 to 95%; last-mile cost often the largest share of delivery cost. GST e-way bill generally needed for goods consignments over ₹50,000 moving by road. All figures vary widely by company.",
    tools: "OMS and WMS suites (SAP EWM, Manhattan, Blue Yonder, Oracle WMS, Unicommerce, Increff), TMS and routing (Locus, FarEye, Shipsy, Google OR-Tools), carriers and aggregators (Delhivery, Ekart, Shiprocket, Blue Dart), barcode and RFID scanners, telematics, Kafka for scan events, BI control towers.",
    failsHow: "Phantom stock causing short picks, packing backlogs that miss the van, wrong sort bags, bad addresses and absent customers causing failed attempts and RTO, and scan gaps that make tracking lie."
  },
  layers: { cust: ["customer", "rider"], orders: ["oms", "inv"], fc: ["wms", "picker", "sorter"], move: ["tms", "truck", "hub"], tower: ["tower"] },
  seqOrder: ["customer", "oms", "inv", "wms", "picker", "sorter", "tms", "truck", "hub", "rider", "tower"],
  zones: [
    { id: "custz", x: 12, y: 18, w: 140, h: 470, label: "CUSTOMER · SALT LAKE", cls: "az" },
    { id: "ordz", x: 160, y: 18, w: 160, h: 470, label: "ORDER SYSTEMS", cls: "region" },
    { id: "fcz", x: 328, y: 18, w: 180, h: 470, label: "FULFILMENT CENTRE · DANKUNI", cls: "az" },
    { id: "movz", x: 516, y: 170, w: 352, h: 318, label: "TRANSPORT + LAST MILE", cls: "region" },
    { id: "towz", x: 516, y: 18, w: 352, h: 144, label: "CONTROL TOWER", cls: "az" }
  ],
  nodes: [
    { id: "customer", kind: "person", label: "Customer", short: "Customer", sub: "pincode 700091", x: 82, y: 120 },
    { id: "rider", kind: "phone", label: "Rider app", short: "Rider", sub: "32 stops", x: 82, y: 380 },
    { id: "oms", kind: "gateway", label: "Order management", short: "OMS", sub: "promise engine", x: 240, y: 120 },
    { id: "inv", kind: "cylinder", label: "Inventory service", short: "Inventory", sub: "ATP by FC", x: 240, y: 360 },
    { id: "wms", kind: "fleet", label: "Warehouse system", short: "WMS", sub: "waves + tasks", x: 418, y: 100 },
    { id: "picker", kind: "group", label: "Pick + pack", short: "Pick/pack", sub: "60 pickers", x: 418, y: 250 },
    { id: "sorter", kind: "tray", label: "Outbound sort", short: "Sort", sub: "by pincode", x: 418, y: 410 },
    { id: "tms", kind: "chip", label: "Transport system", short: "TMS", sub: "carrier + manifest", x: 600, y: 245 },
    { id: "truck", kind: "truck", label: "Line-haul van", short: "Van", sub: "35 km, 300 parcels", x: 600, y: 410 },
    { id: "hub", kind: "tray", label: "Delivery station", short: "Station", sub: "Salt Lake DS", x: 790, y: 330 },
    { id: "tower", kind: "chart", label: "Control tower", short: "Tower", sub: "you", x: 700, y: 95 }
  ],
  links: [
    { from: "customer", to: "oms" }, { from: "oms", to: "inv" }, { from: "oms", to: "wms" }, { from: "wms", to: "picker" },
    { from: "picker", to: "sorter" }, { from: "wms", to: "tms" }, { from: "sorter", to: "truck" }, { from: "truck", to: "hub" },
    { from: "tms", to: "hub" }, { from: "hub", to: "rider" }, { from: "rider", to: "customer" }, { from: "tms", to: "tower" }, { from: "wms", to: "tower" }
  ],
  infoAt: [14, 508],
  load: { min: 200, max: 20000, start: 50, unit: "orders per hour at the warehouse" },
  loadModel: function (n, f) {
    var id = f.id, use = {};
    use.picker = n / 4200;   /* E.G. 60 pickers x 70 units/h */
    use.sorter = n / 9000;
    use.truck = n / 7000;    /* E.G. vans per hour x 300 parcels */
    use.hub = n / 6000;
    use.rider = n / 5000;
    use.wms = n / 30000; use.oms = n / 50000;
    var head = n.toLocaleString("en-IN") + " ORDERS/H · E.G. " + Math.round(n * 16 / 1000) + "K A DAY";
    if (id === "phantom") { use.inv = null;
      return { use: use, ok: false, line1: head + " · STOCK RECORD WRONG", line2: "Phantom stock hurts at any volume: every short pick is a broken promise. Cycle counts and scan-at-pick find it; more pickers do not." }; }
    if (id === "cutoff") { use.picker = Math.min(1.3, use.picker * 1.4);
      return { use: use, ok: false, line1: head + " · PACK BACKLOG AT CUT-OFF", line2: "Near the 14:00 cut-off, backlog decides who makes the van. Release waves earlier, prioritise by promise date, or move the cut-off with the carrier." }; }
    if (id === "attempt") { use.rider = Math.min(1.3, use.rider * 1.25);
      return { use: use, ok: false, line1: head + " · FAILED ATTEMPTS", line2: "Every failed attempt comes back tomorrow as extra load for riders. A 10% failure rate is 10% more stops for the same promise." }; }
    var b = ["picker", "truck", "hub", "rider", "sorter"].sort(function (a, c) { return use[c] - use[a]; })[0];
    var nm = { picker: "picking", truck: "line-haul vans", hub: "the delivery station", rider: "riders", sorter: "sortation" }[b];
    return { use: use, ok: n <= 3800, line1: head,
      line2: n <= 1500 ? "E.G. a normal Saturday: every stage has headroom, so promises are kept unless something breaks." :
        n <= 3800 ? "E.G. busy: picking is close to full. This is when cut-offs start to be missed if waves are released late." :
        "Sale day: " + nm + " is the bottleneck. Adding capacity anywhere else changes nothing until " + nm + " is fixed." };
  },
  steps: []
};
