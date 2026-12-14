/* ===== Session 2.1: failures + teach content (part C) ===== */
(function () {
  var M = window.COURSE.modules.az1;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  function fd(raw, k, v, note) { return { parts: [{ name: "Failure", share: 100, fields: [f(k, v, note, true)] }], raw: raw }; }
  var NEXT = 50700000 + 82800000;

  M.failures = [
    { id: "none", label: "Healthy", note: "" },
    { id: "region", label: "Policy deny: wrong region", killNodes: [],
      note: "You copied a create command from a tutorial. It says -l eastus. The 'Allowed locations' policy on mg-streamco only allows centralindia and southindia.",
      fix: "Fix: re-run with -l centralindia. Prevent it: set az config set defaults.location=centralindia, give the Bicep parameter an @allowed list, and keep the policy. The deny is the guardrail working, not a bug. Read the error: it names the policy assignment and its scope, so you know exactly who owns it.",
      patch: {
        3: { info: "az group create -n rg-ott-ingest-prod -l eastus", caption: "You run a create command copied from a tutorial. The region is East US, not Central India.", why: "Defaults and copied snippets are the most common way data ends up in the wrong country." },
        5: [{ type: "fail", info: "RequestDisallowedByPolicy: Allowed locations", ms: 40,
              caption: "RBAC passed, but policy evaluation fails: 'Allowed locations' assigned at mg-streamco denies eastus. ARM stops the request before anything is created.",
              why: "Policy is evaluated for every principal, including Owners and pipelines. A Deny anywhere above wins.",
              tip: "Denied by an inherited policy.",
              decode: fd("{\"error\":{\"code\":\"RequestDisallowedByPolicy\",\n \"target\":\"rg-ott-ingest-prod\",\n \"message\":\"Resource 'rg-ott-ingest-prod' was disallowed by policy. Policy identifiers: '[{\\\"policyAssignment\\\":{\\\"name\\\":\\\"Allowed locations\\\",\\\"id\\\":\\\"/providers/Microsoft.Management/managementGroups/mg-streamco/providers/Microsoft.Authorization/policyAssignments/allowed-locations\\\"}}]'.\"}}",
                "Error", "RequestDisallowedByPolicy", "The message names the assignment id. Its scope (mg-streamco) tells you which team owns the rule.") },
            { n: "5b", from: "eng", to: "arm", type: "req", ms: 180, info: "Re-run with -l centralindia → policy passes",
              caption: "You re-run with Central India. RBAC and policy pass and the flow continues as normal.", why: "Nothing was created by the denied call, so there is nothing to clean up.", tip: "Retry with an allowed region." }]
      } },
    { id: "wrongsub", label: "Wrong subscription context", killNodes: [],
      note: "Yesterday you tested something in dev. Today you forgot az account set. The CLI's default subscription is still sub-ott-data-dev.",
      fix: "Fix: delete the stray group in dev, re-deploy in prod. Prevent it: run az account show before every write (or put the subscription in your shell prompt), always pass --subscription in scripts, use separate CLI config folders per environment (AZURE_CONFIG_DIR), and let prod change only through a pipeline whose service connection is pinned to the prod subscription.",
      patch: {
        3: { info: "az group create … (CLI default is sub-ott-data-dev!)", caption: "You run the same create command, but skipped az account set. The CLI uses its default subscription: dev.", why: "The command was right; the context was wrong. Nothing warns you." },
        6: { to: "dev", info: "Request scoped to /subscriptions/<dev-id>", caption: "ARM checks the dev subscription, not prod. Your Contributor role from mg-data covers dev too, so everything passes.", why: "Inheritance that made step 4 easy also means the mistake is allowed." },
        7: { from: "arm", to: "dev", info: "201 Created in sub-ott-data-dev", caption: "The 'prod' resource group is created in the dev subscription.", why: "Wrong bill, wrong network, wrong policies, and prod pipelines cannot see it." },
        8: null, 9: null, 10: null, 11: null, 12: null, 13: null, 14: null, 15: null, 16: null,
        17: [{ from: "arm", to: "sub", type: "fail", at: NEXT, info: "Prod pipeline: ResourceGroupNotFound in sub-ott-data-prod",
               caption: "Next morning the prod ingestion pipeline fails: the resource group it expects in the prod subscription does not exist.",
               why: "Resource ids include the subscription id. Same name, different subscription, different resource.", tip: "Created in the wrong subscription.",
               decode: fd("(ResourceGroupNotFound) Resource group 'rg-ott-ingest-prod' could not be found.\nCode: ResourceGroupNotFound\n\n$ az account show --query name -o tsv\nsub-ott-data-dev        <- the real cause", "Error", "ResourceGroupNotFound", "Check az account show first. Then search across subscriptions with Resource Graph: az graph query -q \"resourcecontainers | where name == 'rg-ott-ingest-prod'\".") },
             { n: "17b", from: "dev", to: "cost", type: "fail", ms: 300, info: "Dev budget charged for 'prod' resources",
               caption: "Cost analysis shows a prod-tagged group inside the dev subscription.", why: "A tag says env=prod, the subscription says dev. Reports by subscription and by tag now disagree.", tip: "Billing confusion follows." }]
      } },
    { id: "provider", label: "New subscription: provider not registered", killNodes: [],
      note: "The platform team has just vended a brand-new subscription for the IPL season. Nobody has deployed storage into it yet.",
      fix: "Fix: az provider register -n Microsoft.Storage --wait, then retry. Prevent it: register every provider your platform needs when the subscription is created (subscription vending), and list them in your IaC. Registration needs */register/action, which Contributor has but custom roles often forget.",
      patch: {
        9: [{ type: "fail", info: "MissingSubscriptionRegistration: Microsoft.Storage", ms: 30,
              caption: "ARM rejects the storage account: this subscription is not registered to use the Microsoft.Storage namespace.",
              why: "Resource providers are opt-in per subscription. The portal often registers them on first use; CLI, Bicep and pipelines usually do not.", tip: "Provider not registered.",
              decode: fd("{\"error\":{\"code\":\"MissingSubscriptionRegistration\",\n \"message\":\"The subscription is not registered to use namespace 'Microsoft.Storage'. See https://aka.ms/rps-not-found for how to register subscriptions.\"}}",
                "Error", "MissingSubscriptionRegistration", "An ARM-side error: nothing reached the service. Safe to retry after registering.") },
            { n: "9b", from: "eng", to: "sub", type: "hit", ms: 120000, info: "az provider register -n Microsoft.Storage --wait",
              caption: "You register the provider. It takes a minute or two.", why: "One-time per subscription per namespace.", tip: "Register, then retry.",
              decode: fd("$ az provider register -n Microsoft.Storage --wait\n$ az provider show -n Microsoft.Storage --query registrationState -o tsv\nRegistered", "Action", "Registering → Registered", "Needs */register/action on the subscription.") },
            { n: "9c", info: "Retry: provider registered · quota OK", caption: "You re-run the deployment. Registration and quota checks pass and the flow continues." }]
      } },
    { id: "locked", label: "Accidental delete, lock saves it", killNodes: [],
      note: "A teammate cleaning up dev runs az group delete with the wrong group name: the prod one.",
      fix: "The lock did its job. Follow-ups: alert on lock deletion in the Activity log, keep lock removal to Owners via just-in-time elevation, and add blob soft delete plus versioning, because the lock does not stop someone deleting files through the data plane.",
      patch: {
        13: [{}, { n: "13b", from: "eng", to: "arm", type: "fail", ms: 400, info: "az group delete -n rg-ott-ingest-prod → ScopeLocked",
                   caption: "Ten minutes later a teammate deletes the wrong group. ARM refuses: the scope is locked.",
                   why: "Locks are checked by ARM for every principal, including Owners and Terraform. Removing the lock is a separate, deliberate, logged act.",
                   tip: "ScopeLocked: the lock blocked the delete.",
                   decode: fd("$ az group delete -n rg-ott-ingest-prod --yes\n(ScopeLocked) The scope '/subscriptions/8f3c…/resourceGroups/rg-ott-ingest-prod' cannot perform delete operation because following scope(s) are locked: '/subscriptions/8f3c…/resourceGroups/rg-ott-ingest-prod'. Please remove the lock and try again.",
                     "Error", "ScopeLocked", "The denied attempt is still written to the Activity log, so you can see who tried.") }]
      } },
    { id: "nolock", label: "Accidental delete, no lock", killNodes: ["rg", "sa"],
      note: "Same mistaken delete, but this team never added a lock. The crosses show the state after the delete.",
      fix: "Recovery: recreate the resource group, then try to restore the deleted storage account (Azure supports recovering a deleted account within 14 days if no account with the same name was created since; not guaranteed), else re-ingest from the source. Prevent it: CanNotDelete lock on stateful prod groups, prod deletes only through reviewed pipelines, separate dev and prod subscriptions so a dev clean-up cannot even see prod.",
      patch: {
        13: { type: "fail", info: "az group delete -n rg-ott-ingest-prod --yes (meant the dev group)", caption: "A teammate cleaning up dev deletes the prod group by name. There is no lock and they have Contributor, so ARM accepts.", why: "Deleting a group deletes everything in it. That is the feature that makes lab clean-up easy, and the risk here.", tip: "Delete accepted." },
        14: { from: "arm", to: "rg", type: "fail", ms: 240000, info: "Group deleted: lake and 3 days of raw events gone", caption: "Over about four minutes ARM deletes the storage account and then the group.", why: "The only raw copy of three days of play events is gone. Downstream tables can be rebuilt only if the source still has the data." },
        15: { type: "fail", info: "Ingest writes fail: 404 / name not resolvable", caption: "The ingestion job's writes to stottrawprod01 fail.", why: "The DNS name belonged to the account; it no longer exists." },
        16: null,
        17: { type: "fail", info: "Recovery attempt: recreate RG, restore deleted account (≤14 days)", caption: "Next morning you recreate the group and try to restore the deleted account from the portal's deleted-accounts list.", why: "Recovery may work, but it is best effort. A lock would have cost nothing." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "For StreamCo, say at which scope (tenant root, mg-streamco, mg-data, subscription, resource group, resource) you would put each, and why: (a) 'Allowed locations: India only' policy, (b) Contributor for the data-platform-engineers group, (c) a monthly budget for the whole data organisation, (d) a delete lock on the raw-events lake, (e) tag owner=data-platform.",
      hint1: "Ask for each: who should it apply to, and should future subscriptions get it automatically?",
      hint2: "Tags do not inherit; locks and RBAC do; policy is best set as high as it is true.",
      solution: "(a) mg-streamco, because it is a company-wide data-residency rule and new subscriptions inherit it. (b) mg-data if the group should work in every data subscription, or each subscription if prod should be tighter (common: Contributor on dev, Reader plus just-in-time on prod). (c) mg-data, so prod, dev and future subscriptions roll up. (d) rg-ott-ingest-prod (or the storage account itself); never the whole subscription, or deployments that replace resources start failing. (e) on the resource group and, via a Modify policy or IaC, on every resource, because tags do not inherit.",
      why: "Interviewers and AZ-104 both test 'which scope'. The strong signal is saying what inherits and what does not, and choosing the scope by who it must apply to in future." },
    { level: "Medium", task: "Design StreamCo's subscriptions and resource groups for the viewing-analytics platform: Event Hubs ingest, ADLS Gen2 lake, Data Factory, Databricks, a Fabric capacity, Log Analytics, Key Vault. Environments: dev, test, prod. Give names, what goes in each group, and one sentence on why.",
      hint1: "Start from lifecycle: what is deployed and deleted together?",
      hint2: "Shared platform pieces (monitoring, networking) often live in their own subscription under a platform management group.",
      solution: "Management groups: mg-streamco › mg-platform (sub-connectivity, sub-management) and mg-data › mg-data-prod (sub-ott-data-prod) and mg-data-nonprod (sub-ott-data-dev, sub-ott-data-test). In each data subscription: rg-ott-ingest-<env> (Event Hubs namespace, lake storage account), rg-ott-transform-<env> (Data Factory, Databricks workspace and its access connector), rg-ott-serve-<env> (Fabric capacity), rg-ott-shared-<env> (Key Vault, private DNS links). Log Analytics central in sub-management. Why: prod is isolated for blast radius, budget and limits; groups follow lifecycle so a transform rebuild never touches the lake; policies attach once at mg-data-prod.",
      why: "There is no single right layout; reviewers look for lifecycle-based groups, prod isolation, a place for shared platform services and naming that a script can parse. Note Databricks also creates a managed resource group you do not control." },
    { level: "Hard", task: "The platform lead says: 'Let us keep the whole company, all teams and environments, in one subscription. Simpler.' Make the case for and against in five sentences with specific limits and risks, then propose the minimum structure you would accept.",
      hint1: "Think blast radius, billing, access, limits and throttling.",
      hint2: "980 resource groups, regional quotas such as vCPUs, ARM write throttling per subscription, one Owner can do anything everywhere.",
      solution: "For: one network, one set of role assignments, no cross-subscription plumbing, easy to start. Against: any Owner or Contributor can affect every team's resources; one runaway job or misconfigured policy hits everyone; quotas (vCPU per region, storage accounts per region, 980 groups) and ARM throttling are shared, so a heavy Terraform run from one team can 429 another's deployment; billing by team relies entirely on perfect tagging; dev experiments sit next to prod data. Minimum: separate prod and non-prod subscriptions under one management group, policy and budgets at the management group, so the 'simple' part survives and the riskiest part (prod next to dev) does not.",
      why: "Senior answers concede the real benefit, then quantify the risk and offer a small, cheap step rather than a 40-subscription landing zone." },
    { level: "Debug", task: "A GitHub Actions pipeline runs terraform apply and fails: \"AuthorizationFailed: The client 'a7c2…' with object id '5e91…' does not have authorization to perform action 'Microsoft.Storage/storageAccounts/write' over scope '/subscriptions/1d4b…/resourceGroups/rg-ott-ingest-dev' or the scope is invalid.\" The same code worked from your laptop yesterday. Find the cause and list the checks in order.",
      hint1: "Who is 'the client'? Is it you?",
      hint2: "Compare the subscription id in the scope with the one you expect, and look up roles for that object id including inherited ones.",
      solution: "The client is the pipeline's service principal, not your user; on your laptop you used your own Contributor role inherited from mg-data. Checks: (1) is 1d4b… the intended subscription (ARM_SUBSCRIPTION_ID in the workflow)? (2) az role assignment list --assignee 5e91… --all --include-inherited: does the principal have Contributor (or a custom role with Microsoft.Storage/storageAccounts/write) at the group, subscription or a parent management group? (3) if just assigned, wait a few minutes and re-run; (4) check for deny assignments on the scope. Fix: assign the role to the pipeline identity at the narrowest scope that covers what it deploys (the resource group or subscription), ideally with workload identity federation rather than a client secret.",
      why: "AuthorizationFailed always names three things: who, what action, which scope. Reading all three solves most cases in minutes. 'It works on my machine' in cloud usually means 'my identity has a role the pipeline's does not'." }
  ];

  M.mistakes = [
    { m: "Running writes without checking which subscription the CLI is pointed at.", fix: "az account show before every write, --subscription in every script, and prod changes only through a pipeline pinned to prod." },
    { m: "Expecting tags on a resource group to appear on the resources inside.", fix: "Tags do not inherit. Use a Modify policy ('Inherit a tag from the resource group if missing') or set tags in IaC; Cost Management tag inheritance only affects cost reports." },
    { m: "Thinking the resource group's region limits where its resources can be.", fix: "The group's location is metadata only. Keep resources aligned for sanity, but check each resource's own location." },
    { m: "Putting a ReadOnly lock on a storage account or a whole subscription.", fix: "ReadOnly blocks POST actions like listKeys and many updates, breaking portal blades and pipelines. Use CanNotDelete unless you have tested ReadOnly." },
    { m: "Believing a lock protects the data inside.", fix: "Locks guard ARM operations. Files deleted through the blob or dfs API need soft delete, versioning or immutability." },
    { m: "Assigning roles to individual people at the subscription scope.", fix: "Assign to groups at the highest scope that is still least privilege, and review with access reviews (Session 2.2)." },
    { m: "Turning on a new Deny policy at the root on a Friday.", fix: "Audit first, read the compliance results, then Deny. Use exemptions for known exceptions." },
    { m: "Treating a budget as a spending cap.", fix: "Budgets alert; they do not stop resources, and cost data lags by hours. Add auto-shutdown and action-group automation for dev." }
  ];

  M.daily = [
    { p: "AuthorizationFailed ... does not have authorization to perform action X over scope Y.", fix: "Read who (object id), what (action) and where (scope). Check role assignments for that principal at that scope including inherited ones; wait a few minutes after a new assignment; check deny assignments." },
    { p: "RequestDisallowedByPolicy.", fix: "The message names the policy assignment id and scope. Change the request to comply, or ask the owner of that scope for an exemption. Do not ask for Owner: Owners are denied too." },
    { p: "MissingSubscriptionRegistration for Microsoft.DataFactory or Microsoft.Databricks.", fix: "az provider register -n <namespace> --wait, then retry. Add the namespace to the subscription-vending checklist." },
    { p: "ScopeLocked when a pipeline replaces a resource.", fix: "Something in the deployment deletes (Terraform replace, complete mode). Change the plan to update in place, or remove the lock deliberately in a reviewed step and re-add it." },
    { p: "429 TooManyRequests during a big Terraform run.", fix: "ARM is throttling the subscription. Honour Retry-After, lower Terraform -parallelism, cache reads, and split very large estates across subscriptions." },
    { p: "'Where is that resource?' Nobody knows which subscription it is in.", fix: "Azure Resource Graph: az graph query -q \"resources | where name =~ 'stottrawprod01' | project subscriptionId, resourceGroup, location\". Works across every subscription you can read." },
    { p: "Moving a subscription to another management group is greyed out.", fix: "You need Owner (or equivalent) on the subscription and management-group write on the target parent. Hierarchy protection settings may also require it." }
  ];

  M.interview = [
    { q: "Explain the Azure resource hierarchy and why management groups exist.",
      a: "Top to bottom: the Entra tenant with its tenant root management group, management groups that can nest up to six levels, subscriptions, resource groups, then resources. RBAC role assignments, Azure Policy and locks set at a scope are inherited by everything below it, and costs roll up the same way. Management groups exist so I can set rules and access once for many subscriptions, for example 'India regions only' for the whole company and 'Contributor for data engineers' for all data subscriptions, and every new subscription placed there gets them automatically.",
      followUp: "Do tags inherit? (No. Use a Modify policy or IaC. That surprises a lot of people.)" },
    { q: "When would you create a new subscription instead of a new resource group?",
      a: "When I need a different boundary for billing, access, limits or blast radius. Prod versus non-prod is the minimum. Beyond that, a separate subscription per major workload or team when budgets, owners or compliance differ, or when quotas and ARM throttling would collide. A new resource group is enough when the same team owns it, the environment is the same and it just has a different lifecycle.",
      followUp: "What does each extra subscription cost you? (Networking set-up and peering, identity and role set-up, policies, budgets and provider registration. That is why teams automate subscription vending.)" },
    { q: "Walk me through what happens when you run az group create.",
      a: "The CLI gets an Entra token for management.azure.com and sends a PUT to Azure Resource Manager with the subscription and group in the path. ARM authenticates the token, authorizes the action against role assignments at that scope or above, evaluates inherited Azure Policy (a deny stops it here), checks the subscription is enabled and within limits, creates the group, writes the Activity log and returns 201. For a resource such as a storage account it also checks provider registration and quota, then forwards to the resource provider, which usually answers 202 and finishes asynchronously.",
      followUp: "Which errors come from ARM and which from the service? (ARM: AuthorizationFailed, RequestDisallowedByPolicy, MissingSubscriptionRegistration, quota, ScopeLocked, 429. Service: name already taken, SKU not available, capacity.)" },
    { q: "What is the difference between the control plane and the data plane in Azure?",
      a: "The control plane is Resource Manager at management.azure.com: creating, configuring and deleting resources, governed by RBAC actions, policy and locks, logged in the Activity log. The data plane is the service's own endpoint, such as the storage account's dfs endpoint or a SQL database: reading and writing the data, governed by data actions or the service's own permissions and logged in the service's diagnostic logs. Owner on a storage account does not by itself let you read files with Entra auth; you need a data role like Storage Blob Data Reader.",
      followUp: "How could an Owner still read the data? (By listing the account keys, a control-plane action, unless shared-key access is disabled.)",
      trap: "Trap: 'Owner can do everything.' Owner can manage everything on the control plane, but data access with Entra auth needs data roles, locks still block Owners, and policy denies apply to Owners too." },
    { q: "How do locks work, and when would you not use ReadOnly?",
      a: "There are two: CanNotDelete blocks deletes, ReadOnly blocks deletes and changes. They are inherited downward and apply to everyone, including Owners, until someone with Microsoft.Authorization/locks permissions removes them. I use CanNotDelete on stateful production groups such as the lake. I avoid ReadOnly on storage accounts, app services or whole subscriptions because it also blocks POST operations like listing keys or some scale actions, which breaks portals and pipelines in non-obvious ways. And locks do not protect data deleted through the data plane.",
      followUp: "A Terraform apply fails with ScopeLocked on a resource it only meant to update. Why? (The plan is a replace, destroy then create, usually because an immutable property changed.)" },
    { q: "How do you control cost from day one on a new Azure data platform?",
      a: "Structure and tags first: subscriptions per environment, resource groups by workload, required owner and cost-centre tags enforced by policy. Then budgets at the management group and per subscription with actual and forecast alerts to an action group, auto-shutdown on dev compute, and a weekly look at cost analysis grouped by resource group and tag. Cost data lands within about a day, so budgets are early warnings, not caps. Later, exports to the lake and a FinOps dashboard, plus reservations or savings plans for steady workloads.",
      followUp: "Does a budget stop resources at 100 percent? (No, unless you wire automation to the action group. Only free-trial spending limits stop resources.)" }
  ];

  M.spoken60 = "In Azure everything sits in a hierarchy: the Entra tenant and its root management group, management groups, subscriptions, resource groups, then resources. Access through RBAC, guardrails through Azure Policy, and locks are set at a scope and inherited by everything below; costs roll up the same way; tags do not inherit. Every create, change or delete goes through Azure Resource Manager, which checks the caller's token, their role at that scope or above, every inherited policy, the subscription's state, provider registration and quota, then hands the work to the resource provider and logs it in the Activity log. For a streaming data platform I put company-wide rules like India-only regions on a top management group, separate prod and non-prod subscriptions for blast radius, billing and limits, group resources by lifecycle, put CanNotDelete locks on the lake, and set budgets with forecast alerts before the first pipeline runs.";

  M.glossary = [
    { term: "Entra tenant", plain: "Your organisation's directory of users, groups and apps.", formal: "A dedicated Microsoft Entra ID instance; every subscription trusts exactly one tenant for authentication.", example: "streamco.onmicrosoft.com." },
    { term: "Tenant root group", plain: "The top management group, created automatically.", formal: "The root management group whose id equals the tenant id; all management groups and subscriptions fold up into it.", example: "Policies here apply to everything in StreamCo." },
    { term: "Management group", plain: "A folder of subscriptions for shared rules and access.", formal: "A scope above subscriptions for RBAC, Policy and budgets; up to six levels below the root, 10,000 per tenant.", example: "mg-data holding prod and dev data subscriptions." },
    { term: "Subscription", plain: "A billing, limit and access boundary for resources.", formal: "A logical container linked to a billing account and trusting one tenant; quotas and ARM throttling apply per subscription.", example: "sub-ott-data-prod." },
    { term: "Resource group", plain: "A box of resources that live and die together.", formal: "A container of resources within one subscription; holds metadata in one region; cannot nest; deleting it deletes its contents.", example: "rg-ott-ingest-prod." },
    { term: "Resource", plain: "One manageable thing you create.", formal: "An instance of a resource type exposed by a resource provider, identified by a resource id.", example: "The storage account stottrawprod01." },
    { term: "Azure Resource Manager (ARM)", plain: "Azure's single front door for managing resources.", formal: "The deployment and management service at management.azure.com that authenticates, authorizes, applies policy, routes to resource providers and logs operations.", example: "Portal, CLI and Terraform all call it." },
    { term: "Resource provider", plain: "The service that actually builds a type of resource.", formal: "A namespace (Microsoft.Storage) offering resource types; a subscription must be registered to use it.", example: "Microsoft.DataFactory for ADF." },
    { term: "Scope", plain: "The level at which a setting applies.", formal: "A management group, subscription, resource group or resource path that RBAC, Policy, locks and budgets attach to and inherit from.", example: "/providers/Microsoft.Management/managementGroups/mg-data." },
    { term: "Azure Policy", plain: "Rules about how resources may be configured.", formal: "Definitions with effects (Deny, Audit, Modify, Append, DeployIfNotExists) assigned at a scope and evaluated by ARM.", example: "Allowed locations: centralindia, southindia." },
    { term: "Resource lock", plain: "A guard against deleting or changing something.", formal: "CanNotDelete or ReadOnly, applied at a scope, enforced by ARM for all principals, inherited downward.", example: "lock-no-delete on the lake's group." },
    { term: "Tag", plain: "A label on a resource for ownership and cost.", formal: "A name-value pair (up to 50 per resource) on resources, groups and subscriptions; not inherited by default.", example: "cost-centre=ott-analytics." },
    { term: "Activity log", plain: "The record of who changed what.", formal: "Subscription-level log of control-plane events and service health, retained 90 days unless exported.", example: "Who deleted the dev VM on Saturday." },
    { term: "Budget", plain: "A spending threshold that sends alerts.", formal: "A Cost Management object at a scope with amount, period and actual or forecast alert conditions linked to action groups.", example: "₹3,00,000 per month on mg-data." },
    { term: "Quota", plain: "How much of something a subscription may use.", formal: "Per-subscription, often per-region limits on resource counts or capacity; many adjustable by request.", example: "Total regional vCPUs in Central India." },
    { term: "Landing zone", plain: "A ready-made, governed home for workloads.", formal: "Cloud Adoption Framework pattern of management groups, subscriptions, policies, networking and identity set up before workloads arrive.", example: "mg-data-prod with policies and a vended subscription." }
  ];

  M.flashcards = [
    { q: "Order the Azure hierarchy top to bottom.", a: "Tenant (root management group) → management groups → subscription → resource group → resource." },
    { q: "Which inherit downward: RBAC, Policy, locks, tags?", a: "RBAC, Policy and locks inherit. Tags do not." },
    { q: "Max management-group depth?", a: "Six levels below the tenant root group (excluding root and subscriptions)." },
    { q: "Resource groups per subscription?", a: "980." },
    { q: "Can a resource group hold resources in other regions?", a: "Yes. The group's location is only its metadata location." },
    { q: "Two lock types?", a: "CanNotDelete and ReadOnly. Both apply to Owners." },
    { q: "Who can create or remove locks?", a: "Owner and User Access Administrator (Microsoft.Authorization/locks/*). Not Contributor." },
    { q: "Fix for MissingSubscriptionRegistration?", a: "az provider register -n <namespace> --wait, then retry." },
    { q: "Error when a policy blocks a request?", a: "RequestDisallowedByPolicy, naming the assignment and its scope." },
    { q: "Activity log retention?", a: "90 days; export to Log Analytics to keep longer." },
    { q: "Does a budget stop resources?", a: "No. It alerts, with data lagging hours. Automate via action groups if needed." },
    { q: "Control plane vs data plane endpoint for storage?", a: "management.azure.com vs <account>.blob/.dfs.core.windows.net." }
  ];

  M.cheatsheet = [
    "Tenant root MG › MG (≤6 levels) › Subscription › Resource group › Resource",
    "Inherit down: RBAC · Policy · Locks · (costs roll up) | NOT inherited: Tags",
    "Subscription = billing + quota + throttling + access boundary  (prod ≠ dev)",
    "Resource group = lifecycle box · location = metadata only · no nesting · 980/sub",
    "ARM checks: token → RBAC (scope+parents) → Policy (deny wins) → sub state → provider → quota → RP",
    "Errors: AuthorizationFailed · RequestDisallowedByPolicy · MissingSubscriptionRegistration · ScopeLocked · 429",
    "Locks: CanNotDelete (use) · ReadOnly (test first) · ARM only, not data plane",
    "Before writes: az account show   |   Find anything: az graph query",
    "Budget at MG + sub · actual + forecast alerts · alerts ≠ cap",
    "Lab: own RG → tags → budget → … → delete lock → delete RG → remove policy/MGs"
  ];

  M.checklist = [
    { kind: "Explain", text: "The hierarchy, what each scope is for, and what inherits (and that tags do not)" },
    { kind: "Explain", text: "The ARM request path and which errors come from ARM vs the resource provider" },
    { kind: "Explain", text: "Control plane vs data plane, and why Owner may still get 403 on the lake" },
    { kind: "Do", text: "Create management groups, move a subscription, assign a policy, tag, lock and budget, from portal and CLI" },
    { kind: "Do", text: "Design a subscription and resource-group layout for a streaming data platform" },
    { kind: "Debug", text: "Fix AuthorizationFailed, RequestDisallowedByPolicy, MissingSubscriptionRegistration, ScopeLocked and wrong-subscription mistakes" }
  ];

  M.summary = [
    "Azure's containers: tenant and root management group, management groups, subscriptions, resource groups, resources.",
    "RBAC, Policy and locks set at a scope flow down to everything below; costs roll up; tags do not inherit.",
    "Subscriptions separate billing, quotas, throttling and access: prod and non-prod at minimum. Resource groups follow lifecycle.",
    "Every management action goes through Azure Resource Manager, which checks token, role, policy, subscription, provider and quota, then logs it.",
    "Control plane (management.azure.com) and data plane (the service endpoint) use different tokens, roles and logs.",
    "Guardrails from day one: allowed-locations and required-tag policies, CanNotDelete locks on stateful prod, budgets with forecast alerts, and az account show before every write."
  ];

  M.teachBack = "In chat, in your own words: (1) why did your Contributor role work on a subscription where nobody assigned it to you, and why would that same inheritance make the wrong-subscription mistake possible? (2) Name one thing a CanNotDelete lock on the lake protects and one thing it does not. I will give feedback on the gaps.";

  M.next = { id: "az2", label: "Session 2.2", how: "Take the checkpoint quiz, send me your score, the lab answers and your exercise attempts, then say \"next\".", title: "Entra ID, RBAC and managed identities",
    text: "Next we open the two identity boxes in this scene. Who are users, groups, app registrations, service principals and managed identities; how role definitions, assignments and scopes really combine; control-plane versus data roles on the lake; PIM and access reviews; and giving Data Factory and Databricks a managed identity instead of a secret. It opens with recall questions from 2.1 and 1.1." };
})();
