/* ===== Module 1: compare tab, lab, quiz (part G) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function mo(v) { return (Math.round(v * 10) / 10) + " mo"; }
  function pct(v) { return (Math.round(v * 10) / 10) + "%"; }

  M.compare = {
    bars: [
      { title: "Months until the first measured business result",
        sub: "E.G. illustrative, from the two replays in this module. Linear scale.",
        linear: { max: 16, ticks: ["0", "4 mo", "8 mo", "12 mo", "16 mo"], fmt: mo },
        series: [["Months to first measured value", "var(--c-hit)"]],
        groups: [
          { label: "Use-case-led (healthy flow)", values: [3.2], notes: ["goal to value review in about 96 days"] },
          { label: "Platform first, no use case", values: [15], notes: ["month 15: still no decision changed"] }
        ],
        note: "Both build a warehouse. The difference is the order: the use-case-led team builds only what the first decision needs, so value and trust arrive while the platform is still small." },
      { title: "The churn numbers in this module",
        sub: "Monthly churn, %. E.G. illustrative. The two experiment groups are high-risk customers, so their churn is far above the company average.",
        linear: { max: 25, ticks: ["0%", "5%", "10%", "15%", "20%", "25%"], fmt: pct },
        series: [["Churn", "var(--c-req)"]],
        groups: [
          { label: "High-risk control (no offer)", values: [23] },
          { label: "High-risk treated (offer)", values: [19], notes: ["the 4-point gap is the campaign's real effect"] },
          { label: "Company churn before", values: [6.0] },
          { label: "Company churn after use case 1", values: [5.6], notes: ["≈ 4,320 customers kept a month"] },
          { label: "Company target", values: [4.0], notes: ["1.6 points still to go: the case for use case 2"] }
        ],
        note: "Read the treated group's 19% alone and the campaign looks like a disaster. Only the control group's 23% shows it worked." }
    ],
    grid: {
      title: "Who does what in the churn use case",
      sub: "Owns = accountable, one per row; Helps = consulted or does part of the work; · = informed or not involved. A RACI-style view, simplified.",
      lab: { Y: "Owns", S: "Helps", P: "·" },
      layers: ["Set the business goal", "Score and pick use cases", "Define churn", "Maintain definition + quality", "Build pipelines + tables", "Build the model", "Run the campaign", "Measure value", "Approve next funding"],
      cols: ["CEO", "CFO", "Head of Growth", "Data lead", "Steward", "Data engineers", "Data scientist"],
      cells: [
        ["Y", "S", "S", "S", "P", "P", "P"],
        ["S", "S", "S", "Y", "P", "S", "S"],
        ["P", "Y", "S", "S", "S", "P", "P"],
        ["P", "P", "P", "S", "Y", "S", "P"],
        ["P", "P", "P", "S", "S", "Y", "P"],
        ["P", "P", "S", "S", "P", "S", "Y"],
        ["P", "P", "Y", "P", "P", "P", "S"],
        ["P", "S", "S", "Y", "P", "P", "S"],
        ["Y", "S", "S", "S", "P", "P", "P"]
      ],
      note: "Notice the business owns the goal, the meaning of churn and the action; the data team owns the method and the machinery. If the data lead 'owns' the churn definition, nobody in the business feels bound by it."
    },
    tables: [
      { title: "The parts of a data strategy",
        head: ["Part", "Question it answers", "Artifact", "In FreshBasket", "Module"],
        rows: [
          ["Business alignment", "Which goals and decisions?", "Goal statement, KPI tree", "Churn 6% → 4%, owner CEO", "1, 2"],
          ["Use-case portfolio", "What first, what not now?", "Scoring matrix, roadmap", "Churn targeting now, alerts next", "2, 10"],
          ["Current state", "What do we have, how good is it?", "Data inventory, maturity score", "Support tickets RED", "3"],
          ["Architecture and platform", "Where does data live and flow?", "Architecture diagram, layers", "3 pipelines → gold.customer_month", "4"],
          ["Governance and quality", "Who decides what it means?", "Glossary, owners, quality rules", "CFO owns churn, v1.0 certified", "5"],
          ["Privacy and security", "What may we use, for what?", "Classification, privacy check", "Ticket text excluded", "6"],
          ["Operating model and people", "Who does the work, with which skills?", "Team design, RACI, literacy plan", "2 DE, 3 analysts, 1 DS", "7"],
          ["Value measurement", "Did it work, in money?", "Experiment readout, value review", "Holdout: −4 points, ₹39 L/month", "8"]
        ] },
      { title: "Defensive vs offensive data strategy (DalleMule and Davenport, HBR 2017)",
        head: ["", "Defence", "Offence"],
        rows: [
          ["Goal", "Control risk, one source of truth", "Grow revenue and customers"],
          ["Typical work", "Quality, master data, compliance, security", "Analytics, personalisation, data products"],
          ["Example here", "Certified churn definition, privacy check", "Churn-risk campaign"],
          ["Leans this way", "Banks, insurers, healthcare", "Retail, consumer apps, media"],
          ["Fails when overdone", "Locked-down data nobody can use", "Many numbers, no trust, privacy incidents"]
        ] },
      { title: "Four terms people mix up",
        head: ["Term", "Answers", "Example", "Owned by"],
        rows: [
          ["Data strategy", "Why, which decisions, in what order, how proven", "Churn first, alerts next, holdout", "Business leadership with the data lead"],
          ["Data architecture", "How data is stored, moved and served", "Bronze → silver → gold in a warehouse", "Data or enterprise architect"],
          ["Data governance", "Who decides meaning, quality and use", "CFO owns churn, steward, privacy rules", "Data owners, a governance council"],
          ["Data management", "Doing all of the above day to day", "Running pipelines, quality checks, catalog", "Data team and stewards"]
        ] },
      { title: "Platform-first vs use-case-led",
        head: ["", "Platform first", "Use-case-led"],
        rows: [
          ["Starts with", "Vendor selection, ingest everything", "A goal and one scored use case"],
          ["First value", "Often 12+ months, if ever", "About one quarter"],
          ["Governance", "Separate paper project", "Owners and definitions the use case needs"],
          ["Running cost", "High: every table loaded is maintained", "Grows with proven use"],
          ["Leadership trust", "Falls while waiting", "Rises with each value review"],
          ["Risk", "Expensive platform with no users", "Short-term fixes that do not get reused (avoid by building in layers)"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · One customer list, three churn numbers, one strategy page",
    time: "about 25 minutes · free · needs Python 3 (no extra packages) and a text editor",
    intro: "Part A reproduces the step 5 problem with 12 customers: three teams, three definitions, three different churn rates from the same data. Then you write the one certified definition and see the agreed number. Part B turns the FreshBasket flow into your own one-page data strategy, which is also Mini-project 1. Commands are shown for Windows PowerShell with Mac and Linux alternatives in comments.",
    steps: [
      { t: "A1 · Make a folder and check Python", body: "Any Python 3 version from the last few years works.",
        code: "mkdir ds-lab\ncd ds-lab\npython --version        # Mac/Linux:  python3 --version",
        out: "Python 3.12.x   (any 3.x is fine)",
        fix: "'python' opens the Microsoft Store or is not recognized: use  py --version  and run the scripts with  py  instead.\n'mkdir: already exists': just run  cd ds-lab ." },
      { t: "A2 · Save the three-definitions script", body: "Save this as churn.py in ds-lab (notepad churn.py on Windows, nano churn.py on Mac). Each customer has: days since last order, days since last app login, cancelled this month?",
        code: "customers = {\n    \"C01\": (3, 1, False),  \"C02\": (45, 2, False), \"C03\": (12, 70, False),\n    \"C04\": (90, 95, True), \"C05\": (35, 40, False), \"C06\": (5, 3, False),\n    \"C07\": (61, 64, False), \"C08\": (20, 8, True), \"C09\": (33, 31, False),\n    \"C10\": (8, 6, False),  \"C11\": (100, 2, False), \"C12\": (2, 1, False),\n}\nrules = {\n    \"Marketing: no order in 30 days\":  lambda o, l, c: o > 30,\n    \"Finance:   cancelled this month\": lambda o, l, c: c,\n    \"Product:   no login in 60 days\":  lambda o, l, c: l > 60,\n}\nfor name, rule in rules.items():\n    churned = [cid for cid, v in customers.items() if rule(*v)]\n    print(f\"{name:34} {len(churned):2} of 12 = {100*len(churned)/12:4.1f}%  {churned}\")",
        out: "(no output, it is just saved)",
        fix: "Notepad saved it as churn.py.txt: in Save As choose 'All files', or run  Rename-Item churn.py.txt churn.py .\nKeep the indentation exactly (4 spaces) when you paste." },
      { t: "A3 · Run it: one dataset, three answers", body: "Same 12 customers. Look at how far apart the numbers are, and which customers each team counts.",
        code: "python churn.py         # Mac/Linux:  python3 churn.py",
        out: "Marketing: no order in 30 days      6 of 12 = 50.0%  ['C02', 'C04', 'C05', 'C07', 'C09', 'C11']\nFinance:   cancelled this month     2 of 12 = 16.7%  ['C04', 'C08']\nProduct:   no login in 60 days      3 of 12 = 25.0%  ['C03', 'C04', 'C07']",
        fix: "'SyntaxError' near f\"...\": your Python is older than 3.6. Install a current Python 3.\n'IndentationError': a line inside the loop lost its 4 leading spaces.\nNote: only C04 is churned by all three rules. C11 has not ordered in 100 days but logs in daily: is that customer gone?" },
      { t: "A4 · Add the certified company definition", body: "Append these lines to the end of churn.py. This is the rule the CFO signed in step 6: cancelled this month, or no order for 60 days.",
        code: "\n# The agreed company definition, written down once with an owner\nAGREED = \"cancelled this month, or no order in 60 days\"\nagreed = [cid for cid, (o, l, c) in customers.items() if c or o > 60]\nprint(f\"\\nAgreed ({AGREED}): {len(agreed)} of 12 = {100*len(agreed)/12:.1f}%  {agreed}\")\n\n# then run again:\n# python churn.py",
        out: "Marketing: no order in 30 days      6 of 12 = 50.0%  ['C02', 'C04', 'C05', 'C07', 'C09', 'C11']\nFinance:   cancelled this month     2 of 12 = 16.7%  ['C04', 'C08']\nProduct:   no login in 60 days      3 of 12 = 25.0%  ['C03', 'C04', 'C07']\n\nAgreed (cancelled this month, or no order in 60 days): 4 of 12 = 33.3%  ['C04', 'C07', 'C08', 'C11']",
        fix: "'NameError: customers is not defined': you saved the new lines in a new file. They must go at the end of churn.py.\nThe agreed list differs: check the rule is  c or o > 60 , not  o >= 60 .\nThink: is the agreed rule 'right'? No rule is perfectly right. It is useful because it is one rule, owned and written down." },
      { t: "B1 · Write your goal line", body: "Pick a subscription business you know. Fill in the line below in a text file called strategy.txt. If you cannot fill every blank, the goal is not ready yet.",
        code: "GOAL      Reduce/increase ________ from ____ to ____ by ________\nOWNER     ________ (a business leader, not the data team)\nWHY       ________ (what it is worth: customers, rupees, risk)",
        out: "GOAL      Reduce monthly subscriber churn from 5.0% to 3.5% by Dec 2027\nOWNER     Chief Growth Officer\nWHY       ~40,000 subscribers lost a month; each worth ~₹180 margin a month",
        fix: "Your goal has no number ('improve engagement'): ask which number leadership already reviews every month, and use that.\nYour owner is 'the data team': choose the leader whose bonus depends on the number." },
      { t: "B2 · Fill in the one-page template", body: "Copy this into strategy.txt under the goal and fill it in. Keep it to one page: if it does not fit, cut detail, not sections.",
        code: "USE CASES        value  feas.  score  decision\n1 ____________     _      _      __    START / NEXT / PARK\n2 ____________     _      _      __\n3 ____________     _      _      __\nFIRST USE CASE   decision it changes: ____________   business owner: ________\nDATA NEEDED      source · owner · fresh · quality · personal? · R/A/G\nDEFINITION       ________ means ________   owner: ____   steward: ____\nPRIVACY          use: ________   exclude: ________\nPROVE IT         holdout __% · outcome ____ · value = saved × ₹__ − cost\nOFFENCE          ________          DEFENCE   ________\nNOT NOW          ________ because ________\nRHYTHM           value review monthly · roadmap refresh quarterly",
        out: "A filled page, about 15 lines. Compare with the decode of steps 2, 4, 6, 10 and 13 in the scene: each section has a matching example there.",
        fix: "Stuck on 'value': give a rough rupee range and mark it E.G. A strategy needs an estimate, not precision.\nStuck on 'feasibility': ask 'does the data exist, is it linked by customer id, and could we ship in a quarter?'" },
      { t: "B3 · Check it against the acceptance criteria", body: "Tick each line. Every unticked line is a gap to fix before you send it.",
        code: "[ ] goal has metric, baseline, target, date, business owner\n[ ] 3 use cases scored; one START, one PARK, each with a reason\n[ ] first use case names the decision it changes and who acts\n[ ] each data source has a R/A/G fitness score\n[ ] the key metric has one written definition, an owner and a steward\n[ ] value plan includes a random control group\n[ ] one offence item and one defence item\n[ ] a NOT NOW list exists",
        out: "8 of 8 ticked → send strategy.txt in chat as Mini-project 1.",
        fix: "Fewer than 6 ticked: re-read the caption and Why line of the matching step in the scene, then fix that section." }
    ]
  };

  M.quiz = { pass: 4, items: [
    { q: "Which is the best statement of a data strategy?",
      options: ["Migrate all company data to a cloud lakehouse in 12 months", "Reduce churn from 6% to 4% in a year, starting with churn-risk targeting measured against a holdout, then delivery alerts", "Become a data-driven organisation with a strong data culture"], answer: 1,
      explain: "It has a measurable goal, a chosen first use case, a sequence and a way to prove value. The first is an architecture project; the third is a slogan." },
    { q: "Marketing reports 9% churn, Finance 6%. What fixes this for good?",
      options: ["A faster warehouse", "One accountable owner, one written definition in the glossary, and one certified table everyone uses", "A new dashboard that shows both numbers"], answer: 1,
      explain: "It is a definition problem. Ownership and a certified implementation stop it coming back. Showing both numbers keeps the argument alive." },
    { q: "In the experiment, the treated high-risk group churned at 19%. What do you need before calling it a success?",
      options: ["Nothing: 19% is lower than before", "The control group's churn (23%): the gap is the real effect", "A more accurate model"], answer: 1,
      explain: "High-risk customers churn a lot anyway. Only the randomised control tells you what would have happened without the offer." },
    { q: "Which use case should usually go first?",
      options: ["The one with the newest technology", "One that is high in both value and feasibility, with a business owner ready to act", "The one the data team finds most interesting"], answer: 1,
      explain: "Value without feasibility stalls; feasibility without value does not earn trust. A keen business owner makes sure the decision actually changes." },
    { q: "Which item is defensive data strategy?",
      options: ["A churn-risk retention campaign", "Personalised product recommendations", "One certified revenue number and deleting personal data after its retention period"], answer: 2,
      explain: "Defence is control: quality, single source of truth, compliance. The other two are offence: growth from data." }
  ] };
})();
