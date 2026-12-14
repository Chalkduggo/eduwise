/* ===== Module 1 steps 8-14 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps, H = 3600000, D = 24 * H, MIN = 60000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 8, from: "split", to: "model", type: "write", ms: 25 * MIN, info: "Gradient-boosted trees: 400 small trees, early stopping on validation · valid AUC 0.79 · P@2.5% 44%",
    caption: "The second model is gradient-boosted trees: hundreds of small decision trees, each one correcting the mistakes of the ones before. It finds patterns a weighted sum cannot, such as 'new subscriber AND stopped watching'.",
    why: "Real behaviour has interactions and thresholds. Trees split on them directly, which is why boosted trees win on most table-shaped business data.",
    deep: "A decision tree asks yes/no questions (days_since > 14? tenure < 12?) and ends in a leaf with a churn rate. Boosting builds trees one after another: each new tree is fitted to the gradient of the loss, which for log loss is simply (yᵢ − pᵢ), the residual errors so far, and its output is added with a small learning rate (0.05). So boosting is gradient descent in the space of functions, the same idea as step 7 (Module 3, then Module 9). Early stopping watches validation log loss and stops adding trees when it stops improving (here at about 400), which controls overfitting. No scaling needed: trees only compare values with thresholds. Libraries: LightGBM, XGBoost, scikit-learn's HistGradientBoostingClassifier (used in the lab).",
    say: "Gradient boosting adds small trees that each fit the current residuals, which captures interactions like 'new and not watching'; with early stopping on validation it reaches 44% precision at the top 2.5%.",
    tip: "Many small trees, each fixing the last one's errors.",
    decode: {
      parts: [{ name: "Model", share: 35, fields: [
        f("Type", "gradient-boosted trees", "An ensemble of small trees added in sequence."),
        f("Trees · depth", "400 · up to 6 levels", "Chosen by early stopping on validation.", true),
        f("Learning rate", "0.05", "How much each new tree is allowed to change the score.", true)
      ] }, { name: "Maths", share: 35, fields: [
        f("Each tree fits", "yᵢ − pᵢ", "The negative gradient of log loss: what is still wrong."),
        f("Score", "z = Σ (0.05 × treeₖ(x))", "Sum of all trees, then the sigmoid gives p.")
      ] }, { name: "Result", share: 30, fields: [
        f("Valid AUC", "0.79", "Slightly above logistic regression's 0.78.", true),
        f("Valid P@2.5%", "44%", "Where it matters, a clear gain: 38% → 44%.", true)
      ] }],
      raw: "import lightgbm as lgb                              # or sklearn HistGradientBoostingClassifier\ngbt = lgb.LGBMClassifier(n_estimators=2000, learning_rate=0.05, num_leaves=63)\ngbt.fit(Xtr, ytr, eval_set=[(Xva, yva)],\n        callbacks=[lgb.early_stopping(50)])\n# Early stopping, best iteration: [403]  valid binary_logloss: 0.171   (E.G.)"
    }
  });

  S.push({
    n: 9, from: "model", to: "eval", type: "req", ms: H, info: "Compare on validation: train AUC 0.81 vs valid 0.79 · small gap · choose boosted trees",
    caption: "You line up the three candidates on September only: rule 20%, logistic regression 38%, boosted trees 44% precision at the top 2.5%. You also compare each model's training score with its validation score.",
    why: "The gap between training and validation tells you whether a model memorised the past or learned something that carries forward. A large gap means overfitting.",
    deep: "Bias and variance in one picture: a model too simple to capture the pattern scores low on both train and validation (high bias, underfitting); a model that memorises noise scores high on train and lower on validation (high variance, overfitting). Here: logistic regression 0.79 train / 0.78 valid, boosted trees 0.81 / 0.79. Both gaps are small, so neither is badly overfitted, and the trees' extra precision is worth it. A tree model with no depth limit would score 0.99 on train and maybe 0.70 on validation: memorised. Choosing by the business metric (P@2.5%) rather than AUC is deliberate: the budget only cares about the top of the ranking (Module 10 covers cross-validation and tuning).",
    say: "I chose boosted trees on validation precision at the top 2.5%, and checked that its train–validation gap is small, so it is not overfitting.",
    tip: "Small train–valid gap = learned, not memorised.",
    decode: {
      parts: [{ name: "Candidates", share: 55, fields: [
        f("Rule", "P@2.5% 20% · AUC 0.61", "The bar to beat.", true),
        f("Logistic regression", "P@2.5% 38% · AUC train 0.79 / valid 0.78", "Simple, explainable, strong.", true),
        f("Boosted trees", "P@2.5% 44% · AUC train 0.81 / valid 0.79", "Chosen.", true)
      ] }, { name: "Overfitting check", share: 45, fields: [
        f("Gap", "≈ 0.02 AUC", "Small: the model generalises to a new month.", true),
        f("Unlimited-depth tree", "train 0.99 / valid 0.70", "What memorising looks like.", true)
      ] }],
      raw: "model              AUC train  AUC valid  P@2.5% valid   (E.G.)\nrule               -          0.61       20%\nlogistic regr.     0.79       0.78       38%\nboosted trees      0.81       0.79       44%   <- choose\ndeep single tree   0.99       0.70       27%   (overfit)"
    }
  });

  S.push({
    n: 10, from: "split", to: "eval", type: "hit", ms: MIN, info: "Open the test month once: AUC 0.79 · P@2.5% 43% · lift 8.6× · within 1 point of validation",
    caption: "Only now do you score October, the month you locked away. The boosted trees reach 43% precision in the top 2.5%, about 8.6 times random, close to the validation score.",
    why: "A test score close to validation means your choices did not overfit the validation month. This is the number you can promise the business.",
    deep: "AUC in plain probability: pick one random churner and one random stayer; AUC 0.79 means the model gives the churner the higher score 79% of the time (0.5 = coin flip, 1.0 = perfect). It summarises ranking quality over every possible cut-off, while P@2.5% looks only at the cut you will use. Lift = 43% ÷ 5% = 8.6×. If the test had come in at 30%, you would not retune on it; you would investigate why October differs (drift, a data change) and report the honest number.",
    say: "On the untouched test month the model gets 43% precision at the top 2.5%, lift 8.6, AUC 0.79, within a point of validation, so the estimate is trustworthy.",
    tip: "Test once. Report it, do not tune on it.",
    decode: {
      parts: [{ name: "Test month", share: 30, fields: [
        f("Rows · churners", "500,000 · 25,000", "October 2026, never used before.", true)
      ] }, { name: "Metrics", share: 45, fields: [
        f("AUC", "0.79", "P(score of a random churner > score of a random stayer).", true),
        f("P@2.5%", "43%", "5,375 of the top 12,500 churn.", true),
        f("Lift", "8.6×", "43% ÷ 5% base rate.", true)
      ] }, { name: "Honesty", share: 25, fields: [
        f("Valid vs test", "44% vs 43%", "Close: your choices generalised.", true),
        f("Rule", "test is read-only", "Changing the model now would turn test into validation.")
      ] }],
      raw: ">>> s = gbt.predict_proba(test[FEATURES])[:, 1]\n>>> roc_auc_score(test.churn_30d, s)\n0.789\n>>> precision_at(test.churn_30d, s)\n0.43\n>>> 0.43 / test.churn_30d.mean()\n8.6                                   (E.G.; Lab 1: 47.0%, AUC 0.789, lift 8.3×)"
    }
  });

  S.push({
    n: 11, from: "eval", to: "pm", type: "resp", ms: D, info: "Readout: the top 60,000 hold ≈ 25,800 future cancellers (random ≈ 3,000) · recall 21.5%",
    caption: "You present the result in the retention lead's terms: if we send offers to the model's top 60,000, about 25,800 of them would otherwise cancel. A random list would reach about 3,000, and the old rule about 12,000.",
    why: "A model is only adopted if the business sees the trade-off in its own units: people reached, money, and what changes if the budget changes.",
    deep: "Confusion matrix at the cut (scaled to 2.4 M, E.G.): true positives 25,800 (on the list, would cancel), false positives 34,200 (on the list, would stay), false negatives 94,200 (cancel, not on the list), true negatives 2,245,800. Precision = 25,800 ÷ 60,000 = 43%. Recall = 25,800 ÷ 120,000 = 21.5%. Accuracy = (25,800 + 2,245,800) ÷ 2,400,000 = 94.7%, lower than the useless 'nobody leaves' model's 95%, which shows why accuracy is the wrong yardstick here. Changing the budget moves along the precision–recall trade-off: 120,000 offers would catch more churners (recall about 34%) but each offer is less likely to reach one (precision about 34%).",
    say: "At the 60,000 budget the list holds about 25,800 would-be cancellers, 43% precision and 21.5% recall; doubling the budget raises recall but lowers precision.",
    tip: "Speak in people and money, not AUC.",
    predict: { question: "The lead asks: 'What if we double the budget to 120,000 offers?' What happens to precision and recall?",
      options: ["Both go up", "Recall goes up, precision goes down", "Nothing changes; the model is the same"], answer: 1,
      explain: "The extra 60,000 people come from lower down the ranking, where fewer would cancel. So more churners are caught in total (recall up), but a smaller share of the list are churners (precision down). Choosing the cut is a business decision about cost per offer." },
    decode: {
      parts: [{ name: "Confusion matrix", share: 50, fields: [
        f("True positives", "25,800", "On the list and would cancel: the offer can help.", true),
        f("False positives", "34,200", "On the list but would stay: the discount is wasted.", true),
        f("False negatives", "94,200", "Cancel but not on the list: missed.", true),
        f("True negatives", "2,245,800", "Not on the list, stay.", true)
      ] }, { name: "Rates", share: 50, fields: [
        f("Precision", "43% = TP ÷ (TP + FP)", "P(cancels | on the list)."),
        f("Recall", "21.5% = TP ÷ (TP + FN)", "P(on the list | cancels)."),
        f("Accuracy", "94.7%", "Below the do-nothing 95%. Ignore it here.", true)
      ] }],
      raw: "READOUT · churn-offers v1 · for the retention lead        (E.G.)\nList size                    60,000 (top 2.5% by score)\nWould cancel without offer   ≈ 25,800   (random list ≈ 3,000 · old rule ≈ 12,000)\nShare of all cancellers      21.5% of 120,000\nIf budget = 120,000          ≈ 40,800 reached, precision ≈ 34%\nNext                         ship nightly; 10% random holdout to measure saves"
    }
  });

  S.push({
    n: 12, from: "model", to: "score", type: "write", ms: 3 * D, info: "Deploy: nightly job at 02:00 scores 2.4 M subscribers in ≈ 6 min with the same feature code",
    caption: "The model is saved with its exact feature code and version, and a scheduled job scores every subscriber each night. Training happened once; scoring happens every day.",
    why: "If production computes features differently from training (training–serving skew), the model receives numbers it never learned from and its predictions quietly degrade.",
    deep: "What gets deployed: the fitted pipeline (encoders + model) as one artifact, the feature SQL as versioned code, and a model card (data window, metrics, owner, intended use). The nightly job runs the same feature query with snapshot_date = today, scores all 2.4 M rows (about 150 µs each, E.G.), and writes (sub_id, score, model_version, scored_at) to a table. Batch is enough because the offer is sent once a month; a failed-payment trigger would justify real-time scoring later. Monitoring from day one: row counts, null rates and feature distributions versus training (drift), and the score distribution. Retrain on a schedule (monthly) or when drift appears (Module 12).",
    say: "I deploy the whole pipeline with versioned feature code, score nightly in batch, and monitor input drift and the score distribution from day one.",
    tip: "Same feature code in training and production.",
    decode: {
      parts: [{ name: "Artifact", share: 40, fields: [
        f("Model", "churn_gbt v1.0 (pipeline + trees)", "Encoders and model saved together.", true),
        f("Feature code", "features.sql @ git a41c9e2", "The same query as training, with today's date.", true)
      ] }, { name: "Job", share: 35, fields: [
        f("Schedule", "02:00 daily", "Fits in a 1-hour window. Slide Load to break it.", true),
        f("Runtime", "≈ 6 min for 2.4 M rows", "≈ 150 µs per subscriber.", true)
      ] }, { name: "Watch", share: 25, fields: [
        f("Drift", "feature distributions vs training", "Behaviour changes; the model does not, until retrained."),
        f("Skew", "same code path", "The commonest silent production bug.")
      ] }],
      raw: "# score_nightly.py   (E.G.)\nmodel = joblib.load('churn_gbt_v1.0.joblib')\nX = run_sql('features.sql', snapshot_date=today)        # 2,400,000 rows\nscores = model.predict_proba(X[FEATURES])[:, 1]\nwrite_table('churn_scores', sub_id=X.sub_id, score=scores,\n            model_version='1.0', scored_at=now())\n# 02:00:04 start · 02:06:11 done · 2,400,000 rows"
    }
  });

  S.push({
    n: 13, from: "score", to: "crm", type: "req", ms: 15 * MIN, info: "Top 60,000 by score → CRM · random 10% (6,000) held out, no offer · 54,000 offers sent",
    caption: "On the 1st, the top 60,000 scores go to the CRM. A random 10% of that list is held back and gets no offer, so there is a fair comparison group. 54,000 people get the half-price month.",
    why: "Predicting who will leave is not the same as knowing the offer keeps them. Only a random holdout, identical on average to the offered group, shows what the offer itself changed.",
    deep: "Randomisation is the key word: because a coin decides who is held out, the holdout and offered groups have the same mix of scores, tenure and plans on average, so any later difference in churn is caused by the offer (Module 5, A/B testing). Why not compare with everyone else? People not on the list are much less likely to cancel anyway, so the comparison would mix the offer's effect with the model's selection. Size: 6,000 in the holdout lets you measure a difference of about 5 points with a margin of error near ±1.3 points. Some teams later move to uplift modelling: predicting who the offer will change, not just who is at risk.",
    say: "I hold out a random 10% of the top list from the offer, so the difference in churn between the two groups measures the offer's causal effect.",
    tip: "Random holdout = fair comparison.",
    decode: {
      parts: [{ name: "List", share: 40, fields: [
        f("Size", "60,000 top scores", "The budget.", true),
        f("Offered", "54,000", "Half-price month.", true),
        f("Holdout", "6,000, chosen at random", "Same kind of people, no offer.", true)
      ] }, { name: "Why random", share: 60, fields: [
        f("Balance", "same score mix in both groups", "So the groups differ only by the offer."),
        f("Wrong comparison", "offered vs everyone else", "Mixes the offer's effect with the model's selection."),
        f("Precision of the result", "≈ ±1.3 points (95%)", "From the standard error of a difference in proportions.", true)
      ] }],
      raw: "-- 2026-12-01 02:20  (E.G.)\nINSERT INTO crm.offer_queue (sub_id, campaign, arm)\nSELECT sub_id, 'churn-offer-dec',\n       CASE WHEN hash_mod(sub_id || 'dec26', 10) = 0 THEN 'holdout' ELSE 'offer' END\nFROM churn_scores\nWHERE scored_at::date = '2026-12-01'\nORDER BY score DESC LIMIT 60000;\n-- offer 54,012 · holdout 5,988"
    }
  });

  S.push({
    n: 14, from: "crm", to: "mon", type: "resp", ms: 30 * D, info: "30 days later: holdout churn 43% vs offered 38% · ≈ 2,700 kept · 95% CI 2,000–3,400",
    caption: "A month later you compare the two groups. 43% of the holdout cancelled, against 38% of those who got the offer. The offer kept about 5 in every 100 people on the list: roughly 2,700 subscribers a month.",
    why: "This is the number the business funds. It also checks the model: the holdout's 43% churn matches the predicted 43% precision, so the model's ranking held up in real life.",
    deep: "Maths: difference in proportions = 0.43 − 0.38 = 0.05. Standard error = √(0.43 × 0.57 ÷ 6,000 + 0.38 × 0.62 ÷ 54,000) ≈ 0.0067, so the 95% interval is 5 ± 1.3 points (1.96 × SE): the effect is real, not noise (Module 5). Saves ≈ 0.05 × 54,000 = 2,700 a month (2,000 to 3,400). Money (E.G.): value ≈ 2,700 × ₹499 × 6 extra months ≈ ₹81 lakh; cost ≈ 40% of 54,000 redeem a ₹250 discount ≈ ₹54 lakh; net ≈ ₹27 lakh a month. Note that most of the 38% still left: the offer helps some people, and an uplift model could target them better. Keep monitoring precision, drift and the holdout every month.",
    say: "The randomised holdout shows a 5-point drop in churn, 95% interval plus or minus 1.3 points, about 2,700 subscribers kept a month, and the holdout's churn confirmed the model's predicted precision.",
    tip: "Impact = offered vs random holdout, with an interval.",
    decode: {
      parts: [{ name: "Outcome", share: 40, fields: [
        f("Holdout churn", "43% (2,580 of 6,000)", "What happens without the offer.", true),
        f("Offered churn", "38% (20,520 of 54,000)", "With the offer.", true),
        f("Effect", "−5 points", "Caused by the offer, thanks to randomisation.", true)
      ] }, { name: "Maths", share: 35, fields: [
        f("Standard error", "≈ 0.67 points", "√(p₁(1−p₁)/n₁ + p₂(1−p₂)/n₂)."),
        f("95% interval", "3.7 to 6.3 points", "5 ± 1.96 × 0.67.", true),
        f("Saves", "≈ 2,700 / month (2,000–3,400)", "Effect × people offered.", true)
      ] }, { name: "Money", share: 25, fields: [
        f("Net", "≈ ₹27 lakh / month", "₹81 lakh kept revenue − ₹54 lakh discounts.", true)
      ] }],
      raw: "CAMPAIGN RESULT · churn-offer-dec · read 2027-01-01      (E.G.)\narm       n        cancelled   rate\nholdout   6,000    2,580       43.0%\noffer     54,000   20,520      38.0%\ndiff      -5.0 pts   SE 0.67   95% CI [-6.3, -3.7]\nsaves     ≈ 2,700 (2,000 – 3,400)\nmodel     holdout churn 43% = predicted precision 43%  ✓\nnext      monthly drift report · retrain Jan · try uplift model"
    }
  });
})();
