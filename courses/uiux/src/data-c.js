/* ===== Module 1 steps 1-7 (part C) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 1, from: "user", to: "screen", type: "req", at: 0, ms: 2500, info: "Stage 1 · Goal: 'Why is North revenue down this week?' · opens Revenue Pulse from a bookmark",
    caption: "The manager has a question before they have a screen. They open the sales dashboard from a browser bookmark, between two meetings, with about five minutes to spare.",
    why: "Every interaction starts with a goal in the user's head, not with your interface. If you do not know the goal, you cannot judge whether the design helps. This is why UX work starts with 'who is this for and what are they trying to do?'",
    deep: "Norman's first stage is forming the goal. It is fuzzy and in the user's words: 'why is North down', not 'apply region filter'. Context matters as much as the goal: a laptop between meetings, interrupted attention, a real deadline (the 10:00 sales call). The user also arrives with a mental model, their own picture of how the product works, built from this dashboard last week, from Excel and from every other dashboard they have used. Designs that match that model feel intuitive; designs that fight it feel broken, even if they are logical.",
    say: "I start from the user's goal in their words and their context: a manager with five minutes who needs one explanation, not a full analysis.",
    tip: "Stage 1: the goal comes first.",
    decode: {
      parts: [{ name: "Goal", share: 40, fields: [
        f("In their words", "Why is North revenue down this week?", "A question, not a feature request. Good research captures goals in the user's own words."),
        f("Real need", "An explanation to give on the 10:00 sales call", "The goal behind the goal. It sets the bar: a plausible reason in 5 minutes, not a perfect analysis.", true)
      ] }, { name: "Context", share: 35, fields: [
        f("Device", "Laptop, 1440×900, trackpad", "Screen size and pointer type change which designs work (Fitts's law depends on the pointer).", true),
        f("Attention", "Between meetings, Slack open", "Real users are interrupted. Designs that need deep focus fail in the field even if they pass in the lab.", true)
      ] }, { name: "Mental model", share: 25, fields: [
        f("Expects", "Filters at the top, like Excel and last week's version", "The picture in the user's head of how this works. Your design is judged against it."),
        f("Vocabulary", "Region, North, this week, retail, online", "The words the user will look for. The UI should use these, not database codes.")
      ] }],
      raw: "Usability session notes · Task 1 (E.G.)\nParticipant: P3, regional sales manager, uses the dashboard weekly\nScenario read aloud: \"It's Monday morning. Your director has asked\n  why North revenue is down this week. Use Revenue Pulse to find out.\"\nContext: own laptop, trackpad, think-aloud, researcher silent"
    }
  });

  S.push({
    n: 2, from: "screen", to: "eye", type: "resp", ms: 1200, info: "Page renders in 1.2 s · 12 tiles · first impression forms in about 50 ms",
    caption: "The dashboard loads. Within a fraction of a second, before reading anything, the manager has a gut feeling: calm and organised, or cluttered and hard.",
    why: "People judge an interface almost instantly, and that first impression colours everything after it, including how forgiving they are of problems. Visual order is not decoration: it is the first thing the design communicates.",
    deep: "Lindgaard and colleagues (2006) found visual-appeal judgements of web pages form in about 50 ms and largely agree with judgements made after longer viewing. The aesthetic-usability effect (Kurosu and Kashimura, 1995) is related: attractive interfaces are perceived as easier to use. Visual hierarchy drives this first read: size, contrast, colour, position and white space tell the eye what matters. A page where every tile is the same size and weight has no hierarchy, so the eye has nowhere to start. The 1.2 s load is near the 1-second limit for keeping the flow of thought, so tiles should appear progressively rather than all at once at the end.",
    say: "The first impression forms in well under a second, so the layout has to communicate priority before anyone reads a word.",
    tip: "First impression: about 50 ms.",
    decode: {
      parts: [{ name: "Layout", share: 50, fields: [
        f("Grid", "12-column, 24 px gutters", "A consistent grid makes the page feel ordered and lets the eye compare tiles that line up.", true),
        f("Hierarchy", "1 large KPI · 3 medium charts · 8 small tiles", "Unequal sizes on purpose: the biggest element is the one most people need first.", true),
        f("Filter bar", "Top-left, under the title, labelled", "Where users of most dashboards look for filters (Jakob's law: they learned it elsewhere).")
      ] }, { name: "Timing", share: 30, fields: [
        f("Page load", "1.2 s", "Near the 1 s limit. Show the frame and headings first, then fill tiles as their data arrives.", true),
        f("Gut feeling", "about 50 ms", "Research figure for visual-appeal judgements. Not about reading, about overall order and clutter.")
      ] }, { name: "Look", share: 20, fields: [
        f("Colour", "Neutral greys, one accent for alerts", "When almost nothing is coloured, the one red number gets noticed. Colour used everywhere means nothing.")
      ] }],
      raw: "<header>  Revenue Pulse · Week 47 (17–23 Nov 2026)\n<nav class=\"filters\">  Region: All ▾   Channel: All ▾   Week: 47 ▾\n<main class=\"grid-12\">\n  [ KPI · Revenue £1.42M  ▼ 8% vs wk 46 ]   (span 6, 48 px number)\n  [ Trend by channel ] [ Top products ] [ Margin ]   (span 4 each)\n  [ 8 small tiles: orders, AOV, returns, … ]   (span 3 each)"
    }
  });

  S.push({
    n: 3, from: "eye", to: "user", type: "resp", ms: 3000, info: "Stage 5 · Perceive: eyes land on the big KPI 'Revenue £1.42M ▼ 8%' · then scan left to right along the top",
    caption: "The manager's eyes go straight to the biggest, highest-contrast thing on the page: total revenue, down 8%, with a red arrow. Then they scan along the top for a way to narrow it to North.",
    why: "People do not read screens, they scan them. They look where size, contrast and position pull them. If the thing they need is not where their eyes go, it might as well not be there.",
    deep: "Eye-tracking studies (Nielsen Norman Group) show scanning patterns such as the F-pattern on text-heavy pages and a 'layer-cake' or spotted pattern on well-structured ones; on dashboards the eye goes to the largest, highest-contrast element first, then to the top-left and along headings. Pre-attentive attributes (size, colour, contrast, position) are noticed in under about 250 ms, before conscious attention, which is why one red arrow among grey works and twelve red arrows do not. Each fixation is a fraction of a second, and people only see detail in a small central area, so the design has to place what matters where the scan already goes.",
    say: "The eye goes where size, contrast and position send it, so I put the one number people need first in the biggest, highest-contrast spot.",
    tip: "People scan, they do not read.",
    predict: { question: "The page has just loaded. Where do the manager's eyes most likely land first?",
      options: ["The company logo in the top-left corner", "The largest, highest-contrast element: the big revenue number with the red arrow", "The filter bar, because that is what they need"], answer: 1,
      explain: "Visual weight wins the first glance: size, contrast and colour pull attention before any conscious search starts. The filter only gets found next because it sits on the natural scan path along the top. That is the design's job: put the first answer where the eye lands, and the next tool where the eye goes next." },
    decode: {
      parts: [{ name: "What pulls the eye", share: 60, fields: [
        f("Size", "48 px number vs 14 px tile text", "The single biggest cue. Bigger means more important to the eye."),
        f("Colour", "One red ▼ on a grey page", "Pre-attentive: noticed without searching, because nothing else is red."),
        f("Position", "Top half, left of centre", "Where scanning starts on most layouts for left-to-right readers.")
      ] }, { name: "What they take in", share: 40, fields: [
        f("Headline", "Revenue down 8% overall", "Confirms the problem, but for All regions. Not yet their answer."),
        f("Next need", "A way to see North only", "The goal becomes a plan: narrow the data. Now they look for a filter.")
      ] }],
      raw: "Eye-tracking style log (E.G., fixation order)\n 1  KPI number    £1.42M      380 ms\n 2  red arrow     ▼ 8%        210 ms\n 3  title         Week 47     190 ms\n 4  filter bar    Region: All 260 ms   <- found on the scan path\nThink-aloud: \"OK, down 8%... but is that North? Where's the region…\""
    }
  });

  S.push({
    n: 4, from: "user", to: "control", type: "req", ms: 4000, info: "Stages 2 and 3 · Plan + specify: 'I need North only' → finds the labelled control 'Region: All ▾' in the filter bar",
    caption: "The manager decides to narrow the dashboard to North, then looks for how. They spot a control that says 'Region: All' with a small down-arrow, right where they expected filters to be.",
    why: "This is the gulf of execution: the gap between 'I want to see North' and 'I know which control does that'. A visible label in the user's own word, plus a familiar shape, closes it in seconds.",
    deep: "Planning picks an approach (filter the dashboard), specifying picks the exact action (use the Region dropdown). Two things make it quick. Signifiers: the word 'Region', the current value 'All' and the ▾ chevron say 'this is a menu that changes which region you see'. In Norman's revised terms, the affordance is that the control can be clicked and changed; the signifier is what tells you so. Convention: Jakob's law says users spend most of their time on other products, so they expect yours to work like those; filter bars at the top with dropdowns are a widespread dashboard pattern. Showing the current value ('All') also matters: it tells users what they are looking at now, which is half of evaluation.",
    say: "The gulf of execution closes when the control is visible, labelled in the user's word and shaped like controls they already know.",
    tip: "Gulf of execution: how do I do it?",
    decode: {
      parts: [{ name: "Signifiers", share: 55, fields: [
        f("Label", "Region", "The user's own word. They were scanning for exactly this."),
        f("Current value", "All", "Tells the user the current state, so they know the big number is for every region."),
        f("Chevron", "▾", "A learned signifier for 'this opens a list'.")
      ] }, { name: "Placement", share: 45, fields: [
        f("Where", "Filter bar, top-left, under the title", "On the scan path from step 3, and where dashboards usually put filters."),
        f("Grouping", "Region · Channel · Week side by side", "Gestalt proximity: controls placed together are read as one group of filters.")
      ] }],
      raw: "<label for=\"region\">Region</label>\n<button id=\"region\" aria-haspopup=\"listbox\" aria-expanded=\"false\">\n  All <span aria-hidden=\"true\">▾</span>\n</button>\n\nThink-aloud: \"There, Region. Let's do North.\"  (4 s from KPI to control)"
    }
  });

  S.push({
    n: 5, from: "user", to: "control", type: "req", ms: 700, info: "Stage 4 · Perform: pointer travels 620 px to a 160×36 px target · Fitts index ≈ 2.3 bits · ≈ 0.45 s",
    caption: "The manager moves the pointer from the KPI to the Region control and clicks. It is wide and close to where they were looking, so the click is quick and they do not miss.",
    why: "Every action has a physical cost. Big, near targets are fast and forgiving; small, far ones are slow and cause misclicks. That is why primary actions are large and placed where the user already is.",
    deep: "Fitts's law predicts movement time MT = a + b·log2(D/W + 1), where D is the distance to the target and W its width along the direction of movement. Here D = 620 px and W = 160 px, so the index of difficulty is log2(620/160 + 1) = log2(4.9) ≈ 2.3 bits. With illustrative constants a = 0.1 s and b = 0.15 s per bit, MT ≈ 0.1 + 0.15 × 2.3 ≈ 0.45 s. The constants differ by person and device (mouse, trackpad, touch), so use the law for comparisons: a 24 px icon in the far corner (D ≈ 1100 px) has an index of about 5.6 bits, so it takes noticeably longer and is easier to miss. Screen edges and corners are special for mouse users because the pointer stops there, which is why some systems put menus at the edge; on touch screens, minimum target sizes (WCAG 2.2 asks for at least 24×24 CSS px, many guidelines say 44 or 48) matter more.",
    say: "Fitts's law says big, close targets are faster, so frequent controls go near the user's focus and are wide enough to hit without aiming.",
    tip: "Fitts: bigger and closer is faster.",
    decode: {
      parts: [{ name: "Movement", share: 60, fields: [
        f("Distance D", "620 px", "From the KPI the user was looking at to the centre of the control.", true),
        f("Width W", "160 px", "The size of the target along the direction of movement.", true),
        f("Index of difficulty", "log2(620/160 + 1) ≈ 2.3 bits", "Fitts's measure of how hard the pointing task is. More bits, more time.")
      ] }, { name: "Prediction", share: 40, fields: [
        f("Movement time", "≈ 0.45 s", "With illustrative constants a = 0.1 s, b = 0.15 s/bit. Real constants vary by device.", true),
        f("Compared with", "24 px corner icon ≈ 5.6 bits", "Over twice the difficulty: slower, and more misclicks on a trackpad.", true)
      ] }],
      raw: "Fitts's law (Shannon form)\n  MT = a + b · log2(D / W + 1)\n\nLabelled control   D=620  W=160  ID=2.3 bits  MT≈0.45 s (E.G.)\nCorner icon        D=1100 W=24   ID=5.6 bits  MT≈0.94 s (E.G.)\n\nanalytics: {\"event\":\"filter_open\",\"control\":\"region\",\"t_ms\":11400}"
    }
  });

  S.push({
    n: 6, from: "control", to: "eye", type: "resp", ms: 900, info: "Dropdown opens: 6 regions, sorted, current one ticked · Hick: log2(6+1) ≈ 2.8 bits · picks 'North'",
    caption: "The list opens immediately and shows six regions in the order people expect, with 'All' ticked. The manager sees 'North' and clicks it.",
    why: "Showing the options lets people recognise the right one instead of remembering it. A short, sorted list in familiar words makes the choice almost effortless.",
    deep: "Hick's law (Hick 1952, Hyman 1953) says the time to choose among n equally likely options grows with log2(n + 1): 6 options is about 2.8 bits, and doubling to 12 adds only about 0.9 bits. So short sorted lists are cheap, and splitting a 6-item list into two 3-item menus would usually make things slower, not faster. The law applies to choosing among known, comparable options; when items are unfamiliar or unsorted, people search them one by one, and time grows roughly linearly instead (which is the Load slider's point). Recognition rather than recall is one of Nielsen's 10 usability heuristics: the menu shows every region, so nobody has to remember a code. Constraints help too: the list only offers valid regions, so errors are impossible here.",
    say: "Hick's law is logarithmic for familiar, sorted choices, so a six-item list is fine; the real costs are unfamiliar labels and unsorted lists.",
    tip: "Recognition beats recall.",
    decode: {
      parts: [{ name: "The list", share: 55, fields: [
        f("Options", "All ✓ · North · South · East · West · Scotland · Wales", "Six regions plus All, in the order the sales team uses. Real order comes from research, not the database.", true),
        f("Current state", "All has a tick", "Feedback before any action: this is what you are seeing now."),
        f("Constraint", "Only valid regions listed", "A constraint makes the wrong choice impossible, so no error message is ever needed.")
      ] }, { name: "Choice time", share: 45, fields: [
        f("Hick estimate", "log2(6 + 1) ≈ 2.8 bits", "Grows slowly: 12 options would only be about 3.7 bits."),
        f("Real cost", "≈ 0.9 s including reading", "Reading and recognising the word dominates for short lists.", true)
      ] }],
      raw: "<ul role=\"listbox\" aria-label=\"Region\">\n  <li role=\"option\" aria-selected=\"true\">All</li>\n  <li role=\"option\">North</li>   <- clicked\n  <li role=\"option\">South</li> …\n</ul>\nanalytics: {\"event\":\"filter_set\",\"control\":\"region\",\"value\":\"north\",\"t_ms\":12300}"
    }
  });

  S.push({
    n: 7, from: "control", to: "feedback", type: "resp", ms: 80, info: "Within 80 ms: control now reads 'Region: North ✕' and is highlighted · under the 0.1 s 'instant' limit",
    caption: "The instant they click, the control changes to read 'Region: North' with a small ✕ to clear it. The manager knows the click worked before any data has changed.",
    why: "Feedback must come right away, even if the result takes longer. Acknowledging the input under 0.1 s feels instant and stops people clicking again or wondering if they missed.",
    deep: "Feedback is the bridge across the gulf of evaluation. The three classic response-time limits (Miller 1968, Card, Robertson and Mackinlay 1991, popularised by Jakob Nielsen) are: about 0.1 s, the response feels instant and directly caused by the user; about 1 s, the user notices the delay but keeps their train of thought; about 10 s, the limit for keeping attention on the task. The trick is to separate acknowledging the action (do it under 0.1 s, locally, without waiting for the server) from delivering the result (which can take longer if the waiting is visible). The ✕ is a second signifier: it shows how to undo the filter, which makes trying things feel safe (Nielsen's heuristic 'user control and freedom').",
    say: "I acknowledge every input under 0.1 seconds locally, even when the data takes longer, so the user never wonders whether the click registered.",
    tip: "Acknowledge in under 0.1 s.",
    decode: {
      parts: [{ name: "Acknowledgement", share: 60, fields: [
        f("Label change", "Region: All → Region: North", "State shown in words. The user can see what they asked for."),
        f("Highlight", "Accent border on the active filter", "Shows at a glance that a filter is on, so nobody forgets the view is narrowed.", true),
        f("Clear", "✕ button", "An easy way out. Undo makes exploring safe.")
      ] }, { name: "Timing", share: 40, fields: [
        f("Time to feedback", "80 ms", "Under the 0.1 s limit, so it feels like a direct result of the click.", true),
        f("Source", "Local state, no server call", "Acknowledgement must not wait for the network.")
      ] }],
      raw: "Response-time limits\n  0.1 s   feels instant        → acknowledge every input\n  1 s     flow of thought kept → beyond it, show in-place loading\n  10 s    attention limit      → beyond it, show progress, allow other work\n\n<button class=\"filter is-active\">Region: North <span aria-label=\"Clear region\">✕</span></button>"
    }
  });
})();
