/* ===== Her reference videos (part H): agentic AI, agentic system design, production RAG, LangGraph.
   Enrichment only. The modules teach; each video is mapped to the module where it helps, with what to watch for and what to skip. ===== */
(function () {
  var C = window.COURSE, M = C.modules.m1;
  M.videos = [
    { id: "Mv7eiQFQQ1E", when: "Now · after the scene, before Module 2", title: "2,000+ Hours of Learning Agentic AI System Design in 20 Minutes", ch: "Aish Reganti", len: "about 20 min",
      why: "A fast map of how agent systems are put together. Watch it with this module's stack map open: every box she names should land on one layer of the map (app, retrieval, model, evals and ops).",
      parts: [["Module 1", "Whole video once, as a preview. Pause each time a new component appears and find its layer on the stack map."], ["Module 5", "Rewatch the parts on the agent loop and tools once you have built one."], ["Module 10", "Use it as a checklist for the AI design interview: goal, tools, memory, evals, guardrails, cost."]],
      watchFor: "Where she says a simple workflow beats an agent. Module 5 asks you to defend exactly that choice.",
      skip: "Framework names you have not met yet. The modules introduce them in order." }
  ];
  C.videos = [
    { id: "q08xK7Jd1nM", when: "Modules 4, 7 and 8", title: "Build an End-to-End Production RAG System with Guardrails, Memory, HITL, Observability and AWS Bedrock", ch: "DSwithBappy", len: "long build-along",
      why: "One worked production RAG build. Module 4 teaches the retrieval core; this shows the same pieces wired together with guardrails, human review and tracing around them.",
      parts: [["Module 4", "Ingestion, chunking, retrieval and the answer step. Compare his chunking choices with the ones you test in Module 4."], ["Module 7", "The guardrails and human-in-the-loop parts."], ["Module 8", "Observability and deployment on AWS Bedrock."]],
      watchFor: "How he checks that answers are grounded in retrieved text. Module 6 turns that into a proper eval.",
      skip: "The AWS console clicks if you work in Azure or Fabric; the design carries over, the buttons do not." },
    { id: "jGg_1h0qzaM", when: "Module 5", title: "LangGraph Complete Course for Beginners: Complex AI Agents with Python", ch: "freeCodeCamp (Vaibhav Mehra)", len: "about 3 h 9 min",
      why: "The clearest beginner path into LangGraph, the graph-of-steps way to build agents. Module 5 explains the agent loop; this shows it as nodes, edges and state.",
      parts: [["Module 5, before coding", "Type annotations and LangGraph elements (state, nodes, edges)."], ["Module 5, lab", "The small agents (1 to 5), then the AI agents with tools."], ["Module 4 and 5", "The closing RAG agent ties retrieval to tools."]],
      watchFor: "Where the graph has a fixed path versus where the model chooses the next step. That line is the difference between a workflow and an agent.",
      skip: "Python typing details you already know." },
    { id: "Zy7EXDONlTY", t: "72387s", when: "Module 5 onward, as a long reference", title: "Agentic AI: Complete Course for Beginners", ch: "freeCodeCamp (DSwithBappy)", len: "about 22 h",
      why: "A very long all-in-one course. Do not watch it end to end. Use it as a library: jump to the section that matches the module you are on.",
      parts: [["Module 2", "Pydantic sections: structured output you can validate."], ["Module 5", "LangChain single and multi-agent systems, then LangGraph workflows (sequential, parallel, conditional, iterative)."], ["Module 6 and 8", "The agentic chatbot sections: streaming, persistence, LangSmith tracing, human-in-the-loop."], ["Module 10", "Projects: custom ChatGPT-style agent from 20:06:27 (the link starts here), TripMate from 22:21:17."]],
      watchFor: "Each time it adds a framework feature, ask what problem it solves and whether a plain function call would do.",
      skip: "The opening LLM basics and async Python if Module 1 and your Python course already covered them; CI/CD to AWS and Render until you deploy something." }
  ];
})();
