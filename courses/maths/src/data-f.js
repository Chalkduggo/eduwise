/* ===== Applied Maths Module 1.1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Distribution", "How the values of a variable are spread out: which values occur and how often.", "The set of values a variable takes with their frequencies (empirical) or probabilities (theoretical).", "The 14 clean watch times and their histogram."),
    g("Mean", "Total divided by count.", "x̄ = Σxᵢ / n; minimises the sum of squared deviations; breakdown point 0.", "1,050 / 15 = 70.0 min with the bot."),
    g("Median", "The middle value when sorted.", "The 50th percentile; minimises the sum of absolute deviations; breakdown point 50%.", "38 min (8th of 15)."),
    g("Trimmed mean", "The mean after dropping a share of the smallest and largest values.", "Mean of the central (1 − 2α) of the ordered sample.", "10% trimmed mean 33.5 min."),
    g("Standard deviation", "The typical distance of values from the mean.", "s = √(Σ(xᵢ − x̄)² / (n − 1)) for a sample.", "17.9 min clean, 150.4 with the bot."),
    g("Percentile", "The value below which a given share of the data falls.", "The p-th quantile; computed by interpolation, with several methods in use.", "P90 = 50.5 min."),
    g("Interquartile range (IQR)", "The width of the middle half of the data.", "Q3 − Q1.", "44.75 − 15.75 = 29 min."),
    g("Robust statistic", "A summary that barely moves when a few values are wrong or extreme.", "An estimator with a high breakdown point and bounded influence.", "Median 38 → 35.5 when the bot is removed."),
    g("Outlier", "A value far from the rest; maybe an error, another population or a real extreme.", "An observation inconsistent with the bulk of the data under a stated rule.", "The 610-minute unattended TV."),
    g("Tukey fences", "Outlier limits built from the quartiles.", "Q1 − 1.5·IQR and Q3 + 1.5·IQR (3·IQR for 'far out').", "Upper fence 88.75 min."),
    g("z-score", "How many standard deviations a value is from the mean.", "z = (x − x̄) / s.", "610 → 3.59; masked to 2.60 with two bots."),
    g("Masking", "Outliers hiding each other by inflating the mean and SD.", "Reduced detectability of outliers under non-robust location and scale estimates.", "Two bots, neither above |z| = 3."),
    g("Skew", "A long tail on one side.", "Asymmetry of a distribution; right skew means mean > median, typically.", "Durations and revenue are usually right-skewed."),
    g("Bimodal", "Two humps: two common values with a valley between.", "A distribution with two local maxima, often a mixture of two populations.", "Early leavers and finishers."),
    g("Proportion (rate)", "The share of cases with a property.", "The mean of a 0/1 indicator variable.", "Completion 5/14 = 36%.")
  ];

  M.flashcards = [
    { q: "Four things every description needs?", a: "Centre, spread, shape, and anything odd (outliers), plus n." },
    { q: "Mean vs median: which is robust?", a: "Median (breakdown point 50%). One value can move the mean anywhere." },
    { q: "Mean far above median means?", a: "Right skew or high outliers. Look before reporting." },
    { q: "Robust spread measure?", a: "IQR = Q3 − Q1 (the middle half)." },
    { q: "Tukey fences?", a: "Q1 − 1.5·IQR and Q3 + 1.5·IQR." },
    { q: "Why does |z| > 3 fail?", a: "Outliers inflate the mean and SD (masking); in small samples |z| cannot exceed (n − 1)/√n." },
    { q: "A completion rate is a…?", a: "Mean of a 0/1 column." },
    { q: "Two humps in the histogram means?", a: "Two groups; describe them separately, no single 'typical' value." },
    { q: "Rule for excluding values?", a: "Written rule, investigated cause, count and share reported." },
    { q: "Average of averages: problem?", a: "Equal weight to unequal groups. Weight by size or use raw rows." },
    { q: "Why n − 1 in the sample SD?", a: "Deviations are from the sample's own mean, which sits too close to the data; n − 1 corrects the underestimate." },
    { q: "Biased sample: does more data help?", a: "No. More rows from the same biased source repeat the bias." }
  ];

  M.summary = [
    "Describe data with centre, spread, shape and anything odd, and always say n.",
    "Look at sorted values or a histogram before trusting any single number.",
    "The mean adds up to totals but is pulled by extremes; the median describes the typical case and is robust.",
    "Pair every centre with a spread: SD for clean, symmetric data and further calculations; IQR to describe.",
    "Two humps mean two groups: describe each, and ask what separates them.",
    "Find outliers with IQR fences, not |z| > 3; investigate, then exclude only by a written rule with a count.",
    "Rates are means of 0/1 columns, and are often the most actionable summary.",
    "No statistic fixes a biased sample: check who is in the data."
  ];

  M.cheatsheet = [
    "DESCRIBE   n · centre · spread · shape · outliers  (always look first: sort or histogram)",
    "CENTRE     mean = Σx/n (adds up, fragile) · median = middle (robust) · trimmed mean (between)",
    "SPREAD     SD = √(Σ(x−x̄)²/(n−1)) · IQR = Q3 − Q1 · P90 for the tail",
    "SHAPE      mean ≫ median → right tail · two humps → two groups",
    "OUTLIERS   fences Q1 − 1.5·IQR, Q3 + 1.5·IQR · |z|>3 gets masked · max |z| = (n−1)/√n",
    "RATES      rate = mean of 0/1 · state the threshold",
    "EXCLUDE    rule + reason + count + share of total",
    "PANDAS     df[c].describe(percentiles=[.25,.5,.75,.9]) · df[c].quantile() · df.sample(n, random_state=7)",
    "DAX/SQL    MEDIAN(), PERCENTILE.INC() · PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY c)"
  ];

  M.checklist = [
    { kind: "Explain", text: "mean vs median, robustness, and which to report for durations and money" },
    { kind: "Explain", text: "SD vs IQR, percentiles, and why percentile methods can disagree on small samples" },
    { kind: "Explain", text: "why the |z| > 3 rule fails (masking) and how IQR fences avoid it" },
    { kind: "Do", text: "describe a column with n, centre, spread, shape, outliers and a rate, in two lines (Lab 1)" },
    { kind: "Do", text: "write an exclusion rule with a count and share" },
    { kind: "Debug", text: "spot a contaminated mean, a masked outlier rule, an average of averages and a biased sample" }
  ];

  M.teachBack = "In chat, explain in your own words: when the bot was removed, the mean fell from 70.0 to 31.4 minutes but the median only from 38 to 35.5. Why did they react so differently? And why is neither of them a good description of 'the typical viewer' for this episode?";

  M.whatChanged = "What changed: a 70-minute 'average' for a 47-minute episode turned out to be one unattended TV plus two groups of real viewers. You looked before summarising, chose robust numbers (median, IQR, fences), described the shape instead of averaging over it, and turned it into rates a content team can act on. Then you saw three ways to get it wrong: trusting the mean, trusting the z-score rule, and trusting a sample of fans.";

  M.progressNote = "PROGRESS NOTE · Applied Maths course\nDone: Module 1.1 (mean, median, trimmed mean, SD, IQR, percentiles, histograms, skew and bimodality, Tukey fences, masking, rates as means, exclusion rules)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nMini-project 1: [metric described / not done]\nWeak spots: [fill in from quiz misses, or leave for me to fill]";

  M.next = { id: "m2", label: "Module 1.2", title: "Samples, uncertainty and confidence intervals",
    text: "Your 14 sessions gave a mean of 31.4 minutes, but how far could the true mean of all 18,400 be? We simulate thousands of samples to watch the sampling distribution appear, derive the standard error from it, build a confidence interval you can explain to a director without saying 'probability', and use the bootstrap when formulas do not fit. We also separate the two kinds of error: random noise, which more data fixes, and bias, which it does not.",
    how: "Take the 5-question quiz, send me your score, your teach-back and your Lab 1 output, then say \"next module\"." };
})();
