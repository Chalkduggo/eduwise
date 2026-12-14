/* ===== Logistics Module 1: glossary, wrap-up, compare, lab, quiz (part D) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("OMS", "The system that takes orders and decides how to fulfil them.", "Order management system: captures orders, promises dates, allocates inventory and orchestrates fulfilment.", "Steps 1 to 3."),
    g("ATP", "How many units you can still promise.", "Available to promise: on-hand minus reserved (and buffers), per item and location.", "41 sticks at Dankuni."),
    g("Promise date", "The date shown to the customer.", "Delivery commitment computed from ATP, cut-offs and transit time.", "Sunday by 21:00."),
    g("Cut-off", "The latest time an order can be ready to make a vehicle.", "Operational deadline linked to a scheduled departure.", "14:00 for van KA-17."),
    g("WMS", "The system that runs the warehouse.", "Warehouse management system: receiving, storage, waves, pick, pack and ship tasks.", "Steps 3 to 6."),
    g("Wave", "A batch of orders released to the floor together.", "A group of orders planned and released for picking as one unit.", "W-1130 with 1,240 orders."),
    g("Short pick", "The item is not in the bin when the picker arrives.", "A pick task that cannot be completed in full at the assigned location.", "The phantom stock replay."),
    g("Phantom stock", "Stock the system thinks exists but does not.", "A positive system inventory balance with no physical units.", "Bin A-14-03-2."),
    g("Cycle count", "Counting a few bins often instead of everything once a year.", "Periodic counting of a subset of locations to keep inventory records accurate.", "Raised after the short pick."),
    g("Cartonisation", "Choosing the right box.", "Selecting packaging to minimise cost and damage for an order's items.", "Carton S2."),
    g("Volumetric weight", "The size-based weight couriers bill on.", "L × W × H / divisor; carriers bill the greater of actual and volumetric weight.", "0.48 kg vs 0.42 kg."),
    g("AWB", "The parcel's tracking number.", "Air waybill number used by carriers to identify a shipment.", "7701 4432 9981."),
    g("TMS", "The system that plans and buys transport.", "Transport management system: carrier selection, routing, manifests, freight cost.", "Step 7."),
    g("Manifest", "The list of what should be on a vehicle.", "Document listing shipments loaded on a vehicle, used for reconciliation on arrival.", "M-1400."),
    g("Line-haul", "Moving goods between facilities.", "The middle-mile transport leg between hubs, warehouses and stations.", "Dankuni to Salt Lake."),
    g("VRP", "Planning who visits which stops in what order.", "Vehicle routing problem: optimise routes for a fleet under constraints.", "Rider R-08's 32 stops."),
    g("POD", "Evidence the parcel was delivered.", "Proof of delivery: OTP, signature, photo or geotag.", "OTP 4821."),
    g("RTO", "The parcel goes back to the seller after failed delivery.", "Return to origin after failed attempts or refusal.", "After repeated failed attempts."),
    g("OTIF", "Delivered on time and complete.", "Share of orders or lines delivered by the committed date in the full quantity.", "91.4% for the station."),
    g("Safety stock", "Extra stock to cover surprises.", "Buffer inventory covering demand and supply variability during lead time.", "≈ 40 units in Lab 1.")
  ];

  M.flashcards = [
    { q: "Promise date depends on?", a: "ATP stock + next achievable cut-off + lane transit time (a high percentile, not the average)." },
    { q: "OMS vs WMS vs TMS?", a: "OMS: orders and promises. WMS: inside the warehouse. TMS: transport and carriers." },
    { q: "What sets a warehouse's throughput?", a: "Its slowest stage (the bottleneck). It moves as volume changes." },
    { q: "Volumetric weight formula?", a: "L × W × H / divisor (e.g. 5,000 for cm and kg). Billed weight = the higher of actual and volumetric." },
    { q: "What does a manifest do?", a: "Lists what should be on a vehicle so arrivals can be checked for shortages." },
    { q: "Why scan at every handoff?", a: "Chain of custody, live tracking and the event data behind every KPI." },
    { q: "OTIF definition choices?", a: "Order or line; first promise or re-promise; denominator includes all due orders; time zone." },
    { q: "Safety stock formula?", a: "z × σ(daily demand) × √(lead time days). Reorder point = demand × lead time + safety stock." },
    { q: "Main causes of failed attempts?", a: "Bad addresses and low geocode confidence, customer not available, COD refusals." },
    { q: "What is phantom stock and how is it found?", a: "System stock with no physical units; found by short picks and cycle counts." },
    { q: "VRP in one line?", a: "Assign and order stops for a fleet under capacity and time windows; solved with heuristics." }
  ];

  M.summary = [
    "Order systems promise, reserve and release; the warehouse and transport execute; scans record every handoff.",
    "A promise is ATP stock + the next achievable cut-off + lane transit time.",
    "Inside the warehouse: wave, pick (scan to confirm), pack (right carton, weight, label).",
    "Transport: carrier allocation, manifest, sort, line-haul, inbound check, routing, proof of delivery.",
    "The bottleneck sets throughput and moves with volume.",
    "Most promise failures start upstream: wrong stock records, late waves, missed cut-offs, bad addresses.",
    "OTIF needs a precise definition; attribute every miss to the first stage that slipped.",
    "Safety stock and reorder points keep ATP from running out; routing and address quality decide last-mile cost."
  ];

  M.cheatsheet = [
    "FLOW       order → promise → reserve → wave → pick → pack → manifest → sort → line-haul → station → route → OFD → POD",
    "SYSTEMS    OMS (orders, promise) · inventory (ATP) · WMS (warehouse) · TMS (transport) · rider app · control tower",
    "PROMISE    ATP + next achievable cut-off + p90 lane transit",
    "BOTTLENECK slowest stage sets throughput · queue grows at (arrivals − bottleneck rate)",
    "WEIGHT     volumetric = L×W×H / 5000 (cm, kg; E.G.) · bill the higher",
    "STOCK      SS = z·σ·√L (z 1.65 ≈ 95%) · ROP = d·L + SS",
    "OTIF       on time AND in full · vs first promise · all due orders in denominator",
    "LAST MILE  first-attempt rate · RTO · geocode confidence · ETA window accuracy"
  ];

  M.checklist = [
    { kind: "Explain", text: "the journey of an e-commerce order and the system that owns each step" },
    { kind: "Explain", text: "how a promise date is made and the three ways it usually breaks" },
    { kind: "Do", text: "find the bottleneck and queue growth from stage capacities" },
    { kind: "Do", text: "compute safety stock, reorder point, volumetric weight and OTIF (Lab 1)" },
    { kind: "Debug", text: "an OTIF number that looks too good, by checking its definition and denominator" },
    { kind: "Debug", text: "a sale-day collapse, by attributing misses to the first late stage" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Pack backlog misses the van' replay, the parcel was packed only six minutes late, but delivered a full day late. Why? And why would hiring more pickers not have helped?";

  M.whatChanged = "What changed: you followed one parcel through promise, reservation, wave, pick, pack, sort, line-haul, routing and delivery, and saw that every handoff is a scan that becomes data. Then you broke it three ways and saw that most broken promises start long before the rider: a wrong stock record, a late wave, a vague address.";

  M.progressNote = "PROGRESS NOTE · Logistics course\nDone: Module 1 (order journey, OMS/WMS/TMS, promise = ATP + cut-off + transit, bottlenecks, scans and OTIF, safety stock basics)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nMini-project 1: [three order timelines shared / not done]\nWeak spots: [fill in from quiz misses, or leave for me to fill]";

  M.next = { id: "m2", label: "Module 2", title: "Warehouse operations and the WMS",
    text: "We go inside the Dankuni warehouse for a full day: receiving and put-away, slotting fast movers, wave vs zone vs batch picking, pick-path maths, packing and dock scheduling, and labour planning for a sale. You will slot a small warehouse in a spreadsheet and see pick time fall.",
    how: "Take the 5-question quiz, send me your score, your teach-back and your Lab 1 output, then say \"next module\"." };

  M.compare = {
    bars: [
      { title: "Where the time goes for one next-day order",
        sub: "E.G. durations from this module's healthy flow, Saturday 11:02 to Sunday 14:20 (about 27 hours).",
        linear: { max: 72000000, ticks: ["0", "4 h", "8 h", "12 h", "16 h", "20 h"], fmt: window.COURSE.fmtDur },
        series: [["Elapsed time", "var(--c-req)"]],
        groups: [
          { label: "Order to wave release", values: [1680000], notes: ["waiting for the 11:30 wave"] },
          { label: "Pick, pack, sort, load", values: [8880000], notes: ["warehouse work and the wait for the van"] },
          { label: "Line-haul to station", values: [5820000], notes: ["35 km in city traffic"] },
          { label: "Overnight at the station", values: [62820000], notes: ["the biggest block: waiting for the morning route"] },
          { label: "Out for delivery to the door", values: [19080000], notes: ["stop 19 of 32"] }
        ],
        note: "Most of the elapsed time is waiting for scheduled departures, not moving. That is why cut-offs and schedules decide promises, and why quick commerce changes the network instead of driving faster." }
    ],
    grid: {
      title: "Which fix helps which failure",
      sub: "Fixes = removes it · Helps = reduces it · None = no effect.",
      lab: { Y: "Fixes", S: "Helps", P: "None" },
      layers: ["Phantom stock / short picks", "Missed cut-off", "Failed delivery attempt", "Promises that cannot be kept", "Late line-haul"],
      cols: ["Scan + cycle counts", "Wave release by cut-off", "Address validation", "Backlog-aware promise", "More riders", "p90 transit in promises"],
      cells: [
        ["Y", "P", "P", "S", "P", "P"],
        ["P", "Y", "P", "S", "P", "P"],
        ["P", "P", "Y", "P", "S", "P"],
        ["S", "S", "P", "Y", "P", "Y"],
        ["P", "P", "P", "S", "P", "Y"]
      ],
      note: "'More riders' only helps one row, and only partly. Most fixes are upstream and cheap: data accuracy, planning rules and forms."
    },
    tables: [
      { title: "The systems in one order's journey",
        head: ["System", "Owns", "Key data it creates", "Typical vendors (examples)"],
        rows: [
          ["OMS + promise engine", "Orders, promises, allocation", "order, promise date, chosen FC", "SAP, Oracle, Unicommerce, in-house"],
          ["Inventory service", "Stock by location", "on hand, reserved, ATP", "Part of OMS/WMS or ERP"],
          ["WMS", "Everything inside the warehouse", "waves, pick and pack events, bin stock", "SAP EWM, Manhattan, Blue Yonder, Increff"],
          ["TMS + routing", "Carriers, vehicles, routes", "manifests, AWBs, routes, freight cost", "Locus, FarEye, Shipsy, Oracle TMS"],
          ["Rider app", "Last-mile execution", "OFD, attempts, POD, GPS", "In-house or carrier apps"],
          ["Control tower / BI", "Visibility and KPIs", "timelines, OTIF, exceptions", "Power BI, Tableau, custom"]
        ] },
      { title: "Core logistics KPIs and their traps",
        head: ["KPI", "Definition", "Trap"],
        rows: [
          ["OTIF", "On time and in full ÷ orders due", "Measured against re-promised dates"],
          ["First-attempt delivery rate", "Delivered on first attempt ÷ attempted", "Excluding parcels never sent out"],
          ["RTO rate", "Returned to origin ÷ shipped", "Mixing customer returns with failed deliveries"],
          ["Cost per shipment", "All logistics cost ÷ shipments", "Ignoring returns and failed-attempt cost"],
          ["Inventory record accuracy", "Locations where system = physical ÷ counted", "Counting only easy bins"],
          ["Dock-to-stock time", "Receiving to available for sale", "Stock arriving but not sellable for days"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · Safety stock, a delivery route and OTIF in Python",
    time: "about 25 minutes · free · Python 3.8+ only, no installs",
    intro: "Three small scripts, each one an idea from this module: how much buffer stock keeps promises safe, how much a smarter stop order saves a rider, and how OTIF is lower than both of its parts.",
    steps: [
      { t: "1 · Safety stock and reorder point", body: "Save as stock.py and run. 40 units a day on average, standard deviation 12, supplier lead time 4 days, 95% service level.",
        code: "import math\nd, sd, L, z = 40, 12, 4, 1.65   # units/day, std dev/day, lead time days, 95% service\nss = z * sd * math.sqrt(L)\nrop = d * L + ss\nprint(f\"safety stock = {ss:.0f} units, reorder point = {rop:.0f} units\")",
        out: "safety stock = 40 units, reorder point = 200 units",
        fix: "Change L to 1 and run again: safety stock halves (√1 vs √4). Shorter lead times need less buffer." },
      { t: "2 · Predict before routing", body: "A rider starts at the station, visits 6 stops and returns. Write down: will visiting the nearest stop each time beat visiting them in alphabetical order, and by roughly how much?",
        code: "My prediction: alphabetical ≈ __ km, nearest-next ≈ __ km, saving ≈ __%",
        out: "(your note, keep it for chat)",
        fix: "No idea? Guess. The point is to compare your intuition with the result." },
      { t: "3 · Route the rider", body: "Save as route.py and run. Coordinates are in km on a simple grid.",
        code: "import math\nstops = {'HUB': (0, 0), 'A': (2, 6), 'B': (8, 1), 'C': (3, 2), 'D': (7, 7), 'E': (1, 9), 'F': (6, 3)}\ndef dist(p, q): return math.dist(stops[p], stops[q])\ndef length(route): return sum(dist(a, b) for a, b in zip(route, route[1:]))\nnaive = ['HUB', 'A', 'B', 'C', 'D', 'E', 'F', 'HUB']\nroute, left = ['HUB'], set(stops) - {'HUB'}\nwhile left:\n    nxt = min(left, key=lambda s: dist(route[-1], s)); route.append(nxt); left.remove(nxt)\nroute.append('HUB')\nprint('naive  ', '-'.join(naive), f'{length(naive):.1f} km')\nprint('nearest', '-'.join(route), f'{length(route):.1f} km')",
        out: "naive   HUB-A-B-C-D-E-F-HUB 46.5 km\nnearest HUB-C-F-B-D-A-E-HUB 33.0 km",
        fix: "math.dist needs Python 3.8+. On older Python use math.hypot(x1-x2, y1-y2)." },
      { t: "4 · OTIF from ten orders", body: "Save as otif.py and run. Each row: order, promised day, delivered day, qty ordered, qty delivered.",
        code: "orders = [  # (order, promised_day, delivered_day, qty_ordered, qty_delivered)\n ('O1',1,1,1,1),('O2',1,2,1,1),('O3',1,1,2,1),('O4',2,2,1,1),('O5',2,2,1,1),\n ('O6',2,3,1,1),('O7',1,1,1,1),('O8',3,3,1,1),('O9',3,3,1,0),('O10',2,2,1,1)]\non_time = [o for o in orders if o[2] <= o[1]]\nin_full = [o for o in orders if o[4] == o[3]]\notif = [o for o in orders if o[2] <= o[1] and o[4] == o[3]]\nprint(f\"on time {len(on_time)}/10 · in full {len(in_full)}/10 · OTIF {len(otif)}/10 = {100*len(otif)/len(orders):.0f}%\")",
        out: "on time 8/10 · in full 8/10 · OTIF 6/10 = 60%",
        fix: "If you get a different count, check the comparison: on time means delivered_day <= promised_day." },
      { t: "5 · Stretch", body: "In route.py, try a 2-opt improvement: reverse any segment of the route if it makes it shorter, and repeat until no change. Does it beat 33.0 km?",
        code: "def two_opt(r):\n    best = r[:]; improved = True\n    while improved:\n        improved = False\n        for i in range(1, len(best) - 2):\n            for j in range(i + 1, len(best) - 1):\n                new = best[:i] + best[i:j+1][::-1] + best[j+1:]\n                if length(new) < length(best) - 1e-9: best, improved = new, True\n    return best\nr2 = two_opt(route); print('2-opt  ', '-'.join(r2), f'{length(r2):.1f} km')",
        out: "(your result: compare with 33.0 km)",
        fix: "If it loops forever, check the 1e-9 tolerance is there." }
    ],
    done: "Send me in chat: your prediction from step 2, the outputs of steps 1, 3 and 4, your 2-opt result if you tried it, and one sentence on why OTIF (60%) is lower than both on-time (80%) and in-full (80%). I will review it as an operations analytics lead would."
  };

  M.quiz = { pass: 4, items: [
    { q: "An order is packed at 14:06 and the van left at 13:58. The next van is tomorrow 08:00. Which stage first ran late?",
      options: ["Line-haul", "The warehouse missed the cut-off (pack), likely because the wave was released late", "Last mile"], answer: 1,
      explain: "Attribute to the first stage that slipped. Later stages were on schedule; they just started a day late." },
    { q: "Pick 5,000/h, pack 3,500/h, sort 8,000/h. Orders arrive at 4,000/h. What happens?",
      options: ["Everything ships", "Packing is the bottleneck; a queue of about 500 parcels builds each hour before packing", "Sorting is the bottleneck"], answer: 1,
      explain: "Throughput = 3,500/h. Excess arrivals queue in front of the slowest stage." },
    { q: "A 40×30×10 cm parcel weighs 2 kg. Divisor 5,000. Billed weight?",
      options: ["2 kg", "2.4 kg", "12 kg"], answer: 1,
      explain: "40×30×10/5000 = 2.4 kg volumetric, higher than 2 kg actual, so 2.4 kg is billed." },
    { q: "Which is the best basis for a next-day promise on a lane?",
      options: ["Average transit time", "A high percentile (e.g. p90) of transit time plus the next achievable cut-off", "The fastest transit ever recorded"], answer: 1,
      explain: "Variance breaks promises. Promise on what you hit 9 times in 10, and include cut-offs." },
    { q: "OTIF looks great at 99% but complaints are rising. First thing to check?",
      options: ["Rider speed", "The metric's definition: which promise date and which orders are in the denominator", "Warehouse lighting"], answer: 1,
      explain: "Re-promised dates and excluded orders make OTIF look better than customers feel it." }
  ] };
})();
