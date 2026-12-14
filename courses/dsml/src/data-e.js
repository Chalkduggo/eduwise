/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1, D = 86400000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  M.failures = [
    { id: "none", label: "Healthy (time split, P@2.5%, holdout)", note: "" },
    { id: "leak", label: "Leaked feature (computed as of today)", killNodes: [],
      note: "Rewind. To save time, the extract computes days_since_last_watch from today's viewing table instead of as of each snapshot. For people who cancelled, 'today' is weeks after they stopped watching, so the feature quietly contains the answer.",
      fix: "Fix: compute every feature with event_time < snapshot_date, and build the training rows with the same code that production will run. Treat any score that looks too good (AUC above about 0.95 on churn) as a bug until proven otherwise, and check which feature drives it. Lab 1 Part B reproduces this: AUC 0.999 offline, 0.533 in production.",
      patch: {
        2: { type: "fail", info: "SQL computes days_since_last_watch = today − last watch, for every snapshot", 
             caption: "The extract skips the as-of filter for one feature. For a subscriber who cancelled in March, 'days since last watch' is measured to today, so it is huge. For someone still subscribed it is small.",
             why: "The feature now encodes whether the person left: information that did not exist on the snapshot date.", tip: "One missing date filter leaks the label.",
             decode: { parts: [{ name: "The leak", share: 100, fields: [
               f("Correct", "snapshot_date − MAX(event_time) where event_time < snapshot_date", "What you would have known on the 1st."),
               f("Leaky", "CURRENT_DATE − MAX(event_time)", "Measured today: churners have stopped watching, so the value jumps by 20 to 40 days.", true)
             ] }], raw: "-- leaky\nDATE_DIFF('day', MAX(v.event_time), CURRENT_DATE) AS days_since_last_watch\n-- correct\nDATE_DIFF('day', MAX(v.event_time), s.snapshot_date) AS days_since_last_watch\n  ... AND v.event_time < s.snapshot_date" } },
        4: { type: "hit", info: "EDA: days_since_last_watch alone separates churners almost perfectly · nobody asks why",
             caption: "Exploration shows one feature with an almost perfect split. The team is delighted instead of suspicious.",
             why: "A single feature that nearly predicts the label on a hard problem like churn is the classic fingerprint of leakage." },
        6: null, 7: null,
        8: { type: "hit", info: "Boosted trees: valid AUC 0.99 · P@2.5% 97%",
             caption: "The model reaches AUC 0.99 and 97% precision on validation. The time split cannot catch this, because the leak is in every month.",
             why: "Splits protect you from mixing time periods, not from a leak built into the features themselves." },
        9: null,
        10: { type: "hit", info: "Test once: AUC 0.99 · P@2.5% 97% · 'lift 19×'",
              caption: "The test month confirms the miracle, because it was built with the same leaky query.", why: "Leaks pass every offline check that uses the same data pipeline." },
        11: { type: "resp", info: "Readout promises ≈ 58,000 cancellers in the list of 60,000",
              caption: "The readout promises that almost everyone on the list would cancel. The retention lead plans the budget around it.", why: "An inflated promise does more damage than a modest honest one." },
        12: { type: "fail", info: "Production: scoring on the 1st, the leaked gap does not exist yet · AUC 0.53",
              caption: "In production the feature is computed on the snapshot date, as it must be. The gap the model relied on is not there, and its scores are close to random.",
              why: "The model learned a pattern that only exists after the fact." },
        13: null,
        14: { type: "fail", info: "Holdout churn 19%, not 97% · ≈ 600 kept · trust in the team falls",
              caption: "A month later only 19% of the holdout cancelled, so the list was barely better than the old rule, and the offers kept about 600 people. The holdout is what exposed the leak.",
              why: "Without the holdout, nobody would have known. With it, the cost is one month and some credibility." }
      } },
    { id: "accuracy", label: "Judged by accuracy at threshold 0.5", killNodes: [],
      note: "Same data and model, but the team reports accuracy and uses the default rule 'offer if p ≥ 0.5', as a tutorial showed.",
      fix: "Fix: with a fixed budget, rank by score and take the top k; report precision and recall at k (or the precision–recall curve), never accuracy on a 5% event. If you need a threshold instead of a budget, pick it from costs: offer when p × value kept > cost of the offer (Module 8).",
      patch: {
        6: null,
        7: { type: "write", info: "Logistic regression: accuracy 95.1% · 'beats the rule'",
             caption: "Logistic regression scores 95.1% accuracy. It sounds excellent, but it is barely above the 95% you get by predicting nobody leaves.",
             why: "On rare events accuracy is dominated by the majority class." },
        8: { type: "write", info: "Boosted trees: accuracy 95.3% · chosen for +0.2 points",
             caption: "Boosted trees score 95.3% and are chosen for a 0.2-point gain that means nothing.", why: "Accuracy hides the only thing the business cares about: who is at the top of the list." },
        9: null,
        10: { type: "fail", info: "Threshold 0.5 flags only ≈ 16,700 of 2.4 M · 43,300 offers unused",
              caption: "Very few subscribers ever reach a 50% churn probability, so the 0.5 rule flags only about 16,700 people. Most of the 60,000-offer budget goes unused.",
              why: "0.5 is a default, not a business decision. With a 5% base rate, most real churners sit well below 0.5.", tip: "0.5 is not a law." },
        11: { type: "fail", info: "Readout: '95.3% accurate' · retention lead cannot connect it to the budget",
              caption: "The readout leads with accuracy. Nobody can say how many cancellers the offers will reach.", why: "Metrics must speak the language of the decision." },
        13: { type: "req", info: "16,700 offers sent · random 10% holdout", caption: "Only 16,700 offers go out.", why: "Budget wasted, not by the model, but by the threshold." },
        14: { type: "fail", info: "≈ 900 kept instead of ≈ 2,700",
              caption: "Fewer people offered means fewer kept: about 900 instead of 2,700 a month, from the same model.",
              why: "Same model, wrong metric and cut-off: two-thirds of the value lost." }
      } },
    { id: "noholdout", label: "No holdout group", killNodes: [],
      note: "Everything up to deployment is healthy, but Marketing does not want to 'waste' 6,000 people, so all 60,000 get the offer.",
      fix: "Fix: always keep a random holdout (5 to 10%, sized for the effect you expect), or run a randomised test on a smaller list first. Compare offered with holdout, never with the general base or with the model's prediction alone (Module 5).",
      patch: {
        13: { type: "req", info: "All 60,000 get the offer · no holdout",
              caption: "Every subscriber on the list receives the offer. There is no group to compare against.", why: "Without a control group, any change has many possible explanations." },
        14: { type: "fail", info: "38% of the offered cancel · vs base rate 5%: 'the offer made churn worse'? · impact unknown",
              caption: "38% of the offered group cancel. One manager compares that with the 5% company churn and says the offer made things worse; another compares with the model's 43% and claims 3,000 saves. Neither comparison is valid.",
              why: "The offered group was chosen for high risk, so it cannot be compared with the average, and the model's prediction is not a measurement.",
              decode: { parts: [{ name: "Two wrong readings", share: 100, fields: [
                f("vs company churn 5%", "'7.6× worse!'", "The list was picked because these people are high risk. Selection, not the offer.", true),
                f("vs predicted 43%", "'5 points saved'", "Uses the model's estimate as if it were a measured control group. It might be right, or the model might be off.", true),
                f("What was needed", "a random holdout", "Same risk mix, no offer: the only fair baseline.")
              ] }], raw: "arm       n        cancelled   rate\noffer     60,000   22,800      38.0%\nholdout   —        —           —        <- nothing to compare against\n\n'saves' = unknown" } }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "A bank has 1,000,000 card holders and 0.2% default each year. (a) What accuracy does 'nobody defaults' get? (b) A list of the top 10,000 riskiest holds 600 defaulters: give its precision, recall and lift. (c) Which number would you put on the first slide for a team with a budget of 10,000 reviews?",
      hint1: "Base rate = defaulters ÷ everyone. Precision divides by the list size, recall by all defaulters.",
      hint2: "Total defaulters = 0.2% × 1,000,000 = 2,000. Lift = precision ÷ base rate.",
      solution: "(a) 99.8%. (b) Precision = 600 ÷ 10,000 = 6%; recall = 600 ÷ 2,000 = 30%; lift = 6% ÷ 0.2% = 30×. (c) Precision (and the count, 600 of 10,000 reviews hit a defaulter) because the budget fixes the list size; recall second: '30% of all defaulters caught'.",
      why: "These four numbers, and the habit of computing them from counts, come up in every classification project and interview." },
    { level: "Easy", task: "Frame these as ML problems (label, snapshot, horizon, decision, metric), or say why ML is not needed: (a) 'Which dashboard users will stop logging in next month?' (b) 'How many orders will we get next week?' (c) 'Show me revenue by region.'",
      hint1: "Is there a future, observable outcome to predict, and a decision that uses it?",
      hint2: "(b) predicts a number, not a yes/no. (c) is a query, not a prediction.",
      solution: "(a) Classification: label = no login in the 30 days after the snapshot; features from before; decision = who gets onboarding help; metric = precision/recall at the help team's capacity. (b) Regression / forecasting: label = order count next week; snapshot = Sunday night; metric = MAE or MAPE against a seasonal-naive baseline (Module 7). (c) Not ML: a SQL group-by and a dashboard.",
      why: "Knowing when not to use ML is as valuable as building a model, and it is asked in interviews." },
    { level: "Maths", task: "A logistic regression has b = −2, w_days = 0.1 (days since last watch, unscaled) and w_hours = −0.05 (watch hours in 14 days). Compute the churn probability for (a) 30 days, 0 hours; (b) 2 days, 20 hours. Then (c) say what happens to z when days since last watch rises by 10.",
      hint1: "z = b + w_days × days + w_hours × hours, then p = 1 / (1 + e^−z).",
      hint2: "e^−1 ≈ 0.37, e^2.8 ≈ 16.4.",
      solution: "(a) z = −2 + 3 − 0 = 1, p = 1 / (1 + e^−1) = 1 / 1.37 ≈ 0.73. (b) z = −2 + 0.2 − 1 = −2.8, p = 1 / (1 + e^2.8) ≈ 1 / 17.4 ≈ 0.06. (c) z rises by 10 × 0.1 = 1, which multiplies the odds p/(1 − p) by e¹ ≈ 2.7. That is how logistic regression weights are read: each one is a change in log-odds.",
      why: "Computing a prediction by hand is what makes the model stop being a black box, and it previews Modules 2 (dot product), 3 (gradients) and 8 (log-odds)." },
    { level: "Medium", task: "Your manager wants to split the churn data randomly 80/20 because 'it is standard'. Write the three-sentence reply, with one number from this module, and name what you would do instead.",
      hint1: "What does production always do that a random split does not?",
      hint2: "Same subscriber in both sets; later months teaching earlier months; drift.",
      solution: "'In production the model always scores a month it has never seen, so I split by time: train on ten months, choose on the next, test once on the last. A random split mixes months and puts the same subscribers in both sets, which here inflated AUC from 0.79 to about 0.82, a promise we would not keep. If we want more stable estimates, I can do rolling time-based validation over several months instead.'",
      why: "Defending the split is a frequent interview follow-up and a common real disagreement." },
    { level: "Interview", task: "Interviewer: 'Your churn model has AUC 0.97 on the test set. What do you do?'",
      hint1: "Is 0.97 plausible for predicting human behaviour 30 days ahead?",
      hint2: "Look for the feature doing the work and when its data was recorded.",
      solution: "'I would treat it as a likely leak before celebrating. Churn models usually land between 0.70 and 0.85. I would check feature importance or SHAP for one dominant feature, then check when that feature's data is recorded relative to the snapshot: anything computed from current tables, cancellation workflows, account status or support tickets about cancelling. I would rebuild the feature as of the snapshot and re-score; if AUC falls to around 0.8, that was the leak. Finally I would add a check to the pipeline that every feature join has an event-time filter.'",
      why: "This exact question separates people who have shipped models from people who have only trained them." },
    { level: "Debug", task: "This notebook reports test P@2.5% of 52%, but production precision is 41%. Find the two problems.\n\nX = df[FEATURES]; y = df.churn_30d\nX = StandardScaler().fit_transform(X)            # on all rows\nXtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2)\nbest = None\nfor depth in [3, 5, 7, 9, 11]:\n    m = GBT(max_depth=depth).fit(Xtr, ytr)\n    if best is None or p_at(yte, m) > p_at(yte, best): best = m\nprint(p_at(yte, best))",
      hint1: "Which data did the scaler see, and how was the split made?",
      hint2: "Which set chose the depth, and which set reported the score?",
      solution: "1 Random split (and the scaler fitted on all rows): months and subscribers mix, and test statistics leak into training. Fix: split by time first, fit any preprocessing on train only (put it in a pipeline). 2 The depth was chosen on the test set, then the score was reported on the same set, so it is optimistic. Fix: choose on a validation month, open test once. Each problem alone inflates the score a little; together they explain most of the 11-point gap.",
      why: "Leaky preprocessing and tuning on test are the two most common reasons offline scores do not hold up in production." },
    { level: "Mini-project", task: "Mini-project 1 · Frame an ML problem from your own BI work. Pick one repeated decision you or your stakeholders make (who to call, which account to review, which dashboard alert matters). Acceptance criteria: (1) a one-page spec like step 1: decision, unit, label, snapshot, horizon, features (5 ideas, each with when it is recorded), metric tied to the decision, baseline rule; (2) the base rate, estimated or real; (3) the leakage risk you think is most likely; (4) how you would measure impact (holdout or A/B); (5) one reason ML might not be worth it here.",
      hint1: "Good candidates have a yes/no outcome you can observe later and a capacity limit (calls, reviews, budget).",
      hint2: "For each feature, ask: on the snapshot date, would this value already be in the warehouse?",
      solution: "A strong answer: 'Decision: which 200 of 8,000 B2B accounts the success team calls each month. Label: account downgrades or cancels within 60 days of the 1st. Features: dashboard logins in last 30 days, seats used ÷ seats paid, open tickets, invoice overdue days, admin changed in last 90 days (all event-timed). Base rate ≈ 3%, so 240 a month. Metric: precision and recall in the top 200. Baseline: rank by fall in logins. Leak risk: the 'renewal stage' CRM field is updated by sales after a cancellation call. Impact: a random 20% of the top 200 are not called. Why ML might not pay: with only about 240 positives a month, a rule may do as well; I would compare after 6 months of labels.'",
      why: "Framing is the most transferable skill in data science, and this one-pager is a ready story for interviews." }
  ];

  M.mistakes = [
    { m: "Starting with the algorithm ('let's try XGBoost') before the decision, label and metric are written down.", fix: "Write the one-page spec first. The model choice is the least important decision in step 1." },
    { m: "Computing features from today's tables, or from fields updated after the event.", fix: "Every feature gets an event-time filter before the snapshot. Treat a too-good score as a leak until proven otherwise." },
    { m: "Splitting randomly when time matters, or putting the same entity in train and test.", fix: "Split by time (and by entity where needed). Validate the way production predicts." },
    { m: "Tuning on the test set, or looking at it repeatedly.", fix: "Choose on validation, report on test once. If you must look again, the test has become validation; get a fresh month." },
    { m: "Reporting accuracy on a rare outcome, or using the default 0.5 threshold.", fix: "Use precision and recall at the budget, PR-AUC, or a cost-based threshold. Always show the base rate next to the result." },
    { m: "Skipping the baseline.", fix: "A one-line rule and a logistic regression come first. They set the bar and often win on cost and explainability." },
    { m: "Fitting scalers or encoders on all rows before splitting.", fix: "Put preprocessing in a pipeline fitted on train only." },
    { m: "Claiming impact from the model's predictions, or comparing the targeted group with the average customer.", fix: "Measure with a random holdout: offered versus not offered, same selection, with a confidence interval." }
  ];

  M.daily = [
    { p: "A stakeholder asks 'can ML predict X?' in a meeting.", fix: "Ask four questions back: what decision would you make with it, what exactly counts as X and when do we know, how many cases a month, and what do you do today. Half the time a rule or a report is the answer." },
    { p: "A dashboard KPI 'model accuracy 96%' is shown to leadership.", fix: "Add the base rate next to it and replace it with precision and recall at the action threshold, in counts of people." },
    { p: "A campaign team says the churn model 'saved 3,000 customers' with no control group.", fix: "Ask how the number was measured. Propose a random holdout for the next run, sized to detect the effect they expect." }
  ];

  M.spoken60 = "When I build a model like churn prediction, I start with the decision: here, which 60,000 of 2.4 million subscribers get an offer. That fixes the label, cancels within 30 days of a monthly snapshot, and the metric, precision in the top 2.5 percent, because accuracy is meaningless at a 5 percent base rate. I build features strictly as of each snapshot to avoid leakage, split by time so I train on the past and test on a month the model has never seen, and I beat a simple rule first. A rule gets 20 percent precision, logistic regression 38, and gradient-boosted trees 44 on validation and 43 on the untouched test month, about 8.6 times random. Then I ship it as a nightly batch job with the same feature code, monitor drift, and keep a random 10 percent holdout. The holdout showed churn 5 points lower for people who got the offer, plus or minus 1.3, about 2,700 subscribers kept a month. That number, not the AUC, is what the business funds.";

  M.interview = [
    { q: "Walk me through how you would build a churn model end to end.",
      a: "I would start by framing: the decision it drives, who gets a retention offer under a fixed budget, the label, cancels within 30 days of a snapshot, and the metric that matches the budget, precision and recall at the top k. Then a point-in-time feature extract so nothing after the snapshot leaks in, exploration to check the base rate, nulls and suspicious features, and a time-based split: train on older months, validate on the next, test once on the latest. I would beat a simple rule, then try logistic regression and gradient-boosted trees, choose on validation, check the train-validation gap for overfitting, and report the test number. Deployment is a batch job with the same feature code and monitoring for drift, and impact is measured with a random holdout.",
      followUp: "How would you choose the size of the list if there were no fixed budget? (Expected value: offer when p × value kept per save × probability the offer works > cost of the offer; or pick the point on the precision-recall curve that maximises net value.)",
      trap: "Trap: jumping to model names and hyperparameters. The framing, the split and the metric are what is being scored." },
    { q: "Why is accuracy a bad metric for churn, and what do you use instead?",
      a: "With 5 percent churn, predicting that nobody leaves is 95 percent accurate and catches no one, so accuracy mostly measures the majority class. I use metrics about the positive class at the operating point: precision, the share of the list who would churn, and recall, the share of churners on the list, at the budget cut. For overall ranking quality I look at PR-AUC, which is more sensitive than ROC-AUC on imbalanced data, and I always show the base rate next to the result so lift is clear.",
      followUp: "When is ROC-AUC still useful? (Comparing models' ranking quality independent of a threshold, and when classes are not extremely imbalanced. It is the probability a random positive outranks a random negative.)" },
    { q: "What is data leakage? Give two examples.",
      a: "Leakage is when training data contains information that would not be available at prediction time, so the offline score is better than reality. Two examples: a feature computed from current tables instead of as of the snapshot, like days since last watch measured today, which is huge for people who already cancelled; and preprocessing fitted on all data before splitting, such as a scaler or target encoding that has seen the test rows. Other common ones are a status field updated by the cancellation process, and random splits on time-ordered data. The symptom is a score that is too good, and a big drop in production.",
      followUp: "How do you prevent it systematically? (Event-time filters on every feature join, one feature code path for training and serving, pipelines fitted on train only, time-based splits, and an alarm on suspiciously high scores or single dominant features.)",
      trap: "Trap: only naming the train-test overlap kind. Interviewers want the point-in-time feature kind, which is the one that hurts in industry." },
    { q: "What are the train, validation and test sets for, and why split by time here?",
      a: "Train is for fitting the weights, validation for choosing models and hyperparameters, and test for a single honest estimate at the end. Because I make decisions on validation, it becomes slightly optimistic, which is why the test stays untouched. For churn I split by time because production always predicts a future month: a random split lets the model learn from later months and puts the same subscribers on both sides, and it hides drift such as a price rise. If one validation month is noisy, I use rolling or expanding time windows.",
      followUp: "What does a big gap between training and validation scores tell you? (Overfitting, high variance. Regularise, simplify, add data, or stop earlier. A low score on both means underfitting, high bias.)" },
    { q: "How would you prove the churn model created business value?",
      a: "The model predicts who will leave, not who the offer saves, so I need an experiment. I would hold out a random share of the targeted list, say 10 percent, give them no offer, and after the horizon compare churn rates between offered and holdout. The difference, with a confidence interval from the standard error of two proportions, is the causal effect. Here it was 43 versus 38 percent, 5 points plus or minus 1.3, about 2,700 subscribers a month, which I would convert to net revenue after the cost of the discounts.",
      followUp: "Most of the offered group still left. How could you do better? (Uplift modelling: predict the change in churn caused by the offer, and target people who are persuadable rather than those who leave regardless.)",
      trap: "Trap: comparing the offered group with the overall churn rate or with the model's prediction. Both confuse selection with effect." }
  ];
})();
