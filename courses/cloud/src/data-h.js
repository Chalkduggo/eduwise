/* ===== Session 3.1 IAM: compare tab, lab, quiz (part H) ===== */
(function () {
  var M = window.COURSE.modules.a1;

  M.compare = {
    bars: [
      { title: "How long a credential stays usable if it leaks",
        sub: "Maximum lifetime in hours by credential type (AWS documented limits; log scale).",
        log: true,
        rows: [
          { label: "AssumeRole, default", value: 1, show: "1 h", color: "var(--c-hit)" },
          { label: "Role chaining", value: 1, show: "1 h (hard cap)", color: "var(--c-hit)" },
          { label: "Identity Center session", value: 12, show: "1 h default, up to 12 h", color: "var(--c-resp)" },
          { label: "AssumeRole, role max", value: 12, show: "up to 12 h", color: "var(--c-resp)" },
          { label: "GetSessionToken (IAM user)", value: 36, show: "up to 36 h", color: "var(--c-write)" },
          { label: "IAM user access key (AKIA)", value: 10000, show: "no expiry", color: "var(--c-fail)" }
        ],
        read: "The red bar is why the leaked-key replay is so damaging. Every other option expires on its own; the long-term key keeps working until someone notices." }
    ],
    tables: [
      { title: "AWS vs Azure: identity and access, piece by piece",
        head: ["AWS", "Azure equivalent", "What is the same", "What is different"],
        rows: [
          ["AWS account", "Subscription (inside an Entra ID tenant)", "Billing and resource boundary", "In AWS the account is also the identity boundary (IAM lives inside it). In Azure identities live in the tenant, above all subscriptions."],
          ["IAM Identity Center", "Entra ID with SSO to apps", "One place for people, groups, MFA", "Entra ID is Azure's native directory. AWS often federates Identity Center to Entra ID, so the same login works in both."],
          ["IAM user + access key", "Entra user; service principal with a client secret", "A named identity", "IAM users exist per account and can hold permanent keys. Both clouds say: avoid secrets, prefer federation or managed identities."],
          ["Service role (Glue, Lambda, EC2)", "Managed identity (system- or user-assigned)", "The service gets tokens itself; no secret in code", "AWS: service assumes the role via STS, and a trust policy decides who may. Azure: the identity is bound to the resource and Azure issues the token."],
          ["Identity policy (JSON)", "RBAC role definition + role assignment at a scope", "Lists of allowed actions", "Azure grants by scope and inheritance (management group → subscription → resource group → resource). AWS grants by ARN patterns and conditions."],
          ["Explicit Deny", "Deny assignments (system-created), Azure Policy deny on settings", "Ways to block", "In AWS anyone writing policy can add a Deny that beats every Allow. Azure RBAC is essentially additive; you cannot write ad hoc deny assignments."],
          ["Resource policy (bucket, KMS, trust)", "No exact twin: RBAC at container scope, ADLS ACLs, SAS tokens", "Access set on the resource itself", "AWS resource policies can grant principals in other accounts directly. Azure shares across tenants with B2B guests, Lighthouse or SAS."],
          ["SCPs in Organizations", "Azure Policy + RBAC on management groups", "Organisation guardrails", "SCPs cap what API calls are allowed. Azure Policy mostly governs how resources are configured (for example, allowed regions, no public IP)."],
          ["STS temporary credentials", "Entra access tokens (OAuth 2.0 JWT)", "Short-lived, issued on demand", "AWS signs each request with SigV4 using the secret. Azure sends a bearer token in the Authorization header."],
          ["KMS key policy", "Key Vault RBAC or access policies", "Key access separate from data access", "Every KMS key has a mandatory key policy. Azure Storage uses Microsoft-managed keys by default; customer keys live in Key Vault."],
          ["CloudTrail", "Activity Log + Entra sign-in and audit logs + diagnostic logs", "Who did what, when", "CloudTrail covers most AWS API calls in one place; S3 object reads need data events. Azure splits control plane, sign-ins and data plane logs."],
          ["IAM Access Analyzer", "Entra access reviews, Defender for Cloud recommendations", "Finding excess or external access", "Access Analyzer can generate least-privilege policies from CloudTrail history."]
        ] },
      { title: "The policy types and what each can do",
        head: ["Policy type", "Attached to", "Can grant?", "Example in this scene", "Nearest Azure idea"],
        rows: [
          ["Identity-based", "User, group, role", "Yes", "GlueCurateRole may read ott-raw/play-events/*", "RBAC role assignment"],
          ["Resource-based", "Bucket, KMS key, role trust, SQS, Lambda", "Yes (has a Principal)", "Bucket policy, key policy, trust policy", "Container-scope RBAC, Key Vault RBAC"],
          ["Permission boundary", "User or role", "No, caps only", "Teams can create roles within DevBoundary", "Custom roles with limited actions"],
          ["Session policy", "Passed at AssumeRole", "No, caps only", "Narrow a role for one script run", "None common"],
          ["SCP / RCP", "Organization, OU, account", "No, caps only", "Deny regions outside India", "Azure Policy on management groups"],
          ["ACLs (legacy)", "S3 buckets and objects", "Yes, coarse", "Disabled: Object Ownership = bucket owner enforced", "ADLS POSIX ACLs (still used)"]
        ] },
      { title: "Read the AccessDenied message, find the layer",
        head: ["Message contains", "Layer that said no", "Where to fix"],
        rows: [
          ["because no identity-based policy allows the … action", "Identity policy (implicit deny)", "Role or permission set policy"],
          ["with an explicit deny in an identity-based policy", "A Deny statement on the principal", "Find the Deny; narrow it"],
          ["with an explicit deny in a resource-based policy", "Bucket or key policy Deny", "Bucket policy conditions (TLS, VPC endpoint, org)"],
          ["with an explicit deny in a service control policy", "Organizations SCP", "Management account; usually you are wrong, not the SCP"],
          ["because no permissions boundary allows", "Permission boundary", "Boundary policy on the role"],
          ["is not authorized to perform: sts:AssumeRole", "Trust policy, or caller lacks sts:AssumeRole", "Role trust policy Principal and conditions"],
          ["S3 403 on SSE-KMS object, S3 policy correct", "KMS key policy", "Key policy + kms:Decrypt; check CloudTrail KMS events"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 3.1 · Budget first, lock root, then a role you assume with STS",
    time: "about 35 minutes · expected cost ₹0 to a few rupees if you clean up today",
    intro: "You will set a zero-spend budget, protect the root user, sign in through IAM Identity Center, create a small lab bucket and a role that can read only one prefix, assume it with STS, prove a deny with the policy simulator, find your calls in CloudTrail, and delete everything. IAM, STS, Identity Center, Organizations and CloudTrail Event history are free; the S3 bucket costs fractions of a rupee for a day.",
    steps: [
      { t: "Account and free tier", body: "Create an AWS account (needs an email, phone and card). AWS changed its free tier in July 2025: new accounts choose a free plan with promotional credits (up to about US$200, valid for a limited period) or a paid plan, and some services also have always-free allowances. Check the current terms on the sign-up page before you start. Pick ap-south-1 (Mumbai) as your working region." },
      { t: "Lock the root user", body: "Signed in as root: Security credentials → assign an MFA device (authenticator app or passkey). Confirm there are no root access keys. You will not use root again after the next step." },
      { t: "Budget first", body: "Billing and Cost Management → Budgets → Create budget → use the 'Zero spend budget' template with your email. Add a second monthly cost budget of US$5 with alerts at 80% actual and 100% forecasted. In Billing preferences, turn on Free Tier usage alerts. CLI version below (run later from your SSO profile, replace the account id and email).",
        code: "aws budgets create-budget --account-id 111122223333 \\\n  --budget '{\"BudgetName\":\"lab-5usd\",\"BudgetLimit\":{\"Amount\":\"5\",\"Unit\":\"USD\"},\"TimeUnit\":\"MONTHLY\",\"BudgetType\":\"COST\"}' \\\n  --notifications-with-subscribers '[{\"Notification\":{\"NotificationType\":\"ACTUAL\",\"ComparisonOperator\":\"GREATER_THAN\",\"Threshold\":80},\"Subscribers\":[{\"SubscriptionType\":\"EMAIL\",\"Address\":\"you@example.com\"}]}]'" },
      { t: "Identity Center instead of IAM users", body: "Open IAM Identity Center in ap-south-1 → Enable (this creates an AWS Organization, which is free). Create a user for yourself, create a permission set (AdministratorAccess is acceptable for a personal lab account only), assign it to your account. Sign in through the AWS access portal URL, then configure the CLI.",
        code: "aws configure sso          # start URL from Identity Center, region ap-south-1\naws sso login --profile lab\naws sts get-caller-identity --profile lab   # Arn should say assumed-role/AWSReservedSSO_..." },
      { t: "A tiny lab bucket", body: "Bucket names are global, so add something unique. Upload two small files: one in the allowed prefix, one outside it.",
        code: "export AWS_PROFILE=lab AWS_REGION=ap-south-1\nB=lab-iam-$(date +%s)\naws s3 mb s3://$B\necho '{\"event\":\"play\"}' > play.json\naws s3 cp play.json s3://$B/play-events/dt=2026-11-18/play.json\naws s3 cp play.json s3://$B/finance/secret.json" },
      { t: "Create a role with a trust policy", body: "Trust: only principals in your own account may assume it. Permissions: list and read only play-events/. Note the two S3 ARN shapes.",
        code: "ACCT=$(aws sts get-caller-identity --query Account --output text)\ncat > trust.json <<EOF\n{\"Version\":\"2012-10-17\",\"Statement\":[{\"Effect\":\"Allow\",\"Principal\":{\"AWS\":\"arn:aws:iam::$ACCT:root\"},\"Action\":\"sts:AssumeRole\"}]}\nEOF\ncat > perms.json <<EOF\n{\"Version\":\"2012-10-17\",\"Statement\":[\n {\"Effect\":\"Allow\",\"Action\":\"s3:ListBucket\",\"Resource\":\"arn:aws:s3:::$B\",\"Condition\":{\"StringLike\":{\"s3:prefix\":[\"play-events/*\"]}}},\n {\"Effect\":\"Allow\",\"Action\":\"s3:GetObject\",\"Resource\":\"arn:aws:s3:::$B/play-events/*\"}]}\nEOF\naws iam create-role --role-name LabReaderRole --assume-role-policy-document file://trust.json\naws iam put-role-policy --role-name LabReaderRole --policy-name ReadPlayEvents --policy-document file://perms.json" },
      { t: "Assume it with STS and test", body: "Look at the AccessKeyId prefix and the Expiration. Then read the allowed file and try the forbidden one. Wait 10 to 20 seconds after creating the role if the first assume fails (IAM eventual consistency).",
        code: "aws sts assume-role --role-arn arn:aws:iam::$ACCT:role/LabReaderRole \\\n  --role-session-name ananya-lab --duration-seconds 900 > creds.json\nexport AWS_ACCESS_KEY_ID=$(jq -r .Credentials.AccessKeyId creds.json)\nexport AWS_SECRET_ACCESS_KEY=$(jq -r .Credentials.SecretAccessKey creds.json)\nexport AWS_SESSION_TOKEN=$(jq -r .Credentials.SessionToken creds.json)\naws sts get-caller-identity                         # assumed-role/LabReaderRole/ananya-lab\naws s3 cp s3://$B/play-events/dt=2026-11-18/play.json -   # works\naws s3 cp s3://$B/finance/secret.json -                    # AccessDenied\nunset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN" },
      { t: "Policy simulator", body: "Ask IAM what it would decide without making the call. Bonus: add an inline Deny for s3:GetObject on finance/* to your own permission set's role and confirm that even admin access is now refused for that prefix, then remove it.",
        code: "aws iam simulate-principal-policy --policy-source-arn arn:aws:iam::$ACCT:role/LabReaderRole \\\n  --action-names s3:GetObject s3:DeleteObject \\\n  --resource-arns arn:aws:s3:::$B/play-events/dt=2026-11-18/play.json \\\n  --query 'EvaluationResults[].[EvalActionName,EvalDecision]' --output table\n# expect: GetObject allowed, DeleteObject implicitDeny" },
      { t: "Find yourself in CloudTrail", body: "CloudTrail → Event history → filter Event name = AssumeRole. Open the event: note userIdentity, roleSessionName 'ananya-lab' and sourceIPAddress. Event history is free for 90 days; you do not need to create a trail for this lab." },
      { t: "Clean up", body: "Delete the bucket and its objects, the role's inline policy and the role, and local credential files. Keep the budgets and root MFA. Identity Center and the Organization cost nothing and can stay.",
        code: "aws s3 rb s3://$B --force\naws iam delete-role-policy --role-name LabReaderRole --policy-name ReadPlayEvents\naws iam delete-role --role-name LabReaderRole\nrm -f creds.json trust.json perms.json play.json\naws s3 ls | grep lab-iam || echo 'bucket gone'\naws iam get-role --role-name LabReaderRole 2>&1 | grep -q NoSuchEntity && echo 'role gone'" }
    ],
    done: "Send in chat: the AccessKeyId prefix and Expiration you got from assume-role, the exact AccessDenied message for finance/secret.json, the simulator table, and confirmation that the bucket and role are gone and the zero-spend budget exists."
  };

  M.quiz = {
    pass: 5,
    items: [
      { q: "A Glue job fails before reading any file with 'unable to assume role'. Most likely cause?",
        options: ["The role's S3 policy is missing GetObject", "The role's trust policy does not allow glue.amazonaws.com", "The bucket has Block Public Access on"], answer: 1,
        explain: "Assuming the role is the first thing that happens, and the trust policy decides it. S3 permissions would fail later, on the first file." },
      { q: "In one account, a role's policy allows s3:GetObject on a bucket, and the bucket policy does not mention the role. No denies match. Result?",
        options: ["Allowed", "Denied: the bucket policy must name the role", "Denied: you need an ACL"], answer: 0,
        explain: "Same account: an Allow from the identity policy or the resource policy is enough. Cross-account would need both." },
      { q: "An SCP denies all regions except ap-south-1. An admin with AdministratorAccess runs a command in us-east-1. Result?",
        options: ["Allowed, admins bypass SCPs", "Denied with 'explicit deny in a service control policy'", "Allowed, SCPs apply only to IAM users"], answer: 1,
        explain: "SCPs cap every principal in member accounts, including administrators (but not the management account itself). Explicit deny wins." },
      { q: "Which credential is the biggest risk if found in a public Git repository?",
        options: ["ASIA… key with a session token that expired yesterday", "AKIA… key for an IAM user with S3 read on the lake", "The ARN of a role"], answer: 1,
        explain: "AKIA keys are long-lived and keep working until deleted. An expired temporary credential is useless, and an ARN is just an address, not a secret." },
      { q: "S3 returns 403 on an SSE-KMS object. The role's S3 permissions and the bucket policy are correct. Where do you look next?",
        options: ["The KMS key policy and the role's kms:Decrypt, via CloudTrail KMS events", "Turn off encryption", "Give the role AdministratorAccess"], answer: 0,
        explain: "KMS is a separate lock with its own key policy. CloudTrail shows the KMS Decrypt AccessDenied. Never fix access errors by widening to admin or by removing encryption." },
      { q: "The closest Azure equivalent of an AWS Lambda execution role is...",
        options: ["A storage account key", "A managed identity with an RBAC role assignment", "An Azure Policy definition"], answer: 1,
        explain: "Both give a workload its own identity with automatically issued, short-lived tokens. Azure Policy is for guardrails, closer to SCPs." }
    ]
  };
})();
