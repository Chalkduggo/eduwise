/* ===== Applied Maths Module 1.1 steps 8-13 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  var CLEAN = "clean sample, n = 14 (bot excluded)\n 4   6   9  14  21  28  33  38  41  44  45  47  52  58";

  S.push({
    n: 8, from: "outlier", to: "centre", type: "write", ms: 30000, info: "Recompute without the bot · n = 14 · mean 70.0 → 31.4 · median 38 → 35.5",
    caption: "With the non-human session excluded, the mean drops from 70 to 31.4 minutes. The median barely moves, from 38 to 35.5. That difference in behaviour is the whole point of robust statistics.",
    why: "When removing one value changes the mean by more than half and the median by a few percent, the median was telling the truth all along. Now mean and median roughly agree, which is a sign the remaining data is not dominated by extremes.",
    deep: "Clean sample: 440 minutes over 14 sessions, mean 31.43. n is even, so the median is the average of the 7th and 8th values, (33 + 38) / 2 = 35.5. The mean is now slightly below the median, a hint of the shape you will see in step 10: a group of very short sessions pulls the mean down. Keep both numbers. For the slide, round sensibly: 'about 31 minutes on average, median 35', because with 14 sessions the mean is uncertain by roughly ±9 minutes (Module 1.2 shows where that comes from).",
    say: "After excluding the documented outlier, mean and median agree closely; the median hardly moved, which is why I trust it on dirty data.",
    tip: "Robust numbers barely move when you clean.",
    decode: {
      parts: [{ name: "Before → after", share: 100, fields: [
        f("n", "15 → 14", "One session excluded, by a written rule."),
        f("Mean", "70.0 → 31.4 min", "Moved by 55 percent."),
        f("Median", "38 → 35.5 min", "Moved by 7 percent."),
        f("Total minutes", "1,050 → 440", "The bot was 58 percent of all watch time in the sample.")
      ] }],
      raw: CLEAN + "\n\nc = x[x <= 180]\nc.mean()      # 31.43\nnp.median(c)  # 35.5"
    }
  });

  S.push({
    n: 9, from: "centre", to: "spread", type: "write", ms: 30000, info: "Spread · SD 150.4 → 17.9 min · IQR 15.75 to 44.75 = 29 min · middle half of viewers spent 16 to 45 min",
    caption: "Now the spread. The standard deviation collapses from 150 to 18 minutes without the bot. The interquartile range says the middle half of viewers watched between about 16 and 45 minutes.",
    why: "A centre without a spread is half a description. The IQR is the easiest spread to explain to anyone: 'half of viewers watched between 16 and 45 minutes'.",
    deep: "Sample standard deviation s = sqrt(Σ(x − x̄)² / (n − 1)): the typical distance from the mean, in the data's own units. It is sensitive to outliers for the same reason the mean is, but squared, so even more: one bot multiplied it by 8. The IQR (Q3 − Q1) uses only the middle half and is robust. Percentile methods differ: NumPy's default and Excel QUARTILE.INC give Q1 15.75 and Q3 44.75; the 'exclusive' method (Excel QUARTILE.EXC, Python statistics.quantiles default) gives 12.75 and 45.5. With thousands of sessions the difference vanishes; with 14 it is visible, so say which method you used if two reports disagree. The 90th percentile, 50.5 minutes, is a useful extra: the top tenth of viewers watched past the end into autoplay.",
    say: "I report spread with every centre, IQR for describing because it is robust and easy to explain, SD when the data is clean and I need it for further calculations.",
    tip: "Every centre needs a spread.",
    decode: {
      parts: [{ name: "Standard deviation", share: 45, fields: [
        f("With bot", "150.4 min", "Larger than every real session. Meaningless as 'typical distance'."),
        f("Clean", "17.9 min", "Typical distance from the 31.4 mean.")
      ] }, { name: "Percentiles (clean)", share: 55, fields: [
        f("Q1 (25th)", "15.75 min", "Linear method. Exclusive method gives 12.75."),
        f("Q3 (75th)", "44.75 min", "Exclusive method gives 45.5."),
        f("IQR", "29 min", "Middle half of viewers."),
        f("P90", "50.5 min", "Top tenth watched past the 47-minute end.")
      ] }],
      raw: "c.std(ddof=1)                       # 17.93  (n - 1: sample SD)\nnp.percentile(c, [25, 50, 75, 90])  # [15.75, 35.5, 44.75, 50.5]\nimport statistics as st\nst.quantiles(c, n=4)                # [12.75, 35.5, 45.5]  'exclusive' method"
    }
  });

  S.push({
    n: 10, from: "spread", to: "shape", type: "write", ms: 60000, info: "Histogram, 10-min bins: 3 · 1 · 2 · 2 · 4 · 2 · two humps: early leavers (< 15 min) and finishers (40 to 60 min)",
    caption: "A histogram shows two groups: a cluster who left within the first 15 minutes, and a cluster who watched to the end or beyond. The mean of 31 minutes sits in between, where few viewers actually are.",
    why: "When data has two humps, no single centre describes 'the typical viewer'. The useful description is the two groups and how big each is, and the useful question is why the first group left.",
    deep: "Counts per 10-minute bin: 0–10: 3, 10–20: 1, 20–30: 2, 30–40: 2, 40–50: 4, 50–60: 2. Skewness of the clean data is about −0.25, close to zero, yet the data is clearly not 'normal': a single skewness number cannot see bimodality, which is another reason to plot. Bimodal watch-time data usually means two populations or two experiences: people who sampled the cold open and left, and people who were hooked. In product terms, the action is in the first group: which minute did they leave at, and is it the same minute? That leads to drop-off curves (survival curves), which Module 4.3 turns into areas and lifetime values.",
    say: "I plot the distribution; with two humps I describe the two groups instead of a single 'typical' value, and ask what separates them.",
    tip: "Two humps: describe the groups, not an average.",
    predict: { question: "The clean mean is 31.4 minutes. Is 'the typical viewer watched about half an hour' a fair summary?",
      options: ["Yes, that is what the mean means", "No: the histogram shows two groups, early leavers and finishers, and few viewers are near 31 minutes", "Only if you use the median instead"], answer: 1,
      explain: "Only 2 of 14 sessions fall between 30 and 40 minutes. Most people either left within 15 minutes or watched to the end. Both mean and median land in the valley between the humps, so neither describes a real viewer. Say: 'About 3 in 10 left in the first 15 minutes; about 4 in 10 watched to the end.'" },
    decode: {
      parts: [{ name: "Histogram (clean)", share: 65, fields: [
        f("0–10 min", "3 ▇▇▇", "Left almost at once."),
        f("10–20", "1 ▇", ""),
        f("20–30", "2 ▇▇", ""),
        f("30–40", "2 ▇▇", "The 'average' lives here, with only 2 viewers."),
        f("40–50", "4 ▇▇▇▇", "Finished the episode."),
        f("50–60", "2 ▇▇", "Into episode 2 by autoplay.")
      ] }, { name: "Shape words", share: 35, fields: [
        f("Skewness", "−0.25", "Near zero, but misleading: bimodal data can be 'unskewed'."),
        f("Description", "bimodal: early leavers vs finishers", "This sentence is the finding.")
      ] }],
      raw: "counts, edges = np.histogram(c, bins=range(0, 70, 10))\n# counts: [3 1 2 2 4 2]\n# 0-10  ###\n# 10-20 #\n# 20-30 ##\n# 30-40 ##\n# 40-50 ####\n# 50-60 ##"
    }
  });

  S.push({
    n: 11, from: "shape", to: "rate", type: "write", ms: 30000, info: "Completion = sessions ≥ 42.3 min (90% of 47) = 5 of 14 = 36% · early exit (< 15 min) = 4 of 14 = 29%",
    caption: "You turn the shape into two rates a content team can act on: 36 percent completed the episode, and 29 percent left within 15 minutes.",
    why: "A proportion is just the mean of a yes/no column, so it is as easy to compute as an average and much easier to understand. For a decision, 'one in three finished' beats any minute count.",
    deep: "Create an indicator: completed = 1 if watch_minutes ≥ 42.3, else 0. Its mean is the completion rate: (0+0+0+0+0+0+0+0+0+1+1+1+1+1) / 14 = 5/14 = 0.357. The same trick gives the early-exit rate (4/14 = 0.286). Because a rate is a mean, Module 1.2's standard error applies: for p = 0.36 and n = 14 it is sqrt(p(1 − p)/n) ≈ 0.13, so the honest range is very wide until you use all 18,400 sessions, where it shrinks to about ±0.7 percentage points. Thresholds are business definitions: write them next to the number (90 percent of runtime is common, but some teams use credits start time instead).",
    say: "I convert the distribution into rates with written definitions, completion and early exit, because a proportion is a mean of a 0/1 column and is easy to act on.",
    tip: "A rate is the mean of a 0/1 column.",
    decode: {
      parts: [{ name: "Completion", share: 55, fields: [
        f("Definition", "watch_minutes ≥ 42.3 (90% of 47)", "Write it on the slide.", true),
        f("Indicator", "0 ×9, 1 ×5", "One 0/1 per session."),
        f("Rate", "5 / 14 = 36%", "Mean of the indicator.")
      ] }, { name: "Early exit", share: 45, fields: [
        f("Definition", "watch_minutes < 15", "The first-group size.", true),
        f("Rate", "4 / 14 = 29%", "Where the content team should look."),
        f("Uncertainty at n = 14", "≈ ±25 points (95%)", "Huge. Use the full 18,400 sessions before deciding.")
      ] }],
      raw: "completed = (c >= 0.9 * 47).astype(int)   # [0 0 0 0 0 0 0 0 0 1 1 1 1 1]\ncompleted.mean()                          # 0.357\n(c < 15).mean()                           # 0.286"
    }
  });

  S.push({
    n: 12, from: "rate", to: "summary", type: "write", ms: 300000, info: "Write it up · median 35 min (IQR 16–45) · 36% completed · 29% left in 15 min · 1 bot session excluded (58% of sample minutes) · tile definition to fix",
    caption: "You write a two-line summary with one small chart, and a note explaining why it disagrees with the dashboard.",
    why: "The maths is only useful if the reader can repeat it correctly. A good summary states the centre with its spread, the rates that matter, what was excluded and why, and how big the sample was.",
    deep: "Structure: one line answer, one line evidence, one line caveat. Answer: 'Episode 1 is not holding a large share of viewers: about one in three finishes, and three in ten leave within 15 minutes.' Evidence: median watch time 35 minutes (middle half 16 to 45), shown as a histogram with the two humps. Caveat: 'Excludes unattended-TV sessions (over 3 hours with no interaction, about 1 in 15 sessions in a random sample, 58 percent of its minutes). The dashboard's 70-minute average includes them; I have raised a ticket to change the tile to median and completion rate.' Then rerun on all 18,400 sessions before the final number goes out: the sample was for seeing, the full data is for deciding.",
    say: "I summarise with centre plus spread, the decision rates, the exclusion rule with counts, and the sample size, then rerun on the full data before it goes out.",
    tip: "Answer, evidence, caveat.",
    decode: {
      parts: [{ name: "Summary", share: 70, fields: [
        f("Answer", "About 1 in 3 finish; 3 in 10 leave within 15 min", "The decision-ready line."),
        f("Centre + spread", "median 35 min, middle half 16–45", "Robust, easy to repeat."),
        f("Excluded", "unattended-TV sessions (> 3 h, no interaction)", "Rule, count and share stated."),
        f("Next", "rerun on all 18,400 sessions", "15 values were for looking, not deciding.")
      ] }, { name: "Dashboard fix", share: 30, fields: [
        f("Tile", "AVG → median + completion rate", "Plus a bot filter in the model.")
      ] }],
      raw: "S1E1 · week 1 · Byomkesh Returns\nAbout 1 in 3 viewers finish episode 1 (36%); 3 in 10 leave within 15 minutes (29%).\nMedian watch time 35 min (middle half 16–45 min). Two groups: early leavers and finishers.\nNote: excludes unattended-TV sessions (>3 h, no interaction). The 70-min dashboard average includes them.\nRandom sample n = 14 after exclusion; full-week rerun (18,400 sessions) follows."
    }
  });

  S.push({
    n: 13, from: "summary", to: "head", type: "hit", ms: 600000, info: "Decision: not a hit yet · team reviews the first 15 minutes (cold open) · dashboard tile changed to median + completion",
    caption: "The head of content reads the two lines and decides: the episode is not the hit the dashboard suggested, and the first 15 minutes need work. The dashboard is fixed so nobody repeats the mistake.",
    why: "Good description changed the decision: a 70-minute 'hit' became a show losing three in ten viewers in its opening. The maths was simple; the judgement about which numbers to report was the work.",
    deep: "Two follow-ups come naturally from the shape. First, where exactly do early leavers drop? A minute-by-minute retention curve (percentage still watching at each minute) shows whether it is one scene, which Module 4.3 treats as a curve whose area is total watch time. Second, is the early-exit rate higher than other Bengali thrillers? That needs a comparison of two rates with uncertainty: Modules 1.2 and 1.3. The dashboard fix is a data-governance win too: a metric definition (median, bot filter, completion threshold) that is written down and reused.",
    say: "Choosing the right summary turned a false hit into a clear action, and the metric definition is now fixed for everyone.",
    tip: "Right summary, different decision.",
    decode: {
      parts: [{ name: "Decision", share: 60, fields: [
        f("Verdict", "Not holding viewers yet", "Opposite of the dashboard's story."),
        f("Action", "Review the cold open (first 15 min)", "Where the early-leaver group exits."),
        f("Metric fix", "median + completion rate, bots excluded", "Written definition, reused everywhere.")
      ] }, { name: "Next questions", share: 40, fields: [
        f("Where do they leave?", "minute-by-minute retention curve", "Module 4.3."),
        f("Is 29% unusual?", "compare with other thrillers, with uncertainty", "Modules 1.2 and 1.3.")
      ] }],
      raw: "Action log\n- Content: review cold open of S1E1 (owner: series producer)\n- Analytics: retention curve by minute for S1E1 vs genre median\n- Data: tile 'Avg watch time' → 'Median watch time' + 'Completion rate'; exclude sessions >180 min with 0 interactions"
    }
  });
})();
