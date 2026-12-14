/* ===== GENERATIVE AI COURSE: config, roadmap, tracker, videos (part A) ===== */
(function () {
  function fmt(v) {
    v = v || 0;
    if (v === 0) return "0";
    if (v < 1000) return Math.round(v) + " ms";
    if (v < 60000) return (Math.round(v / 100) / 10) + " s";
    if (v < 3600000) return (Math.round(v / 6000) / 10) + " min";
    return (Math.round(v / 360000) / 10) + " h";
  }
  window.COURSE = {
    title: "Generative AI",
    current: "m1",
    storeKey: "genaix-",
    types: { req: "Request / prompt", resp: "Result back", write: "State update", hit: "Grounded answer", fail: "Unsafe or wrong" },
    fmtDur: fmt,
    fmtAt: function (v) { return "t+" + fmt(v); },
    layers: [["all", "All"], ["people", "People"], ["graph", "Graph"], ["model", "Model"], ["tools", "Tools + RAG"], ["safety", "Safety"]],
    groups: [["all", "All"], ["core", "Core"], ["build", "Build"], ["agents", "Agents"], ["prod", "Production"], ["final", "Interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score, your teach-back and your Lab 1 output in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try agent, LangGraph, state, node, edge, tool call, RAG, retrieval, checkpoint, interrupt, prompt injection, recursion limit or tokens.",
    videos: [
      { id: "jGg_1h0qzaM", title: "LangGraph (from your Learn 2026 playlist)", when: "After Module 1 · again for Module 4",
        why: "Module 1 uses LangGraph's core ideas (state, nodes, conditional edges, checkpointer, interrupt) on one run. Watch the video after playing the scene and running Lab 1, so its code maps onto pieces you have already seen move.",
        watchFor: "Where the video defines the state, which node decides the next step, how it stops the loop, and whether it uses a checkpointer. Compare each with agent_lab.py." },
      { id: "Zy7EXDONlTY", title: "Agentic AI (from your Learn 2026 playlist)", when: "Module 1 · again for Modules 5 and 6",
        why: "A second explanation of what makes a system an agent rather than a chain: the model choosing the next action in a loop, with tools.",
        watchFor: "The definition of 'agent' it uses, and any patterns it names (ReAct, plan-and-execute, reflection, multi-agent). Modules 5 and 6 cover them." },
      { id: "Mv7eiQFQQ1E", title: "Agentic AI system (from your Learn 2026 playlist)", when: "Module 1 · again for Module 11",
        why: "Systems view: how an agent fits with data, tools, memory, guardrails and evaluation in production. Useful framing for the GenAI system design interview.",
        watchFor: "Which components it draws, and where it puts human approval, evaluation and cost control. Note anything missing from Module 1's scene." },
      { id: "q08xK7Jd1nM", title: "RAG (from your Learn 2026 playlist)", when: "Module 3 (steps 5 to 7 of Module 1 as a preview)",
        why: "Retrieval-augmented generation is the agent's 'look it up' tool in Module 1, and the whole of Module 3. The AI Engineering course owns RAG basics (its Modules 3 and 4); this course covers retrieval that an agent controls.",
        watchFor: "Chunking, embeddings, top-k, reranking and how it measures retrieval quality." },
      { id: "S6jy0T85DFs", title: "AI system design (from your Learn 2026 playlist)", when: "Module 1 · again for Module 11",
        why: "How to talk through an AI system on a whiteboard: requirements first, then components, data flow, safety, evaluation and cost. Module 1's scene is one worked example of that shape.",
        watchFor: "The order in which it introduces components, and the trade-offs it names (latency, cost, quality, safety). Try narrating Module 1's agent in the same order." }
    ],
    videosNote: "I could not open YouTube from my side, so these cards are based on each video's place in your playlist and its topic, not on its contents. Tell me what each covered and I will tie it to the exact modules.",
    ownerNote: "How this course fits the library. AI Foundations owns how models learn and generate (tokens, attention, training: its Modules 7 to 9). AI Engineering owns building a single LLM feature well: prompts and structured output (its Module 2), embeddings and RAG basics (3 and 4), evaluation (6), guardrails (7) and production cost and latency (8). LLMOps will own deployment and monitoring. This course owns what sits on top: agents that plan and act in a loop, LangGraph, agentic RAG, multi-agent systems, memory, multimodal generation, adapting models, and agentic system design. Where a module needs a basic, it recaps it in two lines and links to the owner.",
    roadmap: [
      { id: "m1", n: "1", title: "Anatomy of an agent run", group: "core", gist: "One LangGraph agent answers a real analytics question: state, nodes, conditional edges, the model choosing tools, retrieval over team notes, a read-only SQL tool, a guard, a checkpoint and human approval", status: "active" },
      { id: "m2", n: "2", title: "Tool calling, structured output and MCP", group: "build", gist: "How a model asks for a tool (schemas, arguments, validation), parallel tool calls, MCP servers as a standard tool port, designing tools an agent can use well. Prompt basics recap from AI Engineering Module 2" },
      { id: "m3", n: "3", title: "Agentic RAG", group: "build", gist: "The agent decides when and what to retrieve: query rewriting, routing between sources, self-checking retrieval, citations that must support the claim, GraphRAG. RAG basics recap from AI Engineering Modules 3 and 4" },
      { id: "m4", n: "4", title: "LangGraph in depth", group: "agents", gist: "State schemas and reducers, conditional and parallel edges, subgraphs, checkpointers and time travel, interrupts and human-in-the-loop, streaming, recursion limits" },
      { id: "m5", n: "5", title: "Agent design patterns", group: "agents", gist: "Workflow or agent, ReAct, plan-and-execute, reflection and evaluator-optimizer, routing, orchestrator-workers, and when a fixed workflow beats an agent" },
      { id: "m6", n: "6", title: "Multi-agent systems", group: "agents", gist: "Supervisor, handoffs and swarms, shared vs private state, agent-to-agent protocols, cost and failure modes of many agents" },
      { id: "m7", n: "7", title: "Memory and context engineering", group: "agents", gist: "Short-term (thread state) and long-term (stores) memory, summarising long runs, what to put in the context window and what to leave out, per-user memory and privacy" },
      { id: "m8", n: "8", title: "Multimodal generation and documents", group: "build", gist: "Reading PDFs, charts and screenshots, speech in and out, image generation, extracting tables from documents into the warehouse" },
      { id: "m9", n: "9", title: "Adapting models", group: "build", gist: "Prompting vs RAG vs fine-tuning, LoRA and distillation, small models for narrow jobs, building a training set from agent traces" },
      { id: "m10", n: "10", title: "Evaluating and securing agents", group: "prod", gist: "Trajectory vs final-answer evaluation, indirect prompt injection through tools, least-privilege tools, approval gates, red-teaming an agent. Eval and guardrail basics recap from AI Engineering Modules 6 and 7" },
      { id: "m11", n: "11", title: "Agentic system design interview", group: "final", gist: "Designing an agent end to end on a whiteboard: requirements, graph, tools, data, safety, evaluation, cost; three worked cases for GCC, Big 4 and AI-company interviews" }
    ],
    tracker: {
      rows: [
        ["Course", "Generative AI · 11 modules · started 21 Nov 2026"],
        ["Angle", "Agentic AI, LangGraph and agentic RAG for an analytics leader: build, judge and explain agents that answer questions over your data. Basics link to AI Engineering and AI Foundations instead of repeating them"],
        ["Now", "Module 1 · Anatomy of an agent run"],
        ["Modules done", "0 of 11"],
        ["Hands-on", "0 of 1 · Lab 1: run a real LangGraph agent offline (no API key), then make it loop and fall for a prompt injection"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and Lab 1 output set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
