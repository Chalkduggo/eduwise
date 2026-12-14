/* ===== Module 1 steps 9-15 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps, H = 3600000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 9, from: "prompt", to: "llm", type: "req", ms: 700, info: "Model API call · 3,140 input tokens · first token after 0.7 s",
    caption: "The app sends the prompt to the hosted model over HTTPS. The provider splits it into 3,140 tokens, reads them all in one parallel pass, and produces the first token of the answer after about 0.7 seconds.",
    why: "Reading input is fast because the model processes all input tokens at once. That first pass (prefill) is what you wait for before the first word appears.",
    deep: "Tokenization turns text into integer ids from the model's vocabulary (E.G. 'retention' might be one token, 'GRR' two). Each model family has its own tokenizer, so the same text costs a different number of tokens on different models; count with the provider's token-counting endpoint, not another vendor's tokenizer. The context window (E.G. 1,000,000 tokens on current large Claude models, check the model card) limits input plus output. max_tokens caps the output length. Time to first token (TTFT) grows with input length and provider load. Sampling settings such as temperature control randomness on many models, though some current APIs have removed them; either way, expect slightly different wording on each run.",
    say: "I budget tokens explicitly: input for rules and context, a max_tokens cap for output, and I track time to first token separately from total latency.",
    tip: "Prefill: all 3,140 input tokens read in parallel.",
    predict: { question: "This call has 3,140 input tokens and will produce about 240 output tokens. Where will most of the remaining wait go?",
      options: ["Reading the 3,140 input tokens, because there are 13 times more of them", "Writing the 240 output tokens, because they are generated one at a time", "The network trip to the provider"], answer: 1,
      explain: "Input is read in one parallel pass (already done: 0.7 s). Output is generated token by token, each depending on the last: E.G. 240 tokens at 60 per second is 4 seconds. So output length drives latency. Cost is a different story: here the 3,140 input tokens cost more than the 240 output tokens, even though output tokens are pricier each (step 10)." },
    decode: {
      parts: [{ name: "Request", share: 35, fields: [
        f("Endpoint", "POST /v1/messages", "One HTTPS call per answer. The model keeps nothing afterwards."),
        f("Model", "a mid-size hosted model", "E.G. Claude Sonnet 5.5. Pick per task; Module 9.", true),
        f("max_tokens", "600", "Hard cap on output. The answer stops if it hits this.", true)
      ] }, { name: "Tokens in", share: 40, fields: [
        f("System", "about 600", "Rules.", true),
        f("Documents", "about 2,300", "Retrieved chunks.", true),
        f("Question + formatting", "about 240", "", true),
        f("Total input", "3,140", "Well inside the context window, which is shared with the output.", true)
      ] }, { name: "Timing", share: 25, fields: [
        f("Time to first token", "about 0.7 s", "Prefill. Longer prompts and busy periods make this longer.", true)
      ] }],
      raw: "POST https://api.anthropic.com/v1/messages\nx-api-key: sk-ant-...            (server-side secret)\nanthropic-version: 2023-06-01\ncontent-type: application/json\n\n{ \"model\": \"claude-sonnet-5-5\",\n  \"max_tokens\": 600,\n  \"system\": \"You are Metric Helper for Example Co. Answer ONLY from ...\",\n  \"messages\": [ { \"role\": \"user\",\n                  \"content\": \"<document id=\\\"mc-0412\\\" ...> ... Question: How do we define NRR ...\" } ],\n  \"stream\": true }"
    }
  });

  S.push({
    n: 10, from: "llm", to: "guard", type: "resp", ms: 4000, info: "Streams 240 output tokens at about 60/s · 4.0 s",
    caption: "The model writes the answer one token at a time and streams them back. Each new token is chosen from a probability over the vocabulary, given everything before it. 240 tokens take about 4 seconds.",
    why: "This is the core of an LLM: predict the next token, append it, repeat. It is why answers can be fluent and wrong at the same time: the model optimises for likely text, and your prompt and documents are what make the likely text also the true text.",
    deep: "Decode speed (E.G. 30 to 150 tokens per second) depends on model size and provider. Streaming sends tokens as they are produced, so the user sees words after about 0.8 s instead of a blank screen for 4.7 s; total time is the same, perceived time is far better. Cost: 3,140 input × $2 per million = $0.0063; 240 output × $10 per million = $0.0024; total about $0.009 (E.G. list prices, check the pricing page). Note output tokens cost 5 times more each, but input dominates here because retrieval made the prompt long. Usage numbers come back in the response so you can log them.",
    say: "Latency is roughly TTFT plus output tokens divided by decode speed, so I cap answer length and stream; cost is input tokens times input price plus output times output price, and in RAG the context usually dominates.",
    tip: "Decode: one token at a time. Output length = latency.",
    decode: {
      parts: [{ name: "Answer", share: 40, fields: [
        f("Text", "'NRR measures revenue kept and grown from existing customers ... [mc-0412] ... GRR excludes expansion, so it can never exceed 100% [mc-0413].'", "Plain-language answer with chunk citations, as the rules asked.", true),
        f("Stop reason", "end_turn", "The model finished naturally. 'max_tokens' would mean it was cut off.", true)
      ] }, { name: "Usage", share: 35, fields: [
        f("input_tokens", "3,140", "", true),
        f("output_tokens", "240", "", true),
        f("Speed", "about 60 tokens/s", "", true)
      ] }, { name: "Cost", share: 25, fields: [
        f("Input", "3,140 × $2/M = $0.0063", "E.G. price.", true),
        f("Output", "240 × $10/M = $0.0024", "E.G. price.", true),
        f("Total", "about $0.009", "2,000 questions a day ≈ $17 a day.", true)
      ] }],
      raw: "event: content_block_delta  data: {\"delta\":{\"text\":\"NRR measures\"}}\nevent: content_block_delta  data: {\"delta\":{\"text\":\" revenue kept\"}}\n...   (about 240 tokens later)\nevent: message_delta  data: {\"delta\":{\"stop_reason\":\"end_turn\"},\n                             \"usage\":{\"input_tokens\":3140,\"output_tokens\":240}}"
    }
  });

  S.push({
    n: 11, from: "guard", to: "app", type: "resp", ms: 20, info: "Output check: citations real · no PII · format OK",
    caption: "Output guardrails check the answer: every cited chunk id was really retrieved, no personal data appears, no links to outside sites, and it is within the length limit.",
    why: "The model's output is untrusted until checked. A citation to a chunk that was never retrieved is a strong sign of invention, and is cheap to detect.",
    deep: "Output checks range from cheap and certain (does every [id] exist in the retrieved set? does the JSON match the schema? any email addresses or URLs outside an allowlist?) to expensive and fuzzy (a second, smaller model judging whether each sentence is supported by the documents, called a groundedness check). Checks run on streamed chunks where possible, with final checks at the end. A failed check can trigger a retry with a stricter prompt, a fallback message, or a block.",
    say: "I validate outputs deterministically where I can, like citation ids, schemas and URL allowlists, and use model-based groundedness checks where I must.",
    tip: "Output guardrails: citations, PII, links, format.",
    decode: {
      parts: [{ name: "Checks", share: 70, fields: [
        f("Citations", "mc-0412, mc-0413 · both retrieved", "Each cited id must be one of the 5 chunks. Passed.", true),
        f("PII", "none", "", true),
        f("Links", "none outside allowlist", "Blocks answers that send users to unknown sites.", true),
        f("Length", "171 words", "Under the 200-word rule.", true)
      ] }, { name: "Cost", share: 30, fields: [
        f("Time", "about 20 ms", "Rule-based checks only. A model-based groundedness check would add about 0.5 to 1 s.", true)
      ] }],
      raw: "{ \"citations\": { \"cited\": [\"mc-0412\",\"mc-0413\"], \"all_retrieved\": true },\n  \"pii\": [], \"external_links\": [], \"words\": 171, \"decision\": \"pass\" }"
    }
  });

  S.push({
    n: 12, from: "app", to: "user", type: "resp", ms: 40, info: "Answer shown with 2 source links · total about 4.9 s",
    caption: "The manager sees the answer appear word by word, with two source links to the metric catalogue. From her click to the last word: about 4.9 seconds, with the first words after about 0.8.",
    why: "Citations let the user check the answer and build trust; they also turn 'the AI said so' into 'the finance catalogue says so'.",
    deep: "Good AI UX shows sources, says when it does not know, and makes feedback one click. The app converts chunk ids into links to the catalogue page and section. If the user asks a follow-up ('and what was it last quarter?'), the app sends this whole exchange again with the new question, because the model keeps no memory, and that question needs live data from the warehouse, which is tool use (Module 5).",
    say: "Answers ship with sources and a visible 'I don't know' path; follow-ups resend history because the model is stateless.",
    tip: "Streamed answer plus citations, about 4.9 s end to end.",
    decode: {
      parts: [{ name: "Shown to user", share: 60, fields: [
        f("Answer", "NRR includes expansion; GRR does not and caps at 100%", "In plain words, with the formula.", true),
        f("Sources", "Metric catalogue › NRR, › GRR", "Clickable. Built from chunk ids.", true)
      ] }, { name: "Timing", share: 40, fields: [
        f("First words", "about 0.8 s", "Thanks to streaming.", true),
        f("Complete", "about 4.9 s", "Mostly the model writing.", true)
      ] }],
      raw: "{ \"answer\": \"At Example Co, net revenue retention (NRR) is ... [1] ... Gross revenue retention (GRR) ... [2]\",\n  \"sources\": [ {\"n\":1, \"title\":\"Metric catalogue › NRR\", \"url\":\"/catalogue/nrr\"},\n               {\"n\":2, \"title\":\"Metric catalogue › GRR\", \"url\":\"/catalogue/grr\"} ] }"
    }
  });

  S.push({
    n: 13, from: "app", to: "trace", type: "write", ms: 5, info: "Trace written: prompt v7, chunk ids, tokens, cost, latency",
    caption: "In the background the app writes a trace: the prompt version, the chunks retrieved and their scores, guardrail results, token counts, cost, latency, the model name and the answer.",
    why: "LLM apps fail quietly: there is no stack trace when an answer is wrong. The trace is how you find out later why an answer was what it was.",
    deep: "A trace is a structured record of one request with a span per step (embed, search, model call, checks), like application tracing with OpenTelemetry. It answers questions such as 'which questions retrieve nothing?', 'what does an average question cost?', 'did p95 latency jump after we switched models?'. Traces contain user questions and company data, so they need access control and a retention policy too. Tools: Langfuse, LangSmith, Arize Phoenix, or plain tables in your warehouse, which suits a data team.",
    say: "Every request produces a trace with retrieval results, token usage, cost and latency per span; that is my debugging tool and my eval data source.",
    tip: "Observability: record what the model saw and did.",
    decode: {
      parts: [{ name: "Trace record", share: 70, fields: [
        f("trace_id", "tr_5c21…", "", true),
        f("prompt_version", "v7", "Lets you compare versions.", true),
        f("retrieved", "mc-0412 0.88, mc-0413 0.84, …", "What the model saw.", true),
        f("tokens", "3,140 in · 240 out", "", true),
        f("cost_usd", "0.0087", "E.G. at list prices.", true),
        f("latency", "TTFT 0.7 s · total 4.9 s", "", true)
      ] }, { name: "Care", share: 30, fields: [
        f("Contains", "questions + company text", "Treat traces as sensitive data: access control and retention.")
      ] }],
      raw: "INSERT INTO llm_traces (trace_id, user_id, prompt_version, model, chunk_ids,\n  input_tokens, output_tokens, cost_usd, ttft_ms, total_ms, guard_in, guard_out, answer)\nVALUES ('tr_5c21', 'u_2291', 'v7', 'claude-sonnet-5-5', '{mc-0412,mc-0413,fw-1180,dn-0077,gl-0031}',\n  3140, 240, 0.0087, 700, 4900, 'pass', 'pass', 'At Example Co, net revenue retention ...');"
    }
  });

  S.push({
    n: 14, from: "user", to: "app", type: "write", at: 30000, ms: 300, info: "Thumbs up · 'clear, matches finance'",
    caption: "Half a minute later the manager clicks thumbs up. The feedback is attached to the same trace.",
    why: "User feedback is the cheapest online quality signal you have. It is sparse and biased (people mostly click when annoyed), but it points you at the questions worth adding to the eval set.",
    deep: "Online evaluation uses signals from real traffic: thumbs, copy-to-clipboard, follow-up rephrasing (a hint the first answer missed), escalation to a human. Offline evaluation uses a fixed golden set (step 15). You need both: online tells you what real users hit, offline tells you whether a change made things better or worse before it ships.",
    say: "I combine sparse online signals like feedback and rephrasing with a fixed offline golden set; feedback feeds new cases into that set.",
    tip: "Online signal, linked to the trace.",
    decode: {
      parts: [{ name: "Feedback", share: 60, fields: [
        f("Rating", "up", "", true),
        f("Comment", "clear, matches finance", "Optional free text.", true)
      ] }, { name: "Use", share: 40, fields: [
        f("Joined to", "trace tr_5c21", "So you know exactly which prompt, chunks and model earned it.")
      ] }],
      raw: "POST /feedback\n{ \"trace_id\": \"tr_5c21\", \"rating\": \"up\", \"comment\": \"clear, matches finance\" }"
    }
  });

  S.push({
    n: 15, from: "trace", to: "eval", type: "hit", at: 16 * H, ms: 18 * 60000, info: "Nightly eval: 200 golden questions · 94% correct, 97% grounded",
    caption: "At 02:15 the eval suite re-asks 200 golden questions with known good answers, plus a sample of yesterday's real traces, and scores them. Tonight: 94% correct, 97% grounded, 3 regressions flagged for review.",
    why: "You cannot see quality by reading a few answers. A fixed test set, run on every prompt, model or index change, is how you know whether a change helped.",
    deep: "A golden set is a list of questions with expected answers or facts (written with the finance team). Scoring mixes exact checks (does the answer contain the right formula? cite the right chunk?) with an LLM-as-judge (a model grading answers against a rubric, itself checked against human grades). Metrics: correctness, groundedness (every claim supported by retrieved text), retrieval hit rate (was the right chunk in the top 5?), refusal correctness (did it say 'I don't know' when it should?), cost and latency. Module 6 builds this properly.",
    say: "Before any change ships I run the golden set and compare against the baseline: correctness, groundedness, retrieval hit rate, cost and latency.",
    tip: "Offline evals: the test suite for a probabilistic system.",
    decode: {
      parts: [{ name: "Run", share: 35, fields: [
        f("Questions", "200 golden + 300 sampled traces", "Golden ones have known answers; sampled ones are judged.", true),
        f("Duration", "about 18 min", "Runs at night, in parallel batches.", true)
      ] }, { name: "Scores", share: 45, fields: [
        f("Correct", "94%", "Matches the expected answer.", true),
        f("Grounded", "97%", "Claims supported by retrieved chunks.", true),
        f("Retrieval hit@5", "96%", "The right chunk was in the top 5.", true),
        f("Regressions", "3", "Questions that passed yesterday and fail today.", true)
      ] }, { name: "Cost", share: 20, fields: [
        f("Eval spend", "about $6", "500 answers plus judge calls. Cheap insurance.", true)
      ] }],
      raw: "eval run 2026-11-20T02:15Z  prompt=v7  model=claude-sonnet-5-5  index=2026-11-19\n  golden      200   correct 188 (94.0%)   grounded 194 (97.0%)   hit@5 192 (96.0%)\n  sampled     300   judged ok 281 (93.7%)\n  regressions   3   q041 'ARR vs MRR'   q117 'churn window'   q156 'logo churn'\n  avg cost $0.0089 · p95 latency 6.8 s"
    }
  });
})();
