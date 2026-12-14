/* ===== Logistics Module 4: Transportation and route optimisation ===== */
(function () {
  var C = window.COURSE, S = LGX.S, D = LGX.D, F = LGX.F;
  LGX.status("m4");
  var routes = "stop | x,y km\nA (-2,4) · B (-4,-1) · C (-3,2) · D (8,2) · E (6,7) · F (0,-4) · G (9,-5) · H (6,1) · I (-6,6) · J (8,-1)";
  C.modules.m4 = {
    id: "m4", label: "Module 4", duration: "about 40 minutes plus a 25-minute lab",
    title: "Transportation and route optimisation",
    subtitle: "Ten stops ordered into a route (nearest neighbour, 2-opt, brute force), two riders, and the cost per kg of courier, part-load and full truck",
    scenario: "Sunday 07:30, Salt Lake delivery station, Kolkata. Rider R-08 has ten parcels in the bag and the app shows them in the order the pincodes were uploaded: 94.4 km of riding. A better order exists, and the planner wants it before 09:00. Separately, the same morning a shipper asks what it would cost to move 7,000 kg of sticks Kolkata to Delhi: courier, part-load truck (PTL) or a full truck (FTL)? You follow one route through three heuristics and a brute-force check, split it between two riders, then compare freight modes by cost per kg.",
    fits: "Module 2 ended at the outbound dock; Module 1 showed the TMS handing a manifest to a van and a route to a rider. This module explains how the route and the mode are chosen. Module 5 (last mile) adds the delivery experience, Module 7 (network design) decides where hubs sit, and Module 8 (control towers) tracks cost per shipment and on-time.",
    whyDefault: "Transport is usually the largest single cost in logistics, and two decisions drive most of it: which mode carries the goods, and in what order the stops are visited. Both are optimisation problems with simple heuristics that get close to the best answer and expensive solvers for the last few percent.",
    goal: [
      "Explain the travelling-salesman and vehicle-routing problems and why exact solutions do not scale",
      "Apply nearest neighbour and 2-opt to a small route by hand and compare with the best",
      "Explain the trade-off between total distance and the longest shift when splitting a route between riders",
      "Compare courier, PTL and FTL by cost per kg and name the break-even load"
    ],
    essential: [
      ["Essential", "A route is an ordering of stops; the number of orderings grows factorially (10 stops: 3.6 million, 40 stops: more than the atoms in the galaxy)"],
      ["Essential", "Nearest neighbour is fast but myopic (16% above best in the lab); 2-opt repairs it by reversing stretches that cross"],
      ["Essential", "Real routing adds capacity, time windows, shifts and traffic: that is the vehicle routing problem (VRP), solved with heuristics or solvers"],
      ["Essential", "More vehicles reduce the longest shift but increase total distance"],
      ["Essential", "Freight cost per kg falls as load grows: courier is flat per kg, PTL has a minimum, FTL is a fixed cost per truck"],
      ["Good to know", "Carrier allocation picks the cheapest carrier that still meets the promise, with a scorecard for on-time, damage and cost"],
      ["Good to know", "Volumetric weight (L × W × H / 5000) can make a light parcel pay like a heavy one"],
      ["Optional now", "Solvers (Google OR-Tools, commercial routing engines) and learned routing models extend these ideas"]
    ],
    preCheck: [
      { q: "A nearest-neighbour route picks the closest unvisited stop each time. What is its main weakness?", options: ["It is slow", "It can leave far stops for the end, forcing long return legs", "It cannot be computed"], answer: 1, explain: "It makes locally best choices without looking ahead, so the last stops can be far apart." },
      { q: "Splitting 10 stops between two riders usually does what to total distance and the longest shift?", options: ["Lowers both", "Raises total distance, lowers the longest shift", "Changes neither"], answer: 1, explain: "Two riders each return to the depot, so total km rises, but each rider finishes sooner." },
      { q: "For 7,000 kg Kolkata to Delhi which mode is usually cheapest per kg?", options: ["Courier", "Part-load truck", "Full truck"], answer: 2, explain: "A full truck's cost is fixed, so cost per kg falls as the truck fills; at 7,000 kg it beats PTL and courier by a wide margin." }
    ],
    analogy: { text: "A route is like planning an errand day across a city. You could visit shops in the order they are on your list (long), always to the nearest next shop (decent, but you may end up far from home), or look at the map and untangle crossings (better). Two people running errands finish sooner but together walk further. Choosing a mode is like choosing between a courier, a shared tempo and booking a whole lorry: the lorry only makes sense when it is full.",
      breaksWhen: "Errands do not have delivery windows, one-way streets, a bag that holds 40 parcels or a customer who is not home. Real routing has all four, and traffic changes the distances during the day." },
    overview: {
      simple: "Transport planning answers two questions. Which vehicle or carrier should move this load, and in what order should the stops be visited? For a few stops a quick rule (go to the nearest next stop, then fix any crossing) gives a good route. For hundreds of stops with time windows and vehicle limits, software searches for good routes. For freight, the rule of thumb is: small loads by courier, medium loads in a shared truck, big loads in a whole truck.",
      detailed: "The travelling salesman problem (TSP) is to find the shortest tour through n points; there are (n−1)!/2 distinct tours. Exact methods (branch and bound, dynamic programming) work to a few dozen points; beyond that heuristics are used: nearest neighbour builds a tour greedily, 2-opt improves any tour by reversing a segment whenever that shortens it, and metaheuristics (simulated annealing, tabu search) go further. The vehicle routing problem (VRP) generalises TSP with several vehicles and constraints: capacity, time windows, driver hours, pickup-and-delivery pairs. Typical solvers combine a constructive heuristic, local search and a time limit. Freight modes differ in cost structure: courier is priced per kg or slab with a minimum; PTL (part truck load) has a booking charge, a per-kg rate and a minimum chargeable weight; FTL is priced per truck per lane, so cost per kg is the truck price divided by the load.",
      interview: "Say that TSP is NP-hard, then give the practical pattern: construct with a greedy heuristic, improve with 2-opt, compare to a bound, and use a solver for the constrained version. Explain the distance versus longest-shift trade-off when adding vehicles, and give the three-mode freight comparison with a break-even load. Mention volumetric weight and carrier scorecards."
    },
    tradeoffs: [
      "Optimal route vs good route quickly: solvers can give 2 to 5% better routes than a greedy plus 2-opt, at the cost of run time and complexity",
      "Fewer, fuller vehicles vs more, emptier vehicles: fewer vehicles cost less in total distance but lengthen the longest shift and raise late risk",
      "Fixed routes vs dynamic routes: fixed beats are learnable by riders; dynamic routes track daily demand but change riders' knowledge",
      "Cheapest carrier vs most reliable: the cheapest may miss the promise more often; the scorecard prices lateness",
      "Consolidation vs speed: holding parcels to fill a truck lowers cost per kg and raises the delay"
    ],
    facts: {
      problem: "Goods must travel from one place to many, or many to one, at a cost the business can afford and a time the customer accepts.",
      useWhen: "Planning delivery beats and line-haul, choosing carriers, answering 'why did freight cost rise', and any logistics case that asks for a route or mode recommendation.",
      avoidWhen: "Do not run a solver on dirty data (bad coordinates, wrong service times) and do not choose a mode on cost per kg alone when the promise or damage risk differs.",
      numbers: "E.G. this scene: 10 stops, listed order 94.4 km, nearest neighbour 61.4 km (15.9% above best), 2-opt 52.9 km (best, confirmed by brute force over 3.6 million orders). Two riders: 66.5 km total, longest shift 35.3 km vs 52.9 km. Freight Kolkata to Delhi: courier ₹38/kg flat, PTL ₹9.5/kg at 500 kg, FTL ₹6/kg at 7,000 kg.",
      tools: "TMS (SAP TM, Oracle OTM, Blue Yonder), route optimisers (Google OR-Tools, OptimoRoute, in-house), GPS and telematics, rate cards and freight marketplaces.",
      failsHow: "Routes in upload order, solvers fed wrong service times, vehicle capacity ignored, a courier used for a full-truck load, and a carrier chosen on price alone."
    },
    layers: { cust: ["rider", "station"], orders: ["tms"], fc: ["router"], move: ["ratecard", "truck", "carrier"], tower: ["tower"] },
    seqOrder: ["tms", "station", "router", "rider", "ratecard", "truck", "carrier", "tower"],
    zones: [
      { id: "plz", x: 12, y: 18, w: 190, h: 470, label: "PLAN", cls: "az" },
      { id: "rdz", x: 212, y: 18, w: 330, h: 470, label: "LAST MILE ROUTE", cls: "region" },
      { id: "frz", x: 552, y: 18, w: 316, h: 470, label: "FREIGHT + CONTROL", cls: "az" }
    ],
    nodes: [
      { id: "tms", kind: "gateway", label: "TMS", short: "TMS", sub: "plans transport", x: 107, y: 150 },
      { id: "station", kind: "cylinder", label: "10 stops", short: "Stops", sub: "listed: 94.4 km", x: 107, y: 350 },
      { id: "router", kind: "chip", label: "Route optimiser", short: "Optimiser", sub: "NN · 2-opt", x: 300, y: 150 },
      { id: "rider", kind: "phone", label: "Riders R-08, R-09", short: "Riders", sub: "52.9 km or 2 × ~33", x: 460, y: 350 },
      { id: "ratecard", kind: "doc", label: "Rate cards", short: "Rates", sub: "courier · PTL · FTL", x: 640, y: 120 },
      { id: "truck", kind: "truck", label: "Line-haul truck", short: "Truck", sub: "7,000 kg", x: 780, y: 220 },
      { id: "carrier", kind: "scale", label: "Carrier allocation", short: "Carrier", sub: "cost vs SLA", x: 640, y: 320 },
      { id: "tower", kind: "chart", label: "Cost per kg board", short: "Tower", sub: "₹/kg · on-time", x: 780, y: 420 }
    ],
    links: [
      { from: "tms", to: "station" }, { from: "station", to: "router" }, { from: "router", to: "rider" }, { from: "tms", to: "router" }, { from: "tms", to: "ratecard" },
      { from: "ratecard", to: "carrier" }, { from: "carrier", to: "truck" }, { from: "truck", to: "tower" }, { from: "rider", to: "tower" }, { from: "ratecard", to: "truck" }, { from: "carrier", to: "tower" }
    ],
    infoAt: [14, 508],
    load: { min: 50, max: 50000, start: 40, unit: "stops planned in the run" },
    loadModel: function (n, f) {
      var id = f.id, use = {};
      var listed = id === "listed";
      use.router = Math.min(1, Math.pow(n, 1.6) / 2e7); use.tms = Math.min(1, n / 80000); use.station = Math.min(1, n / 60000);
      use.rider = Math.min(1, n / (listed ? 6000 : 9000)); use.ratecard = 0.05; use.truck = Math.min(1, n * 0.05 / 4000); use.carrier = Math.min(1, n / 100000); use.tower = 0.05;
      var head = n.toLocaleString("en-IN") + " STOPS · E.G. " + Math.ceil(n / 32).toLocaleString("en-IN") + " RIDERS AT 32 STOPS EACH";
      if (listed) return { use: use, ok: false, line1: head + " · UPLOAD ORDER, NO OPTIMISER", line2: "Roughly 80% more km per rider than a good route, at any size. At volume that is extra fuel, extra riders and a later last parcel." };
      if (id === "capacity") return { use: use, ok: false, line1: head + " · CAPACITY AND WINDOWS IGNORED", line2: "The shorter route can be undeliverable: more parcels than the bag holds, or stops outside the customer's window. Distance is not the only constraint." };
      if (id === "mode") return { use: use, ok: false, line1: head + " · WRONG MODE FOR THE LOAD", line2: "Freight cost depends on the load. Sending 7,000 kg by courier costs about six times the cost of a full truck." };
      return { use: use, ok: use.router < 0.8, line1: head, line2: n < 2000 ? "E.G. a greedy start plus 2-opt solves this in under a second per route." : "E.G. at city scale cluster stops first (by zone or by sweep), then optimise each cluster; time-limit the solver to a few seconds per vehicle." };
    },
    steps: [
      S(1, "tms", "station", "req", 60000, "Rider R-08 · 10 stops loaded in upload order A to J · 94.4 km · no optimiser run",
        "The TMS has ten parcels for rider R-08 in the order the pincodes were uploaded. Riding them as listed covers 94.4 km, which is nearly twice what is needed.",
        "A route in upload order is the baseline. Everything an optimiser does is measured against it.",
        "There are 3,628,800 orders of ten stops. Listed order is just one of them and has no reason to be near the best. In practice sequences are rarely random, but they are rarely near the best either: pincodes group by area, not by street.",
        "I take the listed order as the baseline and ask how far it is from the best.",
        "Baseline: the listed order.",
        D([{ name: "Problem", share: 100, fields: [F("Stops", "10", "A to J on a km grid, depot at (0,0)"), F("Orders", "3,628,800", "10 factorial"), F("As listed", "94.4 km", "The baseline")] }], routes + "\nas listed A to J: 94.4 km")),
      S(2, "station", "router", "req", 1000, "Nearest neighbour · go to the closest unvisited stop each time · C A I B F H D J G E · 61.4 km",
        "The optimiser starts at the depot and always goes to the nearest unvisited stop. It produces a route of 61.4 km in a fraction of a second: 35% shorter than the list.",
        "Nearest neighbour is the simplest sensible rule. It is a good start, but it can strand far stops at the end.",
        "Greedy choices are fast (about n² steps) but myopic: once the near stops are used up, the route has to cross the area to reach the leftovers. In the lab it ends 15.9% above the best route.",
        "Nearest neighbour is a greedy start: fast, usually decent, and sometimes 10 to 25% above best.",
        "Greedy start: nearest next stop.",
        D([{ name: "NN route", share: 100, fields: [F("Route", "C A I B F H D J G E", "From depot S"), F("Length", "61.4 km", "−35% vs listed"), F("Gap to best", "+15.9%", "Learned in step 4")] }], "S → C → A → I → B → F → H → D → J → G → E → S\n61.4 km")),
      S(3, "router", "router", "write", 2000, "2-opt · reverse any stretch that shortens the route · repeat until none does · F G J H D E A I C B · 52.9 km",
        "2-opt looks for pairs of legs that cross and reverses the stretch between them. After a few passes no reversal helps, and the route is 52.9 km: 14% shorter than the greedy start.",
        "Local improvement fixes what the greedy rule got wrong. Together they are the workhorse of practical routing.",
        "For each pair of positions (i, j) the stretch between them is reversed; if the route is shorter, keep it. Repeating until nothing improves reaches a 'local optimum'. It can still be above the true best, but usually within a few percent; metaheuristics escape local optima by occasionally accepting worse routes.",
        "2-opt repairs crossings by reversing stretches until no reversal helps.",
        "2-opt: undo crossings.",
        D([{ name: "2-opt", share: 100, fields: [F("Start", "NN, 61.4 km", ""), F("After", "52.9 km", "−13.8%"), F("Stop rule", "no reversal shortens the route", "Local optimum")] }], "S → F → G → J → H → D → E → A → I → C → B → S\n52.9 km")),
      S(4, "router", "router", "resp", 180000, "Brute force · all 3,628,800 orders checked · best 52.9 km (B C I A E D H J G F) · NN +15.9% · 2-opt +0.0%",
        "For ten stops a computer can try every order. The best tour is 52.9 km, exactly what 2-opt found; nearest neighbour was 15.9% above it.",
        "Brute force proves the heuristic is good, but it does not scale: 15 stops would need 87 billion routes, 40 stops would take longer than the age of the universe.",
        "The number of orders is n! (or (n−1)!/2 for a symmetric round trip). That is why every real system uses heuristics or solvers with bounds. A quick sanity check on a small instance, like this one, is how you gain trust in a heuristic before using it on large ones.",
        "Brute force checks the heuristic on a small case; it cannot scale beyond about a dozen stops.",
        "Exact answers don't scale: use heuristics.",
        D([{ name: "Comparison", share: 100, fields: [F("Listed", "94.4 km", "+78%"), F("Nearest neighbour", "61.4 km", "+15.9%"), F("2-opt", "52.9 km", "+0.0%"), F("Best (brute force)", "52.9 km", "3.6 million orders")] }], "method           km    vs best\nlisted order     94.4  +78%\nnearest neighbour 61.4 +15.9%\n2-opt            52.9   0.0%\nbrute force      52.9   0.0%")),
      S(5, "router", "rider", "write", 60000, "Two riders · split by angle (sweep) · rider 1 B F G J H 31.2 km · rider 2 D E A I C 35.3 km · total 66.5 km · longest shift 35.3 km (vs 52.9)",
        "With two riders, the stops are split by angle around the depot and each half is routed. The longest shift falls from 52.9 km to 35.3 km, but total distance rises from 52.9 to 66.5 km.",
        "More vehicles cut the longest shift and the time to the last parcel, at the price of extra distance. Choose by what the promise needs.",
        "Both riders must return to the depot, so the near-depot legs are ridden twice. The balance is also imperfect: 31.2 against 35.3 km. A VRP solver would move one stop to balance them; cluster-first, route-second (sweep, then optimise each cluster) is a common practical approach.",
        "More riders shorten the longest shift but raise total distance; I decide by the promise.",
        "More riders: shorter shifts, more km.",
        D([{ name: "Split", share: 100, fields: [F("Rider 1", "B F G J H · 31.2 km", ""), F("Rider 2", "D E A I C · 35.3 km", ""), F("Total", "66.5 km", "+26% vs one rider"), F("Longest shift", "35.3 km", "−33% vs one rider")] }], "one rider   52.9 km, longest 52.9\ntwo riders  66.5 km, longest 35.3")),
      S(6, "rider", "tms", "req", 120000, "Real constraints · bag holds 40 parcels · customer windows 10:00–13:00 · 32 stops, 41 km planned for R-08 · VRP solver, 5 s time limit",
        "On a real day each rider has a capacity (40 parcels), customers have time windows, and the shift ends at 17:00. That turns the problem into a vehicle routing problem, which a solver tackles with a time limit.",
        "A short route that breaks a time window or overloads the bag is not a route. Constraints decide which of the many short routes are allowed.",
        "VRP with time windows (VRPTW) is the standard model. Solvers typically build a first solution with a greedy insertion, then improve with local search and metaheuristics for a fixed time. Inputs matter more than the algorithm: service time per stop (2 to 4 minutes), travel times (not straight-line distance), and vehicle limits.",
        "Capacity and time windows turn TSP into VRP; solvers use construction, local search and a time limit.",
        "Add capacity and time windows: that's VRP."),
      S(7, "tms", "ratecard", "req", 120000, "Freight enquiry · 7,000 kg Kolkata → Delhi · modes: courier ₹38/kg · PTL ₹250 + ₹9/kg (min 50 kg) · FTL ₹42,000 per truck",
        "The shipper asks for a quote for 7,000 kg to Delhi. The rate card has three structures: a flat ₹38/kg, a part-load ₹250 plus ₹9/kg, and a full truck at ₹42,000.",
        "Freight pricing has fixed and variable parts. The mode that wins depends on how much you are moving.",
        "Courier is priced on weight slabs and is the same per kg whatever the volume, with a minimum. PTL shares a truck with other shippers: a booking charge plus a per-kg rate and a minimum chargeable weight (50 kg here). FTL is a fixed cost for the truck on that lane, whether it carries 3,000 kg or 7,000 kg.",
        "Courier is per kg, PTL has a booking plus per-kg rate, and FTL is a fixed cost per truck.",
        "Three cost structures: slab, part-load, whole truck.",
        D([{ name: "Rates (E.G.)", share: 100, fields: [F("Courier", "₹38 per kg", "Flat, min 0.5 kg"), F("PTL", "₹250 + ₹9 per kg", "Min chargeable 50 kg"), F("FTL", "₹42,000 per truck", "Up to 7,000 kg")] }], "kg   courier  PTL    FTL\n5    38.0     140.0  8,400\n20   38.0     35.0   2,100\n100  38.0     11.5   420\n500  38.0     9.5    84\n2000 38.0     9.1    21\n7000 38.0     9.0    6")),
      S(8, "ratecard", "truck", "write", 3600000, "7,000 kg · FTL ₹42,000 = ₹6/kg · PTL ₹63,250 = ₹9/kg · courier ₹2,66,000 = ₹38/kg · FTL wins; PTL beats courier above ~18 kg",
        "For 7,000 kg the full truck costs ₹6 a kg, part-load ₹9 and courier ₹38. The truck is six times cheaper than the courier. Below about 4,600 kg a part-load is the cheaper choice.",
        "The cheapest mode changes with the load: the key insight is that cost per kg falls as you fill a vehicle.",
        "Break-evens (E.G. rates): courier beats PTL only below about 18 kg (PTL charges a 50 kg minimum); PTL beats FTL until the load reaches about 4,500 kg (42,000 / 9.3). Real choices add transit time (FTL direct, PTL multi-stop and slower), damage risk, and whether holding goods to fill a truck delays the customer.",
        "Cost per kg falls with load; each mode wins in its own range, and consolidation moves goods up the ladder.",
        "Fill the truck: cost per kg falls."),
      S(9, "truck", "carrier", "resp", 600000, "Carrier allocation · 3 carriers on Kolkata–Delhi · A ₹6.0/kg 91% on-time · B ₹5.6/kg 82% on-time · C ₹6.4/kg 97% on-time → allocate 50/30/20",
        "Three carriers can run the lane. B is cheapest but late 18% of the time; C is most reliable but dearest. The allocation gives most freight to A, some to C for urgent loads and a little to B to keep price pressure on.",
        "The cheapest carrier is not the cheapest if lateness costs you refunds and calls. The scorecard puts a price on reliability.",
        "Allocation rules combine rate, on-time %, damage %, capacity and strategic factors. Typical: primary carrier 60 to 70%, secondary 20 to 30%, spot market for the rest. Re-score monthly and move volume towards carriers that earn it.",
        "I allocate by a scorecard of rate and reliability, with a primary, a secondary and a small price-pressure carrier.",
        "Scorecard: price and reliability."),
      S(10, "carrier", "tower", "hit", 86400000, "Control tower · freight cost per kg ₹6.1 · cost per shipment ₹61 · routes 52.9 km vs 94.4 km planned · on-time 93%",
        "The cost board shows freight at ₹6.1 per kg on this lane, the station's route kilometres per rider, and on-time delivery. The route work saved about 41 km per rider per day.",
        "A plan is only as good as its measurement. Cost per kg, km per stop and on-time are the three numbers that tell you if transport is working.",
        "Typical KPIs: cost per kg and per shipment by lane, km per stop, stops per hour, vehicle fill, on-time and first-attempt delivery. A rise in km per stop usually means routes drifted from optimal (new stops, bad addresses); a fall in vehicle fill means consolidation slipped.",
        "I track cost per kg, km per stop, vehicle fill and on-time to see whether the plan holds.",
        "Cost per kg, km per stop, fill, on-time.")
    ],
    failures: [
      { id: "none", label: "Healthy (greedy + 2-opt, right mode)", note: "" },
      { id: "listed", label: "Routes left in upload order", killNodes: ["router"],
        note: "The optimiser fails silently, so riders get stops in the order the pincodes arrived. R-08 rides 94.4 km for a job that needs 52.9 km. Every rider in the station does the same.",
        fix: "Fix: run the optimiser by default, alert when a route is more than 15% above the optimiser's estimate, and show km per stop on the station dashboard. A 41 km saving per rider across 14 riders is about 580 km a day.",
        patch: {
          "2": { type: "fail", ms: 1000, info: "Optimiser run failed (timeout) · fallback = upload order · 94.4 km", caption: "The optimiser times out and the system falls back to the upload order without telling anyone.", why: "A silent fallback hides a cost problem for weeks." },
          "3": { type: "fail", ms: 2000, info: "No 2-opt · route 94.4 km · 78% above best", caption: "Without improvement the route stays 78% above the best. Fuel and time go up.", why: "The gap between the baseline and the best is exactly what the optimiser is for." },
          "10": { type: "fail", ms: 86400000, info: "Km per stop 9.4 (target 5.3) · last parcel at 19:40 · on-time 81%", caption: "The board shows km per stop at 9.4 against a target of 5.3. Riders finish late and on-time delivery drops to 81%.", why: "Route quality shows up first in km per stop, then in lateness." }
        } },
      { id: "capacity", label: "Capacity and time windows ignored", killNodes: ["rider"],
        note: "The optimiser looks only at distance. It builds a short route that has 48 parcels for a bag of 40 and puts three customers with 10:00 to 12:00 windows at the end of the shift.",
        fix: "Fix: model capacity and time windows as hard constraints (VRPTW), include realistic service times, and measure windows met. Distance is a cost, not the rule.",
        patch: {
          "6": { type: "fail", ms: 120000, info: "Route 48 stops for a 40-parcel bag · windows not modelled · 3 stops arrive 14:30 against windows 10:00–12:00", caption: "The route is shorter, but 8 parcels do not fit the bag and three customers are reached after their window.", why: "Hard constraints decide what is allowed; distance only ranks the allowed options." },
          "10": { type: "fail", ms: 86400000, info: "First-attempt success 84% · 8 re-deliveries · km per stop 5.1 looks good", caption: "The kilometre metric looks good but first-attempt success falls to 84% because people are not home or the parcels did not fit.", why: "A cost metric alone rewards the wrong plan." }
        } },
      { id: "mode", label: "Courier used for a full-truck load", killNodes: ["carrier"],
        note: "A new coordinator books the 7,000 kg consignment with the courier because it is the only service they know. It arrives on time and costs ₹2,66,000 instead of ₹42,000.",
        fix: "Fix: a rate engine that shows cost per kg by mode for any weight, a booking rule that requires approval above a weight threshold on the courier, and a monthly report of loads that went in a more expensive mode than needed.",
        patch: {
          "7": { type: "fail", ms: 120000, info: "Enquiry booked as courier · 7,000 kg × ₹38 = ₹2,66,000 · no comparison shown", caption: "The booking tool does not show the other modes, and the coordinator confirms courier.", why: "A cost structure that nobody sees cannot be optimised." },
          "8": { type: "fail", ms: 3600000, info: "Cost per kg ₹38 vs ₹6 as FTL · 6.3× · extra ₹2,24,000", caption: "The same goods cost six times as much by courier: ₹2,24,000 extra on one consignment.", why: "Mode choice is usually a bigger lever than negotiating a few rupees off a rate." },
          "10": { type: "fail", ms: 86400000, info: "Lane cost per kg ₹11.9 this week vs ₹6.1 target · one booking explains 97% of the gap", caption: "The weekly cost board spikes. One booking explains almost the whole gap.", why: "Exception reports find single bad decisions that averages hide." }
        } }
    ],
    practice: [
      { level: "Easy", task: "How many different orders are there for 6 stops? For 12 stops?", hint1: "n factorial.", hint2: "6! = 720.", solution: "6! = 720; 12! = 479,001,600.", why: "Brute force stops being practical at about a dozen stops." },
      { level: "Easy", task: "Which is cheaper per kg for 100 kg Kolkata to Delhi: courier ₹38/kg or PTL ₹250 + ₹9/kg?", hint1: "PTL total = 250 + 9 × 100.", hint2: "Cost per kg = total / 100.", solution: "PTL = ₹1,150 = ₹11.5/kg; courier = ₹3,800 = ₹38/kg. PTL is much cheaper.", why: "Fixed charge is spread over more kg." },
      { level: "Medium", task: "From the lab, nearest neighbour gives 61.4 km and 2-opt 52.9 km. By what percent did 2-opt improve NN, and why can 2-opt never make a route longer?", hint1: "(61.4 − 52.9) / 61.4.", hint2: "2-opt only keeps a change if the route is shorter.", solution: "13.8% shorter. It only accepts reversals that shorten the route, so length can only fall or stay the same.", why: "Local search is monotone." },
      { level: "Medium", task: "Two riders: 31.2 km and 35.3 km (total 66.5). One rider: 52.9 km. If time is proportional to km, how much sooner does the last parcel arrive, and how much extra distance (and fuel at the same rate) do you pay?", hint1: "Compare the longest shift.", hint2: "Extra distance = 66.5 − 52.9.", solution: "Last parcel after 35.3 km instead of 52.9: 33% sooner. Extra distance 13.6 km (+26%). Whether it is worth it depends on the promise and rider cost.", why: "A promise-versus-cost trade-off." },
      { level: "Hard", task: "Break-even: for what load does FTL (₹42,000) equal PTL (₹250 + ₹9/kg)?", hint1: "Set 42,000 = 250 + 9 × kg.", hint2: "Solve for kg.", solution: "kg = (42,000 − 250) / 9 ≈ 4,639 kg. Below this PTL is cheaper; above it FTL is (if the truck takes it).", why: "Break-even loads drive consolidation decisions." },
      { level: "Hard", task: "Interview: 'We want to add 500 stops a day to a city with 30 riders. Describe your approach to routing.'", hint1: "Cluster first, then route.", hint2: "Think about constraints and monitoring.", solution: "Cluster stops by area (or sweep), assign clusters to riders respecting capacity and windows, route each cluster with greedy + 2-opt or a solver with a time limit, re-optimise when stops change, and monitor km per stop, windows met and first-attempt success. Compare with the current plan on a sample day before rollout.", why: "Show the pipeline, the constraints and the metrics." }
    ],
    mistakes: [
      { m: "Leaving routes in upload order", fix: "Always run an optimiser and alert on routes much longer than its estimate." },
      { m: "Optimising distance and ignoring capacity or windows", fix: "Model hard constraints; measure windows met." },
      { m: "Using straight-line distance for travel times", fix: "Use road distances and time-of-day speeds." },
      { m: "Booking courier for heavy loads", fix: "Show cost per kg by mode at booking and require approval for big weights." },
      { m: "Choosing carriers on price alone", fix: "Use a scorecard with on-time, damage and capacity." },
      { m: "Ignoring volumetric weight", fix: "Charge on the larger of actual and volumetric weight; cartonise to reduce it." },
      { m: "Trusting a heuristic without checking a small case", fix: "Compare to brute force on a small instance." },
      { m: "Measuring only km", fix: "Track km per stop together with first-attempt success and on-time." }
    ],
    daily: [
      { p: "Freight cost per kg doubled on one lane.", fix: "Look for loads booked in a more expensive mode, or low truck fill, before blaming the carrier's rate." },
      { p: "Riders say the app's route is silly.", fix: "Check addresses and service times; compare with the optimiser's estimate and landmarks riders know." },
      { p: "On-time falls although total km dropped.", fix: "Check time windows and the longest shifts; an optimiser that minimises km can create late stops." }
    ],
    spoken60: "Transport has two decisions: which mode and in what order. For the order, I build a route with a greedy nearest neighbour, improve it with 2-opt, check small cases against brute force, and use a solver with capacity and time windows for the real problem. More vehicles shorten the longest shift but add total distance. For the mode, I compare cost per kg: courier is flat, part-load has a booking charge plus a per-kg rate, a full truck is a fixed price, so cost per kg falls as the load grows. I allocate carriers by a scorecard of price and reliability.",
    interview: [
      { q: "Explain TSP and VRP and how you would solve a delivery routing problem.", a: "TSP asks for the shortest tour through n points and is NP-hard; VRP adds several vehicles and constraints such as capacity and time windows. Practically: cluster, build a route with a greedy heuristic, improve with 2-opt or local search, use a solver with a time limit, and compare with brute force on small cases.", followUp: "What if stops change during the day?", trap: "Trap: 'we will try all routes'." },
      { q: "How do you choose between courier, PTL and FTL?", a: "Compare cost per kg across modes for the weight and the lane: courier is flat per kg, PTL has a booking charge and per-kg rate, FTL is a fixed truck price. FTL wins above the break-even load (about 4,600 kg in the example), PTL in the middle, courier for small parcels. Also weigh transit time and damage.", followUp: "What if the customer needs it tomorrow?", trap: "Trap: choosing by rate per kg without the load." },
      { q: "What happens to cost and delivery time when you add a vehicle to a route?", a: "Total distance rises (extra return legs), the longest shift falls, so the last parcel arrives sooner. Choose by promise and cost.", followUp: "How would you balance the two routes?", trap: "Trap: 'both fall'." },
      { q: "How would you measure transport performance?", a: "Cost per kg and per shipment by lane, km per stop, vehicle fill, on-time and first-attempt delivery, with exception lists.", followUp: "Which would you watch daily?", trap: "Trap: a single KPI." }
    ],
    glossary: [
      { term: "TSP", plain: "Find the shortest tour through some points.", formal: "Travelling salesman problem, NP-hard.", example: "10 stops, 3.6 million orders." },
      { term: "VRP", plain: "Route several vehicles with limits.", formal: "Vehicle routing problem with capacity, windows and shifts.", example: "32 stops for R-08 (step 6)." },
      { term: "Nearest neighbour", plain: "Always go to the closest next stop.", formal: "Greedy construction heuristic.", example: "61.4 km, +15.9% over best." },
      { term: "2-opt", plain: "Undo crossings by reversing part of the route.", formal: "Local search that reverses a segment if the tour shortens.", example: "61.4 to 52.9 km." },
      { term: "Heuristic", plain: "A fast rule that gives a good answer, not always the best.", formal: "A method without an optimality guarantee.", example: "Greedy plus 2-opt." },
      { term: "Time window", plain: "The hours a customer can receive a delivery.", formal: "An interval constraint at a stop.", example: "10:00 to 12:00." },
      { term: "FTL / PTL", plain: "Full truck load / part truck load.", formal: "A whole vehicle priced per trip / shared capacity priced per kg.", example: "₹42,000 per truck / ₹9 per kg." },
      { term: "Courier", plain: "Parcel service priced per kg.", formal: "Slab-priced express service.", example: "₹38/kg." },
      { term: "Volumetric weight", plain: "Weight charged for the space a parcel takes.", formal: "L × W × H / divisor (often 5000).", example: "Carton S2: 20×15×8 / 5000 = 0.48 kg." },
      { term: "Carrier scorecard", plain: "A table scoring each carrier on price and reliability.", formal: "A weighted measure of cost, on-time, damage and capacity.", example: "A, B, C in step 9." },
      { term: "Consolidation", plain: "Combining small shipments into a bigger one.", formal: "Holding and merging loads to raise vehicle fill.", example: "Fill the truck to 7,000 kg." },
      { term: "Km per stop", plain: "Kilometres ridden for each delivery.", formal: "Route distance divided by stops served.", example: "Target 5.3, failure 9.4." }
    ],
    flashcards: [
      { q: "How many orders of n stops?", a: "n factorial (or (n−1)!/2 for a symmetric tour)." }, { q: "Nearest neighbour weakness?", a: "Greedy: leaves far stops for the end." },
      { q: "What does 2-opt do?", a: "Reverses a stretch of the route if that shortens it." }, { q: "TSP vs VRP?", a: "VRP adds several vehicles and constraints." },
      { q: "More riders effect?", a: "Shorter longest shift, more total km." }, { q: "Courier cost shape?", a: "Flat per kg." }, { q: "PTL cost shape?", a: "Booking charge plus per-kg rate, with a minimum weight." },
      { q: "FTL cost shape?", a: "Fixed per truck, so cost per kg falls with load." }, { q: "FTL vs PTL break-even in the lab?", a: "About 4,600 kg." }, { q: "Why use a carrier scorecard?", a: "Price alone ignores lateness and damage." }
    ],
    summary: [
      "A route is an ordering of stops; orderings grow factorially, so heuristics are used.",
      "Nearest neighbour is a fast greedy start; 2-opt repairs crossings.",
      "Check heuristics against brute force on small cases.",
      "More vehicles shorten the longest shift but add distance.",
      "Real routing is VRP: capacity, time windows and service times are hard constraints.",
      "Freight: courier flat per kg, PTL booking plus per kg, FTL fixed per truck.",
      "Allocate carriers by a scorecard of price and reliability.",
      "Track cost per kg, km per stop, fill and on-time."
    ],
    cheatsheet: [
      "ROUTE     NN greedy → 2-opt → solver with capacity + windows; check small cases by brute force",
      "LAB       listed 94.4 km · NN 61.4 · 2-opt 52.9 (= best) · two riders 66.5 total, longest 35.3",
      "COUNT     orders = n!  (10 → 3.6 M · 15 → 87 bn)",
      "MODE      courier flat/kg · PTL booking + per kg · FTL fixed/truck; FTL vs PTL break-even ≈ 4,600 kg",
      "CARRIER   scorecard: rate, on-time, damage, capacity; primary 60–70%, secondary 20–30%",
      "KPIs      cost per kg · km per stop · fill · on-time · first-attempt success",
      "FAIL      upload-order routes · constraints ignored · wrong mode for the load"
    ],
    checklist: [
      { kind: "Explain", text: "TSP vs VRP and why heuristics are used" },
      { kind: "Explain", text: "how nearest neighbour and 2-opt work, and their gap to best" },
      { kind: "Do", text: "compute cost per kg for courier, PTL and FTL at a given weight" },
      { kind: "Do", text: "state the distance versus longest-shift trade-off for two riders" },
      { kind: "Run", text: "Lab 4 and compare the three route lengths" }
    ],
    teachBack: "In chat, explain in your own words: in the capacity-and-windows failure the route was shorter and the delivery results were worse. Why is distance not the only thing to optimise, and which three numbers would you put on the station board?",
    whatChanged: "What changed: you ordered ten stops with nearest neighbour, 2-opt and a brute-force check, split them between two riders, and compared courier, part-load and full truck by cost per kg.",
    progressNote: "PROGRESS NOTE · Logistics course\nDone: Module 1 (order to doorstep), Module 2 (warehouse), Module 3 (inventory), Module 4 (transport and routing)\nNext: Module 5 last mile and the delivery experience\nHabits to keep: constraints before distance, cost per kg by mode, brute force on small cases\nOpen: Lab 4 output and teach-back",
    next: { id: "m5", label: "Module 5", title: "Last mile and the delivery experience", text: "We zoom into the final stretch: delivery stations and beats, first-attempt success, cash on delivery and returns to origin, address quality and ETA promises.", how: "Take the 5-question quiz, send me your score, your teach-back and your Lab 4 output, then say \"next module\"." },
    recall: [
      { q: "From Module 3: reorder point is compared against what?", options: ["Shelf stock", "Inventory position (on hand + on order)", "Last week's sales"], answer: 1, explain: "Counting orders already on the way prevents duplicate orders." },
      { q: "From Module 2: why plan a wave backwards from the cut-off?", options: ["It looks neat", "The dock cut-off is the fixed time everything must meet", "Pickers prefer it"], answer: 1, explain: "Load, pack and pick times are subtracted from the cut-off to find the release time." },
      { q: "From Module 3: a stock-out day recorded as zero sales is an example of what?", options: ["Censored demand", "Safety stock", "EOQ"], answer: 0, explain: "Sales understate demand when stock runs out." }
    ],
    compare: {
      bars: [
        { title: "Route length by method (10 stops)", sub: "From the lab, km.", unit: "km", linear: { max: 100, ticks: ["0", "25", "50", "75", "100"] }, series: [["km", "var(--c-write)"]],
          groups: [{ label: "Upload order", values: [94.4], notes: ["+78%"] }, { label: "Nearest neighbour", values: [61.4], notes: ["+15.9%"] }, { label: "2-opt", values: [52.9], notes: ["best"] }, { label: "Two riders, total", values: [66.5], notes: ["longest shift 35.3"] }], note: "A greedy start and one local-search step recover almost all of the gap." },
        { title: "Cost per kg by mode, Kolkata to Delhi", sub: "E.G. rates.", unit: "₹/kg", linear: { max: 40, ticks: ["0", "10", "20", "30", "40"] }, series: [["₹/kg", "var(--c-req)"]],
          groups: [{ label: "Courier, any weight", values: [38], notes: ["flat"] }, { label: "PTL at 500 kg", values: [9.5], notes: [""] }, { label: "PTL at 7,000 kg", values: [9], notes: [""] }, { label: "FTL at 7,000 kg", values: [6], notes: ["full truck"] }], note: "Filling the truck is the biggest lever on cost per kg." }
      ],
      grid: { title: "Which tool fits which transport problem", sub: "Catches = fixes it · Helps · None.", lab: { Y: "Catches", S: "Helps", P: "None" },
        layers: ["Route 78% too long", "Long last-parcel time", "Heavy load on courier", "Carrier misses promise", "Routes break windows"], cols: ["Optimiser (NN + 2-opt)", "More riders", "Rate engine by mode", "Carrier scorecard", "VRP with constraints"],
        cells: [["Y", "S", "P", "P", "S"], ["S", "Y", "P", "P", "S"], ["P", "P", "Y", "S", "P"], ["P", "P", "P", "Y", "P"], ["S", "P", "P", "P", "Y"]], note: "Each problem needs the right tool; the optimiser alone fixes only distance." },
      tables: [{ title: "Freight mode ladder (E.G.)", head: ["Mode", "Pricing", "Best load", "Speed", "Risk"],
        rows: [["Courier", "Flat per kg", "Under ~20 kg", "Fastest", "Cost explodes with weight"], ["PTL", "Booking + per kg", "20 kg to ~4,500 kg", "Slower, multi-stop", "Handling, delay"], ["FTL", "Fixed per truck", "4,500 kg and above", "Direct", "Low fill wastes money"]] }]
    },
    lab: {
      title: "Lab 4 · Routes and freight cost in Python", time: "about 25 minutes · free · Python 3.8 or later",
      intro: "route_lab.py orders ten stops by upload order, nearest neighbour and 2-opt, checks the best by brute force, splits the stops between two riders, and prints the cost per kg for three freight modes.",
      steps: [
        { t: "1 · Get the script", body: "Download route_lab.py (logistics-explorer/lab4/route_lab.py).", code: "logistics-explorer/lab4/route_lab.py", out: "One file, standard library only.", fix: "Brute force takes a few seconds for 10 stops." },
        { t: "2 · Predict, then run", body: "Predict how far nearest neighbour is above the best. Then run.", code: "python route_lab.py", out: "as listed (A to J): 94.4 km\nnearest neighbour 61.4 km\n2-opt 52.9 km\nbrute force 52.9 km\nnearest neighbour is 15.9% above best", fix: "'python' not found on Windows: try py." },
        { t: "3 · Two riders", body: "Read the sweep split and compare totals and longest shift.", code: "python route_lab.py", out: "rider 1: B F G J H 31.2 km · rider 2: D E A I C 35.3 km\ntotal 66.5 km vs one rider 52.9 km · longest shift 35.3 km", fix: "Try splitting into 3: how do total and longest shift change?" },
        { t: "4 · Freight modes", body: "Read the cost table and find the break-even between PTL and FTL.", code: "python route_lab.py", out: "  500  Rs 38.0  Rs 9.5  Rs 84.0   PTL\n 7000  Rs 38.0  Rs 9.0  Rs  6.0   FTL", fix: "Change the FTL price to ₹60,000: where does the break-even move?" },
        { t: "5 · Break it", body: "Move stop A to (30, 30) and re-run. Predict first: which method suffers most?", code: "stops[\"A\"] = (30, 30)", out: "Nearest neighbour and 2-opt both lengthen; the gap between listed order and best changes.", fix: "Check the brute force still finishes quickly." }
      ],
      done: "Send me in chat: your predicted vs actual NN gap, the three route lengths, the two-rider totals and the cost per kg at 500 and 7,000 kg."
    },
    quiz: { pass: 4, items: [
      { q: "How many possible orders for 10 stops?", options: ["100", "3,628,800", "10 million"], answer: 1, explain: "10! = 3,628,800." },
      { q: "In the lab, nearest neighbour was 61.4 km and the best 52.9 km. NN was about:", options: ["5% above", "16% above", "40% above"], answer: 1, explain: "61.4 / 52.9 − 1 = 15.9%." },
      { q: "Adding a second rider usually:", options: ["Lowers total km and longest shift", "Raises total km and lowers the longest shift", "Raises both"], answer: 1, explain: "Extra return legs raise the total; each rider's shift is shorter." },
      { q: "Which mode is cheapest per kg for 7,000 kg Kolkata to Delhi (E.G. rates)?", options: ["Courier", "PTL", "FTL"], answer: 2, explain: "₹6/kg FTL vs ₹9 PTL and ₹38 courier." },
      { q: "Why is distance alone a poor objective for real routing?", options: ["Distance is hard to compute", "Capacity and time windows can make a short route undeliverable", "Riders dislike short routes"], answer: 1, explain: "Constraints decide feasibility; distance ranks feasible options." }
    ] }
  };
  C.current = "m4";
  C.tracker.rows = [
    ["Course", "Logistics technologies · 10 modules · started 21 Nov 2026"],
    ["Angle", "How physical goods move and the software and data behind every move, for an analytics person who may be asked logistics cases in GCC, Big 4 and AI-company rounds"],
    ["Now", "Module 4 · Transportation and route optimisation"],
    ["Modules done", "3 of 10 (Modules 2, 3 and 4 built, waiting for your quizzes, teach-backs and labs)"],
    ["Hands-on", "0 of 4 · Lab 4: routes and freight cost in Python"],
    ["Quizzes", "None taken · Quiz 4 (5 questions) is in the Teach panel"]
  ];
})();
