/* ===== Session 0: failures + Teach content + research (part C) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  function fd(raw, k, v, note) { return { parts: [{ name: "What went wrong", share: 100, fields: [f(k, v, note, true)] }], raw: raw }; }

  M.failures = [
    { id: "none", label: "Healthy (Graph, app-only, scoped)", killNode: null, note: "" },
    { id: "consent", label: "No IT approval (consent blocked)", killNode: "it",
      note: "You try to do it all yourself. You can register an app, but your tenant blocks user consent, so nobody grants Mail.Read.",
      fix: "Fix: send IT the request in the IT + manager tab: app registration, certificate, and Application Mail.Read scoped to reports@ with RBAC for Applications. Until then, use Power Automate or a file drop.",
      patch: {
        2: { from: "app", to: "entra", info: "You register mail-ingest yourself", caption: "You create the app registration yourself, which many tenants allow.", why: "Creating an identity is allowed. Granting it access to company mail is not." },
        3: { from: "app", to: "entra", type: "fail", info: "\"Grant admin consent\" greyed out · Need admin approval", caption: "You add Mail.Read (Application) but the Grant admin consent button is disabled for you.", why: "Your tenant blocks user consent, and application permissions always need an admin anyway.",
             decode: fd("API permissions\nMicrosoft Graph · Mail.Read · Application · Status: Not granted for Contoso\n[Grant admin consent for Contoso] (disabled)", "Status", "Not granted", "No admin has approved the permission.") },
        7: { info: "200 token, but no roles claim", caption: "Entra ID still issues a token, but it carries no Mail.Read.", why: "Getting a token proves identity, not permission. This surprises most beginners." },
        9: null,
        10: { from: "graph", to: "app", type: "fail", info: "403 ErrorAccessDenied", caption: "Graph refuses the mailbox read with 403 Access is denied.", why: "No grant in Entra and no role in Exchange means no access.",
              decode: fd("HTTP/1.1 403 Forbidden\n{\"error\":{\"code\":\"ErrorAccessDenied\",\"message\":\"Access is denied. Check credentials and try again.\"}}", "Error", "ErrorAccessDenied", "Read 403 as: you are who you say, but you are not allowed.") },
        11: null, 12: null, 13: null, 14: null, 15: null
      } },
    { id: "tenant", label: "Tenant-wide grant left in Entra", killNode: null,
      note: "IT clicks Grant admin consent for Mail.Read in Entra ID and also adds the scoped Exchange role.",
      fix: "Fix: remove the Mail.Read application grant from Entra ID, keep only the scoped Exchange role, wait up to 2 hours, then test one mailbox that must fail.",
      patch: {
        3: { info: "Entra: Mail.Read granted tenant-wide + scoped role", caption: "IT grants Mail.Read tenant-wide in Entra ID and also adds the scoped role in Exchange.", why: "Both look correct on their own screens.", predict: null },
        10: { type: "fail", info: "Allowed · and so is every other mailbox", caption: "The read works. So would a read of ceo@contoso.com or hr@contoso.com.", why: "Nothing errors, which is what makes this dangerous: the scope is silently void because grants add up.",
              decode: fd("Test-ServicePrincipalAuthorization shows InScope: True only for reports@\nbut Entra grant Mail.Read (Application) covers ALL mailboxes\nGET /users/ceo@contoso.com/messages → 200 OK", "Effective access", "Every mailbox", "Union of Entra and Exchange grants. The test cmdlet does not show the Entra grant.") }
      } },
    { id: "throttle", label: "Too much parallelism (429)", killNode: null,
      note: "To go faster you download 20 attachments at once from the same mailbox.",
      fix: "Fix: keep at most 4 requests in flight per mailbox, honour Retry-After, back off exponentially when it is missing, and select fewer fields.",
      patch: {
        12: [
          { type: "fail", ms: 80, info: "20 parallel downloads → 429 Too Many Requests", caption: "Graph accepts 4 and rejects the rest with 429 and a Retry-After header.", why: "The Outlook service allows 4 concurrent requests per app per mailbox.",
            decode: fd("HTTP/1.1 429 Too Many Requests\nRetry-After: 30\n{\"error\":{\"code\":\"ApplicationThrottled\"}}", "Retry-After", "30 s", "Wait at least this long. Retrying instantly makes it worse.") },
          { type: "req", ms: 30000, info: "Wait 30 s, retry with 4 in flight", caption: "The retry loop waits 30 seconds and tries again with only 4 at a time.", why: "Honouring Retry-After is the fastest way to finish, even though it feels slower.", tip: "Back off, then retry." }
        ]
      } },
    { id: "secret", label: "Expired client secret", killNode: "vault",
      note: "The app used a client secret created a year ago with a 12-month expiry. Nobody tracked the date.",
      fix: "Fix: prefer certificates, store them in Key Vault, alert 30 days before expiry, and add a second credential before removing the old one so rotation has no downtime.",
      patch: {
        4: { info: "Get secret mail-ingest-secret", caption: "The notebook reads a client secret instead of a certificate.", why: "Secrets are simpler to start with, and they expire." },
        5: { info: "Secret value returned", caption: "Key Vault returns the old secret value." },
        6: { type: "fail", info: "POST /token → 401 AADSTS7000222", caption: "Entra ID rejects the request: the client secret has expired.", why: "Credentials expire on a date, not when you notice. The pipeline fails at 06:00 and the dashboard shows yesterday's data.",
             decode: fd("{\"error\":\"invalid_client\",\n \"error_description\":\"AADSTS7000222: The provided client secret keys for app '1b7c…' are expired.\"}", "AADSTS7000222", "Secret expired", "Search the AADSTS code; it names the exact problem.") },
        7: null, 8: null, 9: null, 10: null, 11: null, 12: null, 13: null, 14: null, 15: null
      } },
    { id: "ews", label: "Route: old EWS script (2027)", killNode: null,
      note: "An inherited script uses Exchange Web Services instead of Graph.",
      fix: "Fix: rewrite the calls on Graph. EWS phased disablement started on 1 Oct 2026, and full retirement begins on 1 Apr 2027 with no re-enabling.",
      patch: {
        6: { info: "POST /token · scope outlook.office365.com/.default", caption: "The script gets a token for Exchange (EWS), not for Graph.", why: "EWS uses a different audience." },
        8: { from: "app", to: "exo", info: "SOAP FindItem → /EWS/Exchange.asmx", caption: "It sends an XML SOAP request straight to the Exchange EWS endpoint.", why: "EWS is the older SOAP API that Graph replaces." },
        9: { from: "exo", to: "app", type: "fail", info: "Blocked: EWS disabled in Exchange Online", caption: "Exchange Online refuses: EWS is switched off for the tenant.", why: "Microsoft is retiring EWS in Exchange Online. An allow list only buys time until April 2027.",
             decode: fd("Timeline (MC1227454):\n1 Oct 2026  phased EWS disablement begins\n1 Apr 2027  full, permanent retirement, no re-enable", "Status", "Retired", "Only on-premises Exchange keeps EWS.") },
        10: null, 11: null, 12: null, 13: null, 14: null, 15: null
      } },
    { id: "imap", label: "Route: IMAP with OAuth", killNode: null,
      note: "A tool you like only speaks IMAP, so you use IMAP with OAuth (XOAUTH2) instead of Graph.",
      fix: "Takeaway: IMAP works and is portable, but it needs the same admin work (IMAP.AccessAsApp plus mailbox permission), returns raw MIME you parse yourself, and has no delta queries or webhooks. Prefer Graph for new pipelines.",
      patch: {
        3: { info: "IMAP.AccessAsApp + Add-MailboxPermission FullAccess", caption: "IT grants IMAP.AccessAsApp and gives the service principal FullAccess to reports@.", why: "Same admin effort as Graph, with a broader mailbox right.", predict: null },
        6: { info: "POST /token · scope outlook.office365.com/.default", caption: "The token is for Exchange Online, not Graph.", why: "IMAP tokens use the outlook.office365.com audience." },
        8: { from: "app", to: "exo", info: "IMAP AUTHENTICATE XOAUTH2 · SEARCH SINCE · FETCH", caption: "The notebook opens an IMAP session, authenticates with the token and fetches new messages.", why: "IMAP talks to the mailbox directly, bypassing Graph." },
        9: { from: "exo", to: "app", type: "resp", ms: 700, info: "Raw MIME for 3 messages", caption: "Exchange returns whole raw messages, attachments base64-encoded inside.", why: "You now parse MIME yourself (Python email module) to find the CSV." },
        10: null, 11: null, 12: null, 13: null
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Your manager asks: \"Can't you just read the mailbox with your own login?\" In two sentences, say why a 06:00 scheduled job should not use your personal delegated access.",
      hint1: "What happens when you are on leave or change your password?", hint2: "Think about refresh tokens, MFA and leaving the company.",
      solution: "Delegated access acts as me, so it stops when my sign-in expires, MFA is re-prompted or I leave, and it can read everything I can read. An app-only identity scoped to one mailbox keeps running and has exactly the access the job needs.",
      why: "This is the first objection you will hear from both managers and IT." },
    { level: "Medium", task: "Rank these for a new daily attachment pipeline from one shared mailbox, and give one reason each: Graph app-only, IMAP with OAuth, Power Automate, EWS, asking the vendor to drop files in SharePoint.",
      hint1: "Ask first: can the email hop disappear?", hint2: "Then compare: needs IT, limits, incremental reads, retirement.",
      solution: "1) SharePoint or SFTP drop, if the vendor agrees: no email at all. 2) Graph app-only scoped with RBAC: supported, incremental, webhooks. 3) Power Automate: no IT needed, but runs as you and has connector limits. 4) IMAP: same IT work as Graph, raw MIME, no delta. 5) EWS: retiring in 2027, never for new work.",
      why: "Interviewers and architects reward removing a step before automating it." },
    { level: "Interview", task: "Design question: \"Ingest attachments from 40 regional shared mailboxes into Fabric every hour. Walk me through auth, permissions, limits and failure handling.\"",
      hint1: "One app or forty? One scope or forty?", hint2: "Limits are per app per mailbox; what does that mean for parallelism?",
      solution: "One app registration with a certificate in Key Vault; RBAC for Applications with a management scope (or administrative unit) covering exactly the 40 mailboxes, and no tenant-wide Entra grant. Parallelise across mailboxes, at most 4 requests in flight per mailbox. Incremental reads with delta per folder, nextLink paging, Retry-After on 429, idempotent merge on message and attachment ids, alert on failures and on credential expiry.",
      why: "It tests whether you know limits are per mailbox and grants are additive." },
    { level: "Debug", task: "The notebook gets a token fine, but GET /users/reports@contoso.com/messages returns 403 ErrorAccessDenied. IT says \"we added the role 20 minutes ago\". List three likely causes, most likely first.",
      hint1: "How long do RBAC for Applications changes take to apply?", hint2: "Which object ID did New-ServicePrincipal use? Is the mailbox really inside the scope filter?",
      solution: "1) Cache: changes take 30 minutes to 2 hours; Test-ServicePrincipalAuthorization may already say InScope True. 2) Wrong object ID: New-ServicePrincipal used the App registration's ID instead of the Enterprise application's. 3) The scope filter does not match the mailbox (typo, or a group filter with nested membership). Wait, verify with the test cmdlet, then compare IDs.",
      why: "Most 403s in this setup are timing or identity mix-ups, not code." }
  ];

  M.mistakes = [
    { m: "Using /me in an app-only script.", fix: "/me means the signed-in user. App-only has none, so name the mailbox: /users/reports@contoso.com." },
    { m: "Asking IT for \"Mail.Read admin consent\" without a scope.", fix: "That reads every mailbox. Ask for Application Mail.Read through RBAC for Applications, scoped to one mailbox." },
    { m: "Pasting a client secret into a notebook cell or repo.", fix: "Use a certificate stored in Key Vault, read at run time." },
    { m: "Thinking a token means access.", fix: "A token proves identity. Permission is checked when the call arrives; 403 after a 200 token is normal when nothing was granted." },
    { m: "Building something new on EWS or basic auth.", fix: "EWS is retiring in Exchange Online (Apr 2027) and basic auth is being switched off. Use Graph and OAuth." },
    { m: "Reading only the first page.", fix: "Loop while @odata.nextLink is present." },
    { m: "Firing many requests at one mailbox in parallel.", fix: "4 concurrent per app per mailbox. Parallelise across mailboxes, not within one." }
  ];
  M.tradeoffs = [
    "Delegated vs application: delegated is easier to get approved and limited to what the user sees, but breaks when the user leaves; application runs unattended but needs an admin and careful scoping.",
    "Graph vs IMAP: Graph gives JSON, filters, delta and webhooks; IMAP is portable across providers but raw and has none of those.",
    "Power Automate vs code: no IT and fast to build, but runs as a person, has per-connection limits and is harder to test and version.",
    "Secret vs certificate: a secret is quick to set up; a certificate is safer and Microsoft's recommendation for production.",
    "Email vs file drop: automating email keeps the sender happy; asking for a file drop removes a fragile hop."
  ];

  M.spoken60 = "For unattended mailbox ingestion I use Microsoft Graph with an application permission, not my own login, so the job keeps running when I'm away and only has the access it needs. IT registers an app with a certificate in Key Vault and grants Application Mail.Read through RBAC for Applications in Exchange Online, scoped to the one shared mailbox, with no tenant-wide grant in Entra, because grants add up. At run time MSAL gets a token with the client credentials flow, the notebook lists new messages with filter and select, follows nextLink, downloads attachments with $value, and merges rows into a Delta table keyed on message and attachment id. I keep four requests in flight per mailbox, honour Retry-After on 429, and move to delta queries for incremental reads. I avoid EWS because it is being retired in Exchange Online in 2027.";
  M.interview = [
    { q: "Delegated or application permissions for a scheduled mail ingestion job?", a: "Application. There is no user at 06:00, and a delegated token depends on one person's sign-in, MFA and employment. Application access is granted by an admin and scoped to the mailbox the job needs.", followUp: "When would you still pick delegated? When a user triggers the action interactively and should only see their own data, for example an add-in or a personal report tool.", trap: "Trap: saying \"application is always better\". It is broader by default and needs scoping." },
    { q: "How do you stop an app-only Graph app from reading every mailbox?", a: "RBAC for Applications in Exchange Online: assign Application Mail.Read to the app's service principal on a management scope or administrative unit containing only the target mailboxes, and remove any tenant-wide Mail.Read grant in Entra because grants are additive.", followUp: "How do you prove it works? Test-ServicePrincipalAuthorization for in-scope and out-of-scope mailboxes, then a live negative call after the cache window.", trap: "Trap: forgetting the leftover Entra grant." },
    { q: "Why not just use EWS or IMAP?", a: "EWS is being retired in Exchange Online, with full retirement from 1 Apr 2027. IMAP with OAuth works but needs the same admin work, gives raw MIME and has no delta queries or change notifications. Graph is the supported, richer API.", followUp: "Anything still on EWS? Some on-premises Exchange scenarios; Exchange Online, no." },
    { q: "Your job gets 429s. What do you do?", a: "Read Retry-After and wait at least that long, back off exponentially if it is missing, cut concurrency to 4 per mailbox, reduce calls with $select and $filter, and spread work across mailboxes rather than within one.", followUp: "What is the actual limit? 10,000 requests per 10 minutes and 4 concurrent per app per mailbox for the Outlook service, which Microsoft says can change." },
    { q: "How would you explain this project to a non-technical manager?", a: "\"Today someone copies a file from an email every morning. I want a small, approved service account that can read only that one mailbox and load the file automatically. IT controls the access, it is logged, and the report is ready by 06:30 without anyone touching it.\"", followUp: "What is the risk? Access to company mail, which is why we ask for one mailbox only and a certificate kept in Key Vault." }
  ];

  M.glossary = [
    { term: "Microsoft Graph", plain: "One web API for most Microsoft 365 data.", formal: "REST endpoint at graph.microsoft.com for mail, calendar, files, Teams, users and more.", example: "GET /users/reports@contoso.com/messages" },
    { term: "Entra ID", plain: "Microsoft's identity service, the front desk that issues tokens.", formal: "Formerly Azure Active Directory. Holds users, groups, app registrations and grants.", example: "login.microsoftonline.com issues the token in step 7." },
    { term: "App registration", plain: "An identity for your script.", formal: "An application object with a client ID, credentials and requested permissions.", example: "mail-ingest" },
    { term: "Service principal", plain: "The app's presence in your tenant, what permissions attach to.", formal: "Shown as an Enterprise application; Exchange RBAC points at its object ID.", example: "New-ServicePrincipal -ObjectId <enterprise app object ID>" },
    { term: "Delegated permission", plain: "The app acts as a signed-in user.", formal: "Effective access is the intersection of the app's scopes and the user's own rights.", example: "Graph Explorer reading your own inbox." },
    { term: "Application permission", plain: "The app acts as itself, no user.", formal: "Granted by an admin; appears as roles in the token; used with client credentials.", example: "Mail.Read (Application) for a 06:00 job." },
    { term: "Admin consent", plain: "An admin approving what an app may do.", formal: "A tenant-wide grant of requested permissions to a service principal.", example: "Grant admin consent for Contoso button." },
    { term: "RBAC for Applications", plain: "Exchange's way to limit an app to some mailboxes.", formal: "Role assignments of Application roles to a service principal on a management scope or administrative unit; replaces Application Access Policies.", example: "Application Mail.Read on reports@ only." },
    { term: "Access token", plain: "A short-lived badge sent with each call.", formal: "A signed JWT with aud, tid, appid, roles and exp, sent as Authorization: Bearer.", example: "expires_in 3599" },
    { term: "Client credentials flow", plain: "How an app gets a token without a user.", formal: "OAuth 2.0 grant using a secret or certificate assertion and the .default scope.", example: "acquire_token_for_client(scopes=[\".../.default\"])" },
    { term: "Throttling (429)", plain: "The service asking you to slow down.", formal: "HTTP 429 with Retry-After when a limit is exceeded.", example: "Retry-After: 30" },
    { term: "EWS", plain: "The old SOAP API for Exchange.", formal: "Exchange Web Services; being retired in Exchange Online from Oct 2026 to Apr 2027.", example: "/EWS/Exchange.asmx" },
    { term: "IMAP XOAUTH2", plain: "Old mail protocol, modern sign-in.", formal: "IMAP with a SASL XOAUTH2 bearer token from Entra ID.", example: "A01 AUTHENTICATE XOAUTH2 <base64>" }
  ];

  M.flashcards = [
    { q: "Permission type for a job with no signed-in user?", a: "Application (app-only), via client credentials." },
    { q: "Who must grant application permissions?", a: "An admin. Users cannot consent to them, and your tenant blocks user consent anyway." },
    { q: "What limits an app to one mailbox in Exchange Online?", a: "RBAC for Applications: Application Mail.Read on a management scope." },
    { q: "Why must the Entra Mail.Read grant be removed?", a: "Grants add up, so a tenant-wide grant voids the scope." },
    { q: "EWS key dates?", a: "Phased disablement from 1 Oct 2026; full retirement from 1 Apr 2027." },
    { q: "Graph Outlook limits per app per mailbox?", a: "10,000 requests / 10 min, 4 concurrent, 150 MB upload / 5 min." },
    { q: "Token scope for app-only Graph?", a: "https://graph.microsoft.com/.default" },
    { q: "Endpoint for raw attachment bytes?", a: "/messages/{id}/attachments/{aid}/$value" },
    { q: "What does 403 after a good token mean?", a: "Identity fine, permission missing or out of scope." },
    { q: "Route that needs no IT?", a: "Power Automate (runs as you), Outlook rules, or a file drop." },
    { q: "RBAC change took effect?", a: "Allow 30 minutes to 2 hours; the test cmdlet bypasses the cache." }
  ];
  M.cheatsheet = [
    "PICK      Graph · app-only · RBAC scope · certificate in Key Vault",
    "TOKEN     POST login.microsoftonline.com/{tenant}/oauth2/v2.0/token  scope=https://graph.microsoft.com/.default",
    "LIST      GET /users/{mbx}/mailFolders/inbox/messages?$filter=…&$select=…&$top=50  → follow @odata.nextLink",
    "BYTES     GET /users/{mbx}/messages/{id}/attachments/{aid}/$value",
    "LIMITS    10,000 req/10 min · 4 concurrent · per app per mailbox · 429 → Retry-After",
    "SCOPE     New-ServicePrincipal → New-ManagementScope → New-ManagementRoleAssignment → Test-ServicePrincipalAuthorization",
    "TRAP      Entra tenant-wide grant + scoped role = tenant-wide",
    "RETIRING  EWS: 1 Oct 2026 → 1 Apr 2027 · SMTP AUTH basic: off by default end Dec 2026"
  ];
  M.checklist = [
    { kind: "Explain", text: "why app-only fits a scheduled job and what delegated would break" },
    { kind: "Explain", text: "every hop of the healthy route, from SMTP delivery to the watermark" },
    { kind: "Do", text: "write the IT request for a scoped, certificate-based app" },
    { kind: "Debug", text: "a 403 after a successful token, and an AADSTS7000222" }
  ];
  M.summary = [
    "Microsoft Graph is the supported API for Microsoft 365 mail; EWS is retiring in Exchange Online and basic auth is going away.",
    "A scheduled job needs application (app-only) access via the client credentials flow.",
    "Your tenant blocks user consent, so IT must grant access. That request is milestone one.",
    "Ask for Application Mail.Read through RBAC for Applications scoped to one mailbox, and no tenant-wide Entra grant.",
    "Certificates in Key Vault beat client secrets; every credential expires.",
    "Limits are per app per mailbox: 10,000 requests per 10 minutes and 4 concurrent. Honour Retry-After.",
    "Without IT today: Power Automate, Outlook rules or a file drop."
  ];
  M.teachBack = "In chat, explain to a new analyst on your team, in 5 or 6 sentences and without notes: which route you'd use to load the vendor CSV, what you need from IT and why it must be scoped, and what will break an old EWS script. I'll point out any gaps.";
  M.next = { label: "Session 1", title: "How Graph works", text: "Entra ID, app registrations, tokens, scopes and the full difference between delegated and application permissions, with a token decoded claim by claim.", how: "Confirm the six-session plan in chat, then say \"next\". Session 1 opens with 4 recall questions from this one." };
})();
