/* ===== BEHAVIOURAL MODULE 1: glossary, flashcards, wrap-up, compare, lab, quiz (part D) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  M.glossary = [
    { term: "Behavioural question", plain: "A question that asks for a real example from your past, such as 'Tell me about a time when...'.", formal: "Structured interview item based on the idea that past behaviour in similar situations predicts future behaviour.", example: "'Change a senior stakeholder's decision without authority' (step 1)." },
    { term: "Competency", plain: "A skill or quality the company wants, such as influence, ownership or judgement.", formal: "A defined, observable capability that interviewers score against a rubric.", example: "Influence, in step 2." },
    { term: "Signal", plain: "A piece of evidence in your answer that shows the competency.", formal: "An observable behaviour listed in the rubric as indicating strong or weak performance.", example: "'Learned her goal' is a signal for influence (step 5)." },
    { term: "Rubric", plain: "The interviewer's private guide: what to listen for and how to score it.", formal: "A behaviourally anchored scale describing evidence at each score level.", example: "The interviewer's guide in step 2." },
    { term: "Scorecard", plain: "The form where the interviewer writes evidence and a score for each competency.", formal: "A structured record that separates evidence from judgement and feeds the hiring debrief.", example: "Influence 4 of 4, six of seven signals (step 10)." },
    { term: "STAR-L", plain: "A five-part answer: Situation, Task, Action, Result, Learning.", formal: "STAR with an added Learning step that shows reflection and growth.", example: "Steps 4 to 7." },
    { term: "Story bank", plain: "A small set of real stories you prepared in advance, each tagged with the competencies it can prove.", formal: "A reusable inventory of 10 to 12 examples mapped to common competencies.", example: "Step 3: three candidates, one chosen." },
    { term: "Probe", plain: "A follow-up question that tests whether your story is real and whether you understand it.", formal: "An interviewer prompt that digs into detail, motive, alternatives or evidence.", example: "'What was her strongest objection?' (step 8)." },
    { term: "'I' vs 'we'", plain: "Saying who did what. 'We' hides your part; the interviewer can only score what you did.", formal: "Attribution of actions to the candidate versus the team.", example: "The 'we' failure replay." },
    { term: "Result", plain: "What changed because of your actions, with a number or a clear before and after.", formal: "Measurable outcome attributable to the candidate's actions.", example: "One show renewed; retention added to the greenlight scorecard (step 6)." },
    { term: "Debrief", plain: "The meeting where interviewers share scores and evidence and decide.", formal: "A structured review where decisions rest on recorded evidence, not impressions.", example: "Step 11." },
    { term: "Hypothetical answer", plain: "Saying what you would do instead of what you did.", formal: "A response that offers intent rather than evidence; typically scored as no evidence.", example: "The 'hypo' failure replay." }
  ];
  M.flashcards = [
    { q: "What does a behavioural interview measure?", a: "Competencies, using real past behaviour as evidence, scored against a rubric." },
    { q: "Expand STAR-L.", a: "Situation, Task, Action, Result, Learning." },
    { q: "Where should most of your two minutes go?", a: "On your Actions (about 60 to 70 percent), in first person." },
    { q: "Why is 'we' risky?", a: "The interviewer can only score what you personally did. Say 'I' for your actions and name others by role." },
    { q: "What do you do in the first 3 seconds of the question?", a: "Pause, name the competency behind it, and pick the best-fitting story from your bank." },
    { q: "How long should situation and task take?", a: "Two sentences, under about 30 seconds." },
    { q: "What makes a good result?", a: "A number or clear before and after, plus what it changed for others." },
    { q: "What is a probe and how do you survive it?", a: "A follow-up that tests depth. Know your numbers, the objections you faced, and what you would do differently." },
    { q: "What if you have no real example?", a: "Say so, give the closest real example, and explain what you learned. Do not invent a hypothetical." },
    { q: "How do hiring decisions get made?", a: "In a debrief, from written evidence per competency, not from overall impressions." },
    { q: "Name two failures that cost you points even with a good story.", a: "Saying 'we' for everything; rambling context that pushes the result past the time limit." },
    { q: "What does the L add?", a: "Reflection: what you learned and would do differently, which signals growth and honesty." }
  ];
  M.summary = [
    "A behavioural interview turns your past into evidence: each question hides a competency and a rubric of signals.",
    "Read the competency first, then choose the story with the clearest evidence for it, not the biggest project.",
    "Answer in STAR-L: two sentences of situation and task, a minute of 'I' actions, a measurable result, one honest learning.",
    "Interviewers score only what they can write down. 'We', rambling and hypotheticals leave the scorecard empty.",
    "Probes test whether the story is real. Know your numbers, the strongest objection, and what you would change.",
    "Decisions happen in a debrief from evidence per competency, so make every competency easy to support with a fact.",
    "Debrief yourself after each round: what worked, what was thin, and which story to rebuild."
  ];
  M.cheatsheet = [
    "FIRST 3 SEC   pause · name the competency · pick the story from your bank",
    "STRUCTURE     S+T  2 sentences (under 30 s) · A  about 1 min, 'I' + order · R  number or before/after · L  one honest learning",
    "TIME          total about 2 min · result by 1:45 · if drifting: 'The short version: I did X and the result was Y.'",
    "'I' VS 'WE'   my actions in 'I' · others by role · credit by name",
    "PROBES        know: the numbers · the strongest objection · what you would do differently · what you did NOT do",
    "NO EXAMPLE    say so · closest real example · what you learned · never a hypothetical",
    "AFTER         write 3 lines: what worked · what was thin · which story to fix"
  ];
  M.checklist = [
    { kind: "Explain", text: "what a behavioural interview measures and how rubric, scorecard and debrief produce a decision" },
    { kind: "Explain", text: "STAR-L and where the time goes in a two-minute answer" },
    { kind: "Do", text: "name the competency behind four different questions before answering" },
    { kind: "Do", text: "record, time and self-score one real answer (Lab 1)" },
    { kind: "Debug", text: "spot 'we', rambling context, missing result and hypotheticals in your own answer" },
    { kind: "Know", text: "how to handle a probe and what to say when you have no direct example" }
  ];
  M.teachBack = "In chat, explain in your own words: in the 'we' replay the story was identical but the score fell. What could the interviewer write down in each version, and what one habit would you practise to fix it?";
  M.whatChanged = "What changed: you followed one question from the competency behind it, through your story bank, a STAR-L answer, a probe, the scorecard and the debrief, and saw that every step turns your words into written evidence. Then you broke it three ways: 'we' that hides your part, rambling that pushes the result past the clock, and a hypothetical that leaves nothing to score.";
  M.progressNote = "PROGRESS NOTE · Behavioural interviews\nDone: Module 1 (competency behind the question, story choice, STAR-L, probes, scorecard and debrief, three failure modes)\nLab 1: [done / not done] · my answer ran [mm:ss] · I-count in the action part: [n]\nQuiz 1: [score] of 5\nWeak spots: [fill in from quiz misses, or leave for me to fill]";
  M.next = { id: "m2", label: "Module 2", title: "Build your story bank", text: "We mine your career for 10 to 12 stories, tag each with the competencies it can prove, quantify the results, and keep one page you can revise before any interview. You will bring the story from Lab 1 and we will test it against six common questions.", how: "Take the 5-question quiz, send me your score, your teach-back and your Lab 1 answer, then say \"next module\"." };

  M.compare = {
    bars: [
      { title: "Where two minutes go, by answer style", sub: "E.G. seconds per STAR-L part in the replays. The healthy answer spends most time on your actions.",
        linear: { max: 140, ticks: ["0", "35 s", "70 s", "105 s", "140 s"], fmt: function (v) { return v + " s"; } },
        series: [["Situation + task", "var(--c-req)"], ["Actions", "var(--c-hit)"], ["Result", "var(--c-write)"], ["Learning", "var(--c-resp)"]],
        groups: [
          { label: "Healthy: right story, STAR-L, 'I'", values: [25, 70, 20, 10], notes: ["", "most time on what you did", "", ""] },
          { label: "Ramble: long context", values: [85, 30, 5, 0], notes: ["", "", "squeezed out", "never reached"] },
          { label: "'We' answer", values: [25, 70, 20, 10], notes: ["", "same time, but nothing is yours", "", ""] }
        ],
        note: "The 'we' answer has the same timing as the healthy one. The difference is not length, it is attribution: see the next chart." },
      { title: "Signals the interviewer can write down (out of 7)", sub: "E.G. from the Influence rubric in step 2.",
        linear: { max: 7, ticks: ["0", "1", "2", "3", "4", "5", "6", "7"], fmt: function (v) { return v + " of 7"; } },
        series: [["Signals evidenced", "var(--c-hit)"]],
        groups: [{ label: "Healthy answer", values: [6], notes: ["strong yes"] }, { label: "'We' answer", values: [2], notes: ["cannot tell what you did"] }, { label: "Ramble", values: [3], notes: ["ran out of time before the result"] }, { label: "Hypothetical", values: [0], notes: ["no evidence at all"] }],
        note: "Interviewers score evidence, not effort. A true story told badly scores below the same story told well." }
    ],
    grid: { title: "Which habit catches which failure", sub: "Catches = finds it every time · Helps = often finds it · None = no effect.", lab: { Y: "Catches", S: "Helps", P: "None" },
      layers: ["'We' for everything", "Rambling context", "No result", "Hypothetical answer", "Wrong story for the competency"],
      cols: ["Name the competency first", "Story bank", "Timed recording", "Count the 'I's", "Peer mock"],
      cells: [["P", "P", "S", "Y", "Y"], ["P", "S", "Y", "P", "Y"], ["P", "S", "Y", "P", "Y"], ["S", "Y", "P", "P", "S"], ["Y", "Y", "P", "P", "S"]],
      note: "A timed recording plus a count of 'I' finds most delivery problems; the story bank and naming the competency prevent the content problems." },
    tables: [
      { title: "Question to competency to signals", head: ["Question", "Competency behind it", "Signals interviewers listen for"], rows: [
        ["Changed a senior person's mind without authority", "Influence", "Their goals, evidence, approach, risk handling, outcome, ownership, reflection"],
        ["Missed a deadline", "Ownership and accountability", "Owned it early, impact, recovery, prevention"],
        ["Decided with incomplete data", "Judgement under ambiguity", "What you knew, assumptions, risk, decision, review"],
        ["Gave difficult feedback", "People leadership", "Preparation, directness, empathy, outcome"],
        ["Built something you are proud of", "Delivery and impact", "Your role, trade-offs, measured result"]] },
      { title: "Two-minute time budget", head: ["Part", "What it contains", "Time", "Common slip"], rows: [
        ["Situation + task", "Where, when, your role, the problem", "20 to 30 s", "Company history"],
        ["Action", "Three things you did, in order, in 'I'", "60 to 75 s", "'We'"],
        ["Result", "Number or before/after, plus who benefited", "15 to 20 s", "Skipped"],
        ["Learning", "One thing you would do differently", "10 s", "Generic ('communication')"]] }
    ]
  };

  M.lab = {
    title: "Lab 1 · Record, time and score one real answer", time: "about 25 minutes · free · a phone voice recorder or a laptop timer · no installs",
    intro: "You will answer one question out loud, time it, transcribe the first 60 seconds, and score it with the same rubric the module showed. The point is to see your own answer the way the interviewer's notes will see it.",
    steps: [
      { t: "1 · Pick the question and the story", body: "Use this question: 'Tell me about a time you changed a senior stakeholder's decision when you had no authority over them.' Pick one real story from your own work, ideally from your OTT or data analytics work. Write only 5 words per STAR-L part, no full sentences.", code: "S+T: _____  A1: _____  A2: _____  A3: _____  R: _____  L: _____", out: "A six-line skeleton on paper.", fix: "No story with a senior person? Use the closest one: a peer, a client or a team lead outside your reporting line. Say who they were." },
      { t: "2 · Record the answer", body: "Start a timer and a voice recorder. Answer out loud once, without reading. Stop at the end. Write the total time and the time you reached your result.", code: "total time: __:__    result started at: __:__", out: "Target: about 2:00 total, result before 1:45.", fix: "Over 3 minutes? Your situation and task are too long. Cut to two sentences and try again." },
      { t: "3 · Count the 'I's", body: "Listen back to the actions part only. Count the sentences where you say 'I' and where you say 'we'. Note any action you cannot say who did.", code: "'I' sentences: __   'we' sentences: __   unclear owner: __", out: "Aim for mostly 'I' in actions; credit others by role.", fix: "Mostly 'we'? Replace each 'we' with 'I' plus what you personally did, and name the other person's part by role." },
      { t: "4 · Score yourself on the rubric", body: "Give yourself 0, 1 or 2 on each of seven signals: their goals, evidence, approach, risk handling, outcome, ownership, reflection. 0 = absent, 1 = vague, 2 = specific.", code: "goals _  evidence _  approach _  risk _  outcome _  ownership _  reflection _   = __ of 14", out: "Healthy answers score 11 or more.", fix: "Fix the lowest two signals only, not everything at once." },
      { t: "5 · Redo once", body: "Fix the two weakest signals and record again. Compare time, I-count and score.", code: "second take: total __:__   I-count __   score __ of 14", out: "At least one number should improve.", fix: "Nothing improved? Send me both transcripts and I will mark them." }
    ],
    done: "Send me in chat: both takes' total times, the result time, your I-count, your self-score for each take, and the first 60 seconds of your transcript. I will score them with the rubric and turn the weakest signal into the opening recall question for Module 2."
  };

  M.quiz = { pass: 4, items: [
    { q: "What is a behavioural question really asking?", options: ["For your opinion on how you would act in future", "For real past evidence of a competency", "For the biggest project you have done"], answer: 1, explain: "It asks for a real past example because past behaviour is the best available predictor, and the rubric scores the evidence." },
    { q: "Which part of a two-minute answer should get the most time?", options: ["Situation and task", "Your actions", "Learning"], answer: 1, explain: "Actions are where the signals are. Situation and task get two sentences." },
    { q: "Your story is identical in two answers, but one uses 'we' throughout. What happens?", options: ["Same score, the story is the same", "The 'we' version scores lower: the interviewer cannot tell what you did", "'We' scores higher because it sounds like teamwork"], answer: 1, explain: "Interviewers can only score what they can attribute to you." },
    { q: "You are asked about a failure and cannot think of one fast. Best move?", options: ["Describe what you would do in future", "Say so, give the closest real example and what you learned", "Use a team story where you were not involved"], answer: 1, explain: "A hypothetical gives no evidence and an uninvolved story fails on the first probe." },
    { q: "How are hiring decisions made after the round?", options: ["By the interviewer's overall impression", "In a debrief from written evidence per competency", "By the candidate with the most years of experience"], answer: 1, explain: "Structured interviews separate evidence from judgement and decide in the debrief." }
  ] };
})();
