/* ===== Logistics Module 1 steps (part B) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  var MIN = 60000, H = 3600000;

  S.push({ n: 1, from: "customer", to: "oms", type: "req", at: 0, ms: MIN,
    info: "Order SO-90412 · 1 × streaming stick ₹3,499 · pincode 700091 · promise shown before payment: 'Tomorrow by 9 pm'",
    caption: "Before the customer even pays, the product page shows 'Delivery tomorrow by 9 pm'. That line is a calculation: is there stock nearby, can the warehouse make today's van, and how long does the trip to 700091 take?",
    why: "The promise is the product. Customers choose on delivery date, and every later step exists to keep this one sentence true. A wrong promise is a broken contract before anything moves.",
    deep: "The promise engine checks available-to-promise (ATP) stock at each fulfilment centre (FC) that serves the pincode, the next outbound cut-off each FC can still make given its current backlog (Dankuni: 14:00 for same-day dispatch), and the lane's transit time (FC to Salt Lake delivery station: same evening; station to door: next day). It picks the FC and date with the best cost and speed and shows the latest date it is confident in. Promise engines are tuned on breach rate: if 'tomorrow' is missed more than an agreed share of the time (E.G. 3%), the promise becomes more conservative.",
    say: "The promise is ATP stock plus the next achievable cut-off plus lane transit, tuned against the breach rate.",
    tip: "Promise = stock + cut-off + transit.",
    decode: { parts: [
      { name: "Order", share: 45, fields: [
        f("order_id", "SO-90412", "Unique order id. Every later event links to it.", true),
        f("SKU", "STK-4K-01 × 1", "Stock keeping unit: the exact item variant.", true),
        f("Pincode", "700091", "Decides which FCs and delivery stations can serve it.", true) ] },
      { name: "Promise", share: 55, fields: [
        f("ATP at Dankuni FC", "41 units", "Available to promise: on hand minus already reserved.", true),
        f("Cut-off", "14:00 today", "Orders packed after this miss today's van.", true),
        f("Promised", "Sun by 21:00", "What the customer was told. OTIF is measured against this.") ] } ],
      raw: "{\"order_id\":\"SO-90412\",\"sku\":\"STK-4K-01\",\"qty\":1,\"price_paise\":349900,\"ship_to_pincode\":\"700091\",\n \"promise\":{\"fc\":\"KOL-DK1\",\"cutoff\":\"2026-11-21T14:00+05:30\",\"deliver_by\":\"2026-11-22T21:00+05:30\"}}" } });

  S.push({ n: 2, from: "oms", to: "inv", type: "write", ms: 1000,
    info: "Reserve 1 unit of STK-4K-01 at KOL-DK1 · on hand 48 · reserved 7 → 8 · ATP 41 → 40",
    caption: "Once payment succeeds, the order system reserves one unit at the Dankuni warehouse. Nothing physical moves: the record just says 'this one is spoken for', so nobody else is promised it.",
    why: "Without a reservation, two customers could be promised the last unit. Reserving at order time turns stock into a promise you can keep.",
    deep: "Inventory has several numbers per SKU per location: on hand (physically there, per the system), reserved (allocated to open orders), available to promise (on hand minus reserved minus safety buffers), and in transit. The reservation is a soft allocation: it is not yet tied to a bin. If the system's on-hand number is wrong (phantom stock), the reservation succeeds and the problem only appears at the shelf. Safety stock and reorder points (Lab 1) decide when the FC reorders from the supplier so ATP does not hit zero.",
    say: "We reserve against ATP at order time; on-hand accuracy is what makes that reservation real.",
    tip: "Reserve: a promise on the stock record.",
    decode: { parts: [
      { name: "Before", share: 50, fields: [
        f("On hand", "48", "What the system believes is on the shelves.", true),
        f("Reserved", "7", "Already promised to other open orders.", true),
        f("ATP", "41", "48 − 7. What can still be promised.", true) ] },
      { name: "After", share: 50, fields: [
        f("Reserved", "8", "Our order added."),
        f("ATP", "40", "One fewer to promise."),
        f("Reorder point", "200 for the region (E.G.)", "When regional stock drops below this, a purchase order is raised. Lab 1 computes one.", true) ] } ],
      raw: "UPDATE inventory SET reserved = reserved + 1\n WHERE sku = 'STK-4K-01' AND fc = 'KOL-DK1' AND on_hand - reserved >= 1;   -- 1 row = reserved, 0 rows = no stock" } });

  S.push({ n: 3, from: "oms", to: "wms", type: "req", at: 28 * MIN, ms: 10 * MIN,
    info: "11:30 wave W-1130 released · 1,240 orders · SO-90412 included · priority by promise date",
    caption: "At 11:30 the warehouse system releases a wave: a batch of 1,240 orders that will be picked together. Our order is in it because its promise needs today's 14:00 cut-off.",
    why: "Picking orders one by one wastes walking. Batching them into waves lets the system plan efficient routes through the aisles, as long as the waves are released early enough to make the van.",
    deep: "Wave planning trades efficiency for latency: larger waves give denser pick paths but make early orders wait. Modern WMSs also use waveless or continuous release for urgent orders. Priority usually follows the promise: orders that must make the next cut-off are released first. The WMS also decides which zone each line goes to and whether to batch-pick (one picker collects for many orders, sorted later) or pick-to-order.",
    say: "Waves trade pick efficiency for latency, so release is prioritised by promise date and cut-off.",
    tip: "Wave: batch to walk less.",
    decode: { parts: [
      { name: "Wave", share: 60, fields: [
        f("wave_id", "W-1130", "A group of orders released together.", true),
        f("Orders", "1,240", "Size chosen to finish before the cut-off.", true),
        f("Priority", "deliver_by ascending", "Tomorrow's promises go first.") ] },
      { name: "Timing", share: 40, fields: [
        f("Release", "11:30", "Release too late and the whole wave misses the van.", true),
        f("Must be packed by", "13:45", "15 min buffer before the 14:00 cut-off.", true) ] } ],
      raw: "WAVE W-1130  released 11:30  orders 1,240  lines 1,388  zones A,B,C\n  sort: deliver_by ASC, carrier_cutoff ASC   target_pack_complete 13:45" } });

  S.push({ n: 4, from: "wms", to: "picker", type: "req", ms: 15 * MIN,
    info: "Pick task to picker P-27 · bin A-14-03-2 · pick path 18 stops in zone A · cart with 24 totes",
    caption: "Picker P-27's handheld shows a list of 18 stops in zone A, ordered so they walk the aisles once. One stop is bin A-14-03-2: one streaming stick for our order, into tote 11.",
    why: "Walking is most of a picker's time. A good pick path through the aisles is one of the biggest productivity levers in a warehouse.",
    deep: "The bin address encodes location: zone A, aisle 14, bay 03, level 2. Pick-path optimisation is a small travelling-salesman problem solved with simple rules (S-shape or largest-gap routing) or algorithms. Slotting puts fast-moving SKUs near the packing area at waist height so they are quickest to pick. Pick rates vary hugely by method and item: E.G. 60 to 150 units per hour for person-to-goods picking; goods-to-person robots can be several times higher.",
    say: "Pick productivity is mostly travel, so slotting and pick paths matter more than how fast people move.",
    tip: "Pick path: walk the aisles once.",
    decode: { parts: [
      { name: "Task", share: 55, fields: [
        f("Bin", "A-14-03-2", "Zone A, aisle 14, bay 3, level 2.", true),
        f("Qty", "1 × STK-4K-01", "What to take."),
        f("Tote", "11 on the cart", "Batch picking: one cart, many orders, one tote each.", true) ] },
      { name: "Productivity", share: 45, fields: [
        f("Stops", "18 in this trip", "Ordered by aisle to avoid backtracking.", true),
        f("Rate", "≈ 70 units/h", "E.G. for this site. Slotting and paths move it most.", true) ] } ],
      raw: "TASK PT-552190  picker P-27  cart C-04\n 01 A-02-01-1  SKU HDMI-2M  x1  tote 03\n ...\n 09 A-14-03-2  SKU STK-4K-01 x1  tote 11  (SO-90412)\n ...\n 18 A-31-02-3  SKU RMT-V2   x1  tote 20" } });

  S.push({ n: 5, from: "picker", to: "wms", type: "resp", ms: 5000,
    info: "Scan bin A-14-03-2 ✓ · scan item barcode ✓ STK-4K-01 · confirm qty 1 · bin count now 5",
    caption: "P-27 scans the bin label, then the product barcode. Both match, so the handheld confirms the pick. The system now knows exactly which unit left which bin.",
    why: "Scanning turns a human action into a reliable record. Without it, a wrong item is discovered by the customer, at the most expensive point.",
    deep: "Scan-to-confirm catches wrong-bin and wrong-item errors at source. Pick accuracy targets are typically very high (E.G. 99.9%+), because errors cost a return, a reship and a disappointed customer. Each confirmed pick also decrements the bin's on-hand count, so the system's stock stays close to reality. If the bin is empty when the system expected stock, the picker reports a short pick and the WMS triggers a cycle count, which is how phantom stock is found.",
    say: "Scan-to-confirm makes every pick an event and keeps bin-level stock accurate; short picks trigger cycle counts.",
    tip: "Scan = proof at the source.",
    predict: { question: "The system says bin A-14-03-2 holds 6 sticks, but when P-27 arrives it is empty. What should happen?",
      options: ["P-27 takes a different product of similar price", "P-27 reports a short pick; the WMS reallocates from another bin or FC and triggers a cycle count of this bin", "The order is cancelled immediately"], answer: 1,
      explain: "A short pick means the stock record is wrong. The system tries another bin or location first, and a cycle count corrects the record so the next customer is not promised stock that is not there. That is the 'Phantom stock' replay." },
    decode: { parts: [
      { name: "Scans", share: 60, fields: [
        f("Bin scan", "A-14-03-2 ✓", "Right place."),
        f("Item scan", "8901234567890 → STK-4K-01 ✓", "Right product (EAN barcode).", true),
        f("Qty", "1 ✓", "Right amount.") ] },
      { name: "Effect", share: 40, fields: [
        f("Bin count", "6 → 5", "Stock follows the physical item."),
        f("Event", "PICK_CONFIRMED 11:47:12", "First physical event in the order's timeline.", true) ] } ],
      raw: "{\"event\":\"PICK_CONFIRMED\",\"order\":\"SO-90412\",\"sku\":\"STK-4K-01\",\"bin\":\"A-14-03-2\",\"picker\":\"P-27\",\"ts\":\"2026-11-21T11:47:12+05:30\"}" } });

  S.push({ n: 6, from: "picker", to: "sorter", type: "write", ms: 12 * MIN,
    info: "Pack station 4 · carton S2 (20×15×8 cm) · 0.42 kg · label printed · AWB 7701 4432 9981",
    caption: "At the packing station the stick goes into the smallest carton that fits, the parcel is weighed, and a label with a tracking number (AWB) is printed and stuck on. Now it is a shipment, not just an order.",
    why: "Carton size and weight decide shipping cost. The label links the physical parcel to its data, so every later scan knows which order it is.",
    deep: "Cartonisation picks the box that minimises cost: carriers bill on the higher of actual weight and volumetric weight (length × width × height / a divisor such as 5,000 for cm and kg, E.G.). Here volumetric weight is 20×15×8/5000 = 0.48 kg, so it bills as 0.48 kg, not 0.42. Too-large boxes pay for air. The AWB (air waybill, the courier's tracking number) is generated by the carrier or by the TMS from a carrier's number range. The weigh scan also catches errors: a parcel much heavier or lighter than expected is pulled for checking.",
    say: "We bill on the greater of actual and volumetric weight, so carton choice is a cost lever; the AWB ties the parcel to its data.",
    tip: "Pack: right box, weight, label.",
    decode: { parts: [
      { name: "Parcel", share: 55, fields: [
        f("Carton", "S2 · 20×15×8 cm", "Smallest that fits.", true),
        f("Actual weight", "0.42 kg", "From the scale.", true),
        f("Volumetric", "0.48 kg", "20×15×8 / 5000. Carriers bill the higher one.", true) ] },
      { name: "Label", share: 45, fields: [
        f("AWB", "7701 4432 9981", "Tracking number. Every later scan uses it.", true),
        f("Route code", "KOL-DK1 → KOL-SLK-DS", "Tells the sorter which bag it goes into.", true) ] } ],
      raw: "PACK  station 4  order SO-90412  carton S2  weight 0.42 kg  dims 20x15x8  vol_wt 0.48\nLABEL AWB 7701 4432 9981  dest 700091  route KOL-SLK-DS  sort_bag SLK-03" } });

  S.push({ n: 7, from: "wms", to: "tms", type: "req", ms: 2000,
    info: "Shipment handed to transport system · own fleet chosen for 700091 · manifest M-1400 · van KA-17 at 14:00",
    caption: "The warehouse system hands the shipment to the transport system, which picks how it travels: the company's own van to the Salt Lake delivery station, leaving at 14:00. It goes onto that van's manifest.",
    why: "Choosing the carrier is a cost and reliability decision made per shipment. The manifest is the van's list: what should be on board, so anything missing is noticed at the other end.",
    deep: "Carrier allocation uses serviceability (who delivers to 700091), cost (rate card by weight slab and zone), SLA (can they meet tomorrow?) and performance history (first-attempt rates by pincode). For intra-city volume, own fleet often wins; for remote pincodes a third-party carrier or aggregator might. The manifest lists every AWB on a vehicle; at the destination, inbound scans are compared with it to find shortages and excess.",
    say: "TMS allocates by serviceability, cost, SLA and past performance, and the manifest is the control list for each vehicle.",
    tip: "TMS: who carries it, on which vehicle.",
    decode: { parts: [
      { name: "Allocation", share: 55, fields: [
        f("Options", "own fleet ₹38 · carrier X ₹52 · carrier Y ₹47", "Cost per parcel for this lane and weight (E.G.).", true),
        f("Chosen", "own fleet", "Cheapest that meets the SLA."),
        f("First-attempt rate in 700091", "93%", "Past performance feeds the choice.", true) ] },
      { name: "Manifest", share: 45, fields: [
        f("Manifest", "M-1400 · van KA-17", "The van's list of parcels.", true),
        f("Departs", "14:00", "This is the cut-off in practice.", true) ] } ],
      raw: "MANIFEST M-1400  vehicle KA-17  lane KOL-DK1 → KOL-SLK-DS  depart 14:00\n  bags 12  parcels 296  ... AWB 7701 4432 9981 (bag SLK-03)" } });

  S.push({ n: 8, from: "sorter", to: "truck", type: "write", at: 2 * H + 18 * MIN, ms: 38 * MIN,
    info: "Sorted into bag SLK-03 · bag sealed and scanned · loaded on van KA-17 · departs 13:58",
    caption: "On the sorter the parcel is routed by its label into bag SLK-03 for the Salt Lake station. The bag is sealed, scanned onto the van, and the van leaves at 13:58, two minutes before the cut-off.",
    why: "Sorting groups thousands of parcels by destination so the van and the station handle bags, not single parcels. Scanning at load proves the parcel actually left the building.",
    deep: "Outbound sortation (manual walls, tilt-tray or cross-belt sorters) reads the label and diverts each parcel to its destination chute. Bags are scanned closed (parcel-to-bag) and scanned onto the vehicle (bag-to-vehicle), building a chain of custody. A parcel that is packed but not scanned onto the van is caught here as 'packed, not dispatched', the earliest signal that a promise is at risk.",
    say: "Sorting consolidates by destination, and parcel-to-bag-to-vehicle scans give a chain of custody.",
    tip: "Sort, bag, load, scan.",
    decode: { parts: [
      { name: "Chain of custody", share: 60, fields: [
        f("Parcel → bag", "AWB …9981 → SLK-03", "The parcel is inside this bag.", true),
        f("Bag → van", "SLK-03 → KA-17", "The bag is on this van.", true),
        f("Departed", "13:58", "Made the cut-off.", true) ] },
      { name: "Signal", share: 40, fields: [
        f("Packed not dispatched", "0 for this wave", "Any parcel here at 14:01 is a promise at risk.") ] } ],
      raw: "13:41 SORT    AWB 7701 4432 9981 → chute 22 (SLK)\n13:44 BAG     SLK-03 sealed, 24 parcels\n13:52 LOAD    SLK-03 → KA-17\n13:58 DEPART  KA-17  manifest M-1400  296 parcels" } });

  S.push({ n: 9, from: "truck", to: "hub", type: "resp", ms: 97 * MIN,
    info: "Van arrives Salt Lake station 15:35 · 12 bags scanned in · 296 of 296 parcels match manifest",
    caption: "The van crosses Kolkata and reaches the Salt Lake delivery station. Every bag is scanned in and compared with the manifest: 296 parcels expected, 296 arrived.",
    why: "Matching arrivals against the manifest catches losses at the handoff where they happened, instead of days later when a customer complains.",
    deep: "Line-haul is the middle mile between facilities. Its data comes from vehicle telematics (GPS pings) and the departure and arrival scans. Inbound reconciliation compares scanned bags and parcels with the manifest; shortages open an investigation with the vehicle and the origin. Transit time variance on each lane feeds the promise engine back at step 1.",
    say: "Arrival scans reconcile against the manifest, and lane transit times feed back into the promise engine.",
    tip: "Inbound scan vs manifest.",
    decode: { parts: [
      { name: "Arrival", share: 60, fields: [
        f("Arrived", "15:35", "Transit 97 minutes for 35 km in city traffic (E.G.).", true),
        f("Bags", "12 of 12", "Bag-level check first."),
        f("Parcels", "296 of 296", "Parcel-level check as bags are opened.", true) ] },
      { name: "Feedback", share: 40, fields: [
        f("Lane p90 transit", "2 h 10 min", "The 90th percentile, not the average, sets safe promises.", true) ] } ],
      raw: "15:35 ARRIVE  KA-17 at KOL-SLK-DS\n15:41 INSCAN  bags 12/12\n16:20 INSCAN  parcels 296/296 · short 0 · excess 0" } });

  S.push({ n: 10, from: "tms", to: "hub", type: "req", at: 20 * H + 28 * MIN, ms: 30 * MIN,
    info: "Sunday 07:30 · route plan for 14 riders · rider R-08 gets 32 stops, 41 km, ordered by the route optimiser",
    caption: "Sunday morning the station plans the day. The routing system splits the area's parcels between 14 riders and orders each rider's stops. Our parcel is stop 19 of rider R-08's 32.",
    why: "The order of stops decides kilometres, fuel, hours and whether time windows are met. A good route is often 15 to 30% shorter than a naive one (Lab 1 shows a small example).",
    deep: "This is the vehicle routing problem (VRP): assign stops to vehicles and order them to minimise distance or time, subject to capacity, shift length and time windows. It is NP-hard, so real systems use heuristics and metaheuristics (savings, nearest neighbour plus local search, or solvers like Google OR-Tools). Inputs include geocoded addresses, which in India are often messy; poor geocodes are a major cause of failed attempts. Beats (fixed areas per rider) trade some optimality for local knowledge.",
    say: "Last-mile routing is a VRP with capacity and time windows solved heuristically; address quality is the hidden input.",
    tip: "VRP: who goes where, in what order.",
    decode: { parts: [
      { name: "Plan", share: 60, fields: [
        f("Riders", "14", "Each with a vehicle and shift.", true),
        f("R-08", "32 stops · 41 km", "Within a shift and bag capacity.", true),
        f("Our stop", "19 · ETA 14:05-15:05", "One-hour window shown to the customer.", true) ] },
      { name: "Inputs", share: 40, fields: [
        f("Geocode", "Block DL, Sector II, confidence 0.92", "How sure the system is about the location.", true),
        f("Method", "heuristic + local search", "Good, not provably best, in seconds.") ] } ],
      raw: "ROUTE R-08  2026-11-22  stops 32  distance 41.2 km  est. 7h 10m\n ... 18 DL-114 ETA 13:48\n     19 DL-203 ETA 14:12  AWB 7701 4432 9981  window 14:05-15:05\n     20 DL-219 ETA 14:24 ..." } });

  S.push({ n: 11, from: "hub", to: "rider", type: "write", ms: 6 * H + 10 * MIN,
    info: "09:00 out for delivery · customer gets SMS and tracking link · 18 stops before ours",
    caption: "At 09:00 rider R-08 scans 32 parcels out of the station. The customer gets a message: out for delivery today, with a live tracking link and a one-hour window.",
    why: "Telling the customer when to expect the rider is what makes first-attempt delivery work. A customer who knows the window is home, or leaves instructions.",
    deep: "The out-for-delivery scan transfers custody to the rider. Notifications (SMS, WhatsApp, app push) carry the window and options (reschedule, leave with security, change address). Live ETAs combine the planned route with the rider's GPS and progress, recomputed after each stop. ETA accuracy is itself a metric: an ETA that is often wrong trains customers to ignore it.",
    say: "The OFD scan and proactive notifications with accurate windows are the main levers for first-attempt success.",
    tip: "Out for delivery: tell the customer.",
    decode: { parts: [
      { name: "Event", share: 50, fields: [
        f("Scan", "OUT_FOR_DELIVERY 09:02", "Custody: station → rider.", true),
        f("Rider", "R-08", "Who has it now.") ] },
      { name: "Customer", share: 50, fields: [
        f("Message", "Arriving today 14:05-15:05", "Window from the route plan.", true),
        f("Options", "reschedule · leave with guard", "Reduces failed attempts.") ] } ],
      raw: "SMS: Your order SO-90412 is out for delivery today, 2:05-3:05 pm. Track: <link> · Not home? Reply 1 to reschedule." } });

  S.push({ n: 12, from: "rider", to: "customer", type: "hit", ms: 10 * MIN,
    info: "14:20 delivered at the door · OTP 4821 verified · photo POD · first attempt · promise kept (by 21:00)",
    caption: "At 14:20 the rider reaches the door, the customer reads out the delivery OTP, and the app records proof of delivery. First attempt, well inside the promise.",
    why: "Proof of delivery closes the custody chain. The OTP proves the right person received it, which protects against 'never received' disputes.",
    deep: "Proof of delivery (POD) can be an OTP, photo, signature or geotag, depending on value and risk. The delivered event triggers the customer's receipt, the end of the carrier's liability and, for cash on delivery, the cash remittance process. A failed attempt here (customer away, wrong address, refused) costs a second trip, and after a set number of attempts the parcel returns to origin (RTO), often the costliest outcome in Indian e-commerce.",
    say: "POD with OTP closes the chain of custody; failed attempts and RTO are the cost drivers we watch.",
    tip: "POD closes the chain.",
    decode: { parts: [
      { name: "Delivery", share: 60, fields: [
        f("Delivered", "Sun 14:20", "Within the window and the promise.", true),
        f("POD", "OTP 4821 ✓ + photo", "Right recipient, with evidence.", true),
        f("Attempt", "1 of 1", "First-attempt success.") ] },
      { name: "Outcome", share: 40, fields: [
        f("On time", "yes (by Sun 21:00)", "Compared with the promise from step 1."),
        f("In full", "yes (1 of 1)", "Right item, right quantity.") ] } ],
      raw: "{\"event\":\"DELIVERED\",\"awb\":\"770144329981\",\"ts\":\"2026-11-22T14:20:33+05:30\",\"pod\":{\"otp\":true,\"photo\":\"pod/9981.jpg\"},\"attempt\":1,\"geo\":[22.586,88.414]}" } });

  S.push({ n: 13, from: "tms", to: "tower", type: "hit", ms: 7 * H + 40 * MIN,
    info: "Control tower, Sunday 22:00 · station 700091 OTIF 91.4% · first-attempt 93% · cost per shipment ₹61 · 3 exceptions open",
    caption: "That night every scan from every parcel lands in the control tower. Our order is one green row. The station's numbers for the day: OTIF 91.4%, first-attempt 93%, and three exceptions needing an owner.",
    why: "Operations runs on these few numbers. Your job as the data person is to make them correct, explain them, and point to the stage where failures start.",
    deep: "The shipment timeline is built by joining events on order id and AWB: ORDER_PLACED, RESERVED, PICK_CONFIRMED, PACKED, DEPARTED, INSCAN, OFD, DELIVERED or ATTEMPT_FAILED. OTIF = orders delivered by the promise date with full quantity ÷ orders due. Define it precisely: per order or per line, against the promised date or the customer-requested date. Root cause: for each late order, find the first stage that ran late (late wave, missed van, late line-haul, failed attempt). Event data is messy: missing scans, out-of-order timestamps, time zones; the analyst's job is to handle it explicitly.",
    say: "I build a shipment timeline from scan events, compute OTIF with a precise definition, and attribute every miss to the first stage that slipped.",
    tip: "Scans → timeline → OTIF and root cause.",
    decode: { parts: [
      { name: "Day's KPIs", share: 60, fields: [
        f("OTIF", "91.4%", "On time and in full against the promise.", true),
        f("First-attempt", "93%", "Delivered on the first try.", true),
        f("Cost per shipment", "₹61", "All-in for this station (E.G.).", true) ] },
      { name: "Exceptions", share: 40, fields: [
        f("Open", "3", "Each needs an owner and a next action.", true),
        f("Top cause", "address not found (2)", "Points to geocoding and address capture.", true) ] } ],
      raw: "SELECT stage_first_late, count(*) FROM shipment_timeline\nWHERE promise_date = '2026-11-22' AND NOT otif GROUP BY 1 ORDER BY 2 DESC;\n-- failed_attempt 41 · missed_cutoff 18 · linehaul_late 9 · short_pick 6" } });
})();
