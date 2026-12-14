/* ===== COURSE DATA: config + roadmap + research + Module 1 head (part A) ===== */
window.COURSE = {
  title: "Microsoft Graph and email",
  current: "m1",
  storeKey: "gmx-",
  types: { req: "Request", resp: "Response", write: "Write / setup", hit: "Allowed", fail: "Failure" },
  fmtDur: function (v) { return v >= 1000 ? (v / 1000).toFixed(2) + " s" : Math.round(v) + " ms"; },
  fmtAt: function (v) { return v >= 1000 ? (v / 1000).toFixed(2) + " s" : Math.round(v) + " ms"; },
  layers: [["all", "All"], ["identity", "Identity"], ["exchange", "Exchange"], ["api", "API"], ["pipeline", "Pipeline"]],
  groups: [["all", "All"], ["map", "Map"], ["core", "Core"], ["secure", "Security"], ["build", "Build"]],
  factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
  upcomingNote: "Sessions open one at a time. Confirm the plan in chat and say \"next\". The new session is added to this same Explorer, and earlier ones stay playable as revision notes.",
  searchHint: "No match. Try token, RBAC, EWS, IMAP, consent, 429 or attachment.",
  roadmap: [
    { id: "m1", n: "0", title: "The landscape", group: "map", gist: "Every way into a mailbox, compared, and why Graph wins", status: "active" },
    { id: "m2", n: "1", title: "How Graph works", group: "core", gist: "Entra ID, app registrations, tokens, scopes, delegated vs application" },
    { id: "m3", n: "2", title: "Graph Explorer and Postman", group: "core", gist: "Read mail, $select, $filter, $top, paging with nextLink" },
    { id: "m4", n: "3", title: "Admin consent and security", group: "secure", gist: "What to ask IT for, least privilege, RBAC for Applications, secrets vs certificates" },
    { id: "m5", n: "4", title: "Python integration", group: "build", gist: "MSAL, requests, attachments, large files, throttling and retries" },
    { id: "m6", n: "5", title: "Staying current", group: "build", gist: "Delta queries, change notifications, subscription renewal" },
    { id: "m7", n: "6", title: "Capstone pipeline", group: "build", gist: "A scheduled Fabric notebook that lands one mailbox in a table" }
  ],
  modules: {}
};

