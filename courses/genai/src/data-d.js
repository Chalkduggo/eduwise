/* ===== GENERATIVE AI Module 1 steps 9-15 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 9, from: "sqltool", to: "wh", type: "req", ms: 900, info: "Warehouse runs the SELECT · weekly_hours (Bengali thrillers, by title and device) · 12 rows read → 3 rows back · ≈ 0.9 s",
    caption: "The warehouse runs the query and returns three rows: Byomkesh Returns fell from 31,200 to 13,400 hours, Kolkata Nights rose from 20,800 to 21,500, other thrillers were flat. In total, 65,210 hours in week 46 became 47,900 in week 47.",
    why: "This is the measurement behind the answer. The note said a finale happened; the data says how much it mattered: Byomkesh alone fell 17,800 hours, more than the whole 17,310-hour drop, because Kolkata Nights grew a little.",
    deep: "Two analyst habits apply to agents as much as to people. First, reconcile: the week 46 total (65,210 hours) matches the content dashboard's card for the same week, so the agent is reading the same numbers people already trust. Second, decompose the change: −17,310 = Byomkesh −17,800 + Kolkata Nights +700 + others −210. A single title explaining more than 100 percent of a drop is a strong, checkable story. Keep result sets small: three rows cost about 150 tokens in the next prompt, while dumping a whole table into the context is slow, expensive and makes the model worse at finding the signal.",
    say: "The tool returns a small, reconciled result, and I decompose the change by title so one row explains the drop.",
    tip: "Small result, reconciled, decomposed.",
    decode: {
      parts: [{ name: "Rows back", share: 60, fields: [
        f("Byomkesh Returns", "31,200 → 13,400 (−17,800)", "TV 21,400 → 9,100 · Mobile 9,800 → 4,300."),
        f("Kolkata Nights", "20,800 → 21,500 (+700)", "Homepage banner ran in W47 (a note the agent did not need)."),
        f("Other thrillers", "13,210 → 13,000 (−210)", "Flat."),
        f("Total", "65,210 → 47,900 (−17,310, −26.5%)", "W46 matches the dashboard card.")
      ] }, { name: "Cost", share: 40, fields: [
        f("Warehouse", "12 rows scanned, 0.9 s", "E.G. on a small serving table; production tables need the SQL course's habits.", true),
        f("Into the prompt", "≈ 150 tokens", "Three rows, not three million.")
      ] }],
      raw: "title             | w46     | w47\nByomkesh Returns  | 31200.0 | 13400.0\nKolkata Nights    | 20800.0 | 21500.0\nOther thrillers   | 13210.0 | 13000.0\n(3 rows)"
    }
  });

  S.push({
    n: 10, from: "wh", to: "planner", type: "resp", ms: 4900, info: "Rows → state['results'] · planner call #3 · E.G. 2,800 tokens in, 330 out · decision: answer · ≈ 0.8 s to first token + 330 tokens at 80/s",
    caption: "The rows go into the state, and the planner runs a third time. Now it has context (the finale note) and numbers (the rows), so it stops calling tools and writes the answer, citing the notes it used.",
    why: "The stop condition here is the model deciding it has enough. That works when the system prompt says what 'enough' is (a reason with a source and the numbers behind it). When that rule is missing, the model may keep asking for more data forever: see the 'no stop rule' replay.",
    deep: "This call is the slowest step of the run: about 0.8 s until the first token, then 330 tokens of answer at roughly 80 tokens a second. Streaming those tokens to Slack would make it feel faster (Module 4). The input is the biggest so far, 2,800 tokens, because the state now holds the notes, the SQL and its rows. Across the run the model was called three times: E.G. 7,300 tokens in and 460 out, about $0.029. The answer node formats numbers straight from the rows; in a real build the model writes the sentence and a check confirms that every number in it appears in a tool result.",
    say: "The loop ends when the model has both a sourced reason and the numbers, which the system prompt defines as 'enough'; that call is the slowest because it writes the answer.",
    tip: "Enough evidence → stop and write.",
    predict: { question: "The planner now has the notes and the three rows. Which input is the largest of the three planner calls?",
      options: ["The first: it carries the system prompt", "All three are the same size", "The third: every call re-sends the state, which now also holds the notes, the SQL and its rows"], answer: 2,
      explain: "The system prompt and tool schemas are in every call; what grows is the state. That is why agents get more expensive per step, and why long runs need the state trimmed (Module 7)." },
    decode: {
      parts: [{ name: "Call #3", share: 55, fields: [
        f("Input", "≈ 2,800 tokens", "Rules, tools, 3 notes, the SQL and its 3 rows.", true),
        f("Output", "≈ 330 tokens", "The draft with citations.", true),
        f("Latency", "≈ 0.8 s + 4.1 s", "Time to first token plus generation.", true),
        f("Decision", "answer", "Conditional edge → answer node.")
      ] }, { name: "Run so far", share: 45, fields: [
        f("Model calls", "3", "planner #1, #2, #3."),
        f("Tokens", "E.G. 7,300 in · 460 out", "", true),
        f("Cost", "≈ $0.029 (≈ ₹2.5)", "At E.G. $3/$15 per million tokens.", true)
      ] }],
      raw: "planner#3: -> answer\nanswer: drafted with citations"
    }
  });

  S.push({
    n: 11, from: "planner", to: "draft", type: "write", ms: 20, info: "Draft written to state['answer'] · 4 claims · cites [release-cal] [dq-112] · every number traced to a SQL row",
    caption: "The draft answer is written into the state: the drop, its size, the cause with its source, and a note that the week-45 logging incident is not the reason. It has not been posted.",
    why: "A good agent answer is checkable: each claim either comes from a tool result or cites a note. That is what lets a person approve it in a minute instead of redoing the analysis.",
    deep: "Look at the fourth claim. The model mentions DQ-112 only to rule it out, citing the note's own words ('weeks 46 and 47 unaffected'). Answering the obvious alternative before someone asks is what an experienced analyst does, and you can ask for it in the system prompt. Two automatic checks can run here before any human sees the draft: a number check (every figure appears in a tool result) and a citation check (each cited note actually supports its sentence, often done with a small model as a judge, Module 10). In the stale-index replay, the citation check is exactly what would have caught the wrong answer.",
    say: "The draft separates numbers from tool results and reasons with cited notes, so it can be checked claim by claim before anyone sees it.",
    tip: "Every claim: a row or a citation.",
    decode: {
      parts: [{ name: "Claims", share: 70, fields: [
        f("1", "Fell 65,210 → 47,900 (−26.5%)", "From the SQL rows."),
        f("2", "Byomkesh −17,800, more than the whole drop", "From the SQL rows."),
        f("3", "Finale in W46, no new episodes [release-cal]", "Supported by the note's text."),
        f("4", "W45 logging incident does not affect these weeks [dq-112]", "Rules out the obvious alternative.")
      ] }, { name: "Checks", share: 30, fields: [
        f("Numbers in tool results", "4 of 4", "Automatic."),
        f("Citations support claims", "2 of 2", "A human or a judge model checks.")
      ] }],
      raw: "Bengali thriller watch hours fell from 65,210 (W46) to 47,900 (W47), -26.5%.\nByomkesh Returns fell 17,800 hours, more than the whole drop: its season\nfinale came out in week 46 and there are no new episodes [release-cal].\nKolkata Nights rose 700 hours. The W45 logging incident does not affect\nthese weeks [dq-112]. Sources: ['release-cal', 'metric-def', 'dq-112']."
    }
  });

  S.push({
    n: 12, from: "draft", to: "ckpt", type: "write", ms: 30, info: "interrupt_before=['publish'] · run paused · checkpoint 8 saved under thread content-weekly-w47 · next: ('publish',)",
    caption: "The graph reaches the publish node, but it was compiled to stop before it. The run pauses, and its full state is saved as a checkpoint. Nothing is waiting in memory; the run could resume tomorrow on a different server.",
    why: "Pausing for a person is the most important control in an agent that posts, sends or writes. A checkpoint makes the pause free: the process does not have to stay alive while you are in a meeting.",
    deep: "app = g.compile(checkpointer=MemorySaver(), interrupt_before=['publish']). After every step LangGraph writes a checkpoint (the state plus which node runs next) under the thread id. When execution reaches a node listed in interrupt_before, it stops and returns. app.get_state(cfg) shows the saved values and next = ('publish',). MemorySaver keeps checkpoints in process memory, fine for a lab; production uses a database checkpointer such as Postgres so pauses survive restarts. Checkpoints also give you time travel: you can inspect any earlier step, change the state and resume from there (Module 4). Newer LangGraph code often uses interrupt() inside a node to ask a question and resume with Command(resume=…); the idea is the same.",
    say: "The graph is compiled to interrupt before publishing; the checkpointer saves state under the thread id, so the run can wait for a person for any length of time and resume exactly where it stopped.",
    tip: "Pause before anything irreversible.",
    predict: { question: "The draft is ready, and the graph was compiled with interrupt_before=['publish']. What happens now?",
      options: ["It posts the draft, then asks for approval", "It stops before publish and saves the state under the thread id, so it can wait for a person and resume later", "It keeps the Python process waiting in memory until someone clicks"], answer: 1,
      explain: "The checkpointer has saved state after every step; the interrupt stops the run before the listed node. Nothing has to stay running while you decide." },
    decode: {
      parts: [{ name: "Checkpoint", share: 60, fields: [
        f("thread_id", "content-weekly-w47", ""),
        f("Checkpoints so far", "8", "Input plus one after each of 7 steps: planner, retrieve, guard, planner, sql, planner, answer."),
        f("next", "('publish',)", "The node that will run on resume."),
        f("Store", "MemorySaver (lab) · Postgres (production)", "", true)
      ] }, { name: "Why it matters", share: 40, fields: [
        f("Long waits", "free", "No process stays alive."),
        f("Restarts", "safe", "With a database checkpointer."),
        f("Debugging", "replay any step", "Time travel, Module 4.")
      ] }],
      raw: "app = g.compile(checkpointer=MemorySaver(),\n                interrupt_before=[\"publish\"])\n\nsnap = app.get_state(cfg)\nsnap.next            # ('publish',)\nsnap.values[\"answer\"] # the draft"
    }
  });

  S.push({
    n: 13, from: "ckpt", to: "you", type: "req", ms: 600, info: "Approval card to you in Slack · draft + each source's snippet · Approve / Edit / Reject",
    caption: "You get an approval card: the draft, and next to each citation the exact sentence from the note. You check two things: do the numbers look like the dashboard, and does each note really say what the draft claims?",
    why: "Human approval only works if checking is quick. Showing the source snippet next to each claim turns a five-minute investigation into a thirty-second check, which is what keeps reviewers from approving on autopilot.",
    deep: "A good approval card shows: the question, the draft, each citation with its source text, the SQL that produced the numbers, and the run's trace link. Here: release-cal says the finale was on 15 November in week 46 (supports claim 3); dq-112 says 'weeks 46 and 47 unaffected' (supports claim 4); 65,210 matches the dashboard card for week 46. Approval is a skill: reviewers who see 50 correct drafts in a row start clicking Approve without reading. Sampling, rotating reviewers and automatic citation checks keep the gate honest (Module 10).",
    say: "Approval is designed for fast checking: each claim shows its source text and the SQL behind the numbers, so the reviewer verifies rather than redoes.",
    tip: "Make checking fast, or it will not happen.",
    decode: {
      parts: [{ name: "Your check", share: 60, fields: [
        f("Numbers", "65,210 = dashboard W46 card ✓", "Reconciliation, as in the SQL course."),
        f("[release-cal]", "'finale released Sunday 15 Nov (week 46)' ✓", "Supports the cause."),
        f("[dq-112]", "'Weeks 46 and 47 unaffected' ✓", "Supports ruling it out."),
        f("Tone", "fine for the channel", "")
      ] }, { name: "Card", share: 40, fields: [
        f("Buttons", "Approve · Edit · Reject", "Edit changes state['answer'] before resuming."),
        f("Links", "SQL · trace", "One click to see how it was built.")
      ] }],
      raw: "┌ Analytics agent · needs approval ───────────────\n│ Q: Why did Bengali thriller watch hours drop last week?\n│ Draft: Bengali thriller watch hours fell from 65,210 …\n│ [release-cal] \"…finale released Sunday 15 Nov (week 46)…\"\n│ [dq-112] \"…Weeks 46 and 47 unaffected.\"\n│ SQL ▸   Trace ▸\n│ [ Approve ]  [ Edit ]  [ Reject ]\n└──────────────────────────────────────────────"
    }
  });

  S.push({
    n: 14, from: "you", to: "slack", type: "hit", ms: 210000, info: "You approve at 09:09 · app.stream(None, cfg) resumes from checkpoint 8 · publish node posts to #content-weekly",
    caption: "You approve. The run resumes from the saved checkpoint, the publish node runs, and the answer appears in #content-weekly four minutes after the question, with its sources.",
    why: "Resuming from the checkpoint means nothing is recomputed: no extra model calls, no chance of a different answer between the draft you approved and the message that is posted.",
    deep: "In code, resuming is app.stream(None, cfg): no new input, same thread id, and LangGraph continues from the saved 'next' node. If you had pressed Edit, the bot would call app.update_state(cfg, {'answer': your_text}) first, and the edited text would be posted. If you had pressed Reject, the thread would end there and the trace would record why, which is a free evaluation label for later. The lead now has an answer they can forward: a 26.5 percent drop explained by one title's finale, with the alternative ruled out.",
    say: "Approval resumes the paused run from its checkpoint, so exactly the reviewed draft is posted, and edits or rejections become labelled data.",
    tip: "Resume from the checkpoint: no recompute.",
    decode: {
      parts: [{ name: "Resume", share: 60, fields: [
        f("Call", "app.stream(None, cfg)", "None = no new input; continue the thread."),
        f("Runs", "publish", "Posts the approved text."),
        f("Edit path", "app.update_state(cfg, {'answer': …})", "Then resume."),
        f("Question → answer", "≈ 4 minutes", "9 s of agent work, the rest waiting for you.", true)
      ] }, { name: "Outcome", share: 40, fields: [
        f("Posted", "#content-weekly, 09:09", "With sources.", true),
        f("Lead's next step", "plan S1 catch-up promo before S2", "A decision the answer supports.", true)
      ] }],
      raw: "Human approves -> resume from the checkpoint\n   publish: posted to #content-weekly"
    }
  });

  S.push({
    n: 15, from: "graph", to: "trace", type: "write", ms: 100, info: "Trace saved · 3 LLM calls · 2 tool calls · 1 guard · E.G. 7,300 in / 460 out tokens · $0.029 · 9 s to draft · approved · added to eval set",
    caption: "The whole run is saved as a trace: every model call with its prompt and tokens, every tool call with its input and output, the guard's verdict, the approval and the cost. This question is also saved as a test case for future versions of the agent.",
    why: "You cannot improve or defend an agent you cannot see. Traces answer 'why did it say that?', show where time and money go, and turn real questions into a test set, so a prompt change next month can be checked against this one.",
    deep: "Tracing tools (LangSmith, Langfuse, or OpenTelemetry spans to your own store) record each node as a span with inputs, outputs, tokens, latency and errors. From the trace you can evaluate two things. The final answer: is it correct and supported? The trajectory: did the agent take a sensible path (notes → SQL → answer, three model calls) or wander (ten SQL calls, a tool it should not need)? Saving approved runs with their expected facts gives you a regression set grounded in real questions; rejected runs are even more valuable. Module 10 builds this into a proper evaluation, and the LLMOps course covers running it in production.",
    say: "Every run is traced span by span with tokens, latency and cost, and approved or rejected runs become test cases for checking both the answer and the path next time.",
    tip: "Trace every run; keep it as a test.",
    decode: {
      parts: [{ name: "Trace", share: 55, fields: [
        f("Spans", "planner ×3 · retrieve · guard · sql · answer · publish", "8 nodes, one trace."),
        f("Tokens", "E.G. 7,300 in · 460 out", "", true),
        f("Cost", "≈ $0.029", "", true),
        f("Time", "≈ 9 s agent · ≈ 3.5 min human", "", true)
      ] }, { name: "Eval case", share: 45, fields: [
        f("Question", "Why did Bengali thriller watch hours drop last week?", ""),
        f("Expected path", "retrieve → sql → answer", "Trajectory check."),
        f("Expected facts", "−26.5% · Byomkesh finale [release-cal] · not DQ-112", "Answer check.")
      ] }],
      raw: "trace content-weekly-w47\n  planner#1     1.2 s   1,900 in /  40 out\n  retrieve      0.2 s   3 notes\n  guard         0.04 s  clean\n  planner#2     1.4 s   2,600 in /  90 out\n  sql           0.9 s   3 rows\n  planner#3     4.9 s   2,800 in / 330 out\n  answer        0.02 s  4 claims, 2 citations\n  [interrupt]   approved by you, 09:09\n  publish       0.2 s\n  total cost ≈ $0.029 (E.G. prices)"
    }
  });
})();
