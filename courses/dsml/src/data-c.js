/* ===== Module 1 steps 1-7 (part C). Durations are project clock time in ms. ===== */
(function () {
  var S = window.COURSE.modules.m1.steps, H = 3600000, D = 24 * H, MIN = 60000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 1, from: "pm", to: "spec", type: "write", at: 0, ms: D, info: "Ask: 'cut churn with 60,000 offers a month' → spec: label, snapshot, horizon, decision, metric",
    caption: "The retention lead says 'we want fewer cancellations, and we can afford 60,000 half-price offers a month'. You turn that into a one-page spec: what to predict, as of when, for how long ahead, which decision it drives, and how you will judge it.",
    why: "A vague question produces a model nobody can use. The spec fixes the label and the metric before any data is touched, so you cannot quietly move the goalposts later.",
    deep: "Framing checklist: (1) Decision: who receives one of 60,000 offers each month. (2) Unit and snapshot: one subscriber on the 1st of each month. (3) Label: y = 1 if the subscription is cancelled within 30 days after the snapshot, else 0. (4) Horizon and lead time: 30 days, with the offer sent within 2 days of the snapshot, so the model must use only data up to the snapshot. (5) Metric: precision in the top 2.5% (60,000 ÷ 2,400,000), because the budget fixes how many people you can contact; recall at that cut as a second number. (6) Success in money: extra subscribers kept, measured against a random holdout. (7) Baseline to beat: a simple rule. Maths: the base rate is 120,000 ÷ 2,400,000 = 5%, so a random list of 60,000 contains about 3,000 future cancellers.",
    say: "I start by pinning down the decision, the label, the snapshot and horizon, and a metric that matches the budget: precision at the top 60,000.",
    tip: "Decision first, then label, then metric.",
    decode: {
      parts: [{ name: "Decision", share: 30, fields: [
        f("Action", "half-price month offer", "What happens to someone the model picks.", true),
        f("Budget", "60,000 per month", "Fixes the list size, so the problem is ranking, not a yes/no cut-off.", true)
      ] }, { name: "Label", share: 40, fields: [
        f("y", "1 = cancels within 30 days of the snapshot", "The thing the model learns to predict. Must be observable later."),
        f("Snapshot", "1st of each month, 00:00", "Features may use only data before this moment."),
        f("Base rate", "5% = 120,000 ÷ 2,400,000", "How common y = 1 is. Every metric is compared against it.", true)
      ] }, { name: "Success", share: 30, fields: [
        f("Model metric", "precision @ top 2.5%", "Share of the 60,000 who really would cancel."),
        f("Business metric", "subscribers kept vs a 10% holdout", "The only number that proves the offers worked.")
      ] }],
      raw: "PROBLEM SPEC · churn-offers v1                       (E.G.)\nDecision   : which 60,000 of 2.4 M subscribers get the offer each month\nUnit       : subscriber × monthly snapshot (1st, 00:00 IST)\nLabel      : churn_30d = 1 if cancelled in (snapshot, snapshot + 30 d]\nFeatures   : only data with event_time < snapshot\nMetric     : precision@2.5%  (secondary: recall@2.5%, AUC)\nBaseline   : rank by days_since_last_watch\nImpact     : random 10% holdout of the top list gets no offer\nOwner      : Retention lead · DS: you"
    }
  });

  S.push({
    n: 2, from: "spec", to: "wh", type: "req", ms: 6 * MIN, info: "SQL: 12 monthly snapshots · features as of each snapshot · label from the 30 days after",
    caption: "You write one SQL query that builds the training data. For each of the last 12 monthly snapshots it takes a sample of subscribers, computes their features only from events before that date, and looks 30 days ahead for the label.",
    why: "This is where most leaks happen. If a feature is computed from today's tables instead of as of the snapshot, the model sees the future and its score is fake.",
    deep: "Point-in-time correctness: every join to an event table carries 'event_time < snapshot_date', and every join to a slowly changing table (plan, price) picks the version valid at the snapshot. The label uses a window after the snapshot. Twelve snapshots from Nov 2025 to Oct 2026; the last one's 30-day window closes on 31 Oct, so labels are complete by today (19 Nov). Sampling 500,000 subscribers per snapshot keeps the data at 6.0 M rows. The same subscriber appears in several months, which is fine for a time split, but would leak in a random split.",
    say: "Every feature is computed as of the snapshot with an event-time filter, and the label comes from the 30 days after, so the training rows look exactly like what the model will see in production.",
    tip: "Features from before, label from after.",
    decode: {
      parts: [{ name: "Snapshots", share: 30, fields: [
        f("Dates", "2025-11-01 … 2026-10-01", "12 monthly snapshots; the latest with a complete 30-day label.", true),
        f("Sample", "500,000 per month", "Keeps 6.0 M rows, enough for 300,000 churn examples.", true)
      ] }, { name: "Features", share: 40, fields: [
        f("Filter", "event_time < s.snapshot_date", "The guard against leakage. Every feature join needs it."),
        f("Examples", "watch_hours_14d, days_since_last_watch, payment_failures_90d, plan, tenure_months", "42 columns in total; 8 shown in the lab.", true)
      ] }, { name: "Label", share: 30, fields: [
        f("Window", "(snapshot, snapshot + 30 d]", "Strictly after the snapshot."),
        f("Rows with y = 1", "≈ 300,000 (5%)", "Enough positives to learn from.", true)
      ] }],
      raw: "-- one row per subscriber per snapshot (E.G., warehouse SQL)\nWITH s AS (\n  SELECT sub_id, snapshot_date FROM snapshot_sample      -- 12 dates × 500k\n)\nSELECT s.sub_id, s.snapshot_date,\n  SUM(CASE WHEN v.event_time >= s.snapshot_date - INTERVAL '14 day'\n           THEN v.minutes END) / 60.0              AS watch_hours_14d,\n  DATE_DIFF('day', MAX(v.event_time), s.snapshot_date) AS days_since_last_watch,\n  ...\n  MAX(CASE WHEN c.cancel_time >  s.snapshot_date\n            AND c.cancel_time <= s.snapshot_date + INTERVAL '30 day'\n           THEN 1 ELSE 0 END)                       AS churn_30d\nFROM s\nLEFT JOIN viewing v       ON v.sub_id = s.sub_id AND v.event_time < s.snapshot_date\nLEFT JOIN cancellations c ON c.sub_id = s.sub_id\nGROUP BY 1, 2;"
    }
  });

  S.push({
    n: 3, from: "wh", to: "feat", type: "write", ms: 4 * MIN, info: "Feature table: 6.0 M rows × 42 features + label · each row is a vector x and a label y",
    caption: "The query writes a feature table. Each row is one subscriber in one month: a list of numbers describing them (the feature vector) and a 0 or 1 saying whether they cancelled.",
    why: "Models only see numbers. Writing a row as a vector x with a label y is the bridge from a business table to the maths: the whole dataset becomes a matrix X with a column y.",
    deep: "Maths view: the table is a matrix X with n = 6,000,000 rows and d = 42 columns, plus a vector y of length n. One row xᵢ = (tenure 4, watch_hours 1.5, days_since 19, payment_failures 1, …) is a point in 42-dimensional space. A linear model computes zᵢ = w · xᵢ + b, a dot product of the weight vector w with the row (Module 2 is all about this). Categories such as plan become numbers by one-hot encoding: basic → (1, 0, 0), standard → (0, 1, 0), premium → (0, 0, 1). Size: 6 M × 44 × 8 bytes ≈ 2.1 GB as float64, about 0.4 GB as Parquet.",
    say: "The feature table is a design matrix X of 6 million rows by 42 features and a binary label vector y; categories are one-hot encoded.",
    tip: "Table = matrix X plus label vector y.",
    decode: {
      parts: [{ name: "Shape", share: 35, fields: [
        f("X", "6,000,000 × 42", "Rows are examples, columns are features.", true),
        f("y", "6,000,000 values of 0 or 1", "The label column."),
        f("Memory", "≈ 2.1 GB as float64", "rows × columns × 8 bytes.", true)
      ] }, { name: "One row", share: 45, fields: [
        f("sub_id · snapshot", "S-1048832 · 2026-09-01", "Identifiers, never used as features.", true),
        f("tenure_months", "4", "Newer subscribers cancel more.", true),
        f("days_since_last_watch", "19", "The strongest single signal.", true),
        f("plan (one-hot)", "basic → 1, 0, 0", "Turns a category into numbers without inventing an order."),
        f("churn_30d", "1", "This subscriber did cancel in September.", true)
      ] }, { name: "Maths", share: 20, fields: [
        f("Row as vector", "xᵢ ∈ ℝ⁴²", "A point in 42-dimensional space."),
        f("Linear score", "zᵢ = w · xᵢ + b", "A weighted sum. Module 2.")
      ] }],
      raw: "sub_id     snapshot    tenure watch_h14 days_since pay_fail tickets plan_basic plan_std plan_prem ... churn_30d\nS-1048832  2026-09-01  4      1.5       19         1        0       1          0        0         ... 1\nS-0221907  2026-09-01  37     22.0      1          0        0       0          1        0         ... 0\nS-3391045  2026-09-01  12     6.3       4          0        1       0          0        1         ... 0\n(6,000,000 rows × 44 columns, E.G.)"
    }
  });

  S.push({
    n: 4, from: "feat", to: "nb", type: "req", ms: 4 * H, info: "EDA: base rate 5.0% · 3 features with nulls · days_since_last_watch is the top signal",
    caption: "In the notebook you explore the table before modelling: how common churn is, which columns have gaps, how each feature relates to churn, and whether anything looks too good to be true.",
    why: "Exploration finds the problems that would silently ruin a model: an imbalanced label, missing values, a broken column, a leak. It also tells you what a sensible baseline is.",
    deep: "What you check and the maths behind it: base rate P(y = 1) = 300,000 ÷ 6,000,000 = 5.0% (a mean of a 0/1 column is a proportion). Churn rate by group: P(churn | days_since > 14) ≈ 19% against P(churn | days_since ≤ 14) ≈ 3.5%, a conditional probability, the core idea of Module 4. Missing values: payment_failures_90d is null for subscribers under 90 days old (fill with 0 and add a 'new subscriber' flag). Distributions: watch hours are right-skewed (a few heavy viewers), so the mean (12 h) is above the median (9.8 h). Leak check: any feature that separates churners almost perfectly, or that comes from a table updated after cancellation, is a suspect.",
    say: "EDA showed a 5% base rate, so accuracy is meaningless here; the strongest signal is days since last watch, and I checked every feature for leakage before modelling.",
    tip: "Base rate first. Then nulls, signals and suspects.",
    predict: { question: "The base rate is 5%. A 'model' that predicts 'stays' for every subscriber has what accuracy, and is it any good?",
      options: ["5%, useless", "95%, useless: it never finds a single churner", "95%, a good start"], answer: 1,
      explain: "Accuracy counts correct predictions. Predicting the majority class is right 95% of the time and catches zero churners. With rare events, look at precision and recall for the class you care about." },
    decode: {
      parts: [{ name: "Label", share: 35, fields: [
        f("Base rate", "5.0%", "Mean of the 0/1 label = share of churners."),
        f("Majority-class accuracy", "95.0%", "The score of a model that learned nothing.")
      ] }, { name: "Signals", share: 40, fields: [
        f("P(churn | not watched 14+ days)", "≈ 19%", "Almost 4 times the base rate: a strong signal.", true),
        f("P(churn | watched in last 14 days)", "≈ 3.5%", "The same feature, other side.", true),
        f("watch_hours_14d", "mean 12 h · median 9.8 h", "Right-skewed: the mean is pulled up by heavy viewers.", true)
      ] }, { name: "Problems", share: 25, fields: [
        f("Nulls", "payment_failures_90d: 7% null", "New subscribers have no 90-day history yet.", true),
        f("Leak suspects", "none above AUC 0.95 alone", "A single feature that is almost perfect is usually a leak.")
      ] }],
      raw: ">>> df.churn_30d.mean()\n0.0500\n>>> df.groupby(df.days_since_last_watch > 14).churn_30d.mean()\nFalse    0.035\nTrue     0.190\n>>> df.isna().mean().sort_values().tail(3)\npayment_failures_90d   0.071 ...\n>>> df.watch_hours_14d.describe()[['mean', '50%']]\nmean 12.0   50% 9.8                          (E.G.)"
    }
  });

  S.push({
    n: 5, from: "nb", to: "split", type: "write", ms: 2 * MIN, info: "Time split: train Nov 2025–Aug 2026 (5.0 M) · validation Sep (0.5 M) · test Oct (0.5 M)",
    caption: "You split the rows by snapshot month: the model learns from the first ten months, you compare and tune on September, and October is locked away as the final test.",
    why: "In production the model always predicts a month it has never seen. Splitting by time recreates that, so the score you report is the score you will get.",
    deep: "Three sets, three jobs: train fits the weights; validation chooses between models and settings (every look at it nudges your choices, so it gets slightly optimistic); test is opened once at the end, to report an honest number. Why time, not random: a random split mixes months, so the model can learn from October to predict September, and the same subscriber can sit in both train and test. Here a random split reports AUC ≈ 0.82 against 0.79 on the time split (E.G.); the gap is the optimism you would have shipped. With 25,000 churners in each of the validation and test months, a precision estimate has a standard error of about √(0.43 × 0.57 ÷ 12,500) ≈ 0.4 points, small enough to compare models (Module 5).",
    say: "I split by time, train on ten months, select on the next, and report once on the last, because production always predicts the future.",
    tip: "Train fits, validation chooses, test reports once.",
    predict: { question: "Why not shuffle all 6 million rows and split them randomly 80/10/10?",
      options: ["Random splits are unbiased, so they are better", "The model would learn from later months to predict earlier ones, and the score would be optimistic", "The sets would be too small"], answer: 1,
      explain: "Rows from the same subscriber and the same months land on both sides, and the future leaks into training. Behaviour also drifts over time (a price rise from July), which only a time split exposes." },
    decode: {
      parts: [{ name: "Train", share: 60, fields: [
        f("Months", "Nov 2025 – Aug 2026", "Ten snapshots."),
        f("Rows", "5,000,000 · ≈ 250,000 churners", "Used to fit the model's weights.", true)
      ] }, { name: "Validation", share: 20, fields: [
        f("Month", "Sep 2026 · 500,000 rows", "Used to compare models and pick settings.", true)
      ] }, { name: "Test", share: 20, fields: [
        f("Month", "Oct 2026 · 500,000 rows", "Opened once, at step 10.", true),
        f("Rule", "no tuning on test", "Every look at the test makes it less honest.")
      ] }],
      raw: "train = df[df.snapshot_date <= '2026-08-01']   # 5,000,000 rows\nvalid = df[df.snapshot_date == '2026-09-01']   #   500,000\ntest  = df[df.snapshot_date == '2026-10-01']   #   500,000  (locked)\n\n# NOT this:\n# train, test = train_test_split(df, test_size=0.2)   # mixes months and subscribers"
    }
  });

  S.push({
    n: 6, from: "split", to: "eval", type: "req", ms: 10 * MIN, info: "Baseline rule: rank by days since last watch · valid P@2.5% = 20% · 4× random",
    caption: "Before any model, you score September with a one-line rule: rank everyone by how long since they last watched, and take the top 2.5%. One in five people on that list would cancel.",
    why: "A baseline tells you what 'good' means. If a model cannot clearly beat a one-line rule, it is not worth the cost of building, explaining and running it.",
    deep: "Maths: on the validation month, the top 2.5% is 12,500 rows; 2,500 of them churn, so precision = 2,500 ÷ 12,500 = 20%. Random would give the base rate, 5%. Lift = precision ÷ base rate = 4×. Scaled to the full base: a list of 60,000 would hold about 12,000 future cancellers instead of 3,000. Recall at that cut = 12,000 ÷ 120,000 = 10%: even a good list catches only part of the churners, because the budget is smaller than the number who leave.",
    say: "My baseline is a rule, ranking by days since last watch, which gives 20% precision in the top 2.5%, four times random; any model has to beat that clearly.",
    tip: "Always beat a simple rule first.",
    decode: {
      parts: [{ name: "Rule", share: 30, fields: [
        f("Score", "days_since_last_watch", "Higher = more likely to leave. No training."),
        f("Cut", "top 2.5% = 12,500 of 500,000", "Same share as 60,000 of 2.4 M.")
      ] }, { name: "Result", share: 45, fields: [
        f("Precision@2.5%", "20% = 2,500 ÷ 12,500", "P(churns | on the list).", true),
        f("Lift", "4× = 20% ÷ 5%", "How much better than picking at random.", true),
        f("Recall@2.5%", "10%", "P(on the list | churns): most churners are not on any 2.5% list.", true)
      ] }, { name: "At full size", share: 25, fields: [
        f("Churners in 60,000", "≈ 12,000 (random ≈ 3,000)", "The number the retention lead understands.", true)
      ] }],
      raw: "def precision_at(y, score, share=0.025):\n    k = int(len(y) * share)\n    top = np.argsort(-score)[:k]        # highest scores first\n    return y[top].mean()\n\nprecision_at(valid.churn_30d, valid.days_since_last_watch)\n0.20                                          (E.G.; Lab 1 gets 21.5%)"
    }
  });

  S.push({
    n: 7, from: "split", to: "model", type: "write", ms: MIN, info: "Logistic regression: p = 1 / (1 + e^−(w·x + b)) · valid AUC 0.78 · P@2.5% 38%",
    caption: "The first real model: logistic regression. It gives each feature a weight, adds them up into one score, and squeezes that score into a probability between 0 and 1. Trained in under a minute, it nearly doubles the rule's precision.",
    why: "Logistic regression is the simplest model that outputs a probability. It is fast, explainable (each weight says which way a feature pushes) and a strong second baseline before anything complex.",
    deep: "The maths, in three lines: (1) z = w · x + b = b + w₁x₁ + w₂x₂ + … (a dot product, Module 2). (2) p = σ(z) = 1 / (1 + e^−z), the sigmoid, which maps any number to (0, 1). (3) Training chooses w and b to minimise log loss, L = −(1/n) Σ [yᵢ log pᵢ + (1 − yᵢ) log(1 − pᵢ)], by gradient descent: repeatedly step w against the gradient ∂L/∂w = (1/n) Σ (pᵢ − yᵢ) xᵢ (Module 3). Features are standardised first ((x − mean) ÷ std) so weights are comparable and gradient descent converges. Worked example for subscriber S-1048832 (scaled features): z = −3.4 + 0.55 × 2.4 (days since) − 0.45 × (−1.1) (watch hours) − 0.40 × (−1.4) (tenure) + 0.35 × 2.3 (payment failures) = −0.22, so p = 1 / (1 + e^0.22) ≈ 0.45.",
    say: "Logistic regression computes a weighted sum, passes it through a sigmoid to get a probability, and learns the weights by minimising log loss with gradient descent; here it reaches 38% precision at the top 2.5%.",
    tip: "Weighted sum → sigmoid → probability.",
    decode: {
      parts: [{ name: "Model", share: 35, fields: [
        f("Score", "z = w · x + b", "A weighted sum of the scaled features."),
        f("Probability", "p = 1 / (1 + e^−z)", "The sigmoid squeezes z into 0 to 1."),
        f("Loss", "log loss", "Punishes confident wrong answers heavily.")
      ] }, { name: "One subscriber", share: 40, fields: [
        f("z", "−3.4 + 1.32 + 0.50 + 0.56 + 0.81 = −0.22", "Each term is weight × scaled feature.", true),
        f("p", "σ(−0.22) ≈ 0.45", "45% chance of cancelling in 30 days.", true),
        f("Loss if y = 1", "−ln 0.45 ≈ 0.80", "Had p been 0.05, the loss would be 3.0.", true)
      ] }, { name: "Result", share: 25, fields: [
        f("Valid AUC", "0.78", "Ranking quality across all cut-offs.", true),
        f("Valid P@2.5%", "38%", "Up from 20% for the rule.", true)
      ] }],
      raw: "from sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\n\nlr = make_pipeline(prep_scaled_onehot, LogisticRegression(max_iter=1000))\nlr.fit(train[FEATURES], train.churn_30d)          # ≈ 40 s on 5 M rows (E.G.)\n\n# learned weights (scaled features, E.G.)\nintercept -3.40 · days_since +0.55 · watch_h -0.45 · tenure -0.40 · pay_fail +0.35"
    }
  });
})();
