/* ===== Applied Maths Module 1.1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1.1",
  duration: "about 35 minutes plus a 20-minute lab",
  title: "Describing data: centre, spread, shape",
  subtitle: "One question about a new episode, answered with the right summary numbers, and one bot session that nearly fooled everyone",
  scenario: "Thursday, 4 pm, Kolkata. Byomkesh Returns, a new Bengali thriller on ReelStream (an example OTT platform), released episode 1 a week ago. The episode runs 47 minutes. The head of content asks you one question: 'Is episode 1 holding people?' The dashboard tile says average watch time 70 minutes, which would mean people watch more than the whole episode. You pull the sessions and describe them properly: centre, spread, shape, outliers and a completion rate. The real week has about 18,400 sessions (E.G.); the scene uses 15 of them so you can see and check every number by hand.",
  fits: "Part 1 (Statistics) starts here, because every later idea needs a clean description of data first. Module 1.2 asks how sure you can be when you only have a sample, 1.3 compares two groups (an A/B test), 1.4 relates two variables. This course owns the general maths for the whole library: Data Science and ML (Modules 2 to 4) and AI Foundations (Modules 2 to 4) recap the maths briefly and link here.",
  whyDefault: "Most bad decisions from data are not caused by advanced maths going wrong, but by one summary number that does not describe the data: a mean dragged by an outlier, a 'typical' user who does not exist, a percentage from a biased sample. Describing data well is the highest-value maths skill an analytics manager has.",
  goal: [
    "Choose between mean and median (and trimmed mean) for a given distribution, and explain the choice in one sentence",
    "Measure spread with standard deviation and IQR, read percentiles, and say which is robust to outliers",
    "Read a histogram's shape (skewed, bimodal, long-tailed) and say what it means for 'the typical user'",
    "Detect outliers with IQR fences, know why the z-score rule fails in small or contaminated samples, and decide whether to exclude, with a written reason"
  ],
  essential: [
    ["Essential", "Always look at the distribution (sorted values or a histogram) before trusting a single summary number"],
    ["Essential", "Mean = sum / n, pulled by extreme values. Median = middle value, robust. When they differ a lot, the data is skewed or contaminated"],
    ["Essential", "Spread: standard deviation (sensitive to outliers) vs interquartile range Q3 − Q1 (robust). Report spread with every centre"],
    ["Essential", "Outliers: IQR fences (below Q1 − 1.5·IQR or above Q3 + 1.5·IQR) are a robust first check. Investigate before excluding, and say what you excluded"],
    ["Essential", "A proportion (completion rate, conversion) is the mean of 0/1 values"],
    ["Good to know", "Bimodal data (two humps) has no 'typical' value: split it into the groups behind the humps"],
    ["Good to know", "Percentile methods differ slightly between Excel, pandas and SQL engines; small samples show the difference"],
    ["Optional now", "Skewness and kurtosis formulas: read the histogram instead"]
  ],
  preCheck: [
    { q: "Five sessions watched 20, 25, 30, 35 and 400 minutes. Which number best describes a typical session?",
      options: ["The mean, 102 minutes", "The median, 30 minutes", "The maximum, 400 minutes"], answer: 1,
      explain: "The mean (510 / 5 = 102) is dragged up by one extreme value. The median ignores how extreme the extreme value is, so it describes the typical session. Report both if the difference itself is news." },
    { q: "Two episodes both have a mean watch time of 30 minutes. What extra number tells you whether viewers behaved similarly?",
      options: ["The sum", "A measure of spread, such as the standard deviation or the interquartile range", "The number of episodes"], answer: 1,
      explain: "Same centre, very different behaviour is common: everyone watching about 30 minutes vs half quitting at once and half finishing. Spread (and the shape) separates them." },
    { q: "A completion rate of 36% is...",
      options: ["Not an average", "The mean of a column that is 1 for completed sessions and 0 otherwise", "A median"], answer: 1,
      explain: "Proportions are means of 0/1 variables. That is why everything you learn about means (including standard errors in Module 1.2) applies to rates and conversions too." }
  ],
  analogy: {
    text: "Describing data is like describing a crowd at Howrah station to someone who cannot see it. 'The average height is 5 foot 6' is one sentence, but it says nothing about whether it is a school trip (mostly short, a few teachers) or a basketball team. You also need how spread out they are, whether there are two groups, and whether one person is standing on a ladder. The median is the person in the middle of the queue sorted by height; the mean moves if someone climbs the ladder. A good description gives the middle, the spread, the shape and anyone odd, in a few words.",
    breaksWhen: "A crowd is something you can see all at once; data usually arrives as a sample, and the sample may not be the crowd you care about (only the fans who watched in the first hour, for example). Describing a sample perfectly is not the same as knowing the population; that gap is Module 1.2."
  },
  overview: {
    simple: "To describe a set of numbers, such as how long people watched an episode, you need four things. The centre: what a typical value is (the median is the middle value when you sort them; the mean is the total divided by the count). The spread: how different the values are from each other. The shape: are most values bunched in one place, or are there two groups, or a long tail? And the odd ones: values that are so unusual they might be errors or a different kind of thing, like a TV left playing all night. One number on its own, especially an average, can tell a completely wrong story. In this module one bot session turns a weak episode into an apparent hit, and you find it.",
    detailed: "For a sample x1…xn: the mean x̄ = Σxi / n minimises squared error and is sensitive to every value; the median (the 50th percentile) minimises absolute error and has a breakdown point of 50 percent (half the data can be corrupted before it moves without bound), against 0 for the mean. A 10 percent trimmed mean drops the top and bottom tenth and sits between them. Spread: the sample standard deviation s = sqrt(Σ(xi − x̄)² / (n − 1)) (n − 1 because the deviations are measured from the sample's own mean; Module 1.2 explains why); the interquartile range IQR = Q3 − Q1 is robust. Percentiles are interpolated, and methods differ (pandas and NumPy default to linear interpolation, Excel's QUARTILE.INC matches it, QUARTILE.EXC and many SQL PERCENTILE_DISC functions do not). Shape: a histogram or a box plot; right-skewed data (mean > median) is normal for durations, money and popularity; bimodal data signals two populations. Outliers: Tukey's fences at Q1 − 1.5·IQR and Q3 + 1.5·IQR are robust; the |z| > 3 rule uses the mean and SD, which the outliers themselves inflate (masking), and in a sample of n the largest possible |z| is (n − 1)/√n, only 3.61 for n = 15.",
    interview: "Interviewers want judgement, not formulas. Say which summary you would report and why: 'Watch time is right-skewed and has bot sessions, so I report the median and IQR, plus the completion rate, and I exclude non-human sessions using a documented rule.' Name robustness explicitly (median and IQR are robust, mean and SD are not), explain masking (outliers inflate the SD so the z-score rule misses them), and treat outliers as a question, not a nuisance: an outlier is either an error, a different population (bots, testers) or the most interesting customer you have. Strong answers also ask about the sample: who is in it, when was it taken, and how many. The trap answers are 'just use the average' and 'remove anything beyond three standard deviations'."
  },
  tradeoffs: [
    "Mean vs median: the mean adds up (total watch hours = mean × sessions), which finance needs; the median describes the typical user, which product needs. Report the one that answers the question, and both when they disagree",
    "Excluding outliers vs keeping them: exclusion fixes a summary but can hide a real problem (a buggy autoplay that never stops). Exclude with a written rule and report how many and how much",
    "Standard deviation vs IQR: SD feeds into most formulas (confidence intervals, z-scores), IQR survives dirty data. Use IQR to describe, SD when the data is clean and roughly symmetric",
    "One number vs a picture: a histogram or box plot takes space on a slide but prevents the 'typical user who does not exist' error. For executives, one number plus one small chart beats three numbers",
    "Precision vs honesty: 31.43 minutes looks precise but comes from 14 sessions with an uncertainty of about ±9 minutes. Round to what the sample supports (Module 1.2)"
  ],
  facts: {
    problem: "A raw column of thousands of numbers cannot be read. Summary statistics compress it into a few numbers and a picture, but the wrong summary compresses it into a lie.",
    useWhen: "Every dashboard tile, KPI definition, data quality check and first look at a new dataset. Especially for durations, money, counts and anything with a long tail.",
    avoidWhen: "Do not report a mean of skewed or contaminated data alone, do not call a single number 'typical' when the histogram has two humps, and do not exclude values without a written rule and a count.",
    numbers: "This scene: n = 15, mean 70.0 min, median 38 min, SD 150.4 min. After excluding one bot session: n = 14, mean 31.4, median 35.5, SD 17.9, IQR 29 min, completion 5 of 14 = 36%. Tukey fence 88.75 min. Max possible |z| for n = 15 is 3.61. E.G. the real week has about 18,400 sessions.",
    tools: "Python (pandas describe(), quantile(), NumPy), SQL (AVG, PERCENTILE_CONT, APPROX_PERCENTILE), Power BI and Fabric (MEDIAN, PERCENTILE.INC in DAX), Excel (MEDIAN, QUARTILE.INC), box plots and histograms in any of them.",
    failsHow: "A mean driven by bots or test accounts, a 'typical' value in the valley of a bimodal distribution, an early or self-selected sample, averages of averages across groups of different sizes, z-score rules that outliers mask, and false precision from tiny samples."
  },
  layers: { people: ["head", "notebook"], data: ["logs", "clean", "sorted"], centre: ["centre"], spread: ["spread", "shape", "outlier"], report: ["rate", "summary"] },
  seqOrder: ["head", "notebook", "logs", "clean", "sorted", "centre", "outlier", "spread", "shape", "rate", "summary"],
  zones: [
    { id: "pz", x: 12, y: 18, w: 128, h: 470, label: "PEOPLE", cls: "region" },
    { id: "dz", x: 160, y: 18, w: 170, h: 470, label: "DATA", cls: "az" },
    { id: "sz", x: 340, y: 18, w: 380, h: 470, label: "DESCRIBE", cls: "region" },
    { id: "rz", x: 730, y: 18, w: 138, h: 470, label: "REPORT", cls: "az" }
  ],
  nodes: [
    { id: "head", kind: "person", label: "Head of content", short: "Head", sub: "one question", x: 76, y: 110 },
    { id: "notebook", kind: "laptop", label: "Your notebook", short: "Notebook", sub: "Python / SQL", x: 76, y: 330 },
    { id: "logs", kind: "cylinder", label: "Playback sessions", short: "Sessions", sub: "18,400 in week 1", x: 245, y: 100 },
    { id: "clean", kind: "lens", label: "Check + clean", short: "Check", sub: "units, dupes, limits", x: 245, y: 270 },
    { id: "sorted", kind: "tray", label: "Sort + count", short: "Sorted", sub: "n, min, max", x: 245, y: 425 },
    { id: "centre", kind: "scale", label: "Centre", short: "Centre", sub: "mean, median", x: 420, y: 270 },
    { id: "outlier", kind: "lens", label: "Outliers", short: "Outliers", sub: "fences, z", x: 420, y: 100 },
    { id: "spread", kind: "chart", label: "Spread", short: "Spread", sub: "SD, IQR", x: 630, y: 100 },
    { id: "shape", kind: "chart", label: "Shape", short: "Shape", sub: "histogram", x: 630, y: 270 },
    { id: "rate", kind: "chip", label: "Completion rate", short: "Rate", sub: "share ≥ 90%", x: 630, y: 425 },
    { id: "summary", kind: "doc", label: "Summary", short: "Summary", sub: "2 lines + chart", x: 800, y: 270 }
  ],
  links: [
    { from: "head", to: "notebook" }, { from: "logs", to: "notebook" }, { from: "notebook", to: "clean" }, { from: "clean", to: "sorted" },
    { from: "sorted", to: "centre" }, { from: "centre", to: "outlier" }, { from: "outlier", to: "centre" }, { from: "centre", to: "spread" },
    { from: "spread", to: "shape" }, { from: "shape", to: "rate" }, { from: "rate", to: "summary" }, { from: "summary", to: "head" }
  ],
  infoAt: [14, 508],
  load: { min: 5, max: 1000000, start: 9, unit: "sessions in the sample" },
  loadModel: function (n, f) {
    var id = f.id, use = {};
    var sd = 17.9, moe = 1.96 * sd / Math.sqrt(n);                 /* margin of error for the mean, clean data */
    var head = "n = " + n.toLocaleString("en-IN") + " · MEAN ± " + (moe < 1 ? (Math.round(moe * 100) / 100) : Math.round(moe * 10) / 10) + " MIN (95%, SD 17.9)";
    use.centre = Math.min(1, moe / 12); use.spread = Math.min(1, moe / 15); use.rate = Math.min(1, 0.98 / Math.sqrt(n) / 0.3); use.clean = Math.min(1, n / 400000);
    if (id === "mean") { use.centre = 1; return { use: use, ok: false, line1: head + " · BOT INCLUDED",
      line2: "A bigger sample does not fix this. One 610-minute session per 15 moves the mean by about 39 minutes at any n; the fix is to look at the data, not to collect more." }; }
    if (id === "mask") { use.outlier = 1; return { use: use, ok: false, line1: head + " · Z-SCORE RULE MASKED",
      line2: "Two bots inflate the SD to 195 minutes, so neither reaches |z| > 3. IQR fences still catch both. More data does not help if the contamination rate stays the same." }; }
    if (id === "early") { use.clean = 1; return { use: use, ok: false, line1: "n = 5 · FIRST-HOUR FANS ONLY",
      line2: "The slider measures random noise. A biased sample has a different problem: the first five viewers were fans, so even 5,000 of them would still overstate completion." }; }
    return { use: use, ok: moe < 5, line1: head,
      line2: n < 30 ? "Small sample: the mean could easily be 9 minutes higher or lower. Report it rounded, with its range (Module 1.2)." :
        n < 2000 ? "Uncertainty shrinks with √n: four times the sessions halves the margin of error." :
        "With thousands of sessions random noise is negligible. The remaining risks are bias and contamination, which more data does not fix." };
  },
  steps: []
};
