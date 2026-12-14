/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1, D = 86400000, H = 3600000;

  M.failures = [
    { id: "none", label: "Healthy (owned, classified, policy-based)", note: "" },
    { id: "noowner", label: "No owner, no definition", killNodes: ["owner"],
      note: "Rewind. The council discusses the three numbers but nobody is made owner. 'The data team will sort it out.' Each team keeps its own definition.",
      fix: "Fix: the council's first output is a named business owner and steward per critical domain, recorded in the catalog. The owner signs one versioned definition and renames the variants. It took about two weeks in the healthy flow. Slide Load to see how, without an owner, every request escalates to the council.",
      patch: {
        3: { from: "council", to: "platform", type: "fail", info: "'Data team, please align the numbers': no owner named",
             caption: "The council hands the problem to the data platform team, who have no authority over Finance, Marketing or Product.",
             why: "Engineers can compute any definition, but cannot make three business teams accept one." },
        4: { from: "platform", to: "steward", type: "fail", ms: 45 * D, info: "6 weeks of meetings: 3 teams, no decision",
             caption: "The data lead runs meetings. Each team defends its number, because each is right for its own purpose. Nobody can sign.",
             why: "Without a decision-maker, a definition dispute is a debate with no end." },
        5: null, 6: null, 7: null,
        8: { from: "platform", to: "dash", type: "fail", info: "A 4th table appears: 'subs_active_final_v2'",
             caption: "To meet a deadline, an engineer builds yet another table that averages nothing and pleases nobody. Now the catalog shows four numbers.",
             why: "Every unowned dispute creates one more copy." },
        9: { info: "Access request: who approves? Nobody knows",
             caption: "The analyst requests access, but the request has no owner to route to.", why: "No owner means no one with the right to say yes." },
        10: { from: "policy", to: "council", type: "fail", ms: 21 * D, info: "Request waits 3 weeks for the next council meeting",
              caption: "The request is parked for the monthly council. The campaign date slips.", why: "Escalating every request to senior people makes governance slow." },
        11: { from: "platform", to: "analyst", type: "fail", info: "Analyst gets a CSV emailed by a friend in Product",
              caption: "Tired of waiting, the analyst asks a colleague with access, who emails a CSV with all columns, phones included.",
              why: "Slow governance does not stop data use; it pushes it into uncontrolled copies." },
        12: null, 13: null,
        14: { from: "audit", to: "council", type: "fail", info: "Investor call: CFO quotes 8.1 M, the press release said 9.4 M",
              caption: "A quarter later the CFO and the marketing press release quote different numbers in public. The council now has a credibility problem, not a data problem.",
              why: "Unowned definitions eventually leak into external statements." }
      } },
    { id: "openaccess", label: "Open access, no purpose check", killNodes: ["policy"],
      note: "Same owner, definition and certified table. But to 'not slow anyone down', every employee role can read the full subscriber table, including emails and phones. No classification, no purpose, no expiry.",
      fix: "Fix: classify the columns, write access rules against the tags, filter rows by consent and mask what the purpose does not need, set expiries and log access. In the healthy flow standard access still took about a day, so control did not cost speed.",
      patch: {
        6: { type: "write", info: "Classification skipped: 'everything is internal'",
             caption: "Nobody tags the columns. Emails and phones are treated like plan names.", why: "Without tags, no policy can tell sensitive columns from ordinary ones." },
        9: { info: "Analyst queries the full table directly: no request needed",
             caption: "The analyst simply queries the table. So can 1,400 other employees.", why: "Convenient, but nobody knows who is using personal data, or why." },
        10: { from: "analyst", to: "platform", type: "fail", info: "All 8.1 M subscribers exported, consent ignored, phones included",
              caption: "The campaign list includes the 38% of subscribers who never consented to marketing, plus their phone numbers.",
              why: "Purpose and consent were never checked, so the law and customers' choices are ignored." },
        11: { from: "platform", to: "subs", type: "fail", info: "Win-back SMS and emails reach people who opted out",
              caption: "Opted-out subscribers receive marketing. Complaints arrive on social media and to the privacy team.",
              why: "Each message is a visible broken promise." },
        12: null,
        13: { from: "subs", to: "audit", type: "fail", ms: 30 * D, info: "Shared laptop lost with the CSV; no log of who had what",
              caption: "A contractor's laptop with the exported CSV is lost. The audit log shows the table was open to everyone, so ReelBox cannot say who copied what.",
              why: "Under India's DPDP Act, penalties for failing to take reasonable security safeguards can reach ₹250 crore; under GDPR fines reach 4% of global turnover. Check current figures with counsel." },
        14: { from: "audit", to: "council", type: "fail", info: "Breach notification, regulator questions, all access frozen",
              caption: "The council must notify the regulator and affected people, and freezes all access to subscriber data for weeks while it is fixed.",
              why: "No controls ends in the strictest controls of all: everyone blocked." }
      } },
    { id: "nocontract", label: "Rules on paper, not in the pipeline", killNodes: ["quality"],
      note: "Owner, definition, classification and access are all in place, written in the catalog. But the quality rules and data contract were never automated: 'we will check manually if something looks off'.",
      fix: "Fix: turn rules into code that runs before every refresh, give each a BLOCK or WARN severity, agree a data contract with the source team and check it in their CI. A rule that is only written down is a wish.",
      patch: {
        7: { from: "platform", to: "steward", type: "write", info: "18 rules written in a wiki page; none automated",
             caption: "The steward documents the rules beautifully. Nothing runs them.", why: "Documentation does not stop bad data. Code at the gate does." },
        8: { type: "hit", info: "Table certified on the strength of the wiki page",
             caption: "The table gets its badge, and the board dashboard moves to it.", why: "The badge now promises tests that do not exist." },
        12: { from: "source", to: "dash", type: "fail", info: "Day 41: plan_type renamed; dashboard shows 0.31 M active",
              caption: "The rename goes through unchecked. Most rows now have a null plan, the definition excludes them, and the board dashboard drops from 8.14 M to 0.31 M overnight.",
              why: "Nothing stood between a source change and the board." },
        13: { from: "dash", to: "council", type: "fail", ms: 2 * D, info: "CEO forwards the chart: 'Did we lose 7.8 million subscribers?'",
              caption: "The CEO sees the drop first and emails the leadership team. Two days go into finding a renamed column.",
              why: "When consumers find data problems before the data team does, trust in the certified badge collapses." },
        14: { from: "audit", to: "council", type: "fail", info: "Badge removed; teams go back to their own tables",
              caption: "The council suspends certification. Finance quietly restarts its old spreadsheet.", why: "One visible failure undoes months of work." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Label each as data governance, data management, data security, or data strategy: (a) 'The Head of Subscriptions owns the active-subscriber definition, and changes need a new version', (b) 'The nightly pipeline loads the subscriptions table into the lakehouse', (c) 'Disks are encrypted and logins need MFA', (d) 'We will cut churn from 5% to 3.5% with targeted win-back, measured with a holdout'.",
      hint1: "Which one is about who decides? Which is the daily work? Which protects systems? Which picks business goals?",
      hint2: "Governance = decision rights and rules. Management = carrying them out. Security = technical protection. Strategy = which business goals data serves.",
      solution: "(a) governance, (b) data management, (c) data security, (d) data strategy.",
      why: "Interviewers often test whether you can separate these. Governance overlaps with security (access rules) and management (stewardship), but its core is who decides and how decisions are enforced." },
    { level: "Medium", task: "Write the glossary entry for 'monthly watch time per subscriber' at a streaming service: plain definition, exact rule, two edge cases you include or exclude, owner, steward, version.",
      hint1: "What counts as watching: a 2-second autoplay preview? A downloaded episode watched offline?",
      hint2: "Pick an owner whose results this number measures (Head of Content or Product), and decide what the denominator is: active subscribers v1.0?",
      solution: "Term: Monthly watch time per subscriber, v1.0. Definition: average hours of content played per active subscriber in a calendar month. Rule: SUM(play_seconds where play_seconds ≥ 60 per session, including offline plays synced within 30 days) / 3600 / active subscribers (glossary v1.0) at month end. Excludes autoplay previews and trailers, staff and test accounts. Owner: Head of Content. Steward: content analytics lead. Status: approved. Related: 'total streaming hours' (all accounts, no per-subscriber division).",
      why: "Edge cases and the denominator are where real disputes happen. Linking to an existing governed term (active subscriber) keeps definitions consistent." },
    { level: "Medium", task: "Classify these columns with Public, Internal, Confidential or Restricted and say the handling for each: subscriber_id, full_name, email, date_of_birth, city, plan_type, last_4_card_digits, watch_history, content_title.",
      hint1: "Ask: does it identify a person directly, indirectly, or not at all? Does it relate to money?",
      hint2: "Viewing history is personal and can reveal sensitive things about a person. Card data, even partial, is financial.",
      solution: "Restricted: last_4_card_digits (financial; billing only). Confidential-PII: full_name, email, date_of_birth (masked by default; DOB also lets you infer children, who need extra care under DPDP), watch_history (personal and revealing; analytics by pseudonymous id only). Internal: subscriber_id (pseudonymous, still personal data), city (coarse, Internal but combined with DOB can re-identify), plan_type. Public: content_title.",
      why: "Combinations matter: city plus date of birth plus plan can single out a person. Good classification looks at what columns reveal together, not only one at a time." },
    { level: "Interview", task: "You join a company where every team has its own customer table, nobody owns anything, and a privacy law deadline is 9 months away. Outline your first 90 days of data governance.",
      hint1: "You cannot govern 3,000 tables in 90 days. Which two domains carry the most risk and value?",
      hint2: "Think: sponsor, council, owners for 2 domains, critical data elements, classification, access rules, one visible win, metrics.",
      solution: "Days 1 to 15: get an executive sponsor, form a small council (business, data, security, legal), agree a 4-level classification scheme. Pick two domains: Customer (personal data, privacy deadline) and the board KPIs (trust). Days 15 to 45: name owners and stewards, list 20 to 30 critical data elements, write and sign definitions, profile and classify the columns, scan for PII copies. Days 45 to 75: certify the key tables, automate quality rules with BLOCK and WARN, put tag-based masking and purpose-based access in place, set 90-day expiries, start logging. Days 75 to 90: run the first access review, test an erasure request end to end with lineage, publish a scorecard (owned elements, dashboards on certified data, time to access, incidents caught), and choose the next domain.",
      why: "It shows you start narrow and high-stakes, attach governance to real use, automate enforcement, and measure outcomes. Interviewers listen for prioritisation, not a list of every policy." },
    { level: "Debug", task: "This governance setup is failing. Find at least five problems: 'Our data governance programme has written 420 glossary terms in a wiki. The CDO is owner of all data. Access requests are emailed to the CDO's assistant and take 2 to 4 weeks. Every employee can read the analytics warehouse because it is internal. Quality is checked by analysts when numbers look odd. We plan to buy a catalog tool next year.'",
      hint1: "Look at ownership, speed of access, protection of personal data, enforcement of quality, and the order of work.",
      hint2: "Which of these is activity rather than outcome? Which pushes people to shadow copies?",
      solution: "(1) 420 terms in a wiki, no approval or versioning, not linked to tables: activity, not governance. Start with 20 to 50 critical elements. (2) The CDO owning all data is a bottleneck and too far from meaning; owners should be business leaders per domain. (3) 2 to 4 weeks for access pushes people to shadow copies; use policy-based approval for standard purposes and owner review for exceptions. (4) Everyone reading the warehouse ignores classification, purpose and consent; tag PII, mask and filter by purpose. (5) Quality checked by eye means consumers find errors first; automate rules with severities and a data contract. (6) No logging or access reviews. (7) Tool purchase before roles and rules; the catalog helps once owners and definitions exist, not instead of them.",
      why: "Each problem maps to a failure replay in this module. Being able to diagnose a broken programme quickly is a strong interview signal." },
    { level: "Mini-project 1", task: "Write a one-page governance card for one dataset you use at work (or a realistic streaming dataset): domain, owner, steward, custodian; one key term with its exact definition and edge cases; column classification; 3 quality rules with BLOCK or WARN; one access rule by purpose with masking and expiry; retention and erasure; and two metrics you would report. Use the template in Lab 1, part B.",
      hint1: "Choose a dataset where people actually disagree or where personal data is involved: that is where governance earns its keep.",
      hint2: "If you cannot name the owner, write who you think it should be and why. That is a governance finding in itself.",
      solution: "A strong card for a streaming viewing dataset: Domain Content and viewing · Owner Head of Content · Steward content analytics lead · Custodian data platform. Term: 'Monthly watch time per subscriber' v1.0 (≥ 60 s per play, offline synced plays included, previews excluded, denominator = active subscriber v1.0). Classification: subscriber_id Internal-pseudonymous; device_ip Confidential-PII; watch_history Confidential-PII; title_id Public. Rules: BLOCK required columns + freshness by 05:30; BLOCK row count ±10%; WARN play_seconds between 0 and 86,400. Access: recommendations team, purpose personalisation, pseudonymous id only, no IP, 180-day expiry, logged. Retention: raw events 13 months, then aggregated. Erasure: via lineage to bronze, silver, gold, feature store. Metrics: share of content dashboards on certified data; quality incidents caught before consumers.",
      why: "This card is the core artifact of the course. Each later module deepens one section of it." }
  ];

  M.mistakes = [
    { m: "Starting with a tool: 'our governance programme is buying a catalog'.", fix: "Owners, definitions and a classification scheme first. A catalog then makes them visible and enforceable." },
    { m: "Making IT or the data team the owner of business data.", fix: "Owners are business leaders accountable for what the data measures. Data teams are custodians and often stewards." },
    { m: "Writing hundreds of glossary terms before anyone needs them.", fix: "Start with the 20 to 50 critical data elements behind key decisions and personal data, approved and linked to tables." },
    { m: "Treating governance as 'no' and slowing every request.", fix: "Write policies for standard purposes so most requests are approved automatically; humans review exceptions. Track time to access." },
    { m: "Classifying whole tables instead of columns.", fix: "Classify at column level so a table with one email column can still be widely used with that column masked." },
    { m: "Rules written in a document but not enforced.", fix: "Quality and access rules live in code: tests before refresh, masking and row filters on the platform, contracts in CI." },
    { m: "Forgetting copies: extracts, CRM lists, spreadsheets.", fix: "Use lineage to track where data goes, and include downstream tools in erasure and access reviews." }
  ];

  M.daily = [
    { p: "A stakeholder asks why the active-subscriber number in your dashboard differs from Finance's.", fix: "Check which glossary definition each uses. If yours is not the certified one, move to it or rename your measure. If there is no definition, raise it to the domain owner." },
    { p: "A colleague asks you to email them a CSV with customer emails for 'a quick analysis'.", fix: "Point them to the governed access path, and ask what the analysis needs: often a pseudonymous id and aggregated data are enough, with no emails at all." },
    { p: "A source team announces a schema change next week.", fix: "Use lineage to list affected tables and dashboards, update the contract version, test the mapping, and tell the owners of affected reports before the change lands." }
  ];

  M.spoken60 = "Data governance is how a company decides who owns its data, what it means, how good and how protected it must be, and who may use it for what, and then makes those decisions stick. I start with one or two high-stakes domains, say the subscriber data behind the board KPI and personal data. A council names an accountable business owner, here the Head of Subscriptions, with a steward and the platform team as custodian. The owner signs one versioned definition of 'active subscriber' and the variants are renamed. We profile the data, classify columns, so email and phone are confidential personal data and payment tokens are restricted, and drive masking and access from those tags. Quality rules run before every refresh, with BLOCK only for things that would mislead a decision, backed by a data contract with the source team. Access is by purpose and consent, least privilege, with expiry and logging, so most requests are approved in about a day. Lineage lets us find every copy for an erasure request. And I measure it in outcomes: one number in the board pack, incidents caught upstream, time to access, deadlines met.";

  M.interview = [
    { q: "What is data governance, and how is it different from data management?",
      a: "Governance is the decision-making and control layer: who owns data, what key terms mean, what quality and protection levels apply, who may use data for which purposes, and how that is enforced and audited. Data management is the day-to-day execution: building pipelines, running quality checks, maintaining the catalog, applying access. DAMA-DMBOK puts governance at the centre of its framework, guiding all the other management areas. In short, governance decides and checks; management does.",
      followUp: "Where does data security fit? (It provides the technical controls, such as encryption, identity and network protection, that enforce some governance decisions, like access rules. Governance decides who should see what; security makes sure only they can.)" },
    { q: "Who should own a key metric like 'active subscribers', and what do owner and steward each do?",
      a: "A senior business leader accountable for the result, here the Head of Subscriptions. The owner approves the definition, quality targets and access policies, and settles disputes. The steward, often an analytics lead in that business area, maintains the glossary entry, writes and tunes quality rules, documents the data and handles standard requests. The data platform team is the custodian, running the systems and applying the controls.",
      followUp: "Why not let the CDO own all data? (It creates a bottleneck and puts ownership far from the meaning. The CDO runs the governance programme and the council, and owners sit in the business.)",
      trap: "Trap: saying 'the data team owns it'. Interviewers want ownership in the business with clear decision rights." },
    { q: "A marketing analyst wants customer emails for a campaign. Walk me through how you decide.",
      a: "I ask the purpose, scope and duration. Marketing is an allowed purpose only for customers who consented, so a row filter limits the view to consented customers. Columns follow the purpose: they need an id and, for the send, the email; not phones or payment data. In BI the email is masked; only the CRM export, an exception, gets clear emails, which the owner confirms. The grant expires, say in 90 days, and every query and export is logged. Done right, this takes about a day, so nobody looks for a workaround.",
      followUp: "What if the analyst only needs to analyse who lapsed, not send emails? (Then no email at all: a pseudonymous id and plan data are enough, and the request is fully auto-approved.)" },
    { q: "How do you stop bad data reaching executives' dashboards?",
      a: "Profile the data to set realistic rules, then automate them at the boundary into the trusted layer: completeness, uniqueness, validity, freshness, volume. Each rule has a severity: BLOCK keeps the last good version and shows a 'delayed' banner, WARN lets data through and opens a ticket. A data contract with the source team defines schema and change notice, and is checked in their CI so breaking changes fail their build. Lineage tells us the blast radius when something fails, and we track incidents caught before consumers versus found by them.",
      followUp: "Isn't blocking risky, because the dashboard goes stale? (Stale but correct with a visible banner beats fresh but wrong. Only rules that would mislead a decision should block.)",
      trap: "Trap: 'analysts will spot it'. If consumers find problems first, the certified badge loses all trust." },
    { q: "How would you handle a data subject's erasure request across a modern data stack?",
      a: "Classification tags tell me which columns are personal; lineage tells me every table and tool downstream of the source, including CRM lists and BI extracts. I delete or anonymise that person's rows in each location, rewrite raw files where needed, keep only records the law requires, like invoices, with unnecessary personal fields removed, verify, and log completion in the audit trail within the deadline. Under GDPR and India's DPDP Act this is a legal right, so the process must be repeatable, not heroic.",
      followUp: "What makes erasure hard in a lakehouse? (Immutable raw files and backups. You need deletion that rewrites files, retention limits on raw layers, and clear backup expiry.)" },
    { q: "How do you measure whether a governance programme is working?",
      a: "With outcome metrics: critical data elements with an owner and approved definition, share of key dashboards on certified data, quality incidents caught upstream versus by consumers, median time to grant standard access, stale grants removed in access reviews, privacy requests completed on time, and audit findings. I avoid activity counts like 'number of glossary terms'. And I check that governance is not slowing people down: if time to access rises, shadow copies follow.",
      followUp: "Leadership says governance is slowing the business. What do you do? (Measure time to access and approval steps, automate standard purposes by policy, delegate approvals to stewards, and show the incidents prevented.)" }
  ];
})();
