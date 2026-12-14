/* ===== Module 1 steps 1-7 (part C): the nightly pipeline ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 1, from: "app", to: "crm", type: "req", at: 0, ms: 180, info: "Priya files a refund ticket · notice v3 shown · purpose: resolve support requests",
    caption: "Priya opens the QuickCart app and complains that a ₹1,240 refund has not arrived. In the free-text box she types her phone number, her UPI id and that she was in hospital. The ticket is saved in the Support CRM.",
    why: "Privacy starts at collection. What the notice said the data is for (its purpose) limits every later use, including the AI assistant.",
    deep: "The form collects structured fields (name, email, phone, pincode, order id) and one free-text box. Structured fields are easy to govern because you know what they are. Free text is where risk hides: customers type phone numbers, bank details, health and family details that nobody designed a column for. The privacy notice (version 3, shown under the form) lists the purposes: resolving support requests and improving service. Keep the notice version with the record, so later you can prove which purposes the person was told about.",
    say: "I start from collection: which fields, which free text, and which purposes the person was told about, because those purposes bound every downstream use.",
    tip: "Purpose is set at collection.",
    decode: {
      parts: [{ name: "Structured", share: 45, fields: [
        f("name", "Priya Sharma", "Direct identifier: names the person.", true),
        f("email", "priya.sharma@mail.example", "Direct identifier, and the login key.", true),
        f("phone", "98xxxxxx10", "Direct identifier. Shown partly masked even here.", true),
        f("pincode", "411038", "Quasi-identifier: harmless alone, identifying in combination.", true),
        f("order_id", "ORD-500812", "Links to payments and the delivery address.", true)
      ] }, { name: "Free text", share: 35, fields: [
        f("body", "Refund of ₹1,240 not received. Call me on 98xxx xxx10. Paid via UPI priya@okaxis. I was in hospital, please hurry.", "Holds a phone, a UPI id and a health detail that no column was designed for.", true)
      ] }, { name: "Notice", share: 20, fields: [
        f("notice_version", "v3 (2026-06-01)", "Which privacy notice she saw. Proof of what she was told.", true),
        f("purposes", "resolve support · improve service", "The reasons the data may be used.", true)
      ] }],
      raw: "POST /v2/tickets HTTP/1.1\nHost: support.quickcart.example\nContent-Type: application/json\n\n{ \"order_id\": \"ORD-500812\", \"category\": \"refund\",\n  \"body\": \"Refund of ₹1,240 not received. Call me on 98xxx xxx10. Paid via UPI priya@okaxis. I was in hospital, please hurry.\",\n  \"notice_version\": \"v3\" }      (E.G., all values synthetic)"
    }
  });

  S.push({
    n: 2, from: "crm", to: "ingest", type: "req", at: 3600000, ms: 360000, info: "Data request DR-118: 9 of 41 columns, last 30 days, purpose 'support analytics assistant'",
    caption: "At 1 am the nightly ingestion job pulls the last 30 days of tickets, about 1.2 million. It does not take the whole CRM: an approved data request lists 9 of the 41 columns and the reason they are needed.",
    why: "Minimisation is the cheapest privacy control: data you never copy cannot leak from the index, the prompt or the vendor.",
    deep: "The data request is the AI project's paper trail. It names an owner, the purpose (an internal assistant for support analytics, which is compatible with 'improve service' in the notice), the lawful basis the privacy team signed off, the columns, the time window and the retention (180 days). Columns such as date of birth, full address, payment card fingerprint and agent notes on fraud were refused because the assistant does not need them. A compatibility check asks: is the new use close to what people were told, would they reasonably expect it, how sensitive is the data, and what safeguards apply? If not compatible, you need fresh consent or a different design.",
    say: "Before any engineering I want a data request with a purpose, a lawful basis, an owner and retention, and I take the minimum columns and time window the use case needs.",
    tip: "Copy less. It is the strongest control.",
    predict: { question: "The AI team asks for all 41 CRM columns 'in case they are useful later'. What is the right response?",
      options: ["Approve: more data makes the assistant smarter", "Take only the columns the stated purpose needs, and add others later through a new request", "Approve, but delete the extra columns after a year"], answer: 1,
      explain: "'In case it is useful' is not a purpose. Data minimisation means adequate, relevant and limited to what the purpose needs. Each extra column adds leak surface in the index, prompts, vendor and logs, and the privacy review has to cover it." },
    decode: {
      parts: [{ name: "Request", share: 40, fields: [
        f("id", "DR-118", "The approval record for this AI use.", true),
        f("owner", "Head of Support Analytics", "One accountable person, not a team alias.", true),
        f("purpose", "internal assistant to explain support trends", "Checked as compatible with 'improve service' in notice v3.", true),
        f("lawful_basis", "legitimate use, reviewed by privacy team", "Which legal ground the use rests on. Module 2 explains the options.", true)
      ] }, { name: "Scope", share: 40, fields: [
        f("columns", "9 of 41", "ticket_id, created_at, category, status, refund_amount, region, pincode, age, body (+ customer email for tokenising).", true),
        f("refused", "dob, address, card_fp, agent_fraud_notes", "Not needed for the purpose, so never copied.", true),
        f("window", "last 30 days", "Not the whole history.", true)
      ] }, { name: "Limits", share: 20, fields: [
        f("retention", "180 days, then delete", "Storage limitation: a date by which copies go away.", true)
      ] }],
      raw: "# data_request DR-118 (approved 2026-11-04)\nowner: head-of-support-analytics\npurpose: \"internal assistant to explain support trends\"\nnotice_compatible: v3 / improve service\ncolumns: [ticket_id, created_at, category, status, refund_amount,\n          region, pincode, age, gender, body, customer_email]\nrefused: [dob, address_line, card_fingerprint, agent_fraud_notes]\nwindow: 30d\nretention: 180d\nvendor: llm-vendor-a (DPA signed, no training on inputs)"
    }
  });

  S.push({
    n: 3, from: "ingest", to: "scan", type: "req", ms: 600000, info: "Classifier tags fields and free-text spans: 2 direct ids, 3 quasi-ids, 1 health span",
    caption: "Every ticket passes the PII classifier. Pattern rules and a named-entity model tag each column and each span of free text by sensitivity. Priya's ticket gets six tags, including the phone number and the health detail hidden in her message.",
    why: "You cannot protect what you have not found. Classification turns 'some tickets might contain personal data' into a list of exact fields and character positions.",
    deep: "Four levels are common: Public, Internal, Confidential (personal data, PII) and Restricted (sensitive: health, financial account details, government ids, children's data). Direct identifiers name a person on their own (email, phone, UPI id). Quasi-identifiers identify in combination (pincode, age, gender). Rules (regular expressions with checks) are fast and explainable but brittle: in Lab 1 a plain 10-digit phone rule found 566 tickets and missed 215 numbers typed with a space; a rule allowing one space or dash found all 781. Entity models (spaCy, Presidio, cloud DLP) catch names and addresses that rules cannot. Classifiers have recall below 100%, which is why the later controls exist.",
    say: "I classify at column level and at span level inside free text, with rules plus an entity model, and I measure the classifier's recall on a labelled sample, because whatever it misses flows downstream.",
    tip: "Find it before you protect it. Free text first.",
    predict: { question: "Which part of Priya's ticket carries the most privacy risk for the AI assistant?",
      options: ["The pincode column", "The free-text body", "The ticket_id"], answer: 1,
      explain: "The body is exactly what the assistant will embed and quote, and it holds a phone number, a UPI id and a health detail that no column schema warned about. Pincode matters too, but only in combination." },
    decode: {
      parts: [{ name: "Direct ids", share: 30, fields: [
        f("customer_email", "CONFIDENTIAL · direct id", "Will be tokenised.", true),
        f("body[38:49]", "PHONE · direct id", "Character span of the phone number in the text.", true),
        f("body[64:76]", "UPI · direct id · financial", "Payment identifier: financial data.", true)
      ] }, { name: "Quasi-ids", share: 30, fields: [
        f("pincode", "CONFIDENTIAL · quasi-id", "Will be generalised to 3 digits.", true),
        f("age, gender", "CONFIDENTIAL · quasi-id", "Age becomes a 10-year band.", true)
      ] }, { name: "Sensitive", share: 25, fields: [
        f("body[78:94]", "HEALTH · RESTRICTED", "Health details need the strongest protection (special category under GDPR).", true)
      ] }, { name: "Scan stats", share: 15, fields: [
        f("throughput", "≈ 2,000 tickets/s", "1.2 M tickets in about 10 minutes.", true),
        f("recall (sample)", "phone 0.99 · name 0.93", "Measured on 2,000 hand-labelled tickets. Not 1.0.", true)
      ] }],
      raw: "{ \"ticket_id\": \"T-500812\",\n  \"tags\": [\n    {\"field\": \"customer_email\", \"class\": \"EMAIL\", \"level\": \"CONFIDENTIAL\", \"kind\": \"direct\"},\n    {\"field\": \"body\", \"span\": [38, 49], \"class\": \"PHONE\", \"level\": \"CONFIDENTIAL\", \"detector\": \"rule:phone_in_v2\"},\n    {\"field\": \"body\", \"span\": [64, 76], \"class\": \"UPI_ID\", \"level\": \"RESTRICTED\"},\n    {\"field\": \"body\", \"span\": [78, 94], \"class\": \"HEALTH\", \"level\": \"RESTRICTED\", \"detector\": \"ner:medical\", \"score\": 0.91},\n    {\"field\": \"pincode\", \"class\": \"LOCATION\", \"kind\": \"quasi\"},\n    {\"field\": \"age\", \"class\": \"AGE\", \"kind\": \"quasi\"} ] }      (E.G.)"
    }
  });

  S.push({
    n: 4, from: "scan", to: "vault", type: "write", ms: 240000, info: "priya.sharma@mail.example → tok_bbff447e66f6 · keyed HMAC, key in KMS",
    caption: "Her email is swapped for a token. The same email always gives the same token, so analysts can still count repeat complainers and join to orders, but the token alone says nothing about who she is.",
    why: "Tokenising (a form of pseudonymisation) keeps the analytical value of an identifier, linking and counting, while removing the identity from everyday copies.",
    deep: "A deterministic keyed hash (HMAC-SHA256 with a secret key) gives a stable token per input. The key lives in a key management service, and only the vault service can use it. A plain unsalted hash is not enough: anyone with a list of candidate emails or phone numbers can hash them and match; in Lab 1 an attacker with a 5,000-number list re-identifies all 600 people from plain SHA-256 hashes and none from keyed tokens. A vault-style token (random token, mapping table stored in the vault) also allows detokenisation by approved services, for example support agents who need to call the customer back. QuickCart's vault also keeps a token-to-email mapping that only the call-back service may read, which matters at erasure time (step 14). Either way the result is pseudonymised data: still personal data, but much lower risk.",
    say: "Ids get keyed tokens, not plain hashes, because a plain hash of an email or phone number can be reversed by hashing candidate lists; the key sits in a KMS with very few callers.",
    tip: "Keyed token, not a plain hash.",
    decode: {
      parts: [{ name: "Input", share: 30, fields: [
        f("customer_email", "priya.sharma@mail.example", "The direct identifier to replace.", true)
      ] }, { name: "Method", share: 40, fields: [
        f("algorithm", "HMAC-SHA256, first 12 hex chars", "A keyed hash. Without the key you cannot recompute it.", true),
        f("key", "kms://privacy/ticket-tokens/v4", "Lives in the key service; rotated yearly; 2 services may use it.", true),
        f("deterministic", "yes", "Same input, same token: joins and repeat counts still work.")
      ] }, { name: "Output", share: 30, fields: [
        f("customer_token", "tok_bbff447e66f6", "What every downstream table stores.", true),
        f("still personal data?", "yes", "Whoever holds the key can link it back: pseudonymised, not anonymous.")
      ] }],
      raw: "import hmac, hashlib\nkey = kms.get_key('privacy/ticket-tokens/v4')   # never hard-coded\ndef tok(v):\n    return 'tok_' + hmac.new(key, v.encode(), hashlib.sha256).hexdigest()[:12]\n\ntok('priya.sharma@mail.example')  ->  'tok_bbff447e66f6'   (E.G.)"
    }
  });

  S.push({
    n: 5, from: "scan", to: "wh", type: "hit", ms: 180000, info: "Masked row lands: [PHONE] [UPI] [HEALTH] · pincode 411xxx · age 30-39",
    caption: "The cleaned ticket lands in the governed warehouse. The phone number, UPI id and health detail in the text are replaced with labels, the pincode keeps only its first 3 digits, and age becomes a 10-year band. Tiny groups that would still single someone out are held back.",
    why: "Masking removes identifiers from free text; generalising quasi-identifiers stops people being singled out by combinations of ordinary facts.",
    deep: "Masking (redaction) replaces a detected span with a type label, so the text still reads naturally for the model: 'Call me on [PHONE]'. Generalisation coarsens values: pincode 411038 becomes 411xxx, age 34 becomes 30-39. k-anonymity measures the result: every combination of quasi-identifiers should be shared by at least k people. In Lab 1, with exact pincode, age and gender, 317 of 2,000 people are unique (k = 1). After generalising only 2 are unique, and suppressing groups under 5 people (8 rows) gives k = 5. The warehouse also applies column policies (only the privacy team sees the token mapping) and row policies (analysts see their own region).",
    say: "Free text is masked with type labels so it stays readable, quasi-identifiers are generalised and small groups suppressed, and I check k-anonymity rather than assuming it.",
    tip: "Mask the text, coarsen the combinations.",
    decode: {
      parts: [{ name: "Masked text", share: 45, fields: [
        f("body", "Refund of ₹1,240 not received. Call me on [PHONE]. Paid via UPI [UPI]. I was [HEALTH], please hurry.", "Readable for the model, no identifiers.", true)
      ] }, { name: "Generalised", share: 35, fields: [
        f("pincode_3", "411xxx", "City-area level, not street level.", true),
        f("age_band", "30-39", "Was 34.", true),
        f("min k (batch)", "5", "Every pincode-age-gender combination is shared by at least 5 people.", true)
      ] }, { name: "Policies", share: 20, fields: [
        f("row policy", "region = analyst's region", "West analysts see West tickets.", true),
        f("retention", "delete after 180 days", "Set from DR-118.", true)
      ] }],
      raw: "-- support_ai.tickets_masked\nticket_id  | T-500812\ncustomer   | tok_bbff447e66f6\ncreated_at | 2026-11-12 18:42\ncategory   | refund      status | open      refund_amount | 1240\nregion     | WEST        pincode_3 | 411xxx    age_band | 30-39\nbody       | Refund of ₹1,240 not received. Call me on [PHONE]. Paid via UPI [UPI]. I was [HEALTH], please hurry.\n-- (E.G.)"
    }
  });

  S.push({
    n: 6, from: "wh", to: "vec", type: "write", ms: 1200000, info: "Embed masked text · 1.8 M chunks · each tagged region, sensitivity, source_ticket, customer_token",
    caption: "The masked tickets are split into chunks and turned into embeddings for search. Every chunk carries tags: which region it belongs to, its sensitivity, the source ticket and the customer token.",
    why: "Tags are what make two later controls possible: filtering retrieval by who is asking, and finding every chunk of one person when they ask to be deleted.",
    deep: "An embedding is a list of numbers that captures meaning; it is derived from the text, and research shows text can sometimes be partly reconstructed from embeddings, so treat embeddings with the same sensitivity as their source. Only masked text is embedded. Metadata per chunk: region (for permission filters), sensitivity level, source_ticket_id and customer_token (for lineage and erasure), created_at (for retention). Without source ids, a vector index is a pile of numbers you cannot audit or clean.",
    say: "Only masked text is embedded, and every chunk carries access and lineage metadata, because I need to filter retrieval by entitlement and delete by person.",
    tip: "Every chunk knows whose it is and who may see it.",
    decode: {
      parts: [{ name: "Chunk", share: 40, fields: [
        f("chunk_id", "T-500812#0", "Ticket id plus position.", true),
        f("text", "Refund of ₹1,240 not received… [PHONE]… [UPI]… [HEALTH]…", "Masked text only.", true),
        f("embedding", "[0.021, -0.113, … ] (1,024 numbers)", "Derived from text: treat as equally sensitive.", true)
      ] }, { name: "Access tags", share: 35, fields: [
        f("region", "WEST", "Used to filter by the asker's entitlements.", true),
        f("sensitivity", "RESTRICTED (had HEALTH span)", "Some roles may not retrieve restricted chunks at all.", true)
      ] }, { name: "Lineage", share: 25, fields: [
        f("source_ticket", "T-500812", "Back to the warehouse row.", true),
        f("customer_token", "tok_bbff447e66f6", "Finds all chunks for one person.", true)
      ] }],
      raw: "{ \"id\": \"T-500812#0\",\n  \"values\": [0.021, -0.113, 0.067, ...],\n  \"metadata\": { \"region\": \"WEST\", \"sensitivity\": \"RESTRICTED\",\n                \"source_ticket\": \"T-500812\", \"customer_token\": \"tok_bbff447e66f6\",\n                \"created_at\": \"2026-11-12\", \"expires_at\": \"2027-05-11\" } }      (E.G.)"
    }
  });

  S.push({
    n: 7, from: "analyst", to: "prompt", type: "req", at: 32400000, ms: 40, info: "Ravi (role support-analytics-west) asks: 'Why are refund complaints up in Pune this month?'",
    caption: "Next morning, Ravi, a BI analyst on the West team, asks the assistant why refund complaints are up in Pune. His identity and role travel with the question.",
    why: "The asker's identity is part of the request. Without it, the assistant cannot apply the same access rules the warehouse already enforces.",
    deep: "Single sign-on gives the assistant Ravi's user id and groups. His entitlements: region WEST, sensitivity up to CONFIDENTIAL (not RESTRICTED, because he is not on the case-handling team), purpose 'support analytics'. The assistant should never use a shared service account that can see everything, because then every user effectively gets the service account's rights.",
    say: "The assistant runs on behalf of the user, with the user's entitlements, never on a shared service account with full access.",
    tip: "Ask as the user, not as the service.",
    decode: {
      parts: [{ name: "Question", share: 40, fields: [
        f("text", "Why are refund complaints up in Pune this month?", "Aggregate question: no single customer needed.", true)
      ] }, { name: "Identity", share: 60, fields: [
        f("user", "ravi.k (SSO)", "Who is asking.", true),
        f("groups", "support-analytics-west", "Drives entitlements.", true),
        f("may_see", "region WEST · up to CONFIDENTIAL", "Not RESTRICTED: health-tagged chunks stay out.", true),
        f("purpose", "support analytics", "Logged with every query.", true)
      ] }],
      raw: "POST /ask HTTP/1.1\nAuthorization: Bearer <SSO token for ravi.k>\n\n{ \"question\": \"Why are refund complaints up in Pune this month?\" }\n\n# resolved entitlements\nregion_in: [WEST]   sensitivity_max: CONFIDENTIAL   purpose: support-analytics   (E.G.)"
    }
  });
})();
