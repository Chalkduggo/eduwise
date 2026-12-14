/* ===== Module 1 steps 8-14 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps, D = 86400000, H = 3600000, MIN = 60000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 8, from: "quality", to: "dash", type: "hit", ms: 2 * D, info: "gold.subscriber_month certified; board shows one number: 8.13 M",
    caption: "All 18 rules pass, the owner certifies gold.subscriber_month v1.0, and the board dashboard is repointed to it. The board pack and every dashboard now show 8.13 million active subscribers. Lineage from source to dashboard is captured automatically.",
    why: "Certification is a public promise: this table has an owner, a definition, tests and a refresh time. People stop asking 'which table?' because the catalog answers it with a badge.",
    deep: "A certified (or 'endorsed', 'gold', 'trusted') dataset meets an agreed bar: named owner and steward, glossary terms linked, columns described and classified, quality rules passing, a freshness promise, and lineage recorded. The catalog shows a badge and ranks it first in search; uncertified duplicates can be marked deprecated and later removed. Lineage is a graph of where each column comes from and where it goes, usually harvested from SQL and pipeline logs. Notice that 8.13 M is not equal to Finance's old 8.10 M: the new rule adds the 7-day grace and removes duplicates, and the owner explains the difference once, in writing.",
    say: "Certification bundles the controls into one visible signal. I publish what certified means, badge the table in the catalog, point key dashboards at it and deprecate the duplicates.",
    tip: "Certified = owner + definition + tests + freshness + lineage.",
    decode: {
      parts: [{ name: "Certification checklist", share: 55, fields: [
        f("Owner and steward", "named ✓", "From step 3."),
        f("Glossary term linked", "Active subscriber v1.0 ✓", "From step 4."),
        f("Columns classified", "12 of 12 ✓", "From step 6."),
        f("Quality", "18 of 18 rules pass ✓", "From step 7."),
        f("Freshness", "by 06:00 IST daily", "The promise consumers can plan around.", true)
      ] }, { name: "Result", share: 45, fields: [
        f("Active subscribers", "8.13 M", "One number in every dashboard and the board pack.", true),
        f("Why not 8.10 M", "+ grace-period payers, − duplicates", "Explained once in the glossary change note."),
        f("Old tables", "2 marked deprecated, removal in 60 days", "Users are pointed to the certified one.", true)
      ] }],
      raw: "CATALOG  gold.subscriber_month            [CERTIFIED v1.0]\nOwner      Head of Subscriptions    Steward  Subscriptions analytics lead\nTerm       Active subscriber v1.0   Refresh  daily by 06:00 IST\nQuality    18/18 pass (last run 05:41)\nLineage    source.subscriptions -> bronze.subscriptions_raw -> silver.subscriber\n           -> gold.subscriber_month -> bi.board_kpi, crm.winback_list\nDeprecated product.active_users, mkt.subscriber_base -> use this table"
    }
  });

  S.push({
    n: 9, from: "analyst", to: "policy", type: "req", ms: 20 * MIN, info: "Access request: win-back campaign, purpose 'marketing', wants emails",
    caption: "The analyst finds the certified table and requests access through the catalog. The request form asks for a purpose, not just a table name: 'marketing win-back campaign for lapsed subscribers', with emails for the CRM send.",
    why: "Purpose is the key to good access decisions. The same table can be fine for one purpose and not allowed for another, and privacy laws are written around purpose.",
    deep: "Good access requests capture: who (role, team), what (dataset, columns), why (a purpose from an approved list), for how long (an expiry), and where the data will go (dashboard, CRM, export). Purpose limitation is a core principle of GDPR and India's DPDP Act 2023: personal data may be used for the purpose it was collected for and consented to, not for anything that happens to be useful. Many companies keep a short list of approved purposes (analytics, marketing, fraud, support, legal), each mapped to rules in the access policy.",
    say: "Access requests should state purpose, scope and duration. Purpose maps to policy, which decides rows, columns and masking, so the answer is usually 'yes, for this much'.",
    tip: "Ask why before what: purpose decides the access.",
    decode: {
      parts: [{ name: "The request", share: 65, fields: [
        f("Requester", "Marketing analyst · role mkt_analyst", "Role, not just a name: policies are written for roles."),
        f("Dataset", "gold.subscriber_month", "The certified table, not a private copy."),
        f("Purpose", "marketing · win-back of lapsed subscribers", "Chosen from the approved purpose list."),
        f("Columns wanted", "subscriber_id, email, plan, days_to_expiry", "Phone was not requested. Good."),
        f("Duration", "90 days", "Access that expires is access that gets reviewed.", true)
      ] }, { name: "Destination", share: 35, fields: [
        f("Where data goes", "BI for analysis · CRM tool for the send", "Different destinations can get different masking.")
      ] }],
      raw: "ACCESS REQUEST  AR-4471                                 12 Jan 10:20\nrequester    marketing analyst  (role: mkt_analyst)\ndataset      gold.subscriber_month  [certified]\ncolumns      subscriber_id, email, plan_type, days_to_expiry\npurpose      MARKETING  -  win-back campaign, subscribers lapsed > 7 days\ndestination  BI workspace 'growth' ; CRM export (email send)\nduration     90 days\nstatus       routed to policy engine"
    }
  });

  S.push({
    n: 10, from: "policy", to: "owner", type: "req", ms: 4 * H, info: "Policy: marketing allowed only with consent (62%); email masked in BI",
    caption: "The access policy checks the purpose against the rules the owner approved. Marketing use is allowed only for subscribers who gave marketing consent, emails are masked in BI and visible only in the CRM export, and phones and payment tokens are never included. One part is non-standard, the CRM export, so it goes to the owner to confirm.",
    why: "Written policies turn most access decisions into rules a machine can apply in seconds. The owner only sees exceptions, which keeps governance fast.",
    deep: "Two common access models. Role-based access control (RBAC) grants permissions to roles: mkt_analyst may read gold.subscriber_month. Attribute-based access control (ABAC) adds conditions on attributes: the user's purpose, the column's tag, the row's consent flag, the user's region. Modern platforms implement ABAC with row filters (only rows where mkt_consent = true) and column masks (email shown as a***@example.com unless the role is crm_export). The policy is written once against tags (step 6), so it protects every table with a tagged email column.",
    say: "I combine RBAC for coarse grants with attribute rules driven by tags and consent: row filters for who is in scope, column masks for what the purpose needs, and human approval only for exceptions.",
    tip: "Rows by consent, columns by purpose, owner for exceptions.",
    predict: { question: "What should the analyst get?",
      options: ["The full table with emails and phones, since the request is from Marketing", "Nothing: personal data cannot be used for marketing", "Only consented subscribers, emails masked in BI and unmasked only in the CRM export, no phones, expiring in 90 days"], answer: 2,
      explain: "Purpose plus consent decides the scope. The campaign needs to reach consented, lapsed subscribers; it does not need phones, and analysis in BI does not need raw emails. Refusing outright is not governance either: the use is legitimate when consent exists." },
    decode: {
      parts: [{ name: "Policy checks", share: 65, fields: [
        f("Purpose allowed?", "MARKETING on Subscriber domain: yes, with consent", "The owner approved this rule in advance."),
        f("Row filter", "mkt_consent = true · 62% of rows", "Subscribers who said no never appear in the analyst's view.", true),
        f("Column mask", "email: masked in BI, clear in CRM export", "The tag 'pii=direct' triggers the mask."),
        f("Excluded", "phone, payment_token", "Not needed for the purpose, so not given.")
      ] }, { name: "Route", share: 35, fields: [
        f("Auto-approved", "BI read access", "Standard pattern: granted by policy."),
        f("Sent to owner", "CRM export of clear emails", "Leaving the platform is an exception: a human confirms.")
      ] }],
      raw: "-- row filter: marketing roles see only consented subscribers\nCREATE FUNCTION gov.consent_filter(consent BOOLEAN)\n  RETURN IF(is_account_group_member('mkt_analyst'), consent, TRUE);\nALTER TABLE gold.subscriber_month SET ROW FILTER gov.consent_filter ON (mkt_consent);\n\n-- column mask: emails masked unless the role is crm_export\nCREATE FUNCTION gov.mask_email(e STRING)\n  RETURN IF(is_account_group_member('crm_export'), e,\n            CONCAT(LEFT(e, 1), '***@', SPLIT(e, '@')[1]));\nALTER TABLE gold.subscriber_month ALTER COLUMN email SET MASK gov.mask_email;\n-- Unity Catalog style; Snowflake and BigQuery offer row access and masking policies too"
    }
  });

  S.push({
    n: 11, from: "owner", to: "analyst", type: "resp", ms: 1 * D, info: "Granted with conditions: 290,000 consented lapsed subscribers, 90 days, logged",
    caption: "The owner approves the CRM export for this one campaign. The analyst gets the win-back list of about 290,000 consented, lapsed subscribers, BI access expires in 90 days, the export is one-off, and every query and export is written to the audit log.",
    why: "A fast, conditional 'yes' is what makes people use the governed path instead of building shadow copies. Conditions and logging keep it safe.",
    deep: "Grants should be least privilege (only what the purpose needs), time-bound (an expiry, then a review), and logged (who accessed what, when, with which query). Access reviews, often every 90 days, ask owners to confirm that each grant is still needed; stale grants are removed. Measuring time-to-access matters: if the governed path takes weeks, people will email spreadsheets around, which is worse than any request form.",
    say: "Grants are least privilege, time-bound and logged, and I track time-to-access as a governance metric, because a slow yes creates shadow data.",
    tip: "Least privilege, with an expiry, and a log.",
    decode: {
      parts: [{ name: "The grant", share: 60, fields: [
        f("Rows", "≈ 290,000", "Lapsed more than 7 days, within the last 6 months, with consent.", true),
        f("Columns", "id, masked email (BI) · clear email (CRM, one export)", "Exactly what the campaign needs."),
        f("Expiry", "12 Apr (90 days)", "After that, renew with a reason or lose it.", true)
      ] }, { name: "Controls", share: 40, fields: [
        f("Logged", "every query and export → audit log", "Lets the owner and auditors see actual use."),
        f("Time to access", "1 day 4 h", "Fast enough that nobody needs a workaround.", true)
      ] }],
      raw: "GRANT  AR-4471  APPROVED WITH CONDITIONS          13 Jan 14:05 by Head of Subscriptions\nrole          mkt_analyst  ->  gold.subscriber_month  (row filter: consent, mask: email)\nexport        one-off CRM export, clear email, 289,604 rows, purpose MARKETING\nexpires       12 Apr 2027  (access review reminder 5 Apr)\nnot granted   phone, payment_token\naudit         queries + export logged to audit.access_events"
    }
  });

  S.push({
    n: 12, from: "quality", to: "steward", type: "fail", ms: 3 * H, info: "Day 41: source renames plan_type → plan_id; BLOCK rule holds the refresh",
    caption: "Six weeks later the subscriptions team renames plan_type to plan_id in a release, without the notice the contract asks for. At 05:10 the contract check fails, the refresh is held, the board dashboard keeps yesterday's number with a 'data delayed' banner, and the steward is paged.",
    why: "This is governance paying for itself: the error is stopped at the gate, the board sees a stale but correct number instead of a wrong one, and the fix takes hours, not weeks.",
    deep: "Without the BLOCK rule the transformation would have read plan_type as null, the definition would have excluded every account, and the board dashboard would have shown 0 active subscribers, or worse, a plausible wrong number. Incident handling: the check fails, the last good version stays published, consumers see a freshness banner, the steward and on-call engineer are alerted, lineage shows which downstream dashboards are affected, the source team rolls back or the mapping is updated, and a short post-incident note goes to the owner. The contract gets a CI check in the source repository, so the next rename fails their build instead.",
    say: "Contract checks at the trusted-layer boundary turn a silent data corruption into a visible delay. Lineage tells me the blast radius, and moving the contract check into the producer's CI prevents a repeat.",
    tip: "A stale correct number beats a fresh wrong one.",
    decode: {
      parts: [{ name: "Incident", share: 60, fields: [
        f("Check", "contract: required column plan_type missing", "BLOCK severity: refresh stopped.", true),
        f("Impact (from lineage)", "board KPI, win-back list, 4 dashboards", "Lineage lists everything downstream, so the steward knows whom to tell."),
        f("Consumers saw", "yesterday's 8.14 M + 'delayed' banner", "Correct but late. Nobody made a decision on bad data.", true)
      ] }, { name: "Resolution", share: 40, fields: [
        f("Fix", "mapping updated, refresh rerun 08:20", "About 3 hours from alert to fresh data.", true),
        f("Prevention", "contract check added to source team's CI", "Next time, their build fails, not our dashboard.")
      ] }],
      raw: "05:10 IST  QUALITY  gold.subscriber_month  run 2027-02-21\n  FAIL  BLOCK  contract.required_columns   missing: plan_type  (found new: plan_id)\n  HOLD  refresh skipped; last good version 2027-02-20 remains published\n  PAGE  steward + data-platform on-call\n  IMPACT (lineage)  bi.board_kpi, crm.winback_list, 4 dashboards\n08:20 IST  RERUN  18/18 pass  -> published, banner cleared"
    }
  });

  S.push({
    n: 13, from: "subs", to: "audit", type: "req", ms: 9 * D, info: "Erasure request: lineage finds 6 copies; all erased in 9 days, logged",
    caption: "A subscriber closes their account and asks ReelBox to erase their personal data. Lineage shows six places it lives, including the CRM win-back list and a BI extract. Each is erased or anonymised, and the completion is written to the audit log.",
    why: "Privacy laws give people the right to have their data erased when the purpose is over. Without lineage you only delete the copy you know about.",
    deep: "Under GDPR (EU) and India's Digital Personal Data Protection Act 2023, people (data principals under DPDP) can ask for correction and erasure of their personal data, and the company (the data fiduciary under DPDP) must also erase data once the purpose is served, unless a law requires keeping it, such as tax records. India's DPDP Rules were notified in November 2025 with obligations phased in over 12 to 18 months, so check the current dates and deadlines with your privacy team. Lineage plus classification tags make erasure a query: find every table with a PII tag that is downstream of the source, and delete or anonymise that subscriber's rows. Billing records that must legally be kept are retained, with marketing fields removed.",
    say: "I treat erasure as a lineage problem: tags say which columns are personal, lineage says where copies went, and the audit log proves completion within the deadline.",
    tip: "Lineage finds the copies you forgot you had.",
    decode: {
      parts: [{ name: "Where the data lived", share: 60, fields: [
        f("Source + lakehouse", "source, bronze, silver, gold", "Four layers of the same pipeline."),
        f("Downstream copies", "crm.winback_list, bi.board_kpi extract", "The copies that are easy to forget.", true),
        f("Kept (legal)", "invoices, 8 years, marketing fields removed", "Tax law can require keeping some records: hedge and check locally.", true)
      ] }, { name: "Proof", share: 40, fields: [
        f("Completed", "9 days after request", "Within the company's 30-day target.", true),
        f("Audit entry", "ER-0918 · 6 locations · verified", "Shows a regulator or customer what was done.")
      ] }],
      raw: "ERASURE  ER-0918   subscriber S-2231907       received 2 Mar   done 11 Mar\n  source.subscriptions        deleted\n  bronze.subscriptions_raw    deleted (raw files rewritten)\n  silver.subscriber           deleted\n  gold.subscriber_month       deleted\n  crm.winback_list            deleted (CRM API)\n  bi.board_kpi extract        removed at next refresh\n  billing.invoices            retained 8 yrs (legal basis: tax), email + phone removed\nverified by steward · logged to audit.privacy_events"
    }
  });

  S.push({
    n: 14, from: "audit", to: "council", type: "hit", ms: 30 * D, info: "Quarterly review: 1 number, access in ~1 day, 1 incident caught, 0 leaks",
    caption: "At the quarterly council, the steward reports governance metrics from the audit log and quality history: one active-subscriber number everywhere, standard access granted in about a day, one breaking change caught before the board saw it, 41 stale grants removed in the access review, and erasure requests closed on time. The council picks the next domain to govern: Content and viewing data.",
    why: "Governance must show results like any other programme, in time saved, risk reduced and trust gained. Measured results are what earn the next domain.",
    deep: "Useful governance metrics are about outcomes, not activity: number of critical data elements with an owner and definition, share of key dashboards on certified data, quality incidents caught before consumers versus found by consumers, median time to grant access, stale grants removed in reviews, erasure requests completed within the deadline, and audit findings. Activity counts like 'glossary terms written' matter less. Then expand domain by domain, reusing the same roles, scheme and policies: governance gets cheaper per dataset as it spreads.",
    say: "I report governance in outcomes: certified coverage of key metrics, incidents caught upstream, time to access, access-review clean-up and privacy deadlines met, then expand one domain at a time.",
    tip: "Measure governance by outcomes, then expand one domain at a time.",
    decode: {
      parts: [{ name: "Quarter results", share: 65, fields: [
        f("Board KPI", "1 number in 100% of dashboards", "Was three numbers.", true),
        f("Median time to access", "1.2 days", "Was 'ask around' and up to 3 weeks.", true),
        f("Incidents caught upstream", "1 of 1", "The rename never reached the board.", true),
        f("Stale grants removed", "41", "Access review: people who no longer needed it.", true),
        f("Erasure requests on time", "212 of 212", "Within the 30-day company target.", true)
      ] }, { name: "Next", share: 35, fields: [
        f("Next domain", "Content and viewing", "Viewing history is personal and drives recommendations (Module 9)."),
        f("Reused", "roles, scheme, policies, contract template", "Second domain costs less than the first.")
      ] }],
      raw: "GOVERNANCE SCORECARD · Q1 2027 · Subscriber domain\nCritical data elements owned + defined     12 / 12\nKey dashboards on certified data           7 / 7\nQuality incidents caught before consumers  1 / 1\nMedian time to grant standard access       1.2 days\nAccess review: grants removed              41 of 163\nErasure requests within target             212 / 212\nDecision: next domain = Content & viewing (owner: Head of Content)"
    }
  });
})();
