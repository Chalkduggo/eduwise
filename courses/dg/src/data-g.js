/* ===== Module 1: compare tab, lab, quiz (part G) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function d(v) { return (Math.round(v * 10) / 10) + " d"; }
  function m(v) { return (Math.round(v * 100) / 100) + " M"; }

  M.compare = {
    bars: [
      { title: "Days to get standard data access",
        sub: "E.G. illustrative, from the replays in this module. Linear scale.",
        linear: { max: 25, ticks: ["0", "5 d", "10 d", "15 d", "20 d", "25 d"], fmt: d },
        series: [["Days to access", "var(--c-write)"]],
        groups: [
          { label: "Policy-based, owner for exceptions (healthy)", values: [1.2], notes: ["consent filter + masking applied automatically"] },
          { label: "No owner: every request waits for the council", values: [21], notes: ["then the analyst gets an emailed CSV anyway"] },
          { label: "Open access, no purpose check", values: [0], notes: ["instant, and the cause of the breach"] }
        ],
        note: "Fast is not the goal on its own: open access is fastest of all. The healthy flow is fast and safe, because the decisions were made once, as policy, before anyone asked." },
      { title: "'Active subscribers' on the board dashboard",
        sub: "Millions. E.G. illustrative numbers from the scene.",
        linear: { max: 10, ticks: ["0", "2 M", "4 M", "6 M", "8 M", "10 M"], fmt: m },
        series: [["Active subscribers", "var(--c-req)"]],
        groups: [
          { label: "Finance table (old rule)", values: [8.10] },
          { label: "Product table (streamed in 30 days)", values: [8.60] },
          { label: "Marketing table (ever paid)", values: [9.40] },
          { label: "Certified v1.0", values: [8.13], notes: ["one number, one owner, one rule"] },
          { label: "Day 41 with rules on paper only", values: [0.31], notes: ["renamed column silently nulls the plan"] }
        ],
        note: "The first three are each correct for their own rule; the problem was that all three were called 'active subscribers'. The last bar is what happens when rules exist only in a document." }
    ],
    grid: {
      title: "Who does what for the Subscriber domain",
      sub: "Owns = accountable, one per row; Helps = responsible or consulted; · = informed or not involved. A RACI-style view, simplified.",
      lab: { Y: "Owns", S: "Helps", P: "·" },
      layers: ["Assign domain ownership", "Define 'active subscriber'", "Maintain glossary + rules", "Classify columns", "Run pipelines + controls", "Approve standard access", "Approve exceptions (exports)", "Handle erasure requests", "Report governance metrics"],
      cols: ["Council", "Owner", "Steward", "Platform team", "Security", "DPO / legal", "Consumers"],
      cells: [
        ["Y", "S", "P", "P", "P", "P", "P"],
        ["P", "Y", "S", "P", "P", "P", "S"],
        ["P", "S", "Y", "S", "P", "P", "P"],
        ["P", "S", "Y", "S", "S", "S", "P"],
        ["P", "P", "S", "Y", "S", "P", "P"],
        ["P", "S", "Y", "S", "P", "P", "P"],
        ["P", "Y", "S", "P", "S", "S", "P"],
        ["P", "S", "S", "S", "P", "Y", "P"],
        ["P", "S", "Y", "S", "P", "P", "P"]
      ],
      note: "The business owns meaning and exceptions, the steward runs the routine, the platform team runs the machinery, and privacy experts own the legal process. If the platform team 'owns' the definition, nobody in the business feels bound by it."
    },
    tables: [
      { title: "The parts of data governance",
        head: ["Part", "Question it answers", "Artifact", "In ReelBox", "Module"],
        rows: [
          ["Roles and decision rights", "Who decides?", "RACI, council charter, decision log", "Head of Subscriptions owns the domain", "1, 2"],
          ["Metadata and glossary", "What does it mean, where is it?", "Catalog entries, glossary terms", "Active subscriber v1.0", "3"],
          ["Data quality", "Is it good enough?", "Rules, thresholds, contracts, incidents", "18 rules, 3 BLOCK", "4"],
          ["Lineage", "Where from, where to?", "Lineage graph, impact report", "6 copies found for erasure", "5"],
          ["Classification and access", "Who may see what?", "Scheme, tag policies, grants, reviews", "Email masked, consent filter", "6"],
          ["Privacy", "May we use it for this, and how long?", "Purpose list, consent, retention, erasure log", "Erasure in 9 days", "7"],
          ["Master and reference data", "Is this the same customer everywhere?", "Golden record, code lists", "Next quarter's problem", "8"],
          ["AI governance", "May a model learn from this?", "Training-data register, model cards", "Content domain next", "9"]
        ] },
      { title: "Four terms people mix up",
        head: ["Term", "Answers", "Example", "Led by"],
        rows: [
          ["Data governance", "Who decides meaning, quality, protection, use", "Owner signs v1.0; consent-based access", "Council, owners, stewards"],
          ["Data management", "Doing the work day to day", "Pipelines, tests, catalog upkeep", "Data and platform teams"],
          ["Data security", "Protecting systems and data technically", "Encryption, MFA, network rules", "Security team"],
          ["Data strategy", "Which business goals data serves, in what order", "Win-back first, measured with a holdout", "Business leaders with the data lead"]
        ] },
      { title: "Classification scheme used in this module",
        head: ["Level", "Meaning", "Default handling", "Example"],
        rows: [
          ["Public", "Safe to publish", "No restriction", "content_title, genre"],
          ["Internal", "Business data, not about one person on its own", "All employees, logged", "plan_type, country"],
          ["Confidential", "Personal or commercially sensitive", "By purpose, masked by default, expiry", "email, phone, watch history"],
          ["Restricted", "Harm if exposed: money, credentials, special data", "Named systems only, never in analytics", "payment_token"]
        ] },
      { title: "Three ways governance fails",
        head: ["", "No owner", "Open access", "Rules on paper"],
        rows: [
          ["Looks like", "Endless meetings, more copies", "Fast and easy for everyone", "Great documentation, badges"],
          ["First sign", "A 4th table appears", "Opted-out people get marketing", "CEO spots a crazy number first"],
          ["Worst case", "Two numbers in public", "Breach, regulator, penalties", "Trust in certified data collapses"],
          ["Fix", "Council names owner + steward", "Classify, purpose, consent, mask, log", "Rules in code, BLOCK/WARN, contract in CI"]
        ] }
    ]
  };

  M.lab = {
 "title": "Lab 1 · Govern one small table end to end",
 "time": "about 25 minutes · free · Python 3.8+ (no extra packages) and a text editor",
 "intro": "Part A runs a tiny version of the whole scene on 11 rows: classify columns from their values, run quality rules with BLOCK and WARN, compute the certified definition, build a consent-filtered and masked marketing view, trace an erasure, then break the data contract and watch the BLOCK rule hold. Part B is your governance card, which is also Mini-project 1. Commands are for Windows PowerShell with Mac and Linux alternatives in comments. All outputs shown were produced by actually running the script.",
 "steps": [
  {
   "t": "A1 · Make a folder and check Python",
   "body": "Any Python 3.8 or newer works. No extra packages are needed.",
   "code": "mkdir gov-lab\ncd gov-lab\npython --version        # Mac/Linux:  python3 --version",
   "out": "Python 3.13.x   (any 3.8+ is fine)",
   "fix": "'python' opens the Microsoft Store or is not recognized: use  py --version  and run scripts with  py  instead.\n'mkdir: already exists': just run  cd gov-lab ."
  },
  {
   "t": "A2 · Save the lab script",
   "body": "Save this as gov_lab.py in gov-lab (notepad gov_lab.py on Windows, nano gov_lab.py on Mac). It holds 11 rows of a subscriber table with the same problems the steward found in step 5: a duplicate, a null country, a bad email, and two personal-data columns. Read the five sections before running it: they are steps 5 to 13 of the scene in miniature.",
   "code": "# Data Governance Lab 1: govern one small table end to end\n# Profile and classify -> definition -> quality rules -> access policy -> erasure\nimport re\n\n# The data contract: the columns the source team promised to send.\nCOLUMNS = [\"subscriber_id\", \"email\", \"phone\", \"plan\", \"is_trial\", \"days_to_expiry\", \"mkt_consent\", \"country\"]\n\nRAW = [\n    (\"S01\", \"asha@example.com\",  \"+91 98100 00001\", \"premium\",  False,  12, True,  \"IN\"),\n    (\"S02\", \"ravi@example.com\",  \"+91 98100 00002\", \"basic\",    False,  -3, False, \"IN\"),\n    (\"S03\", \"meera@example.com\", \"+91 98100 00003\", \"basic\",    True,   20, True,  \"IN\"),\n    (\"S04\", \"john@example.com\",  \"+44 7700 900004\", \"premium\",  False, -30, True,  \"GB\"),\n    (\"S05\", \"lena@example\",      \"+91 98100 00005\", \"standard\", False,   5, True,  \"IN\"),\n    (\"S06\", \"omar@example.com\",  \"+971 50 000 0006\", \"standard\", False, 40, False, \"AE\"),\n    (\"S07\", \"kiran@example.com\", \"+91 98100 00007\", \"premium\",  False,  -9, True,  \"IN\"),\n    (\"S07\", \"kiran@example.com\", \"+91 98100 00007\", \"premium\",  False,  -9, True,  \"IN\"),\n    (\"S08\", \"devi@example.com\",  \"+91 98100 00008\", \"basic\",    False,  25, True,  None),\n    (\"S09\", \"arun@example.com\",  \"+91 98100 00009\", \"standard\", True,    2, False, \"IN\"),\n    (\"S10\", \"sara@example.com\",  \"+91 98100 00010\", \"premium\",  False,  -1, False, \"IN\"),\n]\nrows = [dict(zip(COLUMNS, r)) for r in RAW]\n\ndef section(title):\n    print(\"\\n== \" + title + \" \" + \"=\" * (50 - len(title)))\n\n# ---- 1. Profile and classify ---------------------------------------------\nsection(\"1 CLASSIFY\")\nEMAIL = re.compile(r\"[^@\\s]+@[^@\\s]+\")\nPHONE = re.compile(r\"^\\+\\d[\\d ]{7,}$\")\ndef classify(col):\n    vals = [str(r[col]) for r in rows if r.get(col) is not None]\n    if all(EMAIL.match(v) for v in vals): return \"CONFIDENTIAL-PII\"\n    if all(PHONE.match(v) for v in vals): return \"CONFIDENTIAL-PII\"\n    if col == \"subscriber_id\": return \"INTERNAL (pseudonymous id)\"\n    return \"INTERNAL\"\nlabels = {c: classify(c) for c in rows[0]}\nfor c, lab in labels.items():\n    print(f\"{c:15} {lab}\")\n\n# ---- 2. Quality rules (the contract) -------------------------------------\nsection(\"2 QUALITY\")\nmissing = [c for c in [\"subscriber_id\", \"plan\", \"days_to_expiry\"] if c not in rows[0]]\nids = [r[\"subscriber_id\"] for r in rows]\n# (rule, passed?, detail, severity) BLOCK stops the refresh; WARN opens a steward ticket\nchecks = [\n    (\"contract: required columns present\", not missing, f\"missing {missing}\" if missing else \"\", \"BLOCK\"),\n    (\"subscriber_id is unique\", len(ids) == len(set(ids)), f\"{len(ids) - len(set(ids))} duplicate(s), deduped\", \"WARN\"),\n    (\"country is not null\", all(r.get(\"country\") for r in rows), f\"{sum(1 for r in rows if not r.get('country'))} null\", \"WARN\"),\n    (\"email has valid format\", all(re.match(r\"[^@\\s]+@[^@\\s]+\\.[a-z]+$\", r[\"email\"]) for r in rows),\n     \", \".join(r[\"subscriber_id\"] for r in rows if not re.match(r\"[^@\\s]+@[^@\\s]+\\.[a-z]+$\", r[\"email\"])), \"WARN\"),\n]\nfor name, ok, detail, sev in checks:\n    print(f\"{'PASS' if ok else 'FAIL':4}  {sev:5} {name:36} {'' if ok else detail}\")\n\n# ---- 3. One certified definition -----------------------------------------\nsection(\"3 DEFINITION\")\nDEF = \"active = paid plan (not trial) AND (not expired OR expired <= 7 days ago, grace)\"\nif missing:\n    print(\"HOLD: contract broken, gold table NOT refreshed. Dashboard keeps yesterday's number.\")\nelse:\n    clean = list({r[\"subscriber_id\"]: r for r in rows}.values())   # dedupe on id\n    active = [r[\"subscriber_id\"] for r in clean if not r[\"is_trial\"] and r[\"days_to_expiry\"] >= -7]\n    print(DEF)\n    print(f\"raw rows {len(rows)} -> unique subscribers {len(clean)} -> active {len(active)}  {active}\")\n\n    # ---- 4. Access policy: purpose = marketing win-back --------------------\n    section(\"4 ACCESS (role mkt_analyst)\")\n    def mask(e): return e[0] + \"***@\" + e.split(\"@\")[1] if \"@\" in e else \"***\"\n    view = [r for r in clean if r[\"mkt_consent\"]]\n    print(f\"rows visible {len(view)} of {len(clean)} (consent filter) · phone dropped · email masked\")\n    for r in view:\n        print(f\"  {r['subscriber_id']}  {mask(r['email']):22} {r['plan']:9} expiry {r['days_to_expiry']:>4}\")\n    winback = [r[\"subscriber_id\"] for r in view if not r[\"is_trial\"] and r[\"days_to_expiry\"] < -7]\n    print(f\"win-back list (lapsed more than 7 days, consented): {winback}\")\n\n    # ---- 5. Erasure request ------------------------------------------------\n    section(\"5 ERASURE S04\")\n    LINEAGE = [\"source.subscriptions\", \"bronze.subscriptions_raw\", \"silver.subscriber\",\n               \"gold.subscriber_month\", \"crm.winback_list\", \"bi.extract_board_kpi\"]\n    for place in LINEAGE:\n        print(f\"  erase S04 from {place}\")\n    print(f\"{len(LINEAGE)} places found through lineage · logged in the audit trail\")\n",
   "out": "(no output, it is just saved)",
   "fix": "Notepad saved it as gov_lab.py.txt: in Save As choose 'All files', or run  Rename-Item gov_lab.py.txt gov_lab.py .\nKeep the indentation exactly (4 spaces) when you paste."
  },
  {
   "t": "A3 · Run it: classify and check quality",
   "body": "Look at the first two sections. The scanner found the two personal-data columns from their values, not their names. Three WARN rules fail but the refresh continues, because none would mislead the board.",
   "code": "python gov_lab.py        # Mac/Linux:  python3 gov_lab.py",
   "out": "== 1 CLASSIFY ========================================\nsubscriber_id   INTERNAL (pseudonymous id)\nemail           CONFIDENTIAL-PII\nphone           CONFIDENTIAL-PII\nplan            INTERNAL\nis_trial        INTERNAL\ndays_to_expiry  INTERNAL\nmkt_consent     INTERNAL\ncountry         INTERNAL\n\n== 2 QUALITY =========================================\nPASS  BLOCK contract: required columns present   \nFAIL  WARN  subscriber_id is unique              1 duplicate(s), deduped\nFAIL  WARN  country is not null                  1 null\nFAIL  WARN  email has valid format               S05",
   "fix": "'SyntaxError' near f\"...\": your Python is too old. Install a current Python 3.\nNote: mkt_consent came out INTERNAL. Is that right? Whether someone consented is information about a person. A good steward would override the scanner and tag it Confidential: scanners suggest, people decide."
  },
  {
   "t": "A4 · Read the definition and the access view",
   "body": "Same run, sections 3 and 4. 11 raw rows become 10 unique subscribers, and the v1.0 definition counts 6 as active: S02 and S10 are inside the 7-day grace, trials S03 and S09 are out. The marketing role sees only consented rows, with masked emails and no phone column.",
   "code": "# no new command: scroll up to sections 3 and 4 of the same output",
   "out": "== 3 DEFINITION ======================================\nactive = paid plan (not trial) AND (not expired OR expired <= 7 days ago, grace)\nraw rows 11 -> unique subscribers 10 -> active 6  ['S01', 'S02', 'S05', 'S06', 'S08', 'S10']\n\n== 4 ACCESS (role mkt_analyst) =======================\nrows visible 6 of 10 (consent filter) · phone dropped · email masked\n  S01  a***@example.com       premium   expiry   12\n  S03  m***@example.com       basic     expiry   20\n  S04  j***@example.com       premium   expiry  -30\n  S05  l***@example           standard  expiry    5\n  S07  k***@example.com       premium   expiry   -9\n  S08  d***@example.com       basic     expiry   25\nwin-back list (lapsed more than 7 days, consented): ['S04', 'S07']",
   "fix": "Your active list differs: check the rule is  days_to_expiry >= -7  (grace) and  not r['is_trial'] .\nThink: S05 has a bad email (WARN) but is still in the marketing view. Should the CRM export block on it? It would bounce, so a sensible policy filters invalid emails out of exports only."
  },
  {
   "t": "A5 · Read the erasure trace",
   "body": "Section 5 uses a hard-coded lineage list to find every place subscriber S04's data lives. In a real platform the catalog computes this list from lineage and PII tags.",
   "code": "# still the same output, section 5",
   "out": "== 5 ERASURE S04 =====================================\n  erase S04 from source.subscriptions\n  erase S04 from bronze.subscriptions_raw\n  erase S04 from silver.subscriber\n  erase S04 from gold.subscriber_month\n  erase S04 from crm.winback_list\n  erase S04 from bi.extract_board_kpi\n6 places found through lineage · logged in the audit trail",
   "fix": "If this list were typed by hand at work, it would miss the next copy someone makes. That is why lineage is captured automatically from SQL and pipeline logs (Module 5)."
  },
  {
   "t": "A6 · Break it: the source team renames a column",
   "body": "Recreate step 12. In gov_lab.py change \"plan\" to \"plan_id\" in the COLUMNS line at the top (only there), save, and run again. The BLOCK contract rule fires and the definition is never computed on bad data.",
   "code": "# edit line 6 of gov_lab.py:\nCOLUMNS = [\"subscriber_id\", \"email\", \"phone\", \"plan_id\", \"is_trial\", \"days_to_expiry\", \"mkt_consent\", \"country\"]\n\npython gov_lab.py",
   "out": "== 2 QUALITY =========================================\nFAIL  BLOCK contract: required columns present   missing ['plan']\nFAIL  WARN  subscriber_id is unique              1 duplicate(s), deduped\nFAIL  WARN  country is not null                  1 null\nFAIL  WARN  email has valid format               S05\n\n== 3 DEFINITION ======================================\nHOLD: contract broken, gold table NOT refreshed. Dashboard keeps yesterday's number.",
   "fix": "You got a KeyError instead: you also changed a \"plan\" further down. Only change the COLUMNS line.\nNow change it back to \"plan\" and rerun to see everything recover. Try deleting the  if missing:  guard to see what 'rules on paper' looks like: the script crashes or prints nonsense."
  },
  {
   "t": "B1 · Start your governance card (Mini-project 1)",
   "body": "Pick one dataset you use at work, or a realistic streaming dataset. Copy the template into card.txt and fill it in. If you cannot name the owner, write who it should be and why: that is a finding.",
   "code": "DATASET        ____________________   domain: ____________\nOWNER          ________ (business leader)   STEWARD ________   CUSTODIAN ________\nKEY TERM       ________ v1.0\n  rule         ________________________________\n  includes     ________     excludes ________\nCLASSIFY       column · level (Public/Internal/Confidential/Restricted) · PII?\n               ________ · ________ · ___\nQUALITY        1 ________ BLOCK/WARN   2 ________ BLOCK/WARN   3 ________ BLOCK/WARN\nCONTRACT       producer: ________   notice: __ days\nACCESS         role ________ · purpose ________ · rows ________ · mask ________ · expiry __ d\nRETENTION      keep raw ____ · aggregates ____ · erase via lineage to ________\nMEASURE        1 ________   2 ________",
   "out": "A filled card, about 15 lines. Compare each section with the decode of steps 3, 4, 6, 7, 10 and 13 in the scene.",
   "fix": "Stuck on classification: ask 'does this column, alone or with others, point to one person? Does it relate to money?'\nStuck on BLOCK vs WARN: ask 'if this check fails and data still flows, would someone make a wrong decision?' Yes = BLOCK."
  },
  {
   "t": "B2 · Check it against the acceptance criteria",
   "body": "Tick each line. Every unticked line is a gap to fix before you send it.",
   "code": "[ ] owner is a business leader; steward and custodian named\n[ ] key term has an exact rule, an include and an exclude, and a version\n[ ] every column has a level; personal columns marked PII\n[ ] at least one BLOCK and one WARN rule, each with a reason\n[ ] access rule names a purpose, a row filter or mask, and an expiry\n[ ] retention and erasure path stated\n[ ] two outcome metrics, not activity counts",
   "out": "7 of 7 ticked → paste card.txt in chat as Mini-project 1.",
   "fix": "Fewer than 5 ticked: re-read the caption and Why line of the matching step in the scene, then fix that section."
  }
 ]
};

  M.quiz = { pass: 4, items: [
    { q: "Which statement best describes data governance?",
      options: ["Moving all data into one cloud platform", "Deciding who owns data, what it means, how good and protected it must be, and who may use it for what, and enforcing those decisions", "Encrypting every database and enforcing MFA"], answer: 1,
      explain: "The first is architecture, the third is security. Governance is decision rights plus enforcement and checking." },
    { q: "Who should be accountable owner of the 'active subscribers' definition?",
      options: ["The data platform team that computes it", "The Head of Subscriptions, whose results it measures", "Each team, for its own dashboard"], answer: 1,
      explain: "Ownership sits with the business leader accountable for the outcome. The platform team is custodian; each team owning its own version is how you got three numbers." },
    { q: "A marketing analyst requests subscriber emails for a win-back campaign. What is the governed answer?",
      options: ["Full table access for the marketing role", "Consented subscribers only, emails masked in BI and clear only in the approved CRM export, no phones, 90-day expiry, logged", "Refuse: personal data cannot be used in marketing"], answer: 1,
      explain: "Purpose and consent decide rows and columns; least privilege, expiry and logging keep it safe. Governance is a precise yes, not a blanket yes or no." },
    { q: "The source team renames a required column. Which control stops the board dashboard from showing a wrong number?",
      options: ["A WARN rule that opens a ticket", "A BLOCK contract rule that holds the refresh and keeps the last good version", "A glossary entry describing the column"], answer: 1,
      explain: "WARN lets bad data through. A glossary entry is documentation, not enforcement. BLOCK at the trusted-layer boundary turns corruption into a visible delay." },
    { q: "Why does an erasure request need lineage?",
      options: ["To prove the request is legitimate", "To find every downstream copy, such as CRM lists and BI extracts, not just the source table", "To speed up the source database"], answer: 1,
      explain: "Personal data is copied constantly. Lineage plus PII tags turns 'where is this person's data?' into a query." }
  ] };
})();
