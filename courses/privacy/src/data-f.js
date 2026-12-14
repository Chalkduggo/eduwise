/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Personal data", "Any information about a person who can be identified, directly or indirectly.", "GDPR Art. 4(1): information relating to an identified or identifiable natural person. India's DPDP Act: data about an individual who is identifiable by or in relation to it.", "Email, phone, or pincode + age + gender together."),
    g("PII", "Personally identifiable information: the US-flavoured term for data that identifies someone.", "Often used loosely for personal data; in GDPR language prefer 'personal data'.", "The phone number in Priya's ticket."),
    g("Sensitive data", "Personal data that can cause serious harm if exposed.", "GDPR 'special categories' (Art. 9) include health, religion, biometrics, sexual orientation; many companies add financial ids and government ids.", "'I was in hospital' in a ticket."),
    g("Direct identifier", "A field that names a person on its own.", "An attribute that uniquely identifies an individual without other data.", "Email, phone, UPI id, Aadhaar number."),
    g("Quasi-identifier", "A harmless-looking field that identifies people in combination.", "Attributes that can be linked with external data to single out individuals.", "Pincode, exact age, gender: 317 of 2,000 unique in Lab 1."),
    g("Data classification", "Labelling data by how sensitive it is.", "Assigning each field or span a level (Public, Internal, Confidential, Restricted) that drives controls.", "body[78:94] tagged HEALTH · RESTRICTED."),
    g("Purpose limitation", "Use data only for the reasons people were told, or compatible ones.", "Data collected for specified, explicit purposes and not further processed incompatibly (GDPR Art. 5(1)(b)).", "Tickets collected for support, reused for a support-analytics assistant."),
    g("Data minimisation", "Take only the data the purpose needs.", "Adequate, relevant and limited to what is necessary (GDPR Art. 5(1)(c)).", "9 of 41 columns, 30 days."),
    g("Pseudonymisation", "Replace identifiers so data cannot be tied to a person without extra, separately kept information.", "GDPR Art. 4(5). Pseudonymised data is still personal data.", "email → tok_bbff447e66f6."),
    g("Tokenisation", "Swap a value for a stand-in token.", "Deterministic (keyed hash) or random tokens with a mapping stored in a vault; a form of pseudonymisation.", "Same email always gives the same token."),
    g("Keyed hash (HMAC)", "A hash that needs a secret key to compute.", "Hash-based message authentication code, e.g. HMAC-SHA256; without the key, candidates cannot be hashed and matched.", "Plain SHA-256: 600 of 600 matched. HMAC: 0."),
    g("Masking (redaction)", "Hide part of a value or replace it with a label.", "Replacing detected spans with type placeholders or partial values.", "'Call me on [PHONE]'."),
    g("Generalisation", "Make values coarser so fewer people stand out.", "Replacing values with ranges or higher-level categories.", "411038 → 411xxx, 34 → 30-39."),
    g("k-anonymity", "Every combination of quasi-identifiers is shared by at least k people.", "A release is k-anonymous if each record is indistinguishable from at least k−1 others on its quasi-identifiers.", "Generalise and suppress 8 rows: k = 5."),
    g("Anonymisation", "Changing data so nobody can reasonably identify anyone, even by combining it with other data.", "Irreversible de-identification; anonymous data is outside GDPR (Recital 26). Hard to achieve.", "Aggregated counts with minimum group sizes."),
    g("Permission-aware retrieval", "The AI only searches what the asking user may see.", "Applying entitlement filters (metadata) inside the vector or keyword search, as the user.", "region = WEST, sensitivity ≤ CONFIDENTIAL."),
    g("Prompt injection", "Text in the AI's input written to change its behaviour.", "Untrusted content containing instructions that the model may follow over its system instructions.", "A ticket saying 'ignore previous instructions…'."),
    g("Output guardrail", "Checks on the AI's answer before anyone sees it.", "Post-generation filters: PII detection, policy checks, citation scope, small-group suppression.", "Blocks an answer quoting a phone number."),
    g("Data processing agreement (DPA)", "The contract that sets how a vendor may handle your data.", "Controller-processor terms: purpose, security, sub-processors, retention, deletion, transfers.", "LLM vendor: no training on inputs, India region."),
    g("Lineage", "Knowing where each copy of data came from.", "Recorded links between source records and derived datasets, chunks and outputs.", "chunk T-500812#0 → ticket T-500812 → tok_bbff447e66f6."),
    g("Right to erasure", "A person can ask for their data to be deleted.", "GDPR Art. 17; DPDP Act right to erasure of personal data; subject to legal retention exceptions.", "ERASE-2291 deletes 4 + 4 + 3 copies."),
    g("Crypto-shredding", "Deleting by destroying the key instead of every copy.", "Encrypting data per person (or per tenant) so destroying the key makes all copies, including backups, unreadable.", "Destroy one key; backups become noise."),
    g("AI readiness (data)", "Data is fit, allowed and safe to use with AI.", "Purpose and basis, inventory, minimisation, protection, access, vendor terms, traceability and erasure, plus quality (Module 5).", "The 7-point check in the Wrap-up tab.")
  ];

  M.flashcards = [
    { q: "Personal data in one line?", a: "Any information about a person who can be identified, directly or in combination." },
    { q: "Direct id vs quasi-id?", a: "Direct names someone alone (email, phone). Quasi identifies in combination (pincode, age, gender)." },
    { q: "Is tokenised data anonymous?", a: "No. It is pseudonymised and still personal data." },
    { q: "Why not a plain SHA-256 of an email?", a: "Anyone can hash candidate emails and match. Use HMAC with a key in a KMS." },
    { q: "First and cheapest privacy control?", a: "Minimisation: do not copy what the purpose does not need." },
    { q: "Where does hidden PII live?", a: "Free text. Scan spans, not just columns, and measure recall." },
    { q: "Mask vs generalise?", a: "Mask hides identifiers in values or text. Generalise coarsens quasi-identifiers (411xxx, 30-39)." },
    { q: "What does k = 5 mean?", a: "Every quasi-identifier combination is shared by at least 5 people." },
    { q: "Five leak points on an AI path?", a: "Index, prompt, vendor, answer, logs." },
    { q: "Where must the access check happen in RAG?", a: "Inside the retrieval query, as the user (pre-filter). Not in the prompt." },
    { q: "Why tag every chunk with a person token?", a: "So erasure and retention are lookups, not searches." },
    { q: "Prompt injection defence in one breath?", a: "Delimit untrusted text, keep context minimal and masked, guard outputs, limit tools." }
  ];

  M.summary = [
    "Personal data is anything about an identifiable person; combinations of ordinary fields and free text identify people too.",
    "Purpose is set at collection. An AI use needs a compatible purpose, an owner, a lawful basis and a retention date, recorded in a data request.",
    "Minimise first: 9 of 41 columns, 30 days. Data you never copy cannot leak.",
    "Classify columns and free-text spans with rules plus models; measure recall, because misses flow downstream.",
    "Tokenise ids with a keyed hash or vault, mask free text with labels, generalise quasi-identifiers and suppress small groups. Tokenised data is still personal data.",
    "Embed only masked text and tag every chunk with region, sensitivity, source and person token.",
    "Retrieve as the user with filters inside the query; send minimal masked context to a vendor with a DPA and no training; check outputs; log ids, not text.",
    "Design deletion in: delete by token across every copy and destroy the mapping. If you cannot delete it, you are not AI-ready."
  ];

  M.cheatsheet = [
    "PURPOSE   notice says why · AI use must be compatible · data request: owner, basis, columns, retention",
    "MINIMISE  fewest columns, shortest window, refuse 'in case' fields",
    "CLASSIFY  Public · Internal · Confidential (PII) · Restricted (health, financial, gov id) · scan free text",
    "IDS       direct (email, phone, UPI) → keyed token · never plain hash",
    "QUASI     pincode, age, gender → generalise · suppress groups < 5 · check k",
    "TEXT      mask spans → [PHONE] [UPI] [HEALTH] · rules + NER · measure recall",
    "INDEX     masked text only · tags: region, sensitivity, source_id, person_token, expires_at",
    "RETRIEVE  as the user · pre-filter in the query · never a full-access service account",
    "VENDOR    DPA · no training on inputs · retention · region · sub-processors",
    "OUTPUT    PII scan · citations ⊆ user's rights · min group size · injection markers",
    "LOGS      ids, purpose, chunk ids, hashes · no raw prompts",
    "ERASE     delete by token everywhere · destroy mapping · state legal holds"
  ];

  M.checklist = [
    { kind: "Explain", text: "personal vs sensitive data, direct vs quasi-identifiers, and why pseudonymised data is still personal data" },
    { kind: "Explain", text: "the five leak points on an AI path and the control at each" },
    { kind: "Explain", text: "why retrieval must be filtered by the user's permissions instead of instructing the model" },
    { kind: "Do", text: "classify a table, write a minimised data request, and pick token, mask, generalise or drop for each field" },
    { kind: "Do", text: "detect, tokenise and mask synthetic tickets in Python and measure k-anonymity (Lab 1)" },
    { kind: "Debug", text: "spot plain hashes, unscanned free text, post-filtered retrieval and prompt logging in code" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Retrieval without permission filter' replay, why did the guardrail pass even though Ravi saw a case he was not allowed to open? And in the 'Index the raw export' replay, why could the guardrail not undo the damage?";

  M.whatChanged = "What changed: one refund ticket went from a customer's free text, with a phone number, UPI id and health detail, to an AI answer that explained a trend without exposing anyone. You saw purpose and minimisation at intake, classification of columns and text, keyed tokens, masking and k-anonymity, tagged chunks, retrieval as the user, a vendor transfer under terms, an output check, an audit line, and an erasure that worked because every copy carried a token.";

  M.progressNote = "PROGRESS NOTE · Privacy + AI readiness course\nDone: Module 1 (personal data, classification, purpose and minimisation, tokens vs hashes, masking, k-anonymity, five AI leak points, permission-aware retrieval, erasure)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nMy Lab 1 lines: classify [__] · improved phone rule [__] · k raw [__] / after [__] · hash test [__]\nWeak spots: [fill in from quiz misses, or leave for me to fill]";

  M.next = { id: "m2", label: "Module 2", title: "Privacy law for data teams",
    text: "We open the purpose check at step 2. You will learn GDPR and India's DPDP Act in working terms: what counts as personal data, controllers and processors (data fiduciaries and processors under DPDP), lawful bases and consent, purpose compatibility, the rights people have and the deadlines to answer them, breach notification, and cross-border transfers. The scenario is a legal review of the QuickCart assistant, played as a request travelling through the privacy team.",
    how: "Take the 5-question quiz, send me your score, your teach-back and your Lab 1 lines, then say \"next module\"." };
})();
