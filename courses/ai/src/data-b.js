/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 25-minute lab",
  title: "Anatomy of an LLM app",
  subtitle: "One question through a company's 'Metric Helper' assistant",
  scenario: "A sales manager opens the company BI portal and asks the built-in assistant, Metric Helper: 'How do we define net revenue retention (NRR), and how is it different from gross revenue retention?' The answer must use the company's own metric definitions, not the internet's. The question passes through input checks, an embedding model, a vector index, a prompt builder, a hosted large language model (LLM), output checks, a trace log and, that night, an evaluation run. At every hop the decode shows what that part does, what it costs, and the real request or payload.",
  fits: "Module 1 of 10. It is the map for the whole course: the prompt builder becomes Module 2, the embedding model and vector index are Modules 3 and 4 (RAG), tool calls are Module 5, the eval node is Module 6, the guardrails node is Module 7, and the cost and latency numbers you meet here are Module 8.",
  whyDefault: "Following one question end to end shows that an 'AI feature' is mostly ordinary engineering around one model call: getting the right data in, checking what comes out, and measuring it. That surrounding system is what AI engineering means.",
  goal: [
    "Explain what an LLM does in one sentence (predict the next token), and what a token and a context window are, with rough numbers",
    "Trace one question through a retrieval-augmented LLM app and say what each component adds",
    "Estimate the cost and latency of one LLM call from its input and output token counts, and say which part drives which",
    "Name four ways an LLM app fails (wrong or stale context, no context, prompt injection, overstuffed context) and the usual fix for each"
  ],
  essential: [
    ["Essential", "An LLM predicts the next token, one at a time, from everything in its context window"],
    ["Essential", "Tokens: the unit of input, output, price and limits (roughly 3 to 4 characters of English text each)"],
    ["Essential", "The model knows nothing about your company: you must put the facts into the prompt (grounding)"],
    ["Essential", "Cost = input tokens × input price + output tokens × output price; latency is mostly output tokens"],
    ["Essential", "The AI engineering stack: app, retrieval, prompt, model, guardrails, traces, evals"],
    ["Good to know", "Time to first token vs total time, and why streaming makes answers feel faster"],
    ["Good to know", "AI engineer vs ML engineer vs data scientist: building with models vs training them"],
    ["Optional now", "Exact model prices and context sizes (they change every few months; always check the provider's pricing page)"]
  ],
  preCheck: [
    { q: "You ask a general-purpose LLM, with no extra context, 'What was our company's NRR last quarter?' What is the most likely result?",
      options: ["It looks the number up in your warehouse", "It either says it cannot know, or produces a plausible-sounding but invented answer", "It refuses because the question is about money"], answer: 1,
      explain: "A model only knows what was in its training data plus what is in the prompt. Your private numbers are in neither, so the app has to fetch them and put them in the prompt (Modules 4 and 5). If it does not, the model may fill the gap with something fluent and wrong: a hallucination." },
    { q: "Which is closest to what a 'token' is?",
      options: ["One word, always", "A chunk of text, often a word piece of about 3 to 4 characters in English", "One sentence"], answer: 1,
      explain: "Tokenizers split text into common pieces: 'retention' might be one or two tokens, a rare name several. Non-English text and code often use more tokens per word. Prices, limits and speed are all measured in tokens." },
    { q: "An LLM answer takes 5 seconds. Where does most of that time usually go?",
      options: ["Sending the question over the network", "Reading the input prompt", "Generating the output, one token at a time"], answer: 2,
      explain: "The model reads the whole prompt in one parallel pass (fast), but writes the answer token by token, each one depending on the last. Long answers are slow answers. You will see this split in step 9 and 10." }
  ],
  analogy: {
    text: "Think of the LLM as a brilliant new contractor who has read most of the public internet but has never seen your company. Every time you ask a question you must hand them a briefing pack: the rules of the job (the system prompt), the relevant pages from your own files (retrieved context), and the question. They read the whole pack very quickly, then write the answer one word at a time, and you pay by the page, both for the pack they read and for what they write. A librarian (retrieval) finds the right pages for the pack. A reviewer (guardrails) checks the pack before it goes in and the answer before it goes out. A logbook (traces) records every job, and every night a supervisor (evals) re-asks a set of known questions to check the contractor is still right.",
    breaksWhen: "A human contractor remembers yesterday. An LLM call remembers nothing between requests: any 'memory' is your app putting earlier messages back into the pack. And a human knows when they are guessing; a model can sound exactly as confident when it is wrong, which is why the reviewer and the nightly checks matter."
  },
  overview: {
    simple: "A large language model (LLM) is a program that continues text: given everything in front of it, it predicts the next small piece of text (a token), adds it, and repeats. It has read a huge amount of public text, so it writes and reasons well, but it knows nothing about your company and nothing after its training date. An LLM app is the system around the model that makes it useful and safe: it finds your relevant documents, builds a prompt that contains them, calls the model, checks the answer, and records everything so you can measure quality. You pay per token, both the tokens you send in and the tokens it writes out, and the answer arrives one token at a time. AI engineering is building and running that whole system, not training the model.",
    detailed: "The model sees one context window: a sequence of tokens up to a fixed limit (E.G. 200,000 to 1,000,000 tokens on current large hosted models; check the model card). Everything the model 'knows' for this request must be inside it: the system prompt (instructions and rules), conversation history, retrieved context, tool results and the user's message. Inference has two phases. Prefill processes all input tokens in parallel and produces the first output token; its time is the time to first token (TTFT, E.G. 0.3 to 2 s, growing with input length). Decode then generates output tokens one by one (E.G. 30 to 150 tokens per second depending on model size and provider). The model is stateless between calls and, unless told otherwise, non-deterministic: the same prompt can give different wording. Grounding means supplying facts in the prompt and instructing the model to answer only from them, with citations; retrieval-augmented generation (RAG) does that automatically by embedding the question as a vector, finding similar document chunks in a vector index, and inserting them. Around the call sit guardrails (input checks for personal data or injection; output checks for format, citations and policy), tracing (every prompt, chunk, token count, latency and cost logged) and evaluation (scoring answers against a golden set of known questions).",
    interview: "Frame an LLM app as a pipeline with one probabilistic component: retrieve, build prompt, call model, validate, log, evaluate. Lead with the constraints: context window and token budget, cost per request (input tokens dominate when you retrieve a lot; output tokens dominate latency), rate limits in tokens per minute, and non-determinism. Say how you ground answers (RAG with citations and a 'say you don't know' rule), how you defend (treat retrieved text as untrusted data, validate output, least privilege for tools), and how you know it works (a golden eval set run on every prompt or model change, plus online feedback). Avoid claiming fine-tuning is how you teach a model company facts: for facts that change, retrieval is cheaper, fresher and auditable; fine-tuning shapes style and behaviour."
  },
  tradeoffs: [
    "More retrieved context gives the model more evidence but costs more, adds latency, and can bury the key fact; a few well-chosen chunks usually beat many",
    "A bigger model answers harder questions better but costs more per token and is slower; many apps route easy questions to a small model (Module 8)",
    "Longer, more detailed answers feel helpful but every output token adds latency and cost; ask for the length you need",
    "Strict output checks catch bad answers but add latency and some false blocks; tune them with eval data, not by guesswork",
    "Hosted model APIs are fastest to start and strongest today; self-hosted open models give control over data and cost at volume but add GPU and operations work (Module 9)"
  ],
  facts: {
    problem: "People want answers in plain language from the company's own knowledge and data, faster than searching wikis or waiting for an analyst, without the answer being made up, leaking data, or costing too much.",
    useWhen: "The task is language-shaped (explain, summarise, classify, extract, draft, answer from documents), a good-enough answer is valuable, and you can check or tolerate occasional mistakes.",
    avoidWhen: "An exact, rule-based answer exists (a SQL query, a lookup, a formula): compute it directly. Avoid when there is no way to check correctness and an error is costly, or when the facts it needs are not available to put in the prompt.",
    numbers: "E.G. 1 token ≈ 3 to 4 English characters ≈ 0.75 words. Prompt here 3,140 tokens in, 240 out. Time to first token 0.7 s, decode 60 tokens/s, so about 4.7 s in the model. E.G. price $2 per million input tokens and $10 per million output tokens gives about $0.009 per question. Embedding call about 25 ms; vector search about 8 ms.",
    tools: "Hosted models: Anthropic Claude, OpenAI GPT, Google Gemini (also via AWS Bedrock, Google Vertex AI, Azure). Open-weight: Llama, Mistral, Qwen, run with Ollama or vLLM. Vector search: pgvector, Pinecone, Qdrant, Weaviate, Azure AI Search. Frameworks: LangChain, LlamaIndex. Tracing and evals: Langfuse, LangSmith, Arize Phoenix, Braintrust. Check current versions and pricing.",
    failsHow: "Stale or wrong retrieved document (confident wrong answer), retrieval down and the model answers from memory (hallucination), instructions hidden in a document hijack the model (prompt injection), or the whole wiki is stuffed into every prompt (slow, expensive, and the key fact gets lost)."
  },
  layers: { app: ["user", "app", "prompt", "guard"], retrieval: ["app", "embed", "vec"], model: ["prompt", "llm"], ops: ["app", "trace", "eval"] },
  seqOrder: ["user", "app", "guard", "embed", "vec", "prompt", "llm", "trace", "eval"],
  zones: [
    { id: "users", x: 12, y: 18, w: 126, h: 470, label: "USER", cls: "az" },
    { id: "appz", x: 146, y: 18, w: 156, h: 470, label: "YOUR APP", cls: "region" },
    { id: "retr", x: 310, y: 18, w: 206, h: 470, label: "RETRIEVAL", cls: "region" },
    { id: "model", x: 524, y: 18, w: 176, h: 470, label: "MODEL PROVIDER", cls: "az" },
    { id: "obs", x: 708, y: 18, w: 160, h: 470, label: "TRACES + EVALS", cls: "region" }
  ],
  nodes: [
    { id: "user", kind: "person", label: "Sales manager", short: "User", sub: "BI portal · browser", x: 75, y: 250 },
    { id: "prompt", kind: "doc", label: "Prompt builder", short: "Prompt", sub: "template v7", x: 224, y: 105 },
    { id: "app", kind: "fleet", label: "Assistant API", short: "App", sub: "Python · 2 pods", x: 224, y: 255 },
    { id: "guard", kind: "gateway", label: "Guardrails", short: "Guard", sub: "input + output checks", x: 224, y: 405 },
    { id: "embed", kind: "chip", label: "Embedding model", short: "Embed", sub: "text → 1,024 numbers", x: 413, y: 110 },
    { id: "vec", kind: "cylinder", label: "Vector index", short: "Vectors", sub: "pgvector · 12,400 chunks", x: 413, y: 400 },
    { id: "llm", kind: "cloud", label: "Hosted LLM", short: "LLM", sub: "model API · HTTPS", x: 612, y: 255 },
    { id: "trace", kind: "tray", label: "Trace store", short: "Traces", sub: "every call logged", x: 788, y: 150 },
    { id: "eval", kind: "chart", label: "Eval suite", short: "Evals", sub: "200 golden questions", x: 788, y: 390 }
  ],
  links: [
    { from: "user", to: "app" }, { from: "app", to: "guard" }, { from: "app", to: "embed" }, { from: "app", to: "vec" },
    { from: "app", to: "prompt" }, { from: "prompt", to: "llm" }, { from: "llm", to: "guard" }, { from: "llm", to: "app" },
    { from: "app", to: "trace" }, { from: "trace", to: "eval" }
  ],
  infoAt: [14, 508],
  load: { min: 1, max: 3000, start: 50, unit: "questions/min" },
  loadModel: function (r, f) {
    var stuff = f.id === "stuff", tokIn = stuff ? 182000 : 3140, secs = stuff ? 18 : 4.7, use = {};
    use.llm = r * tokIn / 2000000;
    use.app = (r / 60) * secs / 200;
    if (!stuff) { use.vec = r / 50000; use.embed = r / 20000; }
    var over = Object.keys(use).some(function (k) { return use[k] >= 1; });
    var cost = tokIn * 2 / 1e6 + 240 * 10 / 1e6, perHour = cost * r * 60;
    return { use: use, ok: !over,
      line1: r.toLocaleString("en-IN") + " QUESTIONS/MIN · " + tokIn.toLocaleString("en-IN") + " INPUT TOKENS EACH" + (stuff ? " (WHOLE WIKI)" : ""),
      line2: (over ? "Provider rate limit hit: E.G. a 2,000,000 input-tokens-per-minute cap returns HTTP 429. " + (stuff ? "Stuffing the wiki hits it at about 11 questions/min." : "Next steps: prompt caching, fewer chunks, a higher usage tier, a smaller model for easy questions (Module 8).")
        : "Within limits. ") + " E.G. $" + cost.toFixed(4) + " per question, about $" + Math.round(perHour).toLocaleString("en-IN") + " per hour at this rate." };
  },
  steps: []
};
