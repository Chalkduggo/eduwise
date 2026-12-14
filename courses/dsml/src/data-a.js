/* ===== DS + ML COURSE: config, roadmap, tracker (part A) ===== */
(function () {
  function fmt(v) {
    v = v || 0;
    if (v === 0) return "0";
    if (v < 1000) return Math.round(v) + " ms";
    if (v < 60000) return (Math.round(v / 100) / 10) + " s";
    if (v < 3600000) return Math.round(v / 60000) + " min";
    if (v < 86400000) return (Math.round(v / 360000) / 10) + " h";
    return (Math.round(v / 8640000) / 10) + " d";
  }
  window.COURSE = {
    title: "Data Science and Machine Learning",
    current: "m1",
    storeKey: "dsmlx-",
    types: { req: "Query / request", resp: "Result / readout", write: "Build / train", hit: "Win / signal", fail: "Failure" },
    /* durations are project clock time, stored as ms */
    fmtDur: fmt,
    fmtAt: function (v) { return "t+" + fmt(v); },
    layers: [["all", "All"], ["biz", "Business"], ["data", "Data"], ["model", "Model"], ["prod", "Production"]],
    groups: [["all", "All"], ["core", "Workflow"], ["maths", "Maths"], ["models", "Models"], ["final", "Ship + interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try label, leakage, split, baseline, AUC, precision, recall, lift, probability, sigmoid, holdout or threshold.",
    roadmap: [
      { id: "m1", n: "1", title: "The ML workflow: life of one churn model", group: "core", gist: "Frame, extract, split, baseline, train, evaluate, ship, measure, and the maths each step uses", status: "active" },
      { id: "m2", n: "2", title: "Maths 1 · Linear algebra for ML", group: "maths", gist: "Vectors, dot products, matrices and matrix multiply: how a dataset and a model's prediction are written. Applied Maths owns the general maths: this module recaps it and goes straight to the ML use" },
      { id: "m3", n: "3", title: "Maths 2 · Calculus and gradient descent", group: "maths", gist: "Slopes, derivatives, partial derivatives, gradients, the chain rule, and how a model learns step by step. Applied Maths owns the general maths: this module recaps it and goes straight to the ML use" },
      { id: "m4", n: "4", title: "Maths 3 · Probability", group: "maths", gist: "Conditional probability, Bayes, expectation, variance, and the distributions ML uses (Bernoulli, binomial, normal, Poisson). Applied Maths owns the general maths: this module recaps it and goes straight to the ML use" },
      { id: "m5", n: "5", title: "Maths 4 · Statistics and A/B testing", group: "maths", gist: "Sampling, standard error, confidence intervals, hypothesis tests, p-values, power, and measuring a campaign properly. Product Analytics and Experiments owns A/B testing on a streaming app; this module keeps the statistics behind it" },
      { id: "m6", n: "6", title: "Data prep, features and leakage", group: "models", gist: "Missing values, encoding, scaling, point-in-time features, pipelines, and the leaks that fake a great score" },
      { id: "m7", n: "7", title: "Regression", group: "models", gist: "Linear regression as least squares, regularisation (ridge, lasso), RMSE versus MAE, forecasting watch hours" },
      { id: "m8", n: "8", title: "Classification and metrics", group: "models", gist: "Logistic regression, log loss, thresholds, precision, recall, ROC and PR curves, calibration, imbalance" },
      { id: "m9", n: "9", title: "Trees, ensembles and explainability", group: "models", gist: "Decision trees, random forests, gradient boosting, feature importance and SHAP" },
      { id: "m10", n: "10", title: "Validation, tuning and unsupervised learning", group: "models", gist: "Cross-validation, bias and variance, hyperparameter search, clustering, PCA (eigenvectors), anomaly detection" },
      { id: "m11", n: "11", title: "Neural networks and embeddings", group: "models", gist: "Neurons, backpropagation as the chain rule, embeddings, and where LLMs fit for a data scientist" },
      { id: "m12", n: "12", title: "MLOps, monitoring and the interview case", group: "final", gist: "Deploying, drift, retraining, model cards, and running a 45-minute ML case interview. The case interview is an OTT churn or recommendation problem" }
    ],
    tracker: {
      rows: [
        ["Course", "Data science and machine learning, with the maths · 12 modules · started 19 Nov 2026"],
        ["Now", "Module 1 · The ML workflow: life of one churn model"],
        ["Modules done", "0 of 12"],
        ["Maths", "4 dedicated modules (2 to 5), plus a 'maths in this module' table in every module"],
        ["Hands-on", "0 of 1 · Lab 1: build, evaluate and break a churn model in Python"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
