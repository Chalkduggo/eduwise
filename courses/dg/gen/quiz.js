  M.quiz = { pass: 4, items: [
    { q: "Which statement best describes data governance?",
      options: ["Moving all data into one cloud platform", "Deciding who owns data, what it means, how good and protected it must be, and who may use it for what, and enforcing those decisions", "Encrypting every database and enforcing MFA"], answer: 1,
      explain: "The first is architecture, the third is security. Governance is decision rights plus enforcement and checking." },
    { q: "Who should be accountable owner of the 'active subscribers' definition?",
      options: ["The data platform team that computes it", "The Head of Subscriptions, whose results it measures", "Each team, for its own dashboard"], answer: 1,
      explain: "Ownership sits with the business leader accountable for the outcome. The platform team is custodian; each team owning its own version is how you got three numbers." },
    { q: "A marketing analyst requests subscriber emails for a win-back campaign. What is the governed answer?",
      options: ["Full table access for the marketing role", "Consented subscribers only, emails masked in BI and clear only in the approved CRM export, no phones, 90-day expiry, logged", "Refuse: personal data cannot be used in marketing"], answer: 1,
      explain: "Purpose and consent decide rows and columns; least privilege, expiry and logging keep it safe. Governance is a precise yes, not a blanket yes or no." },
    { q: "The source team renames a required column. Which control stops the board dashboard from showing a wrong number?",
      options: ["A WARN rule that opens a ticket", "A BLOCK contract rule that holds the refresh and keeps the last good version", "A glossary entry describing the column"], answer: 1,
      explain: "WARN lets bad data through. A glossary entry is documentation, not enforcement. BLOCK at the trusted-layer boundary turns corruption into a visible delay." },
    { q: "Why does an erasure request need lineage?",
      options: ["To prove the request is legitimate", "To find every downstream copy, such as CRM lists and BI extracts, not just the source table", "To speed up the source database"], answer: 1,
      explain: "Personal data is copied constantly. Lineage plus PII tags turns 'where is this person's data?' into a query." }
  ] };
})();
