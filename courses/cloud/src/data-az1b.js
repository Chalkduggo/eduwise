/* ===== Session 2.1 steps (part B). Clock: Monday 10:00 IST, then next morning. ===== */
(function () {
  var S = window.COURSE.modules.az1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  var AT0 = 50700000, NEXT = AT0 + 82800000; /* 10:00 and next day 09:00 */
  var SUB = "/subscriptions/8f3c…-prod";

  S.push({ n: 1, from: "eng", to: "entra", type: "req", at: AT0, ms: 20000, info: "az login (browser sign-in + MFA)",
    caption: "You open a terminal and run az login. The browser opens, you sign in to StreamCo's Entra tenant with MFA.",
    why: "Nothing in Azure happens anonymously. Every control-plane call starts with an identity from Entra ID, the directory that owns your tenant.",
    deep: "az login uses the OAuth 2.0 authorization-code flow with your browser (or device-code flow with --use-device-code on a remote box). Conditional Access can demand MFA or a compliant device. The CLI then caches refresh tokens under ~/.azure. One tenant can hold many subscriptions; a user can be a guest in other tenants too, so --tenant matters when you work for more than one organisation.",
    say: "Humans sign in interactively with MFA; automation never uses a person's account. Pipelines use a service principal with workload identity federation or a managed identity, which we will set up in Session 2.2.",
    tip: "Sign in to the Entra tenant.",
    decode: { parts: [{ name: "Who", share: 55, fields: [
      f("Tenant", "streamco.onmicrosoft.com", "The Entra directory. Every subscription trusts exactly one tenant.", true),
      f("User", "ananya@streamco.in", "A member account. Guests from other tenants look like name_domain#EXT#.", true),
      f("MFA", "required by Conditional Access", "A policy in Entra, not in the subscription.", true)
    ] }, { name: "CLI state", share: 45, fields: [
      f("Token cache", "~/.azure/msal_token_cache.json", "Refresh tokens live here. Treat the folder like a password."),
      f("Default subscription", "whatever was used last", "The CLI remembers a default. This is the root of the wrong-subscription failure in 'What breaks'.")
    ] }],
      raw: "$ az login --tenant streamco.onmicrosoft.com\nA web browser has been opened at https://login.microsoftonline.com/…\n[\n  { \"name\": \"sub-ott-data-dev\",  \"isDefault\": true,  \"state\": \"Enabled\" },\n  { \"name\": \"sub-ott-data-prod\", \"isDefault\": false, \"state\": \"Enabled\" }\n]" } });

  S.push({ n: 2, from: "entra", to: "eng", type: "resp", ms: 400, info: "Access token, audience management.azure.com",
    caption: "Entra returns an access token whose audience is Azure Resource Manager. It is valid for about an hour and the CLI renews it silently.",
    why: "The audience says which API the token is for. A token for ARM cannot read a blob, and a storage token cannot create resources: control plane and data plane are separate doors.",
    deep: "The token is a JWT signed by Entra. Claims ARM cares about: aud (https://management.azure.com/), tid (tenant), oid (your object id, used to look up role assignments), and groups or a groups-overage claim. Lifetime is randomised around 60 to 90 minutes by default. Group membership changes can take until the next token to apply, a common 'I added you to the group, why still 403?' moment.",
    say: "I always check the token's audience and tenant when a call fails with 401: wrong tenant or wrong audience explains most of them.",
    tip: "Token for the control plane only.",
    decode: { parts: [{ name: "JWT claims", share: 70, fields: [
      f("aud", "https://management.azure.com/", "Which API accepts this token. ARM here."),
      f("tid", "2b7e…-tenant", "Tenant id. A subscription in another tenant would reject it.", true),
      f("oid", "a91d…-user", "Your object id. ARM finds role assignments by this id and your groups.", true),
      f("exp", "~70 min from now", "Short-lived on purpose; the refresh token gets new ones.", true)
    ] }, { name: "Not in it", share: 30, fields: [
      f("Permissions", "none", "Unlike AWS session policies, the token does not list your Azure roles. ARM looks them up per request at the target scope.")
    ] }],
      raw: "$ az account get-access-token --query \"{aud:resource, exp:expiresOn, tenant:tenant}\"\n{\n  \"aud\": \"https://management.azure.com/\",\n  \"exp\": \"2026-11-23 11:10:41\",\n  \"tenant\": \"2b7e…\"\n}" } });

  S.push({ n: 3, from: "eng", to: "arm", type: "req", ms: 180, info: "PUT resourcegroups/rg-ott-ingest-prod (centralindia, tags)",
    caption: "You switch to the prod subscription and create the resource group for the raw-events lake, with its region and four tags.",
    why: "The resource group is the lifecycle box for the lake: everything in it is deployed, secured, costed and, one day, deleted together.",
    deep: "Every portal click, CLI command, PowerShell cmdlet, Bicep or Terraform run becomes the same REST call to ARM: PUT https://management.azure.com/subscriptions/{id}/resourcegroups/{name}?api-version=…. That is why permissions and policies behave the same in every tool. PUT is idempotent: running it again with the same body changes nothing, which is what lets IaC re-apply safely.",
    say: "I name resources by a convention such as type-workload-env-region-instance (rg-ott-ingest-prod), and I treat tags as required metadata: owner, cost-centre, env, data-classification.",
    tip: "One REST call, whatever tool you use.",
    decode: { parts: [{ name: "Request", share: 60, fields: [
      f("Method", "PUT", "Create or replace. ARM uses PUT for create and full update, PATCH for partial update, DELETE to remove."),
      f("Scope", SUB + "/resourcegroups/rg-ott-ingest-prod", "The full resource id. Its prefix is the scope ARM checks permissions and policy against.", true),
      f("location", "centralindia", "Where the group's metadata lives. Resources inside can be elsewhere, but keep them aligned."),
      f("tags", "owner, cost-centre, env, data-class", "Free-form key-value pairs. Not inherited by resources inside.", true)
    ] }, { name: "Context", share: 40, fields: [
      f("Subscription", "sub-ott-data-prod (set explicitly)", "You ran az account set first. Skipping that is 'What breaks · Wrong subscription'."),
      f("api-version", "2021-04-01", "Every ARM resource type is versioned. Bicep and Terraform pin one for you.", true)
    ] }],
      raw: "$ az account set --subscription sub-ott-data-prod\n$ az group create -n rg-ott-ingest-prod -l centralindia \\\n    --tags owner=data-platform cost-centre=ott-analytics env=prod data-class=confidential\n\n# what the CLI sends\nPUT https://management.azure.com" + SUB + "/resourcegroups/rg-ott-ingest-prod?api-version=2021-04-01\nAuthorization: Bearer eyJ0eXAi…\n{ \"location\": \"centralindia\",\n  \"tags\": { \"owner\": \"data-platform\", \"cost-centre\": \"ott-analytics\", \"env\": \"prod\", \"data-class\": \"confidential\" } }" } });

  S.push({ n: 4, from: "arm", to: "mg", type: "hit", ms: 30, info: "RBAC: Contributor inherited from mg-data → allowed",
    caption: "ARM looks for a role assignment for you, or a group you are in, at this scope or any scope above it. It finds Contributor for the group 'data-platform-engineers' on the management group mg-data.",
    why: "Assign once, high up, and every subscription moved under mg-data inherits it. That is the main reason management groups exist.",
    deep: "Effective permissions are the union of all role assignments at the scope and its parents, minus anything blocked by deny assignments (rare; created by Azure Blueprints-style managed apps or deployment stacks). Contributor can create and manage resources but cannot grant access (no Microsoft.Authorization/*/Write); Owner and User Access Administrator can. Role assignments can take a few minutes to take effect after you add them.",
    say: "I assign roles to groups, not people, at the highest scope that is still least privilege, and I keep Owner off humans in prod: they get Contributor plus just-in-time elevation through Privileged Identity Management.",
    tip: "Role assignments flow down the hierarchy.",
    predict: { question: "Your team's Contributor role is assigned on mg-data, not on sub-ott-data-prod. The subscription sits under mg-data. What does ARM do with your create request?",
      options: ["Allows it, because assignments on a management group apply to every subscription below it", "Denies it with AuthorizationFailed until someone assigns the role on the subscription", "Allows it only in the portal, not the CLI"], answer: 0,
      explain: "RBAC is inherited from management group to subscription to resource group to resource. Every tool hits the same ARM endpoint, so portal and CLI behave the same." },
    decode: { parts: [{ name: "Authorization", share: 65, fields: [
      f("Principal", "group data-platform-engineers", "You are a member, so you get its roles.", true),
      f("Role", "Contributor", "Built-in: */ actions except managing access and a few others."),
      f("Assigned at", "/providers/Microsoft.Management/managementGroups/mg-data", "Two levels above the resource group, still applies.", true),
      f("Action needed", "Microsoft.Resources/subscriptions/resourceGroups/write", "ARM maps the PUT to an action string and checks it against the role.")
    ] }, { name: "Result", share: 35, fields: [
      f("Decision", "Allowed", "If no role matched you would get 403 AuthorizationFailed naming the action and scope; read both."),
      f("Deny assignments", "none", "Deny assignments override allows. Rare, but check them when 'I am Owner and still blocked'.")
    ] }],
      raw: "$ az role assignment list --assignee <your-oid> --all --include-inherited \\\n   --query \"[].{role:roleDefinitionName, scope:scope}\" -o table\nRole         Scope\n-----------  ---------------------------------------------------------------\nContributor  /providers/Microsoft.Management/managementGroups/mg-data\nReader       /providers/Microsoft.Management/managementGroups/mg-streamco" } });

  S.push({ n: 5, from: "arm", to: "mg", type: "hit", ms: 40, info: "Policy: allowed locations + required tags → compliant",
    caption: "Next ARM evaluates every Azure Policy assigned at mg-streamco, mg-data and the subscription. Two matter here: 'Allowed locations: centralindia, southindia' and 'Require tag owner on resource groups'. Both pass.",
    why: "RBAC answers 'may this person do it?'. Policy answers 'may anyone do it like this?'. Guardrails at the management group apply to every team without trusting each one to remember.",
    deep: "Policies are evaluated in ARM before the request reaches the resource provider. Effects in order: Disabled, Append and Modify (change the request, for example add a tag), Deny (stop it with RequestDisallowedByPolicy), Audit and AuditIfNotExists (allow, mark non-compliant), DeployIfNotExists (allow, then deploy a companion resource such as diagnostic settings). Policies are grouped into initiatives (policy sets). New assignments can take several minutes, up to about 30, to apply; compliance scans run about every 24 hours or on demand.",
    say: "I roll out new policies as Audit first, check the compliance report for a week, then switch to Deny, so a guardrail never breaks a running pipeline by surprise.",
    tip: "Policy guardrails inherited from management groups.",
    decode: { parts: [{ name: "Assignments in scope", share: 70, fields: [
      f("Allowed locations", "Deny · mg-streamco", "Built-in policy. Region list: centralindia, southindia (the pair). Data residency for Indian viewing data.", true),
      f("Require tag 'owner' on RGs", "Deny · mg-data", "Built-in 'Require a tag on resource groups'. Every group must say who owns it.", true),
      f("Inherit tag cost-centre from RG", "Modify · mg-data", "Copies the group's cost-centre tag onto resources that lack it, because tags do not inherit by themselves.", true),
      f("Storage: disable public network access", "Audit · mg-data", "Reports, does not block yet. Enforced in Session 2.12.", true)
    ] }, { name: "Result", share: 30, fields: [
      f("Decision", "Compliant, continue", "A Deny anywhere in the chain stops the request, regardless of RBAC.")
    ] }],
      raw: "$ az policy assignment list --scope /providers/Microsoft.Management/managementGroups/mg-data \\\n    --query \"[].{name:displayName, effect:parameters.effect.value}\" -o table\n\n# a deny looks like this (see What breaks):\n{\"error\":{\"code\":\"RequestDisallowedByPolicy\",\n  \"message\":\"Resource 'rg-ott-ingest-prod' was disallowed by policy. ... 'Allowed locations'\"}}" } });

  S.push({ n: 6, from: "arm", to: "sub", type: "hit", ms: 20, info: "Subscription: Enabled · 41 of 980 resource groups",
    caption: "ARM checks the subscription itself: it is Enabled (not disabled for non-payment or expired credit) and below its limit of resource groups.",
    why: "The subscription is the billing and limit boundary. When a free trial runs out or a card fails, every write in it stops, which is why prod never lives on a personal subscription.",
    deep: "Subscription states: Enabled, Warned, PastDue, Disabled, Deleted. Disabled subscriptions are read-only and their compute is deallocated. Limits (quotas) are per subscription and often per region: 980 resource groups, VM cores per family per region, storage accounts per region and so on. Many can be raised with a quota request; some are hard. Splitting prod and dev into separate subscriptions also splits these limits and the ARM throttling budget.",
    say: "I treat the subscription as the unit of isolation: separate ones for prod and non-prod at minimum, and per major workload when teams, budgets or limits differ.",
    tip: "Billing and limit boundary.",
    decode: { parts: [{ name: "Subscription", share: 60, fields: [
      f("Name / id", "sub-ott-data-prod / 8f3c…", "Display names can change; scripts should use the id.", true),
      f("State", "Enabled", "Disabled = read-only. Check this first when every write fails at once."),
      f("Offer", "Pay-As-You-Go (MCA)", "Free trial, Pay-As-You-Go, EA or MCA. Decides billing, not features.", true),
      f("Parent", "mg-data", "Exactly one parent management group.", true)
    ] }, { name: "Limits used", share: 40, fields: [
      f("Resource groups", "41 of 980", "Plenty. Hitting this means groups are too fine-grained.", true),
      f("Storage accounts in centralindia", "6 of 250", "Default per region per subscription; can be raised.", true)
    ] }],
      raw: "$ az account show --query \"{name:name, id:id, state:state, tenant:tenantId}\" -o table\n$ az group list --query \"length(@)\"\n41\n$ az account management-group show --name mg-data --expand -o table" } });

  S.push({ n: 7, from: "sub", to: "rg", type: "write", ms: 300, info: "201 Created: rg-ott-ingest-prod",
    caption: "The group is created. It costs nothing on its own; it is metadata that will hold the lake, its private endpoint and its diagnostics.",
    why: "Groups are free, so make them by lifecycle, not by convenience. 'Everything for the raw-events lake' is one lifecycle; 'all storage accounts in the company' is not.",
    deep: "A resource belongs to exactly one resource group; groups cannot nest. You can move most resources between groups and subscriptions (the resource id changes, so anything referencing the old id must be updated; some types cannot move). Group metadata is stored in its region; if that region is down you cannot change the group, but resources in other regions keep running.",
    say: "My rule: if two resources are always deployed, secured and deleted together, they share a group. If they have different owners or lifecycles, they do not.",
    tip: "A free lifecycle container.",
    decode: { parts: [{ name: "Response", share: 100, fields: [
      f("Status", "201 Created (200 if it already existed)", "Idempotent: re-running returns 200 with the same body."),
      f("id", SUB + "/resourceGroups/rg-ott-ingest-prod", "Note the casing differs from the request; ARM ids are case-insensitive.", true),
      f("provisioningState", "Succeeded", "For bigger resources this starts as Accepted or Creating.")
    ] }],
      raw: "HTTP/1.1 201 Created\n{ \"id\": \"" + SUB + "/resourceGroups/rg-ott-ingest-prod\",\n  \"name\": \"rg-ott-ingest-prod\", \"location\": \"centralindia\",\n  \"properties\": { \"provisioningState\": \"Succeeded\" },\n  \"tags\": { \"owner\": \"data-platform\", \"env\": \"prod\", … } }" } });

  S.push({ n: 8, from: "eng", to: "arm", type: "req", ms: 200, info: "Deploy lake.bicep: storage account with HNS, ZRS",
    caption: "Now you deploy the lake: a Bicep file that declares one storage account with hierarchical namespace on (that makes it ADLS Gen2), zone-redundant storage and public blob access off.",
    why: "Real platforms deploy templates, not single commands, so the same definition builds dev and prod and can be reviewed in a pull request. ARM handles a template deployment as one tracked operation.",
    deep: "az deployment group create sends the template to ARM as a deployment resource (Microsoft.Resources/deployments). ARM resolves parameters, orders resources by dependency, and makes the individual PUTs for you, with the same RBAC and Policy checks per resource. 'az deployment group what-if' previews changes first. Deployment history is kept on the group (up to 800 entries, older ones auto-deleted).",
    say: "Before any prod change I run what-if in the pipeline and post the diff to the pull request; the apply only runs after review.",
    tip: "A template deployment through ARM.",
    decode: { parts: [{ name: "Template", share: 65, fields: [
      f("Resource type", "Microsoft.Storage/storageAccounts@2023-05-01", "Namespace/type@api-version. The namespace names the resource provider that will do the work.", true),
      f("name", "stottrawprod01", "Globally unique, 3 to 24 lowercase letters and digits, because it becomes a DNS name.", true),
      f("isHnsEnabled", "true", "Hierarchical namespace: real folders, ACLs, atomic renames. This is ADLS Gen2 (Session 2.4)."),
      f("sku", "Standard_ZRS", "Copies across the region's zones, from Session 1.1."),
      f("allowBlobPublicAccess", "false", "The 1.1 breach, prevented in code.")
    ] }, { name: "Deployment", share: 35, fields: [
      f("Mode", "Incremental", "Adds or updates what is in the file, leaves other resources alone. Complete mode deletes what is not in the file: dangerous."),
      f("what-if", "+ 1 to create", "Preview before apply.", true)
    ] }],
      raw: "// lake.bicep\nparam location string = resourceGroup().location\nresource lake 'Microsoft.Storage/storageAccounts@2023-05-01' = {\n  name: 'stottrawprod01'\n  location: location\n  sku: { name: 'Standard_ZRS' }\n  kind: 'StorageV2'\n  properties: {\n    isHnsEnabled: true\n    allowBlobPublicAccess: false\n    minimumTlsVersion: 'TLS1_2'\n  }\n  tags: { owner: 'data-platform', env: 'prod' }\n}\n\n$ az deployment group what-if -g rg-ott-ingest-prod -f lake.bicep\n$ az deployment group create  -g rg-ott-ingest-prod -f lake.bicep -n lake-20261123" } });

  S.push({ n: 9, from: "arm", to: "sub", type: "hit", ms: 30, info: "Provider Microsoft.Storage registered · quota OK",
    caption: "After the same RBAC and Policy checks for the storage account, ARM confirms the subscription is registered for the Microsoft.Storage resource provider and has room under its storage-account quota in Central India.",
    why: "Each Azure service is a resource provider that a subscription must be registered for. New subscriptions have only some registered, which is why the first deployment of a new service can fail for no obvious reason.",
    deep: "Resource providers are namespaces such as Microsoft.Storage, Microsoft.DataFactory, Microsoft.Databricks, Microsoft.Fabric. Registration is per subscription and needs the */register/action permission (Contributor has it). The portal often registers on first use; the CLI and Bicep usually do not; the Terraform azurerm provider has historically registered a set of providers automatically, configurable in its provider block. Registration takes a minute or a few.",
    say: "In subscription vending I register the providers our platform needs up front, so a first deployment never fails on MissingSubscriptionRegistration.",
    tip: "Provider registered, quota available.",
    decode: { parts: [{ name: "Checks", share: 100, fields: [
      f("Microsoft.Storage", "Registered", "If NotRegistered: MissingSubscriptionRegistration. Fix with az provider register."),
      f("Microsoft.DataFactory", "NotRegistered", "Will bite you in Session 2.7 unless you register it first.", true),
      f("Quota: storage accounts, centralindia", "7 of 250 after this", "Per region per subscription, raisable.", true)
    ] }],
      raw: "$ az provider list --query \"[?registrationState=='Registered'].namespace\" -o tsv | sort | head\n$ az provider show -n Microsoft.DataFactory --query registrationState\n\"NotRegistered\"\n$ az provider register -n Microsoft.DataFactory --wait" } });

  S.push({ n: 10, from: "arm", to: "rp", type: "req", ms: 150, info: "Forward PUT to Microsoft.Storage → 202 Accepted",
    caption: "ARM hands the request to the Microsoft.Storage resource provider in Central India, which answers 202 Accepted: the work has started, poll this URL for the result.",
    why: "ARM is a front door, not the builder. Each service team runs its own resource provider behind it, which is why error messages after this point come from the service, not from ARM.",
    deep: "Long-running operations return 201 or 202 with an Azure-AsyncOperation or Location header; the CLI and Bicep poll it for you. Errors before this hop (AuthorizationFailed, RequestDisallowedByPolicy, MissingSubscriptionRegistration, quota) come from ARM; errors after it (StorageAccountAlreadyTaken, SkuNotAvailable in this zone) come from the provider. Knowing which side of the line an error is on halves debugging time.",
    say: "When a deployment fails, I read the error code and ask: did ARM reject it (identity, policy, registration, quota) or did the provider (name taken, SKU, capacity)? The fix is different.",
    tip: "ARM forwards to the service that builds it.",
    decode: { parts: [{ name: "Hand-off", share: 100, fields: [
      f("Status", "202 Accepted", "Asynchronous. Not an error, not finished."),
      f("Azure-AsyncOperation", "https://management.azure.com/…/operations/7c1e…", "The URL the client polls until Succeeded or Failed.", true),
      f("Retry-After", "17", "Seconds to wait before polling.", true),
      f("x-ms-correlation-request-id", "c0a5…", "Quote this in a support ticket; it ties every log line of this operation together.", true)
    ] }],
      raw: "HTTP/1.1 202 Accepted\nAzure-AsyncOperation: https://management.azure.com/subscriptions/8f3c…/providers/Microsoft.Storage/locations/centralindia/asyncoperations/7c1e…\nRetry-After: 17\nx-ms-correlation-request-id: c0a5…" } });

  S.push({ n: 11, from: "rp", to: "sa", type: "write", ms: 24000, info: "stottrawprod01 provisioned: StorageV2, HNS, ZRS",
    caption: "About 24 seconds later the storage account exists in Central India, inside rg-ott-ingest-prod, copied across three zones and ready for the raw play events.",
    why: "The account now has two faces: an ARM resource id (control plane, managed through management.azure.com) and its own endpoints such as stottrawprod01.dfs.core.windows.net (data plane, where files go).",
    deep: "Provisioning times vary by service: seconds for storage, minutes for a Data Factory, 10 to 20 for a Databricks workspace or a Fabric capacity. The resource inherits nothing from the group except its RBAC and policy scope. The Modify policy from step 5 added the cost-centre tag to the account because it was missing.",
    say: "I keep a clear mental split between managing a resource and using it. Contributor on the group lets you configure this account; it does not, with Entra auth, let you read a single file in it.",
    tip: "The lake exists; two endpoints now.",
    decode: { parts: [{ name: "Control plane", share: 50, fields: [
      f("Resource id", SUB + "/resourceGroups/rg-ott-ingest-prod/providers/Microsoft.Storage/storageAccounts/stottrawprod01", "Scope for RBAC, locks, policy and cost.", true),
      f("Tags", "owner, env + cost-centre (added by policy)", "Proof that tags did not inherit by themselves.", true)
    ] }, { name: "Data plane", share: 50, fields: [
      f("dfs endpoint", "https://stottrawprod01.dfs.core.windows.net", "ADLS Gen2 API: folders and ACLs.", true),
      f("blob endpoint", "https://stottrawprod01.blob.core.windows.net", "Blob API on the same data.", true),
      f("Who can read files", "nobody yet", "Needs a data role such as Storage Blob Data Contributor (Session 2.2).")
    ] }],
      raw: "$ az storage account show -n stottrawprod01 -g rg-ott-ingest-prod \\\n   --query \"{sku:sku.name, hns:isHnsEnabled, dfs:primaryEndpoints.dfs, tags:tags}\"\n{ \"sku\": \"Standard_ZRS\", \"hns\": true,\n  \"dfs\": \"https://stottrawprod01.dfs.core.windows.net/\",\n  \"tags\": { \"owner\": \"data-platform\", \"env\": \"prod\", \"cost-centre\": \"ott-analytics\" } }" } });

  S.push({ n: 12, from: "sub", to: "log", type: "write", ms: 90000, info: "Activity log: Create storage account · caller · Succeeded",
    caption: "Within a few minutes the subscription's Activity log shows who created the account, from which IP, when, and whether it succeeded.",
    why: "When someone asks 'who changed prod?', this is the answer. Every control-plane write, including failed and denied ones, is logged here.",
    deep: "The Activity log records control-plane events (writes, deletes, actions such as listKeys, policy denials, Service Health events) per subscription and keeps them for 90 days. To keep longer or query with KQL, add a diagnostic setting that sends it to a Log Analytics workspace (Session 2.6) or a storage account. It does not record data-plane reads such as downloading a blob; those need the storage account's own diagnostic logs.",
    say: "Day one in a new subscription I route the Activity log to a central Log Analytics workspace with a diagnostic setting, usually enforced by policy, so the 90-day limit never loses evidence.",
    tip: "Who did what, kept 90 days.",
    decode: { parts: [{ name: "Event", share: 100, fields: [
      f("operationName", "Microsoft.Storage/storageAccounts/write", "The action string, same one RBAC checked."),
      f("caller", "ananya@streamco.in", "A person, a service principal's app id, or a managed identity.", true),
      f("status", "Started → Accepted → Succeeded", "One operation, several events, one correlation id."),
      f("Retention", "90 days", "Route to Log Analytics to keep longer.")
    ] }],
      raw: "$ az monitor activity-log list -g rg-ott-ingest-prod --offset 1h \\\n   --query \"[].{time:eventTimestamp, op:operationName.value, status:status.value, who:caller}\" -o table\nTime                  Op                                         Status     Who\n2026-11-23T10:01:12Z  Microsoft.Storage/storageAccounts/write   Succeeded  ananya@streamco.in\n2026-11-23T10:00:41Z  Microsoft.Resources/subscriptions/resourceGroups/write  Succeeded  ananya@streamco.in" } });

  S.push({ n: 13, from: "eng", to: "rg", type: "write", ms: 900, info: "Lock CanNotDelete on rg-ott-ingest-prod",
    caption: "You add a CanNotDelete lock to the resource group. From now on nobody, not even an Owner, can delete the group or the lake inside it without first removing the lock.",
    why: "The lake holds the only raw copy of every play event. One mistyped az group delete or a Terraform destroy against the wrong workspace should not be able to erase it.",
    deep: "Two lock levels: CanNotDelete (read and modify allowed, delete blocked) and ReadOnly (like Reader for everyone: blocks deletes and writes, and also POST operations such as listing storage keys, which breaks some portal and tool features). Locks are inherited by everything below the scope and are ARM-only: they do not stop data-plane deletes of files inside the account (for that, use soft delete and immutability, Session 2.4). Creating or deleting locks needs Microsoft.Authorization/locks/*, which Owner and User Access Administrator have and Contributor does not.",
    say: "CanNotDelete on stateful prod groups, never ReadOnly unless I have tested every tool against it; and I remind people that a lock does not protect the data inside from a data-plane delete.",
    tip: "Delete protection that even Owners hit.",
    decode: { parts: [{ name: "Lock", share: 100, fields: [
      f("Level", "CanNotDelete", "Delete blocked; reads and updates fine."),
      f("Scope", "rg-ott-ingest-prod and everything in it", "Inherited downward."),
      f("Who can remove it", "Owner, User Access Administrator", "Contributor cannot. That separation is part of the protection."),
      f("Does not protect", "files deleted through the dfs/blob API", "Data plane. Use soft delete, versioning and immutability policies.")
    ] }],
      raw: "$ az lock create --name lock-no-delete --lock-type CanNotDelete \\\n    -g rg-ott-ingest-prod --notes \"Raw events, ask #data-platform\"\n\n# later, by mistake:\n$ az group delete -n rg-ott-ingest-prod\n(ScopeLocked) The scope '/subscriptions/8f3c…/resourceGroups/rg-ott-ingest-prod' cannot perform delete operation because following scope(s) are locked: '…'. Please remove the lock and try again." } });

  S.push({ n: 14, from: "eng", to: "cost", type: "hit", ms: 1500, info: "Budget ₹3,00,000/month on mg-data, alerts 50/80/100% + forecast",
    caption: "You create a monthly budget at the mg-data management group, so it covers prod and dev together, with alerts at 50, 80 and 100 percent of actual cost and 100 percent of forecast, sent to an action group.",
    why: "A budget is the smoke alarm for a pay-as-you-go platform. Setting it at the management group means a new subscription added next month is covered automatically.",
    deep: "Budgets can be set on a billing account, management group, subscription or resource group, optionally filtered by tag or service. They alert; they do not stop spending (the free-trial spending limit is the exception). An alert can trigger an action group that emails, posts to Teams or runs an automation (for example, scale down dev at 100 percent). Cost data typically lands within about 8 to 24 hours, so a budget is not a real-time circuit breaker. Forecast alerts warn before the money is spent.",
    say: "I set budgets at two levels: management group for the platform total, and per subscription or tag for each team, with forecast alerts, and I review the top cost drivers weekly in cost analysis.",
    tip: "A budget alerts; it does not stop spend.",
    decode: { parts: [{ name: "Budget", share: 70, fields: [
      f("Scope", "mg-data", "Rolls up every subscription under it, including future ones.", true),
      f("Amount", "₹3,00,000 / month", "Illustrative for a mid-size analytics platform.", true),
      f("Alerts", "50%, 80%, 100% actual · 100% forecast", "Forecast alerts are the early warning."),
      f("Action group", "ag-data-platform-oncall", "Email plus Teams webhook.", true)
    ] }, { name: "Limits", share: 30, fields: [
      f("Stops resources?", "No", "Unless you wire an automation to the action group."),
      f("Latency", "about 8 to 24 h", "Cost data is not real time.")
    ] }],
      raw: "Portal: Cost Management → (scope: mg-data) → Budgets → + Add\n  Reset period: Monthly · Amount: 300000\n  Alert conditions: Actual 50/80/100 · Forecasted 100\n  Action group: ag-data-platform-oncall\n\n# subscription scope from CLI (notifications are easier in the portal or Bicep)\n$ az consumption budget create --budget-name bud-ott-prod --amount 200000 \\\n   --category cost --time-grain monthly --start-date 2026-12-01 --end-date 2027-11-30" } });

  S.push({ n: 15, from: "eng", to: "sa", type: "req", ms: 120, info: "Data plane: upload test file with --auth-mode login",
    caption: "You upload a sample play-events file straight to the lake's dfs endpoint. This call does not go through Resource Manager at all.",
    why: "Control plane (management.azure.com) creates and configures things; data plane (the service's own endpoint) reads and writes the data. They have different tokens, different roles and different logs.",
    deep: "With --auth-mode login the CLI gets a token with audience https://storage.azure.com/ and the storage service checks data actions such as Microsoft.Storage/storageAccounts/blobServices/containers/blobs/write. Contributor and Owner do not include those data actions. Owner can still read data by listing the account keys (a control-plane action), unless shared-key access is disabled on the account, which is the secure default we will set in Session 2.4.",
    say: "I disable shared-key access on lakes and give pipelines a managed identity with Storage Blob Data Contributor on the container, so every read and write is tied to an identity in the logs.",
    tip: "Data goes straight to the service endpoint.",
    decode: { parts: [{ name: "Request", share: 60, fields: [
      f("Endpoint", "stottrawprod01.dfs.core.windows.net", "The data plane. ARM is not involved."),
      f("Token audience", "https://storage.azure.com/", "A different token from step 2."),
      f("Path", "raw/play_events/date=2026-11-23/sample.json", "Folder layout comes in Session 2.4.", true)
    ] }, { name: "Authorization", share: 40, fields: [
      f("Needed", "Storage Blob Data Contributor", "A data role. You have it through the group data-platform-engineers on this account.", true),
      f("Not enough", "Contributor, Owner", "Control-plane roles. With Entra auth they return 403 AuthorizationPermissionMismatch.")
    ] }],
      raw: "$ az storage fs file upload --account-name stottrawprod01 --auth-mode login \\\n    -f raw -s ./sample.json -p play_events/date=2026-11-23/sample.json\n\nPUT https://stottrawprod01.dfs.core.windows.net/raw/play_events/date=2026-11-23/sample.json?resource=file\nAuthorization: Bearer <token for https://storage.azure.com/>" } });

  S.push({ n: 16, from: "sa", to: "eng", type: "resp", ms: 90, info: "201 Created (data role via group)",
    caption: "The storage service, not ARM, checks your data role and accepts the file.",
    why: "You have now seen both doors. When a data engineer says 'I am Contributor but get 403 reading the lake', you know exactly why.",
    deep: "Data-plane logs for this write appear only if you enabled diagnostic settings on the storage account's blob service (StorageWrite category). The Activity log in step 12 will never show it.",
    say: "Two questions on every access issue: which plane, and which role at which scope.",
    tip: "Data-plane success.",
    decode: { parts: [{ name: "Response", share: 100, fields: [
      f("Status", "201 Created", "File written."),
      f("Logged in Activity log?", "No", "Data-plane events need storage diagnostic logs (Session 2.6)."),
      f("x-ms-request-id", "5d2a…", "Per-request id from the storage service.", true)
    ] }],
      raw: "HTTP/1.1 201 Created\nx-ms-request-id: 5d2a…\nx-ms-version: 2023-11-03\nLast-Modified: Mon, 23 Nov 2026 04:32:10 GMT" } });

  S.push({ n: 17, from: "sa", to: "cost", type: "resp", at: NEXT, ms: 300, info: "Next morning: cost rolls up resource → RG → sub → MG",
    caption: "Next morning, cost analysis at mg-data shows yesterday's spend grouped by subscription, resource group and the cost-centre tag. The lake costs a few rupees so far; dev already shows a forgotten VM.",
    why: "The hierarchy you built is also how the bill is read. Good structure plus required tags turns 'why is Azure expensive?' into 'this resource group, this owner'.",
    deep: "Costs roll up the same scopes as RBAC: resource, group, subscription, management group, billing account. Group by tag works only for resources that carry the tag (tag inheritance in Cost Management settings can apply subscription and group tags to usage for reporting). Exports can send daily cost data to a storage account, which a data team then models in Fabric or Power BI (Session 2.11).",
    say: "I make cost a dataset: daily exports to the lake, a FinOps model, and a dashboard by owner tag, reviewed with each team monthly.",
    tip: "Read the bill by the same hierarchy.",
    decode: { parts: [{ name: "Yesterday at mg-data", share: 70, fields: [
      f("sub-ott-data-prod", "₹ 412", "Mostly the lake and its diagnostics so far.", true),
      f("sub-ott-data-dev", "₹ 1,860", "A Standard_D8s_v5 VM left running over the weekend.", true),
      f("Untagged", "₹ 0", "Required-tag policy means no 'unknown owner' line.", true)
    ] }, { name: "Next action", share: 30, fields: [
      f("Dev VM", "auto-shutdown at 20:00", "Or a budget action group that deallocates dev at 100%.", true)
    ] }],
      raw: "Cost analysis · scope mg-data · Yesterday · Group by: Subscription, Resource group\nsub-ott-data-dev   rg-ott-sandbox       1,860.20\nsub-ott-data-prod  rg-ott-ingest-prod     412.05\nTotal                                  2,272.25 INR (E.G.)" } });
})();
