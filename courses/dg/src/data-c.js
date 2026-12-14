/* ===== Module 1 steps 1-7 (part C). t is computed from ms and at. ===== */
(function () {
  var S = window.COURSE.modules.m1.steps, D = 86400000, H = 3600000, MIN = 60000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 1, from: "analyst", to: "catalog", type: "req", at: 0, ms: 10 * MIN, info: "Search 'active subscribers': 3 tables, 3 numbers, 0 owners, 0 certified",
    caption: "A marketing analyst needs the active subscriber list for a win-back campaign and searches the data catalog. Three tables come back, with three different counts, and none has an owner or a 'certified' badge.",
    why: "This is what ungoverned data looks like from the user's seat: the data exists, but nobody can say which version is right or who to ask. The analyst will either guess or build a fourth version.",
    deep: "A data catalog is a searchable inventory of datasets with technical metadata (columns, types, refresh time, where it is stored) and business metadata (description, owner, glossary terms, certification status). Catalogs are usually filled automatically by scanning the warehouse, so tables appear long before anyone takes responsibility for them. Three near-duplicate tables is the normal starting point: each team built what it needed with its own rule. The tell-tale signs are empty owner fields, no descriptions, and counts that differ by more than rounding: here 8.1 M, 8.6 M and 9.4 M.",
    say: "My first diagnostic is the catalog: for the metric in question, how many tables claim to hold it, who owns each, and is any certified. Duplicates with no owner tell me the problem is governance, not technology.",
    tip: "Ungoverned data: it exists, but nobody can say which version is right.",
    decode: {
      parts: [{ name: "Search results", share: 55, fields: [
        f("finance.subs_active_m", "8.10 M · updated monthly", "Used in the board pack. Counts paid accounts with an unexpired plan at month end.", true),
        f("product.active_users", "8.60 M · updated daily", "Counts any account that streamed in the last 30 days, including free trials.", true),
        f("mkt.subscriber_base", "9.40 M · updated weekly", "Counts every account that ever paid and has not been deleted.", true)
      ] }, { name: "What is missing", share: 45, fields: [
        f("Owner", "(empty) × 3", "No one is accountable, so no one can settle the dispute."),
        f("Glossary term", "(none linked)", "There is no written meaning of 'active subscriber' to compare against."),
        f("Certified", "no × 3", "A badge that says 'the company trusts this one'. Nothing qualifies yet.")
      ] }],
      raw: "CATALOG SEARCH  \"active subscribers\"            3 results\n\nNAME                      ROWS    REFRESH  OWNER   CERTIFIED  DESC\nfinance.subs_active_m     8.10 M  monthly  -       no         -\nproduct.active_users      8.60 M  daily    -       no         \"actives\"\nmkt.subscriber_base       9.40 M  weekly   -       no         -\n\nTip: no glossary term matches \"active subscriber\"."
    }
  });

  S.push({
    n: 2, from: "catalog", to: "council", type: "fail", ms: 6 * D, info: "Escalated: board pack 8.1 M vs Marketing 9.4 M; no one can decide",
    caption: "The data lead raises the three numbers at the monthly governance council. The gap is 1.3 million subscribers, and the CFO has already been asked by an investor which number is real.",
    why: "A disagreement nobody has authority to settle never gets settled. The council exists to assign that authority, not to pick the number itself.",
    deep: "A governance council (or data governance board) is a small group of senior business and data leaders, often chaired by a Chief Data Officer, that meets on a fixed rhythm. It sets policies (classification scheme, access rules, retention), approves standards, assigns ownership of data domains, and settles disputes that owners cannot settle between themselves. A good council does not debate column definitions for an hour; it decides who decides. Typical members here: CFO, Head of Subscriptions, Head of Marketing, Head of Product, CDO or data lead, Head of Security, Data Protection Officer or legal.",
    say: "When numbers disagree, I escalate the ownership question, not the number. The council's job is to name an accountable owner, who then decides the definition.",
    tip: "The council decides who decides.",
    decode: {
      parts: [{ name: "The issue", share: 45, fields: [
        f("Gap", "9.40 M − 8.10 M = 1.30 M", "About 16% of the base. Big enough to mislead investors, budgets and campaigns.", true),
        f("Root cause", "3 definitions, no owner", "Not a pipeline bug. Each number is correct for its own rule.")
      ] }, { name: "The council", share: 55, fields: [
        f("Members", "CFO, CDO, Heads of Subscriptions, Marketing, Product, Security, DPO", "Business, data, security and privacy in one room.", true),
        f("Rhythm", "monthly · 60 min · written decisions", "Decisions go into a log, so nobody re-argues them next month.", true),
        f("Decision rights", "assign owners, approve policy, settle disputes", "It does not write definitions itself.")
      ] }],
      raw: "GOVERNANCE COUNCIL · agenda item 3\nIssue     'Active subscribers' reported as 8.10 M (Finance), 8.60 M (Product), 9.40 M (Marketing)\nImpact    Investor question to CFO; win-back campaign sizing; content budget per subscriber\nCause     Three definitions; no owner of the Subscriber domain\nAsk       Assign an accountable owner and a steward; owner to publish one definition within 2 weeks"
    }
  });

  S.push({
    n: 3, from: "council", to: "owner", type: "write", ms: 1 * D, info: "Owner named: Head of Subscriptions; steward: subscriptions analytics lead",
    caption: "The council makes the Head of Subscriptions the data owner of the Subscriber domain, and that owner names a steward from the subscriptions analytics team. The decision goes into the catalog and the decision log.",
    why: "Ownership goes to the business leader whose results the data measures. The data team builds and runs it, but the meaning belongs to the business.",
    deep: "Three roles carry most of governance. The data owner is a senior business person accountable for a data domain: approves definitions, quality targets and access policies, and answers for misuse. The data steward is the day-to-day keeper: writes and maintains glossary entries, quality rules and documentation, triages issues, and handles standard access requests on the owner's behalf. The data custodian is the technical team (data engineering, platform, IT) that runs the systems and applies the controls. A RACI chart (Responsible, Accountable, Consulted, Informed) makes this explicit; the rule is exactly one A per row.",
    say: "I give ownership to the business leader accountable for the outcome, with a named steward who has the time and skills to maintain it, and engineering as custodian. One accountable person per domain.",
    tip: "Owner = accountable business leader. Steward = keeps it day to day. Custodian = runs the systems.",
    predict: { question: "Who should the council make owner of the Subscriber data?",
      options: ["The data engineering lead, because they built the pipelines", "The Head of Subscriptions, because the subscriber base is their result", "The CDO, because they own all data"], answer: 1,
      explain: "The owner must be accountable for what the data measures, and have the authority to make teams accept a definition. The engineering lead is the custodian. A CDO owning everything is a bottleneck and is too far from the meaning; the CDO runs the governance programme instead." },
    decode: {
      parts: [{ name: "Roles", share: 60, fields: [
        f("Data owner (A)", "Head of Subscriptions", "Accountable for the meaning, quality targets and use of subscriber data."),
        f("Data steward (R)", "Subscriptions analytics lead", "Maintains the definition, rules and documentation; first contact for issues.", true),
        f("Data custodian", "Data platform team", "Runs pipelines, storage and the controls the owner approves.")
      ] }, { name: "Recorded where", share: 40, fields: [
        f("Catalog", "domain: Subscriber · owner + steward fields filled", "Now the catalog can answer 'who do I ask?'."),
        f("Decision log", "DGC-2026-031", "Written, dated, findable. Stops re-arguing.", true)
      ] }],
      raw: "DECISION DGC-2026-031  (governance council, 26 Nov)\nDomain     Subscriber (accounts, plans, status, consent)\nOwner      Head of Subscriptions            Accountable\nSteward    Subscriptions analytics lead     Responsible\nCustodian  Data platform team               Responsible (technical)\nConsulted  Finance, Marketing, Product, DPO\nDue        Definition of 'active subscriber' published by 10 Dec"
    }
  });

  S.push({
    n: 4, from: "owner", to: "steward", type: "write", ms: 9 * D, info: "Glossary: 'active subscriber' v1.0 signed; variants renamed",
    caption: "The steward drafts one definition after talking to Finance, Marketing and Product, and the owner signs it: a paid plan, not a free trial, not expired, or expired within a 7-day payment grace period. The other two numbers keep living, under new names.",
    why: "One written, versioned definition is what makes three numbers become one. Renaming the variants stops the argument without throwing away useful measures.",
    deep: "A business glossary entry has: the term, a plain definition, the exact rule (ideally as logic or SQL), what it includes and excludes, the owner and steward, status (draft, approved, deprecated), a version, and links to the tables that implement it. Approval workflow: steward drafts, consulted teams comment, owner approves, catalog publishes. Variants are not banned: Product's '30-day streamers' is useful, but it is called 'monthly streaming accounts', not 'active subscribers'. Each name means exactly one thing.",
    say: "I get one versioned glossary definition signed by the owner, with the exact rule and its edge cases, and I rename competing variants instead of fighting them.",
    tip: "One name, one meaning, one owner, one version.",
    decode: {
      parts: [{ name: "Definition", share: 55, fields: [
        f("Term", "Active subscriber", "The board KPI. Exactly one meaning from today."),
        f("Rule", "paid plan AND NOT trial AND (not expired OR expired ≤ 7 days)", "The 7-day grace keeps people whose card payment is retrying."),
        f("Excludes", "free trials, expired > 7 days, test and staff accounts", "Edge cases written down are the ones nobody argues about later.")
      ] }, { name: "Governance", share: 45, fields: [
        f("Version · status", "v1.0 · approved 9 Dec", "Changes later create v1.1 with a note, never a silent edit.", true),
        f("Renamed variants", "'monthly streaming accounts' · 'ever-paid accounts'", "Product's and Marketing's numbers survive with honest names."),
        f("Implemented by", "gold.subscriber_month (step 8)", "The glossary links to the one table that computes it.")
      ] }],
      raw: "GLOSSARY  Active subscriber                    v1.0  APPROVED\nDefinition  An account on a paid plan, not a free trial, whose plan has\n            not expired, or expired no more than 7 days ago (payment grace).\nRule        plan_type = 'paid' AND is_trial = false\n            AND days_to_expiry >= -7     -- measured at 23:59 IST month end\nExcludes    trials · expired > 7 days · test/staff accounts\nOwner       Head of Subscriptions     Steward  Subscriptions analytics lead\nRelated     Monthly streaming accounts (Product) · Ever-paid accounts (Marketing)\nImplements  gold.subscriber_month.is_active"
    }
  });

  S.push({
    n: 5, from: "steward", to: "source", type: "req", ms: 2 * D, info: "Profile the source: 8.2 M rows, 0.4% duplicate ids, 2.1% null country, email + phone",
    caption: "Before building, the steward profiles the source table: how many rows, how complete each column is, what kind of values it holds. It finds duplicates, missing countries, malformed emails, and two columns full of personal data.",
    why: "You cannot set sensible quality rules or protection for data you have not looked at. Profiling turns guesses into numbers.",
    deep: "Data profiling computes simple statistics per column: row count, null rate, distinct count, min and max, common patterns, and values that look like personal data. Most catalogs and quality tools do it automatically. The results feed three decisions: classification (step 6), quality rules and thresholds (step 7), and the data contract with the source team. Profiling is also where you find out that 'unique' ids are not unique, which explains part of the 9.4 M figure.",
    say: "I profile before I promise: completeness, uniqueness, validity and sensitivity per column, so rules and classification are based on evidence.",
    tip: "Profile first: you cannot govern what you have not looked at.",
    decode: {
      parts: [{ name: "Profile", share: 60, fields: [
        f("Rows", "8,214,330", "Accounts in the source, before any cleaning.", true),
        f("subscriber_id", "0.4% duplicates (≈ 33,000)", "A retry bug writes some accounts twice: part of why counts drift.", true),
        f("country", "2.1% null", "Needed for tax and regional reports.", true),
        f("email", "99.6% valid format · looks like personal data", "0.4% fail a format check, like 'lena@example'.", true)
      ] }, { name: "Sensitive columns found", share: 40, fields: [
        f("email, phone", "direct identifiers", "They point to one real person."),
        f("payment_token", "payment reference", "Card data is held by the payment provider; the token still needs tight control."),
        f("mkt_consent", "yes for 62%", "Decides who may receive marketing (step 10).", true)
      ] }],
      raw: "PROFILE  source.subscriptions        8,214,330 rows   scanned 12 Dec 02:10\nCOLUMN          NULL%  DISTINCT    PATTERN / NOTE\nsubscriber_id   0.0    8,181,402   0.4% duplicate  !\nemail           0.0    8,181,390   x@y.z 99.6%      PII?\nphone           3.8    7,870,115   +CC NNNN         PII?\nplan_type       0.0    3           paid 91% · trial 9%\ndays_to_expiry  0.0    -           min -2,190  max 365\nmkt_consent     0.0    2           true 62%\ncountry         2.1    41          IN 88%           !\npayment_token   9.0    7,465,300   tok_********     sensitive"
    }
  });

  S.push({
    n: 6, from: "source", to: "platform", type: "write", ms: 3 * D, info: "Columns tagged: email, phone = Confidential-PII; payment_token = Restricted",
    caption: "The steward applies the company classification scheme to every column, and the tags travel with the data into the lakehouse. Policies will later key off these tags, not off table names.",
    why: "Classification is what lets one policy protect thousands of columns. Tag once, and every copy and every query inherits the protection.",
    deep: "A classification scheme is a short list of sensitivity levels, for example Public, Internal, Confidential and Restricted, plus labels such as PII (personally identifiable information) or Financial. Each level has handling rules: who may see it, whether it must be masked, encrypted, or kept in a region, and for how long. Tags are applied by people for important columns, helped by automatic scanners that spot patterns like emails and phone numbers. Modern platforms (Unity Catalog, Purview, Snowflake) let access and masking policies refer to tags, so a new table with a tagged email column is protected the moment it is created.",
    say: "I classify at column level with a small scheme, use scanners to suggest and people to confirm, and drive access and masking from tags so protection scales.",
    tip: "Tag the column, and the policy follows it everywhere.",
    predict: { question: "Which column needs the strictest handling?",
      options: ["plan_type (premium, standard, basic)", "email", "payment_token"], answer: 2,
      explain: "A payment token links to someone's money and can be abused in fraud, so it is Restricted: almost nobody in analytics needs it. Email is personal data (Confidential-PII), masked for most uses. Plan type is Internal: business data, not about a single identifiable person on its own." },
    decode: {
      parts: [{ name: "Tags", share: 60, fields: [
        f("payment_token", "RESTRICTED · Financial", "Only the billing service. Excluded from analytics tables entirely."),
        f("email, phone", "CONFIDENTIAL · PII", "Visible only for approved purposes; masked by default."),
        f("subscriber_id", "INTERNAL · pseudonymous id", "Not a name, but links back to one person, so still protected as personal data under GDPR and DPDP."),
        f("plan_type, days_to_expiry, country", "INTERNAL", "Business data, fine for most employees.")
      ] }, { name: "Scheme", share: 40, fields: [
        f("Levels", "Public · Internal · Confidential · Restricted", "Four is enough. Ten levels nobody remembers."),
        f("How applied", "scanner suggests, steward confirms", "Automation for coverage, people for accuracy.")
      ] }],
      raw: "-- tags applied to silver.subscriber (they flow to gold and every copy)\nALTER TABLE silver.subscriber ALTER COLUMN email\n  SET TAGS ('class' = 'confidential', 'pii' = 'direct');\nALTER TABLE silver.subscriber ALTER COLUMN phone\n  SET TAGS ('class' = 'confidential', 'pii' = 'direct');\nALTER TABLE silver.subscriber ALTER COLUMN subscriber_id\n  SET TAGS ('class' = 'internal', 'pii' = 'pseudonymous');\n-- payment_token: RESTRICTED, not loaded into the lakehouse at all\n-- syntax in the style of Databricks Unity Catalog; Purview and Snowflake have equivalents"
    }
  });

  S.push({
    n: 7, from: "platform", to: "quality", type: "write", ms: 5 * D, info: "18 quality rules + a data contract with the source team (3 BLOCK, 15 WARN)",
    caption: "The steward and data engineers turn the profile into 18 automated quality rules that run before every refresh, and agree a data contract with the subscriptions engineering team: these columns, these types, this freshness, and notice before any change.",
    why: "A definition only stays true if the data feeding it stays good. Rules catch problems before consumers see them, and the contract makes the source team part of the promise.",
    deep: "Quality rules check dimensions such as completeness (not null), uniqueness, validity (format, allowed values), consistency (matches another system), timeliness (fresh by 06:00) and volume (row count within ±5% of yesterday). Each rule has a severity: BLOCK stops the refresh and keeps the last good version, WARN lets data through and opens a ticket for the steward. A data contract is an agreement, often a YAML file in the source team's repository, that defines the schema, meanings, quality expectations and change process for data a producer sends. Breaking changes must be announced and versioned, and the contract can be checked automatically in CI.",
    say: "I put rules where data enters the trusted layer, with BLOCK only for what would mislead a decision and WARN for the rest, and I back it with a data contract so producers cannot change the schema silently.",
    tip: "BLOCK what would mislead a decision; WARN the rest.",
    decode: {
      parts: [{ name: "BLOCK rules (3)", share: 45, fields: [
        f("Contract columns present", "subscriber_id, plan_type, days_to_expiry, is_trial", "Without these the definition cannot be computed."),
        f("Volume", "rows within ±5% of yesterday", "A sudden drop usually means a broken load, not lost customers.", true),
        f("Freshness", "source loaded by 05:30 IST", "The board dashboard refreshes at 06:00.", true)
      ] }, { name: "WARN rules (15)", share: 35, fields: [
        f("Uniqueness", "subscriber_id unique after dedupe", "Duplicates are removed and counted; a spike opens a ticket."),
        f("Validity", "email format, country in ISO list", "Bad values are flagged, not hidden.")
      ] }, { name: "Contract", share: 20, fields: [
        f("Change process", "14 days' notice · versioned schema", "The source team agrees not to rename or drop columns silently.", true)
      ] }],
      raw: "# data contract: subscriptions -> lakehouse   (owner: Head of Subscriptions)\ndataset: source.subscriptions\nversion: 1.0.0\nschema:\n  subscriber_id:  {type: string, required: true, unique: true}\n  plan_type:      {type: string, required: true, allowed: [paid, trial]}\n  is_trial:       {type: boolean, required: true}\n  days_to_expiry: {type: integer, required: true}\n  email:          {type: string, pii: direct}\nquality:\n  - {check: freshness, by: \"05:30 Asia/Kolkata\", severity: block}\n  - {check: row_count_change, max_pct: 5, severity: block}\n  - {check: valid_email, severity: warn}\nchanges: {notice_days: 14, breaking_requires: new_major_version}"
    }
  });
})();
