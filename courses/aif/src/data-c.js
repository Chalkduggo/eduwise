/* ===== Module 1 steps 1-8 (part C). t is computed from ms and at. ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 1, from: "wh", to: "prep", type: "req", at: 0, ms: 30, info: "SELECT spend_lakh, orders_100 FROM weekly_marketing · 5 rows",
    caption: "We pull five weeks of history from the warehouse: how much was spent on ads (x, in ₹ lakh) and how many orders came in (y, in hundreds).",
    why: "Machine learning starts with examples that have the right answer attached. No examples, no learning. Here each row is one example: an input x and the answer y we want the model to reproduce.",
    deep: "This is supervised learning: every training example is a pair (x, y). x is the feature (the input the model sees) and y is the label or target (the answer it should learn to produce). The table is tiny on purpose so you can check every number by hand: week 1 spent ₹1 lakh and got 300 orders, week 2 ₹2 lakh and 500, then 700, 900, and week 5 ₹5 lakh and 1,060. In real projects the same shape holds with thousands or millions of rows and many feature columns. Units matter: we store spend in lakh and orders in hundreds, so every number is between 1 and 11 (step 4 and 'What breaks' show why that matters).",
    say: "I frame it as supervised regression: one numeric feature, one numeric target, and I check units and ranges before training.",
    tip: "Examples with answers: x = spend, y = orders.",
    decode: {
      parts: [{ name: "The rows", share: 55, fields: [
        f("Week 1", "x = 1.0 · y = 3.0", "₹1 lakh of ads, 300 orders.", true),
        f("Week 2", "x = 2.0 · y = 5.0", "₹2 lakh, 500 orders.", true),
        f("Week 3", "x = 3.0 · y = 7.0", "₹3 lakh, 700 orders.", true),
        f("Week 4", "x = 4.0 · y = 9.0", "₹4 lakh, 900 orders.", true),
        f("Week 5", "x = 5.0 · y = 10.6", "₹5 lakh, 1,060 orders. Slightly below the pattern: real data is never perfectly clean.", true)
      ] }, { name: "Words", share: 45, fields: [
        f("Feature (x)", "spend_lakh", "What the model is given. Also called input or predictor."),
        f("Label (y)", "orders_100", "What the model must predict. Also called target."),
        f("Example", "one row", "One (x, y) pair. Also called a sample or observation."),
        f("Supervised", "answers are known", "Because y is in the data, we can measure exactly how wrong a guess is.")
      ] }],
      raw: "SELECT week, spend_lakh AS x, orders_100 AS y\nFROM   analytics.weekly_marketing\nORDER  BY week;\n\n week |  x   |  y\n------+------+------\n    1 |  1.0 |  3.0\n    2 |  2.0 |  5.0\n    3 |  3.0 |  7.0\n    4 |  4.0 |  9.0\n    5 |  5.0 | 10.6\n(5 rows)"
    }
  });

  S.push({
    n: 2, from: "prep", to: "eval", type: "write", ms: 0.01, info: "Hold out week 5 as the test set · train on weeks 1 to 4",
    caption: "Before any learning, week 5 is locked away in a separate test set. The model will train only on weeks 1 to 4 and never see week 5 until the very end.",
    why: "A model can look perfect on the data it learned from and still be wrong on new data. The only honest check is data it has never seen, so we set it aside first, before we are tempted to peek.",
    deep: "This is the train/test split. Training data is used to adjust the parameters; test data is used once, at the end, to estimate how well the model does on new cases (generalisation). Because this is time-ordered data, we hold out the latest week, which mimics the real use (predict the future from the past). A random split would let the model 'see the future'. Larger projects add a third set, validation, for choosing settings such as the learning rate, so the test set stays untouched (Module 5). Typical splits are 70/15/15 or 80/20; here 4/1 because the table is tiny.",
    say: "I split before anything else, and for time series I split by time, so the test score reflects predicting genuinely new periods.",
    tip: "Train/test split. Test data is never used for learning.",
    decode: {
      parts: [{ name: "Split", share: 60, fields: [
        f("Training set", "weeks 1 to 4 (4 rows)", "Used to learn w and b.", true),
        f("Test set", "week 5 (1 row)", "Used once, after training, to check the model on unseen data.", true),
        f("Method", "by time: latest week held out", "Future rows must never inform the past. A random split would leak.")
      ] }, { name: "Why", share: 40, fields: [
        f("Generalisation", "does it work on new data?", "The only thing that matters in production."),
        f("Overfitting", "great on train, bad on new", "What the test set protects you from.")
      ] }],
      raw: "train = rows[0:4]   # weeks 1-4  -> used for learning\ntest  = rows[4:5]   # week 5     -> locked away until the end\n\nx_train = [1.0, 2.0, 3.0, 4.0]\ny_train = [3.0, 5.0, 7.0, 9.0]\nx_test  = [5.0]\ny_test  = [10.6]"
    }
  });

  S.push({
    n: 3, from: "params", to: "model", type: "req", ms: 0.001, info: "Initialise parameters · w = 0, b = 0",
    caption: "The model starts knowing nothing: both of its numbers are set to zero. Its formula is ŷ = w·x + b, a straight line, and right now that line is flat at zero.",
    why: "Learning needs a starting point. Any starting values work for a straight line; the loop will move them to good values. 'Knowing nothing' is literally a set of default numbers.",
    deep: "The model is ŷ = w·x + b. ŷ (say 'y-hat') is the prediction; y without the hat is the real answer. w is the weight, also the slope: how many extra orders (in hundreds) each extra ₹1 lakh brings. b is the bias, also the intercept: the predicted orders when spend is zero. Together, w and b are the model's parameters, the only things that change during training. The formula itself (the 'architecture') never changes. Neural networks start from small random values instead of zeros, because identical starting values in many neurons would make them all learn the same thing (Module 6). An LLM's 'knowledge' is nothing more than the values of its parameters.",
    say: "A model is a parameterised function. Training only changes the parameters; the architecture is fixed. Here two parameters, w and b, start at zero.",
    tip: "Start: w = 0, b = 0. The model knows nothing yet.",
    decode: {
      parts: [{ name: "The model", share: 45, fields: [
        f("Formula", "ŷ = w·x + b", "A straight line. The architecture. It never changes."),
        f("w (weight, slope)", "0", "Extra orders per extra ₹1 lakh. Starts at 0."),
        f("b (bias, intercept)", "0", "Orders when spend is 0. Starts at 0.")
      ] }, { name: "Maths: the line", share: 55, fields: [
        f("Slope", "rise ÷ run", "If w = 2, every +1 in x adds +2 to ŷ."),
        f("Intercept", "value at x = 0", "If b = 1, the line crosses the y-axis at 1."),
        f("Example", "w = 2, b = 1, x = 4 → ŷ = 9", "2 × 4 + 1. This is the line we hope to find.", true),
        f("Parameters", "2", "An LLM has billions; same idea.")
      ] }],
      raw: "w = 0.0      # weight (slope)\nb = 0.0      # bias (intercept)\n\ndef predict(x):\n    return w * x + b"
    }
  });

  S.push({
    n: 4, from: "prep", to: "model", type: "req", ms: 0.001, info: "Forward pass · x = [1, 2, 3, 4] through ŷ = 0·x + 0",
    caption: "The four training inputs go through the model. This is the forward pass: plug each x into the formula and get a prediction.",
    why: "We can only measure how wrong the model is after it makes guesses. The forward pass is 'make the guesses'; with all-zero parameters every guess is 0.",
    deep: "Forward pass means computing outputs from inputs with the current parameters. For each row: ŷ = w·x + b = 0·1 + 0 = 0, and the same for x = 2, 3, 4. We pass all four rows at once (a batch). In Module 2 you will see this as one vector operation: ŷ = w·x + b where x is a vector [1, 2, 3, 4]; in neural networks it becomes a matrix multiplication, and GPUs exist mostly to do those multiplications fast. Notice the small input values (1 to 4): with inputs in the hundreds of thousands, the next steps would produce enormous numbers (see 'What breaks: spend in rupees').",
    say: "The forward pass applies the current parameters to a batch of inputs; for linear models and neural layers it is a vector or matrix multiply plus a bias.",
    tip: "Forward pass: every x through the formula.",
    decode: {
      parts: [{ name: "Inputs", share: 40, fields: [
        f("Batch", "x = [1, 2, 3, 4]", "All four training rows at once.", true),
        f("Parameters now", "w = 0, b = 0", "From step 3.")
      ] }, { name: "Calculation", share: 60, fields: [
        f("Row 1", "0 × 1 + 0 = 0", "Prediction for week 1."),
        f("Row 2", "0 × 2 + 0 = 0", "Prediction for week 2."),
        f("Row 3", "0 × 3 + 0 = 0", "Prediction for week 3."),
        f("Row 4", "0 × 4 + 0 = 0", "Prediction for week 4.")
      ] }],
      raw: "y_hat = [w * x + b for x in x_train]\n#     = [0*1+0, 0*2+0, 0*3+0, 0*4+0]\n#     = [0.0, 0.0, 0.0, 0.0]"
    }
  });

  S.push({
    n: 5, from: "model", to: "loss", type: "resp", ms: 0.001, info: "Predictions [0, 0, 0, 0] vs actual [3, 5, 7, 9] · MSE = 41",
    caption: "The loss function compares each prediction with the real answer and turns all the errors into one number: the mean squared error. Here it is 41.",
    why: "To improve, the computer needs a single score where lower is better. Squaring stops positive and negative errors from cancelling out and makes big misses count much more than small ones.",
    deep: "Error for each row = prediction − actual: 0 − 3 = −3, 0 − 5 = −5, −7, −9. Square each: 9, 25, 49, 81. Mean: (9 + 25 + 49 + 81) ÷ 4 = 164 ÷ 4 = 41. In symbols MSE = (1/n) Σ (ŷᵢ − yᵢ)², where Σ (sigma) means 'add up over all rows i' and n = 4. Its units are 'hundreds of orders, squared', which is hard to read, so people also report RMSE = √MSE ≈ 6.4, meaning 'off by about 640 orders on average'. Classification and LLMs use a different loss, cross-entropy, which scores probabilities instead of distances (Module 4), but its role is identical: one number, lower is better.",
    say: "The loss encodes what 'good' means. For regression I default to MSE, and I report RMSE or MAE to stakeholders because they are in real units.",
    tip: "Loss: one number for 'how wrong'. Lower is better.",
    predict: { question: "Predictions are [0, 0, 0, 0] and the real answers are [3, 5, 7, 9]. What is the mean squared error?",
      options: ["6, the average error", "41, the average of the squared errors", "164, the sum of the squared errors"], answer: 1,
      explain: "Errors are −3, −5, −7, −9. Squared: 9, 25, 49, 81. Their sum is 164 and their mean is 164 ÷ 4 = 41. 6 is the average size of the error without squaring (that is MAE, mean absolute error); 164 forgot to divide by n." },
    decode: {
      parts: [{ name: "Errors", share: 45, fields: [
        f("Week 1", "0 − 3 = −3 → 9", "Error, then squared."),
        f("Week 2", "0 − 5 = −5 → 25", "Squaring makes it positive."),
        f("Week 3", "0 − 7 = −7 → 49", "Bigger misses grow fast."),
        f("Week 4", "0 − 9 = −9 → 81", "Biggest miss dominates.")
      ] }, { name: "Maths: the loss", share: 55, fields: [
        f("MSE", "(9 + 25 + 49 + 81) ÷ 4 = 41", "Mean squared error. Σ means 'add them all up'."),
        f("RMSE", "√41 ≈ 6.4", "Back in real units: about 640 orders off."),
        f("MAE", "(3 + 5 + 7 + 9) ÷ 4 = 6", "Mean absolute error. Gentler on big misses."),
        f("Why square?", "no cancelling, smooth", "+5 and −5 would cancel to 0 without it, and squares have a clean slope for calculus.")
      ] }],
      raw: "errors = [yh - y for yh, y in zip(y_hat, y_train)]   # [-3, -5, -7, -9]\nsq     = [e * e for e in errors]                      # [9, 25, 49, 81]\nmse    = sum(sq) / len(sq)                            # 164 / 4 = 41.0\n\n#   MSE = (1/n) * Σ (ŷᵢ - yᵢ)²"
    }
  });

  S.push({
    n: 6, from: "loss", to: "grad", type: "hit", ms: 0.001, info: "How does the loss change if w or b moves? · compute two slopes",
    caption: "Now the key question: if we nudge w up a tiny bit, does the loss go up or down, and how fast? Same for b. Those two rates of change are the gradient.",
    why: "With 2 parameters you could try nudges by hand. With a billion you cannot. Calculus gives every parameter's slope in one calculation, which is the only reason training big models is possible.",
    deep: "A derivative is the slope of a function at a point: how much the output changes per tiny change in the input. With several inputs, a partial derivative (∂, 'del') measures the slope for one input while holding the others still. The gradient is the list of all partial derivatives: ∇L = [∂L/∂w, ∂L/∂b]. For MSE with a line, calculus gives ∂L/∂w = (2/n) Σ (ŷᵢ − yᵢ)·xᵢ and ∂L/∂b = (2/n) Σ (ŷᵢ − yᵢ). The 2 comes from the square (the derivative of e² is 2e), and the xᵢ appears because w is multiplied by x (the chain rule). You do not need to derive these today; Module 3 does it slowly. Neural networks get the same slopes automatically with backpropagation, which is the chain rule applied layer by layer.",
    say: "The gradient is the vector of partial derivatives of the loss with respect to each parameter; it points in the direction of steepest increase, so we step the opposite way.",
    tip: "Gradient = slope of the loss for each parameter.",
    decode: {
      parts: [{ name: "Formulas", share: 50, fields: [
        f("∂L/∂w", "(2/n) · Σ (ŷᵢ − yᵢ) · xᵢ", "Slope of the loss if only w moves. Errors weighted by x."),
        f("∂L/∂b", "(2/n) · Σ (ŷᵢ − yᵢ)", "Slope of the loss if only b moves. Just the errors."),
        f("n", "4", "Training rows.")
      ] }, { name: "Maths: slope", share: 50, fields: [
        f("Derivative", "slope at a point", "For f(w) = w², at w = 3 the slope is 2w = 6."),
        f("Partial (∂)", "one variable at a time", "Hold b still, move w; then the reverse."),
        f("Gradient (∇)", "list of all partials", "Here 2 numbers. In an LLM, one per parameter."),
        f("Sign", "+ uphill, − downhill", "A negative slope means increasing the parameter lowers the loss.")
      ] }],
      raw: "n  = len(x_train)                                        # 4\ngw = (2/n) * sum(e * x for e, x in zip(errors, x_train))   # ∂L/∂w\ngb = (2/n) * sum(errors)                                  # ∂L/∂b"
    }
  });

  S.push({
    n: 7, from: "grad", to: "opt", type: "hit", ms: 0.001, info: "Gradient · ∂L/∂w = −35 · ∂L/∂b = −12",
    caption: "The slopes come out: ∂L/∂w = −35 and ∂L/∂b = −12. Both are negative, so increasing w and b will make the loss smaller. w's slope is steeper, so w matters more right now.",
    why: "The sign of each slope says which way to move that parameter, and the size says how strongly the loss reacts. This is all the optimiser needs.",
    deep: "∂L/∂w = (2/4) × [(−3)(1) + (−5)(2) + (−7)(3) + (−9)(4)] = 0.5 × (−3 − 10 − 21 − 36) = 0.5 × (−70) = −35. ∂L/∂b = (2/4) × (−3 − 5 − 7 − 9) = 0.5 × (−24) = −12. Read −35 as: near the current point, raising w by 0.01 would lower the loss by about 0.35. The w slope is bigger because errors are multiplied by x, and the largest errors happened at the largest x. Check by hand in the lab: compute the loss at w = 0.01 (it is about 40.65, down about 0.35). Gradients are only valid locally: as soon as w moves, they change, which is why we recompute them every step.",
    say: "Gradients are local: they tell you the direction and steepness at the current point, so we take a small step and recompute.",
    tip: "Both slopes negative: increase w and b.",
    predict: { question: "∂L/∂w = −35. The slope is negative. To make the loss smaller, w should…",
      options: ["Increase", "Decrease", "Stay the same, because the gradient is not zero yet"], answer: 0,
      explain: "A negative slope means the loss goes down as w goes up, so we move w up. The update rule w ← w − η × gradient does this automatically: minus a negative number is a plus. A gradient of zero would mean we are at the bottom (or a flat spot)." },
    decode: {
      parts: [{ name: "Arithmetic", share: 55, fields: [
        f("Σ error × x", "(−3)(1) + (−5)(2) + (−7)(3) + (−9)(4) = −70", "Each error weighted by its input."),
        f("∂L/∂w", "(2/4) × (−70) = −35", "Slope for w."),
        f("Σ error", "−3 − 5 − 7 − 9 = −24", "Errors added up."),
        f("∂L/∂b", "(2/4) × (−24) = −12", "Slope for b.")
      ] }, { name: "Meaning", share: 45, fields: [
        f("Sign", "both negative", "Raise both parameters to lower the loss."),
        f("Size", "|−35| > |−12|", "The loss is more sensitive to w right now."),
        f("Local check", "w = 0.01 → loss ≈ 40.65", "About 0.35 lower, as the slope predicted.", true),
        f("At the bottom", "gradient = [0, 0]", "No slope left: training has converged.")
      ] }],
      raw: "gw = 0.5 * ((-3)*1 + (-5)*2 + (-7)*3 + (-9)*4)   # 0.5 * -70 = -35.0\ngb = 0.5 * (-3 - 5 - 7 - 9)                      # 0.5 * -24 = -12.0\n\ngradient = [-35.0, -12.0]   # points uphill; we will step the other way"
    }
  });

  S.push({
    n: 8, from: "opt", to: "params", type: "write", ms: 0.001, info: "Update · w = 0 − 0.05 × (−35) = 1.75 · b = 0 − 0.05 × (−12) = 0.6",
    caption: "The optimiser takes one step downhill: each parameter moves by the learning rate (0.05) times its slope, in the opposite direction. w becomes 1.75 and b becomes 0.6.",
    why: "We step against the slope because the slope points uphill. We multiply by a small learning rate so we do not overshoot: the slope is only accurate close to where we are standing.",
    deep: "Update rule (gradient descent): parameter ← parameter − η × gradient. η (eta) is the learning rate, a setting you choose, not something learned; such settings are called hyperparameters. w = 0 − 0.05 × (−35) = 0 + 1.75 = 1.75. b = 0 − 0.05 × (−12) = 0.6. In one step the line went from flat at zero to ŷ = 1.75x + 0.6, already close to the pattern in the data. If η were 0.2 the step would be 4 times larger (w = 7) and overshoot the valley, then overshoot further each time (see 'What breaks'). Real optimisers such as Adam adapt the step size per parameter, and real training uses mini-batches of data per step (stochastic gradient descent), but the core rule is this line.",
    say: "Gradient descent: θ ← θ − η∇L. The learning rate is the most important hyperparameter; too high diverges, too low wastes compute.",
    tip: "Step downhill: new = old − learning rate × slope.",
    decode: {
      parts: [{ name: "Update", share: 55, fields: [
        f("Rule", "θ ← θ − η · ∇L", "θ (theta) means 'all the parameters'."),
        f("Learning rate η", "0.05", "Chosen by us. A hyperparameter.", true),
        f("New w", "0 − 0.05 × (−35) = 1.75", "Moved up, as the negative slope said."),
        f("New b", "0 − 0.05 × (−12) = 0.60", "Moved up, by less.")
      ] }, { name: "Words", share: 45, fields: [
        f("Optimiser", "the update algorithm", "Plain gradient descent here; Adam and SGD in practice."),
        f("Hyperparameter", "a setting, not learned", "Learning rate, number of epochs, batch size."),
        f("Parameter", "learned from data", "w and b. Weights in a neural network."),
        f("New model", "ŷ = 1.75x + 0.6", "After a single step.")
      ] }],
      raw: "lr = 0.05                 # learning rate (eta)\nw  = w - lr * gw          # 0 - 0.05 * -35 = 1.75\nb  = b - lr * gb          # 0 - 0.05 * -12 = 0.60\n\n# model is now  y_hat = 1.75 * x + 0.60"
    }
  });
})();
