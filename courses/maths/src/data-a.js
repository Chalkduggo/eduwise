/* ===== APPLIED MATHS COURSE: config, roadmap, tracker (part A) ===== */
(function () {
  function fmt(v) {
    v = v || 0;
    if (v === 0) return "0";
    if (v < 1000) return Math.round(v) + " ms";
    if (v < 60000) return (Math.round(v / 100) / 10) + " s";
    if (v < 3600000) return (Math.round(v / 6000) / 10) + " min";
    return (Math.round(v / 360000) / 10) + " h";
  }
  window.COURSE = {
    title: "Applied Maths",
    current: "m1",
    storeKey: "mathx-",
    types: { req: "Question / data in", resp: "Number back", write: "Calculation", hit: "Sound conclusion", fail: "Misleading number" },
    fmtDur: fmt,
    fmtAt: function (v) { return "t+" + fmt(v); },
    layers: [["all", "All"], ["people", "People"], ["data", "Data"], ["centre", "Centre"], ["spread", "Spread + shape"], ["report", "Report"]],
    groups: [["all", "All"], ["stats", "1 Statistics"], ["prob", "2 Probability"], ["linalg", "3 Linear algebra"], ["calc", "4 Calculus"], ["final", "Interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score, your teach-back and your Lab 1 output in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try mean, median, outlier, IQR, standard deviation, percentile, skew, z-score, proportion or histogram.",
    roadmap: [
      { id: "m1", n: "1.1", title: "Describing data: centre, spread, shape", group: "stats", gist: "Mean vs median, standard deviation vs IQR, percentiles, histograms and skew, outliers and when to exclude them, proportions, on one episode's watch times", status: "active" },
      { id: "m2", n: "1.2", title: "Samples, uncertainty and confidence intervals", group: "stats", gist: "Population vs sample, sampling bias, standard error, the central limit theorem by simulation, confidence intervals you can explain to a director, bootstrap" },
      { id: "m3", n: "1.3", title: "Hypothesis tests and A/B experiments", group: "stats", gist: "Null and alternative, p-values without the myths, power and sample size, t-test and chi-square, multiple testing, a thumbnail A/B test end to end" },
      { id: "m4", n: "1.4", title: "Correlation and regression", group: "stats", gist: "Covariance and correlation, Simpson's paradox, least squares, reading coefficients, residuals, correlation vs causation" },
      { id: "m5", n: "2.1", title: "Probability rules and Bayes", group: "prob", gist: "Events, conditional probability, independence, Bayes' theorem with a fraud or churn-alert example, base-rate neglect" },
      { id: "m6", n: "2.2", title: "Distributions you will meet at work", group: "prob", gist: "Bernoulli and binomial, Poisson for arrivals, normal and why it appears, log-normal and power laws for watch time and popularity" },
      { id: "m7", n: "2.3", title: "Expected value and decisions under uncertainty", group: "prob", gist: "Expected value and variance, risk, the cost of being wrong, simulation (Monte Carlo) for a content-acquisition decision" },
      { id: "m8", n: "3.1", title: "Vectors, dot products and similarity", group: "linalg", gist: "Vectors as lists of features, length, dot product, cosine similarity, 'more like this' recommendations and embeddings" },
      { id: "m9", n: "3.2", title: "Matrices as transformations", group: "linalg", gist: "Matrix multiplication as many dot products, the user × title matrix, matrix factorisation for recommendations, why GPUs love matrices" },
      { id: "m10", n: "3.3", title: "Eigenvectors, PCA and SVD intuition", group: "linalg", gist: "Directions a matrix only stretches, variance explained, PCA to compress viewer behaviour, SVD as the engine under recommenders" },
      { id: "m11", n: "4.1", title: "Rates of change and derivatives", group: "calc", gist: "Slope, derivative as instant rate, marginal thinking (the next ₹1 lakh of ad spend), elasticity of subscriptions to price" },
      { id: "m12", n: "4.2", title: "Gradients and optimisation", group: "calc", gist: "Partial derivatives, the gradient, gradient descent and learning rate, chain rule as the idea behind backpropagation" },
      { id: "m13", n: "4.3", title: "Integrals: accumulation and areas", group: "calc", gist: "Area under a curve, retention curves to lifetime value, ROC AUC, cumulative watch time, discrete sums vs integrals" },
      { id: "m14", n: "★", title: "Maths in interviews", group: "final", gist: "Estimation (Fermi) questions, probability puzzles, statistics questions for analytics and DS rounds, explaining a number to an executive" }
    ],
    ownerNote: "This course owns the general maths for the whole library. Data Science and ML (Modules 2 to 4) and AI Foundations (Modules 2 to 4) recap the maths briefly and link here for the full treatment: linear algebra → Part 3, calculus and gradient descent → Part 4, probability → Part 2, statistics and A/B testing → Part 1.",
    tracker: {
      rows: [
        ["Course", "Applied Maths · 4 parts, 13 modules plus an interview module · started 21 Nov 2026"],
        ["Parts", "1 Statistics (1.1 to 1.4) · 2 Probability (2.1 to 2.3) · 3 Linear algebra (3.1 to 3.3) · 4 Calculus (4.1 to 4.3) · ★ interview"],
        ["Angle", "Practical and applied, no proofs: every idea is used on OTT and business data, computed in Python, and explained the way you would to a director"],
        ["Owner", "This course owns general maths. DSML Modules 2 to 4 and AI Foundations Modules 2 to 4 recap briefly and link here"],
        ["Now", "Module 1.1 · Describing data"],
        ["Modules done", "0 of 14"],
        ["Hands-on", "0 of 1 · Lab 1: describe one episode's watch times in Python, find the bot, and write the two-line summary"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and Lab 1 output set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
