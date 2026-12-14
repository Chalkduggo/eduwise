/* ===== BEHAVIOURAL INTERVIEW COURSE: config, roadmap, Module 1 core (part A) ===== */
(function () {
  function fmt(v) {
    v = v || 0;
    if (v === 0) return "0 s";
    if (v < 60000) return Math.round(v / 1000) + " s";
    if (v < 3600000) return (Math.round(v / 6000) / 10) + " min";
    if (v < 86400000) return (Math.round(v / 360000) / 10) + " h";
    return (Math.round(v / 8640000) / 10) + " days";
  }
  function clock(v) { v = Math.round((v || 0) / 1000); if (v >= 3600) return fmt(v * 1000); return Math.floor(v / 60) + ":" + String(v % 60).padStart(2, "0"); }
  window.COURSE = {
    title: "Behavioural and Leadership Interviews",
    current: "m1",
    storeKey: "behavx-",
    types: { req: "Question / probe", resp: "Part of your answer", write: "Evidence written down", hit: "Strong signal", fail: "Weak or missing signal" },
    fmtDur: fmt,
    fmtAt: function (v) { return "min " + clock(v); },
    layers: [["all", "All"], ["panel", "Interviewer"], ["head", "Your prep"], ["answer", "Your answer"], ["score", "Scoring"]],
    groups: [["all", "All"], ["core", "Core"], ["lead", "Leadership themes"], ["people", "People leadership"], ["company", "Company styles"], ["story", "Your narrative"], ["final", "Mock loop"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score, your teach-back and your Lab 1 answer (text and timings) in chat, then say \"next module\". I will score your answer the way a panel would.",
    searchHint: "No match. Try STAR, competency, rubric, signal, probe, ownership, result, learning, story bank, bar raiser or debrief.",
    roadmap: [
      { id: "m1", n: "1", title: "Anatomy of a behavioural answer", group: "core", gist: "One question in a GCC analytics-manager interview, traced from the competency the interviewer is scoring, through your story choice and STAR-L structure, follow-up probes, the scorecard and the debrief", status: "active" },
      { id: "m2", n: "2", title: "Build your story bank", group: "core", gist: "Mine your career for 10 to 12 stories, map each to competencies, quantify results, and keep one page you revise before every interview" },
      { id: "m3", n: "3", title: "Influence and stakeholder management", group: "lead", gist: "Persuading without authority, managing up, saying no to senior people, data-led persuasion, pre-wiring" },
      { id: "m4", n: "4", title: "Conflict, failure and feedback", group: "lead", gist: "The hard questions: a time you failed, disagreed with your manager, got tough feedback, or a project went wrong, answered with ownership and no blame" },
      { id: "m5", n: "5", title: "Ambiguity, prioritisation and decisions", group: "lead", gist: "Unclear problems, competing deadlines, deciding with incomplete data, trade-offs you made and what they cost" },
      { id: "m6", n: "6", title: "Leading people", group: "people", gist: "Hiring, coaching, delegating, underperformers, growing a team, building culture in a remote or GCC setting" },
      { id: "m7", n: "7", title: "Company styles: Amazon, Big 4, GCCs and AI companies", group: "company", gist: "Leadership principles and bar raisers, Big 4 competency frameworks, GCC global-team questions, AI-company culture and mission questions" },
      { id: "m8", n: "8", title: "Your career narrative", group: "story", gist: "Tell me about yourself, why this role, why now, why leaving, gaps and pivots, questions to ask them, salary conversations" },
      { id: "m9", n: "9", title: "Senior and executive rounds", group: "story", gist: "Hiring-manager and director rounds, strategy-flavoured behavioural questions, presence, brevity and handling pushback" },
      { id: "m10", n: "10", title: "Mock loop and debrief", group: "final", gist: "A full four-round mock, scored with real rubrics, then a gap plan for your weakest competencies" }
    ],
    tracker: {
      rows: [
        ["Course", "Behavioural and leadership interviews · 10 modules · started 21 Nov 2026"],
        ["Angle", "Analytics-manager and leadership rounds at GCCs, Big 4 and AI companies, using your own OTT and data stories"],
        ["Now", "Module 1 · Anatomy of a behavioural answer"],
        ["Modules done", "0 of 10"],
        ["Hands-on", "0 of 1 · Lab 1: write, time and self-score one real answer"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz and Lab 1 answer set the baseline."],
      note: "Updated after every module from your actual answers. I score your stories with the same rubric the module shows."
    },
    modules: {}
  };
})();

window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 30 minutes plus a 30-minute lab",
  title: "Anatomy of a behavioural answer",
  subtitle: "One question, 'tell me about a time you influenced a senior leader without authority', from the interviewer's rubric to the hire decision",
  scenario: "Tuesday, 15:00. A video round for Analytics Manager at a global capability centre in Bengaluru. The hiring manager asks: 'Tell me about a time you had to change a senior stakeholder's decision when you had no authority over them.' Follow the question from the competency hidden behind it, into your story bank, through a two-minute STAR-L answer, two follow-up probes, the interviewer's notes and scores, and into the debrief where the hire decision is made from evidence, not impressions.",
  fits: "Module 1 shows how every behavioural answer is built and scored. Module 2 builds the story bank you draw from at step 3. Modules 3 to 6 are the competency themes behind the questions. Module 7 tunes the same structure for Amazon, Big 4, GCCs and AI companies. Modules 8 and 9 are the narrative and senior rounds. Module 10 is a full mock loop scored like step 11.",
  whyDefault: "Behavioural rounds feel like conversations but are measured like tests. The interviewer is collecting evidence for specific competencies and writing it down. If you can see the rubric and the scorecard, you can give them exactly the evidence they need, in the time they have.",
  goal: [
    "Explain what a behavioural interview measures (past behaviour as evidence of competencies) and how a rubric and scorecard turn answers into a decision",
    "Structure any answer as STAR-L (situation, task, action, result, learning) with most of the time on your own actions",
    "Pick the right story for a question by reading the competency behind it, and survive follow-up probes on it",
    "Spot and fix the common failures: 'we' instead of 'I', rambling context, no result, hypothetical answers"
  ],
  essential: [
    ["Essential", "Behavioural questions ask about the past because past behaviour is the best available evidence of future behaviour"],
    ["Essential", "Every question maps to a competency and a rubric. The interviewer writes down evidence, then scores it"],
    ["Essential", "STAR-L: brief situation and task (about 20%), detailed actions (about 50%), measurable result (about 15%), learning (about 10%)"],
    ["Essential", "Say 'I' for what you did. 'We' hides your contribution and is scored as weak ownership"],
    ["Essential", "Results need numbers or a clear before-and-after. 'It went well' is not evidence"],
    ["Good to know", "Follow-up probes test whether the story is real and yours: details, trade-offs, what others thought, what you would change"],
    ["Good to know", "Aim for about 2 minutes, then stop and let them probe"],
    ["Optional now", "Company-specific frameworks (Amazon leadership principles, Big 4 competency models) come in Module 7"]
  ],
  preCheck: [
    { q: "An interviewer asks 'Tell me about a time you disagreed with your manager.' What are they mainly trying to find out?",
      options: ["Whether you have ever disagreed", "How you handle disagreement: do you raise it respectfully with evidence, listen, commit once decided, and keep the relationship", "Whether your manager was wrong"], answer: 1,
      explain: "The question is a container for a competency: here, courage plus collaboration and judgement. The story is evidence for that, not the point itself." },
    { q: "Which answer opening is strongest?",
      options: ["'In my team we always try to collaborate...'", "'At my last company, I owned content analytics. The head of content planned to cancel two shows; I believed she was using the wrong metric.'", "'I would first try to understand the stakeholder...'"], answer: 1,
      explain: "Specific, past, first person, and it sets up a conflict in two sentences. The first is a general claim; the third is hypothetical." },
    { q: "Roughly how long should a single behavioural answer be before you pause?",
      options: ["20 seconds", "About 2 minutes", "6 to 8 minutes, to cover everything"], answer: 1,
      explain: "Long enough for situation, actions and result with numbers; short enough to leave time for probes and more questions. Interviewers usually have 4 to 6 questions in 45 minutes." }
  ],
  analogy: {
    text: "A behavioural interview is like a court hearing where you are your own witness. The judge (interviewer) has a list of charges to prove, the competencies. Your stories are exhibits. A good exhibit is specific (date, place, who), first-hand ('I did', not 'we heard'), and shows a clear outcome. The judge writes down only what you can show, and cross-examination (the follow-up probes) tests whether your exhibit holds up. Afterwards a panel reviews the written evidence, not their memory of how confident you sounded.",
    breaksWhen: "A court is adversarial; an interview is not. The interviewer wants you to succeed and will often help with probes. And unlike a court, you choose which exhibits to bring: the biggest lever is preparing the right stories in advance, not performing well under questioning."
  },
  overview: {
    simple: "Behavioural interviews ask you to describe real situations from your past: a conflict, a failure, a time you led or persuaded someone. The interviewer is not judging the story's drama but looking for specific skills, such as influencing people, owning problems or making decisions with data. They have a list of what good looks like and take notes on what you say. A good answer quickly sets the scene, spends most of the time on what you personally did and why, ends with a result you can measure, and says what you learned. Then they ask follow-up questions to test the details. Later the interviewers compare notes and decide.",
    detailed: "Structured behavioural interviewing assigns each question to a competency (here, influencing without authority / stakeholder management) with a rubric of observable signals: understands the stakeholder's goals, uses evidence, adapts approach, manages risk, achieves an outcome, takes ownership, reflects. Interviewers record verbatim notes, then rate each competency (commonly a 1 to 4 scale from strong no to strong yes) only from evidence. Answers are structured as STAR-L: Situation (context in one or two sentences), Task (your responsibility and the problem), Action (what you did, step by step, with reasons), Result (measurable outcome and impact), Learning (what you would repeat or change). Follow-up probes ('What did she push back on?', 'What would you do differently?', 'What did you personally build?') test depth, ownership and honesty. In the debrief, interviewers share evidence per competency; a hire decision needs enough positive evidence across competencies and no serious red flags. Some companies add a bar raiser or calibrator to keep standards consistent.",
    interview: "Treat each question as a request for evidence on a named competency. Before answering, take two seconds to name the competency to yourself and pick the story with the clearest evidence for it, not the most impressive project. Signpost: 'The situation was... my task was... I did three things... the result was... what I learned...'. Keep context to about 20 seconds, actions to about a minute, and give the result with numbers. Use 'I' for your actions and name others' roles fairly. End crisply and invite probes. In senior and GCC rounds, show scope (stakeholders across countries, budgets, team size) and judgement (trade-offs you chose and why). Never invent or inflate: probes find the edges of made-up stories within two questions."
  },
  tradeoffs: [
    "Impressive vs relevant story: the biggest project is often a weaker answer than a smaller story with clear personal evidence for the asked competency",
    "Detail vs time: more detail is more convincing but costs questions; give enough to be credible, then let probes pull more",
    "'I' vs fairness to the team: claim your actions precisely while naming others' roles, so you sound both accountable and collaborative",
    "Polish vs authenticity: rehearsed structure helps; memorised scripts sound flat and break under probes",
    "Success vs failure stories: failure stories show self-awareness and learning, but need a real lesson and evidence you applied it"
  ],
  facts: {
    problem: "Interviewers must predict how you will behave at work from a 45-minute conversation. Structured behavioural questions and rubrics turn your stories into comparable evidence, so hiring is fairer and less dependent on charm.",
    useWhen: "Every interview loop at GCCs, Big 4, product companies and AI companies has behavioural or leadership questions, often a dedicated round with the hiring manager or a senior leader.",
    avoidWhen: "Do not answer hypothetically ('I would...') when asked about the past, do not tell a team story without your part, do not use a story you cannot discuss in detail, and do not exaggerate.",
    numbers: "E.G. 4 to 6 questions in a 45-minute round; about 2 minutes per first answer; 1 to 3 probes each; scores on a 1 to 4 scale per competency; 8 to 12 prepared stories cover most questions. Spoken English averages roughly 130 to 160 words per minute.",
    tools: "A story bank (one page or spreadsheet), the STAR-L structure, the company's published values or leadership principles, a phone recorder and timer for practice, a mock partner, and your own work metrics to quantify results.",
    failsHow: "'We' with no 'I', two minutes of context and no result, vague outcomes, hypothetical answers, stories that collapse under probes, blaming others, and choosing a story that does not match the competency."
  },
  layers: { panel: ["interviewer", "rubric", "probe"], head: ["you", "bank"], answer: ["sit", "act", "res", "learn"], score: ["score", "debrief"] },
  seqOrder: ["interviewer", "rubric", "you", "bank", "sit", "act", "probe", "res", "learn", "score", "debrief"],
  zones: [
    { id: "panz", x: 12, y: 18, w: 190, h: 300, label: "INTERVIEWER", cls: "az" },
    { id: "headz", x: 210, y: 18, w: 170, h: 470, label: "YOUR PREP", cls: "region" },
    { id: "ansz", x: 388, y: 18, w: 480, h: 300, label: "YOUR ANSWER · STAR-L", cls: "az" },
    { id: "scz", x: 12, y: 326, w: 190, h: 162, label: "SCORING", cls: "region" },
    { id: "debz", x: 388, y: 326, w: 480, h: 162, label: "DEBRIEF · AFTER THE ROUND", cls: "region" }
  ],
  nodes: [
    { id: "interviewer", kind: "group", label: "Hiring manager", short: "Interviewer", sub: "45-min round", x: 105, y: 110 },
    { id: "rubric", kind: "doc", label: "Competency rubric", short: "Rubric", sub: "influence · L4", x: 60, y: 245 },
    { id: "probe", kind: "chip", label: "Follow-up probes", short: "Probes", sub: "depth + ownership", x: 160, y: 245 },
    { id: "you", kind: "person", label: "You", short: "You", sub: "analytics manager", x: 295, y: 110 },
    { id: "bank", kind: "lake", label: "Story bank", short: "Stories", sub: "10 stories", x: 295, y: 330 },
    { id: "sit", kind: "doc", label: "Situation + task", short: "S + T", sub: "≈ 20%", x: 470, y: 110 },
    { id: "act", kind: "gateway", label: "Actions (I)", short: "Actions", sub: "≈ 50%", x: 620, y: 110 },
    { id: "res", kind: "chart", label: "Result", short: "Result", sub: "numbers", x: 770, y: 110 },
    { id: "learn", kind: "lens", label: "Learning", short: "Learning", sub: "≈ 10%", x: 770, y: 250 },
    { id: "score", kind: "scale", label: "Scorecard", short: "Score", sub: "1-4 per skill", x: 105, y: 415 },
    { id: "debrief", kind: "tray", label: "Debrief + decision", short: "Debrief", sub: "evidence only", x: 620, y: 415 }
  ],
  links: [
    { from: "interviewer", to: "you" }, { from: "interviewer", to: "rubric" }, { from: "you", to: "bank" }, { from: "bank", to: "sit" },
    { from: "sit", to: "act" }, { from: "act", to: "res" }, { from: "res", to: "learn" }, { from: "probe", to: "you" },
    { from: "interviewer", to: "probe" }, { from: "rubric", to: "score" }, { from: "score", to: "debrief" }, { from: "learn", to: "interviewer" }
  ],
  infoAt: [14, 508],
  load: { min: 30, max: 480, start: 58, unit: "seconds for your first answer" },
  loadModel: function (n, f) {
    var id = f.id, use = {}, ctx = Math.min(1.2, n / 300);
    use.sit = id === "ramble" ? 1.1 : Math.min(1, 0.2 + n / 900);
    use.act = n < 60 ? 0.2 : Math.min(1, n / 200);
    use.interviewer = Math.min(1.2, Math.max(0.15, (n - 60) / 240));   /* attention and time used */
    use.probe = n < 90 ? 0.9 : Math.max(0.2, 1 - n / 300);
    use.res = n < 60 ? 0.1 : 0.5;
    var qs = Math.max(1, Math.min(7, Math.floor(2700 / (n + 150))));
    var head = Math.floor(n / 60) + " MIN " + (n % 60) + " S · ≈ " + Math.round(n * 2.4) + " WORDS · ROOM FOR ≈ " + qs + " QUESTIONS IN 45 MIN";
    if (id === "we") { use.act = 0.1;
      return { use: use, ok: false, line1: head + " · 'WE' ANSWER", line2: "Length does not fix it: whatever the time, the interviewer cannot write down what you personally did." }; }
    if (id === "ramble") { use.res = null;
      return { use: use, ok: false, line1: head + " · CONTEXT-HEAVY", line2: "Most of the time goes to background. Results arrive late or never, and the interviewer cuts in before the evidence." }; }
    if (id === "hypo") { use.res = null;
      return { use: use, ok: false, line1: head + " · HYPOTHETICAL", line2: "'I would...' gives a plan, not evidence. Score: insufficient data, at any length." }; }
    return { use: use, ok: n >= 75 && n <= 180, line1: head,
      line2: n < 75 ? "Too short: no room for actions and a result. The interviewer must drag every detail out with probes." :
        n <= 180 ? "E.G. right zone: enough detail to be credible, short enough for probes and 5 or 6 questions in the round." :
        "Too long: attention fades after about 2 to 3 minutes, and the round now has room for only " + qs + " questions." };
  },
  steps: []
};
