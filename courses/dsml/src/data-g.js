/* ===== Module 1: compare tab, lab, quiz (part G). Lab section generated from lab1/*.py and a real run ===== */
(function () {
  var M = window.COURSE.modules.m1;
  var pct = { max: 100, ticks: ["0%", "25%", "50%", "75%", "100%"], fmt: function (v) { return v + "%"; } };
  var cnt = { max: 60000, ticks: ["0", "15k", "30k", "45k", "60k"], fmt: function (v) { return v.toLocaleString("en-IN"); } };

  M.compare = {
    bars: [
      { title: "Precision in the top 2.5% (who the 60,000 offers reach)",
        sub: "E.G. validation month in the scene; Lab 1 gets 5.5%, 21.5%, 39.7%, 45.4% on synthetic data. Linear scale.",
        linear: pct, series: [["Precision@2.5%", "var(--c-req)"]],
        groups: [
          { label: "Random list (= base rate)", values: [5] },
          { label: "Rule: days since last watch", values: [20], notes: ["4× random, no model at all"] },
          { label: "Logistic regression", values: [38] },
          { label: "Gradient-boosted trees", values: [44], notes: ["chosen · 43% on the untouched test month"] },
          { label: "Leaky model, offline", values: [97], notes: ["too good to be true"] },
          { label: "Leaky model, production", values: [19], notes: ["below the one-line rule"] }
        ],
        note: "The leaky model is the tallest bar offline and one of the shortest in production. A score that beats every sensible baseline by a mile is a reason to look for a leak, not to celebrate." },
      { title: "Future cancellers inside a list of 60,000",
        sub: "E.G. scaled to 2.4 M subscribers and 120,000 monthly cancellers.",
        linear: cnt, series: [["Cancellers reached", "var(--c-hit)"]],
        groups: [
          { label: "Random", values: [3000] },
          { label: "Rule", values: [12000] },
          { label: "Logistic regression", values: [22800] },
          { label: "Boosted trees (test)", values: [25800], notes: ["43% precision · 21.5% recall"] },
          { label: "Perfect model", values: [60000], notes: ["the most any list of 60,000 can hold"] }
        ],
        note: "Even a perfect model would only reach half of the 120,000 cancellers, because the budget is 60,000. Recall is capped by the budget, which is why precision is the headline metric here." }
    ],
    grid: {
      title: "The maths behind each workflow step",
      sub: "Core = you use it directly in this step · Some = good to know · Rare = only in special cases. The maths modules (2 to 5) each open one row.",
      lab: { Y: "Core", S: "Some", P: "Rare" },
      layers: ["Proportions and conditional probability (M4)", "Vectors, dot product, matrices (M2)", "Derivatives, gradients, gradient descent (M3)", "Distributions, mean, variance, skew (M4)", "Standard error, intervals, tests (M5)", "Log, exp and the sigmoid (M2, M3)"],
      cols: ["Frame + EDA", "Features", "Train", "Evaluate", "Measure impact"],
      cells: [
        ["Y", "S", "S", "Y", "Y"],
        ["P", "Y", "Y", "S", "P"],
        ["P", "P", "Y", "P", "P"],
        ["Y", "Y", "S", "S", "S"],
        ["S", "P", "P", "Y", "Y"],
        ["P", "S", "Y", "S", "P"]
      ],
      note: "You do not need all of university maths. For applied data science, the four blocks above cover most of what you will use and be asked: probability and statistics most of all, then linear algebra and calculus to understand how models learn."
    },
    tables: [
      { title: "Maths in this module, with the numbers",
        head: ["Idea", "Formula", "Here", "Opened fully in"],
        rows: [
          ["Proportion / base rate", "positives ÷ total", "120,000 ÷ 2,400,000 = 5%", "Module 4"],
          ["Conditional probability", "P(A | B) = P(A and B) ÷ P(B)", "P(churn | not watched 14 d) ≈ 19%", "Module 4"],
          ["Dot product", "w·x = Σ wⱼ xⱼ", "z = −3.4 + 1.32 + 0.50 + 0.56 + 0.81 = −0.22", "Module 2"],
          ["Sigmoid", "σ(z) = 1 / (1 + e^−z)", "σ(−0.22) ≈ 0.45", "Modules 3, 8"],
          ["Log loss", "−[y ln p + (1 − y) ln(1 − p)]", "y = 1, p = 0.45 → 0.80", "Modules 3, 8"],
          ["Gradient step", "w ← w − η ∇L", "∇L = mean of (p − y)·x", "Module 3"],
          ["Precision, recall", "TP ÷ (TP + FP), TP ÷ (TP + FN)", "43%, 21.5%", "Module 8"],
          ["AUC", "P(score₊ > score₋)", "0.79", "Module 8"],
          ["Standard error of a difference", "√(p₁q₁/n₁ + p₂q₂/n₂)", "0.67 points → 5 ± 1.3", "Module 5"]
        ] },
      { title: "Confusion matrix at the top 60,000 (E.G., 2.4 M subscribers)",
        head: ["", "Would cancel", "Would stay", "Total"],
        rows: [
          ["On the list (offer)", "25,800 TP", "34,200 FP", "60,000"],
          ["Not on the list", "94,200 FN", "2,245,800 TN", "2,340,000"],
          ["Total", "120,000", "2,280,000", "2,400,000"]
        ] },
      { title: "Which metric for which decision",
        head: ["Situation", "Use", "Why"],
        rows: [
          ["Fixed budget of k actions", "Precision and recall at k, lift", "The list size is set; only the top matters"],
          ["Cost per error known", "Expected-value threshold", "Act when p × gain > cost"],
          ["Comparing ranking quality", "ROC-AUC, PR-AUC", "Threshold-free; PR-AUC is stricter on rare events"],
          ["Probabilities feed a calculation", "Log loss, calibration plot", "A 0.3 must mean 30%"],
          ["Did the action work?", "Holdout difference ± 1.96 SE", "Only randomisation measures cause"],
          ["Balanced classes, equal costs", "Accuracy is acceptable", "Rare in business problems"]
        ] }
    ]
  };

  M.lab = {
 "title": "Lab 1 · Build, evaluate and break a churn model",
 "time": "about 30 minutes · free · Python 3.9+ with numpy, pandas, scikit-learn",
 "intro": "Part A runs the healthy workflow from the scene on 600,000 synthetic subscriber-months: time split, rule baseline, two models, choose on validation, test once. Part B reproduces two What-breaks replays: the accuracy trap and a leaked feature. The data is synthetic but built so the numbers land close to the scene's; the outputs below are a real run.",
 "steps": [
  {
   "t": "A1 · Make a folder and install three packages",
   "body": "Any Python 3.9 or newer works. The packages are free and install in about a minute.",
   "code": "mkdir dsml-lab\ncd dsml-lab\npython -m pip install numpy pandas scikit-learn      # Mac/Linux: python3 -m pip ...",
   "out": "Successfully installed numpy-2.x pandas-2.x scikit-learn-1.x   (versions will vary)",
   "fix": "'python' is not recognized or opens the Microsoft Store: use  py -m pip install ...  and run the scripts with  py .\n'externally-managed-environment' on Mac/Linux: first run  python3 -m venv .venv  then  source .venv/bin/activate , and install again."
  },
  {
   "t": "A2 · Save the data generator",
   "body": "Save as make_data.py. It creates 12 monthly snapshots of 50,000 synthetic StreamBox subscribers with a fixed seed, so you get the same numbers as me. Read the logit line: it is the hidden 'true' rule the models try to learn, including two interactions and a price rise from month 9.",
   "code": "\"\"\"Synthetic StreamBox subscribers: 12 monthly snapshots, one row per subscriber per month.\nFeatures are measured AS OF the snapshot date; the label is 'cancels in the next 30 days'.\"\"\"\nimport numpy as np\nimport pandas as pd\n\ndef make_data(n_per_month=50_000, months=12, seed=7):\n    rng = np.random.default_rng(seed)\n    frames = []\n    for m in range(1, months + 1):\n        n = n_per_month\n        tenure = rng.integers(1, 61, n)\n        watch = rng.gamma(2.0, 6.0, n)                       # hours watched in last 14 days\n        days_since = np.minimum(rng.exponential(5.0, n), 60).round()\n        plan = rng.choice([\"basic\", \"standard\", \"premium\"], n, p=[0.5, 0.35, 0.15])\n        pay_fail = rng.poisson(0.15, n)\n        tickets = rng.poisson(0.2, n)\n        devices = rng.integers(1, 5, n)\n        price_up = np.full(n, 1 if m >= 9 else 0)              # price rise from month 9\n        logit = (-2.6 + 0.07 * days_since - 0.06 * watch - 0.025 * tenure\n                 + 0.8 * pay_fail + 0.4 * tickets + 0.35 * price_up\n                 + np.where(plan == \"basic\", 0.3, 0) - np.where(plan == \"premium\", 0.3, 0)\n                 + 1.8 * (days_since > 14) * (tenure < 12)    # a non-linear pattern trees can find\n                 + 1.2 * (pay_fail > 0) * (plan == \"basic\")\n                 - 0.15 * devices)\n        p = 1 / (1 + np.exp(-logit))\n        churn = (rng.random(n) < p).astype(int)\n        frames.append(pd.DataFrame({\n            \"snapshot_month\": m, \"tenure_months\": tenure, \"watch_hours_14d\": watch.round(1),\n            \"days_since_last_watch\": days_since, \"plan\": plan, \"payment_failures_90d\": pay_fail,\n            \"support_tickets_30d\": tickets, \"devices\": devices, \"price_increase\": price_up,\n            \"churn_30d\": churn}))\n    return pd.concat(frames, ignore_index=True)\n\nFEATURES = [\"tenure_months\", \"watch_hours_14d\", \"days_since_last_watch\", \"plan\",\n            \"payment_failures_90d\", \"support_tickets_30d\", \"devices\", \"price_increase\"]\n\ndef precision_at(y, score, share=0.025):\n    \"\"\"Precision in the top `share` of subscribers ranked by score (the offer budget).\"\"\"\n    k = int(len(y) * share)\n    top = np.argsort(-np.asarray(score))[:k]\n    return np.asarray(y)[top].mean()",
   "out": "(no output, it is just saved)",
   "fix": "Indentation errors: paste into a plain-text editor (VS Code, Notepad), not a word processor."
  },
  {
   "t": "A3 · Save the workflow script",
   "body": "Save as churn_lab.py in the same folder. It does steps 5 to 10 of the scene: time split, rule baseline, logistic regression, boosted trees, choose on validation, then test once.",
   "code": "import time\nfrom sklearn.compose import ColumnTransformer\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.ensemble import HistGradientBoostingClassifier\nfrom sklearn.metrics import roc_auc_score\nfrom make_data import make_data, FEATURES, precision_at\n\ndf = make_data()\nprint(f\"Rows: {len(df):,}   churn rate: {df.churn_30d.mean():.1%}\")\n\n# 1) Split by TIME: learn from the past, validate on the next month, test on the last one\ntrain = df[df.snapshot_month <= 10]; valid = df[df.snapshot_month == 11]; test = df[df.snapshot_month == 12]\nXtr, ytr = train[FEATURES], train.churn_30d\nprint(f\"Train {len(train):,} · valid {len(valid):,} · test {len(test):,}\")\n\n# 2) Baseline: rank by days since last watch (no model at all)\nbase = precision_at(valid.churn_30d, valid.days_since_last_watch)\nprint(f\"\\nRandom list        P@2.5% = {valid.churn_30d.mean():.1%}\")\nprint(f\"Baseline rule      P@2.5% = {base:.1%}   AUC = {roc_auc_score(valid.churn_30d, valid.days_since_last_watch):.3f}\")\n\nnum = [c for c in FEATURES if c != \"plan\"]\nprep = ColumnTransformer([(\"num\", StandardScaler(), num), (\"cat\", OneHotEncoder(), [\"plan\"])])\nmodels = {\n    \"Logistic regr.\": make_pipeline(prep, LogisticRegression(max_iter=1000)),\n    \"Boosted trees \": make_pipeline(ColumnTransformer([(\"num\", \"passthrough\", num), (\"cat\", OneHotEncoder(), [\"plan\"])]),\n                                     HistGradientBoostingClassifier(max_iter=300, learning_rate=0.05, random_state=0)),\n}\nfor name, mdl in models.items():\n    t = time.perf_counter(); mdl.fit(Xtr, ytr); secs = time.perf_counter() - t\n    s_tr = mdl.predict_proba(Xtr)[:, 1]; s_va = mdl.predict_proba(valid[FEATURES])[:, 1]\n    print(f\"{name}     P@2.5% = {precision_at(valid.churn_30d, s_va):.1%}   AUC train {roc_auc_score(ytr, s_tr):.3f} / valid {roc_auc_score(valid.churn_30d, s_va):.3f}   ({secs:.1f} s)\")\n\n# 3) Open the test month ONCE, for the model you chose on validation\nbest = models[\"Boosted trees \"]\ns_te = best.predict_proba(test[FEATURES])[:, 1]\np = precision_at(test.churn_30d, s_te)\nprint(f\"\\nTEST (once)        P@2.5% = {p:.1%}   AUC = {roc_auc_score(test.churn_30d, s_te):.3f}   lift = {p / test.churn_30d.mean():.1f}x\")",
   "out": "(no output yet)",
   "fix": "ModuleNotFoundError: sklearn: re-run step A1 with the same python you use to run the script."
  },
  {
   "t": "A4 · Run it and read the numbers",
   "body": "Takes about 10 seconds. Before you run it, write down your prediction: which model wins on P@2.5%, and will test be close to validation?",
   "code": "python churn_lab.py",
   "out": "Rows: 600,000   churn rate: 4.6%\nTrain 500,000 · valid 50,000 · test 50,000\n\nRandom list        P@2.5% = 5.5%\nBaseline rule      P@2.5% = 21.5%   AUC = 0.612\nLogistic regr.     P@2.5% = 39.7%   AUC train 0.790 / valid 0.783   (0.6 s)\nBoosted trees      P@2.5% = 45.4%   AUC train 0.808 / valid 0.786   (3.0 s)\n\nTEST (once)        P@2.5% = 47.0%   AUC = 0.789   lift = 8.3x",
   "fix": "Different decimals: fine if you changed the seed or package versions; the order rule < LR < trees should hold.\nThink: validation base rate is 5.5%, not 4.6%. Why? (Price rise from month 9: drift, which a random split would have hidden.)"
  },
  {
   "t": "B1 · Save the break-it script",
   "body": "Save as break_it.py. Part 1 reproduces the accuracy trap; part 2 adds a leaked feature exactly like the 'Leaked feature' replay.",
   "code": "import numpy as np\nfrom sklearn.ensemble import HistGradientBoostingClassifier\nfrom sklearn.metrics import roc_auc_score, accuracy_score\nfrom make_data import make_data, FEATURES, precision_at\n\ndf = make_data()\nnum = [c for c in FEATURES if c != \"plan\"]\ndf[\"plan_code\"] = df.plan.map({\"basic\": 0, \"standard\": 1, \"premium\": 2})\nfeats = num + [\"plan_code\"]\ntrain = df[df.snapshot_month <= 10]; valid = df[df.snapshot_month == 11]\n\n# 1) The accuracy trap\nm = HistGradientBoostingClassifier(max_iter=300, learning_rate=0.05, random_state=0).fit(train[feats], train.churn_30d)\ns = m.predict_proba(valid[feats])[:, 1]\nprint(f\"Always predict 'stays':  accuracy {accuracy_score(valid.churn_30d, np.zeros(len(valid))):.1%}   churners caught 0\")\nflag = s >= 0.5\nprint(f\"Model, threshold 0.5:    accuracy {accuracy_score(valid.churn_30d, flag):.1%}   flagged {flag.sum():,} of {len(valid):,}  (budget {int(len(valid)*0.025):,})\")\nprint(f\"Model, top 2.5% by score: precision {precision_at(valid.churn_30d, s):.1%}\")\n\n# 2) Leakage: 'days since last watch' computed TODAY, not as of the snapshot.\n#    People who cancelled stopped watching, so for them the number is ~30 days bigger.\nrng = np.random.default_rng(1)\nleak = df.days_since_last_watch + df.churn_30d * rng.integers(20, 40, len(df))\ndl = df.assign(days_since_last_watch=leak)\ntl, vl = dl[dl.snapshot_month <= 10], dl[dl.snapshot_month == 11]\nml = HistGradientBoostingClassifier(max_iter=300, learning_rate=0.05, random_state=0).fit(tl[feats], tl.churn_30d)\nsl = ml.predict_proba(vl[feats])[:, 1]\nprint(f\"\\nLeaky feature, offline:   AUC {roc_auc_score(vl.churn_30d, sl):.3f}   P@2.5% {precision_at(vl.churn_30d, sl):.1%}   <- too good to be true\")\n# In production the score runs on the snapshot date, when the leaked gap does not exist yet\nsp = ml.predict_proba(valid[feats])[:, 1]\nprint(f\"Same model, production:   AUC {roc_auc_score(valid.churn_30d, sp):.3f}   P@2.5% {precision_at(valid.churn_30d, sp):.1%}\")",
   "out": "(no output yet)",
   "fix": "KeyError 'plan_code': make sure you saved the whole file, including the plan_code line near the top."
  },
  {
   "t": "B2 · Run it and read the two failures",
   "body": "Look at how close the accuracies are, how few people the 0.5 threshold flags, and the gap between the leaky model's offline and production AUC.",
   "code": "python break_it.py",
   "out": "Always predict 'stays':  accuracy 94.5%   churners caught 0\nModel, threshold 0.5:    accuracy 94.7%   flagged 348 of 50,000  (budget 1,250)\nModel, top 2.5% by score: precision 45.3%\n\nLeaky feature, offline:   AUC 0.999   P@2.5% 99.7%   <- too good to be true\nSame model, production:   AUC 0.533   P@2.5% 19.4%",
   "fix": "Think: the leaky model is not just 'a bit worse' in production; its P@2.5% is below the one-line rule (21.5%). Why? (It learned to rely on a gap that does not exist on the snapshot date.)"
  }
 ],
 "done": "Send me your A4 lines and your B2 lines in chat, plus your prediction from A4. If you can explain why the leaky model scores 0.999 offline and 0.533 in production, you have the main idea of this module."
};
  M.quiz = { pass: 4, items: [
    { q: "A fraud rate is 1%. A model is 99% accurate. What can you conclude?",
      options: ["The model is excellent", "Nothing yet: predicting 'no fraud' for everyone is also 99% accurate", "The model is overfitted"], answer: 1,
      explain: "Accuracy at a 1% base rate is dominated by the majority class. Ask for precision and recall on the fraud class, at the threshold or budget you will use." },
    { q: "Your churn feature 'days since last watch' is computed with CURRENT_DATE for every snapshot. What happens?",
      options: ["Nothing, it is the same number", "It leaks the label: people who cancelled have huge values, so offline scores are inflated and production scores collapse", "Training gets slower"], answer: 1,
      explain: "Features must be measured as of the snapshot. Measured today, the value already reflects whether the person left." },
    { q: "Of 10,000 people flagged, 3,000 have the outcome; 12,000 people have it in total. Precision and recall?",
      options: ["Precision 30%, recall 25%", "Precision 25%, recall 30%", "Precision 30%, recall 30%"], answer: 0,
      explain: "Precision = 3,000 ÷ 10,000 = 30% (P(outcome | flagged)). Recall = 3,000 ÷ 12,000 = 25% (P(flagged | outcome))." },
    { q: "Logistic regression gives z = 0 for a subscriber. What is p, and what is z for p ≈ 0.73?",
      options: ["p = 0, z = 0.73", "p = 0.5, z = 1", "p = 1, z = −1"], answer: 1,
      explain: "σ(0) = 1 / (1 + 1) = 0.5. σ(1) = 1 / (1 + e^−1) = 1 / 1.37 ≈ 0.73." },
    { q: "You tried 30 settings and picked the one with the best test score, 0.84. Your validation was never used. What is wrong?",
      options: ["Nothing", "The test score is now optimistic because it was used to choose; you need a separate validation set, and a fresh test", "30 is too few settings"], answer: 1,
      explain: "Any set used to make choices stops being an unbiased estimate. Choose on validation, report on a test you open once." }
  ] };
})();
