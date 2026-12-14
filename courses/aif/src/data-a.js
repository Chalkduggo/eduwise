/* ===== AI FOUNDATIONS COURSE DATA: config, roadmap, tracker (part A) ===== */
(function () {
  var DAY = 86400000, BASE = (9 * 3600 + 30 * 60) * 1000; /* scene clock starts 09:30:00.000 */
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = "0" + n; return n; }
  window.COURSE = {
    title: "AI Foundations",
    current: "m1",
    storeKey: "aif-",
    types: { req: "Data / forward pass", resp: "Prediction", write: "Update", hit: "Learning signal", fail: "Failure" },
    fmtDur: function (v) {
      v = v || 0;
      if (v < 0.001) return "< 1 µs";
      if (v < 1) return Math.round(v * 1000) + " µs";
      if (v < 1000) return Math.round(v) + " ms";
      if (v < 60000) return (Math.round(v / 100) / 10) + " s";
      if (v < 3600000) return Math.round(v / 60000) + " min";
      return (Math.round(v / 360000) / 10) + " h";
    },
    fmtAt: function (v) {
      var t = BASE + (v || 0), d = Math.floor(t / DAY), r = t % DAY;
      return (d ? "Day " + (d + 1) + " " : "") + pad(Math.floor(r / 3600000)) + ":" + pad(Math.floor(r / 60000) % 60) + ":" + pad(Math.floor(r / 1000) % 60) + "." + pad(Math.floor(r) % 1000, 3);
    },
    layers: [["all", "All"], ["data", "Data"], ["model", "Model"], ["learn", "Loop"], ["use", "Test + use"]],
    groups: [["all", "All"], ["core", "Core"], ["math", "Maths"], ["ml", "Machine learning"], ["llm", "LLMs + RAG"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try loss, gradient, learning rate, weight, slope, derivative, MSE, overfitting, test set or parameter.",
    roadmap: [
      { id: "m1", n: "1", title: "How a machine learns", group: "core", gist: "One training loop end to end: data, model, loss, gradient, update, test. The map for the whole course, with the first maths (a line, squared error, slope)", status: "active" },
      { id: "m2", n: "2", title: "Vectors and matrices", group: "math", gist: "Recap only, with links: the full maths is taught in Applied Maths and Data Science and ML 2. Here only what a transformer needs: vectors as meaning, dot product as similarity, a matrix as one layer" },
      { id: "m3", n: "3", title: "Derivatives, gradients and the chain rule", group: "math", gist: "Recap only, with links: the full calculus is taught in Applied Maths and Data Science and ML 3. Here only gradients and the chain rule as backprop will use them" },
      { id: "m4", n: "4", title: "Probability, softmax and cross-entropy", group: "math", gist: "Recap only, with links: probability is taught in Applied Maths and Data Science and ML 4. Here only softmax, cross-entropy and sampling, the three pieces an LLM uses" },
      { id: "m5", n: "5", title: "Classic machine learning", group: "ml", gist: "Regression vs classification, logistic regression, trees, train/validation/test, overfitting, precision and recall" },
      { id: "m6", n: "6", title: "Neural networks and backpropagation", group: "ml", gist: "Neurons, weights, activations (ReLU), layers, backprop as the chain rule, why depth helps" },
      { id: "m7", n: "7", title: "Text as numbers: tokens and embeddings", group: "llm", gist: "Tokenizers, token ids, embedding vectors, meaning as direction, similarity search" },
      { id: "m8", n: "8", title: "Attention and the transformer", group: "llm", gist: "Query, key, value, softmax(QKᵀ/√d)·V, multi-head attention, position, the transformer block" },
      { id: "m9", n: "9", title: "How an LLM is trained and generates", group: "llm", gist: "Next-token loss, pre-training, instruction tuning, RLHF, temperature and top-p, context window, hallucination" },
      { id: "m10", n: "10", title: "RAG end to end, and the interview round", group: "llm", gist: "How retrieval feeds a model: embeddings, similarity, grounding and why it reduces hallucination, explained from the maths up. Building a production RAG app is taught in AI Engineering 3 and 4" }
    ],
    tracker: {
      rows: [
        ["Course", "AI foundations · maths to LLMs and RAG · 10 modules · started 19 Nov 2026"],
        ["Now", "Module 1 · How a machine learns"],
        ["Modules done", "0 of 10"],
        ["Hands-on labs", "0 of 1 · Lab 1: write gradient descent in 30 lines of plain Python"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module. Your AI Engineering Explorer covers building LLM apps; this course is the layer underneath it."
    },
    modules: {}
  };
})();
