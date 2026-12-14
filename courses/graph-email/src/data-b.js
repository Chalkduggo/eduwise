/* ===== Session 0 steps (part B). ms = latency in milliseconds; setup steps are one-time and shown as 0 ms. ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({ n: 1, from: "sender", to: "exo", type: "write", ms: 0, info: "SMTP delivery: Daily_Sales.csv attached",
    caption: "At 05:40 the vendor's mail server delivers the daily email, with a CSV attached, to reports@contoso.com.",
    why: "Email is only the transport. The data you want is the attachment, and it now sits inside Exchange Online, not on any file share.",
    deep: "Mail between servers travels over SMTP on port 25. Exchange Online stores it in the mailbox as a message item with properties (subject, from, receivedDateTime, hasAttachments) and child attachment items. Everything later reads those stored items; nothing intercepts the SMTP traffic.",
    say: "Before automating, I'd ask if the sender can drop the file in SharePoint, SFTP or OneLake. If not, the mailbox becomes a source system and I treat it like one.",
    tip: "The vendor's email lands in the shared mailbox.",
    decode: { parts: [{ name: "Envelope", share: 40, fields: [
        f("From", "sales@vendor.example", "The sender. Later you can filter on this so random mail is ignored.", true),
        f("To", "reports@contoso.com", "A shared mailbox: no licence, no password, nobody signs in to it directly.", true)
      ] }, { name: "Message", share: 60, fields: [
        f("Subject", "Daily sales 2026-11-19", "Useful for filtering, but senders change subjects. Prefer sender plus attachment name.", true),
        f("Attachment", "Daily_Sales.csv · 2.4 MB", "A fileAttachment. Its bytes are fetched separately from the message JSON.", true),
        f("receivedDateTime", "2026-11-19T00:10:04Z", "Always UTC in Graph. 05:40 in India is 00:10 UTC.", true)
      ] }],
      raw: "Received: from mail.vendor.example ... by EXCHANGE ONLINE\nFrom: sales@vendor.example\nTo: reports@contoso.com\nSubject: Daily sales 2026-11-19\nContent-Type: multipart/mixed\n\n--part\nContent-Type: text/csv; name=\"Daily_Sales.csv\"\nContent-Disposition: attachment" } });

  S.push({ n: 2, from: "it", to: "entra", type: "write", ms: 0, info: "One-time: app registration + certificate",
    caption: "Before day one, IT registers an app called mail-ingest in Entra ID and uploads the public half of a certificate.",
    why: "Your notebook needs its own identity. Without an app registration there is nothing to grant permissions to, and you cannot sign in as a script.",
    deep: "An app registration has an Application (client) ID and a tenant ID. Credentials are a client secret (a password string with an expiry) or a certificate (Microsoft recommends certificates for production). In many tenants users can create registrations but cannot consent to their permissions; yours blocks user consent, so the grant itself must come from an admin.",
    say: "I'd ask for a single-tenant app registration with certificate credentials, an owner on my team, and the private key stored in Key Vault, never in a notebook.",
    tip: "IT creates the app's identity in Entra ID.",
    decode: { parts: [{ name: "Registration", share: 60, fields: [
        f("Display name", "mail-ingest", "A name people recognise in audit logs.", true),
        f("Application (client) ID", "1b7c…e42a", "Public identifier for the app. Not a secret.", true),
        f("Supported accounts", "This tenant only", "Single tenant: nobody outside your company can use it.")
      ] }, { name: "Credential", share: 40, fields: [
        f("Type", "Certificate", "Proves identity with a signed assertion. The private key never leaves Key Vault."),
        f("Expires", "2027-11-19", "Every credential expires. Put the renewal date in a calendar.", true)
      ] }],
      raw: "az ad app create --display-name mail-ingest --sign-in-audience AzureADMyOrg\naz ad app credential reset --id <appId> --cert @mail-ingest.pem --append" } });

  S.push({ n: 3, from: "it", to: "exo", type: "write", ms: 0, info: "One-time: Exchange role scoped to reports@ only",
    caption: "The Exchange admin gives the app the role Application Mail.Read, limited by a management scope to the one shared mailbox.",
    why: "This is least privilege. A tenant-wide Mail.Read would let the app read every mailbox in the company, including the CEO's.",
    deep: "RBAC for Applications replaces Application Access Policies. The admin points Exchange at the app's service principal (New-ServicePrincipal, using the Enterprise application's object ID), creates a scope (New-ManagementScope or an administrative unit), assigns the role (New-ManagementRoleAssignment), and checks it (Test-ServicePrincipalAuthorization). Changes take 30 minutes to 2 hours to apply.",
    say: "I'd ask for the scoped Exchange role, not tenant-wide Entra consent, and ask IT to run Test-ServicePrincipalAuthorization against one in-scope and one out-of-scope mailbox.",
    tip: "IT grants read access to exactly one mailbox.",
    predict: { question: "IT also clicked \"Grant admin consent\" for Mail.Read in Entra ID last week, then added this scoped role. Which mailboxes can the app read now?",
      options: ["Only reports@, because the scoped role is more specific", "Every mailbox, because Entra and Exchange grants add up", "None, because the two grants conflict"], answer: 1,
      explain: "Grants are additive. The union of a tenant-wide Entra grant and a scoped Exchange grant is tenant-wide. The Entra consent must be removed for the scope to mean anything. Try What breaks: Tenant-wide grant." },
    decode: { parts: [{ name: "Who", share: 30, fields: [
        f("Service principal", "mail-ingest (Enterprise app object ID)", "Exchange's pointer to the app. Using the App registration's object ID here is a classic error.")
      ] }, { name: "What", share: 30, fields: [
        f("Role", "Application Mail.Read", "Read mail in mailboxes inside the scope. Maps to the Graph permission Mail.Read.")
      ] }, { name: "Where", share: 40, fields: [
        f("Scope", "mail-ingest-scope", "A filter that matches only reports@contoso.com.", true),
        f("Cache delay", "30 min to 2 h", "Live calls may not see the change yet. The test cmdlet bypasses the cache.")
      ] }],
      raw: "New-ServicePrincipal -AppId <appId> -ObjectId <enterpriseAppObjectId> -DisplayName mail-ingest\nNew-ManagementScope -Name mail-ingest-scope -RecipientRestrictionFilter \"PrimarySmtpAddress -eq 'reports@contoso.com'\"\nNew-ManagementRoleAssignment -App <objectId> -Role \"Application Mail.Read\" -CustomResourceScope mail-ingest-scope\nTest-ServicePrincipalAuthorization -Identity mail-ingest -Resource reports@contoso.com" } });

  S.push({ n: 4, from: "app", to: "vault", type: "req", ms: 45, info: "Get certificate mail-ingest-cert",
    caption: "06:00. The scheduled notebook asks Key Vault for the app's certificate, using the workspace's own identity.",
    why: "Keeping the key in Key Vault means no secret is pasted into a notebook, a repo or a pipeline parameter.",
    deep: "Fabric notebooks can read Key Vault secrets with notebookutils.credentials.getSecret using the identity running the notebook. The vault's access policy or RBAC must allow that identity. Session 3 covers rotation.",
    say: "Secrets live in Key Vault, rotated on a schedule, readable only by the pipeline identity.",
    tip: "Fetch the credential from a vault, not from code.",
    decode: { parts: [{ name: "Call", share: 100, fields: [
        f("Vault", "kv-data-prod", "Your team's vault.", true),
        f("Secret name", "mail-ingest-cert", "The certificate with its private key, stored as a secret.", true),
        f("Latency", "45 ms", "Usually small; cache it for the run.", true)
      ] }],
      raw: "pem = notebookutils.credentials.getSecret(\"https://kv-data-prod.vault.azure.net/\", \"mail-ingest-cert\")" } });

  S.push({ n: 5, from: "vault", to: "app", type: "resp", ms: 5, info: "Certificate returned (PEM)",
    caption: "Key Vault returns the certificate and private key to the running notebook, in memory only.",
    why: "The notebook now has what it needs to prove it is mail-ingest, without a human signing in.",
    deep: "Never print or log the PEM. Treat it like a password: anyone holding it can act as the app with every permission the app has.",
    say: "Credentials stay in memory, never in logs or outputs.",
    tip: "The key arrives, in memory only.",
    decode: { parts: [{ name: "Response", share: 100, fields: [
        f("Format", "PEM", "Text form of the certificate plus private key."),
        f("Thumbprint", "A1B2…9F", "Identifies which certificate this is. MSAL needs it.", true)
      ] }],
      raw: "-----BEGIN PRIVATE KEY-----\n(redacted)\n-----END PRIVATE KEY-----" } });

  S.push({ n: 6, from: "app", to: "entra", type: "req", ms: 180, info: "POST /oauth2/v2.0/token · client_credentials",
    caption: "MSAL signs a short assertion with the private key and asks Entra ID for a token for Microsoft Graph.",
    why: "Graph never sees your certificate. It only trusts tokens issued by Entra ID, so every run starts by getting one.",
    deep: "Client credentials flow: grant_type=client_credentials, scope=https://graph.microsoft.com/.default, client_assertion (a JWT signed with your key). The .default scope means \"whatever application permissions an admin has granted\". There is no user and no consent screen in this flow.",
    say: "App-only uses the client credentials grant with the .default scope. Consent has to exist before this call; the flow cannot ask for it.",
    tip: "Trade the certificate for a Graph access token.",
    decode: { parts: [{ name: "Endpoint", share: 30, fields: [
        f("URL", "login.microsoftonline.com/{tenant}/oauth2/v2.0/token", "Your tenant's token endpoint.")
      ] }, { name: "Body", share: 70, fields: [
        f("grant_type", "client_credentials", "App-only: the app acts as itself."),
        f("client_id", "1b7c…e42a", "The app registration's ID.", true),
        f("scope", "https://graph.microsoft.com/.default", "Ask for every application permission already granted for Graph."),
        f("client_assertion", "eyJhbGciOi… (signed)", "Proof of identity signed with the private key.", true)
      ] }],
      raw: "app = msal.ConfidentialClientApplication(client_id, authority=f\"https://login.microsoftonline.com/{tenant}\",\n    client_credential={\"private_key\": pem, \"thumbprint\": thumb})\ntok = app.acquire_token_for_client(scopes=[\"https://graph.microsoft.com/.default\"])" } });

  S.push({ n: 7, from: "entra", to: "app", type: "resp", ms: 20, info: "200 access_token (JWT), expires_in 3599",
    caption: "Entra ID returns a signed bearer token that is valid for about an hour.",
    why: "The token is the badge for every Graph call in this run. When it expires, MSAL gets a new one; you never store it.",
    deep: "The token is a JWT: header, claims, signature. Claims include aud (https://graph.microsoft.com), tid (tenant), appid, and roles for application permissions granted in Entra ID. Exchange also checks its own RBAC for Applications assignments when the call arrives, so the mailbox scope is enforced at call time, not only by what the token says.",
    say: "I'd decode the token at jwt.ms when debugging: wrong aud or missing roles explains most 401 and 403 errors.",
    tip: "A one-hour badge for Graph.",
    decode: { parts: [{ name: "Token claims", share: 70, fields: [
        f("aud", "https://graph.microsoft.com", "Who the token is for. A token for Outlook or another API will be rejected by Graph."),
        f("appid", "1b7c…e42a", "The app, not a user.", true),
        f("roles", "[\"Mail.Read\"] or none", "Present if the permission was granted in Entra ID. With an RBAC-only grant, Exchange checks the role at call time.", true),
        f("exp", "+3599 s", "About an hour. Typical lifetimes vary, so let MSAL handle it.", true)
      ] }, { name: "Response", share: 30, fields: [
        f("token_type", "Bearer", "Send as Authorization: Bearer <token>.")
      ] }],
      raw: "{\n  \"token_type\": \"Bearer\",\n  \"expires_in\": 3599,\n  \"access_token\": \"eyJ0eXAiOiJKV1Qi…\"\n}" } });

  S.push({ n: 8, from: "app", to: "graph", type: "req", ms: 40, info: "GET inbox messages ($filter, $select, $top=50)",
    caption: "The notebook asks Graph for inbox messages from the vendor received since the last run, only the columns it needs.",
    why: "$filter and $select keep the response small and fast; asking for everything wastes your 10,000-request budget and bandwidth.",
    deep: "App-only calls must name the mailbox (/users/{id or address}); /me only works with a signed-in user. $top sets page size; Graph returns @odata.nextLink when more pages exist. Session 2 covers filters, ordering and paging in Graph Explorer and Postman.",
    say: "I filter on receivedDateTime greater than my last watermark and select only the fields I land.",
    tip: "List new messages, small and filtered.",
    decode: { parts: [{ name: "Path", share: 40, fields: [
        f("Mailbox", "/users/reports@contoso.com", "App-only needs an explicit mailbox.", true),
        f("Folder", "/mailFolders/inbox/messages", "Only the inbox, not Sent or Deleted.")
      ] }, { name: "Query", share: 60, fields: [
        f("$filter", "receivedDateTime ge 2026-11-18T00:10:00Z and hasAttachments eq true", "Only new mail with attachments.", true),
        f("$select", "id,subject,from,receivedDateTime", "Only the columns you store."),
        f("$top", "50", "Page size. More pages arrive via @odata.nextLink.")
      ] }],
      raw: "GET https://graph.microsoft.com/v1.0/users/reports@contoso.com/mailFolders/inbox/messages\n  ?$filter=receivedDateTime ge 2026-11-18T00:10:00Z and hasAttachments eq true\n  &$select=id,subject,from,receivedDateTime&$top=50\nAuthorization: Bearer eyJ0eXAi…" } });

  S.push({ n: 9, from: "graph", to: "exo", type: "req", ms: 120, info: "Graph forwards to the Outlook service",
    caption: "Graph validates the token and passes the request to Exchange Online, the service that owns the mailbox.",
    why: "Graph is one front door for many services. Mail requests are served by Exchange, and Exchange's limits and permissions apply.",
    deep: "The Outlook service applies limits per app per mailbox: 10,000 requests per 10 minutes, 4 concurrent requests, 150 MB of uploads per 5 minutes. Busy one mailbox and other mailboxes are unaffected.",
    say: "Throttling is per app and mailbox, so parallelism across mailboxes is fine, within one mailbox it is capped at 4.",
    tip: "Graph hands the request to Exchange.",
    decode: { parts: [{ name: "Checks", share: 100, fields: [
        f("Token valid", "signature, aud, exp", "Rejected here with 401 if wrong."),
        f("Limit bucket", "app mail-ingest × reports@", "Throttling is counted per app per mailbox.")
      ] }],
      raw: "x-ms-throttle-scope: (shown only when throttling)\nrequest-id: 7f3c…" } });

  S.push({ n: 10, from: "exo", to: "graph", type: "hit", ms: 60, info: "RBAC check: reports@ in scope ✓",
    caption: "Exchange checks its role assignments: mail-ingest has Application Mail.Read and reports@ is inside the scope, so the read is allowed.",
    why: "This is where least privilege is enforced. The same call for ceo@contoso.com would get 403.",
    deep: "Exchange evaluates the union of Entra grants and RBAC for Applications grants. With only the scoped role, out-of-scope mailboxes return ErrorAccessDenied (403).",
    say: "I'd prove the scope works with a negative test: one call to a mailbox that must fail.",
    tip: "Exchange confirms this mailbox is allowed.",
    decode: { parts: [{ name: "Evaluation", share: 100, fields: [
        f("Role", "Application Mail.Read", "Found for this service principal."),
        f("Scope match", "reports@contoso.com ∈ mail-ingest-scope", "Allowed."),
        f("Out of scope", "ceo@contoso.com → 403", "What a negative test should show.", true)
      ] }],
      raw: "Test-ServicePrincipalAuthorization -Identity mail-ingest -Resource reports@contoso.com\nRoleName: Application Mail.Read  InScope: True" } });

  S.push({ n: 11, from: "graph", to: "app", type: "resp", ms: 90, info: "200 OK · value[3] · no nextLink",
    caption: "Graph returns three new messages as JSON. No nextLink means there are no more pages.",
    why: "Each item carries an id you use to fetch attachments, and a receivedDateTime you save as the next watermark.",
    deep: "Always loop while @odata.nextLink exists; a page can be smaller than $top even when more remain. Message ids can change if a message moves folders, so store immutable ids (Prefer: IdType=\"ImmutableId\") if you need stable keys. Session 5 replaces the watermark with delta queries.",
    say: "I always follow nextLink until it is absent; I never assume one page.",
    tip: "Three messages back, one page.",
    decode: { parts: [{ name: "Body", share: 100, fields: [
        f("value", "3 items", "The messages.", true),
        f("value[0].id", "AAMkAGI2…", "Use this to fetch attachments.", true),
        f("value[0].from", "sales@vendor.example", "Check the sender before trusting the file.", true),
        f("@odata.nextLink", "(absent)", "No more pages.")
      ] }],
      raw: "{\n  \"value\": [\n    { \"id\": \"AAMkAGI2…\", \"subject\": \"Daily sales 2026-11-19\",\n      \"from\": {\"emailAddress\": {\"address\": \"sales@vendor.example\"}},\n      \"receivedDateTime\": \"2026-11-19T00:10:04Z\" }, …\n  ]\n}" } });

  S.push({ n: 12, from: "app", to: "graph", type: "req", ms: 60, info: "GET attachment bytes ($value)",
    caption: "For each message the notebook downloads the attachment's raw bytes.",
    why: "$value returns the file itself instead of base64 inside JSON, which is smaller and simpler for large files.",
    deep: "List /attachments first to get ids, names, sizes and types; then fetch $value. Reading large attachments is a plain download. Uploading files over 3 MB (when you send or create mail) needs an upload session, up to 150 MB. Keep downloads to 4 at a time per mailbox.",
    say: "Two calls per attachment: list for metadata, $value for bytes, with at most 4 in flight per mailbox.",
    tip: "Download the CSV bytes.",
    decode: { parts: [{ name: "Request", share: 100, fields: [
        f("Path", "/users/reports@/messages/{id}/attachments/{aid}/$value", "Raw content of one file attachment."),
        f("Size", "2.4 MB", "Graph streams it back.", true)
      ] }],
      raw: "GET https://graph.microsoft.com/v1.0/users/reports@contoso.com/messages/AAMkAGI2…/attachments/AAMkAGI2…=/$value\nAuthorization: Bearer eyJ0eXAi…" } });

  S.push({ n: 13, from: "graph", to: "app", type: "resp", ms: 900, info: "200 OK · text/csv · 2.4 MB",
    caption: "Graph streams the CSV back to the notebook.",
    why: "Download time grows with file size, which is why attachments dominate run time, not the message list.",
    deep: "Check content type and size before parsing. Hash the bytes so you can detect a resent identical file.",
    say: "I hash every file so a duplicate send does not double-count rows.",
    tip: "The file arrives.",
    decode: { parts: [{ name: "Response", share: 100, fields: [
        f("Content-Type", "text/csv", "What the sender said it is. Validate anyway.", true),
        f("Content-Length", "2,516,582", "Bytes.", true),
        f("SHA-256", "9e1f…", "Your own dedupe key.", true)
      ] }],
      raw: "HTTP/1.1 200 OK\nContent-Type: text/csv\nContent-Length: 2516582\n\nregion,date,revenue\nEMEA,2026-11-18,48211.50\n…" } });

  S.push({ n: 14, from: "app", to: "lake", type: "write", ms: 1400, info: "Write raw file + 3 rows to Lakehouse",
    caption: "The notebook saves the raw CSV under Files/raw/mail/ and appends one row per message to a Delta table.",
    why: "Keep the raw file for replay and audit; the table gives analysts something to query and join.",
    deep: "Store message id, sender, received time, attachment name, file hash, file path and load time. Make the load idempotent: merge on message id plus attachment id so a rerun does not duplicate rows.",
    say: "Bronze keeps raw files plus a message log; silver parses the CSV; reruns are safe because I merge on ids.",
    tip: "Land the file and a row per message.",
    decode: { parts: [{ name: "Row", share: 100, fields: [
        f("message_id", "AAMkAGI2…", "Merge key part 1.", true),
        f("attachment_id", "AAMkAGI2…=", "Merge key part 2.", true),
        f("received_utc", "2026-11-19 00:10:04", "UTC, convert later.", true),
        f("file_path", "Files/raw/mail/2026/11/19/Daily_Sales.csv", "Where the bytes are.", true)
      ] }],
      raw: "MERGE INTO bronze.mail_messages t USING new_rows s\nON t.message_id = s.message_id AND t.attachment_id = s.attachment_id\nWHEN NOT MATCHED THEN INSERT *" } });

  S.push({ n: 15, from: "app", to: "lake", type: "write", ms: 30, info: "Save watermark (last received time)",
    caption: "Finally the notebook saves the newest receivedDateTime so tomorrow's run starts from there.",
    why: "Without a watermark every run rereads the whole inbox: slower, more throttling, and duplicates.",
    deep: "A timestamp watermark is simple but can miss mail that arrives late or is moved into the folder. Delta queries (Session 5) give Graph's own change token instead, and change notifications can wake the pipeline when mail arrives.",
    say: "Watermark for v1; delta query when correctness matters.",
    tip: "Remember where this run stopped.",
    decode: { parts: [{ name: "State", share: 100, fields: [
        f("last_received_utc", "2026-11-19T00:10:04Z", "Start point for the next run.", true)
      ] }],
      raw: "spark.sql(\"UPDATE ctl.watermarks SET value='2026-11-19T00:10:04Z' WHERE source='reports_mailbox'\")" } });
})();
