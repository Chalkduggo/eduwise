/* ===== Module 1: compare tab, lab, quiz (part G) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function sci(v) {
    if (v >= 1e9) return "10^" + Math.round(Math.log10(v)) + (v >= 1e12 ? " (overflow)" : "");
    if (v >= 1e5) return v.toExponential(1);
    if (v >= 100) return Math.round(v).toLocaleString("en-IN");
    if (v >= 0.01) return String(Math.round(v * 1000) / 1000);
    return v.toExponential(1);
  }
  function cnt(v) {
    var u = [[1e12, " T"], [1e9, " B"], [1e6, " M"], [1e3, " k"]];
    for (var i = 0; i < u.length; i++) if (v >= u[i][0]) return (Math.round(v / u[i][0] * 10) / 10) + u[i][1];
    return String(v);
  }

  M.compare = {
    bars: [
      { title: "Loss by epoch at three learning rates",
        sub: "Mean squared error on the 4 training rows, log scale (each gridline is 10,000 times the last). Exact values from the Lab 1 script.",
        lo: -16, hi: 12, fmt: sci, ticks: ["10⁻¹⁶", "10⁻¹²", "10⁻⁸", "10⁻⁴", "1", "10⁴", "10⁸", "10¹²"],
        series: [["η = 0.05 (scene)", "var(--c-hit)"], ["η = 0.001 (too small)", "var(--c-write)"], ["η = 0.2 (too big)", "var(--c-fail)"]],
        groups: [
          { label: "Epoch 0", values: [41, 41, 41] },
          { label: "Epoch 1", values: [1.12875, 39.64, 224.46] },
          { label: "Epoch 10", values: [0.0101, 29.28, 9.94e8] },
          { label: "Epoch 100", values: [0.000672, 1.425, 1e12], notes: ["", "", "overflowed to infinity by epoch 415"] },
          { label: "Epoch 1,000", values: [1.09e-15, 0.00754, 1e12], notes: ["", "", "NaN"] }
        ],
        note: "Three shapes to recognise on sight. Healthy: a steep drop, then a long flat tail. Too small: a slow slide that is still far from the bottom after 1,000 epochs. Too big: the loss rises from the very first update and explodes. You will see these exact shapes on real training dashboards, including for LLMs." },
      { title: "How many parameters: our model vs well-known models",
        sub: "Parameter count, log scale. Published figures for open models; many hosted LLMs do not publish theirs.",
        lo: 0, hi: 12, fmt: cnt, ticks: ["1", "100", "10 k", "1 M", "100 M", "10 B", "1 T"],
        series: [["Parameters", "var(--c-req)"]],
        groups: [
          { label: "Our forecast line (this module)", values: [2] },
          { label: "Churn model, 20 features (logistic regression)", values: [21], notes: ["E.G."] },
          { label: "LeNet-5 digit recogniser (1998)", values: [60000], notes: ["about"] },
          { label: "BERT-base (2018)", values: [110000000] },
          { label: "GPT-2 (2019)", values: [1500000000] },
          { label: "Llama 3.1 8B (2024)", values: [8000000000] },
          { label: "Llama 3.1 405B (2024)", values: [405000000000] }
        ],
        note: "From 2 to hundreds of billions, and every one of them was trained by the loop you just watched: forward pass, loss, gradient, update. What changes with scale is the model shape (layers, attention), the loss (cross-entropy on next tokens) and the engineering (thousands of GPUs)." }
    ],
    grid: {
      title: "Which maths shows up where",
      sub: "Best = the main maths for that part; Helps = also used; · = not really. A map of Modules 2 to 10.",
      lab: { Y: "Best", S: "Helps", P: "·" },
      layers: ["Algebra: functions, lines (M1)", "Linear algebra: vectors, matrices (M2)", "Calculus: slopes, chain rule (M3)", "Probability: softmax, logs (M4)", "Statistics: mean, variance, testing (M4, M5)", "Optimisation: gradient descent (M1, M3)"],
      cols: ["Forward pass", "Loss", "Learning (updates)", "Testing a model", "Embeddings + RAG search", "Attention (transformer)", "Generating text"],
      cells: [
        ["Y", "S", "S", "P", "P", "P", "P"],
        ["Y", "P", "S", "P", "Y", "Y", "S"],
        ["P", "S", "Y", "P", "P", "P", "P"],
        ["P", "Y", "P", "S", "P", "Y", "Y"],
        ["P", "S", "P", "Y", "P", "P", "P"],
        ["P", "S", "Y", "P", "P", "P", "P"]
      ],
      note: "Linear algebra and probability carry most of the LLM and RAG material: embeddings and similarity search are vectors, attention is matrix multiplication plus softmax, and generating text is sampling from a probability distribution. Calculus mostly lives inside training, where libraries compute it for you, but you need to understand what it does."
    },
    tables: [
      { title: "The maths you need for AI, and how deep",
        head: ["Topic", "What you must be able to do", "Where it appears", "Level", "Module"],
        rows: [
          ["Functions and lines", "Read and evaluate y = w·x + b; slope and intercept", "Every model", "Essential", "1"],
          ["Σ notation, mean", "Read a sum, compute an average", "Every loss and metric", "Essential", "1"],
          ["Vectors, dot product, length", "Compute by hand for 3 numbers", "Neurons, embeddings", "Essential", "2"],
          ["Cosine similarity", "Compute and interpret (−1 to 1)", "RAG retrieval, semantic search", "Essential", "2, 10"],
          ["Matrix multiplication", "Know shapes: (m×n)(n×p) = m×p", "Every layer, attention", "Essential", "2, 8"],
          ["Derivatives, gradient", "Interpret slope and sign; simple rules (x² → 2x)", "Training", "Essential to read, good to compute", "1, 3"],
          ["Chain rule", "Explain why it gives backpropagation", "Neural network training", "Good to know", "3, 6"],
          ["Exponents and logs", "eˣ, log; log turns × into +", "Softmax, cross-entropy", "Essential", "4"],
          ["Probability, softmax", "Turn scores into probabilities that sum to 1", "Classification, next token", "Essential", "4, 9"],
          ["Cross-entropy", "Compute −log(p) and say why lower is better", "LLM training loss", "Essential", "4, 9"],
          ["Mean, variance, std", "Compute; use for scaling and error ranges", "Scaling, evaluation", "Essential", "1, 4"],
          ["Conditional probability, Bayes", "Reason about P(A given B)", "Evaluation, base rates", "Good to know", "4"],
          ["Eigenvectors, SVD, PCA", "Intuition only", "Compression, visualising embeddings", "Optional", "—"],
          ["Integrals, proofs", "Not needed to build or explain", "Research papers", "Skip for now", "—"]
        ] },
      { title: "AI, ML, deep learning, generative AI, LLMs, RAG",
        head: ["Term", "What it means", "How it gets its behaviour", "Example in data and BI work"],
        rows: [
          ["AI", "Any system doing tasks that seem to need intelligence", "Rules or learning", "A rule-based alerting engine; also everything below"],
          ["Machine learning", "Learns patterns from data", "Optimising parameters on examples", "Forecasting orders; churn scoring"],
          ["Deep learning", "ML with many-layered neural networks", "Same loop, millions of parameters", "Reading scanned invoices; anomaly detection on sensors"],
          ["Generative AI", "Models that produce new text, images or code", "Deep learning on huge datasets", "Drafting a dashboard summary"],
          ["LLM", "A generative model for text, built on transformers", "Next-token prediction, then instruction tuning", "Answering 'what does NRR mean?'"],
          ["RAG", "Not a model: a pattern around an LLM", "Retrieves documents and puts them in the prompt", "Answers from your own metric catalogue, with citations"]
        ] },
      { title: "Reading a loss curve",
        head: ["What you see", "What it usually means", "First thing to try"],
        rows: [
          ["Falls fast, then flattens", "Healthy training", "Stop when validation loss stops improving"],
          ["Rises, or jumps to NaN", "Learning rate too high, or unscaled features", "Lower the learning rate 10×; scale features"],
          ["Falls very slowly, almost straight", "Learning rate too low", "Raise the learning rate 3 to 10×"],
          ["Flat from the start", "Gradients not applied, or no signal in the features", "Check parameters actually change; check the data"],
          ["Training falls, validation rises", "Overfitting", "Simpler model, more data, regularisation, early stopping"],
          ["Test score suspiciously good", "Leakage", "Re-split by time before any processing; look for answer-bearing columns"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · Write gradient descent in plain Python, then break it",
    time: "about 25 minutes · Python 3.8 or newer · no installs, no internet, no cost · Part B optional",
    intro: "You will type the training loop from this module, about 30 lines with no libraries, and check that it reproduces every number in the scene: loss 41, gradients −35 and −12, w = 1.75, b = 0.6, and finally w = 2, b = 1. Then you will break it the three ways shown in 'What breaks' and fix it. Writing it yourself once is what makes the maths stop feeling abstract.",
    steps: [
      { t: "A1 · Check Python", body: "Open a terminal (Windows: PowerShell; Mac: Terminal) and check the version. Make a new folder for the lab.",
        code: "python --version        # Mac/Linux: python3 --version\nmkdir ai-lab1\ncd ai-lab1",
        out: "Python 3.12.x      (anything 3.8 or newer is fine)",
        fix: "'python' opens the Microsoft Store or is not found: try  py --version  and use  py  instead of python in every later step.\nNo Python at all: install it from python.org (tick 'Add python.exe to PATH' on Windows), then reopen the terminal." },
      { t: "A2 · Type the training loop", body: "Save this as lab1.py in the folder (Windows: notepad lab1.py; Mac: nano lab1.py, or any editor). Type it rather than paste it if you can: every line is one box of the scene.",
        code: "# lab1.py - gradient descent for y_hat = w*x + b, plain Python\nx_train = [1.0, 2.0, 3.0, 4.0]\ny_train = [3.0, 5.0, 7.0, 9.0]\nx_test, y_test = 5.0, 10.6\n\ndef train(xs, ys, lr=0.05, epochs=1000, report=(0, 1, 2, 10, 100, 500, 1000)):\n    w, b, n = 0.0, 0.0, len(xs)\n    for epoch in range(epochs + 1):\n        y_hat  = [w * x + b for x in xs]                    # forward pass\n        errors = [yh - y for yh, y in zip(y_hat, ys)]\n        loss   = sum(e * e for e in errors) / n              # MSE\n        if epoch in report:\n            print(f\"epoch {epoch:5d}   w {w:9.4f}   b {b:8.4f}   loss {loss:.6g}\")\n        if loss != loss or loss > 1e12:                       # NaN or exploding\n            print(f\"epoch {epoch:5d}   DIVERGED  loss {loss:.3g}\")\n            break\n        gw = (2 / n) * sum(e * x for e, x in zip(errors, xs))  # dL/dw\n        gb = (2 / n) * sum(errors)                             # dL/db\n        w, b = w - lr * gw, b - lr * gb                        # update\n    return w, b\n\nw, b = train(x_train, y_train)\npred = w * x_test + b\nprint(f\"test week 5: predicted {pred:.2f}  actual {y_test}  error {pred - y_test:+.2f}\")\nprint(f\"forecast for 6 lakh: {w * 6 + b:.2f}  (hundreds of orders)\")",
        out: "(nothing yet, the file is just saved)",
        fix: "Notepad saved it as lab1.py.txt: in Save As choose 'All files', or run  Rename-Item lab1.py.txt lab1.py .\nIndentation matters in Python: lines inside def and for are indented with 4 spaces; do not mix tabs and spaces." },
      { t: "A3 · Run it and match the scene", body: "Every number should match steps 5 to 14 of the scene: 41 at epoch 0, w 1.75 and b 0.6 at epoch 1, loss 1.12875, and w 2, b 1 at the end.",
        code: "python lab1.py",
        out: "epoch     0   w    0.0000   b   0.0000   loss 41\nepoch     1   w    1.7500   b   0.6000   loss 1.12875\nepoch     2   w    2.0375   b   0.7025   loss 0.0432719\nepoch    10   w    2.0838   b   0.7535   loss 0.0101461\nepoch   100   w    2.0216   b   0.9366   loss 0.000671798\nepoch   500   w    2.0001   b   0.9998   loss 3.86346e-09\nepoch  1000   w    2.0000   b   1.0000   loss 1.08805e-15\ntest week 5: predicted 11.00  actual 10.6  error +0.40\nforecast for 6 lakh: 13.00  (hundreds of orders)",
        fix: "SyntaxError near f\"...\": your Python is older than 3.6; install a newer one.\nNumbers differ in the last digits: fine, floating point. Numbers differ a lot: compare your gw, gb and update lines with the code above; a + instead of − in the update is the most common typo (the loss will grow)." },
      { t: "A4 · Check the gradient by nudging", body: "The gradient said ∂L/∂w = −35 at w = 0. Check it without calculus: compute the loss at w = 0 and at w = 0.001, and divide the change by 0.001. Add these lines at the end of lab1.py and run again.",
        code: "def loss_at(w, b):\n    e = [w * x + b - y for x, y in zip(x_train, y_train)]\n    return sum(v * v for v in e) / len(e)\n\nh = 0.001\nprint(\"slope for w ≈\", (loss_at(h, 0) - loss_at(0, 0)) / h)\nprint(\"slope for b ≈\", (loss_at(0, h) - loss_at(0, 0)) / h)",
        out: "slope for w ≈ -34.99249999999421\nslope for b ≈ -11.99900000000298      (≈ −35 and −12)",
        fix: "This 'nudge and measure' trick is called a finite difference. It is how engineers check that automatic gradients are right. It is far too slow for real training (one extra loss computation per parameter), which is why calculus, and backpropagation, matter." },
      { t: "A5 · Break it with the learning rate", body: "Add these lines and run. Watch the three loss-curve shapes from the Compare tab appear in your terminal.",
        code: "print(\"--- lr 0.2 (too big)\");    train(x_train, y_train, lr=0.2, epochs=12, report=range(13))\nprint(\"--- lr 0.001 (too small)\"); train(x_train, y_train, lr=0.001, epochs=1000)",
        out: "--- lr 0.2 (too big)\nepoch     0   w    0.0000   b   0.0000   loss 41\nepoch     1   w    7.0000   b   2.4000   loss 224.46\nepoch     2   w   -9.4000   b  -3.1600   loss 1229.13\n...\nepoch    12   w -56564.4881   b -19238.6565   loss 2.981e+10\n--- lr 0.001 (too small)\nepoch     0   w    0.0000   b   0.0000   loss 41\n...\nepoch  1000   w    2.0723   b   0.7876   loss 0.00753735",
        fix: "Try lr = 0.1 and 0.13 too. For this data the edge is just under 0.12: 0.11 converges (faster than 0.05), 0.12 and above blow up. Finding that edge by experiment is exactly what tuning a learning rate means." },
      { t: "A6 · Break it with units, fix it with scaling", body: "Train on spend in ₹ thousand (100 to 400), see it explode, then standardise the feature and train again with the same learning rate.",
        code: "print(\"--- unscaled\"); train([100.0, 200.0, 300.0, 400.0], y_train, epochs=50, report=range(4))\n\nraw  = [100.0, 200.0, 300.0, 400.0]\nmean = sum(raw) / len(raw)\nstd  = (sum((x - mean) ** 2 for x in raw) / len(raw)) ** 0.5\nscaled = [(x - mean) / std for x in raw]\nprint(\"scaled x:\", [round(s, 3) for s in scaled])\nws, bs = train(scaled, y_train, report=(0, 1, 10, 100, 1000))\nx_new = (600.0 - mean) / std            # Rs 6 lakh = 600 thousand, same transform\nprint(f\"forecast for 600 thousand: {ws * x_new + bs:.2f}\")",
        out: "--- unscaled\nepoch     0   w    0.0000   b   0.0000   loss 41\nepoch     1   w  175.0000   b   0.6000   loss 2.29632e+09\nepoch     2   DIVERGED  loss 1.29e+17\nscaled x: [-1.342, -0.447, 0.447, 1.342]\nepoch     0   w    0.0000   b   0.0000   loss 41\n...\nepoch  1000   w    2.2361   b   6.0000   loss 1.42488e-29\nforecast for 600 thousand: 13.00",
        fix: "w and b look different after scaling (2.24 and 6.0) because they are in scaled units, but the forecast is the same 13.00. The rule: compute mean and std on training data only, save them with the model, and apply the same transform to every new input." },
      { t: "B1 · Optional: the same answer from a library", body: "Libraries solve linear regression exactly (least squares) and get the same line. Needs an install, about 50 MB.",
        code: "pip install numpy scikit-learn\n\n# save as lab1b.py\nimport numpy as np\nfrom sklearn.linear_model import LinearRegression\nx = np.array([1, 2, 3, 4]).reshape(-1, 1)\ny = np.array([3, 5, 7, 9])\nm = LinearRegression().fit(x, y)\nprint(\"w =\", round(m.coef_[0], 4), \" b =\", round(m.intercept_, 4))\nprint(\"week 5:\", round(m.predict([[5]])[0], 2))",
        out: "w = 2.0  b = 1.0\nweek 5: 11.0",
        fix: "pip not found: use  python -m pip install numpy scikit-learn .\nSame line, no loop: for linear regression an exact formula exists. For neural networks and LLMs it does not, which is why the loop you wrote is what powers them." }
    ]
  };

  M.quiz = { pass: 4, items: [
    { q: "Which statement best describes how ChatGPT-style LLMs relate to machine learning?",
      options: ["They are a separate field from machine learning", "They are deep-learning models, so they sit inside machine learning, which sits inside AI", "They are rule-based AI written by experts"], answer: 1,
      explain: "AI ⊃ machine learning ⊃ deep learning ⊃ LLMs. An LLM's behaviour comes from parameters learned by gradient descent, exactly like our line, just at a much larger scale." },
    { q: "Model ŷ = w·x + b with w = 1, b = 0. Data: x = [2, 4], y = [4, 8]. What is the MSE?",
      options: ["3", "10", "20"], answer: 1,
      explain: "Predictions are [2, 4]; errors are [−2, −4]; squares are [4, 16]; mean is 20 ÷ 2 = 10. 3 is the mean absolute error; 20 is the sum without dividing by n." },
    { q: "At the current parameters, ∂L/∂w = +8. With learning rate 0.1, what happens to w?",
      options: ["w increases by 0.8", "w decreases by 0.8", "w decreases by 8"], answer: 1,
      explain: "w ← w − 0.1 × 8 = w − 0.8. A positive slope means increasing w would increase the loss, so we decrease it, by the learning rate times the slope." },
    { q: "After raising the learning rate, the training loss goes 41, 224, 1,229, 6,731… What is happening?",
      options: ["The model is learning faster", "The steps overshoot the minimum and grow each time: divergence", "The test set has leaked into training"], answer: 1,
      explain: "Rising loss from the first update is the signature of a learning rate that is too big (or unscaled features). Lower it, or scale the features." },
    { q: "Your model scores almost perfectly on its test set. You then learn the test rows were also in the training data. What does the test score now tell you?",
      options: ["The model is excellent on new data", "Very little about new data: it measured memory, not generalisation", "That you should train for more epochs"], answer: 1,
      explain: "That is data leakage. Only data never used in training or tuning gives an honest estimate. Re-split first (by time for time series), then retrain and retest." }
  ] };
})();
