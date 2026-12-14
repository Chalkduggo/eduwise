/* ===== Behavioural Module 1 steps (part B) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  var SEC = 1000, MIN = 60000;

  S.push({ n: 1, from: "interviewer", to: "you", type: "req", at: 12 * MIN, ms: 12 * SEC,
    info: "Q3 of 6: 'Tell me about a time you had to change a senior stakeholder's decision when you had no authority over them.'",
    caption: "Twelve minutes into the round, the hiring manager asks the third question: a time you changed a senior stakeholder's mind without having authority over them.",
    why: "The words 'tell me about a time' mean: give me one real, specific past example. Not your philosophy, not what you would do, not a summary of your career.",
    deep: "Behavioural questions use past behaviour as evidence because it predicts future behaviour better than hypothetical answers, which test what candidates know they should say. The question is deliberately specific: 'senior', 'no authority', 'change a decision'. Each word narrows what counts as good evidence. A story about persuading your own team, or about a decision that was never made, misses the target even if it is impressive.",
    say: "I hear 'tell me about a time' as a request for one specific past example, and I note the key words: senior, no authority, changed a decision.",
    tip: "'Tell me about a time' = one real example.",
    decode: { parts: [
      { name: "Question", share: 60, fields: [
        f("Wording", "changed a senior stakeholder's decision, no authority", "Each phrase is a filter on which stories qualify."),
        f("Type", "behavioural (past)", "Answer with what you did, not what you would do."),
        f("Position in round", "Q3 of 6 · minute 12", "Time budget: about 7 minutes per question including probes.", true) ] },
      { name: "Hidden", share: 40, fields: [
        f("Competency", "Influence and stakeholder management", "What will be scored. See step 2.") ] } ],
      raw: "Interview guide · Analytics Manager · Round 2 (hiring manager), 45 min (E.G.)\nQ1 Tell me about yourself (5 min)\nQ2 Data quality crisis (ownership)\nQ3 Influence without authority  ← now\nQ4 Prioritisation under pressure\nQ5 Developing someone on your team\nQ6 Your questions (8 min)" } });

  S.push({ n: 2, from: "interviewer", to: "rubric", type: "write", ms: 0,
    info: "Interviewer's guide: competency 'Influence' · signals: stakeholder's goals, evidence, approach, risk handling, outcome, ownership, reflection",
    caption: "Behind the question sits a rubric you never see: the competency being measured and the signals that count as strong or weak evidence for it.",
    why: "Knowing the rubric is the whole game. You are not trying to sound impressive; you are trying to give the interviewer evidence they can write down for each signal.",
    deep: "Structured interviews give each interviewer a guide with questions mapped to competencies and descriptions of what good looks like at the target level. For influence at manager level, typical strong signals: understood what the stakeholder cared about, built a case with evidence, tailored the message and channel, anticipated objections, lowered the cost of saying yes (a pilot or test), achieved a concrete change, took ownership, reflected honestly. Red flags: going around people, manipulation, no result, claiming the team's work as their own, blaming the stakeholder.",
    say: "I assume every question maps to a competency with observable signals, so I make sure my answer touches each signal explicitly.",
    tip: "The rubric is what gets scored.",
    decode: { parts: [
      { name: "Strong signals", share: 60, fields: [
        f("Understands their goals", "Knows what the senior person optimises for", "Influence starts from the other person's interests."),
        f("Evidence", "Data, analysis, examples", "Especially expected from an analytics manager."),
        f("Lowers risk", "Pilot, test, staged decision", "Makes yes easy for a senior person."),
        f("Outcome + ownership", "A real change, 'I' actions", "Without these, the rest is just activity.") ] },
      { name: "Red flags", share: 40, fields: [
        f("Escalating around them", "Went to their boss first", "Wins once, damages trust."),
        f("'We' only", "No personal contribution visible", "Cannot be scored."),
        f("No result", "Story ends at the meeting", "Influence without an outcome is just effort.") ] } ],
      raw: "Competency: INFLUENCE (manager level)\n4 Strong yes · tailored, evidence-led, de-risked the decision, clear measurable change, reflective\n3 Yes        · evidence-led, clear change, some tailoring\n2 No         · effort but unclear result, or mostly team actions\n1 Strong no  · escalated around, blamed, hypothetical, or no example" } });

  S.push({ n: 3, from: "you", to: "bank", type: "req", ms: 4 * SEC,
    info: "You pause 3 seconds · scan your story bank for 'influence' · 3 candidates · pick 'retention metric for Bengali originals'",
    caption: "You take a breath and scan the stories you prepared. Three could fit. You pick the one where you changed the head of content's renewal decision with a retention analysis.",
    why: "Story choice decides most of the score. The best story is the one with the clearest evidence for this competency, not your biggest project.",
    deep: "A prepared story bank (Module 2) lists 8 to 12 stories with the competencies each one proves and the numbers attached. Here the candidates are: (a) migrating dashboards to Power BI (large, but you had authority as the owner: weak fit), (b) convincing marketing to change attribution (good, but the outcome was partial), (c) changing the head of content's renewal decision with retention data (senior, no authority, clear outcome, measurable). Choose (c). A short pause to choose is normal and reads as thoughtful.",
    say: "I take a moment to choose the story that best matches the competency and has the clearest outcome, rather than the most impressive project.",
    tip: "Pick the best evidence, not the biggest project.",
    predict: { question: "Which story should you pick for 'changed a senior stakeholder's decision without authority'?",
      options: ["The Power BI migration you led for 40 users: your biggest project", "Changing the head of content's renewal decision with a retention analysis: senior, no authority, clear result", "A time your team convinced finance to buy a tool"], answer: 1,
      explain: "The migration was yours to decide, so it shows little influence without authority. The finance story is a 'we' story. The renewal story matches every word of the question and has a measurable outcome." },
    decode: { parts: [
      { name: "Candidates", share: 70, fields: [
        f("Power BI migration", "fit 2/5", "Big, but you had authority.", true),
        f("Attribution change with marketing", "fit 3/5", "Peer-level, partial result.", true),
        f("Retention metric for originals", "fit 5/5", "Senior, no authority, decision changed, numbers.", true) ] },
      { name: "Pause", share: 30, fields: [
        f("Time", "3 seconds", "Fine. 'Let me think of the best example' buys a few more.") ] } ],
      raw: "STORY BANK (extract)\n# | Story                               | Competencies              | Result\n4 | Power BI migration                  | delivery, ownership       | 40 users, 3 weeks early\n6 | Attribution model with marketing    | influence (peer), data    | adopted for 2 of 5 channels\n7 | Retention metric for Bengali shows  | influence (senior), data  | 1 show renewed, metric adopted" } });

  S.push({ n: 4, from: "bank", to: "sit", type: "resp", ms: 22 * SEC,
    info: "Situation + task in 2 sentences · 'streaming company, 4M subscribers, renewals on 7-day views · I owned content analytics; head of content planned to cancel two Bengali originals'",
    caption: "You set the scene in two sentences: a streaming company with about four million subscribers that decided show renewals on seven-day views; you owned content analytics; the head of content, two levels above you in another function, planned to cancel two Bengali originals.",
    why: "Context is only there so the actions make sense. Every extra sentence of background is time not spent on the evidence they are scoring.",
    deep: "Situation answers where, when, and the stakes; task answers what you were responsible for and what the problem was. Include the details that prove the question's conditions: 'two levels above me, in a different function' establishes 'senior' and 'no authority' without saying those words. Target about 20 to 30 seconds. Avoid company jargon and acronyms the interviewer will not know.",
    say: "I keep situation and task to about 20 seconds and include exactly the facts that prove the question's conditions.",
    tip: "S + T: two sentences, the right facts.",
    decode: { parts: [
      { name: "Situation", share: 50, fields: [
        f("Where", "streaming company, ≈ 4M subscribers", "Scale in one phrase.", true),
        f("Status quo", "renewals judged on 7-day views", "Sets up the problem.") ] },
      { name: "Task", share: 50, fields: [
        f("Your role", "owned content analytics", "Why it was your business to act."),
        f("The stakes", "two originals about to be cancelled", "Clear decision to change."),
        f("Conditions", "two levels up, different function", "Proves 'senior' and 'no authority'.") ] } ],
      raw: "\"Last year I led content analytics at a streaming company with about four million subscribers. Renewals for our originals were decided on seven-day views, and the head of content, two levels above me in a different function, planned to cancel two Bengali originals because their views were low. I believed views were the wrong measure for those shows.\"" } });

  S.push({ n: 5, from: "sit", to: "act", type: "resp", ms: 65 * SEC,
    info: "Actions in 'I' · (1) learned her goal: budget per hit · (2) cohort analysis: viewers of the shows churned 30% less · (3) translated to ≈ ₹2.4 crore a year · (4) proposed a low-risk test",
    caption: "Now the heart of the answer, in first person and in order: you found out what she cared about, built the analysis, put it in rupees, and gave her a low-risk way to say yes.",
    why: "Actions are the evidence. The interviewer is writing down each thing you did and why. Clear numbered steps with reasons map directly onto rubric signals.",
    deep: "Each action ties to a signal: (1) 'I met her chief of staff to understand what she was optimising for: cost per hit' shows understanding the stakeholder's goals. (2) 'I built a 90-day cohort analysis: subscribers who watched those shows churned about 30% less than matched subscribers who did not' shows evidence. (3) 'I translated that into about ₹2.4 crore of retained revenue a year, compared with ₹1.1 crore to make a second season' tailors the message to her goal. (4) 'I proposed renewing one show on a smaller budget and tracking retention' de-risks the decision. Say why, briefly, for each. Name others' roles fairly ('the data engineering team built the table I needed').",
    say: "I spend about a minute on my own actions, numbered, each with a reason, using 'I' and naming others' roles fairly.",
    tip: "Actions: 'I', in order, with reasons.",
    decode: { parts: [
      { name: "Actions → signals", share: 75, fields: [
        f("1 · Learned her goal", "met her chief of staff", "Signal: understands stakeholder's goals."),
        f("2 · Built evidence", "90-day cohort, 30% lower churn", "Signal: evidence-led. E.G. numbers.", true),
        f("3 · Spoke her language", "≈ ₹2.4 crore retained vs ₹1.1 crore cost", "Signal: tailored message.", true),
        f("4 · Lowered the risk", "renew one show, smaller budget, measure", "Signal: de-risked the decision.") ] },
      { name: "Language", share: 25, fields: [
        f("I : we", "9 : 2", "Mostly 'I', with 'we' only for shared facts.", true),
        f("Credit", "'data engineering built the table'", "Fair to others; still clear what you did.") ] } ],
      raw: "\"I did four things. First, I met her chief of staff to understand what she was optimising for, which was budget per hit. Second, I built a 90-day cohort analysis: subscribers who watched those two shows churned about 30% less than similar subscribers who did not. Third, I translated that into roughly 2.4 crore rupees of retained revenue a year, against 1.1 crore to make a second season. Fourth, rather than asking her to reverse the decision, I proposed renewing one show on a smaller budget and tracking retention for a quarter.\"" } });

  S.push({ n: 6, from: "act", to: "res", type: "hit", ms: 20 * SEC,
    info: "Result · she renewed one show · season 2 became a top-3 regional title · retention added to the greenlight scorecard for all originals",
    caption: "You give the result with specifics: she renewed one of the two shows; its second season became a top-three regional title; and retention was added to the scorecard used to approve every original.",
    why: "Influence is judged by what changed. A result with numbers, plus a lasting change to how decisions are made, is the strongest possible ending.",
    deep: "Good results have three layers: the immediate outcome (one show renewed), the measured impact (top-three regional title; retention of its viewers held at the predicted level), and the lasting change (retention is now on the greenlight scorecard). If the result was mixed, say so honestly and quantify what did work. If you cannot share exact figures, use ratios or ranks ('top three', '30% lower').",
    say: "I end with a concrete, measured result and the lasting change it created, and I am honest if it was partial.",
    tip: "Result: what changed, with numbers.",
    decode: { parts: [
      { name: "Result", share: 70, fields: [
        f("Immediate", "1 of 2 shows renewed", "The decision actually changed."),
        f("Impact", "season 2: top-3 regional title", "Measured outcome.", true),
        f("Lasting", "retention on the greenlight scorecard", "Changed how all future decisions are made.") ] },
      { name: "Honesty", share: 30, fields: [
        f("Partial?", "the second show was still cancelled", "Saying so adds credibility.") ] } ],
      raw: "\"She agreed to renew one of the two. Its second season became a top-three regional title, and the retention of its viewers held close to what the analysis predicted. More importantly, retention was added to the greenlight scorecard for every original. The other show was still cancelled, which I think was the right call.\"" } });

  S.push({ n: 7, from: "res", to: "learn", type: "resp", ms: 12 * SEC,
    info: "Learning · 'Next time I would bring finance in from day one, not the week before the review'",
    caption: "You close with one honest learning: you brought finance in late, and next time you would involve them from the start.",
    why: "Reflection is a scored signal at manager level. One specific, believable learning shows self-awareness without undermining the story.",
    deep: "Good learnings are specific and actionable ('bring finance in on day one'), not generic ('communication is important'). They can also show transfer: 'I have since done that on two other proposals.' Then stop. A clean ending ('That is the example') hands the floor back and invites probes, which is where the interviewer gets the rest of their evidence.",
    say: "I finish with one specific learning and stop cleanly, which invites the interviewer to probe.",
    tip: "Learning: specific, then stop.",
    decode: { parts: [
      { name: "Learning", share: 70, fields: [
        f("What", "involve finance from day one", "Specific and actionable."),
        f("Applied since?", "yes, on two later proposals", "Transfer makes it credible.", true) ] },
      { name: "Ending", share: 30, fields: [
        f("Total time", "≈ 2 min", "Right zone.", true),
        f("Close", "'That is the example.'", "Hands back control.") ] } ],
      raw: "\"If I did it again, I would bring finance in on day one rather than the week before the review; their questions would have shaped the analysis earlier. I have done that on two proposals since.\"" } });

  S.push({ n: 8, from: "interviewer", to: "probe", type: "req", ms: 8 * SEC,
    info: "Probe 1: 'What was her strongest objection, and how did you handle it?'",
    caption: "The interviewer probes: what was her strongest objection, and how did you handle it?",
    why: "Probes test whether the story is real, yours and deep. They also give you a second chance to show signals you skipped. Welcome them.",
    deep: "Typical probes: the other person's view ('What did she push back on?'), your specific contribution ('What exactly did you build?'), trade-offs ('What did you decide not to do?'), alternatives ('What if she had said no?'), and reflection ('What would you change?'). Made-up or borrowed stories usually fail at the second probe, because the candidate runs out of real detail. Answer probes in 20 to 40 seconds.",
    say: "I treat probes as a chance to add evidence and answer them briefly with specific details.",
    tip: "Probes test real, yours, deep.",
    decode: { parts: [
      { name: "Probe", share: 60, fields: [
        f("Asks for", "her view, your response", "Tests empathy and handling objections."),
        f("Rubric signal", "anticipates objections, adapts", "A chance to score a signal you skipped.") ] },
      { name: "Pattern", share: 40, fields: [
        f("Probes per question", "1 to 3", "E.G. in a 45-minute round.", true),
        f("Answer length", "20 to 40 s", "Short and specific.") ] } ],
      raw: "Interviewer notes (verbatim so far):\nQ3 · Influence · Story: retention metric, Bengali originals\n- met CoS to learn goal (budget/hit)\n- 90-day cohort, -30% churn; ₹2.4cr vs ₹1.1cr\n- proposed renew 1, smaller budget, track\n- result: 1 renewed, top-3 regional; retention on greenlight scorecard\n- learning: finance earlier\nProbe: strongest objection?" } });

  S.push({ n: 9, from: "probe", to: "you", type: "resp", ms: 35 * SEC,
    info: "Your answer: 'Correlation, not causation: fans of those shows might be loyal anyway' · you had matched cohorts on tenure and plan, and offered the test to settle it",
    caption: "You answer: her strongest objection was that loyal viewers might watch those shows anyway, so the retention gap might not be caused by the shows. You had matched viewers on tenure and plan, admitted it was still not proof, and that is exactly why you proposed the test.",
    why: "A strong probe answer shows you understood the other side's best argument and responded with substance, not persistence.",
    deep: "This answer adds two signals: anticipating objections, and intellectual honesty about the limits of the analysis (a strong signal for analytics roles). Turning the objection into the reason for a low-risk test shows judgement. A weak answer would be 'she was resistant at first but I convinced her', which adds nothing to write down.",
    say: "I answer probes with the other person's strongest argument and how I addressed it, including the limits of my evidence.",
    tip: "Answer the best objection honestly.",
    decode: { parts: [
      { name: "Objection", share: 50, fields: [
        f("Hers", "correlation, not causation", "A good objection. Showing you respect it scores well.") ] },
      { name: "Your response", share: 50, fields: [
        f("Method", "matched on tenure and plan", "Reasonable attempt to compare like with like."),
        f("Honesty", "'still not proof'", "Credibility for an analyst."),
        f("Resolution", "the test settles it", "Turns the objection into the plan.") ] } ],
      raw: "\"Her strongest objection was that loyal viewers might watch those shows anyway, so the shows might not be causing the lower churn. I had matched viewers on tenure and plan type, but I agreed it was not proof. That was exactly why I suggested renewing one show as a test: it let her be right or wrong cheaply.\"" } });

  S.push({ n: 10, from: "interviewer", to: "score", type: "write", at: 20 * MIN, ms: 2 * MIN,
    info: "After the round: notes reviewed · Influence scored 4 (strong yes) · evidence cited for 6 of 7 signals",
    caption: "After the call, the interviewer rereads their notes and scores each competency only from evidence written down. Influence: 4 out of 4, with six of seven signals supported.",
    why: "Scores come from notes, not memory or charm. If you did not say it, it was not written, and if it was not written, it does not count.",
    deep: "Good interviewers score immediately after the interview, independently, before talking to anyone, to reduce bias. Each score is justified with evidence quotes. Missing signals lower confidence even when the answer felt good. Here the one gap: the candidate did not say how they kept the relationship with the head of content after the test, which a senior interviewer might want for 'sustains relationships'.",
    say: "Interviewers score from notes against signals, so I make my evidence explicit and quotable.",
    tip: "No note, no score.",
    decode: { parts: [
      { name: "Scorecard", share: 65, fields: [
        f("Influence", "4 · strong yes", "Evidence for goals, evidence, tailoring, de-risking, outcome, reflection.", true),
        f("Missing", "sustaining the relationship", "Not mentioned, so not scored.", true) ] },
      { name: "Rules", share: 35, fields: [
        f("Independent", "scored before the debrief", "Reduces groupthink."),
        f("Evidence-based", "quotes in the notes", "The basis of the debrief.") ] } ],
      raw: "SCORECARD · candidate C-114 · Analytics Manager · Round 2\nOwnership (Q2)      3  evidence: led incident review, fixed pipeline test gaps\nInfluence (Q3)      4  evidence: goal-first, cohort analysis, ₹ framing, pilot, metric adopted, honest limits\nPrioritisation (Q4) 3  evidence: ...\nPeople dev (Q5)     2  evidence: example thin, mostly 'we'\nOverall: Lean hire (3)" } });

  S.push({ n: 11, from: "score", to: "debrief", type: "hit", at: 26 * 60 * MIN, ms: 30 * MIN,
    info: "Debrief next day · 4 interviewers · evidence per competency · strong on influence and data · concern: people development thin · decision: hire, with a coaching note",
    caption: "Next day, four interviewers meet. Each shares scores and evidence per competency. You are strong on influence and data skills; one concern is thin evidence on developing people. The decision is to hire.",
    why: "The decision is made by comparing evidence across rounds. One strong story can carry a competency; one thin answer can create a concern that follows you.",
    deep: "In a debrief, interviewers present evidence, not adjectives ('she framed it in rupees and proposed a pilot', not 'she seemed sharp'). Hiring bars differ: some require no 'strong no' on any competency; some have a calibrator or bar raiser with veto power. A competency covered by two interviewers with weak evidence is the most common reason for a no. For your prep, this means: every likely competency needs a prepared story, which is the story bank (Module 2).",
    say: "Debriefs compare written evidence per competency, so I prepare at least one strong story for every competency the role lists.",
    tip: "Debrief: evidence across rounds decides.",
    decode: { parts: [
      { name: "Panel view", share: 65, fields: [
        f("Influence", "4, 4 (two rounds)", "Consistent strong evidence.", true),
        f("People development", "2, 3", "Thin examples: a concern.", true),
        f("Decision", "Hire, level M1", "With a note to coach on people leadership.", true) ] },
      { name: "Lesson", share: 35, fields: [
        f("For you", "cover every competency", "Thin answers cost more than strong ones gain.") ] } ],
      raw: "DEBRIEF · Analytics Manager · C-114\nHM: influence 4 (retention story: pilot, ₹ framing, metric adopted)\nPeer: data depth 4 (SQL + experiment design)\nSkip: people dev 2 (team example mostly 'we')\nCalibrator: no red flags; people dev concern noted\nDecision: HIRE (M1)" } });

  S.push({ n: 12, from: "learn", to: "interviewer", type: "write", ms: 5 * MIN,
    info: "Your own debrief: story 7 worked · add 'kept the relationship' line · people-development story needs more 'I' and a result",
    caption: "You also run your own debrief: the retention story worked; you add one line about how you kept the relationship; and you rebuild your people-development story because it was thin.",
    why: "Every interview is practice data. Updating your story bank after each round is how answers get sharper across a job search.",
    deep: "A two-column log after each interview: questions asked (with the competency you think was behind each) and how your answer went. Patterns emerge quickly: maybe 'failure' and 'people development' questions keep coming, and those stories are your weakest. That becomes your prep plan. Lab 1 is the first entry in this log.",
    say: "After each round I log the questions and competencies and update my story bank where answers were thin.",
    tip: "Debrief yourself, update the bank.",
    decode: { parts: [
      { name: "Log", share: 60, fields: [
        f("Worked", "story 7 for influence", "Keep it as your go-to influence story."),
        f("Add", "'met her monthly after the test'", "Covers the missing relationship signal.", true),
        f("Rebuild", "people development story", "More 'I', a named person, a measurable growth result.") ] },
      { name: "Next", share: 40, fields: [
        f("Plan", "Module 2: full story bank", "Cover every competency with at least one strong story.") ] } ],
      raw: "MY INTERVIEW LOG\nDate | Company | Q (competency)              | Story | Went | Fix\n21-11 | GCC A  | Influence without authority | #7    | ✓✓   | add relationship line\n21-11 | GCC A  | Developing someone          | #9    | ✗    | rebuild with 'I' + result" } });
})();
