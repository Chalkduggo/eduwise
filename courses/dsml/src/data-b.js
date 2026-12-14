/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 40 minutes plus a 30-minute lab",
  title: "The ML workflow: life of one churn model",
  subtitle: "StreamBox wants to stop subscribers cancelling. Follow one model from question to measured result",
  scenario: "StreamBox (a fictional streaming service) has 2,400,000 paying subscribers and loses about 5% of them every month. The retention lead can afford 60,000 discount offers a month and asks: who should get them? Follow the work end to end: turn the ask into a precise ML problem, pull a labelled dataset from the warehouse without peeking into the future, split it by time, beat a simple rule, train two models, judge them with the right metric, open the test set once, ship a nightly scoring job, and prove with a holdout group that the offers actually kept people. Every step shows the real artifact (spec, SQL, table, code, metrics, response) and the maths behind it.",
  fits: "Module 1 is the map for the whole course. Every later module zooms into one box: the maths modules (2 to 5) explain what happens inside Model, Evaluation and Monitoring; data prep (6) is the Feature table; regression, classification, trees and tuning (7 to 10) are the Model box; MLOps (12) is Production.",
  whyDefault: "Most ML failures at work are not about the algorithm. They are a vague question, a leaked feature, the wrong metric or no way to measure impact. Seeing the whole loop first makes the maths and the models land in the right place.",
  goal: [
    "Turn a business ask into an ML problem: prediction target (label), snapshot date, horizon, features, the decision it drives and the metric that matches it",
    "Explain why data is split by time into train, validation and test, why a baseline comes first, and why the test set is opened only once",
    "Read the core numbers: base rate, accuracy, precision, recall, lift and AUC, and say which one matches a fixed offer budget, with the probability behind each",
    "Spot the three classic workflow failures (leakage, the accuracy trap, no holdout) and say how to prevent each"
  ],
  essential: [
    ["Essential", "Supervised learning: learn a function from features x to a known label y, using past examples where y is known"],
    ["Essential", "Label, snapshot date and horizon: 'cancels within 30 days after the 1st of the month', with features measured only up to that date"],
    ["Essential", "Train / validation / test, split by time: fit on train, choose on validation, report on test once"],
    ["Essential", "Base rate and the accuracy trap: with 5% churn, predicting 'nobody leaves' is 95% accurate and useless"],
    ["Essential", "Precision = P(churns | on the list), recall = P(on the list | churns), lift = precision ÷ base rate"],
    ["Maths", "The logistic function p = 1 / (1 + e^−z) with z = w·x + b turns a weighted sum into a probability (Modules 2, 3, 8)"],
    ["Maths", "AUC = the probability that a random churner gets a higher score than a random stayer"],
    ["Good to know", "A model's value is causal: measure it with a random holdout and a difference in proportions (Module 5)"],
    ["Optional now", "Uplift modelling (predict who the offer changes, not who leaves): named here, covered later"]
  ],
  preCheck: [
    { q: "5% of StreamBox subscribers cancel each month. A model predicts 'stays' for everyone. What is its accuracy?",
      options: ["5%", "50%", "95%"], answer: 2,
      explain: "It is right for all 95% who stay. High accuracy on a rare event can mean the model learned nothing. That is why this module uses precision in the top 60,000 instead." },
    { q: "You train on January to August and test on a random sample of the same months. What is the risk?",
      options: ["None, random is fairest", "The test looks better than real life, because the model never has to predict a future month", "Training will be slower"], answer: 1,
      explain: "In production the model always predicts the next month, which can differ (a price rise, a new show). A time split tests exactly that. Random splits across time tend to flatter the score." },
    { q: "Of 60,000 people on your list, 25,800 cancel. What is the list's precision?",
      options: ["25,800 ÷ 60,000 = 43%", "60,000 ÷ 2,400,000 = 2.5%", "25,800 ÷ 120,000 = 21.5%"], answer: 0,
      explain: "Precision = churners on the list ÷ size of the list. The third option is recall: the share of all 120,000 churners the list caught. Both are conditional probabilities; Module 4 makes that exact." }
  ],
  analogy: {
    text: "Building a churn model is like a weather forecaster for cancellations. You learn from past days where you know what happened (labelled history), you only use information available the evening before (no peeking at tomorrow), you check yourself on days you did not learn from (validation and test), and you are judged on the days that matter: here, whether the 60,000 people you warn are really the ones at risk. A forecaster who always says 'no rain' in a desert is 95% right and useless.",
    breaksWhen: "A forecast does not change the weather, but a retention offer can change whether someone leaves. So the final question is not 'did we predict well?' but 'did the offer cause people to stay?', which needs a holdout group that gets no offer. And unlike weather, your features can leak the answer if they are recorded after the event."
  },
  overview: {
    simple: "Machine learning means learning a rule from examples instead of writing the rule by hand. Here the examples are past subscribers, the facts about each one (hours watched, days since they last watched, payment failures, plan) are the features, and whether they cancelled in the next 30 days is the label. A model learns to turn the features into a churn score between 0 and 1. The work around the model matters as much as the model: asking a precise question, using only information you would have had at the time, testing on months the model never saw, comparing against a simple rule, choosing a metric that fits the decision, and checking afterwards whether the offers really kept people. In this module a boosted-tree model puts about 25,800 future cancellers in a list of 60,000; picking at random would find 3,000.",
    detailed: "Supervised classification: learn f(x) ≈ P(y = 1 | x), where x is a feature vector and y = 1 if the subscriber cancels within 30 days of the snapshot. Build one row per subscriber per monthly snapshot (12 snapshots, sampled to 500,000 subscribers each, 6.0 M rows), compute every feature from data strictly before the snapshot (point-in-time), and the label from the 30 days after. Split by time: train on 10 months, validate on September, test on October. A rule baseline (rank by days since last watch) gives precision 20% in the top 2.5%; logistic regression (z = w·x + b, p = 1/(1 + e^−z), weights learned by minimising log loss with gradient descent) gives 38%; gradient-boosted trees, which capture interactions such as 'new subscriber AND not watching', give 44% on validation and 43% on the one-time test, AUC 0.79, lift 8.6× over the 5% base rate. With a fixed budget of 60,000 offers, rank by score and take the top 2.5%: the right metric is precision (and recall) at that cut, not accuracy at a 0.5 threshold. Ship by scoring all 2.4 M subscribers nightly with the same feature code, and measure impact with a 10% random holdout: 43% of the holdout cancel against 38% of those offered, about 2,700 subscribers kept per month (E.G.).",
    interview: "Lead with framing: 'What decision does this drive, what is the label, at what snapshot and horizon, and what does a good result look like in money?' Name leakage and the split before models: point-in-time features, time-based split, test opened once. Always give a baseline. Match the metric to the decision: with a fixed offer budget, precision and recall at k (or PR-AUC); with a cost per error, an expected-value threshold; AUC only for ranking quality. Say why accuracy fails at 5% prevalence. Mention calibration if probabilities feed a cost calculation. Then close the loop: 'A churn model predicts who leaves, not who the offer saves. I would run a randomised holdout, measure the difference in churn with a confidence interval, and consider uplift modelling next.' Strong candidates also mention monitoring for drift and training-serving skew."
  },
  tradeoffs: [
    "Simple vs complex model: logistic regression is fast, explainable and often within a few points of boosted trees; boosted trees capture interactions but are harder to explain and to monitor",
    "Precision vs recall: a bigger offer budget catches more churners (recall up) but each extra offer is less likely to reach one (precision down)",
    "More history vs relevance: older months add data but may describe behaviour that has changed (a price rise, a new catalogue)",
    "Offline score vs business impact: a better AUC does not guarantee more people kept; only a holdout experiment measures that",
    "Batch vs real time: nightly scoring is cheap and simple; real-time scoring catches a risky moment (a failed payment) faster but needs fresh features and an API"
  ],
  facts: {
    problem: "Deciding who should get a limited, costly action (offer, call, review, credit) by predicting a future outcome from past data, instead of guessing or using one blunt rule.",
    useWhen: "There is a repeated decision, a clear label you can observe later, enough labelled history (thousands of positive examples), and a way to act on the score and measure the result.",
    avoidWhen: "A simple rule or a SQL report answers the question, the label is rare or undefined, you cannot act on the prediction, or the cost of a wrong decision is high and the model cannot be explained or audited.",
    numbers: "E.G. churn base rate 5% a month; usable churn models often reach AUC 0.70 to 0.85; lift of 5 to 10× in the top few percent is common; a single holdout of a few thousand people can detect a 3 to 5 point difference.",
    tools: "SQL and the warehouse for features; Python with pandas, scikit-learn, LightGBM or XGBoost; notebooks for exploration; MLflow or similar for tracking; Airflow or a scheduler for nightly scoring; a CRM or marketing tool to act.",
    failsHow: "Leakage (features recorded after the snapshot), random splits that hide drift, judging by accuracy on rare events, tuning on the test set, training-serving skew (different feature code in production), and no holdout, so nobody knows whether it worked."
  },
  layers: { biz: ["pm", "spec"], data: ["wh", "feat"], model: ["nb", "split", "model", "eval"], prod: ["score", "crm", "mon"] },
  seqOrder: ["pm", "spec", "wh", "feat", "nb", "split", "model", "eval", "score", "crm", "mon"],
  zones: [
    { id: "bizz", x: 12, y: 18, w: 136, h: 470, label: "BUSINESS", cls: "az" },
    { id: "dataz", x: 156, y: 18, w: 144, h: 470, label: "DATA", cls: "region" },
    { id: "modelz", x: 308, y: 18, w: 332, h: 470, label: "MODEL", cls: "region" },
    { id: "prodz", x: 648, y: 18, w: 220, h: 470, label: "PRODUCTION", cls: "az" }
  ],
  nodes: [
    { id: "pm", kind: "person", label: "Retention lead", short: "Business", sub: "60k offers / mo", x: 80, y: 130 },
    { id: "spec", kind: "doc", label: "Problem spec", short: "Spec", sub: "label · metric", x: 80, y: 390 },
    { id: "wh", kind: "cylinder", label: "Warehouse", short: "Warehouse", sub: "2.4 M subs", x: 228, y: 130 },
    { id: "feat", kind: "tray", label: "Feature table", short: "Features", sub: "6 M × 42", x: 228, y: 390 },
    { id: "nb", kind: "laptop", label: "Notebook", short: "Notebook", sub: "Python · 16 GB", x: 400, y: 120 },
    { id: "split", kind: "scale", label: "Time split", short: "Split", sub: "by month", x: 400, y: 390 },
    { id: "model", kind: "chip", label: "Model", short: "Model", sub: "boosted trees", x: 560, y: 120 },
    { id: "eval", kind: "lens", label: "Evaluation", short: "Evaluation", sub: "P@2.5% · AUC", x: 560, y: 390 },
    { id: "score", kind: "fleet", label: "Nightly scoring", short: "Scoring", sub: "02:00 · 2.4 M rows", x: 770, y: 100 },
    { id: "crm", kind: "phone", label: "CRM offers", short: "CRM", sub: "top 60,000", x: 770, y: 260 },
    { id: "mon", kind: "chart", label: "Holdout + monitor", short: "Monitor", sub: "10% no offer", x: 770, y: 420 }
  ],
  links: [
    { from: "pm", to: "spec" }, { from: "spec", to: "wh" }, { from: "wh", to: "feat" }, { from: "feat", to: "nb" },
    { from: "nb", to: "split" }, { from: "split", to: "eval" }, { from: "split", to: "model" }, { from: "model", to: "eval" },
    { from: "eval", to: "pm" }, { from: "model", to: "score" }, { from: "score", to: "crm" }, { from: "crm", to: "mon" }
  ],
  infoAt: [14, 508],
  load: { min: 50000, max: 100000000, start: 51, unit: "subscribers" },
  loadModel: function (n, f) {
    var use = {}, id = f.id, rows = n * 2.5, ram = rows * 44 * 8 * 3 / 16e9;
    var scoreMs = n * 0.15, trainMs = rows * 0.03;
    use.nb = ram; use.score = scoreMs / 3600000; use.model = trainMs / 1800000;
    use.wh = n * 0.15 / 3600000; use.feat = rows * 400 / 40e9;
    var over = ram >= 1 || use.score >= 1 || use.model >= 1, fmt = window.COURSE.fmtDur;
    var head = (id === "leak" ? "LEAKED FEATURE" : id === "accuracy" ? "JUDGED BY ACCURACY" : id === "noholdout" ? "NO HOLDOUT GROUP" : "HEALTHY") +
      " · E.G. TRAIN " + Math.round(rows / 1e5) / 10 + " M ROWS · SCORE IN " + fmt(scoreMs) + " OF 1 h";
    var line2 = id === "leak" ? "More rows do not fix leakage: the model just becomes more confident about information it will not have in production" :
      id === "accuracy" ? "Accuracy stays near 95% at every size, so it never tells you the model flags almost nobody" :
      id === "noholdout" ? "Size does not help either: without a random holdout you cannot measure saves at any scale" :
      ram >= 1 ? "E.G. training data (rows × 42 features in pandas) no longer fits a 16 GB laptop: sample, use a cloud VM, or train with Spark or in the warehouse" :
      use.score >= 1 ? "Nightly scoring passes its 1-hour window: score in parallel, or only active subscribers" :
      n < 200000 ? "Small base: few churners to learn from (5% of " + n.toLocaleString("en-IN") + "), and 60,000 offers is a big share. A simple rule may be enough" :
      "E.G. healthy: training fits the laptop, the nightly job finishes well inside its window";
    return { use: use, ok: !over, line1: head, line2: line2 };
  },
  steps: []
};
