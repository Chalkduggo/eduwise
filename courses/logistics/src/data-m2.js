/* ===== Logistics Module 2: Warehouse operations and the WMS ===== */
(function () {
  var C = window.COURSE;
  window.LGX = {
    S: function (n, from, to, type, ms, info, caption, why, deep, say, tip, decode) {
      var o = { n: n, from: from, to: to, type: type, ms: ms, info: info, caption: caption, why: why, deep: deep, say: say, tip: tip };
      if (decode) o.decode = decode; return o;
    },
    D: function (parts, raw) { return { parts: parts, raw: raw }; },
    F: function (k, v, note) { return { k: k, v: v, note: note, example: false }; },
    status: function (id, next) {
      C.roadmap.forEach(function (r) { if (r.status === "active") r.status = "done"; if (r.id === id) r.status = "active"; });
    }
  };
  var S = LGX.S, D = LGX.D, F = LGX.F;
  LGX.status("m2");

  C.modules.m2 = {
    id: "m2", label: "Module 2", duration: "about 40 minutes plus a 25-minute lab",
    title: "Warehouse operations and the WMS",
    subtitle: "A pallet of 600 streaming sticks arrives at Dankuni at 06:00 and 1,240 orders leave by 13:30: receiving, put-away, slotting, waves, picking, packing and the labour plan",
    scenario: "Monday 06:00, Dankuni fulfilment centre near Kolkata, on the morning of a sale. A supplier pallet of 12 cartons (ASN says 600 sticks) is at dock door D3. By 13:30 the same building must ship 1,240 orders, most of them for these sticks. You follow the pallet in (receive against the ASN, put away, slot), then the orders out (wave, pick, consolidate, pack, load), and finally ask how many pickers the plan needs. The warehouse management system, the WMS, makes every one of these decisions and records every scan.",
    fits: "Module 1 showed the warehouse as steps 3 to 6 of an order's journey. This module opens that box. Module 3 (inventory and forecasting) decides how much stock should be here, Module 4 (transport) takes over at the outbound dock, and Module 6 (tracking and event data) is about the scans you meet here.",
    whyDefault: "A warehouse is where promise dates are won or lost. Walking is about half of a picker's day, so where an item sits and how orders are grouped matter more than how fast people move. And the WMS only knows what has been scanned: every error at receiving becomes a broken promise a week later.",
    goal: [
      "Follow a pallet through receiving, put-away and slotting, and say what the WMS decides at each step",
      "Compare single-order, batch (wave) and zone picking, and explain why wave size has diminishing returns",
      "Explain ABC slotting and replenishment, and why a fast mover belongs near the dock",
      "Turn a daily unit target into a number of pickers, with a peak allowance"
    ],
    essential: [
      ["Essential", "Receiving is a count against the ASN: what you scan is what the system will promise. Damaged goods go to a hold status, not to available stock"],
      ["Essential", "Put-away is directed by the WMS: it chooses the bin, the picker scans bin and item to confirm"],
      ["Essential", "Slotting puts fast movers in the bins nearest the dock; walking distance is the biggest controllable cost in picking"],
      ["Essential", "Batching orders into waves (and zones) cuts walking per line, with diminishing returns once a wave touches most bins"],
      ["Essential", "Pick face versus reserve: a small pick face near the dock is refilled from reserve racks by replenishment tasks"],
      ["Good to know", "Cartonisation chooses the smallest carton that fits; a bigger carton costs freight and filler"],
      ["Good to know", "Dock scheduling sets appointment slots so trucks do not queue; outbound cut-offs drive the wave plan backwards"],
      ["Optional now", "Automation (AS/RS, goods-to-person robots, sorters) changes the walking but not the logic of slotting and waves"]
    ],
    preCheck: [
      { q: "A pallet arrives with an ASN of 600 units, you count 550 good and 50 damaged. How much should the WMS show as available?", options: ["600, because the ASN said so", "550, with the 50 on a quality-hold status", "Zero until the supplier replies"], answer: 1, explain: "Available stock is what you counted and accepted. The damaged units are real but not sellable: record them in a hold status so the supplier can be claimed against." },
      { q: "Two stickers are slotted: the best seller 60 m from the dock and a slow seller next to it. What is the likely effect?", options: ["No effect, picking is by barcode", "More walking per pick line, so fewer lines per picker-hour", "Fewer errors"], answer: 1, explain: "Walking dominates picking time. The item picked most often should sit where the walk is shortest." },
      { q: "Does picking 50 orders in one wave always make each picker twice as productive as 25?", options: ["Yes, linear", "No, returns diminish once the tour already visits most bins", "Only on weekends"], answer: 1, explain: "A tour cannot be shorter than visiting each needed bin once. Beyond that, a bigger wave adds delay and consolidation work, not savings." }
    ],
    analogy: { text: "A warehouse is a kitchen's pantry run by a very strict head chef. Deliveries are checked against the order sheet before anything goes on a shelf. The things used in every dish sit at arm's reach, the rare spices at the back. Several orders are cooked in one pass when ingredients overlap, and the pass sheet is printed by the chef, not by the cooks. If the pantry list says there are six eggs and the shelf is empty, dinner is late.",
      breaksWhen: "A pantry has one cook. A warehouse has dozens of pickers moving at the same time, with replenishment, packing and loading all competing for the same aisles, so queues and congestion appear. The model also hides labour: the plan needs people in the right numbers at the right hour." },
    overview: {
      simple: "A warehouse takes goods in, stores them where they can be found fast, and sends the right items out in the right order. The WMS (warehouse management system) is the brain: it tells receivers what to expect, tells put-away staff which bin to use, groups orders into waves, tells pickers where to walk, and records every scan. Most of the cost is people walking, so the main tricks are putting fast items near the dock, picking several orders in one walk, and planning how many people you need.",
      detailed: "Inbound: a dock appointment, an ASN (advance shipping notice), receiving against it with a count and quality check, a GRN (goods receipt note) that makes stock available, then directed put-away to a pick face or reserve bin. Storage: slotting assigns SKUs to bins by velocity (ABC), cube and weight; replenishment moves stock from reserve to pick face when the face drops below a minimum. Outbound: the WMS releases waves by cut-off and priority, builds pick tasks (single-order, batch with a put wall, or zone with consolidation), confirms by scan, and passes orders to pack where cartonisation chooses the box and a label is printed. Labour planning converts volume into pickers using a realistic units-per-hour rate with a utilisation factor and a peak margin.",
      interview: "Walk one pallet in and one order out and name the system decision at each step. Know the three picking methods and when each fits (small orders and fast movers: batch with a put wall; large orders over a big building: zone). Explain ABC slotting with a number (for example two thirds less walking), the diminishing returns of wave size, and the labour formula. Mention inventory record accuracy: the WMS is only as good as its scans."
    },
    tradeoffs: [
      "Batch picking vs single-order picking: batching cuts walking but adds a sorting step (put wall) and delays the first order out",
      "Zone picking vs wave picking: zones keep pickers in one area (less congestion, less learning) but need consolidation; waves keep one picker per tour but congest aisles",
      "Dense reserve vs open pick face: dense storage saves space but costs travel and replenishment; a bigger pick face costs space but cuts replenishment",
      "Dedicated slots vs dynamic slotting: dedicated bins are easy to learn; dynamic slotting adapts to demand but moves stock around",
      "Planning for average vs peak labour: planning for the average leaves sale days short; planning for the peak leaves people idle most of the year (use flexible and temporary labour)"
    ],
    facts: {
      problem: "Goods must be received accurately, stored findably and picked quickly, at a cost per order the business can afford, with a clear cut-off for every dispatch.",
      useWhen: "Any time you need to explain why promises slip, how a sale-day plan is made, or how slotting and wave size change cost. Think 'where does the item sit, how many orders per walk, how many people?'",
      avoidWhen: "Do not buy automation to fix a slotting or accuracy problem, and do not size labour on an average day when your promise depends on the peak.",
      numbers: "E.G. this scene: 60 bins, 200 orders, 424 lines. ABC slotting cut walking by 66% (9,395 m to 3,214 m); a wave of 25 orders walks 0.8 m per line versus 7.6 m for single orders. 9,600 units a day at 70 units per hour needs 21 pickers, 25 on a +20% peak day.",
      tools: "WMS (SAP EWM, Manhattan, Blue Yonder, Increff, Unicommerce and others), RF handhelds and barcode scanners, put walls, pick-to-light, conveyor sorters, labour management systems.",
      failsHow: "Counting against the ASN and trusting it, fast movers slotted far from the dock, empty pick faces because replenishment is late, waves that miss the carrier cut-off, and labour plans built on an average day."
    },
    layers: { cust: ["dock", "ship"], orders: ["rf", "wms", "labour"], fc: ["put", "bins", "wave", "picker", "pack"], move: ["ship"], tower: ["labour"] },
    seqOrder: ["dock", "rf", "wms", "put", "bins", "wave", "picker", "pack", "ship", "labour"],
    zones: [
      { id: "inz", x: 12, y: 18, w: 150, h: 470, label: "INBOUND", cls: "az" },
      { id: "stz", x: 172, y: 18, w: 330, h: 470, label: "WAREHOUSE · DANKUNI", cls: "region" },
      { id: "outz", x: 512, y: 18, w: 356, h: 470, label: "OUTBOUND + PLAN", cls: "az" }
    ],
    nodes: [
      { id: "dock", kind: "truck", label: "Inbound dock D3", short: "Dock D3", sub: "ASN 600 units", x: 87, y: 110 },
      { id: "rf", kind: "phone", label: "Receiving scan", short: "Receive", sub: "count + QC", x: 87, y: 330 },
      { id: "wms", kind: "gateway", label: "WMS", short: "WMS", sub: "decides + records", x: 250, y: 100 },
      { id: "put", kind: "phone", label: "Put-away", short: "Put-away", sub: "scan bin + item", x: 250, y: 260 },
      { id: "bins", kind: "cylinder", label: "Bins and racks", short: "Bins", sub: "face A-02-01 · reserve R-07", x: 420, y: 260 },
      { id: "wave", kind: "chip", label: "Wave planner", short: "Wave", sub: "1,240 orders", x: 420, y: 100 },
      { id: "picker", kind: "person", label: "Pickers", short: "Pickers", sub: "RF + cart", x: 420, y: 420 },
      { id: "pack", kind: "tray", label: "Pack station", short: "Pack", sub: "carton + label", x: 610, y: 260 },
      { id: "ship", kind: "truck", label: "Outbound dock D7", short: "Dock D7", sub: "cut-off 13:30", x: 770, y: 260 },
      { id: "labour", kind: "chart", label: "Labour plan", short: "Labour", sub: "21 pickers, 25 peak", x: 700, y: 100 }
    ],
    links: [
      { from: "dock", to: "rf" }, { from: "rf", to: "wms" }, { from: "wms", to: "put" }, { from: "put", to: "bins" }, { from: "wms", to: "wave" },
      { from: "wave", to: "picker" }, { from: "picker", to: "bins" }, { from: "bins", to: "put" }, { from: "picker", to: "pack" }, { from: "pack", to: "ship" },
      { from: "labour", to: "wms" }
    ],
    infoAt: [14, 508],
    load: { min: 200, max: 20000, start: 50, unit: "orders per hour through the building" },
    loadModel: function (n, f) {
      var id = f.id, use = {};
      var picks = id === "slotting" ? 191 : 283;       /* E.G. lines per picker-hour: random slotting vs ABC with wave of 25 */
      var pickers = n * 2.1 / picks;                    /* about 2.1 lines per order */
      use.picker = Math.min(1, pickers / 60); use.wave = Math.min(1, n / 25000); use.wms = Math.min(1, n / 40000);
      use.put = Math.min(1, n / 9000); use.bins = Math.min(1, n / 12000); use.pack = Math.min(1, n / 5000); use.rf = Math.min(1, n / 20000); use.dock = Math.min(1, n / 7000); use.ship = Math.min(1, n / 6000); use.labour = 0.05;
      var head = n.toLocaleString("en-IN") + " ORDERS/H · E.G. " + Math.ceil(pickers) + " PICKERS";
      if (id === "slotting") return { use: use, ok: false, line1: head + " · FAST MOVERS FAR AWAY", line2: "Same orders, but each line costs about 7.6 m of walking instead of 0.8 m, so you need about 48% more pickers for the same output. Re-slotting is cheaper than hiring." };
      if (id === "blind") return { use: use, ok: false, line1: head + " · COUNTED BY THE ASN", line2: "Volume does not cause this. 50 damaged units were counted as sellable, so 50 orders will be promised stock that does not exist." };
      if (id === "replen") return { use: use, ok: false, line1: head + " · PICK FACE EMPTY", line2: "At higher volume the face empties sooner. Pickers stand waiting, and replenishment must be triggered by a minimum level, not by the empty bin." };
      return { use: use, ok: pickers < 60, line1: head, line2: pickers < 25 ? "E.G. comfortable. The building has room; watch dock appointments before labour." : pickers < 50 ? "E.G. busy. Congestion in the golden zone aisles starts to cost more than walking: zone picking helps." : "E.G. at the limit. Add shifts or a second building before adding pickers into the same aisles." };
    },
    steps: [
      S(1, "dock", "rf", "req", 1800000, "Dock D3 · pallet of 12 cartons · ASN 600 units · count 550 good + 50 damaged (1 carton crushed)",
        "The truck backs onto door D3 at the booked 06:00 slot. A receiver scans each carton against the ASN. Eleven cartons are fine; one is crushed, so its 50 units go to a quality-hold lane.",
        "Receiving is the only moment the system learns the truth about what arrived. Every promise the building makes later depends on this count.",
        "The ASN is the supplier's claim; the count is yours. Differences become a discrepancy report and a claim against the supplier. Blind receiving (counting without seeing the ASN quantity) removes the temptation to confirm instead of count. Damaged goods are not 'lost': they are a status, with a photo and a cause.",
        "I count against the ASN, send damage to a hold status and raise a discrepancy.",
        "Receive: count, don't trust the ASN.",
        D([{ name: "Receipt", share: 100, fields: [F("ASN", "600 units", "Supplier's claim"), F("Counted good", "550", "Available"), F("Damaged", "50 (1 carton)", "Quality hold, claim raised"), F("Variance", "−50", "Reported the same day")] }], "carton | units | status\n1-11   | 550   | OK\n12     | 50    | DAMAGED (crushed)\nASN 600 · received 550 · hold 50")),
      S(2, "rf", "wms", "resp", 60000, "GRN created · 550 available · 50 on quality hold · available-to-promise +550",
        "The scanner posts the goods receipt. The WMS makes 550 units available to sell and puts 50 on hold. The order system's promise engine can now promise these units.",
        "Only after the GRN does stock count as sellable. A receipt posted too late delays promises; a receipt posted too early oversells.",
        "The GRN updates on-hand quantity by status (available, hold, in transit). The order system reserves from available only. Posting the receipt before the goods are physically in a bin is common practice (receipt then put-away), which is why the put-away must follow within hours.",
        "The GRN moves 550 to available and 50 to hold; the promise engine sees only available.",
        "GRN: stock becomes sellable.",
        D([{ name: "Stock status", share: 100, fields: [F("On hand", "550", "At the dock, not yet in a bin"), F("Hold", "50", "Not promised"), F("Available to promise", "+550", "Orders can now reserve it")] }], "SKU STK-4K-01 · KOL-DK1\navailable +550 · hold +50")),
      S(3, "wms", "put", "req", 120000, "Directed put-away · fast mover → pick face A-02-01 (2 m from dock) · overflow → reserve R-07-02",
        "The WMS chooses where each carton goes. This SKU is an 'A' item, so the first 400 units go to pick face A-02-01, nearest the dock. The remaining 150 go to a reserve rack.",
        "Directed put-away stops people dropping goods wherever there is a gap. Slotting is decided here, once, and pays off on every later pick.",
        "Slotting rules combine velocity (ABC), cube and weight (heavy low, light high), compatibility (batteries away from open food) and the size of the pick face. A pick face holds a few days of demand; the rest sits in dense reserve and is moved to the face by replenishment tasks.",
        "Put-away is directed: fast movers to the pick face near the dock, the rest to reserve.",
        "Slot the fast mover near the dock.",
        D([{ name: "Slotting", share: 100, fields: [F("Pick face", "A-02-01 · capacity 400", "2 m from dock, waist height"), F("Reserve", "R-07-02 · 150", "Overflow, dense rack"), F("Rule", "velocity A + cube small", "Why this bin")] }], "put-away task\nSTK-4K-01 400 → A-02-01 (pick face)\nSTK-4K-01 150 → R-07-02 (reserve)")),
      S(4, "put", "bins", "write", 1500000, "Scan bin A-02-01 ✓ · scan item ✓ · qty 400 · bin count 400 · reserve R-07-02 150",
        "The putter scans the bin label, then the item barcode, then confirms the quantity. Two scans make it nearly impossible to put the wrong item in the wrong bin without the system noticing.",
        "The WMS knows the stock is in the bin only when both scans agree. This is what keeps the record accurate.",
        "Scan-to-confirm is the main defence against phantom stock. Inventory record accuracy (share of bins where system equals physical) is a headline warehouse KPI; 99%+ is typical in well-run sites. Cycle counts, triggered by exceptions and by value, correct the rest.",
        "Put-away is two scans: bin and item. Without them the system's stock is a guess.",
        "Two scans: bin, then item."),
      S(5, "wms", "wave", "req", 600000, "11:30 wave W-1130 · 1,240 orders · 2,630 lines · batches of 25 orders · cut-off 13:30",
        "At 11:30 the wave planner takes the open orders, sorts them by promise date and carrier cut-off, and groups them into batches of 25 so each picker walks once for many orders.",
        "A wave is a decision about when and in what bundles orders are released. It balances walking cost against the delay to the first order.",
        "Wave planning works backwards from the cut-off: trucks leave at 13:30, so pick must finish by 12:30, pack by 13:15. Release too early and pickers idle later; too late and the cut-off is missed. Batch size trades walking for a longer wait: the lab shows walking per line falls from 7.6 m (single order) to 0.8 m (25 orders).",
        "Waves are planned backwards from the cut-off, and batching trades walking against delay.",
        "Plan backwards from the cut-off.",
        D([{ name: "Wave", share: 100, fields: [F("Orders", "1,240", "Released together"), F("Batch", "25 orders per pick tour", "Put wall sorts them after"), F("Cut-off", "13:30 at D7", "Everything is planned back from here")] }], "wave W-1130\n1,240 orders · 2,630 lines · 50 batches\nrelease 11:30 · pick done 12:30 · pack done 13:15 · load 13:30")),
      S(6, "wave", "picker", "req", 900000, "Pick tasks to 25 pickers · batch of 25 orders · walking 0.8 m per line (vs 7.6 m single-order) · 283 lines per picker-hour",
        "Each picker gets a cart with 25 tote slots and a route through the bins. One walk fills 25 orders. Walking per line drops from 7.6 m to 0.8 m, and each picker handles about 283 lines an hour.",
        "Batching is the biggest lever on productivity after slotting. The size is limited by cart capacity and by the pace of the sorting step afterwards.",
        "The tour is sorted by aisle (an S-shaped walk) so that no aisle is entered twice. In the lab, going from 1 to 10 orders per wave cuts walking by about 78%, but 10 to 50 only saves about 0.4 m per line more: a tour can never be shorter than visiting each needed bin once.",
        "Batching shortens walking per line, with diminishing returns once a tour visits most bins.",
        "Bigger waves: less walking, with diminishing returns.",
        D([{ name: "Walking per line", share: 100, fields: [F("Single order", "7.6 m", "191 lines per picker-hour"), F("Batch of 10", "1.6 m", "267 lines/h"), F("Batch of 25", "0.8 m", "283 lines/h"), F("Batch of 50", "0.4 m", "Bins are all visited anyway")] }], "orders per wave | m per line | lines per picker-hour\n1  | 7.6 | 191\n10 | 1.6 | 267\n25 | 0.8 | 283")),
      S(7, "picker", "bins", "hit", 20000, "Scan bin A-02-01 ✓ · scan item ✓ · pick 64 units for 25 orders · face 142 → 78 (min 80) → replenishment task",
        "The picker scans each bin and item, takes 64 units for the 25 orders, and the face drops from 142 to 78, below its minimum of 80. That automatically creates a replenishment task from reserve.",
        "Replenishment keeps the pick face stocked before it empties. An empty face is a short pick and a stopped picker.",
        "Min-max replenishment: when face quantity drops below min (about half a day of demand), the WMS tasks a forklift to bring a case or pallet from reserve to refill to max. If replenishment waits for the bin to be empty, pickers stand idle and orders are delayed.",
        "A minimum level triggers replenishment before the bin is empty.",
        "Replenish on minimum, not on empty."),
      S(8, "bins", "put", "write", 480000, "Replenishment R-07-02 → A-02-01 · 150 units moved · face 228 · reserve 0 · forklift task closed",
        "A forklift driver takes the 150 units from reserve to the face. The WMS updates both bins. The next batch of pickers finds stock where they expect it.",
        "Replenishment is the hidden labour that makes picking fast. It should be planned like picking, not treated as an afterthought.",
        "Fast movers may need replenishment several times a shift; the right-sized face reduces trips. Priority rules put replenishment ahead of the next wave. Track 'short picks due to empty face' as a KPI.",
        "Replenishment is planned work with its own tasks and its own KPI.",
        "Plan replenishment like picking."),
      S(9, "picker", "pack", "write", 600000, "Put wall · 25 totes sorted into 25 orders · carton S2 (20×15×8 cm) · 0.42 kg · label printed · AWB 7701 4432 9981",
        "At the put wall the batch is split back into single orders. Each order goes to a pack station, where the WMS has already chosen the smallest carton that fits, prints the label and the air waybill.",
        "Cartonisation and the label close the loop: the item is now a shipment that the transport system can plan.",
        "A smaller carton lowers freight cost (volumetric weight) and filler cost; a carton too small damages goods. Cartonisation uses item dimensions in the WMS master data, so wrong dimensions mean wrong cartons. The scan at pack is also the last chance to catch a wrong item.",
        "Cartonisation picks the smallest safe carton from master data, and the pack scan is the last check.",
        "Smallest safe carton; last check at pack."),
      S(10, "pack", "ship", "write", 2400000, "Manifest M-1400 · 1,240 parcels loaded at D7 · van departs 13:28 · cut-off 13:30 ✓",
        "Parcels are sorted by route and loaded at dock D7. The manifest is scanned against the load; the van leaves two minutes before the cut-off.",
        "The cut-off is what the promise was built on. Every earlier decision (wave release, batch size, labour) was chosen to make this minute.",
        "Dock scheduling for outbound mirrors inbound: appointment slots for carriers, load sequence by route, and a manifest check. A missed cut-off pushes the whole wave to the next dispatch and the promise for every parcel in it.",
        "The outbound dock closes the loop; the manifest scan hands the parcels to transport.",
        "Manifest scan hands over to transport."),
      S(11, "labour", "wms", "hit", 1200000, "Labour plan · 9,600 units/day ÷ (70 units/h × 8 h × 85% productive = 476) = 21 pickers · +20% sale peak = 25",
        "The planner turns volume into people: 9,600 units a day at 70 units an hour per picker (including breaks and non-pick work) needs 21 pickers, and a +20% sale day needs 25.",
        "Labour is the largest warehouse cost. A plan built on an average day will fail on the day that matters.",
        "The rate 70 units per hour is a planning rate that includes walking to pack, replenishment, breaks and training; the lab's pure pick rate (200 to 280 lines an hour) is higher. Utilisation (85% productive) accounts for shift start, handovers and waiting. Peaks are covered by flexible labour, overtime and shift staggering.",
        "Labour = volume divided by realistic rate times hours times utilisation, with a peak margin.",
        "Plan labour for the peak, with a flexible tail.",
        D([{ name: "Calculation", share: 100, fields: [F("Per picker", "70 × 8 × 0.85 = 476 units", "Planning rate, not the pick rate"), F("Average day", "9,600 / 476 = 21", "Round up"), F("Sale peak", "11,520 / 476 = 25", "+20%")] }], "pickers = ceil(units / (rate × hours × utilisation))\n= ceil(9600 / 476) = 21 · peak ceil(11520 / 476) = 25"))
    ],
    failures: [
      { id: "none", label: "Healthy (slotted, batched, counted)", note: "" },
      { id: "slotting", label: "Fast movers slotted far from the dock", killNodes: ["bins"],
        note: "The best-selling sticks were put wherever there was a free bin, 40 m from the dock, while slow items sit next to it. Every pick line now costs a long walk. The WMS works; the slotting does not.",
        fix: "Fix: re-slot by velocity (ABC), moving the top fast movers to the golden zone near the dock, and review it every quarter or before a sale. In the lab, ABC slotting cut walking by 66% with no new people.",
        patch: {
          "3": { type: "fail", ms: 120000, info: "Put-away by free bin · A item to R-12-09 (40 m from dock)", caption: "The WMS has no velocity rule here, so the fast mover goes to the first free reserve bin, 40 m from the dock.", why: "Slotting is a decision made once at put-away and paid for on every pick." },
          "6": { type: "fail", ms: 900000, info: "Random slotting · 7.6 m per line · 191 lines per picker-hour (vs 283 slotted)", caption: "With the fast movers far away, a picker walks about 7.6 m per line instead of 0.8 m and does 191 lines an hour instead of 283.", why: "About a third fewer lines per picker-hour means about 48% more pickers for the same orders.",
            decode: D([{ name: "Effect", share: 100, fields: [F("Walking, single order", "9,395 m vs 3,214 m", "Random vs ABC, 200 orders"), F("Lines per picker-hour", "191 vs 283", "Wave of 25"), F("Pickers needed", "+48%", "Same volume")] }], "random slotting 9,395 m · ABC slotting 3,214 m (−66%)") },
          "10": { type: "fail", ms: 2400000, info: "Pick completes at 13:05 instead of 12:30 · pack backlog · van leaves 13:52 · cut-off 13:30 missed", caption: "Pickers finish 35 minutes late, packing backs up, and the van misses the cut-off.", why: "The cut-off is the only thing the customer sees: it turns a slotting problem into broken promises." },
          "11": { type: "fail", ms: 1200000, info: "Labour plan needs 31 pickers for 9,600 units at the slow pick rate · 25 rostered", caption: "The plan was built on the faster pick rate. At the real rate the building needs 31 pickers, and only 25 are rostered.", why: "Bad slotting hides inside labour numbers until a peak day." }
        } },
      { id: "blind", label: "Receiving trusts the ASN", killNodes: ["rf"],
        note: "The receiver confirms the ASN without opening the cartons. The crushed carton is never found, so the WMS shows 600 sellable units and the order system promises them all.",
        fix: "Fix: count against the ASN (or blind-receive), inspect on arrival, hold damaged goods, and run a cycle count on received SKUs within a day. Track receiving accuracy and supplier variance.",
        patch: {
          "1": { type: "fail", ms: 1800000, info: "ASN 600 confirmed without counting · crushed carton not found · system 600", caption: "The receiver ticks 'received in full'. The crushed carton, with 50 broken units, goes to a bin like the rest.", why: "A confirmation is not a count. The system now believes a number nobody checked." },
          "2": { type: "fail", ms: 60000, info: "GRN 600 available · 0 on hold · promise engine sees +600", caption: "The WMS makes 600 units available. 50 of them are broken, and the promise engine will sell them.", why: "Every unit that is wrong in the system becomes a customer promise." },
          "7": { type: "fail", ms: 20000, info: "Short pick · system shows 50 more usable units than the bin holds · last 50 orders cannot be filled", caption: "The last pickers find the bin empty of good units. Fifty orders are short and have to be cancelled or delayed.", why: "A receiving mistake surfaces as a failed pick days later, far from where it happened." }
        } },
      { id: "replen", label: "Replenishment waits for an empty bin", killNodes: ["put"],
        note: "Replenishment is triggered only when someone reports the pick face empty. During the wave the face runs out and 25 pickers have no stock to pick from.",
        fix: "Fix: min-max triggers (replenish when the face falls below its minimum, sized to half a day), a larger face for the top 20 SKUs, and priority for replenishment tasks before wave release.",
        patch: {
          "7": { type: "fail", ms: 20000, info: "Face A-02-01 reaches 0 at 12:04 · 25 pickers waiting · replenishment task created only on empty", caption: "The face empties in the middle of the wave. Pickers stand waiting while a forklift is called.", why: "Waiting pickers are the most expensive idle time in the building." },
          "8": { type: "fail", ms: 1500000, info: "Forklift arrives 25 min after the empty report · wave delayed 25 min", caption: "The forklift takes 25 minutes. The wave is delayed by the same amount.", why: "A trigger that waits for the problem makes the problem a delay." },
          "10": { type: "fail", ms: 2400000, info: "Van leaves 13:48 · cut-off 13:30 missed by 18 min", caption: "The 25-minute delay pushes the load past the cut-off.", why: "Small delays upstream become missed cut-offs at the dock." }
        } }
    ],
    practice: [
      { level: "Easy", task: "A pallet's ASN says 600 sticks. You count 550 good and 50 damaged. How many units go to available stock, how many to hold, and which document records the difference?", hint1: "Available is what you counted and accepted.", hint2: "The difference with the ASN is a discrepancy.", solution: "550 available, 50 on quality hold. The discrepancy report (and a claim against the supplier) records the 50 difference between 600 and 550 received good.", why: "Only counted, accepted goods are sellable." },
      { level: "Easy", task: "Which picking method fits: (a) many small orders of 1 to 3 lines, high volume; (b) a huge building with 40 aisles and big orders; (c) a single VIP order due in 20 minutes?", hint1: "Think about walking per line and about consolidation cost.", hint2: "Urgent orders may break the batching rule.", solution: "(a) Batch (wave) picking with a put wall. (b) Zone picking with consolidation. (c) Single-order picking, because the wait for a batch would break the promise.", why: "Match the method to order profile and urgency." },
      { level: "Medium", task: "Using the lab: single-order picking walks 7.6 m per line, wave of 25 walks 0.8 m. A picker walks at 1.1 m/s and spends 12 s per pick. Compute the lines per hour for each.", hint1: "Seconds per line = metres / 1.1 + 12.", hint2: "Lines per hour = 3,600 / seconds per line.", solution: "Single: 7.6 / 1.1 = 6.9 s walking + 12 = 18.9 s → 190 lines/h. Wave of 25: 0.8 / 1.1 = 0.7 s + 12 = 12.7 s → 283 lines/h.", why: "Walking is the controllable part; the 12 seconds of picking stays." },
      { level: "Medium", task: "Orders are forecast at 14,400 units on a sale day. Planning rate is 70 units/h, 8 h shift, 85% utilisation. How many pickers? What if the forecast is 20% too low?", hint1: "Per picker = 70 × 8 × 0.85.", hint2: "A 20% error means 17,280 units.", solution: "Per picker 476 units. 14,400 / 476 = 30.3, so 31 pickers. At 17,280 units it needs 36.3, so 37. A 20% forecast error is six more people: keep a flexible pool.", why: "Plan labour with a range, not a point." },
      { level: "Hard", task: "The pick face holds 400 units, demand is 800 a day over 16 hours, and replenishment takes about 40 minutes from request to refilled. Choose a minimum so the face never runs out, and say what happens if you set it at 20.", hint1: "Demand per hour = 50.", hint2: "Minimum must cover demand during the replenishment time plus a margin.", solution: "50 units/h × 40 min = about 33 units during replenishment; add a safety margin, say 50% = 50, so minimum about 50 (the scene uses 80 for a faster-selling SKU). At minimum 20 the face empties 13 minutes into the refill and pickers wait.", why: "Minimum = demand during replenishment time plus margin." },
      { level: "Hard", task: "Interview: 'Our pickers walk too much. List five levers, in order of expected impact, and say how you would measure each.'", hint1: "Think of slotting, batching, zones, layout and replenishment.", hint2: "Use metres per line and lines per picker-hour.", solution: "1 Re-slot by velocity (m per line, ABC share near dock). 2 Batch orders (m per line by wave size). 3 Zone or pick-and-pass in a large building (travel per picker). 4 Layout and pick-path (aisle design, S-shape). 5 Replenishment before the wave (short picks due to empty face). Measure walking per line and lines per picker-hour before and after.", why: "Show the order of the levers and the metric for each." }
    ],
    mistakes: [
      { m: "Confirming receipts against the ASN without counting", fix: "Count, hold damage as a status, raise a discrepancy, and cycle-count received SKUs within a day." },
      { m: "Slotting by free space instead of by velocity", fix: "Slot A items nearest the dock and review the ABC list before every major sale." },
      { m: "Releasing the wave when the cut-off is too close", fix: "Plan backwards from the dock cut-off: load, pack, pick, then release." },
      { m: "Replenishing only when a bin is empty", fix: "Use min-max triggers and plan replenishment tasks as work." },
      { m: "Using the pure pick rate for the labour plan", fix: "Use a planning rate that includes breaks, replenishment and walking to pack, with a utilisation factor." },
      { m: "Planning labour for the average day", fix: "Add a peak margin and a flexible pool of staff." },
      { m: "Believing more automation fixes bad data", fix: "Fix master data (dimensions, bins, SKUs) and scan discipline first." },
      { m: "Not tracking inventory record accuracy", fix: "Measure bins where system equals physical and fix the causes, not the counts." }
    ],
    daily: [
      { p: "The sale-day cut-off was missed again.", fix: "Plan backwards from the cut-off, check pick rate in the lab against the plan, and release the wave earlier or add pickers." },
      { p: "Picking productivity fell after a layout change.", fix: "Check slotting (fast movers moved?), wave size and congestion in the golden zone." },
      { p: "Short picks keep happening on one SKU.", fix: "Compare WMS stock with a physical count, review receiving and put-away scans, and check replenishment timing." }
    ],
    spoken60: "I follow a pallet in and an order out. In: count against the ASN, hold damage, post the GRN, directed put-away to a pick face near the dock for fast movers, two scans to confirm. Out: plan waves backwards from the cut-off, batch orders so each tour serves many orders, replenish on a minimum not on empty, cartonise from master data, and scan the manifest. Labour is volume divided by realistic units per hour times hours times utilisation, with a peak margin. Walking is the cost I attack first: slotting and batching.",
    interview: [
      { q: "Walk me through what happens from the moment a pallet arrives until the stock can be sold.", a: "Dock appointment, receive against the ASN with a count and quality check, damaged goods to hold, GRN posted so the stock becomes available, directed put-away to the pick face or reserve with bin and item scans, and the order system can then promise it.", followUp: "What if the count is lower than the ASN?", trap: "Trap: saying 'it is sellable when the truck arrives'." },
      { q: "What is slotting and why does it matter?", a: "Assigning SKUs to bins using velocity, cube and weight. Fast movers go near the dock because walking is about half of picking time. In a small simulation, ABC slotting cut walking by about two thirds.", followUp: "How often would you re-slot?", trap: "Trap: slotting only by size." },
      { q: "Compare batch, zone and wave picking.", a: "Single-order picking is simple but walks a lot. Batch picking serves many orders per tour and needs sorting after. Zone picking keeps pickers in one area and needs consolidation. A wave is a release of a group of orders at once, usually with a cut-off, and can use batch or zone inside it.", followUp: "Which for a quick-commerce dark store?", trap: "Trap: treating wave and batch as the same thing." },
      { q: "How do you decide how many pickers to roster?", a: "Units divided by (planning rate × hours × utilisation), rounded up, with a peak margin, using a realistic rate that includes non-pick work.", followUp: "What if the forecast is wrong by 20%?", trap: "Trap: using the pure pick rate." }
    ],
    glossary: [
      { term: "WMS", plain: "The software that runs the building: receiving, bins, waves, picking, packing.", formal: "Warehouse management system: directs and records every inventory movement inside a warehouse.", example: "Chooses bin A-02-01 for the sticks (step 3)." },
      { term: "ASN", plain: "A supplier's message saying what is in the truck.", formal: "Advance shipping notice: expected contents of an inbound delivery.", example: "600 units (step 1)." },
      { term: "GRN", plain: "The receipt that makes counted goods sellable.", formal: "Goods receipt note: posts received quantity to on-hand stock.", example: "550 available, 50 on hold (step 2)." },
      { term: "Put-away", plain: "Moving received goods into their bins.", formal: "Directed movement from the dock to a storage location, confirmed by scans.", example: "400 to the pick face, 150 to reserve." },
      { term: "Slotting", plain: "Deciding which item lives in which bin.", formal: "Assigning SKUs to locations by velocity, cube, weight and compatibility.", example: "Fast mover 2 m from the dock." },
      { term: "Pick face", plain: "The small bin pickers take from.", formal: "A storage location sized for a few days' demand, refilled from reserve.", example: "A-02-01 holds 400." },
      { term: "Replenishment", plain: "Refilling the pick face from reserve.", formal: "A task triggered when face quantity falls below min, up to max.", example: "150 units moved (step 8)." },
      { term: "Wave", plain: "A group of orders released to the floor together.", formal: "A batch of orders released by cut-off and priority.", example: "W-1130, 1,240 orders." },
      { term: "Put wall", plain: "A shelf where batched items are sorted back into orders.", formal: "A sortation area with one slot per order for batch-picked items.", example: "25 totes into 25 orders (step 9)." },
      { term: "Cartonisation", plain: "Choosing the smallest box that fits.", formal: "Selecting the carton from item dimensions and weights.", example: "Carton S2." },
      { term: "Cut-off", plain: "The latest time a parcel can be loaded for a dispatch.", formal: "The carrier or van departure deadline that drives wave release.", example: "13:30 at D7." },
      { term: "Inventory record accuracy", plain: "How often the system's count matches the bin.", formal: "Share of locations where system and physical quantities agree.", example: "99%+ in well-run sites." }
    ],
    flashcards: [
      { q: "Receiving rule?", a: "Count against the ASN, hold damage, post the GRN only for what was counted." },
      { q: "Where does the fast mover go?", a: "In the pick face nearest the dock, by ABC slotting." },
      { q: "Batch picking effect?", a: "Less walking per line (7.6 m to 0.8 m in the lab), with diminishing returns." },
      { q: "Zone vs batch picking?", a: "Zone: pickers stay in an area, consolidate later. Batch: one tour serves many orders, a put wall sorts after." },
      { q: "When does replenishment trigger?", a: "When face quantity drops below the minimum, not when it is empty." },
      { q: "Labour formula?", a: "ceil(units / (units per hour × hours × utilisation)), with a peak margin." },
      { q: "What is the cut-off for?", a: "It sets the latest time to pick and pack: plan waves backwards from it." },
      { q: "Why scan bin and item?", a: "Two scans confirm the right item is in the right place and keep records accurate." },
      { q: "Cartonisation input?", a: "Item dimensions and weight in master data." },
      { q: "A KPI for stock truth?", a: "Inventory record accuracy: bins where system equals physical." }
    ],
    summary: [
      "Receiving is a count against the ASN; the GRN makes only counted, accepted goods sellable.",
      "The WMS directs put-away and slots fast movers near the dock; scans confirm every move.",
      "Walking is the largest controllable cost in picking: slotting and batching attack it.",
      "Wave size has diminishing returns once a tour visits most bins.",
      "Replenish on a minimum, not on empty.",
      "Plan waves backwards from the carrier cut-off.",
      "Labour = volume ÷ (rate × hours × utilisation), with a peak margin.",
      "A WMS is only as good as its scans and master data."
    ],
    cheatsheet: [
      "IN        dock → count vs ASN → hold damage → GRN → directed put-away (bin + item scans)",
      "SLOT      ABC by velocity; A items nearest the dock; heavy low; review before sales",
      "PICK      single (urgent) · batch + put wall (small orders) · zone + consolidate (big building)",
      "WAVE      plan backwards: load → pack → pick → release; batch size has diminishing returns",
      "REPLEN    min-max on the pick face; trigger on minimum, never on empty",
      "LABOUR    ceil(units / (rate × hours × utilisation)) + peak margin",
      "LAB       random 9,395 m → ABC 3,214 m (−66%) · wave of 25: 0.8 m per line · 21 pickers, 25 at peak",
      "KPIs      lines per picker-hour · m per line · dock-to-stock time · inventory record accuracy · cut-off hit rate"
    ],
    checklist: [
      { kind: "Explain", text: "what the WMS decides at receiving, put-away, wave release and pack" },
      { kind: "Explain", text: "why ABC slotting and batching cut walking, and why wave size has diminishing returns" },
      { kind: "Explain", text: "min-max replenishment and what happens if you wait for empty" },
      { kind: "Do", text: "compute pickers needed for a daily unit target with a peak margin" },
      { kind: "Run", text: "Lab 2 and compare random against ABC slotting" }
    ],
    teachBack: "In chat, explain in your own words: in the slotting failure, nothing in the WMS was broken, yet the building missed the cut-off. Why, using metres per line and lines per picker-hour, and which two changes (one cheap, one expensive) would you consider first?",
    whatChanged: "What changed: you followed a pallet in and 1,240 orders out of a warehouse, counted the decisions the WMS makes, and saw how slotting, wave size and replenishment move walking, labour and the cut-off.",
    progressNote: "PROGRESS NOTE · Logistics course\nDone: Module 1 (order to doorstep), Module 2 (warehouse operations and the WMS)\nNext: Module 3 inventory and demand forecasting\nHabits to keep: plan backwards from the cut-off, measure m per line, scan to confirm\nOpen: Lab 2 output and teach-back",
    next: { id: "m3", label: "Module 3", title: "Inventory and demand forecasting", text: "We move from where stock sits to how much stock there should be: forecasting the sticks' weekly demand, measuring error and bias, and turning it into safety stock, a reorder point and an order quantity.", how: "Take the 5-question quiz, send me your score, your teach-back and your Lab 2 output, then say \"next module\"." },
    recall: [
      { q: "From Module 1: which system reserves stock for an order?", options: ["WMS", "OMS reserving against inventory (ATP)", "TMS"], answer: 1, explain: "The order management system reserves available-to-promise stock; the WMS then executes the pick." },
      { q: "From Module 1: a short pick caused by a wrong system count is called what?", options: ["Phantom stock", "A cut-off miss", "Cartonisation"], answer: 0, explain: "The system believed stock existed that did not. Receiving and put-away accuracy prevent it." },
      { q: "From Module 1: what does a cut-off decide?", options: ["Which carton to use", "The latest time a parcel can be loaded for a dispatch", "The rider's route"], answer: 1, explain: "It fixes the latest time for pick and pack, so the wave is planned backwards from it." }
    ],
    compare: {
      bars: [
        { title: "Walking per order line by wave size (ABC slotting)", sub: "From the lab: 200 orders, 424 lines, 60 bins.", unit: "m", linear: { max: 8, ticks: ["0", "2", "4", "6", "8"] }, series: [["m per line", "var(--c-write)"]],
          groups: [{ label: "Single order", values: [7.6], notes: ["191 lines per picker-hour"] }, { label: "Wave of 5", values: [2.7], notes: [""] }, { label: "Wave of 10", values: [1.6], notes: ["267 lines/h"] }, { label: "Wave of 25", values: [0.8], notes: ["283 lines/h"] }, { label: "Wave of 50", values: [0.4], notes: ["tour already visits all bins"] }],
          note: "Most of the gain comes early: a wave of 10 saves 79% of the walking, going from 10 to 50 saves a further 1.2 m per line." },
        { title: "Total walking for 200 orders: slotting", sub: "Same orders, same building.", linear: { max: 10000, ticks: ["0", "2,500", "5,000", "7,500", "10,000"] }, series: [["metres", "var(--c-req)"]],
          groups: [{ label: "Random slotting", values: [9395], notes: [""] }, { label: "ABC slotting", values: [3214], notes: ["−66%"] }], note: "Same people, same orders: slotting alone cut walking by two thirds." }
      ],
      grid: { title: "Which fix helps which problem", sub: "Catches = fixes it · Helps = reduces it · None = no effect.", lab: { Y: "Catches", S: "Helps", P: "None" },
        layers: ["Too much walking", "Empty pick face", "Phantom stock", "Missed cut-off", "Peak-day shortfall"], cols: ["Slot by velocity", "Batch / wave picking", "Min-max replenishment", "Count at receiving", "Flexible labour plan"],
        cells: [["Y", "Y", "P", "P", "P"], ["P", "P", "Y", "S", "P"], ["P", "P", "P", "Y", "P"], ["S", "S", "S", "P", "Y"], ["P", "P", "P", "P", "Y"]], note: "Every problem has one main fix; none of the fixes is a cure-all." },
      tables: [{ title: "Picking methods", head: ["Method", "Best for", "Walking", "Extra step", "Risk"],
        rows: [["Single order", "Urgent or large orders", "High", "None", "Low productivity"], ["Batch + put wall", "Many small orders", "Low", "Put wall sorting", "Delay to first order"], ["Zone + consolidation", "Big buildings, big orders", "Medium (per zone)", "Consolidation", "Orders wait for the slowest zone"], ["Wave", "Cut-off driven dispatch", "Depends on inside method", "Release planning", "Waves released too late"]] }]
    },
    lab: {
      title: "Lab 2 · Slotting, wave size and labour in Python", time: "about 25 minutes · free · Python 3.8 or later",
      intro: "slotting_lab.py models a 60-bin warehouse and 200 orders. You compare random and ABC slotting, test wave sizes, then plan labour.",
      steps: [
        { t: "1 · Get the script", body: "Download slotting_lab.py from the project files (logistics-explorer/lab2/slotting_lab.py).", code: "logistics-explorer/lab2/slotting_lab.py", out: "One file with a distance function, two slotting rules and 200 seeded orders.", fix: "No Python? Read the code and do the calculation for 5 orders by hand." },
        { t: "2 · Predict, then run", body: "Predict: how much less walking will ABC slotting give? Then run.", code: "python slotting_lab.py", out: "-- 2 Slotting ...\nrandom slotting     9395 m\nABC slotting        3214 m   (66% less walking)", fix: "'python' not found on Windows: try py slotting_lab.py." },
        { t: "3 · Wave size", body: "Read the table for waves of 1, 5, 10, 25 and 50.", code: "python slotting_lab.py", out: "wave of  1 orders      3214 m     7.6 m per line\nwave of 10 orders       694 m     1.6 m per line\nwave of 25 orders       338 m     0.8 m per line\nwave of 50 orders       176 m     0.4 m per line", fix: "Which size would you choose if a cart holds 25 totes?" },
        { t: "4 · Labour", body: "Change units, rate or utilisation and re-run the labour block.", code: "python slotting_lab.py", out: "9,600 units a day ... -> 476 units per picker -> 21 pickers\nwith a 20% sale-day peak: 25 pickers", fix: "If you set utilisation to 1.0 the answer is 18: what is wrong with that?" },
        { t: "5 · Break it", body: "Change POSITIONS to 20 (a bigger building) and re-run. Predict first: does the wave table change shape?", code: "POSITIONS = 20", out: "Distances roughly double, the shape stays: big early gains, diminishing returns later.", fix: "Keep the seed so results are repeatable." }
      ],
      done: "Send me in chat: your predicted vs actual walking saving, the m per line for waves of 1 and 25, and the two picker numbers."
    },
    quiz: { pass: 4, items: [
      { q: "A pallet's ASN says 600 units; you count 550 good and 50 damaged. What should the GRN show as available?", options: ["600", "550", "50"], answer: 1, explain: "Only counted and accepted goods are available; the damaged 50 go to hold." },
      { q: "Why is a fast mover put in the pick face nearest the dock?", options: ["Looks tidy", "It is picked most often, so a short walk saves the most distance", "Heavy goods go low"], answer: 1, explain: "Walking dominates picking time and the fast mover is on most pick lines." },
      { q: "Which has diminishing returns?", options: ["Wave size: walking per line falls most for the first few orders", "Counting at receiving", "The cut-off"], answer: 0, explain: "A tour cannot be shorter than visiting each needed bin once." },
      { q: "When should replenishment trigger?", options: ["When the bin is empty", "When the face falls below its minimum", "At the end of the shift"], answer: 1, explain: "Waiting for empty stops pickers and delays the wave." },
      { q: "9,600 units, 70 units/h, 8 h, 85% utilisation. How many pickers?", options: ["18", "21", "25"], answer: 1, explain: "70 × 8 × 0.85 = 476 per picker; 9,600 / 476 = 20.2, so 21." }
    ] }
  };
  C.current = "m2";
  C.tracker.rows = [
    ["Course", "Logistics technologies · 10 modules · started 21 Nov 2026"],
    ["Angle", "How physical goods move and the software and data behind every move, for an analytics person who may be asked logistics cases in GCC, Big 4 and AI-company rounds"],
    ["Now", "Module 2 · Warehouse operations and the WMS"],
    ["Modules done", "1 of 10 (Module 2 built, waiting for your quiz, teach-back and Lab 2)"],
    ["Hands-on", "0 of 2 · Lab 2: slotting, wave size and labour in Python"],
    ["Quizzes", "None taken · Quiz 2 (5 questions) is in the Teach panel"]
  ];
})();
