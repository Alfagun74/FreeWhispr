# FreeWhispr — notes for coding agents

Read [ARCHITECTURE.md](ARCHITECTURE.md) first for the process layout, dictation
pipeline, data locations and state stores. Then:

- Decisions and scope: [docs/FREEWHISPR/decisions.md](docs/FREEWHISPR/decisions.md)
- IPC surface: [docs/FREEWHISPR/ipc.md](docs/FREEWHISPR/ipc.md)
- Checks and baseline: [docs/FREEWHISPR/baseline.md](docs/FREEWHISPR/baseline.md)
- Acceptance: [docs/FREEWHISPR/verification.md](docs/FREEWHISPR/verification.md)

Rules of the rebuild:

- Dictation only. No account, no vendor cloud (`openwhispr.com`/`openwhispr.ai`),
  no billing, no meetings, notes, chat/agent, skills, connectors or snippets.
- Local transcription is whisper.cpp + VAD only. Hosted transcription is BYO key
  for the listed providers.
- Do not add an IPC channel for a removed feature. `node
  scripts/check-no-cloud.js` must stay green.
- The SQLite schema stays unchanged; existing local data must keep opening.
- UI languages are English and German only.
- Builds are unsigned. Do not add signing/notarization requirements.
- Upstream history is frozen at OpenWhispr 1.12.2 (commit `118d4598c`); do not
  merge upstream.
- License and attribution live in `LICENSE` and `NOTICE`; keep them intact.

Commands: `npm run typecheck`, `npm run lint`, `npm test`, `npm run i18n:check`,
`npm run build:renderer`, `node scripts/check-no-cloud.js`,
`npm run model-registry:verify`.
