/* ===== Module 1 steps 1-7 (part C). t is computed from ms and at. ===== */
(function () {
  var S = window.COURSE.modules.m1.steps, D = 86400000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 1, from: "ceo", to: "strat", type: "req", at: 0, ms: 2 * D, info: "Goal: cut monthly churn from 6% to 4% within 12 months",
    caption: "The CEO brings the data lead one business goal: FreshBasket loses 6% of its customers every month, and that must fall to 4% within a year.",
    why: "A data strategy starts from a business goal with a number and a date. 'Become data-driven' is not a goal; 'churn from 6% to 4% by next November' is, because you can tell whether you hit it.",
    deep: "Good strategy inputs are SMART-ish goals (specific, measurable, with an owner and a deadline) taken from the company plan, not invented by the data team. The data lead's first job is to ask which decisions sit behind the goal: who to win back, which complaints to fix first, which offers to make. Data creates value only when it changes a decision. Here the goal owner is the CEO, and the CFO will judge the money. A good habit: write the goal on the first line of the strategy, so every later choice can be checked against it.",
    say: "I anchor the strategy to two or three company goals with numbers and owners, then ask which decisions behind each goal data can improve.",
    tip: "Start from a business goal with a number, an owner and a date.",
    decode: {
      parts: [{ name: "The goal", share: 40, fields: [
        f("Metric", "monthly customer churn", "Share of active customers at the start of a month who are no longer active by the end of it. The exact rule is agreed in step 6."),
        f("Baseline → target", "6.0% → 4.0%", "Where we are and where we must get to.", true),
        f("Deadline", "12 months", "A date turns a wish into a plan.", true)
      ] }, { name: "Why it matters", share: 35, fields: [
        f("Customers lost now", "about 72,000 a month", "6% of 1.2 million. Each one cost money to acquire.", true),
        f("Money at stake", "E.G. ₹300 margin per customer per month", "Lets the CFO turn a churn point into rupees later (step 13).", true)
      ] }, { name: "Owner", share: 25, fields: [
        f("Goal owner", "CEO", "A business leader, not the data team, owns the goal. The data team owns helping reach it.")
      ] }],
      raw: "FRESHBASKET · COMPANY GOAL FY27 #2\nGoal      Reduce monthly customer churn from 6.0% to 4.0%\nBy        November 2027\nOwner     CEO (sponsor) · Head of Growth (delivery)\nMeasure   Monthly churn, finance-certified definition\nWhy       ~72,000 customers lost a month; acquisition cost is rising"
    }
  });

  S.push({
    n: 2, from: "strat", to: "backlog", type: "write", ms: 5 * D, info: "Goal becomes 4 candidate use cases, scored on value × feasibility",
    caption: "The data lead runs workshops with Growth, Operations and Support, and turns the goal into four candidate use cases, each scored for business value and for how feasible it is with today's data and people.",
    why: "You cannot do everything at once. Scoring makes the trade-off visible and gives leadership something to agree or argue with, instead of a list of wishes.",
    deep: "A use case is one specific decision or process that data will improve, with a measurable outcome: 'score every customer weekly for churn risk and send the riskiest a retention offer'. A common way to prioritise is a 2 × 2 or a weighted score: value (money, customers, risk reduced) against feasibility (data available and clean enough, skills, time, dependencies). High value plus high feasibility goes first. Module 2 goes deep on finding and scoring use cases, including KPI trees that link churn to its drivers (late deliveries, stock-outs, price).",
    say: "I build a small use-case portfolio, score each on value and feasibility with the business in the room, and start with one that is valuable and doable within a quarter.",
    tip: "A use case = one decision data will improve, with a number attached.",
    predict: { question: "Four candidates are on the board. Which should go first?",
      options: ["A generative-AI chatbot for customer support: the board loves AI", "Weekly churn-risk scores feeding targeted retention offers: high value, the order and app data already exist", "A complete 'customer 360' platform joining every system first, then use cases later"], answer: 1,
      explain: "Churn-risk targeting scores high on both value (it acts directly on the goal) and feasibility (order history and app events already exist). The chatbot is lower value for churn and needs clean support data that does not exist yet. A 'customer 360' first is the classic platform-first trap: a year of building before any decision changes. You can still build a customer table, but as part of the first use case." },
    decode: {
      parts: [{ name: "Use case 1", share: 30, fields: [
        f("Name", "Churn-risk scoring + retention offers", "Predict who is likely to leave, act before they do."),
        f("Value · feasibility", "5 · 4 (of 5)", "Directly moves the goal; data exists.", true)
      ] }, { name: "Use cases 2 to 4", share: 45, fields: [
        f("Delivery delay alerts", "value 4 · feasibility 3", "Late orders drive churn, but driver GPS data is patchy.", true),
        f("Support chatbot (GenAI)", "value 2 · feasibility 2", "Popular idea, weak link to churn, support data is unstructured and unlinked.", true),
        f("Customer 360 platform", "value ? · feasibility 2", "Not a use case at all: it is a capability. Build the parts that use cases need.", true)
      ] }, { name: "Method", share: 25, fields: [
        f("Scoring", "value × feasibility, 1 to 5", "Simple on purpose: the conversation matters more than the decimals.")
      ] }],
      raw: "USE-CASE SCORING · churn goal            value  feas.  score  decision\n1 Churn-risk scores → retention offers      5      4      20    START (Q1)\n2 Late-delivery alerts + apology credit     4      3      12    NEXT (Q2)\n3 GenAI support chatbot                     2      2       4    PARK\n4 'Customer 360' platform                   -      2       -    NOT A USE CASE\n   → build the customer table inside #1 instead"
    }
  });

  S.push({
    n: 3, from: "backlog", to: "strat", type: "resp", ms: 2 * D, info: "Leadership agrees: churn-risk targeting first, delivery alerts next",
    caption: "Leadership signs off on the order: churn-risk targeting starts now, late-delivery alerts follow next quarter, the chatbot is parked.",
    why: "Saying no, or 'not yet', is the hardest and most valuable part of a strategy. A sequence that leaders have agreed protects the team from a new 'urgent' request every week.",
    deep: "This is where a data strategy becomes a roadmap: a short list of committed use cases with owners and target dates, and an explicit 'not now' list. Each use case also lists the capabilities it needs (a clean customer table, an order pipeline, an owner for the churn metric). Because use case 2 will reuse the same customer table and pipelines, its cost will be lower: this reuse is how a strategy compounds. Module 10 covers horizon roadmaps (now, next, later).",
    say: "Every use case on the roadmap has a business owner, a target metric and a date, and there is a written not-now list, which is what keeps focus.",
    tip: "Decision: one use case now, one next, one parked.",
    decode: {
      parts: [{ name: "Roadmap", share: 55, fields: [
        f("Now (Q1)", "Churn-risk targeting", "Owner: Head of Growth. Target: measurable churn drop in the targeted group.", true),
        f("Next (Q2)", "Late-delivery alerts", "Owner: Head of Operations. Reuses the customer table.", true),
        f("Not now", "GenAI chatbot, customer 360 programme", "Written down, with the reason, so it does not come back every week.", true)
      ] }, { name: "Shared capabilities", share: 45, fields: [
        f("Built once", "customer_month table, order + app pipelines, churn definition", "These outlive the first use case."),
        f("Funding", "one quarter, then a value review", "Money for the next stage depends on step 13.", true)
      ] }],
      raw: "DATA ROADMAP v1 · approved by CEO, CFO, Head of Growth\nNOW   Q1  Churn-risk targeting        owner: Growth      KPI: churn in targeted group\nNEXT  Q2  Late-delivery alerts        owner: Operations  KPI: churn after late orders\nLATER     Personalised offers, demand forecasting\nNOT NOW   GenAI support chatbot (support data not ready), 'customer 360' programme\nREVIEW    Monthly value review; roadmap refreshed every quarter"
    }
  });

  S.push({
    n: 4, from: "strat", to: "sources", type: "req", ms: 4 * D, info: "Data inventory: which systems hold what we need, and how good is it?",
    caption: "The team lists the data the first use case needs (orders, app activity, delivery times, complaints, subscription status) and checks which systems hold it and how trustworthy it is.",
    why: "You plan the data around the use case, not the other way round. The inventory also exposes the real gaps early, before anyone promises a launch date.",
    deep: "A data inventory records, for each source: the system and its owner, what it holds, how fresh it is, its quality (completeness, accuracy, duplicates), sensitivity (personal data or not) and how to access it. Teams often score each source red, amber or green for 'fit for this use case'. This is the start of the current-state assessment covered in Module 3. Only the sources the first use cases need are assessed in depth; cataloguing everything at once is a common way to stall.",
    say: "I inventory only the data the first use cases need, with owner, freshness, quality and sensitivity, and I flag gaps as risks with dates.",
    tip: "Inventory just what the use case needs: owner, freshness, quality, sensitivity.",
    decode: {
      parts: [{ name: "Sources", share: 60, fields: [
        f("Orders DB", "PostgreSQL · real time · green", "Every order, with customer id and delivery times.", true),
        f("App events", "event stream · hourly · amber", "Logins and searches; 8% of events have no customer id.", true),
        f("CRM", "SaaS CRM · daily · green", "Subscription status, offers sent, opt-ins for marketing.", true),
        f("Support tickets", "helpdesk tool · daily · red", "Complaints, but linked by email, not customer id; free text with personal data.", true)
      ] }, { name: "Checks", share: 40, fields: [
        f("Quality", "completeness, duplicates, freshness", "Is the data good enough for this decision? Not perfect, good enough."),
        f("Sensitivity", "personal data in 3 of 4 sources", "Triggers a privacy check before use (Module 6).")
      ] }],
      raw: "DATA INVENTORY · use case 1\nsource         system        owner        fresh   quality  personal  fit\norders         PostgreSQL    Eng (Ops)    live    97%      yes       GREEN\napp_events     event stream  Eng (App)    1 h     92% id   yes       AMBER\ncrm            SaaS CRM      Growth       24 h    95%      yes       GREEN\nsupport        helpdesk      Support      24 h    no id    yes, text RED"
    }
  });

  S.push({
    n: 5, from: "sources", to: "strat", type: "fail", ms: 2 * D, info: "Gap found: 'churned' means 3 different things in 3 teams",
    caption: "The inventory turns up the real problem: Marketing calls a customer churned after 30 days without an order, Finance only when the subscription is cancelled, Product after 60 days without a login. Their churn numbers are 9%, 6% and 7%.",
    why: "If teams cannot agree what churn means, no model or dashboard can be trusted, and leadership will argue about numbers instead of acting. This is a governance gap, not a technology gap.",
    deep: "Conflicting metric definitions are one of the most common reasons data programmes lose trust. Each definition is reasonable for its own team, which is exactly why nobody fixes it alone. The fix is to agree one company definition with a named owner, write it in a business glossary, and build one certified table that implements it. Teams can keep supporting metrics (like 'inactive 30 days') under different names. You will reproduce this exact problem with 12 customers in Lab 1.",
    say: "Before modelling, I lock the metric definition: one owner, one written rule, one certified table, because a model built on a disputed number will not get used.",
    tip: "Not a tech problem: three teams, three definitions.",
    decode: {
      parts: [{ name: "Three definitions", share: 70, fields: [
        f("Marketing", "no order in 30 days → 9%", "Catches people who are slow, not gone.", true),
        f("Finance", "subscription cancelled → 6%", "Misses people who stopped ordering but never cancelled.", true),
        f("Product", "no app login in 60 days → 7%", "Some customers order on the website and never log in to the app.", true)
      ] }, { name: "Cost of the gap", share: 30, fields: [
        f("Meetings", "E.G. 20 minutes of every monthly review", "Arguing about the number instead of the action.", true),
        f("Trust", "falls with every mismatch", "Leaders stop using dashboards they cannot reconcile.")
      ] }],
      raw: "-- Same warehouse, three queries, three answers\nmarketing.churn_30d      9.1%   -- no order in 30 days\nfinance.churn_cancelled  6.0%   -- subscription_status = 'cancelled'\nproduct.churn_inactive   7.2%   -- no app login in 60 days"
    }
  });

  S.push({
    n: 6, from: "strat", to: "gov", type: "write", ms: 10 * D, info: "One owner, one written churn definition, privacy check passed",
    caption: "The CFO is named owner of the churn metric. A steward in Finance writes one definition everyone signs: churned means the subscription was cancelled, or there was no order for 60 days. A privacy check limits which personal fields the model may use.",
    why: "Governance here is three concrete things: a named owner who settles disputes, one written definition, and rules on what data may be used for what. It exists to make the use case trustworthy and legal, not to produce paperwork.",
    deep: "Key roles: a data owner is a senior business person accountable for a data domain or metric (here the CFO for churn). A data steward does the day-to-day work: writing definitions, setting quality rules, answering questions. The business glossary holds agreed definitions. Classification tags data by sensitivity (public, internal, confidential, personal). The privacy check asks: is there a lawful basis and a clear purpose, is the data minimised, and how long is it kept? Under laws such as the EU's GDPR and India's Digital Personal Data Protection Act 2023, purpose and consent matter; check current rules with your legal team. Module 5 and Module 6 go deep.",
    say: "I make governance concrete: an accountable owner per key metric, a steward, a glossary entry and quality rules, plus a privacy check on purpose and minimisation before any personal data is used.",
    tip: "Governance = owner + one definition + rules on use.",
    decode: {
      parts: [{ name: "Ownership", share: 35, fields: [
        f("Data owner", "CFO", "Accountable. Settles disputes about the number.", true),
        f("Data steward", "Finance analytics lead", "Writes and maintains the definition and quality rules.", true)
      ] }, { name: "Definition", share: 35, fields: [
        f("Churned", "cancelled, or no order for 60 days", "One rule for the whole company, written in the glossary.", true),
        f("Supporting metric", "inactive_30d (renamed)", "Marketing keeps its early-warning signal, under a different name.", true)
      ] }, { name: "Privacy", share: 30, fields: [
        f("Allowed in model", "order history, delivery times, app activity", "Needed for the purpose; customers informed in the privacy notice.", true),
        f("Excluded", "support ticket free text, exact address", "Not needed, and risky. Data minimisation.", true)
      ] }],
      raw: "GLOSSARY · churned_customer   status: CERTIFIED v1.0\nDefinition  An active customer whose subscription is cancelled in the\n            month, OR who places no order for 60 consecutive days.\nOwner       CFO            Steward  Finance analytics lead\nSource      warehouse.gold.customer_month (column: is_churned)\nQuality     no NULL customer_id; refreshed daily by 06:00\nPrivacy     personal data · purpose: retention · keep 24 months"
    }
  });

  S.push({
    n: 7, from: "gov", to: "platform", type: "write", ms: 21 * D, info: "3 pipelines land orders, app events and CRM nightly, with quality tests",
    caption: "Data engineers build three pipelines that copy orders, app events and CRM data into the cloud warehouse every night, and one table, customer_month, that implements the certified churn rule. Quality tests run on every load.",
    why: "The platform is sized for the use case: three sources, one certified table, tests. It is real infrastructure, but built because a decision needs it, and reusable by the next use case.",
    deep: "Pipelines (ETL or ELT: extract from the source, load into the warehouse, transform there with SQL) are usually organised in layers, often called bronze (raw copy), silver (cleaned and joined) and gold (business-ready, certified). Quality tests check things like 'no missing customer ids', 'row count within 5% of yesterday', 'loaded by 06:00'. Common stack choices include a cloud warehouse or lakehouse (Snowflake, BigQuery, Databricks, Microsoft Fabric, Redshift), an orchestrator (Airflow, Dagster, Azure Data Factory), and a transformation tool such as dbt. Module 4 covers how to choose without falling for hype.",
    say: "I build the minimum platform the first use cases need, in layers with automated quality tests, so the certified gold table is reusable.",
    tip: "Platform built for the use case: 3 sources → 1 certified table.",
    decode: {
      parts: [{ name: "Pipelines", share: 40, fields: [
        f("Sources", "orders, app_events, crm", "Support tickets are left out until they carry a customer id.", true),
        f("Schedule", "nightly, done by 06:00", "Weekly scoring does not need real time. Cheaper and simpler.", true)
      ] }, { name: "Layers", share: 35, fields: [
        f("Bronze → silver → gold", "raw → cleaned → certified", "Each layer is checked before the next one is built."),
        f("Gold table", "customer_month, 18 months, 21 M rows", "One row per customer per month, with is_churned.", true)
      ] }, { name: "Quality", share: 25, fields: [
        f("Tests per load", "12", "If a test fails, the gold table is not updated and the steward is alerted.", true)
      ] }],
      raw: "-- gold.customer_month (implements glossary: churned_customer v1.0)\nSELECT c.customer_id, m.month,\n       COUNT(o.order_id)                          AS orders,\n       MAX(o.ordered_at)                          AS last_order_at,\n       BOOL_OR(s.status = 'cancelled')            AS cancelled,\n       BOOL_OR(s.status = 'cancelled')\n         OR MAX(o.ordered_at) < m.month_end - INTERVAL '60 days' AS is_churned\n  FROM silver.customers c CROSS JOIN silver.months m\n  LEFT JOIN silver.orders o ON ...  LEFT JOIN silver.subscriptions s ON ...\n GROUP BY 1, 2;"
    }
  });
})();
