/* ===== Module 1 steps 9-15 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 9, from: "params", to: "model", type: "req", ms: 0.001, info: "Epoch 2 forward pass · ŷ = 1.75x + 0.6 → [2.35, 4.10, 5.85, 7.60]",
    caption: "Round two. The same four inputs go through the updated model. The predictions are now 2.35, 4.10, 5.85 and 7.60, against real answers 3, 5, 7 and 9.",
    why: "Training is a loop. After each update we predict again, because only new predictions can tell us whether the step helped and where to go next.",
    deep: "One full pass over the training data is called an epoch. Epoch 2: ŷ₁ = 1.75 × 1 + 0.6 = 2.35, ŷ₂ = 1.75 × 2 + 0.6 = 4.10, ŷ₃ = 5.85, ŷ₄ = 7.60. Every prediction is still a little low, but much closer than 0. Errors are now −0.65, −0.90, −1.15, −1.40. The pattern of the errors is information too: they grow with x, which tells you w is still a bit small. That is exactly what the next gradient will say.",
    say: "Each epoch is forward pass, loss, gradient, update. I watch the training loss per epoch; it should fall quickly, then flatten.",
    tip: "Epoch 2: predict again with the new w and b.",
    decode: {
      parts: [{ name: "New predictions", share: 60, fields: [
        f("Week 1", "1.75 × 1 + 0.6 = 2.35 (actual 3)", "Error −0.65."),
        f("Week 2", "1.75 × 2 + 0.6 = 4.10 (actual 5)", "Error −0.90."),
        f("Week 3", "1.75 × 3 + 0.6 = 5.85 (actual 7)", "Error −1.15."),
        f("Week 4", "1.75 × 4 + 0.6 = 7.60 (actual 9)", "Error −1.40.")
      ] }, { name: "Words", share: 40, fields: [
        f("Epoch", "one pass over all training rows", "We are starting epoch 2."),
        f("Error pattern", "grows with x", "A hint that the slope w is still too small.")
      ] }],
      raw: "y_hat  = [1.75*x + 0.60 for x in [1, 2, 3, 4]]   # [2.35, 4.10, 5.85, 7.60]\nerrors = [-0.65, -0.90, -1.15, -1.40]"
    }
  });

  S.push({
    n: 10, from: "model", to: "loss", type: "resp", ms: 0.001, info: "MSE = 1.13 · down from 41 (−97%) after one update",
    caption: "The new loss is 1.13. One small step cut the error by 97%. The model has already found most of the pattern.",
    why: "Seeing the loss drop is the proof that learning is working. If it went up instead, something is wrong, most often the learning rate or the data scaling.",
    deep: "Squared errors: 0.4225, 0.81, 1.3225, 1.96; their mean is 4.515 ÷ 4 = 1.12875. Plotting loss against epoch gives the loss curve, the single most useful training chart: it should drop steeply at first and then flatten. Big early drops and slow late progress are normal because the slopes shrink as you approach the bottom of the valley, so steps get smaller automatically even with a fixed learning rate. The next update gives w = 2.0375, b = 0.7025 and loss 0.043.",
    say: "The loss curve is my first diagnostic. Falling then flattening is healthy; rising or NaN means the learning rate or the data scaling is wrong.",
    tip: "Loss 41 → 1.13. Learning works.",
    decode: {
      parts: [{ name: "Loss", share: 50, fields: [
        f("Squared errors", "0.4225, 0.81, 1.3225, 1.96", "(−0.65)², (−0.90)², …"),
        f("MSE", "4.515 ÷ 4 = 1.13", "Down from 41."),
        f("RMSE", "√1.13 ≈ 1.06", "About 106 orders off on average, down from 640.")
      ] }, { name: "Loss curve", share: 50, fields: [
        f("Epoch 0", "41", "Starting point."),
        f("Epoch 1", "1.13", "After one update."),
        f("Epoch 2", "0.043", "Next update: w 2.04, b 0.70."),
        f("Epoch 100", "0.00067", "Slow, steady fine-tuning.")
      ] }],
      raw: "epoch    w        b        loss\n    0    0.0000   0.0000   41.0\n    1    1.7500   0.6000    1.12875\n    2    2.0375   0.7025    0.04327\n    3    2.0837   0.7229    0.01336\n   10    2.0838   0.7535    0.01015\n  100    2.0216   0.9366    0.00067"
    }
  });

  S.push({
    n: 11, from: "opt", to: "params", type: "write", ms: 40, info: "Repeat steps 4 to 10 for 1,000 epochs · w → 2.000, b → 1.000, loss ≈ 0",
    caption: "The loop runs on by itself: predict, score, slope, step, a thousand times in about 40 milliseconds. It settles on w = 2.000 and b = 1.000. The learned rule: orders = 2 × spend + 1 (in hundreds).",
    why: "Each step is small and only locally right, so it takes many of them. When the slopes are almost zero there is nowhere further downhill to go: the model has converged.",
    deep: "Values along the way: epoch 10 w = 2.084, b = 0.754; epoch 100 w = 2.022, b = 0.937; epoch 500 w = 2.0001, b = 0.9998; epoch 1,000 w = 2.000, b = 1.000, loss about 10⁻¹⁵. Interesting detail: w overshoots to about 2.09 early, then slowly comes back while b climbs. That happens because w and b are linked (raising one can compensate for the other), and the valley is long and narrow in one direction, a common shape that faster optimisers like momentum and Adam handle better. The learned w = 2 means 'each extra ₹1 lakh of ads brings about 200 extra orders', and b = 1 means 'about 100 orders with no ads at all'. Both are statements about this data, not proven causes.",
    say: "I stop when the loss plateaus or, better, when validation loss stops improving (early stopping). Then I interpret the parameters, with the caveat that correlation in observational data is not causation.",
    tip: "1,000 loops later: w = 2, b = 1. Converged.",
    decode: {
      parts: [{ name: "Training run", share: 50, fields: [
        f("Epochs", "1,000", "A hyperparameter. 500 would have been enough here."),
        f("Time", "about 40 ms", "Plain Python on a laptop. Tiny model, tiny data.", true),
        f("Final w", "2.000", "Learned slope."),
        f("Final b", "1.000", "Learned intercept."),
        f("Final loss", "≈ 0 (10⁻¹⁵)", "Perfect on training data, because the 4 training rows lie exactly on a line.")
      ] }, { name: "In plain words", share: 50, fields: [
        f("w = 2", "+₹1 lakh → +200 orders", "Association in this data, not proof of cause."),
        f("b = 1", "≈ 100 orders at zero spend", "Baseline demand."),
        f("Converged", "gradient ≈ [0, 0]", "No downhill left."),
        f("Same as", "least squares formula", "Linear regression has an exact solution; gradient descent finds the same line.")
      ] }],
      raw: "for epoch in range(1000):\n    y_hat  = [w*x + b for x in x_train]\n    errors = [yh - y for yh, y in zip(y_hat, y_train)]\n    loss   = sum(e*e for e in errors) / n\n    gw = (2/n) * sum(e*x for e, x in zip(errors, x_train))\n    gb = (2/n) * sum(errors)\n    w, b = w - lr*gw, b - lr*gb\n\n# epoch 1000: w = 2.0000  b = 1.0000  loss = 1.1e-15"
    }
  });

  S.push({
    n: 12, from: "params", to: "eval", type: "req", at: 60000, ms: 0.001, info: "Test on unseen week 5 · predicted 11.0 · actual 10.6 · error 0.4 (40 orders)",
    caption: "Now the honest exam. We unlock week 5, which the model never saw. It predicts 2 × 5 + 1 = 11.0 (1,100 orders); the real figure was 10.6 (1,060). Off by 40 orders, about 4%.",
    why: "A training loss of zero only proves the model fits its own homework. The test error on unseen data estimates how it will do next week, which is the number the business cares about.",
    deep: "Test error: |11.0 − 10.6| = 0.4, squared 0.16. Training MSE was about 0, test MSE is 0.16: the gap between them is the generalisation gap. A small gap like this is healthy; real data is noisy, so some error on new data is unavoidable (irreducible error). A huge gap would mean overfitting: the model memorised quirks of the training rows. With 2 parameters and 4 rows overfitting is unlikely, but with a flexible model (say a curve through every point) training error would be zero and test error large (Module 5). Also note: if week 5 had been used during training, this test would be meaningless (see 'What breaks: leakage').",
    say: "I report test-set error, not training error, and I compare against a simple baseline such as 'same as last week' to show the model adds value.",
    tip: "Unseen data: off by 40 orders. That is the real score.",
    predict: { question: "Training loss is now almost exactly 0. What will the error be on week 5, which the model never saw?",
      options: ["Exactly 0 as well", "Small but not zero", "Huge, because the model has never seen it"], answer: 1,
      explain: "The model learned the general pattern (2 × spend + 1), so it is close on new data, but real weeks are noisy and week 5 sits a bit below the line. Zero training error never guarantees zero test error; huge test error would mean the model memorised rather than learned." },
    decode: {
      parts: [{ name: "Test result", share: 55, fields: [
        f("Input", "x = 5 (₹5 lakh)", "Week 5, held out in step 2.", true),
        f("Prediction", "2 × 5 + 1 = 11.0 → 1,100 orders", "From the frozen parameters."),
        f("Actual", "10.6 → 1,060 orders", "From the warehouse.", true),
        f("Error", "0.4 → 40 orders (≈ 4%)", "Test MSE 0.16.")
      ] }, { name: "Words", share: 45, fields: [
        f("Generalisation gap", "test 0.16 vs train ≈ 0", "Small: healthy."),
        f("Overfitting", "big gap", "Memorised noise. Module 5."),
        f("Baseline", "'same as last week' = 9.0", "Error 1.6, so the model is 4 times better.", true)
      ] }],
      raw: "x_test, y_test = 5.0, 10.6\npred = w * x_test + b             # 2.0*5 + 1.0 = 11.0\nerr  = pred - y_test              # 0.4  -> 40 orders\n\ntrain MSE ≈ 0.000   test MSE = 0.160   baseline(last week) MSE = 2.56"
    }
  });

  S.push({
    n: 13, from: "user", to: "model", type: "req", at: 600000, ms: 0.001, info: "Inference · 'We plan ₹6 lakh next week. How many orders?' · x = 6",
    caption: "Ten minutes later the analyst uses the model for real: marketing plans ₹6 lakh of ads next week. The input x = 6 goes through the frozen model.",
    why: "Using a trained model is called inference. Nothing is learned now: the parameters are fixed, and a prediction is just one cheap calculation.",
    deep: "Training is expensive and done once (or periodically); inference is cheap and done many times. Here inference is one multiply and one add. For an LLM it is billions of multiply-adds per generated word, which is why LLM answers cost money and take seconds, while LLM training costs millions and takes weeks. This split also explains a common misunderstanding: chatting with an LLM does not change its parameters. It learns nothing from you in the moment; anything it 'remembers' within a chat is text the app puts back into its input (Module 9). x = 6 is outside the training range (1 to 4) and the test value (5), but only slightly; how far you can trust a model beyond its data is the next question.",
    say: "Inference uses frozen parameters. I check that new inputs fall inside the range and distribution the model was trained on.",
    tip: "Inference: frozen parameters, one quick calculation.",
    decode: {
      parts: [{ name: "Request", share: 50, fields: [
        f("Question", "₹6 lakh next week → orders?", "A business question turned into an input.", true),
        f("Input", "x = 6", "In the same units as training (₹ lakh)."),
        f("Parameters", "w = 2.000, b = 1.000 (frozen)", "Not changed by this call.")
      ] }, { name: "Training vs inference", share: 50, fields: [
        f("Training", "many loops, parameters change", "Expensive, done once or on a schedule."),
        f("Inference", "one forward pass, parameters fixed", "Cheap, done per request."),
        f("Range check", "trained on x 1 to 4, tested 5", "6 is a small step outside. Caution grows with distance.")
      ] }],
      raw: "POST /forecast\n{ \"spend_lakh\": 6.0 }\n\n# server side\npred = W * 6.0 + B      # W = 2.0, B = 1.0 loaded from the saved model"
    }
  });

  S.push({
    n: 14, from: "model", to: "user", type: "resp", ms: 0.001, info: "Forecast 13.0 → about 1,300 orders · range ≈ 1,220 to 1,380",
    caption: "The model answers 2 × 6 + 1 = 13, about 1,300 orders. Given it was off by about 4% on the test week, a sensible range is roughly 1,220 to 1,380, and it should be flagged as a small step beyond the data.",
    why: "A prediction without an error range invites false precision. The test error from step 12 is the evidence for how wide the range should be.",
    deep: "Prediction ŷ = 13.0 (hundreds). A rough range uses the observed test error: ±4% gives about 12.5 to 13.5, which we widen a little because x = 6 is beyond everything seen. Proper prediction intervals use the spread of errors on validation data and grow as the input moves away from the training data (statistics, Module 4 and 5). Good practice for any ML output in a dashboard: show the number, the range, the date of the training data, and a warning when inputs are out of range. The model also cannot know about anything not in its single feature: a festival week, a stock-out or a competitor's sale will all be invisible to it.",
    say: "I return predictions with an uncertainty range and an out-of-range flag, and I am explicit about what the features cannot capture.",
    tip: "≈ 1,300 orders, with a range and a caveat.",
    decode: {
      parts: [{ name: "Response", share: 55, fields: [
        f("Forecast", "13.0 → ≈ 1,300 orders", "2 × 6 + 1."),
        f("Range", "≈ 1,220 to 1,380", "From test error, widened for extrapolation.", true),
        f("Flag", "input above training range", "Trained on 1 to 4 (tested at 5).")
      ] }, { name: "What it cannot see", share: 45, fields: [
        f("Seasonality", "festivals, holidays", "Not a feature, so invisible."),
        f("Saturation", "diminishing returns", "A straight line keeps rising forever. Real demand flattens."),
        f("Cause", "correlation only", "Spend and orders may both rise for another reason.")
      ] }],
      raw: "{\n  \"spend_lakh\": 6.0,\n  \"forecast_orders\": 1300,\n  \"range\": [1220, 1380],\n  \"out_of_training_range\": true,\n  \"model\": \"linreg_v1 (trained on weeks 1-4, tested on week 5)\"\n}"
    }
  });

  S.push({
    n: 15, from: "params", to: "llm", type: "hit", at: 660000, info: "Zoom out · the same 5 parts inside an LLM: data, model, loss, gradient, update",
    caption: "Zoom out. An LLM is trained by this exact loop. The data is a vast amount of text (trillions of words for the biggest models), the model has billions of parameters instead of 2, the loss scores how well it guessed the next word, and the same gradient-descent update nudges every parameter.",
    why: "This is the bridge for the whole course. Every later module is one box of this scene, scaled up: vectors (2), slopes (3), probabilities (4), better models (5, 6), text as numbers (7), attention (8), LLMs (9), and RAG, which feeds an LLM fresh facts without retraining it (10).",
    deep: "Side by side. Data: our 4 rows of (spend, orders) vs huge amounts of text, where every position gives a training pair (the words so far → the next word). Model: ŷ = w·x + b vs a transformer, which is many layers of matrix multiplications plus attention. Parameters: 2 vs billions. Output: one number vs a probability for every token in a vocabulary of roughly 100,000 tokens (E.G.). Loss: mean squared error vs cross-entropy (how much probability it gave the correct next token). Gradient: our two formulas vs backpropagation computing billions of partial derivatives at once. Update: plain gradient descent vs Adam-style optimisers on mini-batches across thousands of GPUs. Test: one held-out week vs held-out text and benchmark tasks. Inference: one multiply-add vs generating one token at a time. RAG does not change the parameters at all: it puts relevant documents into the model's input at inference time, because retraining for every new fact would be slow and expensive.",
    say: "LLM pre-training is next-token prediction with cross-entropy loss, optimised by gradient descent with backprop over a transformer's parameters. RAG adds knowledge at inference time instead of in the weights.",
    tip: "Same loop, scaled up: that is how an LLM learns.",
    decode: {
      parts: [{ name: "Our model", share: 50, fields: [
        f("Data", "4 rows: spend → orders", "Numbers in, number out."),
        f("Model", "ŷ = w·x + b", "One multiply, one add."),
        f("Parameters", "2", "w and b."),
        f("Loss", "mean squared error", "Distance from the right number."),
        f("Gradient", "2 formulas by hand", "Calculus, Module 3.")
      ] }, { name: "An LLM", share: 50, fields: [
        f("Data", "huge amounts of text: words so far → next word", "Every position in every document is an example.", true),
        f("Model", "transformer: matrix multiplies + attention", "Modules 2, 6 and 8."),
        f("Parameters", "E.G. 1 billion to several hundred billion", "Open models publish this; many hosted models do not.", true),
        f("Loss", "cross-entropy on the next token", "Module 4 and 9."),
        f("Gradient", "backpropagation, automatic", "The chain rule, Module 6.")
      ] }],
      raw: "                 OUR MODEL                      AN LLM\ndata             4 (spend, orders) rows         text: (tokens so far -> next token)\nmodel            y = w*x + b                    transformer (matmuls + attention)\nparameters       2                              ~1e9 to ~1e11+\noutput           1 number                       probability for each of ~1e5 tokens\nloss             MSE                            cross-entropy\ngradients        2 hand formulas                backpropagation (autograd)\nupdate           w -= lr * grad                 Adam on mini-batches, many GPUs\ninference        one multiply-add               one forward pass per generated token\nnew facts        retrain                        RAG: put documents in the input"
    }
  });
})();