window.COURSE.modules.m1 = {
  id: "m1",
  label: "Session 0",
  duration: "about 30 minutes",
  title: "The landscape",
  subtitle: "One email, from inbox to Lakehouse table",
  scenario: "Every morning a vendor emails Daily_Sales.csv to the shared mailbox reports@contoso.com. You want it in a Fabric Lakehouse table by 06:30 without anyone opening Outlook. We follow that one email along the recommended route (Microsoft Graph, app-only, scoped to one mailbox), then use What breaks to try the other routes and the classic mistakes.",
  whyDefault: "Seeing every hop of the recommended route makes it obvious where IT has to act, where the limits bite, and why the older routes are worse.",
  goal: [
    "Name the main ways to read Microsoft 365 email by API and say which one to pick for a new pipeline, and why",
    "Explain delegated vs application access, and why your tenant's blocked user consent means IT must act first",
    "State the EWS and SMTP basic-auth retirement dates and what they mean for old scripts",
    "Describe how RBAC for Applications limits an app to one mailbox, and the one mistake that silently undoes it"
  ],
  preCheck: [
    { q: "A Python script must read a shared mailbox at 06:00 with nobody signed in. Which kind of permission does it need?",
      options: ["Delegated (acts as a signed-in user)", "Application (acts as itself, app-only)", "No permission; shared mailboxes are public"], answer: 1,
      explain: "With nobody signed in there is no user to act for, so the app needs an application permission, granted by an admin. Delegated access needs a person to sign in at least once and refresh tokens to keep it going." },
    { q: "Your tenant blocks user consent. What does that mean for you?",
      options: ["You cannot use any API at all", "An admin must approve each permission an app asks for", "Only Gmail works"], answer: 1,
      explain: "Blocked user consent means you cannot click Accept on a permission screen yourself. An admin has to grant it, either tenant-wide or through a scoped assignment. That makes the IT request the first milestone." },
    { q: "An old script reads mail through Exchange Web Services (EWS). What happens in 2027?",
      options: ["Nothing, EWS is permanent", "EWS is retired in Exchange Online, so the script stops working", "It is automatically converted to Graph"], answer: 1,
      explain: "Microsoft began switching EWS off in Exchange Online on 1 Oct 2026, and full, permanent retirement starts on 1 Apr 2027. Scripts must move to Graph." }
  ],
  analogy: {
    text: "The mailbox is a locked records room in an office building (Exchange Online). Entra ID is the front desk that issues visitor badges (tokens). An app registration is your company ID card on file. Admin consent is the facilities manager signing off which rooms your badge opens. RBAC for Applications writes \"records room 4 only\" on that sign-off. Graph is the one public reception window where you hand in your badge and ask for files, instead of climbing in through old side doors (EWS, IMAP).",
    breaksWhen: "In a real building one sign-off replaces the old one. In Microsoft 365, permissions add up: if the facilities manager also signed an \"all rooms\" pass in Entra ID, your \"room 4 only\" note does nothing. Also, a badge (token) expires after about an hour, so the app asks the front desk for a fresh one every run."
  },
  overview: {
    simple: "To get email into a data pipeline you need three things: a way in (an API), an identity for your script (an app registration), and permission to read the mailbox (granted by an admin). Microsoft Graph is the modern way in for all of Microsoft 365. Your script proves who it is to Entra ID, gets a short-lived token, and calls Graph with it. Graph checks the token and the mailbox permission, then returns messages and attachments as JSON and bytes, which you write to a table.",
    detailed: "The recommended pattern is app-only (client credentials) access. The app registration holds a certificate whose private key sits in Key Vault. At run time the script signs a client assertion, posts it to the Entra ID token endpoint with scope https://graph.microsoft.com/.default, and receives a bearer token valid for roughly 60 to 90 minutes. It calls /users/{mailbox}/messages with $filter and $select, follows @odata.nextLink pages, downloads attachments via /attachments/{id}/$value, and lands raw files plus a row per message in Lakehouse. Exchange enforces which mailboxes the app may touch via RBAC for Applications (role Application Mail.Read on a management scope). Limits are per app per mailbox: 10,000 requests per 10 minutes and 4 concurrent requests; a 429 carries Retry-After.",
    interview: "Lead with the decision: \"For unattended mailbox ingestion I use Graph with application permissions, scoped to the one mailbox with RBAC for Applications, certificate auth from Key Vault, and incremental reads.\" Then the trade-offs: delegated is easier to get approved but breaks when the user leaves or their refresh token expires; IMAP is portable but gives you raw MIME and no delta or webhooks; Power Automate needs no IT but runs as a person and has connector limits; EWS is retiring. Name the trap: RBAC grants are additive with Entra grants, so a leftover tenant-wide Mail.Read silently gives access to every mailbox."
  },
  facts: {
    problem: "Data arrives by email (vendor extracts, system reports, alerts) and someone copies it by hand. An API route makes it automatic, auditable and repeatable.",
    useWhen: "A pipeline must read mail or attachments on a schedule, at volume, or without a person signed in.",
    avoidWhen: "The sender can drop the file in SharePoint, SFTP or OneLake instead. Removing the email hop beats automating it.",
    numbers: "Graph per app per mailbox: 10,000 requests / 10 min, 4 concurrent, 150 MB upload / 5 min. Token life E.G. 60 to 90 min. Attachment uploads over 3 MB need an upload session, max 150 MB.",
    tools: "Entra admin center, Exchange Online PowerShell, Graph Explorer, Postman, MSAL for Python, requests, Azure Key Vault, Fabric notebooks and pipelines.",
    failsHow: "No admin consent (403), tenant-wide grant left in place (silent over-access), expired secret, 429 throttling from too much parallelism, old EWS or basic-auth code switched off."
  },
  layers: { identity: ["it", "entra", "vault", "app"], exchange: ["sender", "exo", "it"], api: ["app", "graph", "exo"], pipeline: ["app", "vault", "lake"] },
  seqOrder: ["sender", "exo", "it", "entra", "vault", "app", "graph", "lake"],
  nodes: [
    { id: "sender", kind: "cloud", label: "Vendor mail server", short: "Vendor", sub: "sales@vendor.example", x: 90, y: 110 },
    { id: "exo", kind: "cylinder", label: "Exchange Online", short: "Exchange", sub: "reports@contoso.com", x: 280, y: 250 },
    { id: "it", kind: "person", label: "IT admin", short: "IT admin", sub: "Entra + Exchange roles", x: 90, y: 370 },
    { id: "entra", kind: "gateway", label: "Entra ID", short: "Entra ID", sub: "login.microsoftonline.com", x: 470, y: 95 },
    { id: "vault", kind: "chip", label: "Key Vault", short: "Key Vault", sub: "certificate, private key", x: 790, y: 95 },
    { id: "app", kind: "fleet", label: "Fabric notebook", short: "Notebook", sub: "Python · MSAL · daily 06:00", x: 640, y: 250 },
    { id: "graph", kind: "gateway", label: "Microsoft Graph", short: "Graph", sub: "graph.microsoft.com/v1.0", x: 460, y: 390 },
    { id: "lake", kind: "cylinder", label: "Lakehouse table", short: "Lakehouse", sub: "bronze.mail_messages", x: 800, y: 390 }
  ],
  links: [
    { from: "sender", to: "exo" }, { from: "it", to: "exo" }, { from: "it", to: "entra" }, { from: "app", to: "vault" },
    { from: "app", to: "entra" }, { from: "app", to: "graph" }, { from: "graph", to: "exo" }, { from: "app", to: "lake" }
  ],
  load: { min: 100, max: 20000, start: 35, unit: "req/10 min" },
  loadModel: function (r, f) {
    var lim = 10000, conc = 4, perReq = f.id === "throttle" ? 0.6 : 0.3, ceiling = Math.round(conc / perReq * 600);
    var use = { graph: r / lim, app: r / ceiling };
    var ok = r < lim && r < ceiling;
    return { use: use, ok: ok,
      line1: "LOAD " + r + " REQUESTS / 10 MIN / MAILBOX",
      line2: ok ? "E.G. 4 parallel × " + perReq + " s each ≈ " + ceiling + " req/10 min ceiling · Graph limit 10,000 per app per mailbox"
        : (r >= lim ? "Over 10,000 per 10 min: Graph returns 429 Too Many Requests with Retry-After" : "Your 4 concurrent slots are full: requests queue in the notebook") };
  },
  steps: []
};
