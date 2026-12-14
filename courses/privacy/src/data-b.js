/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 25-minute lab",
  title: "Personal data on the AI path",
  subtitle: "One support ticket, from a customer's form to an AI answer, with privacy at every hop",
  scenario: "QuickCart, an Indian grocery delivery company with about 4 million customers, wants an internal assistant called Ask Support Insights. Support and BI analysts type questions such as \"Why are refunds up in Pune this month?\" and an LLM answers from the last 30 days of support tickets (about 1.2 million). The tickets are full of personal data: names, emails, phone numbers, UPI ids typed into free text, and sometimes health details. Follow one ticket, from customer Priya's refund complaint, through the nightly pipeline that classifies, tokenises and masks it, into a governed warehouse and a vector index, then into a prompt, an external LLM, an output guardrail and the analyst's screen. The last step is Priya asking QuickCart to delete her data. The decode shows the real artifact at every hop: the form, the data request, the tagged record, the token, the masked row, the chunk with its access tags, the prompt, the answer and the audit line.",
  fits: "Module 1 is the map for the whole course. Every later module zooms into one stretch of this path: the law behind the purpose check (Module 2), the masking and tokenising techniques (Module 3), warehouse access rules (Module 4), whether the data is good enough for AI at all (Module 5), retrieval and prompt risks (Module 6), deletion (Module 7) and the formal risk review (Module 8).",
  whyDefault: "A support-ticket assistant is the most common first AI project in data teams, and it contains every privacy problem in small: free text nobody controls, identifiers that analysts still want to join on, an outside model vendor, people with different access rights asking the same tool, and customers who can ask to be forgotten.",
  goal: [
    "Classify the fields of a dataset into public, internal, personal (PII) and sensitive, including what hides in free text",
    "Explain and choose between minimising, masking, tokenising (pseudonymising), generalising and aggregating, and say which of them still count as personal data",
    "Trace where personal data could leak on an AI path (index, prompt, vendor, answer, logs) and name the control at each point",
    "Run a quick AI-readiness check on a dataset: purpose, inventory, minimisation, protection, access, traceability and erasure"
  ],
  essential: [
    ["Essential", "Personal data is any information about an identifiable person, not only name and email; combinations such as pincode + age + gender can identify"],
    ["Essential", "Purpose limitation: data collected to resolve tickets needs a checked, compatible purpose before it feeds an AI tool"],
    ["Essential", "Minimise first (take fewer columns and rows), then protect what is left (tokenise ids, mask free text, generalise)"],
    ["Essential", "Pseudonymised (tokenised) data is still personal data; only properly anonymised data falls outside privacy law"],
    ["Essential", "On an AI path data leaks at five points: index, prompt, vendor, answer, logs. Each needs its own control"],
    ["Good to know", "Permission-aware retrieval: filter by the asker's rights before similarity search, not after"],
    ["Good to know", "Crypto-shredding: deleting a person's key or token mapping makes every copy of their token meaningless"],
    ["Optional now", "Exact legal articles and penalties: Module 2 covers GDPR and the DPDP Act properly"]
  ],
  preCheck: [
    { q: "A table has no names or emails, only pincode, exact age, gender and a ticket text. Is it personal data?",
      options: ["No, there are no direct identifiers", "Probably yes: the combination can single people out, and the text may contain identifiers", "Only if it has more than 1 million rows"], answer: 1,
      explain: "Personal data means a person can be identified directly or indirectly. In Lab 1, 317 of 2,000 synthetic customers are the only person with their pincode, age and gender combination. Free text often holds phone numbers too." },
    { q: "You replace every customer email with a consistent token such as tok_bbff447e66f6, and keep the key in a vault. What is this data now?",
      options: ["Anonymous, so privacy law no longer applies", "Pseudonymised: still personal data, but much safer to use", "Encrypted, so it can be shared with anyone"], answer: 1,
      explain: "Whoever holds the key can link the token back to the person, so the data is still personal (GDPR says this explicitly). Tokenising lowers risk and keeps joins working, which is why it is so useful." },
    { q: "An AI assistant answers from a vector index of tickets. Where should the 'can this analyst see this ticket?' check happen?",
      options: ["Ask the LLM to ignore tickets the analyst may not see", "Filter the search by the analyst's permissions before the chunks reach the prompt", "No check is needed because the data is internal"], answer: 1,
      explain: "Anything placed in a prompt can appear in the answer. Access control has to happen in retrieval, as a filter, not as a polite instruction to the model." }
  ],
  analogy: {
    text: "Think of a hospital's medical-records room. Patient files arrive (collect). A clerk stamps each page with how sensitive it is (classify). Before researchers get a copy, names are replaced with patient numbers and the list linking numbers to names is locked in a safe (tokenise, vault). Phone numbers scribbled in the margins are blacked out (mask). Researchers may only pull files for their own ward (permission-aware retrieval). A sign-out book records who read what and why (audit log). An outside consultant can read the copies in the room but may not take them home (vendor with zero retention). And if a patient leaves and asks to be forgotten, burning their page in the locked list makes every numbered copy anonymous at once (crypto-shredding).",
    breaksWhen: "Paper copies do not get re-identified by statistics, but data does: a 'numbered' file that still shows a rare age, a small village and a rare condition points to one person even without the safe. And unlike a consultant, an LLM can be talked into reading out what is on the desk (prompt injection), so the desk must only ever hold what the asker was allowed to see."
  },
  overview: {
    simple: "Data privacy means using information about people only for fair, stated reasons, taking only what you need, keeping it safe, and letting people see or delete it. AI readiness means your data is fit to be used by AI: you know what is in it, you are allowed to use it for this purpose, the risky parts are removed or protected, the right people can reach only the right parts, and you can trace and delete it later. In this module one customer's refund complaint travels to an AI answer. On the way, the pipeline finds the personal details in it, swaps her identity for a code, blacks out the phone number she typed, stores only that cleaned copy, lets each analyst search only what they are allowed to see, sends the AI only cleaned snippets, checks the answer before showing it, writes down who asked what, and can wipe her from everything when she asks.",
    detailed: "Privacy controls on an AI path sit in five layers. 1 Collect: a notice states the purpose (here, resolving support requests and improving service), and the data request for the AI project records its own purpose, lawful basis, owner and retention, and takes 9 of the CRM's 41 columns (minimisation). 2 Classify: rules (regular expressions) and a named-entity model tag every field and every span of free text: direct identifiers (name, email, phone, UPI id), quasi-identifiers (pincode, age, gender), sensitive data (health), and internal data. Rules miss things: in Lab 1 a simple phone pattern misses 215 of 781 numbers typed with a space. 3 Protect: direct identifiers become deterministic keyed tokens (HMAC with a key held in a KMS), so the same customer gets the same token and joins still work; free-text spans are replaced with [PHONE], [UPI], [HEALTH]; quasi-identifiers are generalised (pincode to 3 digits, age to a 10-year band) and groups under 5 people are suppressed. 4 Store and retrieve: only masked data enters the warehouse and the vector index; every chunk carries access tags (region, sensitivity, source ticket id) so retrieval can filter by the asker's entitlements and erasure can find every chunk. 5 Use: the prompt holds only masked chunks, delimited as untrusted data; the LLM vendor contract covers no training on inputs, limited retention and region; an output guardrail scans the answer for identifiers and for groups too small to publish; an audit log records who asked, the purpose, the chunk ids and the model, without raw personal data.",
    interview: "Frame any privacy question as a data flow with controls at each hop, and say the legal idea behind each control in one phrase: purpose limitation at intake, data minimisation in the request, pseudonymisation for ids, masking for free text, least privilege in retrieval, transparency and accountability in the audit log, storage limitation in retention, and the right to erasure at the end. Be precise on the trap: tokenised or hashed data is pseudonymised, still personal data; anonymisation must resist linkage with other data, which is hard. Name the AI-specific leak points: embeddings and chunks in the index, the prompt sent to a vendor, the answer, and logs and traces. Defend defence in depth: classifiers miss things, so masking, permission filters, output scanning and vendor terms each catch what the others miss. Close with readiness: 'before any AI use I want an inventory, a purpose and lawful basis, a minimised and protected copy, access tags, lineage and a tested deletion path'."
  },
  tradeoffs: [
    "Utility vs privacy: masking free text removes the phone numbers but also any context in them; generalising age to a 10-year band can blur an analysis that needed exact age",
    "Tokens vs anonymisation: deterministic tokens keep joins and counts of repeat customers working, but whoever has the key can reverse them, so the data stays personal data with all the duties that brings",
    "Rules vs models for detection: regular expressions are fast, cheap and explainable but miss formats they were not written for; ML entity detection catches more variety but costs more and makes its own mistakes. Most teams use both",
    "Filter before vs after retrieval: filtering before the search is safe and simple; filtering after can return fewer than the wanted chunks and, if forgotten, leaks everything",
    "External vs self-hosted model: a vendor API gives stronger models faster but sends data outside; self-hosting keeps data in your network but costs engineering time and usually a weaker model"
  ],
  facts: {
    problem: "AI tools copy data into new places: indexes, prompts, vendor systems, answers and logs. Without controls, personal data collected for one reason ends up visible to the wrong people, sent to third parties, and impossible to delete.",
    useWhen: "Any time personal or customer data feeds analytics, a model, a RAG assistant, a fine-tune or a vendor tool; before an AI pilot moves from a sample to real data; when a regulator, customer or auditor asks 'where does our data go?'.",
    avoidWhen: "Do not mask and tokenise data the use case does not need at all: drop it instead. Do not call data anonymous because names are gone. Do not rely on a prompt instruction ('do not reveal emails') as an access control.",
    numbers: "E.G. 1.2 M tickets a night, 9 of 41 columns taken, 39% of tickets carry a phone number, classifier at 2,000 tickets/s in a 4-hour window, groups under 5 people suppressed, 6 chunks and about 1,900 tokens per prompt, answer in about 2.5 s. GDPR fines up to 4% of worldwide turnover; DPDP Act penalties up to ₹250 crore for failing to take reasonable security safeguards.",
    tools: "Classification: Microsoft Presidio, Google Cloud Sensitive Data Protection (DLP), AWS Macie, Microsoft Purview. Tokenisation and keys: cloud KMS, HashiCorp Vault, Protegrity, Skyflow. Warehouse policies: Snowflake masking and row access policies, BigQuery policy tags, Databricks Unity Catalog. Vector stores with metadata filters: pgvector, Pinecone, Weaviate. Guardrails: Presidio on outputs, Guardrails AI, NVIDIA NeMo Guardrails.",
    failsHow: "Raw exports dropped straight into an index; free text never scanned; tokens made with a plain unsalted hash; retrieval without permission filters; prompts and answers logged with full personal data; vendor terms that allow training on inputs; no record of which chunks came from which person, so deletion is impossible."
  },
  layers: { collect: ["app", "crm"], protect: ["ingest", "scan", "vault"], store: ["wh", "vec", "audit"], ai: ["prompt", "llm", "guard", "analyst"] },
  seqOrder: ["app", "crm", "ingest", "scan", "vault", "wh", "vec", "analyst", "prompt", "llm", "guard", "audit"],
  zones: [
    { id: "collectz", x: 12, y: 18, w: 132, h: 470, label: "COLLECT", cls: "az" },
    { id: "protectz", x: 152, y: 18, w: 200, h: 470, label: "CLASSIFY + PROTECT", cls: "region" },
    { id: "storez", x: 360, y: 18, w: 166, h: 470, label: "STORE", cls: "az" },
    { id: "aiz", x: 534, y: 18, w: 334, h: 470, label: "AI USE", cls: "region" }
  ],
  nodes: [
    { id: "app", kind: "phone", label: "Customer app", short: "App", sub: "notice v3", x: 78, y: 120 },
    { id: "crm", kind: "cylinder", label: "Support CRM", short: "CRM", sub: "41 columns · source", x: 78, y: 340 },
    { id: "ingest", kind: "gateway", label: "Ingestion job", short: "Ingest", sub: "nightly · 9/41 cols", x: 210, y: 110 },
    { id: "scan", kind: "lens", label: "PII classifier", short: "Classifier", sub: "rules + NER", x: 292, y: 262 },
    { id: "vault", kind: "chip", label: "Token vault", short: "Vault", sub: "HMAC key in KMS", x: 210, y: 395 },
    { id: "wh", kind: "lake", label: "Governed warehouse", short: "Warehouse", sub: "masked · RBAC · 180 d", x: 443, y: 120 },
    { id: "vec", kind: "tray", label: "Vector index", short: "Index", sub: "chunks + access tags", x: 443, y: 285 },
    { id: "audit", kind: "doc", label: "Audit log", short: "Audit", sub: "who · why · chunk ids", x: 443, y: 405 },
    { id: "prompt", kind: "laptop", label: "Prompt builder", short: "Prompt", sub: "RAG · 6 chunks", x: 625, y: 120 },
    { id: "llm", kind: "cloud", label: "LLM API (vendor)", short: "LLM", sub: "no training · IN region", x: 790, y: 120 },
    { id: "guard", kind: "scale", label: "Output guardrail", short: "Guardrail", sub: "PII + small groups", x: 790, y: 330 },
    { id: "analyst", kind: "person", label: "BI analyst", short: "Analyst", sub: "analytics-west", x: 625, y: 360 }
  ],
  links: [
    { from: "app", to: "crm" }, { from: "crm", to: "ingest" }, { from: "ingest", to: "scan" }, { from: "scan", to: "vault" },
    { from: "scan", to: "wh" }, { from: "wh", to: "vec" }, { from: "analyst", to: "prompt" }, { from: "prompt", to: "vec" },
    { from: "prompt", to: "llm" }, { from: "llm", to: "guard" }, { from: "guard", to: "analyst" }, { from: "prompt", to: "audit" },
    { from: "crm", to: "vault" }
  ],
  infoAt: [14, 508],
  load: { min: 10000, max: 50000000, start: 56, unit: "tickets per nightly run" },
  loadModel: function (n, f) {
    var id = f.id, use = {}, W = 4 * 3600;
    use.ingest = n / (6000 * W);
    use.scan = id === "raw" ? null : n / (2000 * W);
    use.vault = id === "raw" ? null : n / (5000 * W);
    use.vec = n * 1.5 / (1500 * W);
    use.wh = n / (20000 * W);
    if (id === "inject") use.guard = null;
    var over = use.scan >= 1 || use.vec >= 1, risky = Math.round(n * 0.39), nf = function (x) { return x.toLocaleString("en-IN"); };
    var l1 = (id === "raw" ? "RAW EXPORT, NO CLASSIFIER" : id === "noacl" ? "RETRIEVAL WITHOUT PERMISSION FILTER" : id === "inject" ? "INJECTED TICKET, GUARDRAIL OFF" : "MASKED PATH, DEFENCE IN DEPTH") + " · 4-HOUR NIGHTLY WINDOW";
    var l2;
    if (id === "raw") l2 = "E.G. about " + nf(risky) + " tickets with phone numbers now sit unmasked in the index and go to the vendor in prompts";
    else if (id === "noacl") l2 = "Every analyst can retrieve all " + nf(n) + " tickets, including other regions, VIP and legal-hold cases";
    else if (id === "inject") l2 = "One poisoned ticket in " + nf(n) + " is enough: whatever the prompt holds can come back out";
    else if (use.scan >= 1) l2 = "E.G. the classifier cannot finish " + nf(n) + " tickets in 4 hours: scale out, or index only what was scanned. Never skip the scan";
    else if (use.vec >= 0.85) l2 = "Embedding is the bottleneck now. Index only the columns the assistant needs, or refresh incrementally";
    else l2 = "E.G. healthy: about " + nf(risky) + " phone numbers masked, ids tokenised, nothing unscanned reaches the index";
    return { use: use, ok: !over && id === "none", line1: l1, line2: l2 };
  },
  steps: []
};
