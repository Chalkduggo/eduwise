/* ===== Module 1 steps 8-14 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps, D = 86400000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 8, from: "platform", to: "team", type: "resp", ms: 1 * D, info: "Certified customer_month ready: 1.2 M customers × 18 months",
    caption: "The data team gets one trusted table: every customer, every month for 18 months, with orders, delivery delays, app activity and the certified churn flag.",
    why: "Analysts and data scientists usually spend most of their time finding and cleaning data. A certified, documented table moves that work upstream, once, so every later use case starts from the same truth.",
    deep: "This table is a small data product: a dataset with an owner, a documented definition, quality guarantees (fresh by 06:00, tests passing) and known users. Thinking of key tables as products, with users and service levels, is a core idea in modern data strategy and in data mesh (Module 7 and Module 8). It is also listed in the data catalog so people can find it and see its lineage (where each column came from).",
    say: "Shared, certified tables with owners and freshness guarantees are the reusable asset; each new use case should start from them.",
    tip: "One certified table: the reusable asset of this strategy.",
    decode: {
      parts: [{ name: "The table", share: 50, fields: [
        f("Name", "gold.customer_month", "Gold = business-ready and certified."),
        f("Size", "21.6 M rows (1.2 M × 18)", "One row per customer per month.", true),
        f("Key columns", "orders, late_deliveries, app_days, is_churned", "Features for the model, plus the answer it learns.", true)
      ] }, { name: "Guarantees", share: 50, fields: [
        f("Freshness", "daily by 06:00", "Agreed with the steward; checked automatically.", true),
        f("Catalog entry", "owner, definition, lineage", "Anyone can find it, see where it comes from and who to ask.")
      ] }],
      raw: "CATALOG · gold.customer_month          CERTIFIED\nOwner        CFO (churn definition) · Data eng lead (table)\nRows         21,600,000   Freshness: 05:41 today   Tests: 12/12 pass\nLineage      orders(PostgreSQL) + app_events + crm → silver → gold\nUsed by      churn_model_v1, Growth dashboard, Finance monthly pack"
    }
  });

  S.push({
    n: 9, from: "team", to: "dash", type: "write", ms: 14 * D, info: "Churn model: top 10% riskiest hold 38% of next month's churners",
    caption: "A data scientist trains a churn-risk model on 18 months of history. Each week it gives every customer a risk score. The riskiest 10% contain about 38% of the people who actually leave the next month.",
    why: "The model's job is to focus a limited budget: instead of sending offers to everyone, send them to the 10% where they matter most. What matters is whether it improves the decision, not how fancy it is.",
    deep: "The test of a model in a strategy is lift at the decision point: how many more churners you catch in the targeted group than random targeting would (random 10% would catch about 10% of churners, so 38% is a lift of about 3.8). Metrics like AUC (how well the model ranks people, 0.5 is random, 1.0 is perfect) are useful to the data team but leaders need lift and money. A simple, explainable model that ships in two weeks often beats a complex one that ships in six months. The drivers it finds (late deliveries, fewer app days, recent complaints) also feed the next use case.",
    say: "I judge the model by lift at the action threshold and by whether the business will act on it, not by accuracy alone.",
    tip: "Model = a focusing tool. Judge it by lift where you act.",
    decode: {
      parts: [{ name: "Model", share: 40, fields: [
        f("Type", "gradient-boosted trees", "A common, strong choice for table data. Logistic regression would be a fine first version too.", true),
        f("AUC", "0.78", "Ranking quality. 0.5 = coin toss.", true)
      ] }, { name: "Business view", share: 40, fields: [
        f("Top 10% catch", "38% of next month's churners", "Lift ≈ 3.8 over random targeting.", true),
        f("Top drivers", "late deliveries, fewer app days, cancelled orders", "Explains the risk in words the business understands.", true)
      ] }, { name: "Output", share: 20, fields: [
        f("Cadence", "every Monday 07:00", "Matches the weekly campaign cycle.", true)
      ] }],
      raw: "churn_model_v1 · validation on Sep 2026 (held-out month)\nAUC                     0.78\ncustomers scored        1,200,000\ntop decile size         120,000\nchurners in top decile  38% of all churners   (random: 10%)\ntop drivers             late_deliveries_30d, app_days_30d, cancelled_orders_30d"
    }
  });

  S.push({
    n: 10, from: "dash", to: "action", type: "req", ms: 1 * D, info: "Every Monday: 120,000 riskiest customers, 10% held back as control",
    caption: "Each Monday the riskiest 120,000 customers go to the CRM. 10% of them, picked at random, are held back and get nothing: the control group.",
    why: "The control group is what lets you prove the campaign worked. Without it, any change in churn could be the season, a price change or a competitor.",
    deep: "This is a randomised holdout, the simplest form of an A/B test. Because the held-back customers are chosen at random from the same high-risk list, the only systematic difference between the two groups is the offer. Comparing their churn after a few weeks gives the causal effect of the campaign. Holdouts cost a little (you knowingly do not help some customers) but they are what turns 'we think it works' into a number the CFO accepts. Module 8 covers sizing, duration and the traps (peeking early, groups that are too small).",
    say: "I design value measurement into the use case from day one, with a random holdout, so the result is causal and the CFO can sign it.",
    tip: "Random 10% holdout = the proof of value.",
    predict: { question: "Why hold back 12,000 high-risk customers from the offer on purpose?",
      options: ["To save money on offers", "So there is a fair comparison group: the difference in churn between the two groups is the campaign's real effect", "Because the model is not confident about them"], answer: 1,
      explain: "They are picked at random from the same list, so they are like the treated group in every way except the offer. Saving money is a side effect, and confidence has nothing to do with it. Without them, a seasonal dip in churn would look like success, and a rise would look like failure." },
    decode: {
      parts: [{ name: "Audience", share: 50, fields: [
        f("High-risk list", "120,000 a week", "Top 10% of risk scores.", true),
        f("Treated", "108,000 (90%)", "Get the offer.", true),
        f("Control", "12,000 (10%)", "Randomly chosen, get nothing. The measuring stick.", true)
      ] }, { name: "Rules", share: 50, fields: [
        f("Consent", "marketing opt-in only", "Customers who opted out of offers are excluded from both groups.", true),
        f("Hand-off", "CRM segment refreshed Monday 07:30", "Data reaches the place where the decision is acted on.", true)
      ] }],
      raw: "CRM SEGMENT · churn_risk_top10 · week 47\nsize            120,000\nassignment      random, seed 47, 90 / 10\n  treated       108,000  → journey: retention_free_delivery\n  control        12,000  → no contact (logged for measurement)\nexcluded        opted_out_marketing = true"
    }
  });

  S.push({
    n: 11, from: "action", to: "cust", type: "req", ms: 1 * D, info: "Offer to 108,000 customers: free delivery on the next 3 orders",
    caption: "The Growth team sends the treated customers a personal message with free delivery on their next three orders.",
    why: "This is the step where data finally changes something in the real world. A strategy that ends at a dashboard has not created value yet; value appears when a decision or process changes.",
    deep: "The action belongs to the business (Growth owns the campaign), not to the data team. Designing the action with them matters as much as the model: the offer must be affordable, relevant to the main churn drivers (late deliveries make 'free delivery' a sensible apology), and possible to deliver at scale through existing tools. This is sometimes called 'last-mile' analytics: wiring the insight into the workflow where people decide.",
    say: "I make sure each use case ends in a changed decision or process owned by the business, not in a report.",
    tip: "Value happens here: a decision changes in the real world.",
    decode: {
      parts: [{ name: "Offer", share: 55, fields: [
        f("What", "free delivery, next 3 orders", "Matches the top churn driver: late deliveries.", true),
        f("Cost", "E.G. ₹60 per treated customer", "Only redeemed deliveries cost money; averaged over all treated.", true)
      ] }, { name: "Ownership", share: 45, fields: [
        f("Owner", "Head of Growth", "The business owns the action and the budget."),
        f("Channel", "app push + email", "Existing CRM tooling, no new system.", true)
      ] }],
      raw: "Hi Riya, we have missed you. Your next 3 deliveries are on us.\nOffer code: STAYFRESH3 · valid 21 days\n-- journey: retention_free_delivery · sent to 108,000 · week 47"
    }
  });

  S.push({
    n: 12, from: "cust", to: "value", type: "hit", ms: 28 * D, info: "After 4 weeks: churn 19% in treated vs 23% in control",
    caption: "Four weeks later: 19% of the treated high-risk customers left, against 23% of the control group. The offer kept about 4 in every 100 high-risk customers.",
    why: "Both groups are high risk, so both churn a lot. The number that matters is the gap between them: 4 percentage points, which is the campaign's real effect.",
    deep: "Saved customers = (control churn − treated churn) × treated size = 0.04 × 108,000 ≈ 4,320 a month. With groups this size, a 4-point gap is far beyond random noise, but the data scientist still checks statistical significance and that the groups really were comparable. Notice what the dashboard alone would show: treated churn 19%, which looks terrible out of context. Without the control group, the campaign might have been cancelled.",
    say: "I report the effect as the treated-versus-control gap with a confidence range, then convert it into customers and money.",
    tip: "Effect = the gap between treated and control, not the raw rate.",
    decode: {
      parts: [{ name: "Result", share: 55, fields: [
        f("Control churn", "23%", "What happens without the offer.", true),
        f("Treated churn", "19%", "With the offer.", true),
        f("Effect", "−4 points ≈ 4,320 customers kept a month", "0.04 × 108,000.", true)
      ] }, { name: "Checks", share: 45, fields: [
        f("Significance", "p < 0.001", "Very unlikely to be chance at these group sizes.", true),
        f("Group balance", "same risk score mix", "Confirms the random split worked.", true)
      ] }],
      raw: "EXPERIMENT READOUT · retention_free_delivery · 4 weeks\ngroup     size      churned   rate\ncontrol   12,000    2,760     23.0%\ntreated   108,000   20,520    19.0%\neffect    -4.0 pts  (95% CI -4.8 to -3.2)   saved ≈ 4,320 customers / month"
    }
  });

  S.push({
    n: 13, from: "value", to: "ceo", type: "hit", ms: 3 * D, info: "Value: E.G. ₹39 lakh net a month · company churn 6.0% → 5.6%",
    caption: "The monthly value review turns the result into money and into the goal's own metric: about ₹39 lakh net value a month, and company-wide churn down from 6.0% to about 5.6%.",
    why: "Leaders fund what they can see in the goal's own number and in money. It also shows honestly that one use case is not enough to reach 4%, which is the case for the next one.",
    deep: "Value per saved customer = margin per month × extra months they stay (E.G. ₹300 × 8 = ₹2,400). 4,320 × ₹2,400 ≈ ₹1.04 crore a month in kept margin, minus offer cost 108,000 × ₹60 ≈ ₹65 lakh, leaves about ₹39 lakh a month, roughly ₹4.7 crore a year, against E.G. ₹1.2 crore a year for the team time and platform this use case uses. Company churn effect: 4,320 ÷ 1.2 M ≈ 0.36 points, so 6.0% → about 5.6%. All numbers are illustrative; the method is what you reuse. Agree the value formula with Finance before the pilot starts, not after.",
    say: "I agree the value formula with Finance up front, report net value against the full cost, and show progress in the goal's own KPI, including how far there is still to go.",
    tip: "Show money and the goal's KPI, and be honest about the gap left.",
    decode: {
      parts: [{ name: "Money", share: 60, fields: [
        f("Margin kept", "4,320 × ₹2,400 ≈ ₹1.04 crore / month", "Saved customers × value of each.", true),
        f("Offer cost", "108,000 × ₹60 ≈ ₹65 lakh / month", "Paid for every treated customer, saved or not.", true),
        f("Net", "≈ ₹39 lakh / month (≈ ₹4.7 crore / year)", "Against E.G. ₹1.2 crore a year of team and platform cost.", true)
      ] }, { name: "Goal", share: 40, fields: [
        f("Company churn", "6.0% → about 5.6%", "4,320 ÷ 1,200,000 ≈ 0.36 points.", true),
        f("Gap to target", "about 1.6 points left", "The case for use case 2.", true)
      ] }],
      raw: "VALUE REVIEW · November · use case 1\ncustomers saved / month      4,320\nvalue per saved customer     ₹2,400  (₹300 margin × 8 months, agreed with Finance)\ngross value / month          ₹1,03,68,000\noffer cost / month           ₹64,80,000\nnet value / month            ₹38,88,000\ncompany churn                6.0% → 5.6%   target 4.0%"
    }
  });

  S.push({
    n: 14, from: "ceo", to: "strat", type: "req", ms: 2 * D, info: "Fund use case 2 (delivery alerts); it reuses the same tables",
    caption: "Leadership funds the next use case, late-delivery alerts. It starts from the same certified table, owners and pipelines, so it should take weeks rather than months. The roadmap is refreshed for next quarter.",
    why: "This is the flywheel of a data strategy: proven value earns funding, and reusable foundations make each next use case cheaper and faster.",
    deep: "A living data strategy has a rhythm: quarterly roadmap refresh, monthly value review, and use cases that add one or two new capabilities each (use case 2 adds driver GPS data and real-time alerts). Over time the shared pieces (certified tables, catalog, ownership, privacy process, experiment method) become the company's data foundation, built in the order the business needed them. That is the opposite of building the foundation first and hoping use cases follow.",
    say: "Each funded use case adds a small number of reusable capabilities; the strategy is refreshed quarterly from measured results.",
    tip: "Proven value funds the next use case. The flywheel turns.",
    decode: {
      parts: [{ name: "Next", share: 50, fields: [
        f("Use case 2", "late-delivery alerts + apology credit", "Owner: Head of Operations.", true),
        f("Reuses", "customer_month, owners, glossary, holdout method", "Most of the hard work is already done."),
        f("New capability", "driver GPS pipeline, near real time", "The only new foundation it needs.", true)
      ] }, { name: "Rhythm", share: 50, fields: [
        f("Value review", "monthly", "Is each use case still paying off?"),
        f("Roadmap refresh", "quarterly", "Reorder from results, not opinions.")
      ] }],
      raw: "DATA ROADMAP v2 · Q2\nLIVE  Churn-risk targeting        net ≈ ₹39 L/month   keep, test a cheaper offer\nNOW   Late-delivery alerts        reuses gold.customer_month · new: driver GPS feed\nNEXT  Personalised offers         needs product affinity table\nNOT NOW  GenAI support chatbot     revisit when tickets carry customer_id"
    }
  });
})();
