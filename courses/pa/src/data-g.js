/* ===== Module 1: compare tab, lab, quiz (part G) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function pct(v) { return (v > 0 ? "+" : "") + v + "%"; }
  M.compare = {
    bars: [
      { title: "How the reading changes with the method", sub: "Estimated lift in 7-day plays per user, percent, linear scale. E.G. illustrative numbers from the scene and the replays.",
        linear: { max: 5, ticks: ["0%", "+1%", "+2%", "+3%", "+4%", "+5%"], fmt: pct }, series: [["Estimated lift", "var(--c-req)"]],
        groups: [
          { label: "Healthy test, 14 days, CUPED", values: [1.8], notes: ["CI +0.9% to +2.7%"] },
          { label: "Same test, no CUPED", values: [1.8], notes: ["CI +0.7% to +2.9%: wider"] },
          { label: "Stopped on day 3 (peeking)", values: [3.1], notes: ["inflated by noise + novelty"] },
          { label: "Read despite SRM", values: [4.9], notes: ["survivorship illusion"] },
          { label: "Randomised by device", values: [0.7], notes: ["diluted, CI includes 0"] }
        ],
        note: "The same feature produces five different 'results' depending on design and discipline. Only the first is trustworthy." },
      { title: "Users needed per arm for different effects", sub: "Baseline 3.1 plays, sd 4.2, α 0.05, power 80%, log scale. E.G.",
        lo: 3, hi: 6, ticks: ["1K", "10K", "100K", "1M"], fmt: function (v) { return v >= 1000000 ? (Math.round(v / 100000) / 10) + "M" : Math.round(v / 1000) + "K"; }, series: [["Users per arm", "var(--c-write)"]],
        groups: [
          { label: "Detect +5%", values: [11500], notes: [""] },
          { label: "Detect +2% (our plan)", values: [72000], notes: ["≈ 1 week of 20% traffic"] },
          { label: "Detect +2% with CUPED (−38% variance)", values: [44600], notes: ["same precision, fewer users"] },
          { label: "Detect +1%", values: [288000], notes: ["4× the +2% test"] },
          { label: "Detect +0.5%", values: [1150000], notes: ["16× the +2% test"] }
        ],
        note: "Halving the effect you want to see quadruples the users you need. Variance reduction is the cheapest way to buy sensitivity." }
    ],
    grid: { title: "Which method for which product question", sub: "Best = usual first choice; Can = workable; · = poor fit. Typical, not absolute.",
      lab: { Y: "Best", S: "Can", P: "·" },
      layers: ["User-level A/B test", "Switchback / time-sliced test", "Geo or market test", "Before-and-after with controls (diff-in-diff)"],
      cols: ["Home screen layout", "Recommendation ranking", "Pricing change", "Big content launch", "Marketing campaign", "Server-side video quality"],
      cells: [
        ["Y", "Y", "S", "P", "P", "Y"],
        ["P", "S", "P", "P", "P", "Y"],
        ["S", "P", "Y", "S", "Y", "S"],
        ["P", "P", "S", "Y", "S", "P"]
      ],
      note: "When you cannot show different users different versions, or users affect each other, use designs that randomise time or geography, or careful quasi-experiments (Module 7)." },
    tables: [
      { title: "Reading a result, in order", head: ["Step", "Question", "If it fails"],
        rows: [
          ["1 SRM", "Is the split the size we designed?", "Stop. Find the cause, fix, rerun"],
          ["2 Data quality", "Are events flowing equally in both arms?", "Fix logging before reading"],
          ["3 Primary", "Lift and 95% CI at the planned horizon", "Not significant ≠ no effect: read the interval"],
          ["4 Guardrails", "Did anything important get worse?", "Partial ship, redesign or no ship"],
          ["5 Segments", "Only the pre-registered ones", "Unplanned ones are ideas, not evidence"]
        ] },
      { title: "Assignment vs exposure", head: ["", "Assignment", "Exposure"],
        rows: [
          ["When", "App start, flag evaluated", "Hero actually rendered"],
          ["Logged", "Optionally", "Always, identically in both arms"],
          ["Population", "Everyone eligible", "Those who could see the difference"],
          ["Analysing on it", "Dilutes the effect", "Sharper, still unbiased"]
        ] },
      { title: "p-value vs confidence interval", head: ["", "p-value", "Confidence interval"],
        rows: [
          ["Answers", "How surprising is this if there were no effect?", "Which effect sizes fit the data?"],
          ["Tells you size?", "No", "Yes, with a range"],
          ["For decisions", "Secondary", "Primary: compare the range with what is worth shipping"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · Analyse an A/B test in Python",
    time: "about 30 minutes · free · Python 3.10 or newer with numpy and scipy. The outputs below are from a real run (Python 3.13, numpy 2.5, scipy 1.18, November 2026); the script uses fixed seeds, so yours should match",
    intro: "You will run a small analysis of a simulated autoplay test: deterministic assignment, an SRM check, the lift with a confidence interval, CUPED, and one early look. Then you break the split on purpose. The script is in the project Library at pa-explorer/lab1/ab_lab.py; its key parts are shown below.",
    steps: [
      { t: "1 · Set up and run",
        body: "Create a virtual environment, install two libraries, and run the script. It simulates 240,000 users with a true effect of +1.8%.",
        code: "python -m venv .venv\n# Windows: .venv\\Scripts\\activate     macOS/Linux: source .venv/bin/activate\npip install numpy scipy\npython ab_lab.py",
        out: "u0000042 bucket: 9730 and again: 9730\n\nusers  control=120,192  treatment=119,808\nSRM check: chi2=0.61  p=0.433  -> OK",
        fix: "ModuleNotFoundError: the virtual environment is not active, or pip installed into another Python.\nThe script takes about 10 seconds: hashing 240,000 IDs is the slow part." },
      { t: "2 · Read the assignment and SRM code",
        body: "Assignment is a salted SHA-256 hash. Run it twice for the same user: same bucket. The SRM check is one chi-square test on the two group sizes.",
        code: "def bucket(user_id, salt=\"autoplay-preview-v2\"):\n    h = hashlib.sha256(f\"{salt}:{user_id}\".encode()).hexdigest()\n    return int(h[:8], 16) % 10_000\n\nvariant = np.array([1 if bucket(u) >= 5_000 else 0 for u in users])\nchi2, p_srm = stats.chisquare([len(c), len(t)])",
        out: "u0000042 bucket: 9730 and again: 9730\nSRM check: chi2=0.61  p=0.433  -> OK",
        fix: "Try a different salt, for example 'autoplay-preview-v3': every user's bucket changes, which is why a restarted test gets a fresh salt." },
      { t: "3 · Lift, confidence interval and p-value",
        body: "The plain comparison: difference in mean plays per user, a 95% interval from the standard error, and Welch's t-test.",
        code: "diff = t.mean() - c.mean()\nse = np.sqrt(t.var(ddof=1) / len(t) + c.var(ddof=1) / len(c))\nlo, hi = diff - 1.96 * se, diff + 1.96 * se\np = stats.ttest_ind(t, c, equal_var=False).pvalue",
        out: "mean plays/user  control=3.090  treatment=3.132\nlift +1.37%  95% CI [+0.46%, +2.27%]  p=0.0031",
        fix: "Notice the estimate (+1.37%) is not exactly the true +1.8%: that is sampling noise, and the true value sits inside the interval." },
      { t: "4 · CUPED",
        body: "Adjust each user's outcome by their pre-experiment plays. The estimate moves closer to the truth and the interval shrinks.",
        code: "theta = np.cov(during, pre)[0, 1] / pre.var(ddof=1)\nadj = during - theta * (pre - pre.mean())\n# then the same mean/se/CI on adj",
        out: "CUPED theta=0.609  variance cut 52%\nlift +1.73%  95% CI [+1.10%, +2.36%]",
        fix: "The variance cut depends on how well past behaviour predicts the future. Real engagement metrics typically give 20 to 50%." },
      { t: "5 · An early look",
        body: "The last block analyses a random fifth of users, as if you had looked early. One look is borderline; many looks would make a false 'win' likely.",
        code: "idx = rng.choice(N_USERS, N_USERS // 5, replace=False)\npv = stats.ttest_ind(during[idx][variant[idx] == 1],\n                     during[idx][variant[idx] == 0], equal_var=False).pvalue",
        out: "early look with 48,000 users: p=0.048  (one look; repeated looks inflate false positives)",
        fix: "Change the seed in default_rng(42) to 1, 2, 3… and rerun: the early p-value jumps around far more than the full-sample one." },
      { t: "6 · Break the split (SRM)",
        body: "Simulate a crash that loses 4% of treatment users before exposure is logged. Replace the line that defines c and t with these two lines, and run again.",
        code: "keep = (variant == 0) | (rng.random(N_USERS) > 0.04)   # treatment loses 4% of exposures\nc, t = during[keep & (variant == 0)], during[keep & (variant == 1)]",
        out: "users  control=120,192  treatment=115,052\nSRM check: chi2=112.31  p=0.000  -> STOP: SRM",
        fix: "The script still prints a lift after the STOP line. In real life you would not read it. Put the original line back afterwards." }
    ],
    done: "Send me in chat: your SRM line and lift line from step 1 and 3, the CUPED interval, and the SRM numbers from step 6 with one sentence on why you would not read the lift. Then try the quiz."
  };

  M.quiz = {
    pass: 4,
    items: [
      { q: "Why is a randomised A/B test better than comparing plays before and after a launch?",
        options: ["It has more data", "Both groups experience the same outside events, so the difference is caused by the change", "It is faster"], answer: 1,
        explain: "Randomisation at the same time removes the effect of hits, holidays and campaigns from the comparison." },
      { q: "How should a user-level experiment assign variants?",
        options: ["Random draw on every app open", "Hash of an experiment salt plus the user ID", "By device ID"], answer: 1,
        explain: "A salted hash of the user ID is deterministic and consistent across sessions and devices." },
      { q: "Control has 119,412 users and treatment 112,240 on a 50/50 design. What do you do first?",
        options: ["Read the primary metric", "Treat it as a sample ratio mismatch: stop and find the cause", "Remove random control users to balance"], answer: 1,
        explain: "That gap is far beyond chance (p near zero). The groups are no longer comparable." },
      { q: "On day 3 of a 14-day test p = 0.03. What is right?",
        options: ["Ship now", "Wait for the planned end, or use a sequential method built for early looks", "Restart the test"], answer: 1,
        explain: "Repeated looks inflate false positives; early estimates are noisy and novelty-heavy." },
      { q: "A result is not significant, with a 95% CI of −1% to +3%. What can you say?",
        options: ["The feature has no effect", "The test could not tell; effects up to about +3% (or down to −1%) remain possible", "The feature is harmful"], answer: 1,
        explain: "Not significant means not detected. The interval shows what is still possible: here the test was too small to decide." }
    ]
  };
})();
