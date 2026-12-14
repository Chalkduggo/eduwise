/* ===== Session 1.4 Identity and security (one file) ===== */
(function () {
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  function fd(raw, k, v, note) { return { parts: [{ name: "Failure", share: 100, fields: [f(k, v, note, true)] }], raw: raw }; }
  var NIGHT = 22800000;   /* 02:15:00 */
  var MORN = 47700000;    /* 09:10:00 */
  var REVIEW = 50700000;  /* 10:00:00 */

  var M = window.COURSE.modules.s4 = {
    id: "s4",
    label: "Session 1.4",
    duration: "about 45 minutes plus a 35-minute lab",
    title: "Identity and security",
    subtitle: "Who is calling, what may they do, and where is the secret?",
    scenario: "Two callers touch the same data lake. At 02:15 the export VM from Session 1.3 signs in as itself with a managed identity, reads a partner API key from Key Vault and writes raw play events to bronze. At 09:10 a contractor analyst signs in with a password and MFA and reads the gold dashboard tables, then tries bronze, which holds viewer-level data, and is refused. At 10:00 the cloud engineer activates a time-limited admin role for an access review. Every decision is logged.",
    fits: "Session 4 of 6 in Part 1. It explains the 'az login --identity' line from Session 1.3 and sits on top of the private network from 1.2: network rules decide who can reach a service, identity decides who may use it. Part 2 Session 2.2 (Entra ID, RBAC, managed identities) and 2.5 (Key Vault) go deep on Azure; Part 3 Session 3.1 (IAM, roles, STS) does the same on AWS. The Application Security Explorer owns app-level attacks; here we stay with cloud identity and access.",
    whyDefault: "Most real cloud breaches are not clever exploits. They are leaked keys, over-broad roles, accounts without MFA and secrets in code. Following two callers, one human and one workload, shows every control that stops those.",
    goal: [
      "Explain authentication vs authorisation and trace both for a human and for a workload",
      "Choose the right identity type: user, group, service principal, managed identity (Azure) or IAM user, role, instance profile (AWS)",
      "Grant least privilege with role-based access at the right scope, and explain control plane vs data plane",
      "Keep secrets out of code with managed identities and Key Vault or Secrets Manager, and say why account keys are dangerous"
    ],
    essential: [
      ["Essential", "AuthN (who are you) vs AuthZ (what may you do); MFA for every human"],
      ["Essential", "Identities: users, groups, service principals, managed identities; on AWS IAM users, roles, STS"],
      ["Essential", "RBAC: role + identity + scope; least privilege; assign to groups, not people"],
      ["Essential", "Control plane (manage the resource) vs data plane (read the data): Owner is not Storage Blob Data Reader"],
      ["Essential", "Secrets: prefer identities; else Key Vault / Secrets Manager; never in Git; disable account keys"],
      ["Good to know", "Tokens (JWT), lifetimes, conditional access, PIM just-in-time roles, access reviews"],
      ["Good to know", "Encryption at rest and in transit, customer-managed keys, audit logs"],
      ["Optional now", "Federation (SAML/OIDC) details, workload identity federation for GitHub Actions, ABAC conditions"]
    ],
    recall: [
      { q: "Recall 1.1: in Microsoft Fabric (SaaS), what is still yours?",
        options: ["Patching Spark", "Data, identities and access, such as who sees a report", "Nothing"], answer: 1,
        explain: "Data, identities and access are the customer's in every service model. Today is all about that row." },
      { q: "Recall 1.2: the lake has a private endpoint and public access off. Does that alone decide who can read bronze?",
        options: ["Yes, network rules are enough", "No, anyone on the network still needs an identity with a data role", "Yes, if the NSG is strict"], answer: 1,
        explain: "Network controls decide who can reach the service. Identity and roles decide who may read what. You need both layers." },
      { q: "Recall 1.3: how did run.sh sign in to upload to the lake?",
        options: ["With a storage account key in the script", "az login --identity, the VM's managed identity", "With Ananya's password"], answer: 1,
        explain: "The managed identity gives the VM tokens without any stored secret. Today you see where those tokens come from and what they are allowed to do." }
    ],
    preCheck: [
      { q: "Typing your password and approving the MFA prompt is...",
        options: ["Authentication", "Authorisation", "Encryption"], answer: 0,
        explain: "Authentication proves who you are. Authorisation, which happens next, decides what you may do." },
      { q: "An analyst needs to read dashboard tables in one container. Which grant is least privilege?",
        options: ["Owner on the subscription", "Storage Blob Data Reader on that one container", "Contributor on the storage account"], answer: 1,
        explain: "The smallest role (read data) at the smallest scope (one container). Owner and Contributor manage resources and are far too broad." },
      { q: "Where should a pipeline's database password live?",
        options: ["In the Git repo, in a config file", "Nowhere, if the pipeline can use a managed identity; otherwise in Key Vault", "In the pipeline's description field"], answer: 1,
        explain: "Best is no secret at all (identity-based access). If a secret is unavoidable, a vault with access control, logging and rotation." }
    ],
    analogy: {
      text: "Think of a TV studio. At the gate, security checks your ID and a code sent to your phone: that is authentication, and you get a visitor badge that expires tonight (a token). Inside, each door has a list: badge type 'editor' may enter the edit suite, 'guest' may enter the canteen. That is authorisation, by role and by room (scope). The studio's own delivery van has a permanent company pass built into it, so the driver never carries a key (managed identity). The safe with the sponsor contracts (Key Vault) opens only for specific badges and records every opening. A master key that opens every door and never expires is the storage account key: if it is lost, the locks are meaningless.",
      breaksWhen: "A real guard notices a stranger with a stolen badge. In the cloud, a valid token or key is accepted from anywhere unless you add conditions (location, device, private network), so short lifetimes, MFA and conditional access matter more than in a building."
    },
    overview: {
      simple: "Every request to a cloud service answers two questions. Who are you (authentication: password and MFA for people, a managed identity or role for programs)? And what may you do (authorisation: a role like 'Storage Blob Data Reader' granted to you at a scope like one container)? Give each person and program only what it needs. Programs should sign in as themselves without stored passwords. Any unavoidable secret goes in a vault, never in code.",
      detailed: "Azure identities live in a Microsoft Entra ID tenant: users, groups, service principals (an app's identity) and managed identities (a service principal whose credentials Azure manages and rotates). After sign-in, Entra issues an OAuth 2.0 access token (a signed JWT) with claims such as the object id and audience, typically valid around an hour. Azure RBAC grants role definitions (sets of allowed actions and data actions) to a principal at a scope: management group, subscription, resource group, resource, or for storage a container. Control-plane roles (Owner, Contributor, Reader) manage resources; data-plane roles (Storage Blob Data Reader, Key Vault Secrets User) access the contents. Storage account keys and SAS tokens bypass RBAC entirely, which is why you disable shared-key access. On AWS the same ideas are IAM users, groups, roles, JSON policies and STS temporary credentials (Part 3 Session 3.1).",
      interview: "I separate authentication and authorisation. For people: single sign-on with MFA and conditional access, access through groups, admin roles only just in time through PIM, and regular access reviews. For workloads: managed identities on Azure or roles on AWS, so there are no long-lived secrets; where a third-party secret is unavoidable it lives in Key Vault or Secrets Manager with rotation. I grant the smallest built-in role at the smallest scope, remember that control-plane Owner is not data access, disable storage account keys so RBAC cannot be bypassed, and keep sign-in, activity and data-access logs flowing to a central workspace."
    },
    tradeoffs: [
      "Managed identity vs service principal with a secret: no secret to leak or rotate vs works outside Azure (but prefer federated credentials there)",
      "Built-in roles vs custom roles: well understood and maintained vs exactly the actions you need, at the cost of upkeep",
      "Broad scope (subscription) vs narrow scope (container): fewer assignments vs smaller blast radius",
      "Standing admin access vs just-in-time (PIM): convenience vs a much smaller window for misuse",
      "Account keys / SAS vs Entra ID auth: works with every old tool vs per-identity access, auditing and revocation"
    ],
    facts: {
      problem: "Every API call must be tied to a known identity and allowed only what it needs, without secrets lying around in code, chats and laptops.",
      useWhen: "Always. Every resource you create in Parts 2 and 3 starts with 'which identity, which role, which scope'.",
      avoidWhen: "Avoid shared accounts, account keys, long-lived access keys, Owner for convenience, and secrets in Git or pipeline variables in plain text.",
      numbers: "E.G. Entra access token ~60 to 90 min · AWS STS session 1 h default (15 min to 12 h) · Key Vault: 4,000 secret transactions per 10 s per vault (cache secrets) · role assignment propagation up to ~10 min · storage account key: valid until rotated.",
      tools: "Microsoft Entra ID, Azure RBAC, managed identities, PIM, Conditional Access, Key Vault, Defender for Cloud; AWS IAM, IAM Identity Center, STS, Secrets Manager, KMS, IAM Access Analyzer, CloudTrail.",
      failsHow: "Keys committed to Git, Owner given to contractors, no MFA on old accounts, roles assigned to individuals and never removed, workload missing a data-plane role, secrets fetched on every request and throttled.",
      azure: "Entra ID users/groups, service principals, managed identities (system- or user-assigned), RBAC role assignments, PIM, Key Vault, Activity Log and sign-in logs.",
      aws: "IAM Identity Center users/groups, IAM roles + STS, instance profiles and task roles, IAM policies, Secrets Manager / SSM Parameter Store, KMS, CloudTrail."
    },
    layers: { people: ["analyst", "eng", "x"], net: [], compute: ["vm", "idp", "rbac"], data: ["lake", "kv", "log"] },
    seqOrder: ["x", "analyst", "eng", "idp", "rbac", "vm", "kv", "lake", "log"],
    zones: [
      { id: "tenant", x: 196, y: 30, w: 150, h: 230, label: "ENTRA ID TENANT", cls: "region" },
      { id: "sub", x: 364, y: 30, w: 500, h: 480, label: "SUBSCRIPTION sub-data-prod · RG rg-events-prod", cls: "region" },
      { id: "net", x: 600, y: 60, w: 250, h: 430, label: "PRIVATE NETWORK (SESSION 1.2)", cls: "az" }
    ],
    nodes: [
      { id: "analyst", kind: "person", label: "Contractor analyst", short: "Analyst", sub: "ravi@partner (guest)", x: 76, y: 120 },
      { id: "x", kind: "person", label: "Unknown caller", short: "Unknown", sub: "anywhere on the internet", x: 76, y: 290 },
      { id: "eng", kind: "laptop", label: "Cloud engineer", short: "Engineer", sub: "ananya@streamco.in", x: 76, y: 410 },
      { id: "idp", kind: "group", label: "Entra ID", short: "Entra ID", sub: "sign-in · MFA · tokens", x: 270, y: 150 },
      { id: "rbac", kind: "scale", label: "Azure RBAC", short: "RBAC", sub: "role + identity + scope", x: 470, y: 160 },
      { id: "log", kind: "tray", label: "Logs", short: "Logs", sub: "sign-in · activity · storage", x: 470, y: 420 },
      { id: "vm", kind: "fleet", label: "Export VM", short: "vm-ingest-01", sub: "managed identity id-ingest", x: 680, y: 420 },
      { id: "kv", kind: "chip", label: "Key Vault", short: "Key Vault", sub: "kv-events-prod", x: 800, y: 300 },
      { id: "lake", kind: "lake", label: "Data lake", short: "Lake", sub: "bronze (PII) · gold", x: 720, y: 150 }
    ],
    links: [
      { from: "analyst", to: "idp" }, { from: "x", to: "idp" }, { from: "eng", to: "rbac" }, { from: "vm", to: "idp" }, { from: "vm", to: "kv" },
      { from: "vm", to: "lake" }, { from: "analyst", to: "lake" }, { from: "lake", to: "rbac" }, { from: "lake", to: "log" }, { from: "rbac", to: "log" }
    ],
    infoAt: [14, 505],
    load: { min: 50, max: 40000, start: 50, unit: "storage requests/s" },
    loadModel: function (r, f) {
      var lakeCap = 20000, kvCap = 400, fetchEvery = f.id === "kvrole" ? null : 1 / 200;
      var use = { lake: r / lakeCap, kv: fetchEvery == null ? null : (r * fetchEvery) / kvCap, idp: 0.02 + r / 2000000 };
      var ok = f.id === "none" && use.lake < 1;
      return { use: use, ok: ok,
        line1: r.toLocaleString("en-IN") + " REQUESTS/S TO STORAGE · EVERY ONE AUTHORISED",
        line2: f.id === "kvrole" ? "Key Vault refuses the VM: export fails until the role is granted" :
          use.lake >= 1 ? "Above ~20k requests/s one storage account throttles (E.G. target) · spread load" :
          "Secret cached (1 fetch per 200 calls) · per-call fetches would hit Key Vault's ~400/s limit" };
    },
    steps: []
  };
  var S = M.steps;

  S.push({ n: 1, from: "vm", to: "idp", type: "req", at: NIGHT, ms: 40, info: "GET 169.254.169.254/metadata/identity/oauth2/token",
    caption: "02:15. run.sh calls 'az login --identity'. Under the hood the VM asks a special local address, the instance metadata service, for a token. No password or key is sent.",
    why: "The VM proves who it is because Azure knows which VM is asking. Nothing secret exists on the disk to steal.",
    deep: "169.254.169.254 is a link-local address reachable only from inside the VM. Azure checks which VM the request came from and asks Entra ID for a token for that VM's managed identity (here a user-assigned identity, id-ingest, so it survives VM rebuilds). AWS works the same way: the instance profile's role credentials come from IMDS at the same address.",
    say: "Workloads authenticate with managed identities or roles, so there are no long-lived secrets in code, images or pipelines.",
    tip: "The VM signs in as itself.",
    decode: { parts: [{ name: "Request", share: 100, fields: [
      f("Endpoint", "http://169.254.169.254/metadata/identity/oauth2/token", "Instance metadata service, only reachable from the VM.", true),
      f("resource", "https://storage.azure.com/", "Which service the token is for (the audience).", true),
      f("Header", "Metadata: true", "Prevents some request-forgery attacks.", true),
      f("Secret sent", "none", "That is the whole point.")
    ] }], raw: "curl -s -H 'Metadata: true' \\\n 'http://169.254.169.254/metadata/identity/oauth2/token?api-version=2018-02-01&resource=https://storage.azure.com/&client_id=<id-ingest>'" } });

  S.push({ n: 2, from: "idp", to: "vm", type: "resp", ms: 30, info: "access_token (JWT) · aud storage · expires ~24 h, cached",
    caption: "Entra ID returns a signed access token. The VM attaches it to every storage request until it expires.",
    why: "A token is a short-lived, signed statement: 'this caller is id-ingest'. Services check the signature, not a password.",
    deep: "Tokens for managed identities are cached and refreshed by the platform (lifetimes are long, often up to a day); tokens for users are usually around an hour. A JWT has three parts: header, payload with claims (oid = object id, aud = audience, exp = expiry), and a signature. Anyone holding a token can use it until it expires, so tokens must never be logged.",
    say: "I treat tokens like passwords with an expiry: never logged, never pasted, and as short-lived as practical.",
    tip: "A signed, expiring badge.",
    decode: { parts: [{ name: "Token claims (trimmed)", share: 100, fields: [
      f("oid", "4c1e…d09 (id-ingest)", "The identity's object id. Roles are granted to this.", true), f("aud", "https://storage.azure.com", "Only storage accepts this token.", true), f("iss", "https://sts.windows.net/<tenant>/", "Issued by your tenant.", true), f("exp", "~24 h later", "Managed identity tokens are cached; user tokens ~1 h.", true)
    ] }], raw: "{\n  \"aud\": \"https://storage.azure.com\",\n  \"iss\": \"https://sts.windows.net/72f9…/\",\n  \"oid\": \"4c1e…d09\",\n  \"xms_mirid\": \"/subscriptions/…/userAssignedIdentities/id-ingest\",\n  \"exp\": 1763690100\n}" } });

  S.push({ n: 3, from: "vm", to: "kv", type: "req", ms: 60, info: "GET secret ads-partner-api-key (role: Key Vault Secrets User)",
    caption: "The export also calls an ad partner's API, which only accepts an API key. The script fetches that key from Key Vault, using the same managed identity.",
    why: "Some secrets cannot be avoided (third parties). The vault keeps them out of code, controls who reads them and logs every read.",
    deep: "The vault uses the RBAC permission model: id-ingest has 'Key Vault Secrets User' on this one vault, which allows reading secret values and nothing else. Soft delete and purge protection stop accidental or malicious deletion. Secrets have versions, so rotation does not break callers that ask for the latest version. Cache the value in memory for minutes: vaults throttle heavy callers.",
    say: "Unavoidable secrets live in Key Vault or Secrets Manager, read by the workload's identity, cached briefly, and rotated on a schedule.",
    tip: "The one unavoidable secret lives in a vault.",
    decode: { parts: [{ name: "Read", share: 100, fields: [
      f("Caller", "id-ingest", "Same identity as step 1.", true), f("Role", "Key Vault Secrets User @ kv-events-prod", "Read secrets only. Cannot change or delete.", true), f("Version", "latest (3)", "Rotated 41 days ago.", true), f("Logged", "yes", "Every read appears in the vault's diagnostic logs.", true)
    ] }], raw: "$ az keyvault secret show --vault-name kv-events-prod -n ads-partner-api-key --query value -o tsv\n(value not shown)" } });

  S.push({ n: 4, from: "vm", to: "lake", type: "write", ms: 9000, info: "PUT bronze/play_events/… Bearer token (Storage Blob Data Contributor @ bronze)",
    caption: "The VM uploads the night's files to the bronze container, presenting its token. Storage checks RBAC: id-ingest has Storage Blob Data Contributor on the bronze container only.",
    why: "The writer can write raw data and nothing else: it cannot read gold, delete the account or change settings.",
    deep: "The role is a data-plane role (it contains 'dataActions' like blobs/write). The scope is the container, the narrowest scope storage supports for RBAC. The request also had to come through the private endpoint (Session 1.2). Two layers, both required.",
    say: "Each workload gets one data role at the narrowest scope it needs: here write to bronze, nothing else.",
    tip: "Write access to one container only.",
    decode: { parts: [{ name: "Authorisation", share: 100, fields: [
      f("Who", "id-ingest", "", true), f("Role", "Storage Blob Data Contributor", "Read, write, delete blobs.", true), f("Scope", ".../blobServices/default/containers/bronze", "Not gold, not the account.", true), f("Network", "via private endpoint", "Session 1.2.", true)
    ] }], raw: "PUT https://stevents.blob.core.windows.net/bronze/play_events/date=2026-11-19/part-0000.parquet\nAuthorization: Bearer eyJ0eXAiOi…\nx-ms-version: 2024-11-04\n→ 201 Created" } });

  S.push({ n: 5, from: "lake", to: "log", type: "write", ms: 200, info: "StorageWrite · AuthenticationType OAuth · id-ingest",
    caption: "Storage logs the write: who, what, when, how they authenticated. These logs flow to a Log Analytics workspace.",
    why: "If something goes wrong, you need to prove who did what. 'OAuth' with an identity is traceable; 'AccountKey' would only say 'someone with the key'.",
    deep: "Three log families matter: sign-in logs (Entra ID: who signed in, MFA, location), activity log (control plane: who created, changed or deleted resources, or assigned roles) and resource logs (data plane: who read or wrote blobs, secrets). Resource logs must be switched on with diagnostic settings; they are not on by default.",
    say: "I enable diagnostic settings for storage and Key Vault on day one; data-plane logs are off by default and you only miss them after an incident.",
    tip: "Every access leaves a record.",
    decode: { parts: [{ name: "Log row", share: 100, fields: [f("OperationName", "PutBlob", "", true), f("AuthenticationType", "OAuth", "Identity-based, not a key.", true), f("RequesterObjectId", "4c1e…d09", "id-ingest.", true), f("StatusCode", "201", "", true)] }],
      raw: "StorageBlobLogs\n| where OperationName == 'PutBlob' and TimeGenerated > ago(1h)\n| project TimeGenerated, AuthenticationType, RequesterObjectId, Uri, StatusCode" } });

  S.push({ n: 6, from: "analyst", to: "idp", type: "req", at: MORN, ms: 6000, info: "Sign in: password + MFA push · conditional access",
    caption: "09:10. Ravi, a contractor analyst invited as a guest, signs in. Password, then an MFA prompt on his phone. Conditional access also checks: allowed country, not a risky sign-in.",
    why: "MFA blocks the vast majority of password attacks. Conditional access adds context: where, which device, how risky.",
    deep: "Guests from a partner company sign in with their own company's identity (B2B) and appear in your tenant as guest users, so when they leave the partner, their access to you dies too. Conditional access policies are if-then rules: if user is in 'Contractors' and app is Azure, then require MFA and block outside India.",
    say: "Every human has MFA and goes through conditional access; contractors are guests from their own tenant, so their lifecycle is managed at the source.",
    tip: "Prove who you are, twice.",
    decode: { parts: [{ name: "Sign-in", share: 100, fields: [
      f("User", "ravi@partner.example (guest)", "B2B guest.", true), f("Factors", "password + Authenticator push", "", true), f("Conditional access", "Contractors-MFA-India: passed", "", true), f("Risk", "low", "Identity protection signals.", true)
    ] }], raw: "SigninLogs | where UserPrincipalName startswith 'ravi'\nResult: Success · MFA: satisfied by claim in token · CA: Contractors-MFA-India (success)\nLocation: Bengaluru, IN · Client: Power BI Desktop / Azure Storage Explorer" } });

  S.push({ n: 7, from: "idp", to: "analyst", type: "resp", ms: 200, info: "Access token · aud storage · ~75 min",
    caption: "Ravi's tool receives a token for storage, valid for about an hour, refreshed silently while his session is valid.",
    why: "Short lifetimes limit damage if a token leaks.",
    deep: "Tools like Storage Explorer, Power BI or the az CLI keep a refresh token and ask for new access tokens in the background. Revoking a user's sessions or disabling the account stops new tokens; existing access tokens may live until they expire.",
    say: "Disabling an account stops new tokens; I also revoke sessions when someone leaves in a hurry.",
    tip: "A short-lived badge for a human.",
    decode: { parts: [{ name: "Token", share: 100, fields: [f("oid", "9a2b… (Ravi)", "", true), f("aud", "https://storage.azure.com", "", true), f("Lifetime", "~60 to 90 min", "", true)] }], raw: "{ \"oid\": \"9a2b…\", \"aud\": \"https://storage.azure.com\", \"amr\": [\"pwd\",\"mfa\"], \"exp\": … }" } });

  S.push({ n: 8, from: "analyst", to: "lake", type: "req", ms: 120, info: "GET gold/plays_by_title_hour/… Bearer token",
    caption: "Ravi opens the gold table of plays by title and hour.",
    why: "Gold holds aggregated, business-ready data with no viewer-level details. That is what a contractor analyst needs.",
    deep: "Requests arrive through the private network (Ravi uses a virtual desktop or VPN inside it) and carry his token.",
    say: "Analysts get gold; raw data with personal fields stays with the few people and pipelines who need it.",
    tip: "Asking for gold.",
    decode: { parts: [{ name: "Request", share: 100, fields: [f("Path", "gold/plays_by_title_hour/date=2026-11-19/", "", true), f("Identity", "Ravi (guest)", "", true)] }], raw: "GET https://stevents.dfs.core.windows.net/gold/plays_by_title_hour?resource=filesystem&recursive=true\nAuthorization: Bearer eyJ…" } });

  S.push({ n: 9, from: "lake", to: "rbac", type: "req", ms: 5, info: "Authorise: Ravi · blobs/read · scope gold",
    caption: "Storage asks: does any role assignment give this identity the 'read blobs' data action at this scope or above?",
    why: "This is authorisation. It happens on every request, not once per login.",
    deep: "Azure walks up the scope: container, storage account, resource group, subscription, management group. Any matching allow grants access; Azure deny assignments (rare, used by managed apps and blueprints) override. ABAC conditions can narrow further, for example only paths under gold/finance.",
    say: "RBAC evaluation is role plus identity plus scope, inherited downwards. I assign at the lowest scope that works.",
    tip: "Is there a role for this action here?",
    decode: { parts: [{ name: "Check", share: 100, fields: [f("Identity", "Ravi + his groups", "Roles assigned to the group 'grp-contractor-analysts' count.", true), f("Action", "Microsoft.Storage/.../blobs/read", "A data action.", true), f("Scope walked", "gold → stevents → rg → sub → MG", "", true)] }], raw: "principal: 9a2b… (member of grp-contractor-analysts)\ndataAction: Microsoft.Storage/storageAccounts/blobServices/containers/blobs/read\nscope: /subscriptions/…/storageAccounts/stevents/blobServices/default/containers/gold" } });

  S.push({ n: 10, from: "rbac", to: "lake", type: "resp", ms: 5, info: "Allow: Storage Blob Data Reader → grp-contractor-analysts @ gold",
    caption: "Allowed. The group grp-contractor-analysts has Storage Blob Data Reader on the gold container.",
    why: "The role was given to a group, not to Ravi. When his contract ends, removing him from the group removes all of it.",
    deep: "Assign roles to groups, manage people through group membership, and review membership regularly (access reviews). Individual assignments pile up and are forgotten.",
    say: "Roles go to groups; people join and leave groups. That keeps access reviewable.",
    tip: "Allowed by a group role.",
    decode: { parts: [{ name: "Matching assignment", share: 100, fields: [f("Role", "Storage Blob Data Reader", "Read only.", true), f("Principal", "grp-contractor-analysts", "", true), f("Scope", "container gold", "", true)] }], raw: "az role assignment list --scope $GOLD --query \"[].{role:roleDefinitionName, who:principalName}\" -o table\nRole                       Who\nStorage Blob Data Reader   grp-contractor-analysts" } });

  S.push({ n: 11, from: "lake", to: "analyst", type: "resp", ms: 400, info: "200 OK · 18 MB",
    caption: "The files come back. Ravi builds his report.",
    why: "Correct access is boring: it just works for the right people.",
    deep: "Downstream, Power BI or Fabric adds its own layer (workspace roles, row-level security) for report consumers; that is the SaaS part of your responsibility from Session 1.1.",
    say: "Identity flows end to end: storage RBAC for data, workspace roles and RLS for reports.",
    tip: "Data returned.",
    decode: { parts: [{ name: "Result", share: 100, fields: [f("Status", "200", "", true), f("Size", "18 MB", "", true)] }], raw: "200 OK\ncontent-length: 18874368" } });

  S.push({ n: 12, from: "analyst", to: "lake", type: "req", ms: 120, info: "GET bronze/play_events/… (raw, viewer-level)",
    caption: "Curious, Ravi tries the bronze container, which holds raw events with pseudonymous viewer keys and device details.",
    why: "This is where least privilege earns its keep.",
    deep: "Bronze can contain personal data. Under India's DPDP Act and GDPR-style rules, access must be limited to people with a purpose. The Data Privacy Explorer covers the law; here we enforce it with roles.",
    say: "Raw data with personal fields is restricted to pipelines and a small named group.",
    tip: "Asking for raw data.",
    predict: { question: "Ravi has Storage Blob Data Reader on the gold container only. What does he get from bronze?",
      options: ["The files, because he is signed in", "403 Forbidden, because no role covers bronze", "An empty list"], answer: 1,
      explain: "Authentication succeeded, but authorisation is checked per request and scope. No role assignment covers bronze for him or his groups, so storage returns 403 AuthorizationPermissionMismatch." },
    decode: { parts: [{ name: "Request", share: 100, fields: [f("Path", "bronze/play_events/", "", true), f("Identity", "Ravi", "", true)] }], raw: "GET https://stevents.dfs.core.windows.net/bronze?resource=filesystem\nAuthorization: Bearer eyJ…" } });

  S.push({ n: 13, from: "lake", to: "analyst", type: "resp", ms: 10, info: "403 AuthorizationPermissionMismatch",
    caption: "Refused. The attempt is logged with his identity.",
    why: "Signed in is not the same as allowed. Repeated 403s from one identity are worth an alert.",
    deep: "403 means 'I know who you are, and no'. 401 means 'I do not know who you are' (missing or expired token). Telling them apart speeds up every access ticket.",
    say: "401 is an authentication problem, 403 is an authorisation problem; that tells me whether to look at tokens or at role assignments.",
    tip: "Known, but not allowed.",
    decode: { parts: [{ name: "Response", share: 100, fields: [f("Status", "403", "Authorisation failed.", true), f("Code", "AuthorizationPermissionMismatch", "", true), f("401 instead?", "means no valid token", "")] }], raw: "HTTP/1.1 403 This request is not authorized to perform this operation using this permission.\nx-ms-error-code: AuthorizationPermissionMismatch" } });

  S.push({ n: 14, from: "eng", to: "rbac", type: "hit", at: REVIEW, ms: 2000, info: "PIM: activate Owner on rg-events-prod for 1 h (justification + MFA)",
    caption: "10:00. Ananya needs to change a role assignment. She has no standing admin rights; she activates Owner on the resource group for one hour through Privileged Identity Management, with a reason and MFA.",
    why: "Admin power that exists only when needed cannot be abused the rest of the time, by a person or by malware on their laptop.",
    deep: "PIM gives 'eligible' assignments that must be activated, optionally with approval, and expire automatically. Access reviews ask group owners every quarter to confirm who still needs access. On AWS, IAM Identity Center permission sets with short sessions play the same role.",
    say: "Nobody has standing Owner in production; admin roles are just-in-time through PIM with approval and expiry.",
    tip: "Admin rights, just in time.",
    decode: { parts: [{ name: "Activation", share: 100, fields: [f("Role", "Owner", "", true), f("Scope", "rg-events-prod", "Not the subscription.", true), f("Duration", "1 h", "", true), f("Justification", "CHG-2211 add data reader for new analyst group", "", true)] }], raw: "PIM › My roles › Eligible › Owner (rg-events-prod) › Activate\nDuration: 1 hour · Reason: CHG-2211 · MFA: completed\nStatus: Active until 11:00" } });

  S.push({ n: 15, from: "rbac", to: "log", type: "write", ms: 300, info: "Activity log: role activation + role assignment",
    caption: "The activation and every role change land in the activity log, which keeps a record that cannot be edited.",
    why: "Who granted what to whom, and when, is the first question in every security review.",
    deep: "Send activity logs, sign-in logs and Key Vault and storage logs to one Log Analytics workspace (and Sentinel if you have it). Alert on role assignments at subscription scope, on key listing (listKeys) and on MFA being disabled.",
    say: "I alert on high-risk control-plane events: Owner assignments, listKeys calls and policy changes.",
    tip: "Changes are logged too.",
    decode: { parts: [{ name: "Activity log", share: 100, fields: [f("Operation", "Microsoft.Authorization/roleAssignments/write", "", true), f("Caller", "ananya@streamco.in", "", true), f("Status", "Succeeded", "", true)] }], raw: "AzureActivity\n| where OperationNameValue == 'MICROSOFT.AUTHORIZATION/ROLEASSIGNMENTS/WRITE'\n| project TimeGenerated, Caller, Properties" } });

  M.failures = [
    { id: "none", label: "Healthy", note: "" },
    { id: "key", label: "Storage account key committed to Git",
      note: "Months ago someone pasted the storage connection string (with the account key) into a notebook and pushed it to a public GitHub repo.",
      fix: "Rotate both keys now, then disable shared-key access on the account so keys and key-based SAS stop working at all, and use identities everywhere. Turn on secret scanning in Git. Search the storage logs for AuthenticationType=AccountKey to see what was taken.",
      patch: {
        12: [{ n: "11b", from: "x", to: "lake", type: "fail", at: MORN + 600000, ms: 400, info: "SharedKey auth · list + read bronze · 200 OK",
          caption: "Someone who found the key reads bronze directly. No sign-in, no MFA, no RBAC check.",
          why: "Account keys are master keys: full read, write and delete on everything in the account, forever, until rotated. They bypass RBAC entirely.",
          tip: "A master key needs no identity.",
          decode: { parts: [{ name: "What the logs show", share: 100, fields: [
            f("AuthenticationType", "AccountKey", "Not OAuth. No identity is recorded.", true), f("Caller IP", "unknown, outside India", "", true), f("Data", "bronze/play_events (viewer-level)", "", true)
          ] }], raw: "StorageBlobLogs | where AuthenticationType == 'AccountKey'\nTimeGenerated        CallerIpAddress   OperationName  Uri\n2026-11-20 09:20:13  203.0.113.77      ListBlobs      …/bronze?restype=container\n2026-11-20 09:20:15  203.0.113.77      GetBlob        …/bronze/play_events/date=2026-11-19/part-0000.parquet" } }, {}]
      } },
    { id: "owner", label: "Contractor given Owner 'to save time'",
      note: "Instead of the reader role on gold, Ravi's group was given Owner on the subscription.",
      fix: "Remove the assignment, grant Storage Blob Data Reader on gold to the group, review all Owner assignments, and use PIM for anyone who truly needs admin. Disabling shared-key access also stops the listKeys route.",
      patch: {
        10: { info: "Owner @ subscription: listKeys allowed", caption: "Owner is a control-plane role. It does not directly grant data reads, but it allows listing the storage keys, and keys open everything.", why: "Owner can also grant itself any data role. Owner is effectively everything." },
        13: { type: "fail", info: "200 OK: bronze read with the account key", caption: "Ravi's tool, finding no data role, falls back to listing keys and reads bronze with the key. Viewer-level data is exposed to a contractor.", why: "Over-broad control-plane roles turn into data access." }
      } },
    { id: "nomfa", label: "Old test account without MFA",
      note: "test-ops@streamco.in was created two years ago, excluded from MFA 'temporarily', and still has Contributor on the resource group.",
      fix: "Block legacy authentication, require MFA for all users through conditional access with no permanent exclusions, delete unused accounts, and alert on sign-ins from new countries. Use access reviews to find stale accounts.",
      patch: {
        6: [{ n: "5b", from: "x", to: "idp", type: "fail", at: MORN - 1800000, ms: 4000, info: "Password spray: 'Streamco@2024' works for test-ops",
          caption: "An attacker tries a few common passwords against every account. One old account has a guessable password and no MFA.",
          why: "Password spray avoids lockouts by trying one password across many accounts. Only MFA reliably stops it.", tip: "No MFA, no protection.",
          decode: fd("SigninLogs | where ResultType == 0 and UserPrincipalName == 'test-ops@streamco.in'\nLocation: unknown (anonymiser) · MFA: not required (excluded) · CA: not applied", "Sign-in", "succeeded without MFA", "The account was excluded from the MFA policy.") }, {}]
      } },
    { id: "kvrole", label: "Workload missing its Key Vault role",
      note: "The VM was rebuilt with a new system-assigned identity. The Key Vault role was assigned to the old one.",
      fix: "Use a user-assigned managed identity that survives rebuilds, and assign roles to it in the same Terraform as the VM. Read the 403 message: it names the caller's object id, so compare it with the assignment.",
      patch: {
        3: { type: "fail", info: "403 Forbidden: caller is not authorized (Key Vault Secrets User missing)", caption: "Key Vault refuses: the new identity has no role on the vault.", why: "Common after rebuilds: system-assigned identities are new objects with new ids.",
          decode: fd("ERROR: (Forbidden) Caller is not authorized to perform action on resource.\nCaller: appid=…;oid=77ab…\nAction: 'Microsoft.KeyVault/vaults/secrets/getSecret/action'", "Caller oid", "77ab… (new)", "The role was on the old identity.") },
        4: null,
        5: { from: "vm", info: "Job failed at 02:15 · alert to on-call", type: "fail", caption: "set -e stops the script (Session 1.3) and the failure alert fires.", why: "Loud failure is good failure." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Sort into authentication or authorisation: (a) MFA push, (b) Storage Blob Data Reader on gold, (c) a token's signature check, (d) a 403 response, (e) a 401 response, (f) conditional access requiring a compliant device.",
      hint1: "Is it about proving who you are, or what you may do?", hint2: "Conditional access sits at sign-in.",
      solution: "AuthN: (a), (c), (e), (f). AuthZ: (b), (d). 401 = no valid identity; 403 = identity known, not allowed.",
      why: "Mixing these up is the most common confusion in access tickets and interviews." },
    { level: "Medium", task: "Design access for the lake: pipelines write bronze and silver, a Spark job reads bronze and writes silver and gold, analysts read gold, data engineers read everything, one admin group manages the account. Give identity type, role and scope for each.",
      hint1: "Data-plane roles for data, control-plane roles for management.", hint2: "Groups for people, managed identities for workloads.",
      solution: "Ingest VM: user-assigned managed identity, Storage Blob Data Contributor on bronze. Spark (Databricks access connector or Synapse workspace identity): Data Contributor on silver and gold, Data Reader on bronze. grp-analysts: Data Reader on gold. grp-data-engineers: Data Reader on the account (contributor in dev only). grp-platform-admins: eligible Owner on the resource group through PIM, no data role by default. Shared-key access disabled.",
      why: "This is the exact design question in data-platform interviews and in Part 2 Session 2.2." },
    { level: "Hard", task: "Your GitHub Actions pipeline deploys Terraform to Azure using a service principal with a client secret stored as a GitHub secret. Security wants no long-lived secrets. What do you change?",
      hint1: "OIDC.", hint2: "The pipeline can prove who it is with a token GitHub issues.",
      solution: "Use workload identity federation: create a federated credential on a user-assigned managed identity (or app registration) that trusts GitHub's OIDC issuer for this repo and branch or environment. The workflow uses azure/login with client-id, tenant-id and subscription-id and no secret. Scope the identity's roles to the target resource groups. AWS equivalent: an IAM role with a trust policy for token.actions.githubusercontent.com and AssumeRoleWithWebIdentity.",
      why: "Federated credentials remove the last common long-lived secret in data platforms." },
    { level: "Debug", task: "A data engineer has Owner on the storage account but gets 403 when listing blobs with --auth-mode login. Explain and fix.",
      hint1: "Control plane vs data plane.", hint2: "Which permissions does Owner list, and which does it not?",
      solution: "Owner has control-plane actions (manage the account) but no data actions, so Entra-authenticated reads of blob data need a data role such as Storage Blob Data Reader or Contributor. The portal sometimes 'works' because it falls back to the account key. Fix: assign the right data role at the right scope, wait a few minutes for propagation, and disable key fallback.",
      why: "This exact surprise happens to almost everyone in their first month on Azure." }
  ];

  M.mistakes = [
    { m: "Using storage account keys or connection strings in code.", fix: "Identities with data roles; disable shared-key access so nobody can fall back to keys." },
    { m: "Assigning roles to individuals.", fix: "Assign to groups; manage people through membership and access reviews." },
    { m: "Owner or Contributor for convenience.", fix: "The smallest built-in role at the smallest scope; admin only just in time." },
    { m: "Expecting Owner to read data.", fix: "Owner is control plane. Data needs a data-plane role (Storage Blob Data Reader, Key Vault Secrets User)." },
    { m: "MFA exclusions that never end.", fix: "Conditional access for everyone; break-glass accounts only, monitored." },
    { m: "System-assigned identities for things you rebuild.", fix: "User-assigned identities whose roles survive rebuilds, managed in IaC." },
    { m: "Fetching a secret on every request.", fix: "Cache for minutes; vaults throttle." },
    { m: "No data-plane logs.", fix: "Diagnostic settings for storage and Key Vault to Log Analytics from day one." }
  ];

  M.daily = [
    { p: "'I was given access but still get 403.'", fix: "Check the role is data-plane, at the right scope, assigned to the identity actually calling; wait up to ~10 min for propagation; ask them to sign out and in for new group claims." },
    { p: "A new pipeline needs to read a SQL database.", fix: "Give its managed identity a database user (CREATE USER [name] FROM EXTERNAL PROVIDER) with db_datareader, no SQL password." },
    { p: "A secret leaked in a Teams message.", fix: "Rotate it immediately, check logs for use, then move the consumer to an identity or Key Vault reference." },
    { p: "Auditors ask who can read viewer-level data.", fix: "List role assignments on the bronze and silver scopes, expand group membership, and export sign-in and storage logs." },
    { p: "Someone left the company yesterday.", fix: "Disable the account and revoke sessions; group-based access disappears with it. Check for service principals or keys they created." }
  ];

  M.interview = [
    { q: "What is the difference between authentication and authorisation? Give a cloud example.",
      a: "Authentication proves who a caller is; authorisation decides what that caller may do. In Azure, Entra ID authenticates a user with password and MFA and issues a token; then, on every request, Azure RBAC authorises it by checking role assignments for that identity at the resource's scope. A 401 is an authentication failure, a 403 an authorisation failure.",
      followUp: "Where does MFA fit, and where does conditional access fit? (Both at authentication time.)" },
    { q: "How should an application or pipeline authenticate to cloud services?",
      a: "With an identity the platform manages: a managed identity on Azure or an IAM role on AWS, which gives short-lived tokens with no stored secret. From outside the cloud, like GitHub Actions, I use workload identity federation with OIDC instead of client secrets. Only third-party secrets that cannot be avoided go into Key Vault or Secrets Manager, read by the workload's identity and rotated.",
      followUp: "System-assigned or user-assigned managed identity? (User-assigned when the identity should outlive or be shared by resources, e.g. rebuilt VMs.)" },
    { q: "Explain least privilege and how you apply it in Azure RBAC.",
      a: "Every identity gets only the permissions it needs, for as long as it needs them. In RBAC: pick the narrowest built-in role, like Storage Blob Data Reader rather than Contributor, assign it at the lowest scope, like one container, to a group rather than a person, and make admin roles eligible through PIM rather than permanent. Then review regularly.",
      trap: "Trap: treating Owner as 'can read the data'. Owner is control plane; it can list keys, which is exactly why it is dangerous." },
    { q: "Why are storage account keys and SAS tokens risky, and what do you use instead?",
      a: "An account key grants full access to everything in the account, is not tied to an identity, does not expire and bypasses RBAC, so a leak is total and hard to trace. Account-key SAS inherits those problems. I use Entra ID with data roles, user delegation SAS when I must share a link (signed with Entra credentials, short expiry), and I disable shared-key access on the account.",
      followUp: "How would you detect key usage? (Storage logs where AuthenticationType is AccountKey or SAS.)" },
    { q: "Map the Azure identity pieces to AWS.",
      a: "Entra ID users and groups map to IAM Identity Center users and groups; a managed identity maps to an IAM role assumed by a service (instance profile, Lambda execution role, Glue role) through STS; Azure RBAC role assignments map to IAM policies attached to roles plus resource policies like bucket policies; Key Vault maps to Secrets Manager and KMS; PIM maps roughly to time-bound permission sets; Activity Log maps to CloudTrail. Part 3 Session 3.1 goes through each.",
      followUp: "Biggest difference? (AWS policies are JSON documents with explicit deny and resource policies; Azure RBAC is role assignments at scopes, with deny assignments rare.)" },
    { q: "A contractor needs temporary access to production data. How do you set it up?",
      a: "Invite them as a B2B guest so their own company manages their login, require MFA through conditional access, add them to a group that has a read-only data role on just the dataset they need, with an expiring membership or an access package with an end date, keep raw personal data out of scope, and make sure their access is logged and reviewed.",
      followUp: "What if they need to change infrastructure? (Eligible role through PIM with approval, never standing Owner.)" }
  ];

  M.spoken60 = "I separate who you are from what you may do. People sign in with single sign-on, MFA and conditional access; admin rights are just in time through PIM. Workloads sign in as themselves with managed identities on Azure or roles on AWS, so there are no stored secrets, and pipelines from outside use OIDC federation. Authorisation is role plus identity plus scope: the smallest built-in role, at the smallest scope, given to groups rather than people. I remember that Owner is control plane and data needs data roles, and I disable storage account keys because they bypass all of this. The few unavoidable secrets live in Key Vault or Secrets Manager, cached and rotated. And sign-in, activity and data-access logs all go to one workspace with alerts on risky changes.";

  M.glossary = [
    { term: "Authentication (AuthN)", plain: "Proving who you are.", formal: "Verifying an identity's credentials, producing a token or session.", example: "Password + MFA push." },
    { term: "Authorisation (AuthZ)", plain: "Deciding what you may do.", formal: "Evaluating permissions for an authenticated principal on a resource and action.", example: "Reader on gold: allow." },
    { term: "MFA", plain: "A second proof, like a phone prompt.", formal: "Multi-factor authentication: two or more of know, have, are.", example: "Microsoft Authenticator push." },
    { term: "Microsoft Entra ID", plain: "Azure's identity service.", formal: "Cloud identity provider issuing OAuth/OIDC tokens; formerly Azure AD.", example: "streamco.in tenant." },
    { term: "Service principal", plain: "An app's identity in Entra ID.", formal: "The tenant-local identity of an application registration, used for app sign-in.", example: "A CI pipeline's identity." },
    { term: "Managed identity", plain: "An identity Azure manages for a resource, no secret.", formal: "A service principal whose credentials Azure issues and rotates; system- or user-assigned.", example: "id-ingest on the export VM." },
    { term: "RBAC", plain: "Access by role.", formal: "Role definition + principal + scope = role assignment.", example: "Storage Blob Data Reader @ gold." },
    { term: "Scope", plain: "Where a role applies.", formal: "Management group, subscription, resource group, resource (or sub-resource); inherited downwards.", example: "Container gold." },
    { term: "Control vs data plane", plain: "Managing a thing vs using what is in it.", formal: "ARM operations (actions) vs service data operations (dataActions).", example: "Owner vs Storage Blob Data Reader." },
    { term: "Least privilege", plain: "Only what is needed, only while needed.", formal: "Minimal permissions, scope and duration for each principal.", example: "Write bronze only." },
    { term: "Access token (JWT)", plain: "A signed, expiring badge.", formal: "JSON Web Token with claims (oid, aud, exp) signed by the issuer.", example: "aud = storage.azure.com." },
    { term: "Key Vault", plain: "Safe for secrets, keys and certificates.", formal: "Managed service storing secrets/keys with RBAC, versioning, soft delete and logging.", example: "ads-partner-api-key." },
    { term: "Account key / SAS", plain: "Master key / shareable signed link.", formal: "Shared-key credentials granting account-wide or delegated access outside RBAC.", example: "Disable shared-key access." },
    { term: "PIM", plain: "Admin rights only when activated.", formal: "Privileged Identity Management: eligible, time-bound, approved role activation.", example: "Owner for 1 h." },
    { term: "Conditional access", plain: "Sign-in rules based on context.", formal: "Entra ID policy engine: if user/app/location/risk then require/block.", example: "Contractors: MFA, India only." }
  ];

  M.flashcards = [
    { q: "401 vs 403?", a: "401: not authenticated. 403: authenticated, not allowed." },
    { q: "A role assignment is three things?", a: "Role definition + principal + scope." },
    { q: "Does Owner let you read blobs with your Entra identity?", a: "No. Owner is control plane; you need a data role." },
    { q: "Why disable shared-key access?", a: "Keys bypass RBAC, never expire and are not tied to an identity." },
    { q: "Managed identity vs service principal with secret?", a: "Managed identity: Azure manages credentials, no secret to leak." },
    { q: "System- vs user-assigned identity?", a: "System: tied to one resource's life. User: standalone, survives rebuilds, can be shared." },
    { q: "Where do unavoidable secrets go?", a: "Key Vault / Secrets Manager, read by an identity, cached, rotated." },
    { q: "Assign roles to people or groups?", a: "Groups." },
    { q: "How do admins get Owner in prod?", a: "Just in time through PIM, with expiry." },
    { q: "AWS twin of a managed identity?", a: "An IAM role assumed via STS (instance profile, execution role)." },
    { q: "Which logs show who read a blob?", a: "Storage resource logs (diagnostic settings), not on by default." },
    { q: "Secretless CI/CD to Azure?", a: "Workload identity federation (OIDC)." }
  ];

  M.cheatsheet = [
    "AuthN = who (MFA, CA, token) · AuthZ = what (role + identity + scope)",
    "People:    SSO + MFA + conditional access · groups · PIM for admin · access reviews",
    "Workloads: managed identity (Azure) / role (AWS) · OIDC federation from CI",
    "Roles:     smallest built-in · lowest scope · to groups",
    "Planes:    Owner/Contributor = manage · Storage Blob Data Reader / KV Secrets User = data",
    "Secrets:   none if possible · else Key Vault / Secrets Manager · cache · rotate · never Git",
    "Storage:   disable shared-key access · user delegation SAS only if needed",
    "Logs:      sign-in + activity + storage/KV diagnostics → one workspace + alerts",
    "401 = token problem · 403 = role problem"
  ];

  M.checklist = [
    { kind: "Explain", text: "Authentication vs authorisation with 401 vs 403" },
    { kind: "Explain", text: "Identity types for people and workloads on Azure and AWS" },
    { kind: "Explain", text: "Control plane vs data plane and why Owner cannot read blobs directly" },
    { kind: "Do", text: "Assign a data role at container scope and prove it with the CLI" },
    { kind: "Do", text: "Store and read a secret in Key Vault with RBAC, then purge it" },
    { kind: "Debug", text: "Fix a 403 by finding the missing role, scope or identity" }
  ];

  M.summary = [
    "Every request is two questions: who are you (authentication) and what may you do (authorisation).",
    "People: SSO, MFA, conditional access, groups, just-in-time admin. Workloads: managed identities or roles, no secrets.",
    "RBAC is role + identity + scope. Smallest role, lowest scope, to groups.",
    "Control-plane roles manage resources; data-plane roles read and write the data. Owner is not a data role, but it can list keys.",
    "Account keys bypass everything: disable them. Unavoidable secrets go in Key Vault or Secrets Manager.",
    "Logs for sign-ins, changes and data access, with alerts, turn 'we think' into 'we know'."
  ];

  M.teachBack = "In chat, explain in your own words why the contractor with Owner could read bronze even though Owner has no data roles, and what two changes stop it. Then say how the export VM gets into the lake without any password.";

  M.next = { id: "s5", label: "Session 1.5", how: "Take the checkpoint quiz, send me your score and Lab 1.4 results, then say \"next\".", title: "Core building blocks", text: "Next: the whole match-night platform as building blocks. Compute options from VMs to containers to serverless, storage types, databases, a queue that fixes the 30k/s database cap from Session 1.1, monitoring, and creating it all from code. It opens with recall questions from 1.1 to 1.4." };

  M.compare = {
    bars: [
      { title: "How long a credential stays valid", sub: "Typical lifetime, hours, log scale (E.G., configurable)", log: true,
        rows: [
          { label: "User access token (Entra)", value: 1.25, show: "~60 to 90 min" },
          { label: "AWS STS role session", value: 1, show: "1 h default (up to 12 h)" },
          { label: "Managed identity token", value: 24, show: "cached, up to ~24 h", color: "var(--c-resp)" },
          { label: "User delegation SAS", value: 168, show: "≤ 7 days (you choose)", color: "var(--c-write)" },
          { label: "Client secret", value: 4380, show: "6 to 24 months", color: "var(--c-fail)" },
          { label: "Storage account key", value: 87600, show: "until rotated (years)", color: "var(--c-fail)" }
        ],
        read: "The further down the list, the worse a leak. Identities with short tokens at the top; static keys at the bottom are what attackers look for in Git." }
    ],
    tables: [
      { title: "Identity pieces on Azure and AWS",
        head: ["Concept", "Azure", "AWS", "Same / different"],
        rows: [
          ["Directory of people", "Microsoft Entra ID", "IAM Identity Center (often federated to Entra ID)", "Many AWS shops sign in with Entra ID"],
          ["Workload identity", "Managed identity (system / user-assigned)", "IAM role via STS (instance profile, execution role)", "Same idea: no stored secret"],
          ["Grant", "Role assignment: role + principal + scope", "Policy attached to a role/user + resource policies", "AWS uses JSON policies with explicit deny"],
          ["Scopes", "MG → subscription → RG → resource", "Organization → OU → account → resource ARN", "AWS accounts are the main boundary"],
          ["Admin just in time", "PIM", "Identity Center permission sets, short sessions", "Similar outcome"],
          ["Secrets", "Key Vault", "Secrets Manager, SSM Parameter Store", "Same"],
          ["Keys for encryption", "Key Vault keys, Managed HSM", "KMS, CloudHSM", "AWS KMS key policies add a second gate"],
          ["Audit", "Activity Log, sign-in logs, resource logs", "CloudTrail (management + data events)", "Both need data events switched on"]
        ] },
      { title: "Which credential for which caller?",
        head: ["Caller", "Use", "Avoid"],
        rows: [
          ["Person in the portal or CLI", "Entra ID SSO + MFA (az login)", "Shared accounts, local users"],
          ["VM, Function, Data Factory, Databricks", "Managed identity / access connector", "Account keys, secrets in config"],
          ["GitHub Actions / Azure DevOps", "Workload identity federation (OIDC)", "Client secrets in pipeline variables"],
          ["Third-party API", "Key Vault secret read by an identity", "Secret in code or env file"],
          ["External partner downloading a file", "User delegation SAS, short expiry, or B2B guest", "Account-key SAS, public container"]
        ] },
      { title: "Roles you will use in data work (Azure)",
        head: ["Role", "Plane", "Lets you", "Typical holder"],
        rows: [
          ["Reader", "Control", "See resources and settings", "Everyone on the team"],
          ["Contributor", "Control", "Create and change resources, not access", "Pipelines deploying IaC (scoped to RG)"],
          ["Owner", "Control", "Everything incl. role assignments and listKeys", "Eligible admins via PIM only"],
          ["Storage Blob Data Reader", "Data", "Read blobs", "Analysts (gold), Spark (bronze)"],
          ["Storage Blob Data Contributor", "Data", "Read, write, delete blobs", "Ingest and transform jobs"],
          ["Key Vault Secrets User", "Data", "Read secret values", "Workload identities"],
          ["Key Vault Secrets Officer", "Data", "Manage secrets", "Platform team"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1.4 · Control plane vs data plane, a container-scoped role, and Key Vault",
    time: "about 35 minutes · ~₹0 (a few storage and Key Vault operations; delete and purge at the end)",
    intro: "You will prove that being Owner does not let you read data, grant yourself a data role at container scope, switch off account keys, store and read a secret with Key Vault RBAC, look at the logs, and clean up including purging the vault.",
    steps: [
      { t: "Budget and who am I", body: "Check the budget exists. Then see which identity the CLI uses and your role on the subscription.",
        code: "az account show --query \"{sub:name, user:user.name}\" -o table\nME=$(az ad signed-in-user show --query id -o tsv)\naz role assignment list --assignee $ME --all --query \"[].{role:roleDefinitionName, scope:scope}\" -o table" },
      { t: "Storage with keys switched off", body: "Create a storage account with shared-key access disabled and two containers.",
        code: "az group create -n rg-cloud-s14 -l centralindia --tags course=cloud session=1.4\nSA=stlab14$RANDOM\naz storage account create -n $SA -g rg-cloud-s14 -l centralindia --sku Standard_LRS \\\n  --allow-shared-key-access false --allow-blob-public-access false\nSAID=$(az storage account show -n $SA -g rg-cloud-s14 --query id -o tsv)" },
      { t: "Prove Owner is not enough", body: "Try to create a container with your Entra identity. Expect a 403 (AuthorizationPermissionMismatch) even though you are Owner or Contributor. Note the exact error.",
        code: "az storage container create --account-name $SA -n gold --auth-mode login" },
      { t: "Grant a data role at the right scope", body: "Give yourself Storage Blob Data Contributor on the account (to create containers), wait 1 to 5 minutes, create gold and bronze, then swap to Reader on gold only and test that bronze is refused.",
        code: "az role assignment create --assignee $ME --role \"Storage Blob Data Contributor\" --scope $SAID\n# wait a few minutes, then\naz storage container create --account-name $SA -n gold --auth-mode login\naz storage container create --account-name $SA -n bronze --auth-mode login\necho hi > hi.txt\naz storage blob upload --account-name $SA -c gold -f hi.txt -n hi.txt --auth-mode login\naz storage blob upload --account-name $SA -c bronze -f hi.txt -n hi.txt --auth-mode login\n# now least privilege: reader on gold only\naz role assignment delete --assignee $ME --role \"Storage Blob Data Contributor\" --scope $SAID\naz role assignment create --assignee $ME --role \"Storage Blob Data Reader\" --scope \"$SAID/blobServices/default/containers/gold\"\n# wait, then: gold works, bronze is 403\naz storage blob list --account-name $SA -c gold --auth-mode login -o table\naz storage blob list --account-name $SA -c bronze --auth-mode login -o table" },
      { t: "Key Vault with RBAC", body: "Create a vault in RBAC mode, give yourself Secrets Officer on that vault only, store and read a secret.",
        code: "KV=kv-lab14-$RANDOM\naz keyvault create -n $KV -g rg-cloud-s14 -l centralindia --enable-rbac-authorization true\nKVID=$(az keyvault show -n $KV --query id -o tsv)\naz role assignment create --assignee $ME --role \"Key Vault Secrets Officer\" --scope $KVID\n# wait a minute\naz keyvault secret set --vault-name $KV -n partner-api-key --value \"not-a-real-key\" -o none\naz keyvault secret show --vault-name $KV -n partner-api-key --query \"{name:name, version:id}\" -o table" },
      { t: "Look at the trail", body: "Activity log shows your role assignments. Find yours from the last hour.",
        code: "az monitor activity-log list -g rg-cloud-s14 --offset 1h \\\n  --query \"[?contains(operationName.value,'roleAssignments')].{time:eventTimestamp, op:operationName.value, who:caller}\" -o table" },
      { t: "Clean up (including the vault's soft delete)", body: "Delete the group, then purge the soft-deleted vault so its name is free and nothing lingers. Remove leftover role assignments if any remain at subscription scope.",
        code: "az group delete -n rg-cloud-s14 --yes\naz keyvault purge -n $KV\naz keyvault list-deleted -o table   # should not list $KV\nrm -f hi.txt" }
    ],
    done: "Send in chat: the error text from step 3, the outputs showing gold allowed and bronze refused, the secret's version id (not the value), one activity-log line, and confirmation the vault is purged."
  };

  M.quiz = {
    pass: 5,
    items: [
      { q: "A pipeline gets 403 reading a blob right after you assigned it Storage Blob Data Reader. What should you check first?",
        options: ["Regenerate the account key", "That the role is on the identity actually calling, at a scope covering the blob, and allow a few minutes to propagate", "Make the container public"], answer: 1,
        explain: "403 is authorisation: wrong identity (e.g. a system identity that changed), wrong scope, or propagation delay. Keys and public access bypass the model you want." },
      { q: "Which is a data-plane role?",
        options: ["Contributor", "Storage Blob Data Reader", "User Access Administrator"], answer: 1,
        explain: "Data roles carry dataActions to read or write contents. Contributor and User Access Administrator are control plane." },
      { q: "Why disable shared-key access on a storage account?",
        options: ["It makes uploads faster", "Keys bypass RBAC, never expire and are not tied to an identity", "It is required for private endpoints"], answer: 1,
        explain: "With keys disabled, every access must use Entra ID and RBAC, so it is least-privilege, revocable and logged per identity." },
      { q: "Best way for a GitHub Actions workflow to deploy to Azure without long-lived secrets?",
        options: ["Store a service principal secret in GitHub secrets", "Workload identity federation (OIDC) to a managed identity or app", "Use your own account's password"], answer: 1,
        explain: "Federation lets Azure trust GitHub's short-lived OIDC token for a specific repo and branch. No secret exists to leak." },
      { q: "The AWS equivalent of an Azure managed identity on a VM is...",
        options: ["An IAM user with access keys on the instance", "An IAM role attached through an instance profile", "A KMS key"], answer: 1,
        explain: "The instance profile lets EC2 assume a role and get temporary STS credentials from IMDS, just like a managed identity." },
      { q: "A contractor needs to read one dataset for three months. Best set-up?",
        options: ["Create a local account and share the password", "B2B guest, MFA, group with a data reader role on that dataset, membership expiring in 3 months", "Owner on the subscription with a reminder to remove it"], answer: 1,
        explain: "Their own identity, MFA, least privilege through a group, and automatic expiry. Owner and shared accounts break every principle." }
    ]
  };
})();
