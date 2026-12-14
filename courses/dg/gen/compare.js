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
