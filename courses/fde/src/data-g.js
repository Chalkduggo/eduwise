/* ===== Module 1: compare tab, lab, quiz (part G). Lab outputs are real runs of lab1/fde_lab.py on Python 3.13 ===== */
(function () {
  var M = window.COURSE.modules.m1;

  M.compare = {
    bars: [
      { title: "FDE hours per week as the deployment grows",
        sub: "E.G. from this module's load model: hand-run refresh (3 + 4.5 h per depot) vs automated and handed over (6 + 0.8 h per depot). One FDE has about 40 hours.",
        linear: { max: 100, ticks: ["0", "25 h", "50 h", "75 h", "100 h"], fmt: function (v) { return Math.round(v) + " h"; } },
        series: [["Hero mode (by hand)", "var(--c-fail)"], ["Automated + handed over", "var(--c-hit)"]],
        groups: [
          { label: "2 depots (the pilot)", values: [12, 7.6], notes: ["looks fine", "looks fine"] },
          { label: "8 depots", values: [39, 12.4], notes: ["a full week of your time", ""] },
          { label: "20 depots", values: [93, 22], notes: ["impossible for one person", "the customer's team and product tooling take over"] }
        ],
        note: "At pilot size the two approaches look the same, which is why hero mode is tempting. The difference only appears when the customer says yes to expansion, which is the moment you most need to be free." }
    ],
    grid: {
      title: "Which habit prevents which failure",
      sub: "Stops = removes the failure · Limits = reduces the damage · None = no effect. For this module's deployment.",
      lab: { Y: "Stops", S: "Limits", P: "None" },
      layers: ["Built exactly what was asked", "Access starts late", "Numbers not trusted", "Scope creep", "Hero mode", "Lessons never reach product"],
      cols: ["Shadow users", "Signed metrics", "Access on day 0", "Reconcile with their report", "Out-of-scope list", "Harden + hand over", "Field feedback"],
      cells: [
        ["Y", "S", "P", "P", "P", "P", "P"],
        ["P", "P", "Y", "P", "S", "P", "P"],
        ["S", "P", "S", "Y", "P", "S", "P"],
        ["S", "Y", "P", "P", "Y", "P", "P"],
        ["P", "P", "P", "P", "S", "Y", "S"],
        ["S", "P", "P", "P", "P", "P", "Y"]
      ],
      note: "No single habit prevents everything. Discovery and signed metrics protect the value; day-0 access and reconciliation protect the timeline and trust; the out-of-scope list protects the date; handover and feedback protect the future."
    },
    tables: [
      { title: "FDE and the roles next to it",
        head: ["Role", "Main job", "Writes production code?", "Measured on", "Overlap with FDE"],
        rows: [
          ["Forward Deployed Engineer", "Make the platform deliver value at a customer", "Yes, daily", "Adoption and customer outcomes; product insight", "-"],
          ["Product software engineer", "Build the core product for all customers", "Yes, daily", "Product quality and velocity", "Same engineering bar; FDE builds on top and feeds back"],
          ["Solutions / sales engineer", "Help win the deal: demos, proofs of concept", "Some, mostly demos", "Deals won", "Customer-facing; FDE goes deeper and stays after the sale"],
          ["Consultant / systems integrator", "Deliver a custom project", "Often", "Project delivered, billable hours", "Delivery skills; FDE improves a product instead of one-off work"],
          ["Customer success manager", "Retention and relationship", "No", "Renewal, expansion, health scores", "Adoption focus; FDE does the technical work"],
          ["Data engineer (in-house)", "Pipelines and models for their own company", "Yes", "Data reliability for internal users", "Same data skills; FDE does them in someone else's systems"]
        ] },
      { title: "The artifact at each step of the loop",
        head: ["Step", "Artifact", "Who signs or uses it"],
        rows: [
          ["Kickoff", "Kickoff notes: ask, pain, cast, open questions", "You, account team"],
          ["Access", "Access request ticket + security pack", "IT, security"],
          ["Discovery", "Shadow notes, workflow map with timings", "You, users"],
          ["Problem", "One-sentence problem statement", "Users, then sponsor"],
          ["Scope", "One-page pilot scope with metrics and NOT list", "Sponsor"],
          ["Data + model", "Pipeline config, checks, model definitions", "You, customer data owner"],
          ["Test", "User test notes and change log", "Users, champion"],
          ["Harden", "Runbook, alert config, permission map", "Customer owner, on-call"],
          ["Measure + readout", "Weekly note, readout deck", "Sponsor, sponsor's boss"],
          ["Feedback", "Product request with evidence", "Your product team"]
        ] },
      { title: "Kickoff questions that change the build",
        head: ["Ask", "Why it matters"],
        rows: [
          ["What happens today when this goes wrong, and who notices first?", "Finds the user and the moment of pain"],
          ["Who could have prevented it, and when do they decide?", "Finds the decision you can improve"],
          ["What will you tell your boss in 90 days if this worked?", "Gets the sponsor's success metric"],
          ["What is the number today, and where does it come from?", "Baseline, and the report you must reconcile with"],
          ["Who can say no to this project?", "Names the gatekeepers before they surprise you"],
          ["Who on your team will own this after we leave?", "Plans the handover from day 0"]
        ] },
      { title: "Where FDE skills meet your data and BI background",
        head: ["You already do", "As an FDE it becomes"],
        rows: [
          ["Gather requirements for a dashboard", "Discovery: find the decision, then decide whether a dashboard is the answer"],
          ["Build pipelines in your company's warehouse", "Land data from a customer's systems you have never seen, through their security process"],
          ["Define KPIs and metric trees", "Agree success criteria and a control group with a sponsor, then report against them"],
          ["Reconcile reports with finance", "Reconcile your first numbers with the customer's long-standing report before any demo"],
          ["Hand dashboards to business users", "Drive adoption, measure usage, hand operational ownership to the customer"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · Baseline a customer problem, resolve messy names, suggest assignments",
    time: "about 25 minutes · free · Python 3.8 or newer, no extra packages, runs only on your machine",
    intro: "A tiny, fake copy of the Northwind pilot. The script generates 400 shipments (the TMS export) and a planners' capacity sheet in which every carrier is spelled differently. Part A measures the baseline you would put in the scope. Part B shows the naive join failing and entity resolution fixing it. Part C makes the morning carrier suggestion. All data is invented and stays on your laptop.",
    steps: [
      { t: "1 · Make a folder and check Python", body: "Any Python 3.8 or newer works.",
        code: "mkdir fde-lab\ncd fde-lab\npython --version        # Mac/Linux:  python3 --version",
        out: "Python 3.13.x   (any 3.8+ is fine)",
        fix: "'python' opens the Microsoft Store or is not recognized: use  py --version  and run the script with  py  instead." },
      { t: "2 · Save the lab script", body: "Save this as fde_lab.py in that folder. Read the three functions before you run it: part_a is discovery maths, key() is the entity-resolution rule, part_c is the late-risk rule turned into a suggestion.",
        code: "import csv, io, random, re\nfrom collections import Counter, defaultdict\n\n# Lab 1 for the FDE Explorer: a tiny, fake copy of the Northwind Freight pilot.\n# Everything is generated here; no network, no files outside this folder.\nrandom.seed(7)\nCARRIERS = [\"Rapid Haul Ltd\", \"BlueLine Logistics\", \"Coastal Freight Co\", \"Northstar Transport\"]\nLATE_RATE = {\"Rapid Haul Ltd\": 0.06, \"BlueLine Logistics\": 0.18, \"Coastal Freight Co\": 0.09, \"Northstar Transport\": 0.12}\n# How each carrier is spelled in the planners' capacity spreadsheet (the messy source)\nSHEET_SPELLING = {\"Rapid Haul Ltd\": \"RAPID HAUL\", \"BlueLine Logistics\": \"Blue-Line Logistics Ltd.\",\n                  \"Coastal Freight Co\": \"Coastal Freight\", \"Northstar Transport\": \"northstar transport\"}\n\n# 1. The TMS export: 400 shipments over 4 weeks at 2 depots\ntms = io.StringIO()\nw = csv.writer(tms); w.writerow([\"shipment_id\", \"depot\", \"carrier\", \"late\", \"penalty\"])\nfor i in range(400):\n    c = random.choice(CARRIERS); late = random.random() < LATE_RATE[c]\n    w.writerow([f\"S{i+1:04d}\", random.choice([\"Leeds\", \"Bristol\"]), c, int(late), 450 if late else 0])\nrows = list(csv.DictReader(io.StringIO(tms.getvalue())))\n\n# 2. The planners' spreadsheet: tomorrow's spare trucks per carrier\nsheet = [{\"carrier\": SHEET_SPELLING[c], \"spare_trucks\": n} for c, n in zip(CARRIERS, [3, 9, 0, 4])]\n\ndef part_a():\n    late = sum(int(r[\"late\"]) for r in rows); cost = sum(int(r[\"penalty\"]) for r in rows)\n    print(f\"A \u00b7 baseline: {len(rows)} shipments, {late} late = {100*late/len(rows):.1f}%, penalties {cost:,} in 4 weeks\")\n    by = defaultdict(lambda: [0, 0])\n    for r in rows: by[r[\"carrier\"]][0] += 1; by[r[\"carrier\"]][1] += int(r[\"late\"])\n    for c, (n, l) in sorted(by.items(), key=lambda kv: -kv[1][1] / kv[1][0]):\n        print(f\"    {c:<22} {n:>3} loads  {100*l/n:5.1f}% late\")\n\ndef key(name):  # entity resolution: one normal form per carrier\n    k = re.sub(r\"[^a-z ]\", \" \", name.lower())\n    k = re.sub(r\"\\b(ltd|co|inc|limited|logistics|transport|freight|haul)\\b\", \" \", k)\n    return re.sub(r\"\\s+\", \"\", k)\n\ndef part_b():\n    tms_names = {r[\"carrier\"] for r in rows}\n    naive = [s for s in sheet if s[\"carrier\"] in tms_names]\n    print(f\"B \u00b7 naive join on name: {len(naive)} of {len(sheet)} sheet rows match the TMS\")\n    lookup = {key(c): c for c in tms_names}\n    for s in sheet:\n        print(f\"    {s['carrier']:<26} -> key {key(s['carrier']):<10} -> {lookup.get(key(s['carrier']), 'NO MATCH')}\")\n    matched = sum(1 for s in sheet if key(s[\"carrier\"]) in lookup)\n    print(f\"  after normalising: {matched} of {len(sheet)} match\")\n\ndef part_c():\n    lookup = {key(c): c for c in CARRIERS}\n    spare = {lookup[key(s[\"carrier\"])]: s[\"spare_trucks\"] for s in sheet}\n    print(\"C \u00b7 tomorrow's 5 loads, carrier suggestion (lowest late rate with a spare truck):\")\n    by = defaultdict(lambda: [0, 0])\n    for r in rows: by[r[\"carrier\"]][0] += 1; by[r[\"carrier\"]][1] += int(r[\"late\"])\n    rank = sorted(CARRIERS, key=lambda c: by[c][1] / by[c][0])\n    for i in range(5):\n        pick = next((c for c in rank if spare[c] > 0), None)\n        spare[pick] -= 1\n        print(f\"    L{i+1}: {pick}  (spare left {spare[pick]})\")\n\npart_a(); part_b(); part_c()\n",
        out: "(no output, it is just saved)",
        fix: "Notepad saved it as fde_lab.py.txt: in Save As choose 'All files'.\nKeep the indentation exactly (4 spaces) when you paste." },
      { t: "3 · Run it and read part A as a sponsor would", body: "Part A is the baseline for the scope one-pager. Which carrier would you look at first, and what number would you put in the success criteria?",
        code: "python fde_lab.py     # Mac/Linux:  python3 fde_lab.py",
        out: "A · baseline: 400 shipments, 61 late = 15.2%, penalties 27,450 in 4 weeks\n    BlueLine Logistics     104 loads   25.0% late\n    Northstar Transport    102 loads   15.7% late\n    Coastal Freight Co      96 loads   11.5% late\n    Rapid Haul Ltd          98 loads    8.2% late",
        fix: "Different numbers: random.seed(7) was changed or the script was edited. Copy it again.\nThink: BlueLine is late on 1 load in 4, three times Rapid Haul's rate. That is the 'carrier running late' pattern planners described." },
      { t: "4 · Read part B: the join that matches nothing", body: "Predict before reading: how many of the 4 sheet rows match the TMS by name? Then check, and look at the key each name becomes.",
        code: "# already printed by the same run",
        out: "B · naive join on name: 0 of 4 sheet rows match the TMS\n    RAPID HAUL                 -> key rapid      -> Rapid Haul Ltd\n    Blue-Line Logistics Ltd.   -> key blueline   -> BlueLine Logistics\n    Coastal Freight            -> key coastal    -> Coastal Freight Co\n    northstar transport        -> key northstar  -> Northstar Transport\n  after normalising: 4 of 4 match",
        fix: "Try it: add a 5th sheet row {\"carrier\": \"Rapid Haulage\"} and rerun part B in your head. key() gives 'rapidhaulage', which matches nothing. That is why real deployments keep a mapping table people can correct, and show unmatched rows instead of dropping them." },
      { t: "5 · Read part C, then change one number", body: "Coastal Freight has the second-best record but 0 spare trucks, so the rule skips it. Predict: if Rapid Haul has only 1 spare truck instead of 3, which carriers get the 5 loads? Change [3, 9, 0, 4] to [1, 9, 0, 4] and rerun.",
        code: "sheet = [{\"carrier\": SHEET_SPELLING[c], \"spare_trucks\": n} for c, n in zip(CARRIERS, [1, 9, 0, 4])]",
        out: "C · tomorrow's 5 loads, carrier suggestion (lowest late rate with a spare truck):\n    L1: Rapid Haul Ltd  (spare left 0)\n    L2: Northstar Transport  (spare left 3)\n    L3: Northstar Transport  (spare left 2)\n    L4: Northstar Transport  (spare left 1)\n    L5: Northstar Transport  (spare left 0)",
        fix: "Default run prints L1-L3 Rapid Haul, L4-L5 Northstar.\nThink like an FDE: is putting 4 loads on one carrier wise? A planner would say no. That is the kind of rule change you learn from overrides (step 10)." },
      { t: "6 · Write it up as a mini readout", body: "In 4 lines for the VP: the baseline (part A), the data problem you found and fixed (part B), what the suggestion rule does and one weakness (part C), and the one metric you would track in the pilot.",
        code: "# no code: 4 lines of plain English",
        out: "E.G. Baseline 15.2% late, 1 in 4 BlueLine loads late. Carrier names matched 0 of 4 until normalised (now 4 of 4; new spellings need a mapping table). Rule suggests the most reliable carrier with a spare truck, but piles loads onto one carrier. Track: late % at pilot depots vs control.",
        fix: "Over 4 lines? Cut adjectives first. Sponsors read the first line and the number." }
    ],
    done: "Send me your part A answer (which carrier, which metric), your part C prediction and result, and your 4-line readout in chat. I will review them as a sponsor and as an FDE lead would."
  };

  M.quiz = { pass: 4, items: [
    { q: "A sponsor asks for a dashboard. After shadowing, you find the users' real problem is a decision made at 08:00 with missing information. What do you do?",
      options: ["Build the dashboard as asked; the sponsor pays", "Write a problem statement around the decision, show it to the sponsor with the users' evidence, and agree what to build and how to measure it", "Build what the users need and tell the sponsor at the readout"], answer: 1,
      explain: "Bring the sponsor with you, using evidence. Building only what was asked misses the value; surprising the sponsor at the end loses their trust." },
    { q: "Which is the best primary success metric for the Northwind pilot?",
      options: ["The dashboard is delivered by the end of the month", "Late deliveries at pilot depots fall from 11.2% to under 9.0%, compared with control depots", "Planners say they like the new tool"], answer: 1,
      explain: "A business outcome, with baseline, target and a control. Delivery is an output; satisfaction is useful but not the outcome the sponsor pays for." },
    { q: "Why file the access request on day 0, before you know exactly what you will build?",
      options: ["Security teams like early paperwork", "Access is usually the slowest, approval-gated step; starting it first lets it run in parallel with discovery", "So you can start building right away without discovery"], answer: 1,
      explain: "You already know which systems hold the data. A narrow, read-only request filed on day 0 lands around when you are ready to build, instead of weeks after." },
    { q: "Your first live numbers show 312 late loads last month; the VP's long-standing report says 287. What first?",
      options: ["Show yours: the new pipeline is more accurate", "Reconcile: compare definitions (late threshold, timestamps, time zone, cancellations) row by row, agree one definition with the report owner, then show it", "Hide the late-load count until the numbers match"], answer: 1,
      explain: "A mismatch is a trust problem first. Find the definitional difference, agree it with the owner, and explain it, so your numbers strengthen the story instead of starting an argument." },
    { q: "The pilot works, but each morning you run a script from your laptop to refresh the data. Is it deployed?",
      options: ["Yes, users have fresh data every day", "No: it depends on you. It needs a scheduled pipeline, tests, alerts to the customer's on-call, a runbook and a named owner", "Yes, as long as you document the script"], answer: 1,
      explain: "If it stops when you are ill, it is a demo. Deployed means it runs, is watched and is owned without you. The Hero-mode replay shows what happens when you are ill for three days." }
  ] };
})();
