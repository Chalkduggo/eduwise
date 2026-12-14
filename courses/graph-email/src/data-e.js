/* ===== Session 0 upgrade: essentials, charts, lab, quiz, extra interview, progress note (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function n(v) { return String(v); }
  function s(v) { return v + " s"; }

  M.fits = "Session 0 is the map. Every hop in the scene gets its own session: tokens and app registrations (Session 1), reading mail in Graph Explorer and Postman (2), what to ask IT for and RBAC for Applications (3), Python with MSAL, attachments and 429s (4), delta queries and webhooks (5), and the scheduled Fabric pipeline (6). The API course covers APIs in general; its Sessions 4 and 12 point here for Microsoft 365 mail, so you learn this once.";

  M.essential = [
    ["Essential", "For a new pipeline, read mail with Microsoft Graph, not EWS, IMAP or basic-auth SMTP"],
    ["Essential", "Unattended jobs need application (app-only) permissions; delegated needs a signed-in user"],
    ["Essential", "Your tenant blocks user consent, so IT must grant Mail.Read: the IT request is step one"],
    ["Essential", "Scope the app to one mailbox with RBAC for Applications, and make sure no tenant-wide Mail.Read grant is left in Entra ID"],
    ["Essential", "Respect throttling: about 4 concurrent requests per mailbox, honour Retry-After on 429"],
    ["Good to know", "Certificates beat client secrets: no secret to leak or silently expire"],
    ["Good to know", "Keep a watermark (last receivedDateTime) so each run reads only new mail"],
    ["Optional now", "Delta queries and change notifications: Session 5"]
  ];

  M.compare = {
    bars: [
      { title: "Same 20 attachments, two download strategies",
        sub: "Total seconds to fetch 20 files from one mailbox. E.G. simplified model from Lab step B3: 4 requests in flight allowed, Retry-After 30 s on 429. Linear scale.",
        linear: { max: 130, ticks: ["0", "30 s", "60 s", "90 s", "130 s"], fmt: s },
        series: [["Total time", "var(--c-req)"]],
        groups: [
          { label: "20 at once, retry on 429", values: [125], notes: ["40 rejected requests, 4 forced waits"] },
          { label: "4 at a time", values: [5], notes: ["zero 429s"] }
        ],
        note: "Throwing more parallel requests at one mailbox makes the job slower, not faster. The limit is per app per mailbox, so the fix is a small worker pool and honouring Retry-After." },
      { title: "How many mailboxes the app could read",
        sub: "Mailboxes reachable by the app in a 2,000-mailbox tenant. E.G. illustrative.",
        linear: { max: 2000, ticks: ["0", "500", "1,000", "1,500", "2,000"], fmt: n },
        series: [["Mailboxes readable", "var(--c-fail)"]],
        groups: [
          { label: "Entra tenant-wide Mail.Read", values: [2000], notes: ["every mailbox, including CEO and HR"] },
          { label: "Tenant-wide grant + RBAC scope", values: [2000], notes: ["permissions add up: the scope does nothing"] },
          { label: "RBAC for Applications only", values: [1], notes: ["reports@ only"] }
        ],
        note: "The middle bar is the trap from the What-breaks menu. Scoping only works when the tenant-wide grant is removed." }
    ],
    grid: {
      title: "Who does what to get one mailbox into the Lakehouse",
      sub: "Owns = does it and is accountable; Helps = consulted or supplies something; · = not involved. Simplified.",
      lab: { Y: "Owns", S: "Helps", P: "·" },
      layers: ["Ask for access (the request)", "Register the app", "Create the certificate", "Scope the role to reports@", "Store the certificate", "Write the notebook", "Schedule + monitor", "Rotate the certificate"],
      cols: ["You (data)", "IT / Entra admin", "Exchange admin", "Security", "Your manager"],
      cells: [
        ["Y", "S", "P", "P", "S"],
        ["S", "Y", "P", "S", "P"],
        ["S", "Y", "P", "S", "P"],
        ["P", "S", "Y", "S", "P"],
        ["S", "Y", "P", "S", "P"],
        ["Y", "P", "P", "P", "P"],
        ["Y", "P", "P", "P", "S"],
        ["S", "Y", "P", "S", "P"]
      ],
      note: "You own the request and the pipeline; IT owns identity and permissions. Being clear about that split is what gets a blocked-consent request approved quickly."
    },
    tables: [
      { title: "Ways into a mailbox, at a glance",
        head: ["Route", "Status", "Auth", "Gives you", "Use for a new pipeline?"],
        rows: [
          ["Microsoft Graph (app-only)", "Current, recommended", "OAuth client credentials", "JSON, attachments, delta, webhooks", "Yes"],
          ["Power Automate Office 365 Outlook connector", "Current", "Your sign-in", "Low-code flows", "Only as a stopgap while IT approves Graph"],
          ["IMAP with OAuth", "Supported", "OAuth + Exchange permission", "Raw MIME you must parse", "Rarely"],
          ["EWS", "Being retired in Exchange Online (full from 1 Apr 2027)", "OAuth", "SOAP XML", "No"],
          ["SMTP AUTH basic", "Being switched off by default", "Username + password", "Sending only", "No"]
        ] },
      { title: "Delegated vs application access",
        head: ["", "Delegated", "Application (app-only)"],
        rows: [
          ["Acts as", "A signed-in user", "The app itself"],
          ["Who grants", "The user (if allowed) or an admin", "Always an admin"],
          ["Works at 06:00 unattended", "Only with stored refresh tokens; fragile", "Yes"],
          ["Reaches", "What that user can see", "What it is granted: scope it!"],
          ["Good for", "Graph Explorer, personal tools", "Pipelines and services"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 0 · Read mail without admin rights, then rehearse the pipeline offline",
    time: "about 25 minutes · free · a browser, and Python 3 with no extra packages",
    intro: "Your tenant blocks user consent, so this lab needs no admin. Part A uses Graph Explorer's built-in sample account to see real Graph requests and responses. Part B runs the pipeline's logic on a recorded response: paging with @odata.nextLink, filtering, the watermark, and why parallel downloads hit 429. Scripts are saved in the project files under graph-email-explorer/lab0/.",
    steps: [
      { t: "A1 · Open Graph Explorer without signing in", body: "Go to developer.microsoft.com/graph/graph-explorer. Do not sign in. It should say you are using a sample account: queries run against Microsoft's demo data, not your company's mail.",
        code: "GET https://graph.microsoft.com/v1.0/me/messages?$select=subject,from,receivedDateTime&$top=3",
        out: "Response preview: 200 OK, a JSON object with \"value\": [ 3 messages ] and an \"@odata.nextLink\".\n(The sample data changes over time, so the subjects will differ.)",
        fix: "If it asks you to sign in or shows 401/403: you are signed in with your work account and consent is blocked. Sign out (top right) and run it again with the sample account.\nIf the sample account is no longer offered, skip to Part B; it covers the same ideas offline." },
      { t: "A2 · Read the response like the notebook does", body: "Click 'Response headers' and the response body. Find three things: the HTTP status, the value array, and @odata.nextLink. Then remove $select and run again: notice how much more you get back.",
        out: "With $select: each message has id, subject, from, receivedDateTime only.\nWithout $select: dozens of fields per message (body, toRecipients, flags...). Smaller payloads mean fewer bytes and fewer throttling problems.",
        fix: "Can't find nextLink: lower $top to 1; it appears whenever more results exist." },
      { t: "B1 · Save read_inbox.py", body: "This script holds two pages of a recorded response shaped like GET /users/reports@contoso.com/mailFolders/inbox/messages. It follows nextLink, keeps only vendor emails with attachments newer than the watermark, and moves the watermark forward. Copy it from the project files (graph-email-explorer/lab0/read_inbox.py) into a folder called graph-lab.",
        code: "mkdir graph-lab\ncd graph-lab\n# copy read_inbox.py and throttle_sim.py here",
        out: "(nothing yet)",
        fix: "No access to the project files? Ask me in chat and I paste both scripts." },
      { t: "B2 · Run it", body: "Read the output and match each line to a step in the scene: nextLink (step 11), filter on sender and attachments (step 8), watermark (step 15).",
        code: "python read_inbox.py        # Mac/Linux:  python3 read_inbox.py",
        out: "Pages read: 2\nLOAD  2026-11-19T05:40:55Z  Daily_Sales 2026-11-19  (AAMk-003)\nLOAD  2026-11-20T05:41:30Z  Daily_Sales 2026-11-20  (AAMk-005)\nNew watermark: 2026-11-20T05:41:30Z",
        fix: "Only 1 LOAD line: the loop stopped after page 1. Check the line url = page.get(\"@odata.nextLink\").\nThree LOAD lines including 2026-11-18: the watermark comparison was removed or reversed." },
      { t: "B3 · Run the throttling model", body: "A simplified model: one mailbox allows 4 requests in flight; extra requests get 429 with Retry-After 30 seconds.",
        code: "python throttle_sim.py",
        out: "20 at once (retry everything)    rounds=5  429s=40  total=125 s\n4 at a time (stay under limit)   rounds=5  429s= 0  total=5 s",
        fix: "This is a teaching model with E.G. numbers, not Graph's exact algorithm. The real limits are on Microsoft's throttling page (Sources tab) and can change." },
      { t: "B4 · Change one thing and predict first", body: "Before running: if you set the watermark in read_inbox.py to \"2026-11-19T23:59:59Z\", how many LOAD lines do you expect? Then run it.",
        out: "1 LOAD line (2026-11-20 only). New watermark unchanged at 2026-11-20T05:41:30Z.",
        fix: "If you got 2: the string comparison only works because ISO 8601 UTC timestamps sort as text. Keep the Z and the same format everywhere." },
      { t: "C1 · Clean-up", body: "Nothing was created in your tenant. Close Graph Explorer (and sign out if you signed in by mistake). Delete the graph-lab folder whenever you like." }
    ],
    done: "Tell me in chat: your quiz score, the number of LOAD lines from B4, and one sentence on why the middle bar in Charts + tables is dangerous. Then say \"next\" for Session 1 (How Graph works)."
  };

  M.quiz = { pass: 4, items: [
    { q: "Which route should a new daily mailbox-to-Lakehouse job use?",
      options: ["EWS, because old scripts already use it", "Microsoft Graph with application permission scoped to the one mailbox", "IMAP with your own password"], answer: 1,
      explain: "Graph is the current API. EWS is being retired in Exchange Online, and password-based access is being switched off. App-only with a scope fits an unattended job." },
    { q: "Your tenant blocks user consent. What is your first real step?",
      options: ["Find a workaround that avoids IT", "Send IT a precise request: app registration, certificate, Application Mail.Read scoped to reports@", "Use your own login in the notebook"], answer: 1,
      explain: "Blocked consent means an admin must grant the permission. A precise, least-privilege request is approved faster than a vague one." },
    { q: "IT scoped the app to reports@ with RBAC for Applications, but the app can still read the CEO's mailbox. Most likely cause?",
      options: ["RBAC for Applications does not work", "A tenant-wide Mail.Read grant is still in Entra ID, and permissions add up", "The certificate is wrong"], answer: 1,
      explain: "Grants are additive. The Entra tenant-wide grant gives every mailbox, so the scope has no effect until it is removed." },
    { q: "Your job sends 20 attachment downloads at once and gets many 429s. Best fix?",
      options: ["Send 40 at once to finish faster", "Limit to about 4 in flight per mailbox and wait as Retry-After says", "Ignore 429 and retry immediately"], answer: 1,
      explain: "429 means slow down. The limit is per app per mailbox, so a small worker pool plus Retry-After is both faster and kinder." },
    { q: "Why prefer a certificate over a client secret for the app?",
      options: ["Certificates never expire", "The private key stays in Key Vault and is never sent; secrets are copied around and expire silently", "Graph does not accept secrets"], answer: 1,
      explain: "Certificates expire too, but the private key is not shared as a string, and rotation is easier to manage. The expired-secret failure in What breaks shows the risk." }
  ] };

  M.interview = M.interview.concat([
    { q: "IT says no to application permissions for your pipeline. What now?",
      a: "I find out what they are worried about. Usually it is that app-only Mail.Read means every mailbox. I show the scoped design: one mailbox through RBAC for Applications, a certificate in Key Vault, no tenant-wide grant, and a named owner who rotates the certificate. If they still say no, I offer a stopgap that uses delegated access, such as a Power Automate flow under a service account that saves the attachment to OneDrive or SharePoint, and I agree a date to revisit.",
      followUp: "What would you put in the audit trail so security is comfortable?",
      trap: "Trap: asking for broad Mail.Read 'just to test'. Ask for exactly what the job needs, and say so." }
  ]);

  M.daily = [
    { p: "The vendor renames the attachment from Daily_Sales.csv to DailySales_v2.csv.", fix: "Filter on sender and hasAttachments, then match file names with a pattern and log anything unexpected instead of failing silently." },
    { p: "The job ran but loaded nothing on a Monday.", fix: "Check the watermark first: a weekend with no mail is normal. Alert only when a weekday passes with no file." },
    { p: "The certificate expires next month.", fix: "Put the expiry date in the runbook and calendar, and ask IT to add the new certificate before removing the old one so there is no gap." }
  ];

  M.whatChanged = "What changed: an email that someone used to open by hand now lands in a Lakehouse table at about 06:00 through an approved, least-privilege route. Graph app-only access, scoped to one mailbox, a certificate in Key Vault, a watermark so nothing loads twice, and a request IT could approve.";

  M.progressNote = "PROGRESS NOTE · Microsoft Graph and email course\nDone: Session 0 (the landscape: Graph vs EWS/IMAP/SMTP; delegated vs app-only; blocked consent; RBAC for Applications; throttling)\nQuiz 0: [score] of 5      Lab 0: [Part A done / skipped]  B4 LOAD lines: [n]\nIT request sent: [yes / not yet]\nWeak spots: [fill in from quiz misses, or leave for me]\nNext: Session 1 How Graph works (tokens, scopes, app registrations)";
})();
