/* ===== PART 2 (Azure): roadmap entries + tracker. Owned by the Part 2 thread. ===== */
(function () {
  var C = window.COURSE, R = C.roadmap;
  var P2 = [
    { id: "az1", n: "2.1", title: "Subscriptions, management groups, resource groups", group: "p2", gist: "Resource Manager, scopes, hierarchy, tags, locks, quotas, budgets at scope · AZ-900, AZ-104" },
    { id: "az2", n: "2.2", title: "Entra ID, RBAC and managed identities", group: "p2", gist: "Tenants, users, groups, service principals, role assignments, control vs data plane, managed identities · AZ-104 · builds on 1.4" },
    { id: "az3", n: "2.3", title: "VNet, NSGs and private endpoints", group: "p2", gist: "Address space, subnets, NSG rules, service vs private endpoints, private DNS, peering · AZ-104 · builds on 1.2" },
    { id: "az4", n: "2.4", title: "Blob Storage and ADLS Gen2", group: "p2", gist: "Hierarchical namespace, ACLs, tiers, lifecycle, redundancy, lake layout for play events · DP-203 style · builds on 1.5, 1.6" },
    { id: "az5", n: "2.5", title: "Key Vault", group: "p2", gist: "Secrets, keys, certificates, RBAC vs access policies, rotation, soft delete, purge protection · builds on 1.4" },
    { id: "az6", n: "2.6", title: "Azure Monitor and Log Analytics", group: "p2", gist: "Metrics, logs, diagnostic settings, KQL, alerts, action groups, workbooks for pipelines · builds on 1.3, 1.5" },
    { id: "az7", n: "2.7", title: "Azure Data Factory", group: "p2", gist: "Pipelines, linked services, integration runtimes, triggers, mapping data flows, CI/CD · DP-203 style · builds on 1.6" },
    { id: "az8", n: "2.8", title: "Azure Synapse Analytics", group: "p2", gist: "Serverless vs dedicated SQL pools, Spark pools, distributions, when Synapse vs Fabric · DP-203 style · builds on 1.6" },
    { id: "az9", n: "2.9", title: "Azure Databricks basics", group: "p2", gist: "Workspace, clusters and jobs, Unity Catalog, Delta Lake, access connector to ADLS · builds on 1.6" },
    { id: "az10", n: "2.10", title: "Microsoft Fabric on Azure", group: "p2", gist: "Capacities as Azure resources, workspaces, OneLake, shortcuts, Entra integration · DP-700 · builds on 1.6" },
    { id: "az11", n: "2.11", title: "Cost management, Bicep and Terraform", group: "p2", gist: "Budgets, cost analysis, reservations, tagging by code, Bicep vs Terraform, what-if and plan · builds on 1.5" },
    { id: "az12", n: "2.12", title: "Security and governance", group: "p2", gist: "Azure Policy at scale, Purview catalog and lineage, Defender for Cloud basics, Azure cheat sheet · builds on 1.4" }
  ];
  for (var i = R.length - 1; i >= 0; i--) if (R[i].id === "p2" || R[i].group === "p2") R.splice(i, 1);
  var at = R.length;
  for (var k = 0; k < R.length; k++) if (R[k].group === "p3") { at = k; break; }
  Array.prototype.splice.apply(R, [at, 0].concat(P2));
  if (C.tracker && C.tracker.rows) {
    var row = C.tracker.rows.filter(function (r) { return /^Part 2/.test(r[0]); })[0];
    var txt = "Started 19 Nov 2026 · Session 2.1 in progress · 0 of 12 done · Lab 2.1 and Quiz 2.1 waiting";
    if (row) row[1] = txt; else C.tracker.rows.splice(2, 0, ["Part 2 Azure", txt]);
  }
  C.upcomingNote = "Sessions open one at a time. Finish the current one, take its checkpoint quiz, and say \"next\" in chat. Each new session is added to this same Explorer, and earlier sessions stay playable as revision notes.";
})();
