# Field updates (dated, additive)

Evidence-backed additions from the skill-currency runs. SKILL.md is untouched by this file; verify every item against the live source before relying on it.

## 2026-11-28 run

- **Memory option for large collections: 1-bit TurboQuant with rescoring** (2026-11-18). Qdrant tested a code embedding model with 1-bit TurboQuant quantization plus 2x rescoring on seven code tasks: nDCG@10 0.877, matching float32, at about 31x smaller vectors (328 vs 10,240 bytes). Vendor test on code tasks only: verify recall on your own eval set (`retrieval_evaluator.py`) before adopting. Source: https://qdrant.tech/blog/papr-embed-code/
- **Code corpora: Qdrant 1.20 code tokenizer for full-text indexes** (2026-11-18). It makes identifier variants match (getUserName and get_user_name). In the same test, equal-weight BM25 fusion lowered nDCG on every code task, so tune hybrid fusion weights per corpus instead of defaulting to equal weights. Source: https://qdrant.tech/blog/papr-embed-code/
- **Zero Data Retention for client deployments: Enterprise Frontier Safeguards (beta)** (2026-11-23). Launched on Claude Platform and cloud marketplaces; gives ZDR to eligible organizations, with encrypted Sealed Safety Data stored in the customer's own bucket. Confirm organization eligibility before promising no-retention terms to a client. Source: https://platform.claude.com/docs/en/manage-claude/enterprise-frontier-safeguards/overview
