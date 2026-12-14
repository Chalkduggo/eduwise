/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Machine learning", "Learning a rule from examples instead of writing it by hand.", "Fitting a function f from data so that f(x) predicts y on new, unseen x.", "Learn churn risk from 6 M past subscriber-months."),
    g("Supervised learning", "Learning from examples where the right answer is known.", "Training on pairs (xᵢ, yᵢ); classification if y is a category, regression if y is a number.", "y = cancelled within 30 days: classification."),
    g("Feature", "One fact about an example, as a number.", "A column of the design matrix X; one coordinate of the vector xᵢ.", "days_since_last_watch = 19."),
    g("Label (target)", "The answer the model learns to predict.", "The outcome variable y, observed after the snapshot.", "churn_30d = 1."),
    g("Snapshot and horizon", "The moment you predict from, and how far ahead you predict.", "Features use data with time < snapshot; the label uses (snapshot, snapshot + horizon].", "1st of the month, 30 days ahead."),
    g("Base rate (prevalence)", "How common the outcome is.", "P(y = 1) in the population; the mean of a 0/1 label.", "5% of subscribers cancel a month."),
    g("Train / validation / test", "Data to learn from, to choose with, and to report on once.", "Disjoint subsets used for fitting, model selection and the final unbiased estimate.", "Nov–Aug / Sep / Oct."),
    g("Data leakage", "The model sees information it would not have at prediction time.", "Any dependence of training features on the label or on data after the snapshot.", "days_since_last_watch computed today."),
    g("Baseline", "The simplest sensible way to do the job, to compare against.", "A reference model or rule; a new model must beat it by a meaningful margin.", "Rank by days since last watch: 20%."),
    g("Logistic regression", "A weighted sum of features turned into a probability.", "p = σ(w·x + b) = 1 / (1 + e^−(w·x + b)), fitted by minimising log loss.", "z = −0.22 → p ≈ 0.45."),
    g("Sigmoid (logistic function)", "An S-shaped curve that squeezes any number into 0 to 1.", "σ(z) = 1 / (1 + e^−z); σ(0) = 0.5; its inverse is the log-odds.", "σ(1) ≈ 0.73, σ(−2.8) ≈ 0.06."),
    g("Log loss (cross-entropy)", "A penalty that is large when the model is confidently wrong.", "L = −(1/n) Σ [y log p + (1 − y) log(1 − p)].", "y = 1, p = 0.05 → loss 3.0."),
    g("Gradient descent", "Improve the weights by small steps downhill on the loss.", "w ← w − η ∇L(w), repeated until the loss stops falling. Module 3.", "Logistic regression and boosting both learn this way."),
    g("Gradient boosting", "Many small trees, each fixing the errors of the ones before.", "Additive model F = Σ η·treeₖ, each tree fitted to the negative gradient of the loss.", "400 trees, learning rate 0.05."),
    g("Overfitting", "Memorising the training data instead of learning the pattern.", "High variance: training score much better than validation score.", "Deep tree: 0.99 train vs 0.70 valid."),
    g("Accuracy", "Share of all predictions that are right.", "(TP + TN) ÷ all; misleading when one class dominates.", "95% by predicting nobody leaves."),
    g("Precision", "Of the people you flagged, how many really had the outcome.", "TP ÷ (TP + FP) = P(y = 1 | flagged).", "25,800 ÷ 60,000 = 43%."),
    g("Recall", "Of all people with the outcome, how many you flagged.", "TP ÷ (TP + FN) = P(flagged | y = 1).", "25,800 ÷ 120,000 = 21.5%."),
    g("Lift", "How many times better than picking at random.", "Precision at k ÷ base rate.", "43% ÷ 5% = 8.6×."),
    g("AUC (ROC)", "How well the scores rank positives above negatives.", "Area under the ROC curve = P(score of a random positive > score of a random negative).", "0.79; 0.5 is a coin flip."),
    g("Confusion matrix", "A 2 × 2 count of right and wrong predictions.", "TP, FP, FN, TN at a given threshold.", "25,800 · 34,200 · 94,200 · 2,245,800."),
    g("Training–serving skew", "Production computes features differently from training.", "A mismatch between the feature distribution or code at training and at inference.", "A different SQL for the nightly job."),
    g("Drift", "The world changes after the model is trained.", "A shift in P(x) (data drift) or P(y | x) (concept drift) over time.", "A price rise changes who cancels."),
    g("Holdout (control group)", "People chosen at random who do not get the action.", "A randomised control arm used to estimate the causal effect of a treatment.", "6,000 of the top 60,000 get no offer."),
    g("Uplift modelling", "Predicting who the action will change, not just who has the outcome.", "Modelling P(y | x, treated) − P(y | x, not treated).", "Target the persuadable, not the sure-to-leave.")
  ];

  M.flashcards = [
    { q: "The six parts of an ML problem spec?", a: "Decision, unit + snapshot, label, horizon, metric tied to the decision, baseline." },
    { q: "Rule for features to avoid leakage?", a: "Only data with event time before the snapshot; label from the window after." },
    { q: "Jobs of train, validation and test?", a: "Fit the weights; choose models and settings; report once." },
    { q: "Why split churn data by time?", a: "Production always predicts an unseen future month; random splits mix months and subscribers and look too good." },
    { q: "Accuracy of 'nobody churns' at a 5% base rate?", a: "95%, and it catches no one." },
    { q: "Precision and recall as probabilities?", a: "Precision = P(churns | flagged). Recall = P(flagged | churns)." },
    { q: "Lift?", a: "Precision at k ÷ base rate. 43% ÷ 5% = 8.6×." },
    { q: "AUC in one sentence?", a: "The probability that a random positive gets a higher score than a random negative." },
    { q: "Logistic regression in two formulas?", a: "z = w·x + b; p = 1 / (1 + e^−z). Fitted by minimising log loss with gradient descent." },
    { q: "What does each boosting tree fit?", a: "The current errors: the negative gradient of the loss, yᵢ − pᵢ for log loss." },
    { q: "Overfitting symptom?", a: "Training score much higher than validation score." },
    { q: "How do you measure a campaign's real effect?", a: "Random holdout; difference in proportions with a 95% interval (±1.96 × SE)." }
  ];

  M.summary = [
    "Start from the decision: who gets one of 60,000 offers. That fixes the label (cancels within 30 days of a snapshot) and the metric (precision at the top 2.5%).",
    "Every feature is computed as of the snapshot. A missing date filter leaks the label and produces a fake AUC near 1.",
    "A table of examples is a matrix X with a label vector y; a linear model scores a row with a dot product w·x + b.",
    "Split by time: train fits, validation chooses, test reports once. Random splits flatter the score.",
    "Base rate 5% means accuracy is useless. Use precision, recall and lift at the budget; AUC is ranking quality.",
    "Beat a rule first (20%), then logistic regression (38%), then boosted trees (44% valid, 43% test, lift 8.6×).",
    "Logistic regression: sigmoid of a weighted sum, learned by gradient descent on log loss. Boosting: trees fitted to the residual errors.",
    "Deploy the whole pipeline with the same feature code; watch drift and skew.",
    "Prove value with a random holdout: 43% vs 38% churn, 5 ± 1.3 points, about 2,700 subscribers kept a month."
  ];

  M.cheatsheet = [
    "FRAME     decision · unit + snapshot · label · horizon · metric = decision · baseline",
    "FEATURES  event_time < snapshot · label in (snapshot, +30 d] · same code in prod",
    "MATRIX    X = n × d features · y = labels · row score z = w·x + b",
    "SPLIT     by time · train fits · valid chooses · test once · no tuning on test",
    "BASE      base rate first · 'all negative' accuracy = 1 − base rate",
    "METRICS   precision = TP/(TP+FP) · recall = TP/(TP+FN) · lift = P@k ÷ base · AUC = P(pos > neg)",
    "LOGISTIC  p = 1/(1+e^−z) · log loss · gradient descent · Δz = 1 → odds × 2.7",
    "BOOSTING  many small trees · each fits y − p · learning rate · early stopping",
    "OVERFIT   train ≫ valid → simplify, regularise, more data · both low → underfit",
    "SHIP      pipeline + versioned feature SQL · batch nightly · monitor drift, skew, nulls",
    "IMPACT    random holdout · diff in proportions · SE = √(p₁q₁/n₁ + p₂q₂/n₂) · ±1.96 SE",
    "SMELL     AUC > 0.95 on behaviour = leak until proven otherwise"
  ];

  M.checklist = [
    { kind: "Explain", text: "how a business ask becomes an ML problem: decision, label, snapshot, horizon, metric, baseline" },
    { kind: "Explain", text: "why the split is by time, what each of train, validation and test is for, and why test is opened once" },
    { kind: "Explain", text: "precision, recall, lift and AUC as probabilities, and why accuracy fails at a 5% base rate" },
    { kind: "Do", text: "compute a logistic regression prediction by hand, and precision, recall and lift from counts" },
    { kind: "Do", text: "build, evaluate and break a churn model in Python (Lab 1)" },
    { kind: "Debug", text: "spot a leaked feature, a test set used for tuning, the 0.5-threshold trap, and a missing holdout" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Leaked feature' replay, why did the model score AUC 0.99 offline and close to random in production, and which step's holdout exposed it? And in the healthy flow, why is 43% precision with 21.5% recall a good result even though most churners are missed?";

  M.whatChanged = "What changed: a vague ask ('fewer cancellations, 60,000 offers') became a measurable system. You framed it precisely, built point-in-time features, split by time, beat a rule with two models, picked the metric that matches the budget, opened the test once, shipped nightly scoring, and proved with a random holdout that the offers kept about 2,700 subscribers a month. You also met the maths each step needs: proportions and conditional probability, vectors and dot products, the sigmoid, log loss and gradient descent, and the standard error of a difference.";

  M.progressNote = "PROGRESS NOTE · DS + ML course\nDone: Module 1 (ML workflow: framing, point-in-time features, time split, baseline, logistic regression and boosting, precision/recall/lift/AUC, deployment, holdout)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nMy Lab 1 numbers: rule P@2.5% [__] · LR [__] · trees [__] · test [__] · leaky AUC offline [__] / production [__]\nMaths I found hard: [e.g. sigmoid, log loss, standard error]\nWeak spots: [fill in from quiz misses, or leave for me to fill]";

  M.next = { id: "m2", label: "Module 2", title: "Maths 1 · Linear algebra for ML",
    text: "We open the maths behind step 3 and step 7. Vectors as rows of features, length and distance (why scaling matters), the dot product as 'weighted sum' and 'similarity', matrices as datasets, matrix–vector multiply as scoring 2.4 million subscribers in one line, the transpose, and a first look at solving for weights. Every idea is shown on the same StreamBox table, with NumPy you can run, and with the interview questions that use it (cosine similarity, why features need scaling).",
    how: "Take the 5-question quiz, send me your score, your teach-back and your Lab 1 numbers, then say \"next module\"." };
})();
