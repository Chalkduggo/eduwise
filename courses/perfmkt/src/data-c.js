/* ===== Performance Marketing Module 1: failures, practice, mistakes, interview (part C) ===== */
(function () {
  var M = window.COURSE.modules.m1, MIN = 60000, H = 3600000;

  M.failures = [
    { id: "none", label: "Healthy (signal flowing, one source of truth)", note: "" },
    { id: "pixel", label: "Tracking broken by a site release", killNodes: ["capi"],
      note: "Same campaign, but on Friday afternoon a site release renamed the checkout success page and the server event job failed silently. Subscriptions keep coming in; Meta hears about none of them.",
      fix: "Fix: monitor conversion events like a production system: alert when platform-reported conversions drop far below warehouse conversions for an hour; test tracking in staging and after every release; keep server-side events independent of front-end pages; and never pause a campaign on platform numbers alone without checking the warehouse.",
      patch: {
        7: { type: "fail", ms: 1000, info: "Server event job errors on a renamed field · Purchase never sent · browser pixel not firing on the new success page",
             caption: "The purchase happens, but neither the server event nor the browser pixel reaches Meta. Nobody notices: the site works perfectly for customers.",
             why: "Tracking is invisible when it fails. Nothing breaks for the user, so only monitoring catches it." },
        8: { type: "fail", ms: 6 * H, info: "Meta sees clicks but 0 purchases since 15:00 · algorithm has no signal · delivery drifts to cheap, curious clickers",
             caption: "From the platform's point of view, people suddenly stopped buying. The algorithm loses its teacher and starts favouring whoever clicks cheaply.",
             why: "Without conversion data the optimisation target is gone. Costs rise within hours and quality drops." },
        9: { type: "fail", info: "Platform CPA climbs from ₹385 to 'no conversions' · automated rule pauses the ad set at 23:00 on Friday",
             caption: "An automated rule sees spend with no purchases and pauses the campaign at 23:00, the night before the final, when demand is highest.",
             why: "Decisions taken on broken data do real damage. The campaign was working; the measurement was not." },
        10: { type: "hit", info: "Warehouse next morning: 498 new paid from Meta last-click · Meta dashboard: 211 · gap appeared at 15:00",
              caption: "The warehouse shows nearly 500 subscribers from the campaign. Meta shows 211, all before 15:00. The gap points straight at the release.",
              why: "An independent source of truth is what lets you find tracking failures fast." },
        11: { type: "fail", info: "Dashboard on platform numbers: CAC ₹948, 'campaign failed' · on warehouse numbers: CAC ₹402",
              caption: "Anyone reading the platform's numbers would conclude the campaign failed. On the warehouse's numbers it worked.",
              why: "The same campaign looks like a disaster or a success depending on which pipe is broken." },
        12: null,
        13: { type: "fail", info: "Fix release, backfill events (where allowed), unpause, add tracking alert · lost: Friday night and match-day learning",
              caption: "Engineering fixes the event, the campaign restarts, and an alert is added. But the best night of the year ran half-blind.",
              why: "Tracking reliability is revenue reliability. Treat events as a product with tests and alerts." } } },
    { id: "double", label: "Every platform claims the same customers", killNodes: [],
      note: "Same week, four channels: Meta, Google Search, YouTube and a coupon affiliate. The team adds up each platform's reported conversions to judge the total marketing result.",
      fix: "Fix: count customers once, in your own subscriptions table, and report platform figures only as platform-attributed. Use a consistent attribution model in the warehouse, and run incrementality tests for the channels most likely to over-claim: brand search, retargeting and coupon affiliates. Allocate budget on incremental CAC.",
      patch: {
        10: { type: "fail", info: "Platforms report Meta 640 + Google Search 455 + YouTube 210 + Affiliate 160 = 1,465 · warehouse: 1,185 new paid in total",
              caption: "The platforms together report 1,465 purchases. The business only got 1,185 new subscribers from all paid channels combined. About 280 customers are being counted twice or more.",
              why: "Each platform counts by its own window and sees only its own touchpoints. Summing them always over-counts." },
        11: { type: "fail", info: "Dashboard built on platform sums: blended CAC ₹266, ROAS looks 24% better · YouTube 'ROAS 1.2' vs warehouse 0.53",
              caption: "A dashboard built on the platform sums makes every channel look better than it is. YouTube looks break-even; by warehouse numbers its CAC is about ₹947, more than a subscriber is worth.",
              why: "Over-claiming is not evenly spread. View-through-heavy channels over-claim most, so budget flows to the wrong place." },
        12: { type: "fail", info: "Budget proposal: +40% to YouTube and brand search · both look best on platform numbers · both have the lowest likely incrementality",
              caption: "Based on the inflated numbers, the proposal is to move money into YouTube and brand search. Brand search mostly catches people already looking for StreamBox.",
              why: "Brand search and coupon sites sit at the end of journeys other channels started, so last-click and platform credit flatter them." },
        13: { type: "resp", info: "Corrected: warehouse counts as truth, holdout on brand search and YouTube, budget held until results",
              caption: "Once the team switches to warehouse counts and plans holdouts for the suspicious channels, the budget decision changes.",
              why: "One source of truth plus incrementality tests is the only defensible basis for budget allocation." } } },
    { id: "cheap", label: "Optimising for sign-ups, not payments", killNodes: ["subs"],
      note: "Same campaign, but to 'get out of learning faster' the optimisation event was changed from Purchase to Sign-up, which is ten times more frequent. Free sign-ups are not paid subscribers.",
      fix: "Fix: optimise for the most valuable event that still gives enough volume (here Purchase, which has thousands a week). If volume is too low, use a proxy that predicts payment (e.g. started checkout) and check its relationship with paid conversion, or send value so the algorithm learns which users pay.",
      patch: {
        6: { type: "fail", ms: 40000, info: "Sign-ups 4,900 (CVR 50%) · paid 196 (4% of sign-ups) · many free accounts with no intent to pay",
             caption: "The landing page fills with sign-ups: half of visitors register. But only 196 of them pay, far fewer than the 520 the purchase-optimised campaign brought.",
             why: "The algorithm did exactly what it was told: find people who sign up. Many sign up to look around, not to pay." },
        7: { type: "write", info: "CompleteRegistration events sent · Purchase events sent too, but not the optimisation target",
             caption: "The platform receives thousands of sign-up events and treats them as success.",
             why: "The optimisation event is the definition of success for the algorithm." },
        8: { type: "fail", info: "Platform cost per sign-up ₹41 · looks excellent · learning exits in hours",
              caption: "In the platform, cost per sign-up is ₹41 and the campaign looks fantastic.",
              why: "A cheap proxy can look great while the real outcome gets worse." },
        11: { type: "fail", info: "Warehouse: 196 new paid · CAC ₹1,020 · LTV:CAC 0.86 · losing money on every subscriber",
              caption: "In the warehouse, real CAC is about ₹1,020, more than a subscriber is worth. The 'excellent' campaign is losing money.",
              why: "Always judge on the business outcome, measured in your own data, not on the optimisation proxy." } } }
  ];

  M.practice = [
    { level: "Easy", task: "A campaign spends ₹50,000 at a CPM of ₹200, gets a 1% CTR and a 4% landing-to-purchase CVR. How many impressions, clicks and purchases? What are CPC and CPA?",
      hint1: "Impressions = spend ÷ CPM × 1,000.",
      hint2: "Clicks = impressions × CTR; purchases = clicks × CVR.",
      solution: "Impressions = 50,000 ÷ 200 × 1,000 = 2,50,000. Clicks = 2,500. Purchases = 100. CPC = ₹20. CPA = ₹500.",
      why: "Funnel arithmetic is the language of every performance review and many interview screens." },
    { level: "Medium", task: "With a 7-day click, 1-day view window, Meta reports 640 purchases; your warehouse's last-click count is 520. List four reasons for the gap and say which number you would use for CAC.",
      hint1: "Think about windows, devices and other channels.",
      hint2: "Which table counts each customer exactly once?",
      solution: "Reasons: view-through conversions (saw the ad, did not click), cross-device matches the warehouse cannot see, other channels' last click (the person later clicked Google and the warehouse credits Google), time-zone or date differences, and possibly returning customers counted as new by the platform. Use the warehouse's new paid subscribers for CAC, and report Meta's 640 as platform-attributed; for budget decisions, use incrementality tests.",
      why: "Explaining a gap calmly and precisely is a core analytics skill in marketing teams." },
    { level: "Medium", task: "Purchases follow p = 520 × (budget / 2,00,000)^0.7. What are average and marginal CAC at ₹2 lakh and at ₹4 lakh? If a subscriber is worth ₹873, where should you stop scaling for LTV:CAC ≥ 2 on the marginal subscriber?",
      hint1: "Average CAC = budget ÷ p.",
      hint2: "For a power curve, marginal CAC = average CAC ÷ 0.7.",
      solution: "At ₹2 lakh: p = 520, average ₹385, marginal ≈ ₹550. At ₹4 lakh: p ≈ 845, average ≈ ₹474, marginal ≈ ₹677. Target marginal CAC ≤ 873 ÷ 2 ≈ ₹437, i.e. average CAC ≤ 0.7 × 437 ≈ ₹306, which happens at a budget of about ₹93,000 a day (solve 385 × (B/2L)^0.3 = 306). So on a strict marginal rule the budget is already too high; the team may accept it for the final as an event bet, but should know it.",
      why: "Most overspending comes from judging scale on average CAC. Marginal thinking is what separates analysts from reporters." },
    { level: "Interview", task: "Our CAC on Meta jumped 40% this week with no change in budget. Walk through your diagnosis.",
      hint1: "Decompose CAC into CPM, CTR and CVR.",
      hint2: "Then check tracking, creative fatigue, audience, competition and the landing page.",
      solution: "CAC = CPM ÷ (1,000 × CTR × CVR). First check whether it is real: compare platform conversions with warehouse conversions (tracking break?). Then decompose: if CPM rose, it is competition or seasonality (an event, festive sales) or a narrower audience; if CTR fell, creative fatigue (frequency up) or offer mismatch; if CVR fell, the landing page, price, payment success or a site release. Check learning status and recent edits. Segment by creative, placement and device. Then act on the driver: refresh creative, fix the page or tracking, or accept seasonal CPMs and adjust targets.",
      why: "Interviewers want a decomposition, a 'is it real?' check, and segmentation before solutions." },
    { level: "Debug", task: "A dashboard shows ROAS of 4.0 for brand search, the best channel. The CMO wants to triple its budget. What could be wrong, and how would you test it?",
      hint1: "Who searches for 'StreamBox'?",
      hint2: "What happens to those people if the brand ad is not shown?",
      solution: "People searching the brand name already intend to come; many would click the organic result if no ad showed, so attributed ROAS greatly overstates incremental ROAS. Tripling budget also cannot create more brand searches; brand demand is capped by awareness built elsewhere. Test with a holdout: pause brand ads in some regions or time slots (or use a platform lift study) and measure the drop in total brand-search subscriptions, including organic. Keep brand ads where competitors bid on your name.",
      why: "Spotting over-claiming channels is a favourite interview trap and a real money-saver." },
    { level: "Mini-project", task: "Mini-project 1 · For an app you use (or StreamBox), write a one-page measurement plan: the optimisation event and why, the UTM naming convention, the server-side events and their event_id rule, the source-of-truth table for CAC, and one incrementality test you would run first. Paste it in chat.",
      hint1: "Keep it to five short sections with one decision each.",
      hint2: "Pick the incrementality test for the channel you trust least.",
      solution: "A good plan names Purchase (or a validated proxy) as the event, a lowercase utm_source / utm_medium / utm_campaign / utm_content convention, browser plus server Purchase events deduped by order id, a subscriptions table with is_new for CAC, and a holdout for brand search or retargeting.",
      why: "This is the document a growth analyst writes in their first month; having one ready is strong interview material." }
  ];

  M.mistakes = [
    { m: "Adding up conversions reported by each platform.", fix: "Count customers once in your own table; label platform figures as platform-attributed." },
    { m: "Judging a subscription campaign on first-order ROAS.", fix: "Use CAC against cohort contribution LTV and payback." },
    { m: "Scaling on average CAC.", fix: "Scale until marginal CAC meets the target; it rises faster than average CAC." },
    { m: "Optimising for a cheap proxy event without checking it predicts revenue.", fix: "Optimise for the most valuable event with enough volume; validate proxies against paid conversion." },
    { m: "Treating tracking as set-and-forget.", fix: "Test after every release; alert on platform vs warehouse gaps." },
    { m: "Believing brand search and coupon sites are your best channels.", fix: "Test their incrementality; they often harvest demand others created." },
    { m: "Making many edits a day.", fix: "Change one major thing at a time and let learning settle." }
  ];

  M.daily = [
    { p: "Content team says the new show 'drove subscriptions' while marketing says the campaign did.", fix: "Both may be partly right. Look at the cohort's first watched title, organic vs paid sign-ups, and a holdout to split the effect." },
    { p: "You are asked for a 'marketing ROI' number for the quarter.", fix: "Ask: revenue or contribution, first-order or lifetime, attributed or incremental? Then give one number with its definition and range." },
    { p: "Your churn analysis shows paid-social subscribers churn faster.", fix: "Feed it back: lower their value in bidding, test retention offers, and compare LTV by channel before reallocating budget." }
  ];

  M.spoken60 = "Performance marketing is a loop. The marketer sets an objective, budget and creatives; for every impression the platform runs an auction that weighs our bid by the predicted chance this person converts and by ad quality. The viewer sees the ad, clicks through a UTM-tagged link to a fast landing page, and pays. Our server sends the purchase back through the Conversions API with a shared event id and hashed identifiers, which both credits the ad and teaches the algorithm who buys, so delivery shifts toward similar people. Then I measure independently: the subscriptions table is the source of truth, so I compute CAC from real new customers, compare it with cohort contribution LTV and payback rather than first-order ROAS, and scale only while marginal CAC stays below what a subscriber is worth. Because every platform over-claims, I run holdouts or lift tests to learn what the ads actually caused, and I monitor tracking like production, since a broken event silently blinds the algorithm.";

  M.interview = [
    { q: "How do ad auctions decide which ad to show?",
      a: "Each impression triggers an auction. Platforms do not simply pick the highest bid: Meta uses total value, roughly bid × estimated action rate + ad quality, and Google uses ad rank built from bid, expected CTR, ad relevance and landing-page experience. So an advertiser with better creative and a stronger conversion signal can win with a lower bid, and generally pays less than their maximum. That is why tracking quality and creative are cost levers, not only budget.",
      followUp: "Why would a broken pixel raise your costs even if you keep the same bid? (The platform's estimated action rate gets worse without conversion data, lowering total value, so you win fewer cheap auctions and reach worse users.)" },
    { q: "Define CAC, ROAS and LTV, and say which you would use to judge a subscription campaign.",
      a: "CAC is spend divided by new customers. ROAS is revenue divided by ad spend, usually first-order. LTV is the value a customer generates over their life; for decisions I use contribution LTV, after variable costs. For a subscription I would judge on LTV:CAC and payback from real cohort retention, because first-order ROAS ignores renewals. In this module, CAC ₹385, first-order ROAS 1.3, contribution LTV ₹873, LTV:CAC about 2.3.",
      followUp: "What would make you distrust that LTV? (It is an average from older cohorts; event-driven cohorts like cricket-final subscribers may churn faster. I would check their day-30 and first-renewal retention.)",
      trap: "Trap: quoting 'LTV:CAC should be 3' as a law. It is a rule of thumb; the right threshold depends on margin, cash and payback." },
    { q: "Why do Meta, Google and GA4 never agree, and what do you do about it?",
      a: "They use different attribution windows (click and view), different identity graphs (logged-in people versus cookies), different crediting rules (each platform credits itself; GA4 uses its own model), and different reporting dates. Summed, they always exceed real customers. I keep one source of truth for customers, use a consistent warehouse attribution for reporting, label platform numbers as platform-attributed, and use incrementality tests and MMM for budget allocation.",
      followUp: "If you had to pick one attribution model for the weekly report? (A simple, stable one such as last non-direct click in the warehouse, clearly labelled, plus a quarterly incrementality calibration.)" },
    { q: "What is incrementality and how would you measure it?",
      a: "It is the number of conversions the ads caused that would not have happened otherwise. You measure it by comparing a group exposed to ads with a comparable group that is not: a platform conversion lift study with randomised user holdouts, or a geo experiment where ads are turned off in matched regions. Incremental CAC = spend ÷ incremental conversions. For long-run, cross-channel effects, marketing mix modelling estimates contribution from spend and outcome time series.",
      followUp: "Which channels do you expect to be least incremental? (Brand search, retargeting and coupon affiliates: they appear late in journeys that were going to convert anyway.)" },
    { q: "Our CAC rose 40% week on week. How do you investigate?",
      a: "First, is it real: compare platform and warehouse conversions for a tracking break. Then decompose CAC = CPM ÷ (1,000 × CTR × CVR) to find which moved. CPM up points to competition, seasonality or audience narrowing; CTR down points to creative fatigue or offer mismatch; CVR down points to the landing page, price, checkout or payments. Segment by creative, audience, placement and device, check learning resets from recent edits, then fix the driver.",
      followUp: "CVR fell only on Android. Next step? (Check the Android landing page and payment flow: a release, a payment method failing, or page speed on low-end devices.)" }
  ];
})();
