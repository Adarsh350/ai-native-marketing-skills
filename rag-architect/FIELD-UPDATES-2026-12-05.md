# Rag-architect field updates (2026-12-05 run)

Additive notes from the weekly currency run. They do not replace anything in SKILL.md.

## Generation and context

- **gemini-4-neon is GA (2026-11-18).** Four thinking levels and a unified 1M-token context window. Office and OpenDocument files are accepted as native inputs, and long documents, spreadsheets, video and audio can be sliced in prompts. What to do: list it as a generator option in RAG designs, and for ingestion of Office/ODF sources check whether native input removes a conversion step before building one. Long-context is still not a substitute for retrieval on large or frequently changing corpora. Source: https://aistudio.google.com/docs/changelog

## Caching

- **Gemini 4 implicit caching survives eviction (2026-12-04).** Evicted cache prefixes are kept in encrypted SSD storage for up to 12 hours at no extra fee. What to do: when estimating cost for a stable system prompt plus retrieved-context prefix, count hits inside that 12-hour window. ZDR projects stay on in-memory caching, so do not promise the longer window to privacy-sensitive clients. Source: https://aistudio.google.com/docs/changelog

## Vector index

- **Qdrant 1.20.1 adds PiPNN behind a feature flag (2026-11-27).** Builds HNSW indexes about 5-8x faster on roughly 1M-vector datasets, with recall and query latency reported at or above baseline. Confidence is medium. What to do: consider it for frequent full re-indexes; verify recall and latency on your own corpus before enabling it in production. Source: https://qdrant.tech/blog/
