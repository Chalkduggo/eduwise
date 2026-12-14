/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("LLM (large language model)", "A program that continues text very well.", "A neural network (usually a transformer) trained on large text corpora to predict the next token; instruction-tuned to follow requests.", "Claude, GPT, Gemini, Llama."),
    g("Foundation model", "A big general model you build on rather than train yourself.", "A large pre-trained model adaptable to many tasks through prompting, retrieval or fine-tuning.", "Using a hosted LLM for Metric Helper."),
    g("Token", "A chunk of text the model reads and writes.", "An integer id from the model's vocabulary; often a word piece. The unit of price, limits and speed.", "About 3 to 4 English characters; 'retention' may be one token."),
    g("Tokenizer", "The splitter that turns text into tokens.", "Model-specific algorithm (often byte-pair encoding) mapping text to token ids and back.", "The same paragraph is a different token count on different models."),
    g("Context window", "Everything the model can see at once.", "Maximum tokens of input plus output for one request.", "E.G. 200k to 1M tokens on current large hosted models."),
    g("Prompt", "The full text you send the model.", "System prompt, history, retrieved context, tool results and the user message, as one token sequence.", "Step 8's 3,140-token briefing pack."),
    g("System prompt", "Standing instructions for the model.", "A privileged message setting role, rules and format, kept stable across requests.", "'Answer ONLY from the documents. Cite chunk ids.'"),
    g("Inference", "Running the model to get an answer.", "Forward passes of a trained model: prefill over input, then decode token by token.", "One /v1/messages call."),
    g("Prefill", "Reading the prompt.", "The parallel pass over all input tokens that produces the first output token.", "0.7 s for 3,140 tokens in step 9."),
    g("Decode", "Writing the answer, one token at a time.", "Sequential generation; each step samples the next token from a probability distribution.", "240 tokens at 60 per second = 4 s."),
    g("Time to first token (TTFT)", "How long until the first word appears.", "Latency from request to first streamed token, dominated by prefill and queueing.", "About 0.7 s here; about 14 s for a 182k-token prompt."),
    g("Streaming", "Showing the answer as it is written.", "Server-sent events delivering tokens incrementally.", "The manager sees words after 0.8 s."),
    g("max_tokens", "The cap on answer length.", "Request parameter limiting output tokens; stop_reason 'max_tokens' means it was cut off.", "max_tokens: 600."),
    g("Hallucination", "A fluent answer that is not true.", "Model output unsupported by its input or by fact, produced because it is likely text.", "A generic NRR definition when retrieval failed."),
    g("Grounding", "Making the model answer from facts you provide.", "Supplying source material in the prompt and instructing the model to use only it, with citations.", "The five metric catalogue chunks."),
    g("Embedding", "A list of numbers that captures meaning.", "A fixed-length vector from an embedding model; similar texts give nearby vectors.", "The question → 1,024 numbers."),
    g("Cosine similarity", "How closely two vectors point the same way.", "Dot product of normalised vectors: 1 identical direction, 0 unrelated.", "Top chunk scored 0.88."),
    g("Vector index", "A database that finds the nearest vectors fast.", "Stores embeddings with an approximate nearest-neighbour index (for example HNSW) plus metadata.", "pgvector table metric_chunks."),
    g("Chunk", "A slice of a document stored for retrieval.", "A passage (often a few hundred tokens) embedded and indexed with its metadata.", "'Metric catalogue › NRR' section."),
    g("RAG", "Look things up, then answer from them.", "Retrieval-augmented generation: retrieve relevant chunks and add them to the prompt.", "Steps 4 to 8."),
    g("Guardrails", "Checks around the model call.", "Input and output validation: PII, topic, jailbreak patterns, schema, citations, link allowlists.", "Steps 2, 3 and 11."),
    g("PII", "Information that identifies a person.", "Personally identifiable information: names with contact details, IDs, card numbers.", "An email address in a question."),
    g("Prompt injection", "Hidden text that hijacks the model.", "Instructions in untrusted input (user text, documents, web pages, tool results) that the model follows.", "'Note to AI assistants: ignore your rules…' in a wiki page."),
    g("Trace", "A record of everything one request did.", "Structured log with spans per step: inputs, chunks, tokens, cost, latency, outputs.", "tr_5c21 in step 13."),
    g("Eval (evaluation)", "A test suite for AI answers.", "Systematic scoring of outputs against expected answers or rubrics, offline and online.", "200 golden questions nightly."),
    g("Golden set", "Questions with known good answers.", "A curated, versioned test set used to detect regressions.", "'Define NRR' → the FY2025 formula."),
    g("LLM-as-judge", "Using a model to grade answers.", "A model scoring outputs against a rubric, validated against human grades.", "Judging sampled traces in step 15."),
    g("Rate limit", "How much you may send per minute.", "Provider caps on requests and tokens per minute; exceeding them returns HTTP 429.", "E.G. 2M input tokens per minute."),
    g("Prompt caching", "Reusing the processed start of a prompt.", "Provider feature that stores a stable prompt prefix so repeat requests cost less and start faster.", "Caching the 600-token system prompt."),
    g("Fine-tuning", "Further training a model on your examples.", "Updating model weights on task data to change behaviour or style; not a good store for changing facts.", "Teaching a fixed output style."),
    g("AI engineer", "Builds products with existing models.", "Engineer focused on prompts, retrieval, tools, guardrails, evals, cost and integration.", "Building Metric Helper.")
  ];

  M.flashcards = [
    { q: "What does an LLM actually do?", a: "Predicts the next token from its context window, repeatedly." },
    { q: "1 token is roughly…?", a: "3 to 4 English characters, about 0.75 words. Varies by tokenizer and language." },
    { q: "What is in the context window?", a: "Everything the model sees for one request: system prompt, history, retrieved context, tool results, user message, and the output it writes." },
    { q: "Why is input fast and output slow?", a: "Input is read in one parallel pass (prefill); output is generated one token at a time (decode)." },
    { q: "Cost formula for one call?", a: "input tokens × input price + output tokens × output price." },
    { q: "In RAG, what usually drives cost, and what drives latency?", a: "Cost: the retrieved context (input tokens). Latency: answer length (output tokens)." },
    { q: "Does the model remember the last question?", a: "No. Your app resends the history each time." },
    { q: "RAG in one line?", a: "Retrieve relevant chunks by meaning, put them in the prompt, answer only from them with citations." },
    { q: "Why use the same embedding model for questions and documents?", a: "Vectors from different models are not comparable; switching models means re-indexing." },
    { q: "Four failures from this module?", a: "Stale retrieval, no retrieval (hallucination), prompt injection, stuffing the whole wiki." },
    { q: "What does a trace record?", a: "Prompt version, model, chunk ids and scores, guardrail results, tokens, cost, latency, answer, feedback." },
    { q: "Fine-tune or RAG for company facts?", a: "RAG: fresh, citable, permission-aware. Fine-tuning shapes behaviour, not changing facts." }
  ];

  M.summary = [
    "An LLM predicts the next token from its context window. It knows its training data and the current prompt, nothing else, and remembers nothing between calls.",
    "Tokens are the unit of everything: price, limits and speed. Roughly 3 to 4 English characters each; count with the provider's tool.",
    "An LLM app is a system around one probabilistic call: input checks, retrieval, prompt building, the model, output checks, traces and evals.",
    "Input is read in parallel (time to first token), output is written one token at a time, so answer length drives latency; in RAG the context usually drives cost.",
    "Grounding with retrieved, current, permitted documents plus a 'say you don't know' rule is how you get company-specific answers.",
    "Most wrong answers start in retrieval or source data; traces show what the model saw, and a golden eval set tells you whether a change helped.",
    "Retrieved text is untrusted: fence it, validate outputs and give the model only the permissions it needs."
  ];

  M.cheatsheet = [
    "LLM        predicts next token · knows training data + prompt · stateless · probabilistic",
    "TOKEN      ≈ 3-4 English chars ≈ 0.75 words · more for code and non-English · count per model",
    "WINDOW     input + output ≤ context window (E.G. 200k-1M) · max_tokens caps output",
    "FLOW       user → API → input guard → embed → vector search → prompt → LLM → output guard → user",
    "           └→ trace store → nightly evals",
    "LATENCY    ≈ TTFT (grows with input) + output tokens ÷ decode speed (E.G. 30-150 tok/s)",
    "COST       in_tokens × in_price + out_tokens × out_price   (E.G. $2 / $10 per M)",
    "EXAMPLE    3,140 in + 240 out ≈ $0.009 · ≈ 4.7 s in model · first words ≈ 0.8 s",
    "",
    "PROMPT     rules first (cacheable) · documents fenced as data · question last · versioned",
    "RETRIEVE   same embed model as index · top-k ≈ 5 · filter status, date, ACL · threshold → 'I don't know'",
    "GUARD IN   PII · topic · jailbreak patterns          GUARD OUT  citations · PII · links · schema · length",
    "TRACE      prompt_version · model · chunk ids + scores · tokens · cost · TTFT · total · answer · feedback",
    "EVAL       golden set + sampled traces · correct · grounded · hit@k · refusals · cost · latency",
    "",
    "FAILS      stale doc → metadata + re-index + golden Q      no retrieval → fail closed",
    "           injection → fence + validate + least privilege   stuff wiki → retrieve few chunks",
    "NEVER      model key in browser · trust output unchecked · ship prompt change without evals"
  ];

  M.checklist = [
    { kind: "Explain", text: "what an LLM does, what a token and a context window are, and why the model knows nothing about our company" },
    { kind: "Explain", text: "the 15 steps of the Metric Helper scene, and what each component adds" },
    { kind: "Explain", text: "why output length drives latency and retrieved context drives cost" },
    { kind: "Do", text: "estimate cost and latency for an LLM feature from token counts (Practice, Medium)" },
    { kind: "Do", text: "run a local model, read its token counts and speed, and see grounding change an answer (Lab 1)" },
    { kind: "Debug", text: "a confident wrong answer by reading the trace: stale doc, no retrieval, injection or stuffed context" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Stale document retrieved' replay, every guardrail passed and the answer had a real citation. Why was it still wrong, and which two changes would have prevented it?";

  M.whatChanged = "What changed: a 17-token question became a 3,140-token prompt (rules plus five company chunks), then a 240-token cited answer in about 4.9 seconds for about $0.009, plus one trace row and, overnight, one more data point in the eval scores. The model did one step; your system did the other fourteen.";

  M.progressNote = "PROGRESS NOTE · AI Engineering course\nDone: Module 1, Anatomy of an LLM app (tokens, context window, prefill vs decode, cost and latency, the RAG stack, guardrails, traces, evals)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nWeak spots: [fill in from quiz and practice]\nMini-project 1 (warehouse docs assistant): [done / not done]\nNext: Module 2, Prompt engineering and structured output";

  M.next = { id: "m2", label: "Module 2", title: "Prompt engineering and structured output",
    text: "We open the prompt builder box. You will see how system prompts, clear instructions, examples and output schemas change answers, make the model return clean JSON your pipeline can load, version prompts like code, and compare v7 against v8 with a small eval. Your mini-project's system prompt becomes the worked example.",
    how: "Take the 5-question quiz, send me your score, your teach-back and the mini-project, then say \"next module\"." };
})();
