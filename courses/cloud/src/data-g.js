/* ===== Session 3.1 IAM: failures + teach content (part G) ===== */
(function () {
  var M = window.COURSE.modules.a1;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  function fd(raw, k, v, note) { return { parts: [{ name: "Failure", share: 100, fields: [f(k, v, note, true)] }], raw: raw }; }

  M.failures = [
    { id: "none", label: "Healthy", note: "" },
    { id: "passrole", label: "Missing iam:PassRole", killNodes: [],
      note: "A new teammate's permission set allows glue:StartJobRun but was copied without the PassRole statement.",
      fix: "Add iam:PassRole on the exact role ARN (arn:aws:iam::111122223333:role/GlueCurateRole) with the condition iam:PassedToService = glue.amazonaws.com. Never fix it with iam:PassRole on Resource: *, which lets the person attach any role, including admin ones, to a job.",
      patch: {
        5: { type: "fail", info: "Allowed? StartJobRun yes · iam:PassRole NO", caption: "IAM finds an Allow for StartJobRun but no statement allowing iam:PassRole for GlueCurateRole.", why: "Implicit deny: nothing said yes to PassRole, so the whole request fails.",
             decode: fd("An error occurred (AccessDeniedException) when calling the StartJobRun operation:\nUser: arn:aws:sts::111122223333:assumed-role/AWSReservedSSO_DataEngineer_9f2c.../new.joiner@ott.example\nis not authorized to perform: iam:PassRole on resource: arn:aws:iam::111122223333:role/GlueCurateRole\nbecause no identity-based policy allows the iam:PassRole action", "Missing", "iam:PassRole on GlueCurateRole", "The error names the action, the resource and the policy type that is missing. Read it slowly; it usually tells you the fix.") },
        6: { type: "fail", info: "AccessDeniedException: not authorized to perform iam:PassRole", caption: "The CLI shows AccessDenied. No job run is created.", why: "This is safe failure: the person could not borrow the job's rights." },
        7: null, 8: null, 9: null, 10: null, 11: null, 12: null, 13: null, 14: null, 15: null,
        16: { info: "CloudTrail: StartJobRun errorCode AccessDenied", caption: "CloudTrail records the failed call with errorCode AccessDenied and the reason.", why: "Failed calls are logged too. Repeated AccessDenied from one identity is also a security signal." },
        17: null
      } },
    { id: "trust", label: "Trust policy names the wrong service", killNodes: ["sts"],
      note: "GlueCurateRole was copied from a Lambda role. Its trust policy still says Principal: lambda.amazonaws.com.",
      fix: "Change the trust policy principal to glue.amazonaws.com (and keep the aws:SourceAccount condition). The permission policy was fine all along; the role simply could not be assumed by Glue.",
      patch: {
        7: { type: "fail", info: "AssumeRole GlueCurateRole as glue → refused", caption: "STS checks the trust policy, finds only lambda.amazonaws.com, and refuses Glue.", why: "Who may become the role and what the role may do are separate documents. This one fails on 'who'.",
             decode: fd("Trust policy found:\n  \"Principal\": { \"Service\": \"lambda.amazonaws.com\" }\n\nGlue job run error:\nFailed to assume role arn:aws:iam::111122223333:role/GlueCurateRole.\nCheck that the role trusts glue.amazonaws.com", "Principal", "lambda.amazonaws.com", "Wrong service principal. Glue cannot assume a role that only trusts Lambda.") },
        8: { type: "fail", info: "Job run FAILED: unable to assume role", caption: "The job run moves to FAILED before reading a single file.", why: "Trust errors fail fast and early. Permission errors usually fail later, on the first file." },
        9: null, 10: null, 11: null, 12: null, 13: null, 14: null, 15: null,
        16: { info: "CloudTrail: AssumeRole errorCode AccessDenied", caption: "CloudTrail shows AssumeRole denied with invokedBy glue.amazonaws.com.", why: "Look for the AssumeRole event, not the S3 events, when a job fails at start." },
        17: null
      } },
    { id: "kms", label: "KMS key policy missing the role", killNodes: ["kms"],
      note: "The platform team rotated to a new customer-managed key. Its key policy lists the admins and the ingest role, but not GlueCurateRole.",
      fix: "Add GlueCurateRole to the key policy (kms:Decrypt and kms:GenerateDataKey, with kms:ViaService = s3.ap-south-1.amazonaws.com), or include the standard statement that lets the account's IAM policies grant key use and give the role kms:Decrypt in its own policy. Then rerun.",
      patch: {
        12: { type: "fail", info: "kms:Decrypt → AccessDenied (key policy)", caption: "S3 asks KMS to decrypt for GlueCurateRole. The key policy does not allow it.", why: "KMS is its own lock. S3 said yes; KMS says no; the result is no.",
              decode: fd("Glue / Spark error:\ncom.amazonaws.services.s3.model.AmazonS3Exception: Access Denied\n(Service: Amazon S3; Status Code: 403; Error Code: AccessDenied)\n\nCloudTrail (kms.amazonaws.com):\neventName: Decrypt   errorCode: AccessDenied\nuserIdentity: assumed-role/GlueCurateRole/GlueJobRunnerSession", "Who refused", "KMS, not S3", "S3 reports a plain 403, which misleads people into editing the bucket policy. CloudTrail's KMS Decrypt event shows the real cause.") },
        13: { type: "fail", info: "No data key returned", caption: "Without the data key, S3 cannot decrypt the object.", why: "Encrypted data with no key access is unreadable, which is the point of KMS." },
        14: { type: "fail", ms: 2000, info: "403 AccessDenied on the first object", caption: "The first GetObject returns 403 and the Spark stage fails.", why: "The S3 policy was correct. The fix is in the key policy." },
        15: null,
        16: { info: "CloudTrail: kms Decrypt errorCode AccessDenied", caption: "CloudTrail has the KMS Decrypt failure with the role's ARN.", why: "Search CloudTrail by eventSource kms.amazonaws.com when S3 reads fail with 403 on an SSE-KMS bucket." },
        17: null
      } },
    { id: "scp", label: "SCP blocks the region", killNodes: [],
      note: "The engineer's CLI default region is us-east-1 from an old tutorial. The organisation's SCP denies every region except Mumbai and Hyderabad.",
      fix: "Run in ap-south-1 (set region in the profile). The SCP is working as intended: it keeps data and spend in India. If a global service is needed, the SCP should exempt it (for example IAM, STS global endpoint, CloudFront) rather than being removed.",
      patch: {
        4: { info: "glue:StartJobRun in us-east-1 (wrong region)", caption: "The CLI sends the request to Glue in us-east-1, where no such job exists, and the account's SCP applies first." },
        5: { type: "fail", info: "Explicit deny in a service control policy", caption: "IAM evaluates the SCP first: Deny when aws:RequestedRegion is not ap-south-1 or ap-south-2.", why: "An SCP deny cannot be overridden by any Allow in the account, even AdministratorAccess.",
             decode: fd("An error occurred (AccessDeniedException) when calling the StartJobRun operation:\nUser: arn:aws:sts::111122223333:assumed-role/AWSReservedSSO_DataEngineer_9f2c.../ananya@ott.example\nis not authorized to perform: glue:StartJobRun on resource: arn:aws:glue:us-east-1:111122223333:job/curate-play-events\nwith an explicit deny in a service control policy", "Deny source", "service control policy", "The phrase 'explicit deny in a service control policy' points you to Organizations, not the role.") },
        6: { type: "fail", info: "AccessDenied (SCP)", caption: "The call fails. The engineer's own policies were never the problem.", why: "Error text tells you which layer denied: identity-based, resource-based, SCP, permission boundary or session policy." },
        7: null, 8: null, 9: null, 10: null, 11: null, 12: null, 13: null, 14: null, 15: null, 16: null, 17: null
      } },
    { id: "leak", label: "Old way: leaked IAM user access key", killNodes: ["idc"],
      note: "Before this design, the team used an IAM user 'etl-bot' with a permanent AKIA key, pasted into a notebook that someone pushed to a public Git repository.",
      fix: "Deactivate and delete the key, check CloudTrail for everything 'etl-bot' did, then remove the IAM user. Move people to Identity Center and jobs to roles, so there is no long-lived secret to leak. Add a guardrail like aws:SourceVpce or aws:PrincipalOrgID conditions on sensitive buckets, and turn on GuardDuty. AWS also scans public repositories for exposed keys and may attach a quarantine policy, but do not rely on it.",
      patch: {
        1: { info: "Uses etl-bot key AKIA… from notebook config", caption: "The job is started with a permanent IAM user access key stored in a notebook, not through a sign-in.", why: "A key that never expires is a password that never changes, stored in a file.",
             decode: fd("# notebook cell (the leak)\nimport boto3\nsession = boto3.Session(\n    aws_access_key_id='AKIAIOSFODNN7EXAMPLE',\n    aws_secret_access_key='wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY')", "Key prefix", "AKIA (long-term)", "No session token, no expiry. Example key from AWS docs, not real.") },
        2: null, 3: null,
        17: [{ n: "16b", from: "eng", to: "raw", type: "fail", at: 21780000 + 3600000, ms: 900000, info: "Unknown IP uses AKIA key: ListBuckets, GetObject × 9,000",
               caption: "An hour after the push, a script on an unknown IP uses the key to list buckets and download raw viewer events.", why: "Automated bots scan public repositories for keys within minutes. The key had read on the whole bucket, so they got everything.",
               tip: "Someone else is using the leaked key.", decode: fd("CloudTrail\nuserIdentity.type: IAMUser   userName: etl-bot\naccessKeyId: AKIAIOSFODNN7EXAMPLE\nsourceIPAddress: 203.0.113.50   (not your network)\neventName: GetObject × 9,000", "Source IP", "203.0.113.50", "Documentation-range address used as an example. A key used from an unexpected IP is the classic signal.") },
             { info: "09:00: CloudTrail shows etl-bot reads from an unknown IP", caption: "The morning audit finds 9,000 reads by etl-bot from an address outside the company.", why: "This is likely a reportable personal-data breach under India's DPDP Act. Roles plus Identity Center would have left nothing to steal." }]
      } }
  ];

  M.practice = [
    { level: "Easy", task: "For each, say user, role or root: (a) the identity a Lambda function runs as, (b) the login you protect with MFA and lock away, (c) a human signing in through Identity Center, (d) a legacy on-prem script that cannot use roles.",
      hint1: "Ask: does it have long-term credentials, and is it a person or a workload?", hint2: "Identity Center sessions are roles underneath. Only one of these legitimately needs a long-term key, and it is an exception.",
      solution: "(a) Role (the Lambda execution role). (b) Root user. (c) A role, via a permission set (AWSReservedSSO_…). (d) An IAM user with an access key, as a documented exception, rotated, scoped tightly, ideally replaced with IAM Roles Anywhere later.",
      why: "Interviewers love 'when would you still use an IAM user?'. The honest answer is 'rarely: workloads outside AWS that cannot federate, and even then there are better options'." },
    { level: "Medium", task: "Write the permission policy for a role that lets a Glue job read s3://ott-raw/play-events/ (list and get), write s3://ott-curated/play_events/, and nothing else in S3. Two buckets, two ARN shapes.",
      hint1: "ListBucket uses the bucket ARN (arn:aws:s3:::ott-raw). GetObject and PutObject use object ARNs (arn:aws:s3:::bucket/path/*).", hint2: "Restrict ListBucket with a Condition on s3:prefix starting with play-events/.",
      solution: "Statement 1: Allow s3:ListBucket on arn:aws:s3:::ott-raw with Condition StringLike s3:prefix = [\"play-events/*\"]. Statement 2: Allow s3:GetObject on arn:aws:s3:::ott-raw/play-events/*. Statement 3: Allow s3:PutObject (and s3:DeleteObject if the job overwrites partitions) on arn:aws:s3:::ott-curated/play_events/*. Plus kms:Decrypt and kms:GenerateDataKey on the lake key if SSE-KMS.",
      why: "The two ARN shapes catch most people. Getting this right in an interview shows you have actually written S3 policies." },
    { level: "Interview", task: "Your analytics team in account B (111100009999) must read curated data in account A's bucket. Design the access. Which policies change in which account, and why both?",
      hint1: "Cross-account means two decision makers: the account that owns the identity and the account that owns the resource.", hint2: "Option 1: bucket policy in A grants B's role, and B's role policy allows the S3 actions. Option 2: a role in A that B's role can assume. Also think about KMS.",
      solution: "Option 1 (resource policy): in A, the bucket policy allows arn:aws:iam::111100009999:role/AnalyticsReader s3:GetObject and ListBucket on the curated prefix, and the KMS key policy allows that role kms:Decrypt; in B, AnalyticsReader's identity policy allows the same S3 and KMS actions on A's ARNs. Both sides needed because cross-account requires the identity owner and the resource owner to agree. Option 2 (role assumption): A creates CuratedReader trusting B's role; B's role gets sts:AssumeRole on it. Option 2 gives A full control and one place to audit. At scale, use Lake Formation or S3 Access Points (Sessions 3.2, 3.6).",
      why: "Cross-account access is where same-account intuition breaks. Saying 'both sides must allow, and do not forget KMS' is a strong signal." },
    { level: "Debug", task: "A Glue job fails on the first file with 'Access Denied (Service: Amazon S3; Status Code: 403)'. The role's policy has s3:GetObject on arn:aws:s3:::ott-raw/*, Block Public Access is on, and the bucket policy only denies non-TLS. What do you check, in order?",
      hint1: "S3 policy looks right. What else must say yes for an encrypted object?", hint2: "Use CloudTrail: filter eventSource kms.amazonaws.com and errorCode AccessDenied around the failure time.",
      solution: "1) aws sts get-caller-identity inside the job context (is it really GlueCurateRole?). 2) Object encryption: if SSE-KMS, check the key policy and the role's kms:Decrypt; CloudTrail will show a KMS Decrypt AccessDenied. 3) SCPs or permission boundaries on the role. 4) Object ownership: objects written by another account with ACLs can be unreadable unless Object Ownership is 'Bucket owner enforced'. 5) VPC endpoint policies if the job uses an S3 gateway endpoint (Session 3.3). Most often it is step 2.",
      why: "Turning an opaque 403 into a checklist backed by CloudTrail is exactly the day-to-day skill teams hire for." }
  ];

  M.mistakes = [
    { m: "Creating IAM users with access keys for each person.", fix: "Use IAM Identity Center with your company directory. People get roles with temporary credentials and MFA; leavers lose access when their directory account is disabled." },
    { m: "Using the root user for setup 'just this once'.", fix: "Enable MFA on root, create no root access keys, and do everything else through Identity Center or roles. Root is for the few tasks only root can do, like closing the account." },
    { m: "Writing ListBucket on arn:aws:s3:::bucket/*.", fix: "ListBucket acts on the bucket ARN (no /*). GetObject and PutObject act on object ARNs (with /path/*). Use two statements." },
    { m: "Fixing AccessDenied with Action: \"*\" or AdministratorAccess.", fix: "Read the error: it names the action, resource and the policy type. Add exactly that, scoped. Use Access Analyzer to generate least-privilege policies from CloudTrail activity." },
    { m: "Editing the bucket policy when the real block is the KMS key.", fix: "For SSE-KMS buckets, check the key policy and kms:Decrypt. CloudTrail's KMS events tell you in seconds." },
    { m: "Assuming Azure habits: 'roles are additive, nothing can deny me'.", fix: "In AWS, an explicit Deny anywhere (SCP, bucket policy, boundary, session policy) beats every Allow. Look for denies first." }
  ];

  M.daily = [
    { p: "A pipeline that worked for months fails with AccessDenied after a platform change, with no change to your code.", fix: "Check CloudTrail for the failing call's errorCode and errorMessage; look for new SCPs, a rotated KMS key, or a changed bucket policy. Compare the role's policies with aws iam get-role-policy and list-attached-role-policies." },
    { p: "Your terraform apply creates a role and the next resource using it fails once with 'role cannot be assumed'.", fix: "IAM is eventually consistent. Add a dependency and a short wait, or rely on the provider's retries. It is not a wrong policy if a retry works." },
    { p: "Security asks for a list of everything that can read raw viewer data.", fix: "Use IAM Access Analyzer (external access findings) and the policy simulator, review bucket and key policies, and confirm with CloudTrail data events on the bucket." },
    { p: "A vendor needs to drop files into your bucket from their AWS account.", fix: "Give them a role in your account they can assume, with an external ID condition and PutObject on one prefix only, or a bucket policy grant for their role. Never create an IAM user and email them keys." }
  ];

  M.tradeoffs = M.tradeoffs;

  M.interview = [
    { q: "Explain IAM users, groups, roles and policies. Which would you use for people and which for workloads?",
      a: "A user is a long-term identity in one account with a password or access keys; a group just bundles users for policy attachment; a role is an identity with no long-term credentials that a trusted principal assumes through STS to get temporary credentials; policies are JSON documents of Allow and Deny statements on actions and resources, with conditions. For people I use IAM Identity Center federated to the company directory, so everyone gets roles via permission sets with MFA. For workloads I use service roles: Glue job roles, Lambda execution roles, EC2 instance profiles. IAM users with keys are a rare, documented exception.",
      followUp: "When do you still create an IAM user? (A system outside AWS that cannot use federation or Roles Anywhere; with one scoped policy, key rotation and monitoring.)" },
    { q: "Walk me through how AWS decides whether a request is allowed.",
      a: "Everything starts as an implicit deny. AWS collects all applicable policies: Organizations SCPs, the principal's identity policies, permission boundaries, session policies and resource policies like the bucket or KMS key policy. If any explicit Deny matches, the answer is Deny. Otherwise, the SCPs, boundary and session policy must all allow the action, because they only cap permissions. Then there must be an Allow in an identity or resource policy. In one account either is enough; across accounts, both the caller's identity policy and the resource policy must allow. And for encrypted data, KMS's key policy is a second, independent decision.",
      followUp: "What does the error message tell you? (It names the action, the resource and which policy type denied or failed to allow, such as 'explicit deny in a service control policy'.)",
      trap: "Trap: saying the most specific policy wins, or the newest one. Neither: any explicit Deny wins, and order never matters." },
    { q: "What is STS and what is the difference between a role's trust policy and its permission policy?",
      a: "STS is the Security Token Service that issues temporary credentials: an access key starting with ASIA, a secret and a session token, valid from 15 minutes up to the role's maximum, at most 12 hours, or 1 hour when chaining roles. A role has two policies. The trust policy is a resource policy on the role that says who can call sts:AssumeRole: a service like glue.amazonaws.com, another account, or a federated identity. The permission policies say what the role can do once assumed. A job failing at start is usually trust; failing on the first file is usually permissions or KMS.",
      followUp: "What is the confused deputy problem and how do you prevent it? (A service is tricked into using your role for someone else; add aws:SourceAccount or aws:SourceArn conditions, or an external ID for third parties.)" },
    { q: "Why is iam:PassRole needed, and how do you scope it?",
      a: "When you create or run something that uses a role, like a Glue job, Lambda function or EC2 instance profile, AWS checks that you are allowed to pass that role. Without it, anyone who can create a Lambda could attach an admin role and act as admin through the function. I scope PassRole to exact role ARNs and add iam:PassedToService so the role can only go to the intended service.",
      followUp: "What is a permission boundary? (A managed policy that caps the maximum permissions of a user or role, used to let teams create their own roles without being able to exceed the boundary.)" },
    { q: "Compare AWS IAM with Azure's identity model.",
      a: "Concepts map closely but the shape differs. Azure has one directory, Entra ID, at the tenant level above subscriptions; AWS IAM lives inside each account, so multi-account AWS uses Identity Center for central sign-in. For workloads, Azure managed identities and AWS service roles both remove secrets; in AWS the service assumes the role through STS and a trust policy decides who may. Azure RBAC assigns role definitions at a scope that inherits downward and is essentially allow-only; AWS policies are JSON on ARNs with conditions, explicit Deny that beats everything, and resource policies like bucket policies that can grant other accounts directly. Guardrails are SCPs in AWS and Azure Policy plus management groups in Azure, which govern configuration more than calls. Audit is CloudTrail versus Activity Log plus Entra sign-in logs.",
      followUp: "Which is easier to get wrong? (AWS, because several policy types combine and S3 and KMS each have their own resource policy; Azure mistakes are more often too-broad scope, like Contributor on a subscription.)" }
  ];

  M.spoken60 = "IAM decides who can call which AWS API. I keep three rules. First, no long-lived secrets: people sign in through IAM Identity Center with MFA and get role sessions; workloads like Glue, Lambda and EC2 run as roles; STS gives both temporary credentials that expire on their own. Second, least privilege written as JSON policies on exact ARNs with conditions, two S3 statements for bucket and object ARNs, PassRole scoped to the one role and service, and KMS key policies included, because encrypted data is a second lock. Third, guardrails and proof: SCPs at the organisation level for things nobody may do, like leaving our regions, explicit denies on sensitive buckets, and CloudTrail plus Access Analyzer to show who accessed what. When something fails, I walk the evaluation: explicit deny anywhere, then SCP and boundary caps, then an allow in identity or resource policy, then KMS, and I confirm in CloudTrail.";

  M.glossary = [
    { term: "Principal", plain: "Whoever is making the request.", formal: "An entity that can call AWS: root user, IAM user, role session, federated user, or an AWS service.", example: "assumed-role/GlueCurateRole/GlueJobRunnerSession." },
    { term: "Root user", plain: "The account's master login.", formal: "The identity created with the account's email; has full access that policies cannot restrict (SCPs can, for member accounts).", example: "Used to close the account; protected with MFA and never used daily." },
    { term: "IAM user", plain: "A named login inside one account, with long-term credentials.", formal: "Identity with an optional console password and up to two access keys (AKIA…).", example: "etl-bot, the user whose key leaked in the failure replay." },
    { term: "IAM role", plain: "A badge anyone allowed can wear for a while.", formal: "Identity with no long-term credentials; assumed via STS per its trust policy.", example: "GlueCurateRole assumed by glue.amazonaws.com." },
    { term: "STS", plain: "The service that hands out temporary credentials.", formal: "Security Token Service: AssumeRole, AssumeRoleWithSAML, AssumeRoleWithWebIdentity, GetSessionToken.", example: "Returns ASIA… key, secret and session token valid 1 hour." },
    { term: "Identity policy", plain: "What this identity may do.", formal: "JSON policy attached to a user, group or role: Effect, Action, Resource, Condition.", example: "Allow s3:GetObject on ott-raw/play-events/*." },
    { term: "Resource policy", plain: "Who may touch this resource.", formal: "JSON policy attached to a resource with a Principal element: bucket policy, KMS key policy, role trust policy.", example: "ott-raw bucket policy denying non-TLS requests." },
    { term: "Trust policy", plain: "Who may become the role.", formal: "The resource policy on a role controlling sts:AssumeRole.", example: "Principal Service glue.amazonaws.com with aws:SourceAccount." },
    { term: "Explicit deny", plain: "A written 'no' that beats every 'yes'.", formal: "A matching Deny statement in any applicable policy; final in evaluation.", example: "SCP denying regions other than ap-south-1 and ap-south-2." },
    { term: "Implicit deny", plain: "No one said yes, so the answer is no.", formal: "The default result when no Allow matches.", example: "Missing iam:PassRole in the failure replay." },
    { term: "iam:PassRole", plain: "Permission to give a role to a service.", formal: "Checked when a principal configures a service to use a role.", example: "Engineer passing GlueCurateRole to a Glue job." },
    { term: "SCP", plain: "An organisation-wide ceiling on permissions.", formal: "Service control policy in AWS Organizations; never grants, only limits member accounts.", example: "Deny all actions outside the two Indian regions." },
    { term: "Permission boundary", plain: "A ceiling on one user or role.", formal: "Managed policy setting the maximum permissions an identity policy can grant.", example: "Developers may create roles only within the DevBoundary." },
    { term: "ARN", plain: "The full address of an AWS resource.", formal: "arn:partition:service:region:account-id:resource.", example: "arn:aws:glue:ap-south-1:111122223333:job/curate-play-events." },
    { term: "KMS key policy", plain: "The key's own guest list.", formal: "Resource policy on a KMS key; required for any use of the key.", example: "Allow GlueCurateRole kms:Decrypt via S3 only." },
    { term: "IAM Identity Center", plain: "One front door for people into many accounts.", formal: "AWS's workforce SSO service; permission sets become roles in assigned accounts.", example: "Engineer signs in with Entra ID credentials and picks ott-data-prod." }
  ];

  M.flashcards = [
    { q: "AKIA vs ASIA access key id?", a: "AKIA: long-term IAM user key. ASIA: temporary STS credentials, always with a session token." },
    { q: "Evaluation order in one line?", a: "Explicit deny wins; SCP, boundary and session policy must allow; then an identity or resource Allow; else implicit deny." },
    { q: "Same account vs cross-account allow?", a: "Same account: identity OR resource policy allow is enough. Cross-account: BOTH must allow." },
    { q: "Trust policy vs permission policy?", a: "Trust: who can assume the role. Permission: what the role can do." },
    { q: "Why iam:PassRole?", a: "Stops people attaching a more powerful role to a service they control. Scope to one ARN and one service." },
    { q: "Max role session?", a: "15 min to 12 h, per the role's maximum session duration. Role chaining caps at 1 h." },
    { q: "Do SCPs grant permissions?", a: "No. They only limit what member accounts can do. You still need an Allow." },
    { q: "S3 ListBucket ARN shape?", a: "Bucket ARN, no /*: arn:aws:s3:::ott-raw. Objects use arn:aws:s3:::ott-raw/prefix/*." },
    { q: "403 on SSE-KMS read with correct S3 policy?", a: "Check the KMS key policy and kms:Decrypt; CloudTrail KMS Decrypt event shows it." },
    { q: "First command when AccessDenied?", a: "aws sts get-caller-identity: who am I right now?" },
    { q: "Azure twin of a Glue job role?", a: "A managed identity on the service with an RBAC role assignment." },
    { q: "Where is every API call recorded?", a: "CloudTrail. Management events free for 90 days in Event history; S3 data events optional and billed." }
  ];

  M.cheatsheet = [
    "PEOPLE      Identity Center + MFA → permission set → role session (ASIA, 1–12 h)",
    "WORKLOADS   service role: Glue job role · Lambda execution role · EC2 instance profile",
    "NEVER       root for daily work · access keys in code · Action \"*\" outside sandbox",
    "POLICY      { Effect, Action, Resource, Condition }  · Principal only in resource policies",
    "EVALUATE    explicit Deny? → SCP/boundary/session allow? → identity OR resource Allow → else deny",
    "CROSS-ACCT  identity policy (caller) AND resource policy (owner) AND KMS key policy",
    "S3 ARNs     ListBucket: arn:aws:s3:::bkt   ·   Get/Put: arn:aws:s3:::bkt/prefix/*",
    "PASSROLE    Resource = exact role ARN + iam:PassedToService",
    "TRUST       Principal {Service: glue.amazonaws.com} + aws:SourceAccount",
    "DEBUG       get-caller-identity → read error text → CloudTrail errorCode → simulator",
    "AZURE MAP   Entra ID · managed identity · RBAC at scope · Azure Policy · Activity Log",
    "COST        IAM, STS, Identity Center, Organizations: no charge · CloudTrail data events: billed"
  ];

  M.checklist = [
    { kind: "Explain", text: "users vs roles vs root, and why people and workloads should both end up on roles" },
    { kind: "Explain", text: "the evaluation order, same-account vs cross-account, and where KMS fits" },
    { kind: "Do", text: "create a role with a trust policy, assume it with STS, and read only what it allows" },
    { kind: "Do", text: "write an S3 least-privilege policy with the two ARN shapes" },
    { kind: "Debug", text: "turn an AccessDenied into the missing policy using the error text and CloudTrail" },
    { kind: "Explain", text: "the Azure equivalent of each piece and two real differences" }
  ];

  M.summary = [
    "IAM decides who can call which AWS API; every call is signed and evaluated.",
    "People: Identity Center with MFA, getting role sessions. Workloads: service roles. Root: locked away. IAM users with keys: rare exceptions.",
    "STS issues temporary credentials (ASIA, session token, 15 min to 12 h). The trust policy decides who may assume a role; permission policies decide what it can do.",
    "Evaluation: explicit deny wins; SCPs, boundaries and session policies cap; then identity or resource Allow; else implicit deny. Cross-account needs both sides.",
    "Data access often has three locks: the role's policy, the bucket policy, and the KMS key policy. iam:PassRole guards handing roles to services.",
    "CloudTrail proves who did what. Azure maps closely (Entra ID, managed identity, RBAC, Azure Policy, Activity Log) but AWS has explicit deny and resource policies everywhere."
  ];

  M.teachBack = "In chat, explain in your own words: the three different 'locks' a Glue job passed to read one encrypted raw file, and which failure replay broke each one. Then say how you would give the analytics account read access to curated data, and which two or three policies change. You will get feedback on the gaps.";

  M.next = { id: "a2", label: "Session 3.2", how: "Take the checkpoint quiz, send me your score, the lab results and your exercise answers, then say \"next\".", title: "S3 and data lake design",
    text: "Next we open the two S3 boxes in this scene: bucket and prefix design for an OTT lake, storage classes and lifecycle rules, encryption choices, versioning and Object Lock, access points, and how raw, curated and serving zones map to ADLS Gen2 containers and OneLake from Part 2. Lab: a partitioned lake bucket with lifecycle and a budget alarm." };
})();
