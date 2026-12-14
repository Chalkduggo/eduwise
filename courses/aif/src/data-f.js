/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Artificial intelligence (AI)", "Computers doing tasks that seem to need intelligence.", "The broad field of building systems that perceive, reason, learn or act; includes rule-based and learned systems.", "A chess program, a spam filter, an LLM."),
    g("Machine learning (ML)", "Learning patterns from examples instead of writing rules.", "Algorithms that improve a model's parameters by optimising a loss on data.", "Learning w and b from 4 weeks of data."),
    g("Deep learning", "Machine learning with many-layered neural networks.", "ML using neural networks of many layers that learn their own features.", "Image recognition; every LLM. Module 6."),
    g("Large language model (LLM)", "A huge deep-learning model that predicts the next word.", "A transformer with billions of parameters trained on text with next-token prediction.", "Step 15. Module 9."),
    g("Model", "A formula with adjustable numbers.", "A parameterised function f(x; θ) mapping inputs to predictions.", "ŷ = w·x + b."),
    g("Parameter", "A number inside the model that training adjusts.", "A learned value in θ; in neural networks, a weight or bias.", "w and b. An LLM has billions."),
    g("Weight (w)", "How strongly an input pushes the output.", "A multiplicative parameter; in a line, the slope.", "w = 2: +₹1 lakh → +200 orders."),
    g("Bias (b)", "The baseline output when inputs are zero.", "An additive parameter; in a line, the intercept.", "b = 1: about 100 orders at zero spend."),
    g("Feature (x)", "An input column the model uses.", "An input variable, also called a predictor.", "spend_lakh."),
    g("Label / target (y)", "The right answer the model should learn.", "The output variable in supervised learning.", "orders_100."),
    g("Prediction (ŷ)", "The model's guess.", "The model output for an input; read 'y-hat'.", "ŷ = 11.0 for week 5."),
    g("Supervised learning", "Learning from examples that come with answers.", "Training on (x, y) pairs to predict y from x.", "Our scene."),
    g("Regression", "Predicting a number.", "Supervised learning with a continuous target.", "Orders next week."),
    g("Classification", "Predicting a category.", "Supervised learning with a discrete target, usually via probabilities.", "Will this customer churn: yes or no. Module 5."),
    g("Loss function", "One number for how wrong the model is.", "A function L(θ) of the parameters measuring prediction error on data; training minimises it.", "MSE = 41 at the start."),
    g("Mean squared error (MSE)", "The average of the squared mistakes.", "(1/n) Σ (ŷᵢ − yᵢ)².", "(9 + 25 + 49 + 81) ÷ 4 = 41."),
    g("RMSE / MAE", "Error in real units.", "RMSE = √MSE; MAE = mean of |ŷ − y|.", "RMSE 6.4 → about 640 orders off."),
    g("Σ (sigma)", "Add them all up.", "Summation over an index: Σᵢ aᵢ = a₁ + a₂ + … + aₙ.", "Σ errors = −24."),
    g("Derivative", "The slope of a curve at a point.", "The instantaneous rate of change df/dx.", "For w², the slope at w = 3 is 6."),
    g("Partial derivative (∂)", "The slope for one input while the others stay still.", "∂L/∂w: rate of change of L as w changes, other variables fixed.", "∂L/∂w = −35."),
    g("Gradient (∇)", "The list of all the slopes, one per parameter.", "Vector of partial derivatives; points in the direction of steepest increase.", "∇L = [−35, −12]."),
    g("Gradient descent", "Repeatedly step downhill on the loss.", "Iterative update θ ← θ − η∇L(θ).", "Steps 6 to 11."),
    g("Learning rate (η)", "How big each step is.", "Scalar multiplying the gradient in each update; a key hyperparameter.", "0.05 works; 0.2 diverges."),
    g("Hyperparameter", "A setting you choose, not learned.", "Configuration fixed before training: learning rate, epochs, batch size, model size.", "lr = 0.05, epochs = 1,000."),
    g("Epoch", "One pass over all the training data.", "One iteration over the full training set.", "1,000 epochs in 40 ms."),
    g("Batch / mini-batch", "The rows used for one update.", "Full-batch uses all rows; stochastic gradient descent (SGD) uses small random subsets.", "Our batch is all 4 rows."),
    g("Convergence", "Training has settled.", "The loss and parameters stop changing meaningfully; gradient near zero.", "w = 2.000, b = 1.000."),
    g("Divergence", "Training blows up.", "Loss increases without bound, often to inf or NaN.", "Learning rate 0.2."),
    g("Feature scaling", "Putting inputs on similar small ranges.", "Standardisation (z = (x − μ)/σ) or min-max scaling, fitted on training data.", "₹ lakh, not ₹ thousand."),
    g("Train / validation / test split", "Separate data for learning, tuning and the final exam.", "Disjoint subsets: fit parameters, choose hyperparameters, estimate generalisation.", "Weeks 1 to 4 train, week 5 test."),
    g("Generalisation", "Working on new data, not just seen data.", "Performance on unseen data from the same distribution.", "Test error 40 orders."),
    g("Overfitting", "Memorising instead of learning.", "Low training error with much higher test error.", "A curve through every point. Module 5."),
    g("Data leakage", "Test information sneaking into training.", "Any use of information during training that would not be available at prediction time.", "Training on week 5, then 'testing' on it."),
    g("Extrapolation", "Predicting outside the range you learned from.", "Applying a model to inputs beyond the training distribution.", "₹25 lakh when training saw 1 to 4."),
    g("Inference", "Using a trained model.", "Computing predictions with frozen parameters.", "₹6 lakh → 1,300 orders."),
    g("Forward pass", "Inputs in, predictions out.", "Evaluating the model on inputs with the current parameters.", "Step 4."),
    g("Backpropagation", "How neural networks get their gradients.", "Applying the chain rule backwards through layers to compute all partial derivatives.", "Module 6."),
    g("Cross-entropy", "The loss LLMs use.", "−log of the probability the model gave the correct class or token.", "Module 4.")
  ];

  M.flashcards = [
    { q: "AI, ML, deep learning, LLM: how do they relate?", a: "Nested circles: AI ⊃ ML ⊃ deep learning ⊃ LLMs." },
    { q: "What does 'a model learns' mean?", a: "An algorithm adjusts its parameters to make a loss on example data smaller." },
    { q: "In ŷ = w·x + b, what are w and b?", a: "w is the weight (slope), b is the bias (intercept). Both are learned parameters." },
    { q: "MSE formula?", a: "(1/n) Σ (ŷᵢ − yᵢ)²: the average of the squared errors." },
    { q: "Why square the errors?", a: "So positive and negative errors cannot cancel, big misses count more, and the loss is smooth for calculus." },
    { q: "What does the gradient tell you?", a: "For each parameter, which way the loss goes up and how steeply. Step the other way." },
    { q: "The update rule?", a: "new = old − learning rate × gradient (θ ← θ − η∇L)." },
    { q: "Learning rate too high? Too low?", a: "Too high: loss rises or NaN (diverges). Too low: loss falls very slowly." },
    { q: "Why scale features?", a: "Large-valued features give huge gradients, so no single learning rate works. Standardise or min-max scale." },
    { q: "Why a test set?", a: "Training error measures memory. Held-out data estimates performance on new cases." },
    { q: "Training vs inference?", a: "Training changes parameters (expensive, rare). Inference uses frozen parameters (cheap, per request)." },
    { q: "How is an LLM trained, in one line?", a: "This same loop: next-token prediction, cross-entropy loss, backprop gradients, Adam updates, billions of parameters." }
  ];

  M.summary = [
    "AI is the goal, machine learning learns from data, deep learning uses layered neural networks, and LLMs are deep-learning models for text.",
    "A model is a formula with parameters. Ours, ŷ = w·x + b, has two. Training means finding good parameter values from examples.",
    "The loss turns all errors into one number. Mean squared error = average of (prediction − actual)².",
    "The gradient is the slope of the loss for each parameter. Gradient descent steps against it: new = old − learning rate × gradient.",
    "The loop (forward pass, loss, gradient, update) repeats until the loss flattens. Here: 41 → 1.13 → about 0, landing on w = 2, b = 1.",
    "Learning rate and feature scaling decide whether training works at all. Rising loss or NaN is the warning sign.",
    "Only held-out data tells you how the model does on new cases. Leakage and extrapolation make a perfect-looking model fail.",
    "LLMs are trained by exactly this loop, scaled up. RAG gives them new facts at question time without touching the parameters."
  ];

  M.cheatsheet = [
    "NESTING    AI ⊃ machine learning ⊃ deep learning ⊃ LLMs",
    "MODEL      ŷ = w·x + b     w = weight (slope)   b = bias (intercept)   θ = all parameters",
    "LOSS       MSE = (1/n) Σ (ŷᵢ − yᵢ)²      RMSE = √MSE      MAE = (1/n) Σ |ŷᵢ − yᵢ|",
    "GRADIENT   ∂L/∂w = (2/n) Σ (ŷᵢ − yᵢ)·xᵢ      ∂L/∂b = (2/n) Σ (ŷᵢ − yᵢ)",
    "UPDATE     θ ← θ − η·∇L        (minus: the gradient points uphill)",
    "LOOP       forward pass → loss → gradient → update → repeat (1 pass = 1 epoch)",
    "",
    "EXAMPLE    x = [1,2,3,4]  y = [3,5,7,9]  start w = b = 0  η = 0.05",
    "           loss 41 · grad (−35, −12) · w 1.75, b 0.60 · loss 1.13 · … · w 2.00, b 1.00",
    "TEST       held-out week 5: predict 11.0, actual 10.6 → 40 orders off",
    "",
    "η TOO BIG  loss rises → inf → NaN        η TOO SMALL  loss crawls",
    "SCALING    z = (x − mean) / std  (fit on train only, reuse at inference)",
    "SPLIT      train / validation / test · time series: split by time",
    "FAILS      divergence · unscaled features · leakage · extrapolation",
    "",
    "LLM        same loop · data = text · loss = cross-entropy on next token",
    "           gradients via backprop · Adam on mini-batches · billions of θ",
    "RAG        adds facts in the INPUT at question time; parameters unchanged"
  ];

  M.checklist = [
    { kind: "Explain", text: "the difference between AI, ML, deep learning and an LLM, with one example each" },
    { kind: "Explain", text: "what a parameter, a loss, a gradient and a learning rate are, in plain words" },
    { kind: "Explain", text: "why we hold out test data and what leakage and extrapolation are" },
    { kind: "Do", text: "compute predictions, MSE, both gradients and one update by hand (Practice, Medium)" },
    { kind: "Do", text: "write and run the gradient-descent loop in plain Python (Lab 1)" },
    { kind: "Debug", text: "recognise divergence from a loss curve and fix it with learning rate or scaling" },
    { kind: "Debug", text: "spot a suspiciously good test score and look for leakage" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Learning rate too big' replay, the gradient pointed the right way at every step, yet the loss exploded. Why? And why does putting spend in ₹ thousand instead of ₹ lakh cause the same explosion?";

  M.whatChanged = "What changed: two numbers went from 0 and 0 to 2.000 and 1.000 in 1,000 small steps, the loss fell from 41 to almost nothing, and the model was off by only 40 orders on a week it never saw. Nobody wrote the rule 'orders = 2 × spend + 1'; the loop found it. An LLM's billions of numbers are found the same way.";

  M.progressNote = "PROGRESS NOTE · AI Foundations course\nDone: Module 1, How a machine learns (model, parameters, MSE, gradient, learning rate, gradient descent, train/test, leakage, extrapolation, link to LLMs)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nWeak spots: [fill in from quiz and practice]\nMini-project 1 (your own data): [done / not done]\nNext: Module 2, Vectors and matrices";

  M.next = { id: "m2", label: "Module 2", title: "Vectors and matrices",
    text: "We open the model box. Real models have many features, so x becomes a vector and w becomes a vector of weights, and ŷ = w·x + b becomes a dot product. You will compute dot products, vector length and cosine similarity by hand (the exact maths RAG uses to find similar documents), and see a matrix multiplication as 'many dot products at once', which is what one layer of a neural network, and every layer of an LLM, does. The scene: predicting orders from spend, discounts and email sends together.",
    how: "Take the 5-question quiz, send me your score, your teach-back and the mini-project numbers, then say \"next module\"." };
})();
