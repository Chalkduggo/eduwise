/* ===== Applied Maths Module 1.1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1;

  M.failures = [
    { id: "none", label: "Healthy (look, flag, describe, summarise)", note: "" },
    { id: "mean", label: "Report the dashboard mean without looking", killNodes: ["clean", "outlier"],
      note: "Same data, but under time pressure you skip the checks and the plot, and report the mean the dashboard already shows. Watch where the story goes.",
      fix: "Fix: never report a mean of durations, money or counts without looking at the sorted values or a histogram first. Compare mean and median: if the mean is far above the median, find out why before reporting either. Define the metric with an exclusion rule (unattended sessions) and report median plus completion rate.",
      patch: {
        3: { type: "fail", ms: 0, info: "Checks skipped · no units, duplicate or limit checks · the 610-minute session is not flagged",
             caption: "You skip the checks. Nothing flags the 610-minute session, so from here on it is treated as a real viewer.",
             why: "Every later number inherits whatever the checks would have caught. Skipping them saves three minutes and costs the decision." },
        6: null, 7: null, 8: null,
        9: { type: "fail", ms: 10000, info: "SD = 150.4 min · 'viewing varies a lot'",
             caption: "You note a standard deviation of 150 minutes and write that 'viewing varies a lot'. The SD is larger than any real session.",
             why: "An SD bigger than every real value is a sign of contamination, not of variety." },
        10: null,
        11: { type: "fail", ms: 20000, info: "Completion with the bot = 6 of 15 = 40% · close enough, nobody questions it",
              caption: "The completion rate comes out at 40 percent instead of 36, because the bot counts as a finisher. On its own this error is small, which is why it survives.",
              why: "Rates are more robust than means to a single extreme value, but they still count non-humans as humans." },
        12: { type: "fail", ms: 60000, info: "Summary: 'Average watch time 70 min, longer than the episode. Viewers are binge-watching.'",
              caption: "Your summary says viewers watch 70 minutes on average, more than the episode length, so they must be binge-watching into episode 2.",
              why: "A story invented to explain a number that should have been questioned. The impossible-looking number was the clue, and the story buried it." },
        13: { type: "fail", ms: 600000, info: "Decision: 'It's a hit' · extra marketing spend approved · cold-open problem not seen",
              caption: "The head of content calls it a hit and approves extra marketing. The real problem, three in ten leaving in the first 15 minutes, is never seen.",
              why: "A wrong summary does not just give a wrong number; it hides the real finding and spends money in the wrong place." }
      } },
    { id: "mask", label: "Two bots: the z-score rule is masked", killNodes: ["outlier"],
      note: "This time the random sample has 16 sessions, and two of them are unattended TVs (610 and 590 minutes). You use the popular rule 'outlier if |z| > 3' instead of looking.",
      fix: "Fix: use a robust rule, Tukey's IQR fences (here the upper fence is 91.75 minutes and catches both), or a robust z-score based on the median and the median absolute deviation. Better still, combine a statistical rule with a behavioural one (no interaction for hours) and look at the sorted values.",
      patch: {
        4: { type: "write", ms: 30000, info: "Sort · n = 16 · … 52, 58, 590, 610 · total 1,640 min",
             caption: "Sorted, the two unattended sessions sit together at the end: 590 and 610 minutes.", why: "Two extreme values protect each other from a rule based on the mean and SD." },
        5: { type: "fail", ms: 20000, info: "Mean = 1,640 / 16 = 102.5 min", caption: "The mean is now 102.5 minutes, more than twice the episode.", why: "Two contaminated values out of 16 dominate the mean." },
        6: { type: "write", ms: 10000, info: "Median = (38 + 41) / 2 = 39.5 min", caption: "The median, 39.5, is still sensible.", why: "Robust statistics keep working when a few values are wrong." },
        7: { type: "fail", ms: 60000, info: "z-scores: 610 → 2.60, 590 → 2.50 · SD inflated to 195 min · rule |z| > 3 flags nothing",
             caption: "With an SD inflated to 195 minutes, neither bot reaches a z-score of 3. The rule says there are no outliers.",
             why: "Masking: the outliers inflate the mean and standard deviation that the z-score is measured against, so they hide each other." },
        8: { type: "fail", ms: 10000, info: "Nothing excluded · mean stays 102.5 min", caption: "Since the rule found nothing, nothing is excluded.", why: "A rule that cannot fail is not a check." },
        9: { type: "fail", ms: 10000, info: "SD 195 min · IQR 19.25–48.25 (fence 91.75 would have caught both)", caption: "The spread numbers come out huge, but the IQR fence, had you used it, sits at 91.75 minutes and catches both bots.", why: "Quartiles barely notice the bots, so fences built from them work." },
        12: { type: "fail", ms: 60000, info: "Summary: 'Average 102 min, no outliers detected (|z| > 3)'", caption: "The summary claims no outliers were found, which sounds rigorous and is wrong.", why: "Citing a method that cannot work in this situation gives false confidence." },
        13: { type: "fail", ms: 600000, info: "Decision: 'Strong engagement' · cold-open problem not seen", caption: "The decision follows the inflated number.", why: "Same outcome as reporting the raw mean, with more maths on the slide." }
      } },
    { id: "early", label: "First-hour sample: only the fans", killNodes: ["logs"],
      note: "Instead of a random sample, you take the first 15 rows of the table: sessions from the first hour after release. Five of them are complete, and they are all superfans who were waiting for the show.",
      fix: "Fix: sample randomly from the whole period you want to describe (ORDER BY RANDOM(), df.sample, TABLESAMPLE), or better, compute on all rows and use samples only to look. Ask who could possibly be in your data and who could not: this is sampling bias, and more rows from the same first hour would not fix it (Module 1.2).",
      patch: {
        2: { type: "fail", ms: 60000, info: "Pull the first rows (earliest sessions) · 5 complete sessions from the first hour after release",
             caption: "You take the first rows of the table: the earliest sessions, from the first hour after release. These are the people who set reminders for the show.",
             why: "The first rows are not random. Early viewers of a release are fans, the people least likely to leave early." },
        3: { type: "write", ms: 60000, info: "Checks pass · units, duplicates, limits all fine", caption: "Every data check passes. Nothing is wrong with these rows, only with which rows they are.", why: "Data quality checks cannot detect a biased sample." },
        4: { type: "write", ms: 10000, info: "Sort · n = 5 · 44, 45, 47, 52, 58", caption: "Five values, all between 44 and 58 minutes.", why: "A tight, tidy sample looks trustworthy, which is the trap." },
        5: { type: "fail", ms: 10000, info: "Mean 49.2 min", caption: "The mean is 49.2 minutes, longer than the episode.", why: "Correctly computed from the wrong people." },
        6: { type: "fail", ms: 10000, info: "Median 47 min", caption: "The median is 47: the typical viewer finished.", why: "Robust statistics are robust to outliers, not to biased samples." },
        7: null, 8: null,
        9: { type: "fail", ms: 10000, info: "SD 5.8 min · 'viewers behave very consistently'", caption: "A tiny standard deviation suggests everyone behaves alike.", why: "Low spread here comes from selecting one kind of viewer." },
        10: { type: "fail", ms: 10000, info: "One hump at 40 to 60 min · the early-leaver group is invisible", caption: "The histogram shows a single group of finishers. The early leavers are simply not in the data.", why: "You cannot see a group your sample never included." },
        11: { type: "fail", ms: 10000, info: "Completion 5 of 5 = 100%", caption: "Completion comes out at 100 percent.", why: "A perfect score from a self-selected group is a sign of bias, not of success." },
        12: { type: "fail", ms: 60000, info: "Summary: 'Everyone finishes episode 1'", caption: "The summary says everyone finishes.", why: "The conclusion is about fans, stated as if it were about all viewers." },
        13: { type: "fail", ms: 600000, info: "Decision: 'Perfect episode, no changes' · cold-open problem not seen", caption: "No changes are made to an episode that loses three in ten viewers in its first 15 minutes.", why: "Who is in the data decides the answer before any maths runs." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Session watch minutes for a 30-minute comedy episode: 2, 3, 5, 18, 26, 28, 29, 30, 31, 33. Compute the mean and the median, and say which better describes a typical session and why.",
      hint1: "Sort first (they already are). n = 10 is even.", hint2: "Total = 205.",
      solution: "Mean = 205 / 10 = 20.5 minutes. Median = (26 + 28) / 2 = 27 minutes. The three very short sessions (2, 3, 5) pull the mean down. Neither is fully 'typical': this looks like two groups (quick exits and finishers), so the best summary is 'three in ten left within 5 minutes; the rest watched 18 to 33 minutes, median 29 among them'.",
      why: "Mean vs median differences point you at the shape; the shape decides the summary." },
    { level: "Easy", task: "For the same 10 values, compute Q1, Q3 and the IQR with linear interpolation (NumPy default), and the upper and lower Tukey fences. Is anything an outlier?",
      hint1: "Linear method: position = 1 + (n − 1)·p. For Q1, 1 + 9 × 0.25 = 3.25: a quarter of the way from the 3rd value to the 4th.", hint2: "Q3 position = 1 + 9 × 0.75 = 7.75.",
      solution: "Q1 = 5 + 0.25 × (18 − 5) = 8.25. Q3 = 29 + 0.75 × (30 − 29) = 29.75. IQR = 21.5. Fences: 8.25 − 32.25 = −24 and 29.75 + 32.25 = 62. Nothing is outside: the short sessions are a real group, not outliers.",
      why: "Unusual is not the same as an outlier. A group of short sessions is a finding, not noise." },
    { level: "Medium", task: "Average order value by city on a dashboard: Kolkata ₹420 (12,000 orders), Siliguri ₹610 (300 orders), Durgapur ₹580 (500 orders). A colleague reports the 'average across cities' as (420 + 610 + 580) / 3 = ₹537. What is wrong, and what is the right overall average?",
      hint1: "Each city's average is based on a very different number of orders.", hint2: "Total revenue = Σ (average × orders).",
      solution: "An average of averages gives each city equal weight, regardless of size. The overall average order value is total revenue / total orders = (420×12,000 + 610×300 + 580×500) / 12,800 = (50,40,000 + 1,83,000 + 2,90,000) / 12,800 = 55,13,000 / 12,800 ≈ ₹431. The colleague's ₹537 overstates it by about 25 percent, because the two small cities have higher averages.",
      why: "Averages of averages are one of the most common dashboard errors. Weight by size, or compute from the raw rows." },
    { level: "Interview", task: "Interviewer: 'Average session length went up 20 percent this week. What would you check before celebrating?'",
      hint1: "Think centre, spread, shape, outliers and sample.", hint2: "What could raise a mean without any viewer watching longer?",
      solution: "I would check whether the median moved too, or only the mean: if only the mean, a few very long sessions are driving it, for example bots, a TV app bug, or a long live event. I would look at the distribution and the top percentiles, check for a change in tracking (a new app version logging differently, a heartbeat change), and check the mix: did a new segment, such as a new device or a sports event, change who is in the data? Then I would compare like with like, for example the same titles or the same cohort, before calling it real engagement.",
      why: "The interviewer is checking that you question a mean before explaining it: outliers, instrumentation, and mix." },
    { level: "Debug", task: "A notebook reports: 'Median watch time 0.6 minutes, mean 35 minutes.' The PM says that cannot be right. Find two plausible causes and how you would test each.",
      hint1: "A median of 0.6 means more than half the rows are under a minute.", hint2: "Think units and what counts as a session.",
      solution: "Cause 1: mixed units: one platform logs seconds or hours, or a column is in hours for some rows (0.6 hours = 36 minutes). Test: median by platform or app version. Cause 2: the table includes non-sessions, such as trailer autoplays or zero-second 'session start' heartbeats, which make most rows tiny. Test: distribution of the shortest rows by event type, and filter to sessions with playback over a few seconds. Either way, fix the definition before reporting any centre.",
      why: "When mean and median disagree wildly, suspect the data before the distribution." },
    { level: "Mini-project", task: "Mini-project 1 · Pick one duration or money metric you report at work (watch time, session length, revenue per user). On real data (or 1,000 rows of it), produce: n, mean, median, SD, IQR, P90, a histogram, the Tukey fences with a count of values outside them, and a two-line summary with an exclusion rule if you need one. Paste the numbers and the two lines to me.",
      hint1: "pandas: df[col].describe(percentiles=[.25,.5,.75,.9]) gives most of it in one line.", hint2: "Then compare: is the dashboard showing the mean or the median? Should it?",
      solution: "A strong answer states the metric's definition, shows that mean and median differ (and why), names the shape, counts values outside the fences and says what they are, and ends with a summary a director could repeat. Bonus: a recommendation for how the dashboard tile should be defined.",
      why: "This turns the module into an improvement to a metric you own." }
  ];

  M.mistakes = [
    { m: "Reporting a mean of durations, money or counts without looking at the distribution.", fix: "Sort or plot first; compare mean and median; report the median and a spread for 'typical'." },
    { m: "Calling the mean 'the typical user' when the histogram has two humps.", fix: "Describe the groups and their sizes instead." },
    { m: "Removing outliers with |z| > 3.", fix: "Use IQR fences or a robust z-score, plus a behavioural rule; look at the values." },
    { m: "Deleting odd values without a written rule.", fix: "Flag, investigate, exclude by a stated rule, and report how many and how much." },
    { m: "Averaging averages across groups of different sizes.", fix: "Weight by size, or compute from the raw rows." },
    { m: "Taking the first rows as a sample.", fix: "Sample randomly from the period you care about, or use all rows." },
    { m: "Reporting a centre without a spread.", fix: "Pair every mean with an SD, every median with an IQR." },
    { m: "False precision: 31.43 minutes from 14 values.", fix: "Round to what the sample supports, and give a range (Module 1.2)." }
  ];

  M.daily = [
    { p: "A Power BI tile shows 'Avg watch time' and stakeholders quote it as the typical viewer.", fix: "Add a median and a completion rate, filter non-human sessions in the model, and put the definition in the tile's tooltip." },
    { p: "Two teams report different 'median' watch times for the same title.", fix: "Check the percentile method (PERCENTILE.INC vs EXC, PERCENTILE_CONT vs DISC), the exclusion rules and the date window. With big n, a method difference is small; a definition difference is not." },
    { p: "A weekly KPI jumps and someone asks for an explanation by 5 pm.", fix: "Compare mean vs median and the top percentiles first: a jump only in the mean usually means a few extreme rows, often a tracking or bot issue." }
  ];

  M.spoken60 = "When I describe a metric I give four things: centre, spread, shape and anything odd. I look at the distribution first, sorted values or a histogram, because one number can hide almost anything. For durations and money I usually report the median with the interquartile range, because they are robust: a single bot session can move the mean anywhere but barely moves the median. If the mean is far above the median, I find out why before reporting either. If the histogram has two humps, like viewers who leave in the first minutes and viewers who finish, I describe the two groups rather than an average that describes nobody, and I turn that into rates such as completion and early exit, which are just means of yes or no columns. For outliers I use IQR fences, not the three-standard-deviation rule, because outliers inflate the standard deviation and mask each other. I only exclude values with a written rule and I report how many. And I always ask who is in the sample, because no statistic fixes a biased one.";

  M.interview = [
    { q: "When would you use the median instead of the mean?",
      a: "When the data is skewed or may contain extreme or contaminated values and I want to describe a typical case: durations, income, order values, house prices, latencies. The median is robust, its breakdown point is 50 percent, while one extreme value can move the mean anywhere. I use the mean when I need things to add up, since mean times count equals the total, for example total watch hours for finance, or when the data is roughly symmetric and clean. Often I report both, because the gap between them is itself information about skew or outliers.",
      followUp: "Why do latency dashboards use p95 or p99 rather than the mean? (Because users feel the slow tail, and the mean hides it. Percentiles describe the experience of the worst-served users.)",
      trap: "Trap: 'The median is always better.' It is not additive, and for symmetric clean data the mean is more efficient." },
    { q: "How do you identify outliers, and what do you do with them?",
      a: "First I look at the sorted values or a plot. For a rule, I use Tukey's IQR fences, below Q1 minus 1.5 IQR or above Q3 plus 1.5 IQR, or a robust z-score using the median and MAD, because the classic z-score uses the mean and standard deviation, which the outliers themselves inflate. Then I investigate: an outlier is either an error, a different population like bots or test accounts, or a real and important extreme. I exclude only errors and other populations, with a written rule and a count, and I keep real extremes, possibly reporting them separately.",
      followUp: "What is masking? (When several outliers inflate the mean and SD so much that none of them looks extreme by a z-score rule.)",
      trap: "Trap: 'Remove anything beyond three standard deviations.' Fragile in small or contaminated samples." },
    { q: "What does the standard deviation tell you, and why divide by n − 1?",
      a: "It is the typical distance of values from their mean, in the same units as the data: a watch-time SD of 18 minutes says sessions typically differ from the average by about that much. For a sample, we divide by n minus 1 because the deviations are measured from the sample's own mean, which is fitted to the same data and so sits closer to the values than the true population mean would; dividing by n would systematically underestimate the variance. With large n the difference is negligible.",
      followUp: "Would you report the SD of a skewed variable like watch time? (I would prefer the IQR or percentiles for describing it, and keep the SD for calculations like standard errors.)" },
    { q: "Average session length is up 20 percent week on week. How do you investigate?",
      a: "Check whether the median and percentiles moved or only the mean. If only the mean, look at the top of the distribution for new extreme sessions: bots, an app bug, a long live event. Check instrumentation changes, such as an app release changing how sessions end. Check mix: a new device, a new market or a hit title can change who is in the data without anyone watching longer. Then compare like with like, the same cohort or same titles, before calling it an engagement gain.",
      followUp: "What if the median also rose 20 percent? (Then it is broad-based; next I would segment by device, title and cohort to find where it came from.)" },
    { q: "What is wrong with averaging averages?",
      a: "It gives each group equal weight regardless of its size. Averaging the order values of a big city and two small towns treats 300 orders like 12,000. The correct overall average is the total divided by the total count, or equivalently a weighted average with weights equal to group sizes. It can also flip comparisons between groups, which leads to Simpson's paradox in Module 1.4.",
      followUp: "When is an unweighted average of group averages what you want? (When the question is about groups, for example 'how does the typical store perform', not about all customers.)" }
  ];
})();
