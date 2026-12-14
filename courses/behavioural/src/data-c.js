/* ===== Behavioural Module 1: failures, practice, mistakes, interview (part C) ===== */
(function () {
  var M = window.COURSE.modules.m1, SEC = 1000, MIN = 60000;

  M.failures = [
    { id: "none", label: "Healthy (right story, STAR-L, 'I', numbers)", note: "" },
    { id: "we", label: "The 'we' answer", killNodes: ["act"],
      note: "Same question, same story, but told the way many good team players speak: 'we' did everything. Watch what the interviewer can write down.",
      fix: "Fix: for every action, say who did it. Use 'I' for your actions, name others by role for theirs ('the data engineer built the table; I designed the cohort logic and ran the analysis'). Practise by recording yourself and counting 'I' vs 'we' in the actions part (Lab 1). Aim for mostly 'I' in actions, while giving credit by name.",
      patch: {
        5: { type: "fail", ms: 65 * SEC, info: "Actions as 'we': 'we looked at the data, we built a model, we presented to the content team, we suggested a pilot'",
             caption: "You describe the same work, but every sentence starts with 'we': we looked at the data, we built a model, we presented, we suggested a test.",
             why: "The interviewer is hiring you, not your team. 'We' makes it impossible to tell whether you led the work, did part of it or watched it happen." },
        8: { info: "Probe 1: 'What did you personally do?'",
             caption: "The interviewer has to ask the question your answer should have answered: what did you personally do?",
             why: "Using a probe on basic ownership costs time that could have gone to deeper, higher-scoring questions." },
        9: { type: "fail", ms: 40 * SEC, info: "Your answer: 'I was involved in most of it… I coordinated the analysis' · still vague",
             caption: "Caught off guard, you say you were involved in most of it and coordinated the analysis. It is still vague.",
             why: "'Involved' and 'coordinated' are classic weak verbs. They suggest a support role even when you led." },
        10: { type: "fail", info: "Influence scored 2 · note: 'good outcome, unclear personal contribution; mostly team actions'",
              caption: "The interviewer scores influence 2 out of 4: good outcome, but the evidence of your own actions is thin.",
              why: "The same story scores 4 or 2 depending only on pronouns. The work did not change; the evidence did." },
        11: { type: "fail", info: "Debrief: influence 2 and people development 2 · 'may be strong but we could not see it' · decision: no hire",
              caption: "In the debrief, two thin competencies add up to 'may be strong, but we could not see it'. The decision is no hire.",
              why: "Debriefs decide on evidence, and 'we' answers leave the evidence column empty." } } },
    { id: "ramble", label: "Long context, late or no result", killNodes: ["res"],
      note: "Same story, but you start with the company's history, the org chart and three earlier projects. Watch the clock.",
      fix: "Fix: two sentences of situation and task, then 'I did three things'. Signpost so the interviewer knows where you are. Rehearse with a timer: context under 30 seconds, actions about a minute, result by 1:45. If you feel yourself drifting, jump: 'The short version: I did X, and the result was Y.'",
      patch: {
        4: { type: "fail", ms: 135 * SEC, info: "Situation runs 2 min 15 s · company history, team structure, previous metrics projects, the content calendar",
             caption: "You spend over two minutes on background: the company's growth, the team structure, earlier metric projects, how the content calendar works.",
             why: "The interviewer is waiting for the part they can score. Background without a point reads as poor structure or poor judgement about what matters." },
        5: { type: "fail", ms: 70 * SEC, info: "Actions start at 2:15, partial and rushed · interviewer glances at the clock",
             caption: "You finally reach your actions at 2:15 and rush through them. The interviewer is looking at the clock.",
             why: "Time spent on context comes out of the actions, the most valuable part." },
        6: { type: "fail", ms: 10 * SEC, info: "Interviewer interrupts at 3:30: 'Sorry, let's move on, so what happened in the end?'",
             caption: "At three and a half minutes the interviewer interrupts: so what happened in the end? You give a one-line result, without numbers.",
             why: "Interruptions are a signal that you ran over. The result, your strongest moment, ends up as a rushed afterthought." },
        7: null, 8: null, 9: null,
        10: { type: "fail", info: "Influence scored 2 · note: 'rambling, outcome unclear, struggled to structure' · Q5 skipped for time",
              caption: "Influence scores 2, with a note about structure. Worse, the interviewer skips question 5 for time, so a whole competency gets no evidence.",
              why: "Long answers cost twice: a weaker score on this question and fewer questions overall." },
        11: { type: "fail", info: "Debrief: 'communication and structure concerns' raised by two interviewers · decision: no hire",
              caption: "In the debrief, two interviewers raise structure and communication concerns, a red flag for a manager who must brief leaders.",
              why: "For manager roles, how you tell the story is also evidence: of how you will brief senior people." } } },
    { id: "hypo", label: "Hypothetical answer", killNodes: ["bank"],
      note: "Same question, but you cannot think of an example fast enough, so you describe what you would do.",
      fix: "Fix: prepare a story bank (Module 2) so every common competency has a real example. If you truly have none, say so, give the closest real example you have, and explain what you learned. Do not substitute a hypothetical: it is scored as no evidence.",
      patch: {
        3: { type: "fail", ms: 6 * SEC, info: "No story comes to mind · 'Hmm, I would say generally…'",
             caption: "Nothing comes to mind quickly. You start with 'generally, I would…'.",
             why: "Without a prepared bank, the pressure of the moment hides the stories you do have." },
        4: { type: "fail", ms: 15 * SEC, info: "No situation: 'In such cases, I would first understand the stakeholder…'",
             caption: "You skip the situation entirely and describe your general approach.",
             why: "A behavioural question asks for the past. General approaches are what everyone says." },
        5: { type: "fail", ms: 60 * SEC, info: "'I would gather data, present a business case, build consensus…' · sounds right, proves nothing",
             caption: "You describe a sensible process: gather data, present a business case, build consensus. It sounds right but proves nothing.",
             why: "Interviewers know the textbook answer. They want evidence that you have actually done it." },
        6: null, 7: null,
        8: { info: "Probe 1: 'Can you give me a specific time you did that?'",
             caption: "The interviewer gives you a second chance: can you give a specific time?",
             why: "A kind interviewer will ask; a busy one will just score it low." },
        9: { type: "fail", ms: 30 * SEC, info: "A half-remembered example without a result",
             caption: "You recall something half-way, but cannot remember the outcome.",
             why: "Unprepared real stories are better than hypotheticals, but they lack the numbers that make evidence strong." },
        10: { type: "fail", info: "Influence scored 1 · note: 'hypothetical, no concrete example'",
              caption: "Influence scores 1: no concrete example.",
              why: "A 1 on a core competency is often enough for a no hire on its own." } } }
  ];

  M.practice = [
    { level: "Easy", task: "Name the competency most likely behind each question: (a) 'Tell me about a time you missed a deadline.' (b) 'Describe a decision you made without enough data.' (c) 'Tell me about a time you gave difficult feedback.' (d) 'Tell me about something you built that you are proud of.'",
      hint1: "Ask: what would a strong answer prove about how the person works?",
      hint2: "(a) is about owning a failure; (d) is often about ownership and impact, not pride.",
      solution: "(a) Ownership and accountability (plus learning from failure). (b) Judgement and dealing with ambiguity. (c) People leadership / courage / developing others. (d) Ownership, delivery and impact (and technical depth for analytics roles).",
      why: "Reading the competency first is how you choose the right story and touch the right signals." },
    { level: "Medium", task: "Rewrite this weak answer into a 4-sentence STAR-L outline: 'We had a lot of data quality issues in our dashboards, so we worked on improving the pipelines and the business was happier after that.'",
      hint1: "Make the situation specific and add your role.",
      hint2: "Give two 'I' actions and a measurable result, then a learning.",
      solution: "S/T: 'Our weekly content dashboard had wrong viewing numbers in 3 of 8 weeks, and the CEO's team stopped trusting it; as analytics lead I owned fixing it.' A: 'I traced 80% of errors to late-arriving events, added data tests and a freshness check that blocked publishing, and agreed a 10 am data SLA with engineering.' R: 'No incorrect publication in the next 6 months, and the CEO's team went back to using the dashboard weekly.' L: 'I learned to agree SLAs before building dashboards, not after.'",
      why: "Turning vague into specific is the core skill. Every word in the rewrite is something an interviewer can write down." },
    { level: "Medium", task: "Write the first two probes you would expect for your rewrite above, and a 30-second answer to one of them.",
      hint1: "Probes target your contribution, trade-offs, others' views and reflection.",
      hint2: "E.g. 'Why block publishing instead of flagging?' or 'How did engineering react to the SLA?'",
      solution: "E.G. Probe 1: 'Why block the dashboard instead of just flagging bad data?' Answer: 'Because people screenshot numbers into decks without reading flags. I agreed with the CEO's chief of staff that a late dashboard was better than a wrong one, and we showed last week's data with a clear banner while blocked.' Probe 2: 'How did engineering react to the SLA?'",
      why: "Predicting probes is how you prepare depth. Most stories fail on the second probe, not the first answer." },
    { level: "Interview", task: "Answer out loud, timed, in under 2 minutes: 'Tell me about a time you used data to change someone's mind.' Use your own story, STAR-L, 'I' actions and a number in the result. Then write down which rubric signals you hit.",
      hint1: "Pick a story where the person was senior or sceptical and the decision actually changed.",
      hint2: "Signals: their goals, your evidence, tailoring, de-risking, outcome, reflection.",
      solution: "A strong answer: 20 s context with your role; three numbered 'I' actions each with a reason; a result with a number and a lasting change; one specific learning; under 2 minutes. You should be able to tick at least five of the six signals.",
      why: "Saying it out loud with a timer is the only way to find out your real length and your filler words." },
    { level: "Debug", task: "A friend says: 'My interviews feel great, the interviewers smile and nod, but I keep getting rejected after the hiring manager round.' Give three likely causes and how to check each.",
      hint1: "Feeling good is not the same as leaving evidence in notes.",
      hint2: "Think about pronouns, results and which competencies were left without strong stories.",
      solution: "(1) 'We' answers: record a mock and count 'I' vs 'we' in actions. (2) No measurable results: check whether each story ends with a number or before/after. (3) Competency gaps: list the questions asked and the competencies behind them; see which ones had weak or no prepared stories (often failure, conflict, people development). Also check length: answers over 3 minutes cut the number of questions.",
      why: "Interviewers are trained to be pleasant whatever they are writing. Diagnose with evidence, as a debrief would." },
    { level: "Mini-project", task: "Mini-project 1 · Start your story bank: write 5 stories from your OTT analytics work as one line each, with the competencies each proves and the result with a number. Paste the table in chat; we will grow it to 10-12 in Module 2.",
      hint1: "Look for: a time you changed a decision, fixed a crisis, failed, disagreed, developed someone, delivered under pressure.",
      hint2: "If you cannot find a number, use a before/after or a rank.",
      solution: "A good bank row: '#3 | Churn early-warning model | ownership, data, influence | flagged 18% of churners two weeks early; retention team adopted it for 3 markets'.",
      why: "Most candidates prepare answers to questions; strong candidates prepare stories and map them to questions." }
  ];

  M.mistakes = [
    { m: "Saying 'we' for everything.", fix: "Use 'I' for your actions; name others by role." },
    { m: "Spending a minute or more on background.", fix: "Two sentences of situation and task, then actions." },
    { m: "Ending without a result.", fix: "Every story ends with a measurable outcome or a clear before/after." },
    { m: "Answering hypothetically.", fix: "Behavioural questions want one real past example." },
    { m: "Picking the biggest project instead of the best-fitting story.", fix: "Choose the story with the clearest evidence for the competency asked." },
    { m: "Memorising scripts word for word.", fix: "Memorise the story's skeleton and numbers; tell it naturally." },
    { m: "Blaming others in conflict or failure stories.", fix: "Describe others fairly and focus on what you did and learned." }
  ];

  M.daily = [
    { p: "Your manager asks you to present your quarter's impact in the appraisal.", fix: "Use the same structure: situation in a sentence, your actions, measurable results, learning. Appraisals are behavioural interviews you already have." },
    { p: "You are interviewing analysts for your own team.", fix: "Ask behavioural questions with a rubric and write notes before scoring; you will hire better and learn what interviewers look for." },
    { p: "A senior stakeholder asks 'why should we trust this analysis?' in a meeting.", fix: "Answer like a probe: their concern, your evidence, its limits, and how to de-risk the decision." }
  ];

  M.spoken60 = "A behavioural interview uses past behaviour as evidence of future behaviour. Behind every question sits a competency, such as influence or ownership, with a rubric of signals, and the interviewer writes down evidence and scores it after the round. So I first name the competency to myself and pick the story with the clearest evidence for it, not my biggest project. I answer in STAR-L: two sentences of situation and task, about a minute on what I personally did, in numbered steps with reasons, then a measurable result and one specific learning, in about two minutes. I say 'I' for my actions and name others' roles fairly, because 'we' leaves the interviewer nothing to score. Then I stop and welcome probes, which test whether the story is real, mine and deep; I answer them with specifics, including the other side's best argument and the limits of my evidence. In the debrief, interviewers compare written evidence per competency, so I prepare a story bank that covers every competency the role lists.";

  M.interview = [
    { q: "Tell me about a time you influenced a decision without authority.",
      a: "Last year I led content analytics at a streaming company with about four million subscribers. Renewals were decided on seven-day views, and the head of content, two levels above me in another function, planned to cancel two Bengali originals. I did four things: I met her chief of staff to learn she was optimising for budget per hit; I built a 90-day cohort analysis showing viewers of those shows churned about 30% less; I translated that into about ₹2.4 crore of retained revenue against ₹1.1 crore for a second season; and I proposed renewing one show on a smaller budget as a test. She renewed one, its second season became a top-three regional title, and retention was added to the greenlight scorecard. Next time I would bring finance in from day one.",
      followUp: "What was her strongest objection? (Correlation, not causation; I had matched on tenure and plan, admitted it was not proof, and that is why I proposed the test.)",
      trap: "Trap: telling a story where you had authority, such as a project you owned. It does not answer the question." },
    { q: "Tell me about a time you failed.",
      a: "Pick a real failure with real cost, own your part in the first sentence, keep context short, explain what you did to recover, give the result of the recovery, and spend more time than usual on what you learned and how you have applied it since. For example: 'I shipped a churn dashboard to leadership without validating a join; for two weeks it overstated churn by 4 points. I caught it, told the CMO before anyone acted, corrected it, and introduced data tests and a peer review step for executive dashboards. We have had no incorrect executive numbers in the year since.'",
      followUp: "What would you do differently from day one? (Agree acceptance tests with the business before building, not after.)",
      trap: "Trap: a disguised strength ('I work too hard') or a failure that was really someone else's fault." },
    { q: "Why do interviewers ask follow-up probes, and how should you handle them?",
      a: "Probes test whether the story is real, mine and deep: my specific contribution, the trade-offs, other people's views and what I would change. They also let the interviewer fill rubric signals I did not cover. I answer in 20 to 40 seconds with specific details, give the other side's best argument fairly, admit limits honestly, and avoid repeating my first answer. If I do not know or cannot share something, I say so plainly.",
      followUp: "What if the probe exposes a weakness in your story? (Acknowledge it, explain what you would do differently, and show you learned. Honesty scores better than defending.)" },
    { q: "How long should a behavioural answer be?",
      a: "About two minutes for the first answer: roughly 20 seconds of situation and task, a minute of actions, 15 to 20 seconds of result and 10 seconds of learning. That leaves time for probes and five or six questions in a 45-minute round. If the interviewer wants more, they will ask. In senior rounds I may go a little longer for complex stories but signpost so they can steer.",
      followUp: "What do you do if you notice you are rambling? (Signpost and jump: 'The short version: I did X and the result was Y.')" },
    { q: "Tell me about a time you developed someone on your team.",
      a: "Name the person by role, the starting point with a concrete gap, the specific things you did (goals, stretch work, feedback cadence, your own time), how they responded, and a measurable growth result: promotion, owning a domain, a skill they now teach others. For example: 'A junior analyst on my team wrote correct SQL but could not explain results to stakeholders. I set a goal of presenting one insight a month, rehearsed with her the day before, and gave written feedback after each. In six months she ran the weekly content review alone, and she was promoted in the next cycle.'",
      followUp: "What did not work? (Being honest here, e.g. 'my first feedback was too general', shows real coaching experience.)",
      trap: "Trap: a 'we ran training sessions' answer with no named person and no result." }
  ];
})();
