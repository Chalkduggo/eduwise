/* ===== Applied Maths Module 1.1: compare tab, lab, quiz (part G). Lab outputs are real runs of lab1/describe_lab.py on Python 3.13 ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function mins(v) { return (Math.round(v * 10) / 10) + " min"; }

  M.compare = {
    bars: [
      { title: "Mean vs median under each failure",
        sub: "Same episode. The median survives contamination; nothing survives a biased sample.",
        linear: { max: 110, ticks: ["0", "20", "40", "60", "80", "100 min"], fmt: mins },
        series: [["Mean", "var(--c-write)"], ["Median", "var(--c-req)"]],
        groups: [
          { label: "Clean (bot excluded), n = 14", values: [31.4, 35.5], notes: ["", "the honest typical value"] },
          { label: "Dashboard: bot included, n = 15", values: [70.0, 38], notes: ["moved 55%", "moved 7%"] },
          { label: "Two bots, z-rule finds nothing, n = 16", values: [102.5, 39.5], notes: ["more than 2× the episode", "still sensible"] },
          { label: "First-hour fans, n = 5", values: [49.2, 47], notes: ["biased", "biased too: robust ≠ unbiased"] }
        ],
        note: "Robust statistics protect you from a few wrong values. They do not protect you from the wrong people being in the sample." },
      { title: "How sure is a mean? 95% range of sample means, by sample size",
        sub: "From the lab's simulation: 2,000 random samples drawn from the clean data's shape. Preview of Module 1.2.",
        linear: { max: 30, ticks: ["0", "5", "10", "15", "20", "25", "30 min"], fmt: mins },
        series: [["Width of the 95% range", "var(--c-resp)"]],
        groups: [
          { label: "n = 5", values: [29.8], notes: ["16.0 to 45.8 min"] },
          { label: "n = 14", values: [17.7], notes: ["22.4 to 40.1 min"] },
          { label: "n = 100", values: [6.8], notes: ["27.9 to 34.7 min"] },
          { label: "n = 1,000", values: [2.2], notes: ["30.3 to 32.5 min"] }
        ],
        note: "Width shrinks with √n: ten times the data gives about a third of the width. This is why the 15-value sample is for looking and the full 18,400 sessions are for deciding." }
    ],
    grid: {
      title: "Which summary survives which problem",
      sub: "Survives = still describes the data well · Partly = distorted but usable with care · Fails = misleading.",
      lab: { Y: "Survives", S: "Partly", P: "Fails" },
      layers: ["One extreme value (bot)", "Several extreme values", "Two groups (bimodal)", "Long right tail", "Biased sample", "Tiny sample (n < 10)"],
      cols: ["Mean", "Median", "Trimmed mean", "SD", "IQR", "|z| > 3 rule", "Tukey fences", "Histogram"],
      cells: [
        ["P", "Y", "Y", "P", "Y", "S", "Y", "Y"],
        ["P", "Y", "S", "P", "Y", "P", "Y", "Y"],
        ["P", "P", "P", "S", "S", "S", "S", "Y"],
        ["S", "Y", "Y", "S", "Y", "S", "S", "Y"],
        ["P", "P", "P", "P", "P", "P", "P", "P"],
        ["S", "S", "S", "P", "S", "P", "S", "S"]
      ],
      note: "Only the histogram survives bimodality, because it shows the shape instead of compressing it. Nothing in this table survives a biased sample: that is a question about where the data came from, not about which formula to use."
    },
    tables: [
      { title: "Which summary for which metric (OTT and business examples)",
        head: ["Metric", "Typical shape", "Report as typical", "Report spread as", "Watch out for"],
        rows: [
          ["Watch time per session", "Right-skewed, often bimodal", "Median + completion rate", "IQR, P90", "Unattended TVs, autoplay"],
          ["Revenue per user (ARPU)", "Long right tail", "Mean for totals, median for typical", "P90, P99", "A few whales dominating the mean"],
          ["Page or API latency", "Right-skewed", "Median (p50)", "p95, p99", "The tail is what users feel"],
          ["Episodes watched per subscriber", "Right-skewed, many zeros", "Median, share with zero", "IQR", "Zeros are a group, not noise"],
          ["Star rating 1 to 5", "Bounded, often J-shaped", "Distribution of each star", "Share of 1s and 5s", "A mean of 3.5 can mean love-hate"],
          ["Subscriber age", "Roughly symmetric", "Mean or median", "SD", "Default dates like 1 Jan 1970"]
        ] },
      { title: "Formulas, with this module's numbers",
        head: ["Quantity", "Formula", "Bot included (n = 15)", "Clean (n = 14)"],
        rows: [
          ["Mean", "Σx / n", "70.0", "31.4"],
          ["Median", "middle value (or average of two)", "38", "35.5"],
          ["Sample SD", "√(Σ(x − x̄)² / (n − 1))", "150.4", "17.9"],
          ["Q1, Q3 (linear)", "value at position 1 + (n − 1)·p", "17.5, 46", "15.75, 44.75"],
          ["IQR", "Q3 − Q1", "28.5", "29"],
          ["Upper fence", "Q3 + 1.5·IQR", "88.75", "88.25"],
          ["Max |z|", "max |x − x̄| / s", "3.59 (limit 3.61)", "1.53 (limit 3.47)"],
          ["Completion", "mean of 1{x ≥ 42.3}", "6/15 = 40%", "5/14 = 36%"]
        ] },
      { title: "Percentile methods: why two tools disagree on small samples",
        head: ["Tool or function", "Method", "Q1 and Q3 of the clean 14"],
        rows: [
          ["NumPy percentile, pandas quantile (default)", "linear interpolation", "15.75, 44.75"],
          ["Excel QUARTILE.INC, DAX PERCENTILE.INC", "linear (inclusive)", "15.75, 44.75"],
          ["Excel QUARTILE.EXC, Python statistics.quantiles (default)", "exclusive", "12.75, 45.5"],
          ["SQL PERCENTILE_CONT", "linear (continuous)", "15.75, 44.75"],
          ["SQL PERCENTILE_DISC", "nearest actual value", "14, 45 (actual data values)"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · Describe one episode's watch times, find the bot, write the summary",
    time: "about 20 minutes · free · Python 3.8 or later, standard library only (NumPy optional) · no internet needed",
    intro: "describe_lab.py holds the 15 sessions from the scene. It prints every summary in this module for the raw and the clean data, a text histogram, the masking demonstration, and a small simulation of how sure a mean is at different sample sizes. Before running each part, write down what you expect; the gap between your guess and the output is the lesson.",
    steps: [
      { t: "1 · Get the script", body: "Download describe_lab.py from the project files (maths-explorer/lab1/describe_lab.py) into an empty folder.",
        code: "maths-explorer/lab1/describe_lab.py   (one file, about 3 KB)",
        out: "A Python file. The data is the list x at the top.",
        fix: "No Python? Paste the 15 values into Excel and use AVERAGE, MEDIAN, STDEV.S and QUARTILE.INC: you will get the same numbers." },
      { t: "2 · Predict, then run", body: "Write down your guesses for the raw mean, median and SD, then run it.",
        code: "python describe_lab.py",
        out: "== All 15 sessions (as the dashboard sees them) ==\nn=15  mean=70.0  median=38  sd=150.4\nQ1=17.5  Q3=46.0  IQR=28.5  P90=55.6\nTukey fences: -25.25 .. 88.75\noutside fences: [610]\nmax |z| = 3.59  (largest possible for this n: 3.61 )\ncompletion (>= 42.3 min) = 6/15 = 40%",
        fix: "On Windows use py describe_lab.py; on macOS python3 describe_lab.py." },
      { t: "3 · Read the clean description and the histogram", body: "Compare the clean block with the raw one. Which numbers moved a lot, which barely moved?",
        code: "== Clean: sessions over 180 min with no interaction excluded ==",
        out: "n=14  mean=31.4  median=35.5  sd=17.9\nQ1=15.75  Q3=44.75  IQR=29.0  P90=50.5\noutside fences: []\ncompletion (>= 42.3 min) = 5/14 = 36%\nearly exit (< 15 min)        = 4/14\nhistogram:  0-10 ###  10-20 #  20-30 ##  30-40 ##  40-50 ####  50-60 ##",
        fix: "The histogram shows a 60-70 row with nothing in it: that is just the last bin, not an error." },
      { t: "4 · Masking and sample size", body: "Read the last two blocks. Then change the seed (random.seed(7) to any number) and rerun: the ranges move a little, the pattern does not.",
        code: "random.seed(7)",
        out: "mean=102.5 sd=195.0  z(610)=2.60  z(590)=2.50  -> |z|>3 flags nothing\nIQR upper fence=91.75  -> catches both\nn=    5: 95% of sample means fall between 16.0 and 45.8 min\nn=   14: 95% of sample means fall between 22.4 and 40.1 min\nn=  100: 95% of sample means fall between 27.9 and 34.7 min\nn= 1000: 95% of sample means fall between 30.3 and 32.5 min",
        fix: "If your numbers differ slightly from these, check you did not change the data list; different seeds change the ranges by a minute or so." },
      { t: "5 · Your own data", body: "Replace x with 30 to 200 real values of a metric you own (watch minutes, order values, latencies), rerun, and write the two-line summary in the module's format: answer, evidence, caveat.",
        code: "x = [ ...your values... ]\nEPISODE_MIN = ...   # or delete the completion lines if they do not apply",
        out: "(your numbers)",
        fix: "Values in another unit (seconds, rupees)? The script does not care; just read the output in that unit and adjust the 180 and 15 thresholds." }
    ],
    done: "Send me in chat: your predictions vs the output for step 2, which numbers moved and which did not in step 3 (and why), and your two-line summary from step 5. I will review it as a senior analyst would, including whether your exclusion rule is defensible."
  };

  M.quiz = { pass: 4, items: [
    { q: "Order values: ₹200, ₹250, ₹300, ₹350, ₹9,000. A stakeholder asks for the 'typical order'. What do you report?",
      options: ["Mean, ₹2,020", "Median ₹300, noting one very large order (and checking whether it is real)", "Maximum, ₹9,000"], answer: 1,
      explain: "The median describes the typical order; the ₹9,000 order should be investigated (bulk order, error, test) and mentioned, not silently averaged in." },
    { q: "Which pair of statistics is robust to a few extreme values?",
      options: ["Mean and standard deviation", "Median and interquartile range", "Mean and range"], answer: 1,
      explain: "Median and IQR depend on order and the middle of the data. Mean, SD and range are all moved by extremes." },
    { q: "Two very long bot sessions are in a sample of 16. Why might the rule 'outlier if |z| > 3' flag neither?",
      options: ["z-scores only work on normal data", "The bots inflate the mean and SD, so their own z-scores shrink (masking)", "Because 16 is too many values"], answer: 1,
      explain: "Here z = 2.60 and 2.50. IQR fences (upper 91.75) catch both, because quartiles barely move." },
    { q: "Watch-time histogram has one hump at 2 to 8 minutes and another at 40 to 50. Mean is 24 minutes. Best summary?",
      options: ["'The typical viewer watches 24 minutes'", "'Two groups: a share leave within 8 minutes, the rest watch to the end', with their sizes", "'Watch time is normally distributed'"], answer: 1,
      explain: "With two humps the mean falls in the valley, where few viewers are. Describe the groups and their sizes." },
    { q: "Your sample is the first 500 sessions after a release. You get a 92% completion rate. What is the main problem?",
      options: ["500 is too small", "The sample is biased toward early fans; more rows from the same hour would not fix it", "Completion rates cannot be computed from samples"], answer: 1,
      explain: "Size is not the issue; who is in the sample is. Sample randomly across the whole period, or use all sessions." }
  ] };
})();
