/* ===== Session 2.1: charts + tables, hands-on lab, checkpoint quiz (part D) ===== */
(function () {
  var M = window.COURSE.modules.az1;
  M.compare = {
    bars: [
      { title: "One month of StreamCo spend, by resource group", sub: "₹ thousand, IPL month, illustrative. Only possible to read because every group has an owner and cost-centre tag.",
        rows: [
          { label: "rg-ott-transform-prod", value: 118, show: "₹118k" },
          { label: "rg-ott-serve-prod", value: 45, show: "₹45k" },
          { label: "rg-ott-ingest-prod", value: 41, show: "₹41k" },
          { label: "rg-ott-shared-prod", value: 14, show: "₹14k" },
          { label: "rg-ott-sandbox (dev)", value: 38, show: "₹38k", color: "var(--c-write)" },
          { label: "untagged", value: 1, show: "₹0", color: "var(--c-hit)" }
        ], read: "Transform = Databricks jobs; serve = a Fabric F8 capacity paused at night; ingest = Event Hubs plus the lake; shared = Log Analytics and Key Vault; sandbox = forgotten dev VMs; untagged is zero because the tag policy denies untagged groups. Dev costs almost as much as prod ingest: the usual first finding once groups are lifecycle-based and tagged. Fix with auto-shutdown and a dev budget action, not with a bigger budget." },
      { title: "Where each guardrail is set", sub: "Number of StreamCo scopes each control is assigned at (fewer, higher assignments = less to maintain)",
        rows: [
          { label: "Policy assignments", value: 3, show: "3" },
          { label: "Role assignments (groups)", value: 6, show: "6" },
          { label: "Budgets", value: 4, show: "4" },
          { label: "Locks", value: 3, show: "3" }
        ], read: "Policies sit on mg-streamco, mg-data and mg-data-prod; role assignments mostly on mg-data and the subscriptions; budgets on mg-data plus each subscription; locks only on stateful prod groups. Assign high and inherit. If you find yourself adding the same role or policy to every resource group, move it up a level." }
    ],
    tables: [
      { title: "Scope ladder: what lives where",
        head: ["Scope", "What it is", "Attach here", "Inherits down?", "Limits (E.G., check docs)"],
        rows: [
          ["Tenant root group", "Top management group, id = tenant id", "Company-wide policy (residency), break-glass access", "Yes", "One per tenant"],
          ["Management group", "Folder of subscriptions", "RBAC for many subs, policy and initiatives, budgets", "Yes", "6 levels below root, 10,000 per tenant"],
          ["Subscription", "Billing, quota, throttling, access boundary", "Budgets, RBAC, policy, Activity log, provider registration", "Yes", "980 RGs; regional quotas; ARM throttling"],
          ["Resource group", "Lifecycle container", "RBAC for a team, CanNotDelete lock, budget by RG, deployments", "Yes (not tags)", "800 deployments in history"],
          ["Resource", "One thing", "Fine-grained RBAC (data roles), lock, tags, diagnostic settings", "To child resources", "50 tags"]
        ] },
      { title: "Subscription layouts for a data platform",
        head: ["Layout", "Shape", "Good for", "Watch out for"],
        rows: [
          ["Single subscription", "Everything in one, RGs per env", "Learning, a tiny team", "Dev next to prod data, shared quotas and throttling, billing by tags only"],
          ["Per environment", "sub-data-dev, -test, -prod", "Most data teams starting out", "Workloads with different owners share a sub"],
          ["Per workload and environment", "sub-ott-data-prod, sub-ads-data-prod …", "Several teams, separate budgets", "More networking and identity set-up; automate vending"],
          ["CAF landing zones", "mg-platform (connectivity, management, identity) + mg-landingzones (corp, online) + sandbox", "Enterprises, regulated data", "Over-engineering for 5 engineers; start smaller, same naming"]
        ] },
      { title: "Portal vs CLI for this session's tasks",
        head: ["Task", "Portal path", "az CLI"],
        rows: [
          ["See context", "Top-right account menu → Switch directory; Subscriptions blade", "az account show · az account list -o table"],
          ["Create management group", "Management groups → + Create", "az account management-group create --name mg-data --parent mg-streamco"],
          ["Move a subscription", "Management groups → (mg) → + Add subscription", "az account management-group subscription add --name mg-data --subscription <id>"],
          ["Create resource group", "Resource groups → + Create", "az group create -n <rg> -l centralindia --tags owner=…"],
          ["Tag existing resource", "Resource → Tags", "az tag update --resource-id <id> --operation Merge --tags env=prod"],
          ["Lock", "Resource group → Settings → Locks → + Add", "az lock create --name no-delete --lock-type CanNotDelete -g <rg>"],
          ["Assign a policy", "Policy → Assignments → Assign policy (pick scope)", "az policy assignment create --scope <mg-id> --policy <def> --params …"],
          ["Register provider", "Subscription → Settings → Resource providers", "az provider register -n Microsoft.DataFactory --wait"],
          ["Check quota", "Subscription → Usage + quotas", "az vm list-usage -l centralindia -o table"],
          ["Budget", "Cost Management → Budgets → + Add (pick scope)", "az consumption budget create … (alerts easier in portal or Bicep)"],
          ["Find a resource anywhere", "Resource Graph Explorer", "az graph query -q \"resources | where name =~ '…'\""]
        ] },
      { title: "Locks compared",
        head: ["", "CanNotDelete", "ReadOnly"],
        rows: [
          ["Blocks delete", "Yes", "Yes"],
          ["Blocks updates", "No", "Yes, including some POST actions (list keys, restart)"],
          ["Applies to Owners", "Yes", "Yes"],
          ["Protects data-plane deletes", "No", "No"],
          ["Typical use", "Stateful prod: lake, databases, Key Vault", "Rarely; frozen archives after testing every tool"]
        ] },
      { title: "Exam map for this session",
        head: ["Exam", "What it asks about this", "Depth"],
        rows: [
          ["AZ-900", "Core architectural components: regions, subscriptions, management groups, resource groups; governance basics (Policy, locks, tags); cost management and budgets", "Definitions, which scope for what"],
          ["AZ-104", "Manage subscriptions and governance: management groups, Azure Policy, locks, tags, moving resources, cost management, RBAC at scope", "Hands-on steps, error causes, portal and CLI"],
          ["DP-203 style (DP-203 retired in 2025; successor DP-700 is Fabric-focused)", "Organising a data platform's environments, separating dev and prod, securing and monitoring data resources", "Scenario design; deeper in Sessions 2.4 to 2.10"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 2.1 · A mini landing zone: management groups, policy, tags, lock, budget, clean-up",
    time: "about 40 minutes · about ₹0 if you clean up the same day (management groups, policy, locks and budgets are free; one small LRS storage account costs paise)",
    intro: "You will build StreamCo's structure in miniature in your own free subscription: budget first, then two management groups, move your subscription under them, assign an 'Allowed locations' policy, prove it denies East US, create a tagged resource group with a lock, read the Activity log, and delete everything in the right order. Each step gives the portal path, then the CLI in Cloud Shell (Bash). Do one, check it in the other.",
    steps: [
      { t: "0 · Free account and the budget (before anything else)", body: "Use an Azure free account (new accounts usually get trial credit for 30 days plus some services free for 12 months; read the current offer page) or a Pay-As-You-Go subscription you control. Portal: Cost Management + Billing → Cost Management → Budgets → + Add. Scope: your subscription. Monthly, ₹500. Alerts: Actual 50%, 80%, 100% and Forecasted 100% to your email. If you already made this budget in Lab 1.1, open it and add the forecast alert." },
      { t: "1 · Check where you are", body: "Open Cloud Shell (>_ at the top of the portal), choose Bash. Confirm tenant and subscription, and save the subscription id in a variable. Every later write uses it explicitly.",
        code: "az account show --query \"{sub:name, id:id, tenant:tenantId, user:user.name}\" -o table\nSUB=$(az account show --query id -o tsv); echo $SUB\naz account management-group list -o table   # may be empty or show only the root" },
      { t: "2 · Create two management groups", body: "Portal: search 'Management groups' → + Create → id mg-streamco-lab, display name 'StreamCo Lab'. Then open it → + Create → mg-data-lab. The first time anyone in a tenant uses management groups, Azure creates the tenant root group; this can take a few minutes. If you get a permissions error, your account may not be allowed to create management groups in this tenant (check hierarchy settings); you can still do steps 5 to 9 at subscription scope.",
        code: "az account management-group create --name mg-streamco-lab --display-name \"StreamCo Lab\"\naz account management-group create --name mg-data-lab --display-name \"Data Lab\" --parent mg-streamco-lab\naz account management-group show --name mg-streamco-lab --expand --recurse -o json | head -40" },
      { t: "3 · Move your subscription under mg-data-lab", body: "Portal: Management groups → mg-data-lab → + Add subscription → pick yours. You need Owner on the subscription (you have it on a free account). The move can take a few minutes to show.",
        code: "az account management-group subscription add --name mg-data-lab --subscription $SUB\naz account management-group subscription show-sub-under-mg --name mg-data-lab -o table" },
      { t: "4 · Assign 'Allowed locations' at mg-streamco-lab", body: "Portal: Policy → Assignments → Assign policy → Scope: mg-streamco-lab → Policy definition: search 'Allowed locations' (built-in) → Parameters: Central India, South India → Review + create. New assignments can take several minutes (up to about 30) to start denying. Question for chat: why assign at mg-streamco-lab and not at your subscription?",
        code: "DEF=$(az policy definition list --query \"[?displayName=='Allowed locations'].name\" -o tsv); echo $DEF\nMG=/providers/Microsoft.Management/managementGroups/mg-streamco-lab\naz policy assignment create --name allowed-loc-lab --display-name \"Allowed locations (lab)\" \\\n  --scope $MG --policy $DEF \\\n  --params '{\"listOfAllowedLocations\":{\"value\":[\"centralindia\",\"southindia\"]}}'" },
      { t: "5 · Prove the guardrail and create the real group", body: "Try East US first. When the policy is active you get RequestDisallowedByPolicy; copy the assignment id from the message into your notes. If it still succeeds, the policy has not applied yet: delete that group, wait ten minutes and retry. Then create the real group in Central India with four tags.",
        code: "az group create -n rg-ott-lab-eastus -l eastus --subscription $SUB      # expect: RequestDisallowedByPolicy\naz group create -n rg-ott-lab -l centralindia --subscription $SUB \\\n  --tags owner=$(az account show --query user.name -o tsv) cost-centre=ott-analytics env=lab course=cloud-2.1" },
      { t: "6 · Tags do not inherit: see it", body: "Create a tiny LRS storage account (LRS keeps it in the free tier; prod would be ZRS) with hierarchical namespace on, then compare the group's tags with the account's. Portal: storage account → Tags. Then add one tag to the account with merge.",
        code: "SA=stottlab$RANDOM\naz storage account create -n $SA -g rg-ott-lab -l centralindia --sku Standard_LRS --kind StorageV2 \\\n  --hns true --allow-blob-public-access false --min-tls-version TLS1_2 --subscription $SUB\naz group show -n rg-ott-lab --query tags\naz storage account show -n $SA -g rg-ott-lab --query tags      # null: nothing inherited\naz tag update --resource-id $(az storage account show -n $SA -g rg-ott-lab --query id -o tsv) \\\n  --operation Merge --tags cost-centre=ott-analytics" },
      { t: "7 · Lock it and try to delete", body: "Portal: rg-ott-lab → Settings → Locks → + Add → CanNotDelete. Then try deleting the group and read the error code.",
        code: "az lock create --name lock-no-delete --lock-type CanNotDelete -g rg-ott-lab --notes \"Lab 2.1\"\naz group delete -n rg-ott-lab --yes     # expect: ScopeLocked\naz lock list -g rg-ott-lab -o table" },
      { t: "8 · Read the Activity log and your limits", body: "Portal: rg-ott-lab → Activity log (filter last hour). Find your create, the lock, the failed delete and the policy deny (look in the subscription's Activity log for the deny). Then check provider registration and a quota.",
        code: "az monitor activity-log list --offset 1h --subscription $SUB \\\n  --query \"[].{time:eventTimestamp, op:operationName.value, status:status.value}\" -o table | head -25\naz provider show -n Microsoft.DataFactory --query registrationState -o tsv\naz vm list-usage -l centralindia -o table | head -8" },
      { t: "9 · Clean-up, in the right order", body: "Lock first (or the delete fails), then the group, then the policy assignment, then move the subscription back to the tenant root group, then delete the child management group before its parent. Keep the budget. Portal equivalents: Locks → Delete; Resource groups → Delete; Policy → Assignments → Delete; Management groups → (mg) → subscription '…' → Move to root; Management groups → Delete.",
        code: "az lock delete --name lock-no-delete -g rg-ott-lab\naz group delete -n rg-ott-lab --yes --subscription $SUB\naz policy assignment delete --name allowed-loc-lab --scope $MG\nROOT=$(az account show --query tenantId -o tsv)\naz account management-group subscription add --name $ROOT --subscription $SUB   # back to root\naz account management-group delete --name mg-data-lab\naz account management-group delete --name mg-streamco-lab\naz group list --subscription $SUB -o table    # rg-ott-lab gone within minutes" }
    ],
    done: "Send in chat: (1) the policy assignment id from your RequestDisallowedByPolicy message, (2) the storage account's tags before and after step 6, (3) the exact ScopeLocked error line, (4) Microsoft.DataFactory's registration state, (5) confirmation that rg-ott-lab and both management groups are gone, and your answer to the step 4 question."
  };

  M.quiz = {
    pass: 5,
    items: [
      { q: "StreamCo wants every current and future data subscription to allow only Indian regions. Where do you assign the policy?",
        options: ["On each resource group", "On the management group that holds the data subscriptions (or higher)", "In each engineer's CLI defaults"], answer: 1,
        explain: "Policy assigned at a management group is inherited by every subscription placed under it, including future ones. CLI defaults help people, but do not enforce anything." },
      { q: "An engineer with Owner on the subscription cannot delete a resource group and gets ScopeLocked. Why?",
        options: ["Owner is not enough to delete resource groups", "A lock on that scope or a parent blocks deletes for everyone until it is removed", "The subscription is disabled"], answer: 1,
        explain: "Locks apply to all principals, Owners included. The Owner can remove the lock, which is a separate, logged action." },
      { q: "The first Bicep deployment of Data Factory into a new subscription fails with MissingSubscriptionRegistration. Best fix?",
        options: ["Ask for Owner", "Register the Microsoft.DataFactory resource provider on the subscription, then retry", "Deploy to another region"], answer: 1,
        explain: "Resource providers are registered per subscription. az provider register -n Microsoft.DataFactory --wait fixes it; add it to your subscription set-up checklist." },
      { q: "You tag a resource group env=prod. A week later, cost analysis grouped by env shows its storage account under 'untagged'. Why?",
        options: ["Cost data is a week late", "Tags on a resource group are not inherited by its resources", "Storage accounts cannot have tags"], answer: 1,
        explain: "Use a Modify policy to inherit the tag, set it in IaC, or enable tag inheritance in Cost Management for reporting." },
      { q: "Which decision is the best reason to put prod and dev in separate subscriptions rather than separate resource groups?",
        options: ["Resource groups cannot be in different regions", "Separate billing, quotas, ARM throttling and access boundaries, and a smaller blast radius", "Subscriptions are cheaper"], answer: 1,
        explain: "Subscriptions are the isolation and billing boundary. Resource groups are lifecycle containers inside one." },
      { q: "A data engineer is Contributor on the lake's resource group but gets 403 when reading a file with --auth-mode login. Why?",
        options: ["Contributor is a control-plane role without blob data actions; they need a data role such as Storage Blob Data Reader", "The lock blocks reads", "The policy denies reads"], answer: 0,
        explain: "Control plane and data plane are separate. Locks and policies act on ARM operations; reading blobs needs data actions. Session 2.2 goes deep on this." }
    ]
  };
})();
