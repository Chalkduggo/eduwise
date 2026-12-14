/* ===== Session 3.1 IAM: config + scene (part E) ===== */
window.COURSE.modules.a1 = {
  id: "a1",
  label: "Session 3.1",
  duration: "about 40 minutes plus a 35-minute lab",
  title: "IAM: users, roles, policies, STS",
  subtitle: "One nightly Glue job, every credential and every allow-or-deny",
  scenario: "It is 01:58 IST. Your OTT team's nightly AWS Glue job turns yesterday's raw play events (from the IPL final, Session 1.1) into curated Parquet in Mumbai (ap-south-1). A data engineer starts it from a laptop. We follow every identity, every temporary credential and every allow-or-deny decision: sign-in, the job's role, the S3 read, the KMS decrypt, the write, and the audit trail CloudTrail keeps of it all.",
  fits: "Session 1 of 10 in Part 3 (AWS). It builds on Session 1.1 (shared responsibility: access is always yours) on Session 1.4 (authentication vs authorisation, least privilege, managed identities, Key Vault) and on Part 2's Entra ID and managed identities, which it maps to AWS without re-teaching. Every later AWS session uses roles and policies: S3 (3.2), Glue (3.6), Redshift (3.7), Kinesis (3.8), governance with SCPs (3.10).",
  whyDefault: "Every AWS API call, from the console, the CLI or a service, is signed with credentials and checked by IAM. If you can trace one call through 'who are you, what may you do, which policy said so', you can debug most AccessDenied errors in a data team.",
  goal: [
    "Explain IAM users, groups, roles and the root user, and say why humans should sign in through IAM Identity Center and workloads should use roles, not access keys",
    "Read an identity policy, a trust policy and a bucket policy, and predict the result with the evaluation order: explicit deny, then allow, else implicit deny",
    "Explain what STS AssumeRole returns, how long it lasts, and why iam:PassRole is needed to give a role to Glue",
    "Map each AWS identity piece to its Azure equivalent (Entra ID, managed identity, RBAC, Activity Log) and name two real differences"
  ],
  essential: [
    ["Essential", "Root user vs IAM users vs roles; MFA on root and never use it day to day"],
    ["Essential", "Policy JSON: Effect, Action, Resource, Condition; explicit deny always wins"],
    ["Essential", "Roles + STS temporary credentials for people (Identity Center) and services (Glue, Lambda, EC2)"],
    ["Essential", "Trust policy (who can become the role) vs permission policy (what the role can do)"],
    ["Good to know", "iam:PassRole, KMS key policies, same-account vs cross-account evaluation"],
    ["Good to know", "Permission boundaries, session policies, ABAC with tags, IAM Access Analyzer"],
    ["Optional now", "SAML/OIDC federation details, IAM Roles Anywhere, policy variables"]
  ],
  recall: [
    { q: "Recall 1.1: under shared responsibility, who decides which people can read your S3 bucket?",
      options: ["AWS, because it stores the data", "You, the customer", "Nobody: S3 buckets are always private"], answer: 1,
      explain: "Access is always the customer's, in IaaS, PaaS and SaaS. AWS gives you IAM and bucket policies; how you set them is yours. That is why this session matters." },
    { q: "Recall 1.4: 'The engineer typed the right password and MFA code' is an example of...",
      options: ["Authentication: proving who you are", "Authorisation: deciding what you may do", "Accounting: logging what you did"], answer: 0,
      explain: "Authentication proves identity (password plus MFA). Authorisation then decides what that identity may do; in AWS that is IAM policy evaluation, which is most of this session." },
    { q: "Recall (Part 2 Azure): an Azure Data Factory pipeline reads ADLS Gen2 without any stored secret. What makes that possible?",
      options: ["A storage account key in the linked service", "A managed identity with an RBAC role on the storage account", "A public container"], answer: 1,
      explain: "A managed identity is an identity Azure gives the service, with tokens issued automatically. The AWS twin is an IAM role that the service assumes through STS. Same idea, different plumbing." },
    { q: "Recall 1.1: why choose Mumbai (ap-south-1) for this lake rather than us-east-1?",
      options: ["IAM only works in Mumbai", "Data residency and latency for Indian viewers and teams", "It has the most services"], answer: 1,
      explain: "Region choice follows data rules, latency, service availability and price. Note that IAM itself is global: users, roles and policies are not tied to a region." }
  ],
  preCheck: [
    { q: "A teammate created an IAM user with an access key for a nightly script and saved the key in the script's config file. What is the main risk?",
      options: ["The key expires at midnight and the job fails", "The key never expires, so if the file leaks anyone can use it until someone deletes it", "Keys cost money every day"], answer: 1,
      explain: "IAM user access keys (they start with AKIA) are long-lived. Leaked keys in Git or notebooks are one of the most common AWS breaches. Roles give temporary credentials (starting with ASIA) that expire on their own." },
    { q: "An identity policy allows s3:GetObject on the bucket. A bucket policy explicitly denies the same role. Result?",
      options: ["Allowed: identity policy wins", "Denied: an explicit deny always wins", "Depends on which policy was created last"], answer: 1,
      explain: "AWS evaluates all applicable policies together. Any explicit Deny ends the decision. Order of creation never matters." },
    { q: "Which question does a role's trust policy answer?",
      options: ["What can this role do?", "Who is allowed to assume (become) this role?", "Which region is the role in?"], answer: 1,
      explain: "A role has two halves: the trust policy says who may assume it (a user, another account, or a service like glue.amazonaws.com); permission policies say what the role may do once assumed." }
  ],
  analogy: {
    text: "Think of a film studio on match night. The root user is the studio owner's master key: locked in a safe, used once a year. Identity Center is the security desk at the gate: you show your company ID and fingerprint (password and MFA) and get a visitor badge that stops working at the end of your shift (temporary credentials). A role is a job badge, 'Editor, Edit Suite 3', that anyone allowed can wear for a while; the trust policy is the list of who may pick up that badge, and the permission policy is which doors it opens. The badge reader on each door is IAM: it checks every badge on every door, and a red 'No entry' sign (explicit deny) beats any badge. CloudTrail is the CCTV log of every door that opened or refused.",
    breaksWhen: "Real badges are checked at a few doors. IAM checks every single API call, thousands per second, and combines several policies at once: the person's, the door's (bucket policy), the building rules (SCPs), and sometimes a lock with its own key list (KMS key policy). One missing line in any of them is a refusal."
  },
  overview: {
    simple: "IAM (Identity and Access Management) decides who can do what in your AWS account. People should sign in through IAM Identity Center and get short-lived credentials. Programs and AWS services should use roles, which also hand out short-lived credentials through STS (Security Token Service). What anyone may do is written in JSON policies: allow this action on that resource, under these conditions. Every call is checked, and anything not allowed is refused.",
    detailed: "Principals are the root user, IAM users (long-term passwords or access keys), roles (no long-term credentials; assumed via STS for 15 minutes up to the role's maximum session, 1 to 12 hours) and federated users via Identity Center or SAML/OIDC. Policies: identity-based (attached to a user, group or role), resource-based (bucket policy, KMS key policy, SQS policy), permission boundaries, session policies, and Organizations SCPs/RCPs as guardrails. Evaluation: start from implicit deny; any explicit Deny wins; within one account an Allow from an identity or a resource policy is enough, provided no SCP, boundary or session policy blocks it; across accounts both sides must allow. Giving a role to a service needs iam:PassRole. IAM is global and free; STS has regional endpoints; CloudTrail logs the calls.",
    interview: "I say: humans federate through Identity Center with MFA into permission sets, workloads use roles, and there are no long-lived access keys anywhere except rare, rotated exceptions. Policies are least privilege, scoped to ARNs and conditions, with explicit denies only for guardrails, and SCPs at the organisation level for things nobody should ever do. For debugging I walk the evaluation chain out loud: which principal, which action and ARN, SCP, identity policy, resource policy, boundary, KMS key policy; then confirm in CloudTrail's errorCode. The trade-off is granularity versus operability: very tight policies break pipelines on change, so I generate them from access history with Access Analyzer and test them in a pipeline."
  },
  tradeoffs: [
    "IAM users with keys vs Identity Center + roles: quick to set up vs no secrets to leak, central offboarding, MFA everywhere",
    "Broad managed policies (AmazonS3FullAccess) vs custom least-privilege: fast to start vs smaller blast radius and more upkeep",
    "Identity policies vs resource policies: per-principal view vs per-resource view; cross-account sharing needs the resource side",
    "Longer sessions (12 h) vs short (1 h): fewer re-logins vs smaller window if credentials leak",
    "One account for everything vs one account per environment: simpler vs real isolation boundary (Session 3.10)"
  ],
  facts: {
    problem: "Every AWS call must be tied to an identity and checked against rules, so the right job reads the lake and nobody else can, without passwords or keys sprinkled through code.",
    useWhen: "Always. Every account, every service. The choice is how: Identity Center for people, roles for workloads, resource policies for sharing, SCPs for guardrails.",
    avoidWhen: "Avoid IAM users with access keys for people or for anything running inside AWS. Avoid the root user for daily work. Avoid wildcards (Action: *, Resource: *) outside sandboxes.",
    numbers: "E.G. AssumeRole session 15 min to 1 h by default, up to 12 h if the role allows · role chaining capped at 1 h · managed policy size up to 6,144 characters · 10 managed policies per role by default (quota can be raised). IAM costs nothing. Check current quotas.",
    tools: "IAM Identity Center, IAM console and aws iam CLI, STS, IAM Access Analyzer, policy simulator, CloudTrail, aws sts get-caller-identity, Terraform aws_iam_role.",
    failsHow: "Leaked access keys; AccessDenied from a missing iam:PassRole or KMS key policy; trust policy naming the wrong service; explicit deny in an SCP nobody remembers; Action: * on a role that a Lambda can be tricked into using.",
    azure: "Entra ID users and groups (people) · managed identities and service principals (workloads) · Azure RBAC role assignments at a scope (permissions) · Azure Policy and management groups (guardrails) · Key Vault RBAC (keys) · Activity Log + Entra sign-in logs (audit)."
  },
  layers: { people: ["eng", "idc"], net: ["sts", "iam"], compute: ["glue"], data: ["raw", "kms", "cur", "trail"] },
  seqOrder: ["eng", "idc", "sts", "glue", "iam", "raw", "kms", "cur", "trail"],
  zones: [
    { id: "mgmt", x: 150, y: 52, w: 156, h: 168, label: "MGMT ACCOUNT", cls: "az" },
    { id: "acct", x: 318, y: 52, w: 552, h: 482, label: "DATA ACCOUNT ott-data-prod · 1111-2222-3333 · AP-SOUTH-1", cls: "region" }
  ],
  nodes: [
    { id: "eng", kind: "laptop", label: "Data engineer", short: "Engineer", sub: "aws sso login · MFA", x: 72, y: 150 },
    { id: "idc", kind: "group", label: "Identity Center", short: "Identity Ctr", sub: "permission sets", x: 228, y: 140 },
    { id: "sts", kind: "chip", label: "AWS STS", short: "STS", sub: "temporary credentials", x: 410, y: 128 },
    { id: "iam", kind: "scale", label: "IAM evaluation", short: "IAM", sub: "checks every call", x: 452, y: 330 },
    { id: "glue", kind: "fleet", label: "Glue job", short: "Glue", sub: "role GlueCurateRole", x: 600, y: 196 },
    { id: "raw", kind: "lake", label: "S3 ott-raw", short: "S3 raw", sub: "bucket policy · SSE-KMS", x: 784, y: 120 },
    { id: "kms", kind: "chip", label: "KMS key", short: "KMS", sub: "alias/ott-lake", x: 784, y: 318 },
    { id: "cur", kind: "lake", label: "S3 ott-curated", short: "S3 curated", sub: "Parquet by dt", x: 640, y: 446 },
    { id: "trail", kind: "doc", label: "CloudTrail", short: "CloudTrail", sub: "every API call", x: 410, y: 466 }
  ],
  links: [
    { from: "eng", to: "idc" }, { from: "idc", to: "sts" }, { from: "sts", to: "eng" }, { from: "eng", to: "glue" }, { from: "glue", to: "iam" },
    { from: "glue", to: "sts" }, { from: "glue", to: "raw" }, { from: "raw", to: "iam" }, { from: "raw", to: "kms" }, { from: "glue", to: "cur" },
    { from: "glue", to: "trail" }, { from: "eng", to: "trail" }
  ],
  infoAt: [14, 24],
  load: { min: 100, max: 60000, start: 45, unit: "S3 GETs/s" },
  loadModel: function (r, f) {
    /* S3: about 5,500 GET/s per prefix; job reads 4 date-hour prefixes. KMS: shared regional quota, E.G. 10,000 crypto ops/s.
       With S3 Bucket Keys, KMS calls drop to a small fraction. */
    var prefixes = 4, s3cap = 5500 * prefixes, kmsCap = 10000, bucketKey = f.id !== "nobk";
    var kmsCalls = bucketKey ? r / 100 : r;
    var use = { raw: r / s3cap, kms: f.id === "kms" ? null : kmsCalls / kmsCap, glue: r / 40000, iam: r / 1e6 };
    var over = Object.keys(use).some(function (k) { return use[k] != null && use[k] >= 1; });
    var hot = use.kms != null && use.kms >= 1 ? "KMS ThrottlingException" : use.raw >= 1 ? "S3 503 SlowDown" : "";
    return { use: use, ok: !over && f.id !== "kms",
      line1: r.toLocaleString("en-IN") + " GET/S · " + (bucketKey ? "BUCKET KEY ON" : "BUCKET KEY OFF") + " · " + Math.round(kmsCalls).toLocaleString("en-IN") + " KMS CALLS/S",
      line2: f.id === "kms" ? "KMS refuses the role: every encrypted read fails, at any load" :
        over ? hot + " (E.G. limits) · fix: more prefixes, retries with backoff, Bucket Keys" :
        "E.G. S3 ~5,500 GET/s per prefix × 4 prefixes · KMS quota E.G. 10k/s per region (varies)" };
  },
  steps: []
};
