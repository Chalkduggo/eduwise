/* ===== Applied Maths Module 1.1 steps 1-7 (part C). All numbers computed in Python 3.13 / NumPy ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  var RAW = "sorted watch minutes, episode 1 (47 min), 15 sessions\n 4   6   9  14  21  28  33  38  41  44  45  47  52  58  610";

  S.push({
    n: 1, from: "head", to: "notebook", type: "req", at: 0, ms: 60000, info: "'Is episode 1 holding people?' · dashboard tile says average watch time 70 min · episode is 47 min",
    caption: "The head of content asks whether episode 1 is holding viewers. The dashboard says the average session lasted 70 minutes, for an episode that runs 47.",
    why: "A summary number that is impossible on its face (people watching more than the whole episode) is the best clue you will ever get. Before any maths, ask: could this number be true?",
    deep: "Turn the question into something measurable before touching data. 'Holding people' could mean how long a typical viewer stays (a centre), how many finish (a proportion), or where they leave (a distribution over time, which becomes a retention curve in Module 4.3). Pick the measures now: typical watch time, the spread around it, and the completion rate, defined as watching at least 90 percent of the episode (42.3 minutes). A 70-minute average for a 47-minute episode is possible only with autoplay into episode 2 or with sessions that are not people. Both need checking.",
    say: "I first translate 'holding people' into measures, typical watch time, spread and completion rate, and sanity-check the number I was given against what is possible.",
    tip: "Sanity-check the number before the maths.",
    decode: {
      parts: [{ name: "Question", share: 50, fields: [
        f("In their words", "Is episode 1 holding people?", "Vague on purpose. Your job is to pick measures that answer it."),
        f("Measures", "typical watch time · spread · completion rate", "Centre, spread and a proportion. Shape will decide which centre.")
      ] }, { name: "Clue", share: 50, fields: [
        f("Dashboard", "average 70 min", "A mean, over all sessions, uncleaned."),
        f("Episode length", "47 min", "Upper limit for one episode. Autoplay can exceed it, but only so far."),
        f("Completion threshold", "≥ 42.3 min (90%)", "A business definition. Write it down before computing.", true)
      ] }],
      raw: "Dashboard tile · Byomkesh Returns · S1E1 · week 1\nAvg watch time  70 min\nSessions        18,400 (E.G.)\nDefinition      AVG(watch_minutes) over all sessions"
    }
  });

  S.push({
    n: 2, from: "logs", to: "notebook", type: "req", ms: 120000, info: "Pull sessions for S1E1, week 1 · 18,400 rows (E.G.) · random sample of 15 for a by-hand look",
    caption: "You pull the sessions behind the tile. To see the data with your own eyes, you also take a random sample of 15 sessions and look at every value.",
    why: "Summaries hide problems; raw values show them. A random sample you can read in one glance is the fastest data check there is, and it must be random, not the first 15 rows.",
    deep: "The first rows of a table are usually the earliest records, which are not representative: for a release, the first sessions are fans who were waiting for it (that is the 'first-hour sample' failure). A random sample (ORDER BY RANDOM() LIMIT 15, df.sample(15, random_state=7) or TABLESAMPLE) gives every session the same chance. Fifteen values is enough to spot gross problems such as wrong units, impossible values or duplicates, not enough to estimate precisely: the uncertainty of a 15-value mean is around ±9 minutes here (drag the Load slider).",
    say: "I look at a random sample of raw values before computing any summary, because the first rows are rarely representative.",
    tip: "Look at a random sample of raw values.",
    decode: {
      parts: [{ name: "Pull", share: 55, fields: [
        f("Rows", "18,400 sessions", "Week 1 of episode 1.", true),
        f("Sample", "15, random", "Every session equally likely. Not the first 15."),
        f("Column", "watch_minutes", "Minutes of playback per session. Check units next.")
      ] }, { name: "First impression", share: 45, fields: [
        f("Smallest", "4", "Someone left almost immediately."),
        f("Largest", "610", "More than 10 hours. 13 episodes' worth from a 47-minute episode.")
      ] }],
      raw: "SELECT watch_minutes FROM sessions\nWHERE title_id = 1 AND episode = 1 AND started_at >= '2026-11-13' AND started_at < '2026-11-20'\nORDER BY RANDOM() LIMIT 15;\n\n" + RAW
    }
  });

  S.push({
    n: 3, from: "notebook", to: "clean", type: "write", ms: 180000, info: "Checks: units minutes ✓ · duplicates 0 ✓ · negatives 0 ✓ · above physical limit: 1 (610 min) ⚑ flagged, not deleted",
    caption: "Before computing anything you run four checks: right units, no duplicates, no impossible negatives, and nothing beyond a sensible limit. One session, 610 minutes, is flagged.",
    why: "Most 'statistics' problems are data problems. A value is flagged when it breaks a rule you can state, and it stays flagged, not deleted, until you know what it is.",
    deep: "Units: if one app version logged seconds, its sessions would look 60 times longer; a quick check is the median by app version. Duplicates: the same session_id twice (retried uploads) double-counts time. Limits: a session cannot be negative, and longer than, say, three hours on a single episode with autoplay capped at three episodes needs an explanation. Flag, then investigate: the 610-minute session is on a smart TV, with zero seeks, no pauses and autoplay continuing for 13 episodes until the 'Are you still watching?' prompt was disabled by an old app version. That is not a viewer; it is a TV left on.",
    say: "I check units, duplicates and impossible values, and flag rather than delete until I can say what the odd value is.",
    tip: "Flag with a rule, investigate, then decide.",
    decode: {
      parts: [{ name: "Checks", share: 60, fields: [
        f("Units", "all minutes", "Median by app version agrees: no seconds hiding in there.", true),
        f("Duplicates", "0", "session_id unique."),
        f("Negative or zero", "0", ""),
        f("Above 3 h", "1 · 610 min", "Flagged for investigation.")
      ] }, { name: "The flagged session", share: 40, fields: [
        f("Device", "Smart TV, app v4.2", "An old version without the 'still watching?' prompt.", true),
        f("Behaviour", "0 seeks, 0 pauses, autoplay × 13", "Signature of an unattended screen, not a binge."),
        f("Verdict", "non-human session", "A different population, not an extreme viewer.")
      ] }],
      raw: "check            result\nunits            minutes (median by app version 31–37)\nduplicates       0\nnegative/zero    0\n> 180 min        1   session 7f3a… 610 min, TV, v4.2, seeks=0, pauses=0"
    }
  });

  S.push({
    n: 4, from: "clean", to: "sorted", type: "write", ms: 30000, info: "Sort · n = 15 · min 4 · max 610 · range 606 · total 1,050 min",
    caption: "Sorting the values is the single most useful thing you can do with a small sample. You can now see the minimum, the maximum, the middle, and the gap before 610.",
    why: "Sorted values are the raw material of the median, the quartiles and every percentile. They also show gaps and clumps that no single number will.",
    deep: "With n = 15 the middle value is the 8th (38 minutes). The range, max minus min, is 606 minutes, entirely determined by two values, which is why it is rarely reported alone. Notice the shape already: four sessions under 15 minutes, then a spread, then a clump between 41 and 58, then a huge gap to 610. Every summary that follows is a compression of this one line.",
    say: "I sort first: it gives me the median and quartiles directly and shows gaps and clumps.",
    tip: "Sort first: the data's shape in one line.",
    decode: {
      parts: [{ name: "Counts", share: 100, fields: [
        f("n", "15", ""),
        f("Min, max", "4, 610", "The range depends on just these two values."),
        f("Total", "1,050 minutes", "Sum of all 15. The mean is this divided by 15."),
        f("Gap", "58 → 610", "The biggest gap in the data, worth a sentence by itself.")
      ] }],
      raw: RAW + "\n position:  1   2   3   4   5   6   7   8   9  10  11  12  13  14   15\n                                     ^ median (8th of 15)"
    }
  });

  S.push({
    n: 5, from: "sorted", to: "centre", type: "write", ms: 20000, info: "Mean = 1,050 / 15 = 70.0 min · this is the dashboard's number",
    caption: "The mean is the total divided by the count: 1,050 minutes over 15 sessions is 70 minutes. That is exactly the dashboard number, so the tile is computing correctly. It is just answering the wrong question.",
    why: "The mean is what you get if everyone had the same value. One 610-minute session contributes 41 minutes to it on its own (610 / 15), so the mean describes the total, not the typical session.",
    deep: "The mean has a useful property: mean × n = total, so 70 minutes × 18,400 sessions is the total watch time the finance team sees. It also has a weakness: its breakdown point is zero, meaning one value can move it anywhere. Without the bot, the other 14 sessions total 440 minutes, mean 31.4. Whenever a mean changes a lot when you drop one value, that value deserves a look, and the mean on its own should not be called 'typical'.",
    say: "The mean equals the total divided by n, so it adds up nicely, but one extreme value can move it anywhere.",
    tip: "Mean: total ÷ n, pulled by extremes.",
    predict: { question: "The sorted values are 4, 6, 9, 14, 21, 28, 33, 38, 41, 44, 45, 47, 52, 58, 610. Which is larger, the mean or the median?",
      options: ["The median, because most values are below 50", "The mean, by a lot: the 610 pulls it far above the middle value", "About the same"], answer: 1,
      explain: "The median is the 8th value, 38. The mean is 70, nearly double, because the single 610 adds 41 minutes to the average on its own. A mean far above the median is the signature of right skew or an outlier." },
    decode: {
      parts: [{ name: "Mean", share: 60, fields: [
        f("Formula", "Σx / n", "Sum of values divided by how many."),
        f("Value", "1,050 / 15 = 70.0 min", "Matches the dashboard tile."),
        f("Bot's share", "610 / 15 ≈ 40.7 min", "Of the 70, about 41 comes from one session.")
      ] }, { name: "Use it for", share: 40, fields: [
        f("Totals", "mean × sessions = total minutes", "Why finance likes means."),
        f("Not for", "'the typical viewer'", "Not when the data is skewed or contaminated.")
      ] }],
      raw: "import numpy as np\nx = np.array([4,6,9,14,21,28,33,38,41,44,45,47,52,58,610])\nx.mean()      # 70.0\nx.sum()       # 1050"
    }
  });

  S.push({
    n: 6, from: "sorted", to: "centre", type: "write", ms: 10000, info: "Median = 8th of 15 sorted values = 38 min · mean is 1.8 × the median",
    caption: "The median is the middle value: half the sessions were shorter, half longer. Here it is 38 minutes, well under the episode length, and nowhere near 70.",
    why: "The median only cares about order, not about how extreme the extremes are. Replace 610 with 61,000 and the median stays 38. That robustness is why it describes the typical session.",
    deep: "For odd n the median is the value at position (n + 1) / 2; for even n it is the average of the two middle values (with the bot removed, n = 14, the median is (33 + 38) / 2 = 35.5). Its breakdown point is 50 percent. A mean much larger than the median (here 70 vs 38) says the data has a long right tail or outliers; for durations, incomes and popularity that is normal, which is why medians are the default for 'typical' in those domains. A compromise is the trimmed mean: drop the lowest and highest 10 percent (one value each here) and average the rest, 33.5 minutes.",
    say: "The median is robust: it describes the typical session even when extreme values exist. A mean far above the median signals skew or contamination.",
    tip: "Median: the middle, robust to extremes.",
    decode: {
      parts: [{ name: "Median", share: 60, fields: [
        f("Position", "(15 + 1) / 2 = 8th", "Odd n: one middle value."),
        f("Value", "38 min", "Half the sessions were shorter."),
        f("Robustness", "610 → 61,000 changes nothing", "Order, not size, matters.")
      ] }, { name: "Compare", share: 40, fields: [
        f("Mean / median", "70 / 38 ≈ 1.8", "A big ratio is a red flag."),
        f("10% trimmed mean", "33.5 min", "Drops 4 and 610, averages the middle 13.")
      ] }],
      raw: "np.median(x)                 # 38.0\nfrom scipy import stats\nstats.trim_mean(x, 0.1)      # 33.54 (drops 1 value at each end)"
    }
  });

  S.push({
    n: 7, from: "centre", to: "outlier", type: "write", ms: 120000, info: "Tukey fences: Q1 17.5, Q3 46, IQR 28.5 → upper fence 88.75 · 610 is outside · z = 3.59 (max possible for n = 15 is 3.61)",
    caption: "You test the 610 formally. With the interquartile range, anything above 88.75 minutes is an outlier, and 610 is far beyond. The z-score rule barely flags it, and you see why it is fragile.",
    why: "A rule you can state turns 'that looks odd' into a decision others can check. IQR fences are robust because the quartiles are not moved by the outlier; z-scores are not, because the outlier inflates the standard deviation it is measured against.",
    deep: "Quartiles with linear interpolation (pandas, NumPy, Excel QUARTILE.INC): Q1 = 17.5, Q3 = 46, IQR = 28.5. Tukey's fences: Q1 − 1.5·IQR = −25.25 and Q3 + 1.5·IQR = 88.75; 610 is outside, nothing else is. The z-score is (610 − 70.0) / 150.4 = 3.59, just over 3. But in a sample of n values the largest possible |z| is (n − 1)/√n, which is 3.61 for n = 15, so even the most extreme possible outlier barely passes, and with two bots in the data neither would (the 'Z-score masked' replay). After checking the session's behaviour (step 3) you exclude it as non-human, and record the rule: sessions over 180 minutes with no interaction are excluded; 1 of 15 here.",
    say: "I flag outliers with IQR fences because the z-score rule is masked by the outliers it is trying to find, and I exclude only with a written rule and a count.",
    tip: "IQR fences are robust; z-scores get masked.",
    predict: { question: "With all 15 values, does the common rule 'outlier if |z| > 3' flag the 610-minute session?",
      options: ["Yes, easily: it is ten times the median", "Only just: z ≈ 3.59, because the 610 itself inflates the SD to 150 minutes", "No, z-scores only work for normal data"], answer: 1,
      explain: "z = (610 − 70) / 150.4 = 3.59. The outlier pulls the mean up and inflates the SD, shrinking its own z-score. With 15 values, z can never exceed 3.61. Add a second bot and both fall below 3: masking. IQR fences do not have this problem." },
    decode: {
      parts: [{ name: "IQR fences", share: 55, fields: [
        f("Q1, Q3", "17.5, 46", "Linear interpolation, the pandas and Excel .INC default."),
        f("IQR", "28.5 min", "The middle half of sessions spans 28.5 minutes."),
        f("Fences", "−25.25 and 88.75", "Q1 − 1.5·IQR and Q3 + 1.5·IQR."),
        f("Outside", "610 only", "")
      ] }, { name: "z-score", share: 45, fields: [
        f("z of 610", "(610 − 70.0) / 150.4 = 3.59", "Measured against a mean and SD the outlier inflated."),
        f("Max possible z", "(n − 1)/√n = 3.61", "For n = 15. Small samples cannot produce big z-scores."),
        f("Decision", "exclude, as non-human", "Rule: > 180 min with no interaction. 1 of 15.")
      ] }],
      raw: "q1, q3 = np.percentile(x, [25, 75])   # 17.5, 46.0\niqr = q3 - q1                          # 28.5\nupper = q3 + 1.5 * iqr                 # 88.75\nx[x > upper]                           # [610]\nz = (x - x.mean()) / x.std(ddof=1)\nz.max()                                # 3.59"
    }
  });
})();
