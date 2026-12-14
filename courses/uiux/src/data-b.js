/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 25-minute lab",
  title: "How people use an interface",
  subtitle: "One manager, one question, one dashboard, traced from the goal in their head to the answer on screen",
  scenario: "Monday, 9:05. A regional sales manager opens Revenue Pulse, the company's sales dashboard (an example product), with one question: why is North revenue down this week? Follow that question as it moves from their head, through their eyes, their hand and the filter control, into the system and back to the screen as a chart they have to read and understand. Every step is one of the seven stages of action, and at every step something in the design either helps or gets in the way. The last step is your job as the UX person: you watched it happen, and you write down what you saw.",
  fits: "Module 1 is the lens every later module uses. Research (Modules 2 and 3) finds out what users' goals and mental models really are. Information architecture, flows, visual design and accessibility (4 to 7) are ways of narrowing the two gulfs you meet here: the gap between wanting something and knowing how to do it, and the gap between the screen changing and understanding what it means. Module 8 applies it all to dashboards and tables.",
  whyDefault: "UX is easiest to learn by watching one person try to do one thing. Every principle you will hear in interviews (affordance, signifier, feedback, mapping, mental model, Fitts, Hick, response-time limits) appears at a specific moment in this 24-second task, and each failure replay shows the same task going wrong when one of them is ignored.",
  goal: [
    "Explain Norman's seven stages of action and the gulfs of execution and evaluation, and place a usability problem on the right stage",
    "Tell an affordance from a signifier, and say what feedback a control owes the user and how fast (0.1 s, 1 s, 10 s)",
    "Use Fitts's law and Hick's law to argue, with rough numbers, why one layout is faster than another",
    "Observe someone doing a task and log what you saw as task success, time on task, errors and a severity, instead of opinions"
  ],
  essential: [
    ["Essential", "UX is the whole experience of getting a goal done; UI is the screens and controls it happens through"],
    ["Essential", "Seven stages: goal, plan, specify, perform, perceive, interpret, compare. Two gulfs: execution (how do I do it?) and evaluation (did it work?)"],
    ["Essential", "An affordance is what an object lets you do; a signifier is the visible clue that tells you so. Screens need signifiers"],
    ["Essential", "Every action needs feedback: about 0.1 s feels instant, about 1 s keeps the flow of thought, about 10 s is the limit of attention"],
    ["Essential", "Design for the user's mental model and words, not the database's: 'Region: North', not 'Sales Org: EMEA-N2'"],
    ["Good to know", "Fitts's law: bigger and closer targets are faster. Hick's law: more equally likely choices take longer, but only logarithmically"],
    ["Good to know", "Working memory holds about 4 chunks, so recognition beats recall: show options, do not make people remember them"],
    ["Optional now", "The formulas' constants: they vary by device and person, so use the laws for direction, not exact times"]
  ],
  preCheck: [
    { q: "A dashboard has a perfectly working filter, hidden behind a small funnel icon in the top-right corner. Most test users never find it. What is the problem called?",
      options: ["A bug in the filter", "A missing or weak signifier: the control can do the job, but nothing tells people it is there or what it does", "Users needing more training"], answer: 1,
      explain: "The function exists (the affordance), but its clue (the signifier) is too weak. If people cannot find a feature, for them it does not exist. Training is the last resort, not the first fix." },
    { q: "A user picks a filter and the numbers take 2 seconds to update, with nothing changing on screen meanwhile. What is the most likely result?",
      options: ["Nothing, 2 seconds is fast", "They click again, or read the old numbers thinking they are new", "They leave immediately"], answer: 1,
      explain: "Past about 1 second without feedback, people lose confidence that the system heard them. They repeat the action or, worse, read stale numbers as the answer. The fix is immediate feedback on the control plus a loading state where the data will change." },
    { q: "UX design is mainly about...",
      options: ["Making screens look attractive", "Helping people reach their goals with less effort and fewer mistakes, which includes looks but also flow, words, speed and accessibility", "Choosing colours and fonts"], answer: 1,
      explain: "Looks matter (attractive things are perceived as easier to use), but UX is judged by whether real people complete real tasks. A beautiful dashboard that gives a wrong answer is bad UX." }
  ],
  analogy: {
    text: "Using an interface is like finding your way through an unfamiliar train station to catch a train. You arrive with a goal (the 9:15 to Leeds). You look for signs (signifiers), choose a route (plan), walk to the platform (perform), and check the departure board to see if you are in the right place (perceive, interpret, compare). Good stations put big signs where your eyes already look, use words travellers use ('Platforms', not 'Zone C egress'), and update the board the moment something changes. Bad stations have a perfect train but signs that say nothing, so people miss it. The UX designer is the person who stands on the concourse watching where travellers hesitate, and moves the signs.",
    breaksWhen: "A station is used once by a stranger; software is often used daily by experts, who learn shortcuts and want density, not big signs everywhere. Good UX for a daily analyst tool is not the same as good UX for a first-time visitor, which is why research (Module 2) asks who the users are before designing. And a station cannot change its layout per traveller; software can, so personalisation and defaults matter too."
  },
  overview: {
    simple: "UX (user experience) is how it feels and how well it works when a person tries to get something done with a product. UI (user interface) is the part they see and touch: screens, buttons, filters, charts. In this module a sales manager wants one answer from a dashboard. You watch the question travel from their head to the screen and back: they look, find a control, use it, wait, read the result and decide whether they got their answer. Good design makes each of those moments easy: the right thing is easy to see, it is obvious what you can do, the screen responds at once, and the result is easy to understand. Your job is to notice where people hesitate or get it wrong, and fix the design, not the person.",
    detailed: "Don Norman's seven stages of action (The Design of Everyday Things, revised 2013) split every task into execution (goal, plan, specify, perform) and evaluation (perceive, interpret, compare). The gulf of execution is the gap between what the user wants and what the interface lets them see they can do; signifiers, good labels, mapping and constraints narrow it. The gulf of evaluation is the gap between the system's state and the user's understanding of it; feedback, clear visualisation and the user's own words narrow it. Timing has hard limits from human perception (Miller 1968, Card et al. 1991, popularised by Nielsen): about 0.1 s feels instant, so acknowledge every input that fast; about 1 s keeps the flow of thought, so beyond it show in-place loading; about 10 s is the limit of attention, so beyond it show progress and let people do something else. Fitts's law (MT = a + b·log2(D/W + 1)) says movement time grows with distance and shrinks with target size, so frequent controls should be big and near where the user already is. Hick's law (T = a + b·log2(n + 1)) says choosing among n equally likely options grows slowly with n, so a 6-item sorted list is fine, but visual search through 40 unsorted tiles is not a Hick's-law task: it grows roughly linearly. Working memory holds about 4 chunks (Cowan 2001), which is why recognition (showing options) beats recall (making people remember codes).",
    interview: "Interviewers want to hear that you think in tasks and evidence, not taste. Frame problems with the action cycle: 'Users fail here in the gulf of execution, they cannot see that the filter exists, so I would make the signifier stronger with a labelled control in the filter bar.' Separate affordance from signifier precisely (Norman's revised definition: affordance is the relationship between object and person; a signifier communicates it). Quote the response-time limits and what each one implies for loading states. Use Fitts and Hick as directional arguments, never as precise predictions. Name the trade-off for experts versus novices (density and shortcuts versus discoverability). Most of all, show method: 'I would watch five target users try this task, log success, time on task and errors, rate each problem's severity, and fix the worst first.' Strong candidates also say what they would not do: redesign the whole dashboard from opinion, or blame users with 'they need training'."
  },
  tradeoffs: [
    "Discoverability vs density: labelled controls are easy to find but take space; icon-only toolbars save space but hide features. Expert daily tools can lean dense, if the rarely used features are still findable",
    "Consistency vs local optimisation: following conventions (Jakob's law: users spend most of their time on other sites) beats a clever one-off control, even if the clever one tests slightly better in isolation",
    "Speed vs certainty: showing partial results fast (progressive loading) feels quicker but can mislead if stale and fresh numbers sit side by side without a clear loading state",
    "Simplicity vs power: hiding advanced options keeps the main path clean (progressive disclosure) but frustrates power users if the hidden path is too deep",
    "Designing for the average vs for edge users: designing for people with low vision, colour blindness or a small screen usually helps everyone, but costs time; accessibility is not optional in most markets"
  ],
  facts: {
    problem: "People fail to get what they came for, not because the feature is missing but because they cannot find it, do not understand it, get no sign it worked, or misread the result. UX design closes the gaps between intention, action and understanding.",
    useWhen: "Every product with users, and especially internal and data tools where people make decisions from what they read on screen. Use the action cycle whenever a user hesitates, repeats an action, or gives a wrong answer with confidence.",
    avoidWhen: "Do not redesign from personal taste or one loud stakeholder, do not judge a design by how it looks in a static mock-up, and do not treat 'users need training' as a fix for a design problem.",
    numbers: "Response limits about 0.1 s, 1 s, 10 s. First visual impressions form in roughly 50 ms (Lindgaard et al. 2006). Working memory about 4 chunks. WCAG AA contrast 4.5:1 for normal text, 3:1 for large text and UI parts. About 8% of men and 0.5% of women of Northern European descent have red-green colour vision deficiency. E.G. five users in a test round find most of the big problems in one task.",
    tools: "Paper sketches, Figma or Penpot for prototypes, Maze, Lookback or a simple screen recording for usability tests, analytics events (Amplitude, GA4, Power BI usage metrics), WebAIM contrast checker, Nielsen's 10 heuristics as a review checklist.",
    failsHow: "Icon-only or hidden controls, labels in database or org-chart language, no feedback during loading so people click twice or read stale data, meaning carried by colour alone, too many equal-weight tiles so nothing stands out, and tiny far-away targets for frequent actions."
  },
  layers: { user: ["user", "eye"], ui: ["screen", "control", "feedback", "chart"], system: ["app", "api", "wh"], research: ["research", "log"] },
  seqOrder: ["user", "eye", "screen", "control", "feedback", "chart", "app", "api", "wh", "research", "log"],
  zones: [
    { id: "headz", x: 12, y: 18, w: 136, h: 470, label: "USER'S HEAD", cls: "az" },
    { id: "uiz", x: 156, y: 18, w: 324, h: 470, label: "INTERFACE · WHAT THEY SEE", cls: "region" },
    { id: "sysz", x: 488, y: 18, w: 380, h: 300, label: "SYSTEM · BEHIND THE SCREEN", cls: "az" },
    { id: "resz", x: 648, y: 326, w: 220, h: 162, label: "RESEARCH · YOU", cls: "region" }
  ],
  nodes: [
    { id: "user", kind: "person", label: "Sales manager", short: "User", sub: "one question", x: 80, y: 120 },
    { id: "eye", kind: "lens", label: "Perception", short: "Eyes", sub: "eyes, attention", x: 80, y: 330 },
    { id: "screen", kind: "laptop", label: "Dashboard page", short: "Page", sub: "12 tiles", x: 238, y: 120 },
    { id: "control", kind: "chip", label: "Region filter", short: "Filter", sub: "160×36 px", x: 238, y: 360 },
    { id: "chart", kind: "chart", label: "Trend chart", short: "Chart", sub: "by channel", x: 400, y: 120 },
    { id: "feedback", kind: "tray", label: "Feedback layer", short: "Feedback", sub: "loading states", x: 400, y: 360 },
    { id: "app", kind: "gateway", label: "Front-end app", short: "App", sub: "state + URL", x: 570, y: 200 },
    { id: "api", kind: "cloud", label: "Metrics API", short: "API", sub: "p95 2.5 s", x: 770, y: 100 },
    { id: "wh", kind: "cylinder", label: "Warehouse", short: "Warehouse", sub: "fact_sales", x: 770, y: 245 },
    { id: "research", kind: "group", label: "UX researcher", short: "Researcher", sub: "you", x: 705, y: 400 },
    { id: "log", kind: "doc", label: "Usability log", short: "Log", sub: "time, errors", x: 818, y: 400 }
  ],
  links: [
    { from: "user", to: "screen" }, { from: "screen", to: "eye" }, { from: "eye", to: "user" }, { from: "user", to: "control" },
    { from: "control", to: "eye" }, { from: "control", to: "feedback" }, { from: "control", to: "app" }, { from: "app", to: "feedback" },
    { from: "app", to: "api" }, { from: "api", to: "wh" }, { from: "feedback", to: "chart" }, { from: "chart", to: "eye" },
    { from: "research", to: "log" }
  ],
  infoAt: [14, 508],
  load: { min: 1, max: 60, start: 61, unit: "equal-weight tiles on the dashboard" },
  loadModel: function (n, f) {
    var id = f.id, use = {}, fmt = window.COURSE.fmtDur;
    var find = (0.4 + 0.15 * n) * 1000;   /* E.G. serial visual search: about half the tiles checked at ~0.3 s each */
    use.eye = Math.min(1, n / 30); use.user = Math.min(1, n / 40); use.screen = Math.min(1, n / 36); use.chart = 0.3;
    var head = n + " TILES · E.G. ≈ " + fmt(find).toUpperCase() + " TO FIND THE RIGHT ONE";
    if (id === "icon") {
      use.control = 1;
      return { use: use, ok: false, line1: head + " · FILTER HIDDEN",
        line2: "The filter search adds E.G. 15 to 40 s on top, and more tiles make the hidden icon even harder to spot. Some users never find it." };
    }
    if (id === "nofeed") {
      use.feedback = 1;
      return { use: use, ok: false, line1: head + " · NO LOADING STATE",
        line2: "Tile count does not cause this one. With no feedback, every tile shows stale numbers for 1.8 s, and more tiles means more stale numbers to misread." };
    }
    if (id === "jargon") {
      use.control = 0.8;
      return { use: use, ok: false, line1: head + " · LABELS IN SYSTEM CODES",
        line2: "Recall instead of recognition: the user must remember that EMEA-N2 means North. One wrong guess and every number on screen answers the wrong question." };
    }
    if (id === "colour") {
      use.chart = 1;
      return { use: use, ok: false, line1: head + " · COLOUR-ONLY LEGEND",
        line2: "Finding the chart is fine; reading it is not. Red and green lines look alike to about 1 in 12 men and 1 in 200 women." };
    }
    return { use: use, ok: n <= 20, line1: head,
      line2: n <= 8 ? "E.G. easy: a few tiles with one clear headline number. The eye lands on the answer almost at once." :
        n <= 20 ? "E.G. fine: 12 tiles with a clear hierarchy (one big KPI, smaller supporting tiles) keeps search to a couple of seconds." :
        "Past about 20 equal-weight tiles the dashboard becomes a search task. Group tiles, give one a clear priority, or split it by audience (Module 8)." };
  },
  steps: []
};
