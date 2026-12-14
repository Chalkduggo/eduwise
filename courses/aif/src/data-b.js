/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 25-minute lab",
  title: "How a machine learns",
  subtitle: "A 2-number model learns to forecast weekly orders from ad spend",
  scenario: "Your marketing team wants a quick forecast: if we spend a given amount on ads next week, how many orders should the warehouse prepare for? The data warehouse has a small table, weekly_marketing, with ad spend (in ₹ lakh) and orders (in hundreds) for the last 5 weeks. We build the smallest possible machine-learning model, a straight line with just 2 numbers inside it (a weight w and a bias b), and watch it learn those 2 numbers from data. Every step of the loop is shown with the actual arithmetic: predict, measure the error, find which way to nudge, nudge, repeat. Then we test it on a week it has never seen and use it for a real forecast. Finally we zoom out: an LLM is trained by exactly this loop, with billions of numbers instead of 2.",
  fits: "Module 1 of 10. It is the map for the whole course: the model box (w·x + b) becomes vectors and matrices in Module 2, the gradient box is Module 3 (calculus), the loss box becomes cross-entropy and probabilities in Module 4, the test box is Module 5, stacking many of these boxes is Module 6 (neural networks), and Modules 7 to 10 apply the same loop to text: embeddings, attention, LLMs and finally RAG.",
  whyDefault: "Almost every idea in modern AI, including LLMs, is this one loop: a model with adjustable numbers makes a guess, a loss function scores how wrong it was, calculus says which way to adjust each number, and an optimiser adjusts them a little. If you understand this loop with 2 numbers, an LLM is the same loop with very many numbers and text instead of sales figures.",
  goal: [
    "Explain in plain words what 'a model learns' means: adjustable numbers (parameters) are nudged to make a loss smaller",
    "Compute one full training step by hand for y = w·x + b: predictions, mean squared error, the two gradients, and the updated w and b",
    "Explain what the learning rate does and recognise the three loss-curve shapes: too small, about right, too big",
    "Say why we test on held-out data, and name two ways a model that fits training data perfectly still fails (leakage, extrapolation)"
  ],
  essential: [
    ["Essential", "AI ⊃ machine learning ⊃ deep learning ⊃ LLMs: each is a smaller circle inside the last"],
    ["Essential", "A model is a function with adjustable numbers (parameters); training means finding good values for them from data"],
    ["Essential", "Maths 1 · the line: ŷ = w·x + b (w is the slope, b is where it crosses zero)"],
    ["Essential", "Maths 2 · the loss: mean squared error = average of (prediction − actual)²"],
    ["Essential", "Maths 3 · the slope of the loss (derivative, gradient) says which way to move each parameter: new = old − learning rate × gradient"],
    ["Essential", "Train on some data, test on data the model never saw"],
    ["Good to know", "Why we square errors (no cancelling out, big errors punished more, smooth for calculus)"],
    ["Good to know", "Feature scaling: put inputs on similar, small ranges so one learning rate works"],
    ["Optional now", "The calculus derivation of the gradient formulas (Module 3 does it step by step; here you only use them)"]
  ],
  preCheck: [
    { q: "In machine learning, what does it mean that the model 'learned'?",
      options: ["Someone wrote rules into it, like IF spend > 3 THEN orders = 700", "Its internal numbers were adjusted automatically so its predictions on example data became less wrong", "It memorised the training table and looks rows up"], answer: 1,
      explain: "Rules written by hand are traditional programming. Learning means the program has adjustable numbers (parameters) and an algorithm changes them, step by step, to reduce a measured error. Pure memorising would fail on any new input it has not seen." },
    { q: "A line is written ŷ = 2x + 1. What is ŷ when x = 4?",
      options: ["6", "9", "8"], answer: 1,
      explain: "Multiply x by the slope (2 × 4 = 8) and add the intercept (+1) to get 9. This tiny formula is our whole model today; w = 2 and b = 1 are its two parameters." },
    { q: "You are walking downhill in thick fog and can only feel the ground under your feet. What is the sensible strategy?",
      options: ["Take a small step in the direction that slopes down most, then feel again", "Take one huge jump in a random direction", "Stand still, because you cannot see the bottom"], answer: 0,
      explain: "That is gradient descent. The 'ground' is the loss, the slope under your feet is the gradient, and the step size is the learning rate. Huge jumps overshoot (see 'What breaks'), and standing still never learns." }
  ],
  analogy: {
    text: "Think of tuning an old radio with two knobs, one for frequency and one for fine tune. You cannot see the station, but you can hear how much static there is. You turn each knob a little, listen whether the static got louder or quieter, and keep turning in the direction that makes it quieter, taking smaller turns as you get close. The knobs are the parameters (w and b), the static is the loss, 'which way makes it quieter' is the gradient, and how far you turn each time is the learning rate. An LLM is the same radio with billions of knobs, all turned at once, where 'static' means how badly it guessed the next word.",
    breaksWhen: "With a radio you can hear the result straight away. A model only 'hears' its loss on the data you gave it, so it can be perfectly tuned to the training data and still wrong on new data (overfitting, leakage), or confidently wrong when asked about inputs far from anything it heard (extrapolation). That is why the test step exists."
  },
  overview: {
    simple: "Artificial intelligence (AI) is the broad goal of computers doing tasks that seem to need intelligence. Machine learning (ML) is the main way we get there today: instead of writing rules, we give the computer examples and let it find the pattern itself. A model is a formula with adjustable numbers in it, called parameters. Training is a loop: the model guesses, we measure how wrong the guesses are with a single number called the loss, we work out which way to nudge each parameter to make the loss smaller, we nudge them a little, and repeat. Here the model is a straight line with two parameters, learning how ad spend relates to orders. Deep learning uses models with millions of parameters arranged in layers, and a large language model (LLM) is a deep-learning model with billions of parameters that learned, with exactly this loop, to predict the next word.",
    detailed: "Supervised learning starts from pairs (x, y): input and the right answer. A model f(x; θ) with parameters θ (here θ = w, b and f = w·x + b) makes predictions ŷ. A loss function L(θ) turns all errors into one number; for regression the usual choice is mean squared error, MSE = (1/n) Σ (ŷᵢ − yᵢ)². Training means finding θ that makes L small. Gradient descent does that iteratively: compute the gradient ∇L, the vector of partial derivatives ∂L/∂w and ∂L/∂b, which points uphill, and step the other way: θ ← θ − η·∇L, where η (eta) is the learning rate. For this model the gradients are ∂L/∂w = (2/n) Σ (ŷᵢ − yᵢ)·xᵢ and ∂L/∂b = (2/n) Σ (ŷᵢ − yᵢ). One pass over the training data is an epoch. Here, starting from w = b = 0 with η = 0.05, the loss falls from 41 to 1.13 after one update and to effectively zero by about epoch 500, landing on w = 2, b = 1. Generalisation is measured on held-out test data never used for updates. Linear regression also has an exact formula (least squares), but gradient descent is what scales to neural networks, where no exact formula exists.",
    interview: "Describe training as optimisation: choose a model family with parameters, a loss that encodes what 'good' means, and an optimiser that follows the negative gradient, then evaluate on held-out data. Know the levers and their failure signs: a learning rate too high diverges (loss grows or becomes NaN), too low crawls; unscaled features make one learning rate wrong for every parameter; leakage between train and test gives fake-good scores; models extrapolate poorly beyond their training range. Connect it upward: neural networks use the same loop with backpropagation (the chain rule) to get gradients for millions of parameters, mini-batches instead of the full dataset (stochastic gradient descent), and optimisers such as Adam. LLM pre-training is this loop with cross-entropy loss on next-token prediction. Be clear that inference (using the model) does no learning: the parameters are frozen."
  },
  tradeoffs: [
    "A bigger learning rate learns faster but can overshoot and diverge; a smaller one is safe but slow. Real training often starts larger and decays (a learning-rate schedule)",
    "A simple model (2 parameters) is easy to explain and hard to overfit, but cannot capture curves such as saturation; a flexible model fits more patterns but needs more data and can memorise noise",
    "Using all data for training gives the model more to learn from, but leaves you no honest test of new data; holding data back costs a little accuracy and buys trust",
    "Squared error punishes big misses heavily, which is good when big misses are costly, but lets a single bad outlier pull the line; absolute error is more robust to outliers",
    "Gradient descent works for any differentiable model at any scale; an exact formula (least squares) is faster for linear regression but does not extend to neural networks"
  ],
  facts: {
    problem: "Writing rules by hand does not work when the pattern is unknown, messy or too large to describe. Machine learning finds the pattern from examples, by adjusting a model's numbers until its predictions on known data stop being wrong.",
    useWhen: "You have examples with known answers (or a way to score answers), the pattern is stable enough that the past predicts the future, and a good-enough prediction is useful even if it is sometimes off.",
    avoidWhen: "An exact rule or formula already exists (tax rates, a SQL aggregate), you have very little or unrepresentative data, or you need answers far outside anything the data covers. Then compute directly, collect data first, or say the model cannot know.",
    numbers: "This scene: 4 training rows, 1 test row, 2 parameters, learning rate 0.05. Loss 41 → 1.13 after 1 update → about 0 after 500 epochs. Whole training run under 50 ms on a laptop. E.G. for scale: GPT-2 (2019) had 1.5 billion parameters; open LLMs today range from about 1 billion to several hundred billion.",
    tools: "Learning the maths: pen and paper, plain Python, NumPy. Classic ML: scikit-learn (LinearRegression, SGDRegressor), statsmodels. Deep learning: PyTorch, JAX, TensorFlow (they compute gradients automatically). Notebooks: Jupyter, Google Colab. In a warehouse: BigQuery ML, Snowflake ML functions.",
    failsHow: "Learning rate too big (loss explodes to NaN), features on huge ranges (same explosion), test data leaking into training (fake-perfect score), and extrapolating far outside the training range (confident nonsense). All four look fine until you check the loss curve and the test set."
  },
  layers: { data: ["wh", "prep", "eval"], model: ["params", "model", "user"], learn: ["model", "loss", "grad", "opt", "params"], use: ["params", "eval", "user", "model", "llm"] },
  seqOrder: ["wh", "prep", "params", "model", "loss", "grad", "opt", "eval", "user", "llm"],
  zones: [
    { id: "dz", x: 12, y: 18, w: 190, h: 470, label: "DATA", cls: "region" },
    { id: "mz", x: 210, y: 18, w: 196, h: 470, label: "MODEL", cls: "az" },
    { id: "lz", x: 414, y: 18, w: 254, h: 470, label: "LEARNING LOOP", cls: "region" },
    { id: "uz", x: 676, y: 18, w: 192, h: 470, label: "TEST + USE", cls: "az" }
  ],
  nodes: [
    { id: "wh", kind: "cylinder", label: "Warehouse", short: "Warehouse", sub: "weekly_marketing · 5 rows", x: 107, y: 130 },
    { id: "prep", kind: "doc", label: "Training set", short: "Train set", sub: "4 rows · x spend, y orders", x: 107, y: 380 },
    { id: "params", kind: "tray", label: "Parameters", short: "Params", sub: "w, b · 2 numbers", x: 308, y: 130 },
    { id: "model", kind: "chip", label: "Model", short: "Model", sub: "ŷ = w·x + b", x: 308, y: 380 },
    { id: "loss", kind: "scale", label: "Loss function", short: "Loss", sub: "MSE = mean of error²", x: 470, y: 380 },
    { id: "grad", kind: "lens", label: "Gradient", short: "Gradient", sub: "slopes ∂L/∂w, ∂L/∂b", x: 612, y: 380 },
    { id: "opt", kind: "gateway", label: "Optimiser", short: "Optimiser", sub: "w ← w − η·slope · η 0.05", x: 541, y: 130 },
    { id: "eval", kind: "chart", label: "Test week", short: "Test", sub: "held-out week 5", x: 772, y: 110 },
    { id: "user", kind: "person", label: "Marketing analyst", short: "Analyst", sub: "plans next week", x: 772, y: 265 },
    { id: "llm", kind: "cloud", label: "Same loop in an LLM", short: "LLM", sub: "billions of parameters", x: 772, y: 420 }
  ],
  links: [
    { from: "wh", to: "prep" }, { from: "prep", to: "model" }, { from: "params", to: "model" }, { from: "model", to: "loss" },
    { from: "loss", to: "grad" }, { from: "grad", to: "opt" }, { from: "opt", to: "params" }, { from: "prep", to: "eval" },
    { from: "params", to: "eval" }, { from: "user", to: "model" }, { from: "params", to: "llm" }
  ],
  infoAt: [14, 508],
  load: { min: 2, max: 1000000000000, start: 0, unit: "parameters" },
  loadModel: function (r) {
    function big(v) {
      var u = [[1e12, " trillion"], [1e9, " billion"], [1e6, " million"], [1e3, " thousand"]];
      for (var i = 0; i < u.length; i++) if (v >= u[i][0]) return (Math.round(v / u[i][0] * 10) / 10) + u[i][1];
      return String(Math.round(v));
    }
    function dur(s) {
      if (s < 1) return "under a second";
      if (s < 3600) return Math.round(s / 60) + " min";
      if (s < 86400 * 2) return Math.round(s / 3600) + " hours";
      if (s < 86400 * 730) return Math.round(s / 86400) + " days";
      return Math.round(s / (86400 * 365)) + " years";
    }
    var N = r, D = Math.max(4, 20 * N), flops = 6 * N * D, secs = flops / 4e14;
    var use = { model: N * 2 / 80e9, params: N * 16 / 80e9 };
    var ok = use.params < 1;
    return { use: use, ok: ok,
      line1: big(N).toUpperCase() + " PARAMETERS · E.G. " + big(D).toUpperCase() + " TRAINING TOKENS (≈ 20 PER PARAMETER)",
      line2: "Training compute ≈ 6 × N × D = " + flops.toExponential(1) + " operations · one GPU at E.G. 400 TFLOP/s: " + dur(secs) + ". " +
        (ok ? "Fits on one 80 GB GPU." : "Too big for one 80 GB GPU (training needs ≈ 16 bytes per parameter): split across " + Math.ceil(use.params) + "+ GPUs.") };
  },
  steps: []
};
