/* ===== Performance Marketing Module 1 steps (part B) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  var MIN = 60000, H = 3600000;

  S.push({ n: 1, from: "marketer", to: "algo", type: "req", at: 0, ms: 40 * MIN,
    info: "Campaign 'Final-Live-499' · objective Purchase · ₹2,00,000/day · West Bengal, 18-44, broad · 4 creatives · UTM tagged",
    caption: "Two days before the final, the marketer sets up the campaign: what to optimise for (purchases), how much to spend (₹2 lakh a day), who might see it, four creatives, and tracking tags on every link.",
    why: "The objective you choose is what the algorithm will chase. Tell it 'purchases' and it hunts buyers; tell it 'clicks' and it finds people who click. Setup decisions are the most expensive mistakes to make.",
    deep: "A campaign has a structure: campaign (objective, budget if using campaign budget), ad sets (audience, placements, bid strategy, optimisation event) and ads (creative, copy, link). Modern practice for big platforms is broad targeting plus strong creative and a good conversion signal, letting the algorithm find buyers, rather than many narrow interest audiences. Bid strategies range from lowest cost (spend the budget, get as many conversions as possible) to cost cap or target CPA (hold cost near a target) and target ROAS. UTM parameters (utm_source, utm_medium, utm_campaign, utm_content) are added to every URL so your own analytics can identify the traffic regardless of what the platform reports.",
    say: "I set the optimisation event to the most valuable event that has enough volume, use broad targeting with strong creative, and enforce a UTM naming convention for independent measurement.",
    tip: "Objective = what the algorithm chases.",
    decode: { parts: [
      { name: "Campaign", share: 55, fields: [
        f("Objective", "Sales · optimise for Purchase", "The event the algorithm will try to get."),
        f("Budget", "₹2,00,000 per day", "E.G. Spend is paced through the day.", true),
        f("Bid strategy", "Highest volume (lowest cost)", "Spend the budget for the most purchases; a cost cap is the alternative.", true) ] },
      { name: "Tracking", share: 45, fields: [
        f("utm_source / medium", "meta / paid_social", "Who and what kind of traffic. Fixed naming convention.", true),
        f("utm_campaign", "final_live_499_wb", "Lets the warehouse group sessions by campaign.", true),
        f("utm_content", "creative_c2_scorecard", "Which creative. Needed for creative analysis.", true) ] } ],
      raw: "campaign: Final-Live-499   objective: OUTCOME_SALES   budget_daily: 200000.00 INR\n adset: WB_18-44_broad   optimization_goal: OFFSITE_CONVERSIONS (Purchase)   placements: advantage+\n ad: C2_scorecard   link: https://streambox.example/final?utm_source=meta&utm_medium=paid_social&utm_campaign=final_live_499_wb&utm_content=creative_c2_scorecard" } });

  S.push({ n: 2, from: "algo", to: "auction", type: "req", at: 26 * H, ms: 100,
    info: "Friday 20:14 · viewer opens Instagram · ad slot available · auction among ~hundreds of eligible ads in ≈ 0.1 s",
    caption: "The next evening our viewer opens Instagram. A space for an ad appears in their feed, and in a fraction of a second the platform holds an auction between every advertiser who could show an ad to this person.",
    why: "You never buy a slot directly. You compete for each impression, and the platform picks the ad it expects to create the most value for the advertiser and the user. That is why relevance, not only money, decides who wins.",
    deep: "Meta describes the winner as the ad with the highest total value: bid × estimated action rate (the predicted probability this person will do the optimisation event, purchase) + ad quality (feedback signals, low-quality attributes). Google Ads uses ad rank built from bid, expected CTR, ad relevance, landing-page experience and context. An ad with a lower bid can win if the platform predicts a higher conversion rate, which is why good conversion data and good creative lower costs. Platforms describe pricing as charging around what is needed to win rather than your full bid (exact mechanics are not published).",
    say: "Auctions rank by bid times predicted action rate plus quality, so better signals and creative lower cost, not only higher bids.",
    tip: "Win = bid × predicted conversion + quality.",
    decode: { parts: [
      { name: "Our entry", share: 60, fields: [
        f("Bid (implicit)", "≈ ₹420 per purchase", "With lowest-cost bidding the platform sets it. E.G.", true),
        f("Est. purchase rate", "0.07% for this viewer", "The platform's prediction. Cricket fan, past purchases online.", true),
        f("Ad quality", "above average", "Based on feedback and engagement signals.", true) ] },
      { name: "Result", share: 40, fields: [
        f("Total value", "≈ ₹0.29 + quality", "420 × 0.0007 ≈ 0.29 per impression (E.G.).", true),
        f("Outcome", "WIN", "Our ad is shown.") ] } ],
      raw: "auction (illustrative, E.G.)\nadvertiser        bid/purchase  est_action_rate  value/impr  quality  rank\nStreamBox         420           0.070%           0.294       +        1\nShoe brand        900           0.020%           0.180       0        2\nFood delivery     150           0.110%           0.165       +        3" } });

  S.push({ n: 3, from: "auction", to: "feed", type: "resp", ms: 300,
    info: "Ad C2 shown: 'India vs Australia, Final live · ₹499 for 3 months' · cost ₹0.18 for this impression (CPM ₹180)",
    caption: "The StreamBox ad appears in the viewer's feed: the live scorecard creative and 'Watch the final live, ₹499 for 3 months'. StreamBox pays about 18 paise for this one view.",
    why: "Impressions are bought in thousands (CPM). On their own they prove nothing; they are the top of the funnel that every later metric divides.",
    deep: "Delivery for the day: ₹2,00,000 at a CPM of ₹180 buys about 11.1 lakh impressions (E.G.). Reach (unique people) is lower than impressions because of frequency: the average person may see the ad 1.5 to 3 times. Rising frequency with flat results is a sign of creative fatigue or a saturated audience. The first second of a video or the first line of a static creative decides whether anyone stops: this 'thumb-stop' rate is what creative testing (Module 4) improves.",
    say: "CPM buys attention, not results; I watch reach, frequency and thumb-stop to know when creative is tiring.",
    tip: "CPM = cost per thousand impressions.",
    decode: { parts: [
      { name: "Delivery", share: 55, fields: [
        f("CPM", "₹180", "Cost per 1,000 impressions. E.G. Varies by audience, season and competition.", true),
        f("Impressions today", "≈ 11.1 lakh", "2,00,000 ÷ 180 × 1,000.", true),
        f("Frequency", "1.8", "Average times each reached person saw it.", true) ] },
      { name: "Creative", share: 45, fields: [
        f("Hook", "Live scorecard, 0-1 s", "What makes a thumb stop.", true),
        f("Offer", "₹499 for 3 months", "Price shown up front filters out people who will not pay.") ] } ],
      raw: "impression  ad=C2_scorecard  adset=WB_18-44_broad  user=<hashed>  placement=feed  cost=0.18 INR  ts=2026-11-20T20:14:07+05:30" } });

  S.push({ n: 4, from: "feed", to: "viewer", type: "resp", ms: 4000,
    info: "Viewer stops, reads, taps 'Subscribe' · click recorded · CTR for the day 0.88% (9,800 clicks)",
    caption: "The viewer stops scrolling, reads the offer and taps 'Subscribe'. Of every thousand people shown this ad today, about nine tap it.",
    why: "Click-through rate tells you whether the ad and the offer speak to the people seeing it. It also feeds the auction: ads people engage with win more cheaply.",
    deep: "CTR = clicks ÷ impressions: 9,800 ÷ 11.1 lakh ≈ 0.88% (E.G.). Link CTR (clicks to your site) matters more than all clicks (which include likes and profile taps). High CTR with low conversion usually means the ad promised something the page does not deliver, or attracted curious non-buyers. CPC = spend ÷ clicks ≈ ₹20.4.",
    say: "I track link CTR and CPC, and read them together with CVR: high CTR with low CVR means a mismatch between ad and page.",
    tip: "CTR = clicks ÷ impressions.",
    decode: { parts: [
      { name: "Click", share: 50, fields: [
        f("Clicks today", "9,800", "Link clicks to the landing page.", true),
        f("CTR", "0.88%", "9,800 ÷ 11.1 lakh.", true),
        f("CPC", "≈ ₹20.4", "2,00,000 ÷ 9,800.", true) ] },
      { name: "Signal", share: 50, fields: [
        f("Read with", "CVR on the page", "CTR alone can mislead: clickbait gets clicks, not subscribers."),
        f("Click id", "fbclid=IwAR3x…", "Added to the URL by the platform; used to match conversions later.", true) ] } ],
      raw: "GET https://streambox.example/final?utm_source=meta&utm_medium=paid_social&utm_campaign=final_live_499_wb&utm_content=creative_c2_scorecard&fbclid=IwAR3x…" } });

  S.push({ n: 5, from: "viewer", to: "lp", type: "req", ms: 2100,
    info: "Landing page loads in 2.1 s on 4G · pixel fires PageView · UTM and click id stored in a first-party cookie",
    caption: "The landing page loads in about two seconds: the match, the price, one button. In the background the page records where the visitor came from, so the purchase can be credited to this campaign later.",
    why: "Every second of loading loses visitors who already paid you a click. And if the page does not capture the UTM and click id now, the purchase cannot be connected to the ad later.",
    deep: "Speed and message match are the landing page's two jobs. Studies by Google and others have long shown conversion falling as mobile load time rises; treat exact percentages with caution, but the direction is reliable. The page stores UTM parameters and the click id (fbclid, gclid) in first-party storage and on the user's session so they survive sign-up and payment, and the Meta pixel fires PageView with an event id. Consent management decides which tags may fire; in India the DPDP Act 2023 makes consent and purpose limitation central for personal data.",
    say: "The landing page must load fast, match the ad's promise and persist UTMs and click ids through checkout, under consent.",
    tip: "Fast page, same promise, keep the ids.",
    predict: { question: "The page loads and our viewer is interested. Of all 9,800 visitors today, roughly what share do you expect to end up paying ₹499?",
      options: ["About 50%: they already clicked", "About 5%: most visitors leave before or during sign-up and payment", "About 0.01%"], answer: 1,
      explain: "Landing-to-purchase conversion for a paid offer is typically a few percent. Here it is 520 of 9,800, about 5.3%. Every step (sign up, choose plan, pay) loses people, which is why page speed and checkout friction matter so much." },
    decode: { parts: [
      { name: "Page", share: 45, fields: [
        f("Load time", "2.1 s on 4G", "E.G. Faster pages convert better.", true),
        f("Above the fold", "Match · price · one button", "Same promise as the ad: message match.") ] },
      { name: "Tracking", share: 55, fields: [
        f("UTM stored", "final_live_499_wb / c2", "First-party, survives the checkout.", true),
        f("Click id", "fbclid stored as _fbc", "Lets the server event match back to this click.", true),
        f("Consent", "analytics + marketing: yes", "Tags fire only with consent.") ] } ],
      raw: "fbq('track', 'PageView', {}, {eventID: 'pv-7f2c'});\nsession = {utm_source:'meta', utm_campaign:'final_live_499_wb', utm_content:'creative_c2_scorecard', fbc:'fb.1.1763649247.IwAR3x…'}" } });

  S.push({ n: 6, from: "lp", to: "subs", type: "write", ms: 90000,
    info: "Sign-up with phone OTP · plan ₹499 · UPI payment succeeds · subscription SUB-55120 created with utm and click id",
    caption: "The viewer signs up with their phone number, picks the ₹499 plan and pays by UPI. A new subscription is created, and the campaign tags from the landing page are saved on it.",
    why: "This row is the truth: a real customer who paid real money. Everything the ad platforms say later is an estimate; this record is what the business banks.",
    deep: "The subscription row should carry acquisition fields: first-touch and last-touch UTM, click ids, landing page, device, timestamp, and whether the customer is new or returning (a returning lapsed subscriber is not a new customer for CAC). Payment success matters here too: a payment failure at checkout looks like a marketing problem in the funnel (see the Fintech Explorer). Day's figures: 520 new paid subscribers from 9,800 clicks, CVR 5.3%.",
    say: "I store acquisition attributes on the subscription itself, flag new versus returning, and treat this table as the source of truth for CAC.",
    tip: "The subscription row is the truth.",
    decode: { parts: [
      { name: "Subscription", share: 55, fields: [
        f("sub_id", "SUB-55120", "New paid subscriber.", true),
        f("Plan", "quarterly ₹499", "Revenue per order.", true),
        f("New customer?", "yes (no prior account)", "Only new customers count in CAC.") ] },
      { name: "Acquisition", share: 45, fields: [
        f("Last-touch UTM", "meta / final_live_499_wb / c2", "From the session.", true),
        f("CVR today", "520 ÷ 9,800 = 5.3%", "Landing visit to paid.", true) ] } ],
      raw: "INSERT INTO subscriptions (sub_id, customer_id, plan, amount_paise, is_new, utm_source, utm_campaign, utm_content, fbc, created_at)\nVALUES ('SUB-55120','CUS-88213','quarterly_499',49900,true,'meta','final_live_499_wb','creative_c2_scorecard','fb.1.1763649247.IwAR3x…','2026-11-20T20:16:02+05:30');" } });

  S.push({ n: 7, from: "subs", to: "capi", type: "write", ms: 1200,
    info: "Server sends Purchase via Conversions API · value 499 INR · event_id ord-55120 (same as browser pixel) · hashed phone",
    caption: "StreamBox's server reports the purchase to Meta directly: value ₹499, a shared event id, and the customer's phone number in hashed form so Meta can match it to the person who saw the ad.",
    why: "Browser pixels miss conversions (ad blockers, app browsers, privacy limits). Sending the event from the server as well recovers most of them, and the shared event id stops Meta counting it twice.",
    deep: "The Conversions API (CAPI) is a server-to-server endpoint. Best practice is redundant setup: browser pixel and server event both send Purchase with the same event_id; the platform deduplicates. Customer information (email, phone) is normalised and hashed with SHA-256 before sending; the click id (fbc) and browser id (fbp) improve matching. Event match quality is a score Meta shows for how well events can be matched. Google's equivalent is enhanced conversions; for apps, MMPs and Apple's SKAdNetwork play this role. Always respect consent for sending personal data.",
    say: "I send conversions both from the browser and server with a shared event_id for dedup and hashed identifiers for matching, within consent.",
    tip: "Server event: reliable signal, deduped.",
    decode: { parts: [
      { name: "Event", share: 55, fields: [
        f("event_name", "Purchase", "The optimisation event chosen in step 1."),
        f("value / currency", "499 / INR", "Lets the platform optimise for value, not just count.", true),
        f("event_id", "ord-55120", "Same id as the browser pixel's event: counted once.", true) ] },
      { name: "Matching", share: 45, fields: [
        f("ph (hashed)", "sha256(+919830…)", "Phone normalised to E.164, then hashed.", true),
        f("fbc", "fb.1.1763649247.IwAR3x…", "The click id from step 4.", true) ] } ],
      raw: "POST /v19.0/<pixel_id>/events\n{\"data\":[{\"event_name\":\"Purchase\",\"event_time\":1763649962,\"event_id\":\"ord-55120\",\"action_source\":\"website\",\n  \"user_data\":{\"ph\":[\"3b5a…e91\"],\"fbc\":\"fb.1.1763649247.IwAR3x…\"},\n  \"custom_data\":{\"value\":499,\"currency\":\"INR\"}}]}" } });

  S.push({ n: 8, from: "capi", to: "algo", type: "hit", ms: 20 * MIN,
    info: "Meta attributes the purchase to ad C2 (7-day click) · ad set has 2,950 purchases this week · well out of learning",
    caption: "Meta matches the purchase to the click on ad C2 and counts it for the campaign. More importantly, the algorithm learns: people like this viewer, at this time, with this creative, buy.",
    why: "Each conversion is a training example. The more accurate and plentiful the signal, the better the algorithm becomes at finding the next buyer, and the lower your cost.",
    deep: "Attribution settings define the window (e.g. 7-day click, 1-day view): a purchase within 7 days of a click or 1 day of a view is credited. This is the platform's view, and it will include some people who would have bought anyway. Delivery systems need volume to learn: Meta suggests around 50 optimisation events per ad set per week to exit the learning phase, during which performance is less stable. Big edits (budget jumps, new creative, new targeting) can send an ad set back into learning.",
    say: "Attribution windows decide what the platform counts; conversion volume decides how well it learns, so I avoid splitting budget into many small ad sets.",
    tip: "Conversions train the algorithm.",
    decode: { parts: [
      { name: "Attribution", share: 50, fields: [
        f("Window", "7-day click, 1-day view", "Platform's rule for credit.", true),
        f("Matched by", "fbc + hashed phone", "How the event found the ad.") ] },
      { name: "Learning", share: 50, fields: [
        f("Purchases this week", "2,950 in the ad set", "Far above the ~50 needed to exit learning.", true),
        f("Status", "Active (not learning)", "Stable delivery.") ] } ],
      raw: "attribution: ad=C2_scorecard  conversion=Purchase  value=499  window=7d_click  matched_on=[fbc, ph]\nadset WB_18-44_broad  learning_status=SUCCESS  events_7d=2950" } });

  S.push({ n: 9, from: "algo", to: "auction", type: "req", at: 27 * H, ms: 5 * H,
    info: "Rest of Friday: delivery shifts toward look-alike buyers and creative C2 · C2 gets 58% of spend · CPM rises to ₹205 in the evening",
    caption: "Through the evening the algorithm moves spend toward people who look like recent buyers and toward the scorecard creative that converts best. Cost per impression rises as match time approaches and competition grows.",
    why: "This is the loop closing: purchases change who sees the next ad. It is powerful when the signal is right, and dangerous when it is wrong, because the algorithm will optimise just as hard for the wrong thing.",
    deep: "Delivery systems shift spend between ads and audiences continuously. Within an ad set, the best creative takes most of the budget, so creative testing needs care (separate tests or enough spend on each variant). CPMs rise near big events as many advertisers compete for the same audience; budget pacing spreads spend through the day unless set otherwise. The marketer's job here is mostly not to interfere: watch frequency, CPA trend and creative fatigue, and change things deliberately.",
    say: "Once signals are right, I let delivery optimise and intervene deliberately, watching CPA trend, frequency and creative fatigue.",
    tip: "The loop: conversions steer delivery.",
    decode: { parts: [
      { name: "Shifts", share: 60, fields: [
        f("C2 share of spend", "58%", "The best converting creative takes most of the budget.", true),
        f("Evening CPM", "₹205", "Competition near the event raises prices.", true),
        f("Frequency", "1.8 → 2.3", "Watch for fatigue above ~3 on a short campaign (rule of thumb).", true) ] },
      { name: "Marketer", share: 40, fields: [
        f("Action", "none today", "Big edits now would reset learning before the match.") ] } ],
      raw: "hour  spend   CPM  CTR    CPA\n18:00 14,200  188  0.91%  362\n20:00 21,900  205  0.87%  392\n22:00 16,400  198  0.84%  401" } });

  S.push({ n: 10, from: "subs", to: "wh", type: "write", at: 32 * H, ms: 2 * H,
    info: "Nightly load · sessions (UTM, click ids) joined to subscriptions · 520 new paid from Meta by last-click · Meta's dashboard says 640",
    caption: "Overnight the warehouse joins landing-page sessions to subscriptions. By its own last-click rule it finds 520 new paid subscribers from the Meta campaign. Meta's dashboard says 640.",
    why: "Two honest numbers that disagree: Meta counts view-through and multi-device conversions and anyone who clicked within 7 days; the warehouse counts only last-click sessions it can see. Neither is 'the' answer to what the ad caused.",
    deep: "Differences come from attribution windows (Meta includes 1-day view), cross-device matching (Meta knows the person; your cookies do not), time-zone and reporting-date differences (Meta reports by impression or conversion time depending on settings), and overlap with other channels (the same subscriber also clicked a Google ad and Google claims them too). The analyst's job is to keep one source of truth for counting customers (the subscriptions table), report platform numbers as platform-attributed, and reconcile the gap with known causes.",
    say: "I keep the subscriptions table as the source of truth, label platform numbers as platform-attributed, and explain the gap: view-through, cross-device, windows and overlap.",
    tip: "Warehouse 520 vs platform 640.",
    decode: { parts: [
      { name: "Counts", share: 55, fields: [
        f("Warehouse (last click)", "520", "Sessions with utm_source=meta that ended in a new paid subscription.", true),
        f("Meta (7d click, 1d view)", "640", "Includes people who only saw the ad, other devices, overlaps.", true),
        f("Also claimed by Google", "≈ 70 of them", "Same people, credited twice across platforms.", true) ] },
      { name: "Rule", share: 45, fields: [
        f("Source of truth", "subscriptions table", "Counts each customer once."),
        f("Platform numbers", "used for in-platform optimisation", "Useful, but self-graded.") ] } ],
      raw: "SELECT utm_source, utm_campaign, count(*) AS new_paid\nFROM subscriptions WHERE is_new AND created_at::date = '2026-11-20'\nGROUP BY 1, 2;\n-- meta  final_live_499_wb  520" } });

  S.push({ n: 11, from: "wh", to: "dash", type: "hit", ms: 30 * MIN,
    info: "Saturday 08:00 dashboard · spend ₹2,00,000 · CAC ₹385 · first-order ROAS 1.30 · contribution LTV ₹873 · LTV:CAC 2.3 · payback ≈ 2 quarters",
    caption: "Saturday morning the dashboard shows the day: ₹2 lakh spent, 520 new subscribers, ₹385 each. Each one pays ₹499 now, so first-order ROAS is 1.3. But a subscriber is worth about ₹873 in contribution over their life, so LTV:CAC is about 2.3.",
    why: "For a subscription, the first payment is a small part of the value. Judging the campaign on first-order ROAS would kill good campaigns; judging it on inflated platform numbers would keep bad ones.",
    deep: "First-order ROAS = 520 × 499 ÷ 2,00,000 ≈ 1.30. Contribution LTV (E.G.): ₹499 per quarter × 70% contribution margin (after payment fees, CDN and support; content is treated as a fixed cost) × 2.5 expected paid quarters ≈ ₹873. LTV:CAC = 873 ÷ 385 ≈ 2.3, below the common rule-of-thumb target of 3. Payback: the first payment contributes about ₹349, 91% of CAC, so each subscriber pays back only if they renew once; across the cohort, with some churn at the first renewal, cumulative contribution passes CAC during the second quarter. LTV should come from real cohort retention curves, and new cricket-final subscribers often churn faster than average after the event, so check their cohort before trusting the average.",
    say: "I judge subscription campaigns on CAC against cohort contribution LTV and payback, not first-order ROAS, and I check whether event-driven cohorts churn faster.",
    tip: "CAC vs LTV, not just ROAS.",
    decode: { parts: [
      { name: "Money", share: 60, fields: [
        f("CAC", "2,00,000 ÷ 520 = ₹385", "Cost per new paid subscriber.", true),
        f("First-order ROAS", "2,59,480 ÷ 2,00,000 = 1.30", "Revenue from first payments ÷ spend.", true),
        f("Contribution LTV", "499 × 0.70 × 2.5 ≈ ₹873", "E.G. assumptions; use real cohort data.", true) ] },
      { name: "Verdict", share: 40, fields: [
        f("LTV:CAC", "≈ 2.3", "Positive, but below a 3× target.", true),
        f("Risk", "event-driven churn", "Final-week subscribers may cancel after the match.") ] } ],
      raw: "metric                value\nspend                 200,000\nnew_paid (warehouse)  520\nCAC                   385\nfirst_order_ROAS      1.30\ncontribution_LTV      873   (E.G. 2.5 paid quarters x 70% margin)\nLTV_to_CAC            2.27" } });

  S.push({ n: 12, from: "dash", to: "marketer", type: "req", ms: 45 * MIN,
    info: "Review: 'How many of the 520 would have subscribed anyway for the final?' · proposal: geo holdout in 4 matched districts next weekend",
    caption: "In the review, someone asks the question that matters: how many of these 520 would have subscribed anyway, because everyone wants to watch the final? Attribution cannot answer it. You propose a holdout test.",
    why: "Attribution tells you who saw or clicked an ad before buying. Incrementality tells you how many purchases the ads caused. Only a controlled comparison, with some people or places deliberately not shown ads, separates the two.",
    deep: "Incrementality methods: platform conversion lift studies (randomised holdout of users), geo experiments (turn ads off in matched regions and compare subscriptions), and marketing mix modelling for long-run, cross-channel effects. For a big event, organic demand is high, so incrementality of paid social may be much lower than attributed numbers suggest. Incremental CAC = spend ÷ incremental subscribers; if only half the 520 were incremental, true CAC is ₹770, above LTV. This is Module 6.",
    say: "I would run a geo holdout or a conversion lift test to estimate incremental subscribers, and decide budgets on incremental CAC.",
    tip: "Attributed ≠ caused.",
    decode: { parts: [
      { name: "Question", share: 50, fields: [
        f("Attributed", "520 subscribers", "Clicked an ad, then bought."),
        f("Incremental", "unknown", "Would not have bought without the ad.") ] },
      { name: "Test design", share: 50, fields: [
        f("Method", "geo holdout", "Ads off in 4 matched districts, on in 4 similar ones.", true),
        f("Read", "difference in new subs per 1,000 households", "Compare with pre-period to control for differences.", true),
        f("If 50% incremental", "true CAC ≈ ₹770", "Above LTV: the campaign loses money.", true) ] } ],
      raw: "Holdout plan (E.G.)\n test:    Howrah, Hooghly, Nadia, Bardhaman  (ads ON)\n control: N 24 Parganas, S 24 Parganas, Purba Medinipur, Murshidabad (ads OFF)\n metric:  new paid subs per 1,000 broadband households, 7 days, vs 4-week baseline" } });

  S.push({ n: 13, from: "marketer", to: "algo", type: "req", ms: 30 * MIN,
    info: "Decisions: keep budget flat (marginal CAC ≈ ₹550 above it), retire tired creative C4, launch holdout, add a 'retained 30 days' value signal later",
    caption: "The marketer decides: do not raise the budget, because extra spend would buy subscribers at about ₹550 each; replace the weakest creative; run the holdout next weekend; and plan to send the platform a signal about which subscribers stay, not just who pays once.",
    why: "Good performance marketing is a loop of measured decisions: scale until marginal cost meets value, refresh creative, test what ads cause, and teach the algorithm the value you actually care about.",
    deep: "Marginal CAC with a response curve like purchases ∝ budget^0.7 is about average CAC ÷ 0.7 (Lab 1 shows the curve). Value-based optimisation sends predicted or actual customer value (e.g. a higher value for annual plans or for subscribers predicted to retain) so the algorithm favours better customers. Changes are made in a controlled way, one major change at a time, to avoid resetting learning and to keep results readable.",
    say: "I scale on marginal CAC, refresh creative on fatigue signals, validate with holdouts, and move optimisation toward retained value.",
    tip: "Decide on marginal CAC and incrementality.",
    decode: { parts: [
      { name: "Decisions", share: 70, fields: [
        f("Budget", "hold at ₹2 lakh/day", "Marginal CAC ≈ 385 ÷ 0.7 ≈ ₹550 above this.", true),
        f("Creative", "retire C4 (CTR 0.41%)", "Tired or weak creatives drag the average.", true),
        f("Measurement", "geo holdout next weekend", "Answers the incrementality question."),
        f("Signal", "value for retained subs (later)", "Teach the algorithm what you really want.") ] },
      { name: "Next check", share: 30, fields: [
        f("Monday", "holdout read-out + cohort day-7 churn", "Two numbers that could change everything.", true) ] } ],
      raw: "CHANGE LOG 2026-11-21\n- adset WB_18-44_broad: budget unchanged (200,000)\n- ad C4_trailer: paused (CTR 0.41%, CPA 610)\n- experiment: geo_holdout_final_wk2 created\n- backlog: send predicted_value with Purchase events" } });
})();
