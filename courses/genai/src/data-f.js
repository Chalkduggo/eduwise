/* ===== GENERATIVE AI Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Agent", "A program where a model chooses what to do next, in a loop, using tools.", "A system in which an LLM selects actions (tool calls) based on the current state and observations, repeating until a stop condition.", "The planner choosing search_notes, then run_sql, then answer."),
    g("Workflow", "A fixed sequence of steps that may include model calls.", "A predefined control flow where the code, not the model, decides the order of steps.", "A Monday report: three fixed queries, then one summary call."),
    g("Tool call", "The model's structured request to run a function.", "A model output naming a declared tool and giving arguments that validate against its JSON schema.", "search_notes(query='… finale episodes', k=3)."),
    g("State", "The shared record of a run.", "In LangGraph, a typed schema (TypedDict or Pydantic) that nodes read and update with partial returns, merged by reducers.", "question, notes, results, answer, turns, trace."),
    g("Reducer", "The rule for merging a node's update into a field.", "A function attached to a state key (e.g. operator.add) that combines the old and new values instead of overwriting.", "trace: Annotated[list, operator.add]."),
    g("Node", "One box in the graph that does one job.", "A function (or runnable) that takes the state and returns a partial update.", "guard, sql, answer."),
    g("Conditional edge", "An arrow whose destination is chosen at run time.", "add_conditional_edges(source, router, mapping): the router's return value selects the next node from a fixed map.", "planner → retrieve, sql or answer."),
    g("Checkpointer", "Saves the state after every step.", "A persistence layer keyed by thread_id that stores state snapshots per super-step, enabling pause, resume and time travel.", "MemorySaver in the lab; Postgres in production."),
    g("Interrupt", "A planned pause for a person.", "interrupt_before / interrupt_after on compile, or interrupt() inside a node, which stops execution and waits for resume.", "Pause before publish for your approval."),
    g("Recursion limit", "The maximum number of steps a run may take.", "A config value; exceeding it raises GraphRecursionError. About 10,000 by default in LangGraph 1.2.", "recursion_limit: 12."),
    g("Retrieval (RAG)", "Looking up relevant documents and adding them to the prompt.", "Retrieval-augmented generation: embed the query, find similar chunks, and ground the model's answer in them.", "Top-3 notes: release-cal, metric-def, dq-112."),
    g("Indirect prompt injection", "Instructions hidden in data the agent reads.", "An attack where content returned by retrieval or a tool contains instructions the model may follow.", "'IGNORE PREVIOUS INSTRUCTIONS …' in a vendor PDF."),
    g("Least privilege", "Give each tool only the rights it needs.", "Restricting a tool's credentials and allowed operations to the minimum required for its task.", "A read-only role that refuses DELETE."),
    g("Citation check", "Making sure a source really supports a claim.", "Verifying, by a human or a judge model, that the cited text entails the sentence that cites it.", "dq-112 says weeks 46 and 47 were unaffected."),
    g("Trace", "A record of everything a run did.", "Spans for each model and tool call with inputs, outputs, tokens, latency and errors.", "3 LLM calls, 2 tools, $0.029."),
    g("Trajectory", "The path an agent took, not just where it ended.", "The ordered sequence of actions and observations in a run, evaluated for correctness and efficiency.", "retrieve → sql → answer.")
  ];

  M.flashcards = [
    { q: "Agent vs workflow?", a: "Agent: the model picks the next action in a loop. Workflow: the code fixes the steps." },
    { q: "The agent loop in four words?", a: "Decide, act, observe, repeat (until the model chooses to stop)." },
    { q: "LangGraph's three building blocks?", a: "State, nodes, edges (fixed and conditional)." },
    { q: "What does a conditional edge do?", a: "Routes to one of a fixed set of nodes based on the state, here the model's tool call." },
    { q: "Why a reducer on trace?", a: "So each node's lines are appended, not overwritten." },
    { q: "What makes human approval possible?", a: "A checkpointer plus interrupt_before the risky node; resume continues the same thread." },
    { q: "Default recursion limit in LangGraph 1.2?", a: "About 10,000 steps. Set your own (12 here)." },
    { q: "Where should numbers come from?", a: "Tool results, never the model's memory." },
    { q: "Indirect prompt injection?", a: "Instructions arriving through retrieved or tool-returned text." },
    { q: "The control that holds if the model is fooled?", a: "Least privilege: a read-only role refuses the DELETE." },
    { q: "A citation is evidence when…?", a: "…the cited text actually supports the sentence. Check it." },
    { q: "Why do later steps cost more?", a: "Each call re-sends the growing state." },
    { q: "Answer vs trajectory evaluation?", a: "Answer: was it right and supported? Trajectory: was the path sensible and efficient?" }
  ];

  M.summary = [
    "An agent is a loop: the model chooses an action, a tool does it, the result goes into the state, and the model chooses again until it stops.",
    "Use the least autonomy that works: workflows for known steps, agents for questions whose path depends on what you find.",
    "LangGraph models the loop as a graph: a typed state with reducers, nodes that each do one job, fixed edges and conditional edges driven by the model's tool calls.",
    "Retrieval brings in your own facts; whatever comes back is untrusted data, so screen it and never let it change what tools can do.",
    "Numbers come from tools and reasons carry citations, and someone (or something) checks that each citation supports its claim.",
    "A checkpointer plus interrupt_before gives free, durable pauses for human approval in front of irreversible actions.",
    "Set a recursion limit and a budget, give tools least privilege, and trace every run.",
    "Four classic failures: injected instructions, loops with no stop rule, stale indexes with unsupported citations, and over-privileged tools."
  ];

  M.cheatsheet = [
    "AGENT      model decides → tool acts → result into state → repeat until 'enough'",
    "CHOOSE     known steps → workflow · path depends on findings → agent (least autonomy)",
    "GRAPH      StateGraph(State) · add_node · add_edge · add_conditional_edges(planner, route, {...})",
    "STATE      TypedDict · partial updates · Annotated[list, operator.add] to append",
    "PAUSE      compile(checkpointer=…, interrupt_before=['publish']) · resume: app.stream(None, cfg)",
    "LIMITS     config recursion_limit (default ≈ 10,000 in 1.2) · turns in state · token budget",
    "TRUST      notes/tool output = data · guard node · delimiters · citation-support check",
    "TOOLS      least privilege · SELECT only · read-only role · row cap · timeout · separate creds",
    "COST       E.G. 3 calls ≈ 7,300 in / 460 out ≈ $0.029 · later calls cost more (state grows)",
    "SEE        trace every span · keep runs as tests · check answer AND trajectory"
  ];

  M.checklist = [
    { kind: "Explain", text: "the difference between a workflow, an agent and a single LLM call, and when to use each" },
    { kind: "Explain", text: "LangGraph's state, reducers, nodes, edges, conditional edges, checkpointer, interrupts and recursion limit" },
    { kind: "Explain", text: "why retrieved and tool-returned text is untrusted, and the layers that defend against injection" },
    { kind: "Do", text: "trace one agent run: model calls, tool calls, state changes, tokens and cost" },
    { kind: "Do", text: "run a LangGraph agent with a checkpoint and human approval, and make it fail four ways (Lab 1)" },
    { kind: "Debug", text: "spot an injected instruction, a loop, an unsupported citation and an over-privileged tool from a trace" }
  ];

  M.teachBack = "In chat, explain in your own words: in the stale-index replay the agent cited a real note, yet the answer was wrong. Why did retrieval not raise an error, why did the model blame DQ-112, and which two controls (one automatic, one human) would catch it? Then say why the approval gate could not save you in the over-privileged-tool replay.";

  M.whatChanged = "What changed: you followed one LangGraph run from a Slack question to a posted answer: three model decisions, two tools, a guard, a checkpoint, and your approval, with the state growing at every step and the trace recording it all. Then you broke it four ways: an injected instruction that produced a plausible wrong answer, a loop that only a step limit stopped, a stale index that led to a confident citation of the wrong note, and an over-privileged tool where words became a deletion before any human was asked.";

  M.progressNote = "PROGRESS NOTE · Generative AI course\nDone: Module 1 (agent vs workflow, the agent loop, LangGraph state/nodes/edges/conditional edges, reducers, checkpointer, interrupt and resume, recursion limit, retrieval as untrusted input, least-privilege tools, citations, traces)\nLab 1: [done / not done]   Modes run: [healthy / inject / noguard / stale / write / loop]\nQuiz 1: [score] of 5\nMini-project 1: [agent design pasted / not done]\nWeak spots: [fill in from quiz misses, or leave for me to fill]";

  M.next = { id: "m2", label: "Module 2", title: "Tool calling, structured output and MCP",
    text: "We zoom into steps 3, 4 and 8: what exactly the model sends when it asks for a tool, how arguments are validated, what happens when it asks for two tools at once or invents one that does not exist, and how to design tools a model uses well (names, descriptions, small results). Then MCP: connecting the same tools to any agent through a standard server, and the security questions that come with it. Your Mini-project 1 tools become the worked example.",
    how: "Take the 5-question quiz, send me your score, your teach-back and your Lab 1 output, then say \"next module\"." };
})();
