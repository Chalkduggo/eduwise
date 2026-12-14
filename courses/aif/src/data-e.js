/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1;

  M.failures = [
    { id: "none", label: "Healthy (learning rate 0.05)", note: "" },
    { id: "lr", label: "Learning rate too big (0.2)",
      note: "Someone wants training to finish faster and raises the learning rate from 0.05 to 0.2. Same data, same model, same starting point.",
      fix: "Fix: lower the learning rate (try 10 times smaller and watch the loss curve), and always plot loss per epoch, because rising loss or NaN is the signature of a learning rate that is too high. In real training: a learning-rate schedule (warm-up then decay), gradient clipping (cap the size of each step), and adaptive optimisers such as Adam. For this data, anything above about 0.12 diverges.",
      patch: {
        7: { predict: null },
        8: { info: "Update · w = 0 − 0.2 × (−35) = 7.0 · b = 0 − 0.2 × (−12) = 2.4", caption: "Same slopes, but the step is four times larger. w jumps from 0 to 7.0, far past the right answer of about 2.", why: "The slope was only accurate near w = 0. A big step lands somewhere the slope no longer describes.", tip: "Step too big: overshoot." },
        9: { info: "Epoch 2 forward · ŷ = 7x + 2.4 → [9.4, 16.4, 23.4, 30.4]", caption: "Now every prediction is far too high: 9.4 instead of 3, 30.4 instead of 9.", why: "We jumped over the valley to the other side, higher up." },
        10: { type: "fail", info: "MSE = 224 · UP from 41", caption: "The loss went up, from 41 to 224. The model got worse by learning.", why: "When loss rises after an update, the step was too big. This is the first warning sign." },
        11: { type: "fail", info: "Loss 224 → 1,229 → 6,731 … → 10⁹ by epoch 10 → infinity (NaN) by epoch 415", caption: "Each step overshoots more than the last: w swings 7, −9.4, 29, −61, 149… The loss explodes and the numbers overflow to infinity, then NaN (not a number).", why: "Each overshoot lands on a steeper slope, which produces an even bigger step. This feedback is called divergence." },
        12: { type: "fail", info: "Test prediction: NaN", caption: "The model is broken: it predicts 'not a number' for week 5.", why: "Garbage parameters give garbage predictions. Nothing downstream can repair it.", predict: null },
        13: { type: "fail", info: "Forecast request fails", caption: "The analyst's forecast request returns an error or nonsense.", why: "A training failure becomes a product failure if nobody checks the loss curve and test score before deploying." },
        14: { type: "fail", info: "No usable forecast", caption: "No forecast. The warehouse plans by gut feel this week.", why: "A cheap check (did training loss fall? is test error sensible?) would have blocked this model." }
      } },
    { id: "scale", label: "Spend in rupees thousand (100 to 400)",
      note: "A new pipeline loads spend in ₹ thousand instead of ₹ lakh, so x is 100, 200, 300, 400 instead of 1 to 4. The same 0.05 learning rate is kept.",
      fix: "Fix: scale features before training. Standardise (subtract the mean, divide by the standard deviation, so values sit around −1.5 to +1.5) or min-max scale to 0 to 1, using statistics from the training set only, and apply the same transform at inference. Then one learning rate suits every parameter. Also add a data check that fails the pipeline when a column's range changes by 100 times.",
      patch: {
        1: { info: "SELECT spend_thousand, orders_100 … · x = 100, 200, 300, 400", caption: "The same five weeks arrive, but spend is now in thousands of rupees: 100, 200, 300, 400, 500.", why: "Nothing about the business changed. Only the units did. That is enough to break training." },
        4: { info: "Forward pass · x = [100, 200, 300, 400]", caption: "Large inputs go through the model. With w = 0 the predictions are still 0, so the first loss is still 41." },
        7: { predict: null, info: "Gradient · ∂L/∂w = −3,500 · ∂L/∂b = −12", caption: "The w slope is now 100 times larger, because the gradient multiplies each error by x, and x is 100 times bigger.", why: "With unscaled inputs, parameters attached to big-valued features get enormous slopes." },
        8: { info: "Update · w = 0 − 0.05 × (−3,500) = 175", caption: "w jumps to 175. The right answer in these units is 0.02.", why: "A learning rate that was fine for x around 1 is 100 times too big for x around 100." },
        9: { info: "Forward · ŷ = 175x + 0.6 → [17,500, 35,000, …]", caption: "Predictions are in the tens of thousands against real answers of 3 to 9." },
        10: { type: "fail", info: "MSE = 2.3 billion", caption: "The loss jumps from 41 to about 2.3 billion after a single update.", why: "Same divergence as a too-big learning rate, caused by the data instead of the setting." },
        11: { type: "fail", info: "Loss overflows to infinity by epoch 40 · NaN", caption: "Within about 40 epochs the numbers overflow. Training is dead.", why: "Scaling is not cosmetic: it decides whether gradient descent works at all." },
        12: { type: "fail", info: "Test prediction: NaN", predict: null, caption: "The test week cannot be scored.", why: "Data checks upstream of training are cheaper than debugging NaNs." },
        13: { type: "fail", info: "Forecast fails" }, 14: { type: "fail", info: "No usable forecast" }
      } },
    { id: "leak", label: "Test week leaked into training",
      note: "To 'use all the data', week 5 is left in the training set. Then the same week 5 is used as the test.",
      fix: "Fix: split first and never train on the test rows. For time series, split by time (train on the past, test on later periods), and fit any scaling or feature logic on training data only. Keep a final test set that nobody looks at until the end, and use a separate validation set for tuning. Suspiciously good test scores are a reason to look for leakage.",
      patch: {
        2: { type: "fail", info: "No hold-out · all 5 weeks used for training", caption: "Week 5 stays in the training set. There is no unseen data any more.", why: "Without unseen data, every score you compute later is a training score in disguise." },
        11: { info: "Train 1,000 epochs on 5 rows · w → 1.92, b → 1.16", caption: "Training now fits all five weeks. The line bends a little toward week 5: w = 1.92, b = 1.16.", why: "The model has already seen the answer it will be 'tested' on." },
        12: { type: "fail", predict: null, info: "'Test' on week 5 · predicted 10.76 vs 10.6 · error 16 orders", caption: "The 'test' error is only 16 orders instead of 40. The report says the model is 2.5 times more accurate than it really is.", why: "It was graded on its own homework. The score measures memory, not generalisation." },
        14: { info: "Forecast 12.7 → 1,270 orders · range claimed ±1.5%", caption: "The forecast comes with a range that is far too narrow, because it was computed from the leaked score.", why: "Leakage does not crash anything. It makes you overconfident, which is worse because nobody notices." }
      } },
    { id: "extrap", label: "Forecast far outside the data (₹25 lakh)",
      note: "Marketing plans a festival blitz of ₹25 lakh, five times anything in the data, and asks the same model.",
      fix: "Fix: record the training range with the model and flag or refuse inputs outside it; collect data at higher spend levels (a small test campaign); choose a model shape that can flatten (for example a log or saturating curve) when the business logic says returns diminish; and present forecasts with ranges that widen as inputs move away from the data.",
      patch: {
        13: { info: "Inference · x = 25 (₹25 lakh) · training range 1 to 4", caption: "The analyst asks for a forecast at ₹25 lakh. The model has never seen spend above ₹5 lakh.", why: "A model only knows the pattern where it saw data. Beyond that, it is guessing with a straight ruler." },
        14: { type: "fail", info: "Forecast 51 → 5,100 orders · actual turns out ≈ 1,900", caption: "The line says 2 × 25 + 1 = 51, so 5,100 orders. The warehouse staffs up and buys packaging for 5,100. Actual orders: about 1,900, because ad returns flatten at high spend.", why: "Straight lines go up forever; real markets saturate. The model was confident and badly wrong, with no warning." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Sort these into 'traditional programming' or 'machine learning': (a) GST at 18% on an invoice, (b) predicting which customers will churn next month from their history, (c) flagging fraudulent card payments from past fraud examples, (d) converting rupees to dollars at today's rate, (e) recognising handwritten digits.",
      hint1: "Is there an exact rule someone can write down?",
      hint2: "Machine learning is for patterns learned from examples.",
      solution: "(a) traditional: an exact rule. (b) ML: a pattern in past behaviour. (c) ML, often combined with hand rules. (d) traditional: a lookup and a multiply. (e) ML: nobody can write rules for every handwriting style.",
      why: "Knowing when NOT to use ML is the first skill. If a rule exists, code the rule." },
    { level: "Easy", task: "The model is ŷ = 3x + 2. Training data: x = [1, 2], y = [4, 9]. (1) Compute the predictions. (2) Compute the errors (prediction − actual). (3) Compute the MSE.",
      hint1: "ŷ = 3 × 1 + 2 and 3 × 2 + 2.",
      hint2: "Square each error, add, divide by 2.",
      solution: "(1) ŷ = [5, 8]. (2) errors = [5 − 4, 8 − 9] = [1, −1]. (3) MSE = (1 + 1) ÷ 2 = 1. Note: without squaring, the errors +1 and −1 would cancel to 0 and the model would look perfect.",
      why: "This is the whole forward pass and loss. Being fluent with it makes every later module easier." },
    { level: "Medium", task: "Same data as the Easy question: x = [1, 2], y = [4, 9], current w = 3, b = 2, errors [1, −1]. Using ∂L/∂w = (2/n) Σ errorᵢ · xᵢ and ∂L/∂b = (2/n) Σ errorᵢ: (1) compute both gradients, (2) do one update with learning rate 0.1, (3) compute the new MSE. Did it improve?",
      hint1: "n = 2, so 2/n = 1. Σ error × x = 1 × 1 + (−1) × 2.",
      hint2: "w_new = 3 − 0.1 × (∂L/∂w). Then redo the predictions.",
      solution: "(1) ∂L/∂w = 1 × (1·1 + (−1)·2) = −1. ∂L/∂b = 1 × (1 + (−1)) = 0. (2) w = 3 − 0.1 × (−1) = 3.1; b = 2 − 0 = 2. (3) ŷ = [5.1, 8.2], errors [1.1, −0.8], MSE = (1.21 + 0.64) ÷ 2 = 0.925. Yes, down from 1. Interesting: b's gradient was 0 because the errors cancelled, so only w moved.",
      why: "If you can do one gradient step by hand, you understand what every training run on Earth is doing." },
    { level: "Interview", task: "An interviewer asks: 'Explain gradient descent to a non-technical stakeholder, then tell me what the learning rate does and how you would pick it.' Answer in 5 or 6 sentences.",
      hint1: "Use a downhill-in-fog or tuning-a-radio picture first.",
      hint2: "Name the loss-curve signs for too high and too low.",
      solution: "Gradient descent is how a model improves: it measures how wrong it is with one number, the loss, works out which direction each of its internal settings should move to reduce that number, and moves them a small step, over and over, like walking downhill in fog by feeling the slope. The learning rate is the step size. Too large and it overshoots the bottom, so the loss rises or explodes to NaN; too small and it creeps, wasting compute and maybe stopping early. I pick it by trying a few values on a log scale, say 0.1, 0.01, 0.001, on a small run, and keep the largest one whose training and validation loss fall smoothly. For large models I would use a schedule with warm-up and decay, plus an adaptive optimiser like Adam.",
      why: "Interviewers want the intuition first, then the diagnostic (loss curve), then a concrete method." },
    { level: "Debug", task: "A colleague trains a model to predict monthly revenue from three features: number of customers (about 50,000), average discount (0.05 to 0.30) and number of campaigns (1 to 6). With learning rate 0.01 the loss is NaN after 20 epochs. With learning rate 0.0000001 the loss falls, but the discount and campaigns weights barely move from zero after 10,000 epochs. What is wrong and what is the fix?",
      hint1: "Compare the ranges of the three features.",
      hint2: "The gradient for each weight is multiplied by its feature's values.",
      solution: "The features are on wildly different scales. The customers feature (around 50,000) produces gradients thousands of times larger than the others, so any learning rate big enough for discount and campaigns makes the customers weight explode, and any rate small enough for customers leaves the other weights frozen. Fix: standardise each feature (subtract its training mean, divide by its training standard deviation) or min-max scale, then use one normal learning rate such as 0.01. Save the scaling statistics with the model and apply them at prediction time.",
      why: "Unscaled features are one of the most common reasons 'the model won't train'. It is a data-prep bug, not a model bug." },
    { level: "Mini-project", task: "Mini-project 1 · Train a real model on your own data. Pick two numeric columns from your work where one plausibly drives the other (for example daily active users vs support tickets, rows loaded vs pipeline runtime, dashboard views vs report exports). Export 20 to 50 rows. Using the Lab 1 script: (1) scale x, (2) hold out the latest 20% by time, (3) train, (4) report w, b, the loss curve every 100 epochs, training MSE and test MSE, (5) compare against a simple baseline (for example the average of y), and (6) write two sentences on where the model should not be trusted.",
      hint1: "If the loss explodes, scale x first, then lower the learning rate.",
      hint2: "Convert w back into business units: 'each extra 1,000 users brings about N tickets'.",
      solution: "A strong submission: a short table of (epoch, loss) showing a falling then flat curve; final w and b translated into plain words; test MSE next to the baseline's MSE (the model should beat the baseline, or you should say it does not); and caveats such as the training range, missing factors (seasonality, releases) and correlation not being causation. Send me the numbers and the two sentences in chat.",
      why: "Doing the loop on data you know makes the maths stick, and gives you a concrete story for interviews: 'I implemented gradient descent from scratch on our pipeline data'." }
  ];

  M.mistakes = [
    { m: "Thinking AI, machine learning, deep learning and LLMs are the same thing.", fix: "They are nested circles: AI is the goal, ML learns from data, deep learning uses many-layered neural networks, LLMs are deep-learning models for text." },
    { m: "Judging a model by its training error.", fix: "Training error measures memory. Only error on held-out data you never trained on estimates real performance." },
    { m: "Forgetting the minus sign in the update.", fix: "The gradient points uphill. new = old − learning rate × gradient moves downhill." },
    { m: "Raising the learning rate to 'train faster'.", fix: "Past a point it diverges. Watch the loss curve: rising loss or NaN means lower it." },
    { m: "Feeding features with wildly different ranges.", fix: "Standardise or min-max scale inputs using training-set statistics, and apply the same transform at prediction time." },
    { m: "Random splits on time-ordered data.", fix: "Split by time: train on the past, test on later periods, so the model never sees the future." },
    { m: "Trusting predictions far outside the training range.", fix: "Store the range with the model, flag out-of-range inputs, and widen the uncertainty." },
    { m: "Believing a chat with an LLM trains it.", fix: "Inference uses frozen parameters. Training is a separate, expensive process." }
  ];

  M.daily = [
    { p: "A stakeholder asks for 'AI' to forecast something.", fix: "Ask what the input and the target are, how many past examples exist, and what a good-enough error is. That is the whole problem definition: data, model, loss, test." },
    { p: "A data scientist's model 'won't converge'.", fix: "Ask for the loss curve and the feature ranges. Exploding loss usually means the learning rate is too high or a feature is unscaled; a flat curve means too low or a bug in the data." },
    { p: "A model's accuracy looks too good to be true in a review.", fix: "Check for leakage: was the test data split before any processing? Is there a column that secretly contains the answer, such as a refund flag when predicting refunds?" }
  ];

  M.spoken60 = "Machine learning means a model with adjustable numbers learns them from examples instead of us writing rules. Take a line, prediction equals w times x plus b, predicting orders from ad spend. We start with w and b at zero, predict on the training rows, and score the predictions with a loss, here mean squared error, the average of the squared mistakes. Then calculus gives the gradient: the slope of the loss for each parameter, which says which way and how strongly to move it. We take a small step against the slope, scaled by the learning rate, and repeat. Too big a learning rate and it diverges; too small and it crawls; unscaled features break it too. Once the loss flattens, we test on data we held back, because training error only measures memory. And this is exactly how LLMs are trained, just with billions of parameters, text as data, and cross-entropy on the next token as the loss.";

  M.interview = [
    { q: "What is the difference between AI, machine learning, deep learning and an LLM?",
      a: "They are nested. AI is the broad goal of systems doing tasks we associate with intelligence, including old rule-based systems. Machine learning is the subset where behaviour is learned from data by optimising a model's parameters. Deep learning is machine learning with neural networks of many layers, which can learn their own features from raw data such as pixels or text. An LLM is a deep-learning model, specifically a transformer, trained on very large amounts of text to predict the next token, which turns out to give general language ability.",
      followUp: "Is a decision tree AI? (Yes, it is machine learning, so it sits inside AI, but it is not deep learning.)" },
    { q: "Walk me through one step of gradient descent for linear regression.",
      a: "With current parameters w and b, I run the forward pass to get predictions, compute the loss, say mean squared error, then compute the gradient: the partial derivative of the loss with respect to each parameter. For MSE those are two over n times the sum of error times x for w, and two over n times the sum of errors for b. Then I update each parameter by subtracting the learning rate times its gradient. For example, starting at zero on points (1,3), (2,5), (3,7), (4,9), the gradients are minus 35 and minus 12, and with a learning rate of 0.05 the parameters become 1.75 and 0.6 and the loss drops from 41 to about 1.1.",
      followUp: "Why not use the exact least-squares formula? (You can for linear regression, and it is faster at small scale; gradient descent matters because it generalises to models with no closed form, such as neural networks, and to datasets too large to invert a matrix.)" },
    { q: "Your training loss is going up instead of down. What do you check?",
      a: "First the learning rate: if the loss rises or becomes NaN, the steps are overshooting, so I drop it by 10 times. Second, feature scaling: one feature on a huge range produces huge gradients. Third, the sign of the update, because a plus instead of a minus climbs the hill. Then data issues such as infinities, nulls filled with extreme values, or labels on a different scale. I would plot the loss per step and the gradient norm to see when it starts.",
      followUp: "And if the loss is flat from the start? (Learning rate far too small, a bug where gradients are zero or not applied, or features carrying no signal; check that the parameters actually change.)" },
    { q: "Why do we need a test set, and how do you split time-series data?",
      a: "Because the training loss only measures how well the model fits data it adjusted itself to. To estimate performance on new data I hold out data that never influences training or tuning. For time series I split by time: train on earlier periods, validate on the next, test on the latest, so the model never learns from the future. I also make sure any preprocessing, like scaling, is fitted only on the training portion.",
      followUp: "What is the difference between a validation set and a test set? (Validation is used repeatedly to choose hyperparameters; test is used once at the end, so it stays an unbiased estimate.)" },
    { q: "How does this relate to how an LLM is trained?",
      a: "It is the same loop at a different scale. The data is text, where each position gives an example: the tokens so far as input and the next token as the target. The model is a transformer with billions of parameters instead of a line with two. The loss is cross-entropy, which measures how much probability the model assigned to the correct next token. Backpropagation computes the gradient for every parameter, and an optimiser like Adam updates them on mini-batches across many GPUs. Chatting with the model afterwards is inference, so the parameters do not change.",
      followUp: "So how does an LLM learn about our company's latest documents? (Usually it does not: we use RAG to put relevant documents into its input at question time, or fine-tune for behaviour, not for fast-changing facts.)" },
    { q: "Trap: 'Our model has 99% accuracy on the data we trained it on, so it is ready for production.' Do you agree?",
      a: "No. Accuracy on training data tells me the model can fit what it has seen; a flexible model can memorise anything and still fail on new cases. I need performance on a held-out test set that was split before any processing, ideally a time-based split, compared against a simple baseline. I would also check for leakage, because 99% is often a sign that a feature secretly contains the answer, and I would check how the model behaves on inputs outside the training range.",
      followUp: "What baseline would you use? (The simplest sensible predictor: the mean, last period's value, or the majority class for classification.)",
      trap: "Trap: accepting training accuracy as evidence. Always ask: on what data, split how, against what baseline?" }
  ];
})();
