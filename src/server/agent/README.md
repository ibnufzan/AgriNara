# Agentic AI

Ibnu mengembangkan `orchestrator.ts`, `context-builder.ts`, `tool-registry.ts`, `state-manager.ts`, `approval-gateway.ts`, `executor.ts`, dan `guardrails.ts`. Tempatkan tools, prompts, dan workflows di subdirektori sesuai PRD. Jalur API tersedia untuk dikembangkan di `src/app/api/v1/agent/`. Eksekusi kritis harus melalui service domain setelah validasi persetujuan manusia.
