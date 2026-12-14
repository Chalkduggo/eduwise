/* ===== Session 3.1 IAM: steps (part F) ===== */
(function () {
  var S = window.COURSE.modules.a1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  var T0 = 21780000; /* 01:58:00 IST next day on the course clock */

  S.push({
    n: 1, from: "eng", to: "idc", type: "req", at: T0, ms: 25000, info: "aws sso login --profile ott-data-prod",
    caption: "The data engineer signs in through IAM Identity Center with the company login and an MFA prompt. There is no IAM user and no access key on this laptop.",
    why: "People get access through one central front door, so joining, moving teams and leaving are handled in one place, and MFA covers every account.",
    deep: "Identity Center can use its own directory or federate to your company identity provider (often Entra ID, so people use the same Microsoft login they use for Fabric). The CLI opens a browser for the sign-in and caches a short-lived SSO token locally.",
    say: "Humans never get long-lived keys. They federate through Identity Center with MFA, and offboarding is one change in the identity provider.",
    tip: "Human sign-in through the central front door, with MFA.",
    decode: { parts: [{ name: "Who", share: 50, fields: [
        f("Identity source", "Entra ID (SAML + SCIM)", "Your company directory. Same login as Microsoft 365 and Fabric; users and groups sync automatically.", true),
        f("User", "ananya@ott.example", "The person. In AWS terms this becomes a federated principal, not an IAM user.", true),
        f("MFA", "authenticator push", "Proves possession of a second factor. Authentication only; no permissions yet.")
      ] }, { name: "Where to", share: 50, fields: [
        f("Account", "ott-data-prod (111122223333)", "AWS accounts are the strongest isolation boundary. Prod data lives in its own account.", true),
        f("Permission set", "DataEngineer", "A template Identity Center turns into an IAM role in each assigned account.", true),
        f("Region for the CLI", "ap-south-1", "IAM is global, but the services you call (Glue, S3) are regional.")
      ] }],
      raw: "# ~/.aws/config\n[profile ott-data-prod]\nsso_session      = ott\nsso_account_id   = 111122223333\nsso_role_name    = DataEngineer\nregion           = ap-south-1\n\n[sso-session ott]\nsso_start_url    = https://ott.awsapps.com/start\nsso_region       = ap-south-1\nsso_registration_scopes = sso:account:access\n\n$ aws sso login --profile ott-data-prod\nAttempting to open your browser ... Successfully logged into Start URL" }
  });

  S.push({
    n: 2, from: "idc", to: "sts", type: "req", ms: 300, info: "Get role credentials: AWSReservedSSO_DataEngineer",
    caption: "Identity Center asks STS, the Security Token Service, for short-lived credentials for the DataEngineer role in the prod data account.",
    why: "Roles have no password and no permanent key. The only way to act as a role is to get temporary credentials from STS.",
    deep: "Identity Center creates a role named AWSReservedSSO_DataEngineer_<id> in every account where the permission set is assigned, with a trust policy that only Identity Center's SAML provider can use. Session length comes from the permission set (1 hour by default, up to 12).",
    say: "Permission sets are the human equivalent of roles: one definition, deployed as a role into many accounts.",
    tip: "STS mints temporary credentials for the human's role.",
    decode: { parts: [{ name: "Request", share: 100, fields: [
        f("Role", "arn:aws:iam::111122223333:role/aws-reserved/sso.amazonaws.com/ap-south-1/AWSReservedSSO_DataEngineer_9f2c…", "Created and managed by Identity Center. Do not edit it by hand; change the permission set.", true),
        f("Session duration", "4 h (permission set setting)", "Balance between re-login annoyance and how long stolen credentials stay useful.", true),
        f("Attached policies", "AWSGlueConsoleFullAccess? No: custom DataEngineerPolicy", "Least privilege: what this team needs for Glue, S3 lake prefixes and Athena, nothing more.", true)
      ] }],
      raw: "Identity Center → STS (internally AssumeRoleWithSAML)\nPrincipal:  arn:aws:iam::111122223333:saml-provider/AWSSSO_…\nRoleArn:    arn:aws:iam::111122223333:role/aws-reserved/…/AWSReservedSSO_DataEngineer_9f2c…\nDuration:   14400 s" }
  });

  S.push({
    n: 3, from: "sts", to: "eng", type: "resp", ms: 200, info: "ASIA… key + secret + session token, expires 05:58",
    caption: "STS returns three values: an access key id starting with ASIA, a secret, and a session token, all expiring in four hours. The CLI caches them.",
    why: "Credentials that expire on their own shrink the damage of a leak from 'until someone notices' to 'a few hours at most'.",
    deep: "Long-term IAM user keys start with AKIA and have no session token. Temporary ones start with ASIA and always come with a session token; every request is signed with Signature Version 4 using the secret, and the token travels in a header.",
    say: "If I see AKIA in a config file, that is a long-lived key and a finding. ASIA means STS issued it and it will expire.",
    tip: "Temporary credentials arrive. They expire by themselves.",
    predict: { question: "What does the engineer's laptop receive from STS?",
      options: ["A permanent access key (AKIA…) to save in the script", "Temporary credentials (ASIA…) with a session token and an expiry time", "The root user's password, encrypted"], answer: 1,
      explain: "Roles only ever produce temporary credentials. The ASIA prefix and the session token tell you that. The root password is never involved, and permanent AKIA keys belong only to IAM users." },
    decode: { parts: [{ name: "Credentials", share: 60, fields: [
        f("AccessKeyId", "ASIAYEXAMPLE7Q3K2", "ASIA prefix: temporary, from STS.", true),
        f("SecretAccessKey", "•••••••• (never logged)", "Used to sign each request locally. It never travels over the network."),
        f("SessionToken", "IQoJb3JpZ2luX2Vj…", "Proves the credentials came from STS. Sent with every call.", true),
        f("Expiration", "2026-11-20T05:58:00+05:30", "After this, every call fails with ExpiredToken; the CLI asks you to log in again.", true)
      ] }, { name: "Check yourself", share: 40, fields: [
        f("Command", "aws sts get-caller-identity", "The first command to run when anything says AccessDenied: who am I right now?"),
        f("Arn returned", "assumed-role/AWSReservedSSO_DataEngineer_9f2c…/ananya@ott.example", "An assumed-role session. The part after the last slash is the session name, which CloudTrail records.", true)
      ] }],
      raw: "$ aws sts get-caller-identity --profile ott-data-prod\n{\n  \"UserId\": \"AROAYEXAMPLEID:ananya@ott.example\",\n  \"Account\": \"111122223333\",\n  \"Arn\": \"arn:aws:sts::111122223333:assumed-role/AWSReservedSSO_DataEngineer_9f2c.../ananya@ott.example\"\n}" }
  });

  S.push({
    n: 4, from: "eng", to: "glue", type: "req", at: T0 + 120000, ms: 180, info: "glue:StartJobRun curate-play-events --dt 2026-11-18",
    caption: "At 02:00 the engineer starts the Glue job for yesterday's date. The CLI signs the request with the temporary credentials.",
    why: "Starting the job and the job's own access are two different identities. The engineer only needs to start it; the job needs to read and write the lake.",
    deep: "Glue runs Spark on AWS-managed workers. The job definition names an IAM role (GlueCurateRole). When the job runs, Glue assumes that role and the Spark code uses it, so nobody puts keys inside the job.",
    say: "I separate the human who triggers a pipeline from the role the pipeline runs as. The human cannot read raw PII; the job can, and only the prefixes it needs.",
    tip: "Signed API call to start the job.",
    decode: { parts: [{ name: "API call", share: 60, fields: [
        f("Action", "glue:StartJobRun", "Service prefix, colon, API name. Every AWS action is named this way."),
        f("Resource", "arn:aws:glue:ap-south-1:111122223333:job/curate-play-events", "ARN: Amazon Resource Name. partition:service:region:account:resource.", true),
        f("Arguments", "--dt 2026-11-18", "Job parameter: which date partition to process.", true)
      ] }, { name: "Signature", share: 40, fields: [
        f("Authorization", "AWS4-HMAC-SHA256 Credential=ASIA…/20261119/ap-south-1/glue/aws4_request", "SigV4: request signed with the secret, scoped to date, region and service. Replay elsewhere fails.", true),
        f("X-Amz-Security-Token", "IQoJb3Jp…", "The session token from step 3.", true)
      ] }],
      raw: "$ aws glue start-job-run --job-name curate-play-events \\\n    --arguments '{\"--dt\":\"2026-11-18\"}' --profile ott-data-prod\n\nPOST / HTTP/1.1\nHost: glue.ap-south-1.amazonaws.com\nX-Amz-Target: AWSGlue.StartJobRun\nX-Amz-Date: 20261119T203000Z\nX-Amz-Security-Token: IQoJb3Jp...\nAuthorization: AWS4-HMAC-SHA256 Credential=ASIA.../20261119/ap-south-1/glue/aws4_request, SignedHeaders=..., Signature=..." }
  });

  S.push({
    n: 5, from: "glue", to: "iam", type: "req", ms: 4, info: "Allowed? StartJobRun + iam:PassRole GlueCurateRole",
    caption: "Before doing anything, Glue asks IAM to evaluate the engineer's session. Two permissions are needed: start this job, and pass GlueCurateRole to Glue.",
    why: "iam:PassRole stops privilege escalation: without it, anyone who can start jobs could attach a powerful role to a job and borrow its rights.",
    deep: "Evaluation gathers every policy that applies: Organizations SCPs on the account, the role's identity policies, any permission boundary, any session policy, and resource policies on the target. It starts from implicit deny and looks for an Allow with no explicit Deny anywhere.",
    say: "PassRole is the permission people forget. I scope it to the exact role ARN and add a condition that it can only be passed to glue.amazonaws.com.",
    tip: "IAM checks the human's permissions, including PassRole.",
    decode: { parts: [{ name: "Policy on DataEngineer", share: 70, fields: [
        f("Statement 1", "Allow glue:StartJobRun, GetJobRun on job/curate-*", "Can run only the team's curate jobs.", true),
        f("Statement 2", "Allow iam:PassRole on role/GlueCurateRole", "Can hand this one role to Glue, nothing else.", true),
        f("Condition", "iam:PassedToService = glue.amazonaws.com", "Even this role can only be passed to Glue, not to EC2 or Lambda."),
        f("Not granted", "s3:GetObject on ott-raw", "The human cannot read raw data directly. Only the job can.")
      ] }, { name: "Guardrails", share: 30, fields: [
        f("SCP on account", "Deny if aws:RequestedRegion not in [ap-south-1, ap-south-2]", "An Organizations rule (Session 3.10). It cannot grant anything; it only caps what policies can allow.", true)
      ] }],
      raw: "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    { \"Sid\": \"RunCurateJobs\", \"Effect\": \"Allow\",\n      \"Action\": [\"glue:StartJobRun\", \"glue:GetJobRun\", \"glue:GetJobRuns\"],\n      \"Resource\": \"arn:aws:glue:ap-south-1:111122223333:job/curate-*\" },\n    { \"Sid\": \"PassOnlyGlueRole\", \"Effect\": \"Allow\",\n      \"Action\": \"iam:PassRole\",\n      \"Resource\": \"arn:aws:iam::111122223333:role/GlueCurateRole\",\n      \"Condition\": { \"StringEquals\": { \"iam:PassedToService\": \"glue.amazonaws.com\" } } }\n  ]\n}" }
  });

  S.push({
    n: 6, from: "iam", to: "glue", type: "resp", ms: 2, info: "Allow · JobRunId jr_7e31…",
    caption: "Both actions are allowed and no SCP blocks them, so Glue accepts the run and returns a run id.",
    why: "An Allow needs a matching statement and no explicit Deny anywhere. Here both are true.",
    deep: "IAM evaluation is fast, done inside each service on every request, and IAM itself costs nothing. Policy changes are eventually consistent: a new permission can take a few seconds to apply everywhere, so scripts that create a role and use it immediately sometimes need a short retry.",
    say: "When a just-created role fails once and works on retry, that is IAM eventual consistency, not a bug in the policy.",
    tip: "Allowed. Glue queues the job run.",
    decode: { parts: [{ name: "Decision", share: 100, fields: [
        f("SCP", "no deny matched", "Region is ap-south-1, inside the allowed list."),
        f("Identity policy", "Allow matched (RunCurateJobs, PassOnlyGlueRole)", "Found the statements that permit both actions."),
        f("Explicit deny", "none", "Nothing said Deny, so the Allow stands."),
        f("Result", "Allow", "The job run is created.")
      ] }],
      raw: "{ \"JobRunId\": \"jr_7e31c4f0a2...\" }" }
  });

  S.push({
    n: 7, from: "glue", to: "sts", type: "req", at: T0 + 150000, ms: 120, info: "AssumeRole GlueCurateRole as glue.amazonaws.com",
    caption: "Thirty seconds later the workers are ready. Glue, as the service glue.amazonaws.com, asks STS to assume GlueCurateRole for this run.",
    why: "This is the AWS version of a managed identity: the service obtains credentials itself, so the Spark code contains no secrets.",
    deep: "STS checks the role's trust policy. It must name the service principal glue.amazonaws.com. Adding conditions such as aws:SourceAccount stops another account's Glue from tricking AWS into using your role (the 'confused deputy' problem).",
    say: "Trust policy answers who can become the role; permission policy answers what it can do. Two documents, two questions.",
    tip: "Glue becomes the job's role through STS.",
    predict: { question: "Glue asks to assume GlueCurateRole. Which document decides whether that is allowed?",
      options: ["GlueCurateRole's permission policy (its S3 access)", "GlueCurateRole's trust policy, which must list glue.amazonaws.com", "The engineer's DataEngineer policy"], answer: 1,
      explain: "Assuming a role is decided by the role's trust policy. The permission policy only matters after the role is assumed. The engineer's policy mattered earlier, for PassRole." },
    decode: { parts: [{ name: "Trust policy", share: 100, fields: [
        f("Principal", "Service: glue.amazonaws.com", "Only the Glue service may assume this role."),
        f("Action", "sts:AssumeRole", "The act of becoming the role."),
        f("Condition", "aws:SourceAccount = 111122223333", "Confused-deputy guard: only Glue acting for this account.")
      ] }],
      raw: "GlueCurateRole · trust policy\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Effect\": \"Allow\",\n    \"Principal\": { \"Service\": \"glue.amazonaws.com\" },\n    \"Action\": \"sts:AssumeRole\",\n    \"Condition\": { \"StringEquals\": { \"aws:SourceAccount\": \"111122223333\" } }\n  }]\n}" }
  });

  S.push({
    n: 8, from: "sts", to: "glue", type: "resp", ms: 60, info: "Temporary creds for GlueCurateRole, refreshed by Glue",
    caption: "STS returns temporary credentials for GlueCurateRole. Glue hands them to the Spark workers and refreshes them during long runs.",
    why: "No human ever sees these credentials, and they disappear when the run ends.",
    deep: "The same pattern serves Lambda (execution role), EC2 (instance profile served from the metadata endpoint at 169.254.169.254), ECS tasks (task role) and EKS pods (IRSA or Pod Identity). In Azure the equivalent token comes from the managed identity endpoint.",
    say: "Every AWS compute service has a way to run as a role. If someone suggests putting keys in environment variables, I ask why the service's role is not being used.",
    tip: "The job now holds its own short-lived credentials.",
    decode: { parts: [{ name: "Session", share: 100, fields: [
        f("Assumed role ARN", "arn:aws:sts::111122223333:assumed-role/GlueCurateRole/GlueJobRunnerSession", "What CloudTrail will show as the caller for every S3 and KMS call the job makes.", true),
        f("Lifetime", "about 1 h, refreshed automatically", "The service renews before expiry, so long jobs keep working.", true)
      ] }],
      raw: "AssumeRole response (trimmed)\nCredentials.AccessKeyId:  ASIAYGLUEEXAMPLE\nCredentials.Expiration:   2026-11-20T03:00:30+05:30\nAssumedRoleUser.Arn:      arn:aws:sts::111122223333:assumed-role/GlueCurateRole/GlueJobRunnerSession" }
  });

  S.push({
    n: 9, from: "glue", to: "raw", type: "req", ms: 35, info: "s3:GetObject play-events/dt=2026-11-18/hr=20/part-0007.json.gz",
    caption: "The Spark workers start reading yesterday's raw play events from the ott-raw bucket, signed as GlueCurateRole.",
    why: "From now on the question 'may this happen?' is asked for every object, thousands of times a minute.",
    deep: "S3 ARNs have two shapes: the bucket (arn:aws:s3:::ott-raw) for ListBucket, and objects (arn:aws:s3:::ott-raw/*) for GetObject. Mixing them up is the most common S3 policy bug: ListBucket on bucket/* silently matches nothing.",
    say: "For S3 I always write two statements: ListBucket on the bucket ARN with a prefix condition, and GetObject on the object ARN path.",
    tip: "The job reads raw files as its own role.",
    decode: { parts: [{ name: "Request", share: 60, fields: [
        f("Action", "s3:GetObject", "Read one object."),
        f("Resource", "arn:aws:s3:::ott-raw/play-events/dt=2026-11-18/hr=20/part-0007.json.gz", "S3 ARNs have no region or account: bucket names are globally unique.", true),
        f("Caller", "assumed-role/GlueCurateRole/GlueJobRunnerSession", "The job's role, not the engineer.", true)
      ] }, { name: "Role permission policy", share: 40, fields: [
        f("Allow", "s3:GetObject on ott-raw/play-events/*", "Only the play-events prefix, not the whole bucket.", true),
        f("Allow", "s3:ListBucket on ott-raw, prefix play-events/", "Listing needs the bucket ARN and a prefix condition.", true)
      ] }],
      raw: "GET /play-events/dt=2026-11-18/hr=20/part-0007.json.gz HTTP/1.1\nHost: ott-raw.s3.ap-south-1.amazonaws.com\nx-amz-security-token: IQoJ...\nAuthorization: AWS4-HMAC-SHA256 Credential=ASIAYGLUEEXAMPLE/20261119/ap-south-1/s3/aws4_request, ..." }
  });

  S.push({
    n: 10, from: "raw", to: "iam", type: "req", ms: 3, info: "Evaluate: SCP · role policy · bucket policy",
    caption: "S3 has its own resource-based policy, the bucket policy. IAM evaluates it together with the role's policy and the account's SCPs.",
    why: "Two views of one permission: the role says what it may touch; the bucket says who may touch it. Explicit deny in either one ends the story.",
    deep: "This bucket policy only contains guardrail denies: refuse plain HTTP (aws:SecureTransport false) and refuse any principal outside the organisation (aws:PrincipalOrgID). It does not mention GlueCurateRole at all. In the same account, an Allow in the identity policy alone is enough. Across accounts, both the caller's identity policy and the bucket policy must allow.",
    say: "Same account: identity allow or resource allow is enough. Cross-account: both are needed. Explicit deny beats everything, everywhere.",
    tip: "Identity policy and bucket policy are evaluated together.",
    predict: { question: "The role's policy allows s3:GetObject on play-events/*. The bucket policy never mentions this role (it only denies HTTP and outsiders). Same account, HTTPS. What happens?",
      options: ["Denied: the bucket policy must name the role", "Allowed: in one account an identity-policy Allow is enough when nothing explicitly denies", "Denied: S3 needs an ACL as well"], answer: 1,
      explain: "Within one account, an Allow from either the identity policy or the resource policy is sufficient, as long as no explicit Deny, SCP, boundary or session policy blocks it. The request is HTTPS and from inside the org, so the guardrail denies do not match. Cross-account would be different: both sides must allow." },
    decode: { parts: [{ name: "Bucket policy", share: 55, fields: [
        f("Deny 1", "aws:SecureTransport = false", "Refuses any non-TLS request. Here the request is HTTPS, so it does not match."),
        f("Deny 2", "aws:PrincipalOrgID != o-ott123", "Refuses anyone outside your AWS Organization, even with a leaked policy elsewhere.", true),
        f("Block Public Access", "on (account and bucket)", "S3 setting that overrides any policy or ACL that would make data public.")
      ] }, { name: "Evaluation order", share: 45, fields: [
        f("1", "Any explicit Deny? → Deny", "Checked across SCP, identity, resource, boundary, session policies."),
        f("2", "SCP allows the action?", "If the org caps it, nothing else can grant it."),
        f("3", "Identity or resource Allow?", "Same account: either is enough. Cross-account: both."),
        f("4", "Otherwise → implicit Deny", "No statement said yes, so the answer is no.")
      ] }],
      raw: "ott-raw · bucket policy\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    { \"Sid\": \"DenyInsecureTransport\", \"Effect\": \"Deny\", \"Principal\": \"*\",\n      \"Action\": \"s3:*\", \"Resource\": [\"arn:aws:s3:::ott-raw\", \"arn:aws:s3:::ott-raw/*\"],\n      \"Condition\": { \"Bool\": { \"aws:SecureTransport\": \"false\" } } },\n    { \"Sid\": \"DenyOutsideOrg\", \"Effect\": \"Deny\", \"Principal\": \"*\",\n      \"Action\": \"s3:*\", \"Resource\": [\"arn:aws:s3:::ott-raw\", \"arn:aws:s3:::ott-raw/*\"],\n      \"Condition\": { \"StringNotEquals\": { \"aws:PrincipalOrgID\": \"o-ott123\" } } }\n  ]\n}" }
  });

  S.push({
    n: 11, from: "iam", to: "raw", type: "resp", ms: 1, info: "Allow (role policy; no deny matched)",
    caption: "No deny matches and the role's policy allows the read, so S3 may serve the object.",
    why: "The data is still encrypted at rest, so S3 needs one more permission before it can return readable bytes.",
    deep: "S3 encrypts every new object by default (SSE-S3). This bucket uses SSE-KMS with a customer-managed key, which adds a second, separate access check: the KMS key policy.",
    say: "SSE-KMS gives me a second lock with its own key list, and an audit record of every decrypt.",
    tip: "S3 access allowed. Decryption still to come.",
    decode: { parts: [{ name: "Decision", share: 100, fields: [
        f("Matched allow", "ReadRawPlayEvents (GlueCurateRole policy)", "The identity policy statement that permitted this.", true),
        f("Matched deny", "none", "HTTPS, inside the org, public access blocked.")
      ] }],
      raw: "Decision: Allow\nReason:   identity-based policy statement 'ReadRawPlayEvents'\nDenies:   none matched" }
  });

  S.push({
    n: 12, from: "raw", to: "kms", type: "req", ms: 8, info: "kms:Decrypt bucket key for ott-raw (SSE-KMS)",
    caption: "The object is encrypted with the KMS key alias/ott-lake. S3 asks KMS to decrypt the data key, on behalf of GlueCurateRole.",
    why: "KMS keys have their own resource policy. If the key policy does not allow the role (directly or by trusting the account's IAM policies), the read fails even though S3 allowed it.",
    deep: "With S3 Bucket Keys on, S3 asks KMS for a bucket-level key and reuses it for many objects for a while, cutting KMS requests and cost by up to 99%. Without it, every object read is a KMS call, which can hit the regional KMS request quota on a big Spark job.",
    say: "AccessDenied on a read when the S3 policy is right usually means KMS. I check the key policy and the role's kms:Decrypt permission, and turn on Bucket Keys for lakes.",
    tip: "Second lock: KMS checks its own key policy.",
    decode: { parts: [{ name: "Key policy", share: 60, fields: [
        f("Statement", "Allow account root → kms:*", "Default statement: lets IAM policies in this account grant key use. Without it, IAM policies alone are not enough.", true),
        f("Statement", "Allow GlueCurateRole → kms:Decrypt, GenerateDataKey", "Explicit grant to the job's role.", true),
        f("Condition", "kms:ViaService = s3.ap-south-1.amazonaws.com", "The role can use the key only through S3, not directly.")
      ] }, { name: "Encryption", share: 40, fields: [
        f("Mode", "SSE-KMS, customer managed key", "You control the key policy and can see every use in CloudTrail."),
        f("Bucket Key", "enabled", "Far fewer KMS calls. Cheaper and avoids KMS throttling.")
      ] }],
      raw: "KMS key alias/ott-lake · key policy (excerpt)\n{\n  \"Sid\": \"AllowGlueDecryptViaS3\",\n  \"Effect\": \"Allow\",\n  \"Principal\": { \"AWS\": \"arn:aws:iam::111122223333:role/GlueCurateRole\" },\n  \"Action\": [\"kms:Decrypt\", \"kms:GenerateDataKey\"],\n  \"Resource\": \"*\",\n  \"Condition\": { \"StringEquals\": { \"kms:ViaService\": \"s3.ap-south-1.amazonaws.com\" } }\n}" }
  });

  S.push({
    n: 13, from: "kms", to: "raw", type: "resp", ms: 4, info: "Plaintext data key (in memory only)",
    caption: "KMS allows it and returns the data key. S3 decrypts the object in memory; the key never leaves AWS's systems.",
    why: "Encryption at rest protects disks and backups; the key policy decides who can actually read.",
    deep: "This is envelope encryption: a data key encrypts the object, and the KMS key encrypts the data key. The KMS key material itself never leaves KMS.",
    say: "Envelope encryption means the master key never leaves KMS; only data keys are used for bulk data.",
    tip: "KMS allows decrypt.",
    decode: { parts: [{ name: "Response", share: 100, fields: [
        f("KeyId", "arn:aws:kms:ap-south-1:111122223333:key/1a2b…", "KMS keys are regional, unlike IAM.", true),
        f("EncryptionContext", "aws:s3:arn = arn:aws:s3:::ott-raw", "Binds the decrypt to this bucket; it appears in the audit log.")
      ] }],
      raw: "KMS Decrypt → 200\nKeyId: arn:aws:kms:ap-south-1:111122223333:key/1a2b3c4d-...\nEncryptionContext: {\"aws:s3:arn\": \"arn:aws:s3:::ott-raw\"}" }
  });

  S.push({
    n: 14, from: "raw", to: "glue", type: "resp", ms: 420000, info: "200 OK · 4,200 objects · 38 GB read",
    caption: "S3 streams the files back. Across seven minutes the workers read 4,200 objects, about 38 GB of compressed JSON, and clean and dedupe the events.",
    why: "Every one of those 4,200 reads went through the same allow-or-deny checks in milliseconds. Correct policies are invisible; wrong ones stop the job on the first file.",
    deep: "Spark parallelises reads across prefixes (one per date-hour). S3 supports at least 5,500 GET/s per prefix, so partitioned layouts also spread load. Move the Load slider to see when S3 or KMS becomes the limit.",
    say: "Partitioned prefixes help twice: partition pruning for queries and request-rate scaling in S3.",
    tip: "Data flows back to the job.",
    decode: { parts: [{ name: "Run stats", share: 100, fields: [
        f("Objects", "4,200", "One day, 24 hours, many files per hour.", true),
        f("Bytes", "38 GB gzip JSON", "Raw layer, as delivered by the ingest path.", true),
        f("Workers", "10 × G.1X", "Glue's worker size unit (Session 3.6).", true)
      ] }],
      raw: "Glue job run jr_7e31c4f0a2 · stage 1\nInput: s3://ott-raw/play-events/dt=2026-11-18/  4,200 objects · 38.1 GB\nRead time: 7 min 02 s" }
  });

  S.push({
    n: 15, from: "glue", to: "cur", type: "write", ms: 180000, info: "s3:PutObject curated/play_events/dt=2026-11-18/*.parquet",
    caption: "The job writes 64 Parquet files to the curated bucket. Its role may write only under curated/play_events/, and the bucket's default encryption uses the same KMS key.",
    why: "Least privilege applies to writes too: a bug in this job cannot overwrite other teams' tables or the raw data.",
    deep: "Writing with SSE-KMS needs kms:GenerateDataKey, so the same key policy grant matters. Write access is a separate statement from read access; many teams give pipelines read on raw and write only on their own curated prefix.",
    say: "Raw is read-only to pipelines, curated is write-only to the one job that owns it. That turns a bad deploy into a failed job instead of corrupted data.",
    tip: "Write to curated, scoped to one prefix.",
    decode: { parts: [{ name: "Write", share: 100, fields: [
        f("Action", "s3:PutObject", "Create or overwrite an object."),
        f("Resource", "arn:aws:s3:::ott-curated/play_events/dt=2026-11-18/*", "Scoped to the table's prefix.", true),
        f("Files", "64 × ~90 MB Parquet", "Columnar, compressed; ready for Athena and Redshift (Sessions 3.6, 3.7).", true)
      ] }],
      raw: "{ \"Sid\": \"WriteCuratedPlayEvents\", \"Effect\": \"Allow\",\n  \"Action\": [\"s3:PutObject\", \"s3:DeleteObject\"],\n  \"Resource\": \"arn:aws:s3:::ott-curated/play_events/*\" }" }
  });

  S.push({
    n: 16, from: "glue", to: "trail", type: "write", ms: 300000, info: "CloudTrail: StartJobRun, AssumeRole, Decrypt… logged",
    caption: "Every call in this story lands in CloudTrail: the human's StartJobRun, Glue's AssumeRole, KMS Decrypt calls, and S3 object reads if data events are switched on.",
    why: "When someone asks 'who read the raw PII yesterday?', this is the only place with the answer.",
    deep: "Management events (StartJobRun, AssumeRole, KMS Decrypt) are kept free for 90 days in Event history. S3 object-level reads are data events: off by default and billed per event, so teams enable them for sensitive buckets only. A trail delivers to an S3 bucket, typically within about 5 minutes.",
    say: "I enable an organisation trail for management events in every account, and data events for buckets holding personal data.",
    tip: "Audit trail of every call.",
    decode: { parts: [{ name: "Event", share: 100, fields: [
        f("eventName", "AssumeRole", "The STS call Glue made in step 7."),
        f("userIdentity.invokedBy", "glue.amazonaws.com", "A service acted, not a person."),
        f("requestParameters.roleArn", "…role/GlueCurateRole", "Which role.", true),
        f("sourceIPAddress", "glue.amazonaws.com", "Service calls show the service name instead of an IP.")
      ] }],
      raw: "{\n  \"eventTime\": \"2026-11-19T20:30:30Z\",\n  \"eventSource\": \"sts.amazonaws.com\",\n  \"eventName\": \"AssumeRole\",\n  \"awsRegion\": \"ap-south-1\",\n  \"userIdentity\": { \"type\": \"AWSService\", \"invokedBy\": \"glue.amazonaws.com\" },\n  \"requestParameters\": { \"roleArn\": \"arn:aws:iam::111122223333:role/GlueCurateRole\", \"roleSessionName\": \"GlueJobRunnerSession\" }\n}" }
  });

  S.push({
    n: 17, from: "eng", to: "trail", type: "req", at: T0 + 25320000, ms: 3000, info: "09:00: who touched ott-raw? query the trail",
    caption: "Next morning, security asks who read raw viewer data yesterday. The engineer filters CloudTrail by the bucket and sees only GlueCurateRole sessions, no people.",
    why: "Least privilege is only believable when you can prove it. The audit shows the design working.",
    deep: "Event history in the console filters management events. For S3 data events and longer history, query the trail's S3 bucket with Athena or use CloudTrail Lake. IAM Access Analyzer can also show unused permissions so policies keep shrinking.",
    say: "Access design is not done until it is auditable: I can answer 'who accessed this data and why could they' from logs within minutes.",
    tip: "Audit query the next morning.",
    decode: { parts: [{ name: "Query", share: 100, fields: [
        f("Source", "CloudTrail data events → S3 → Athena table", "Session 3.6 shows how Athena queries files in place.", true),
        f("Answer", "only GlueCurateRole (4,200 GetObject)", "No human principal read raw objects.", true)
      ] }],
      raw: "SELECT useridentity.arn, eventname, count(*) AS calls\nFROM cloudtrail_logs\nWHERE eventsource = 's3.amazonaws.com'\n  AND json_extract_scalar(requestparameters, '$.bucketName') = 'ott-raw'\n  AND eventtime BETWEEN '2026-11-18T18:30:00Z' AND '2026-11-19T18:30:00Z'\nGROUP BY 1, 2;\n\n-- arn                                                         eventname   calls\n-- ...assumed-role/GlueCurateRole/GlueJobRunnerSession          GetObject   4200" }
  });
})();
