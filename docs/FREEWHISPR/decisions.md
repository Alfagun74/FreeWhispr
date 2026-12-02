# FreeWhispr decisions (D1–D12)

FreeWhispr is OpenWhispr 1.12.2, pruned in place: one desktop dictation app, no
account, no vendor cloud, no premium.

> **macOS support was removed in 1.0.2.** The dmg target, macOS CI job, Globe
> listener and macOS fast-paste helpers are gone. macOS mentions below are kept as
> history of the 1.0.0/1.0.1 decisions. This is the decision table the rebuild is
held to. Status describes the final tree as of 2026-12-02.

| ID | Decision | What it means | Status / evidence |
| --- | --- | --- | --- |
| D1 | In-place prune | Edit the fork in place; do not build a parallel app or keep dead feature branches alive. Removed code is deleted, not disabled. | Done. `preload.js` is down to the dictation surface (557 lines); the removed views/stores/handlers are deleted. The prune is still uncommitted in the working tree. |
| D2 | Fork frozen at the base commit | No upstream merges or cherry-picks after the fork point. FreeWhispr evolves on its own. | Done. Base `118d4598c` (OpenWhispr 1.12.2); `git log 118d4598c..HEAD` contains only `3a4b38560`. Upstream remote stays for reference. |
| D3 | Permanent guest/local account; `account_id` DB scoping left as a no-op | No sign-in, account creation or cloud identity. The app always runs as the one local user; account columns may stay but must not change behaviour. | Done. No auth/account/workspace channel is exposed; the identity/enterprise stand-ins always resolve to the local user (see Deviations b). |
| D4 | Remove first-party cloud | No vendor domains, auth server, cloud transcription/LLM, billing, telemetry or sync. | Done. `node scripts/check-no-cloud.js` is green (0 hits); no `cloud-*`, `auth-*` or sync channel is exposed. |
| D5 | Keep BYO-key providers | Transcription via the user's own key only: OpenAI, Groq, xAI, Mistral, Gemini, Corti, Tinfoil, Deepgram, AssemblyAI, OpenRouter, Sarvam, ElevenLabs. | Done. 13 provider key pairs and the eight provider proxies are exposed; keys stay local. |
| D6 | Local = whisper.cpp + VAD only | One supported local STT engine with the bundled VAD. No Parakeet/sherpa route, no cloud fallback by default. | Done in the supported surface; Parakeet helpers and registry data remain on disk (see Deviations c). |
| D7 | Snippets gone; dictionary = personal words | No snippet expansion, no shared/team dictionary, no auto-learn. The dictionary is the user's own word list used as prompt hints. | Done. Snippet/shared-dictionary channels are gone; dictionary IPC is local-only and manual. Auto-learn does not exist. |
| D8 | DB schema unchanged | Keep the existing SQLite schema so existing local data keeps opening. Unused tables/columns stay. | Done. `src/helpers/database.js` schema is unchanged; account columns remain and are inert. |
| D9 | Unsigned builds | Ship unsigned artifacts; no signing, notarization or vendor update assumptions. | Done. `electron-builder.json` has `forceCodeSigning: false`, `notarize: false`; CI sets `CSC_IDENTITY_AUTO_DISCOVERY=false`. |
| D10 | i18n `en` + `de` only | Only English and German ship; other locales are deleted. | Done. Only `src/locales/en` and `src/locales/de` remain; each has 1352 flat keys; `npm run i18n:check` is green. |
| D11 | Hard-delete only self-contained IPC handlers | Delete handlers whose behaviour is entirely a removed feature; keep handlers that serve dictation, settings, history, dictionary, retention, hotkeys, windows, updates, models. No cloud/auth compatibility stubs. | Done. The only "hard delete" IPC left is `db-hard-delete-dictionary` (local row, no cloud). Registered-but-unexposed leftovers are `force-stop-dictation` plus the 10 channels for 5 unused BYOK bases (see Deviations d). |
| D12 | Model registry vendored | The catalog is a checked-in `model-registry/` package, not a vendor-hosted list; updates are explicit and CI-verified. | Done. `model-registry/` is in the repo; `npm run model-registry:verify` covers sync + validation. |

## Deviations

The prune accepted these four deviations. They are deliberate.

### (a) Pasteboard tag renamed on both sides

The macOS fast-paste pasteboard tag is now `com.freewhispr.paste-session` in both
[`src/helpers/clipboard.js`](../../src/helpers/clipboard.js) (`PASTE_SESSION_TYPE`) and
[`resources/macos-fast-paste.swift`](../../resources/macos-fast-paste.swift). Both the
JS caller and the Swift helper ship from this repository and are compiled/downloaded
for the same release, so the pair matches. A stale helper from an older build would
not recognise the tag; that is why the two strings must change together.

### (b) No-op shims kept instead of rewriting `audioManager.js`

`src/helpers/audioManager.js` is large and on the critical dictation path. Rather
than rewrite it to remove references to deleted account/sync/cloud features, the
prune kept small inert stand-ins:

- `src/services/SyncService.js`
- `src/services/managedTranscription.ts`
- `src/services/syncAfterLocalWrite.ts`
- `src/stores/enterpriseIdentityStore.ts`
- `src/stores/retiredModelSwitchStore.ts`
- `src/utils/agentSelectionContext.ts`
- `src/services/fileTranscription.ts` (only the BYO key picker remains)

This is D1 risk control: the dictation flow stays byte-for-byte on its old control
path, and every shim is a no-op/pass-through that opens no IPC channel and starts
no network request.

### (c) Parakeet files and local-model-space constants remain

`src/helpers/parakeet*.js` and some local setup-space constants/table rows remain
on disk even though Parakeet is not a supported engine: local dictation is
whisper.cpp + VAD. Nothing in the supported flow should route a new user to
Parakeet.

Verification note: the current tree still contains Parakeet references outside
`src/helpers/` — `src/models/modelRegistryData.json` lists parakeet models,
`src/models/localSetupTable.json` names Parakeet/orukeet ids, and
`src/components/TranscriptionModelPicker.tsx` still has Parakeet branches. The
claim "the Parakeet UI is gone from the picker" is therefore only partially true
at the file level; it is true of the supported product surface, not of every
remaining string. Removing those is a follow-up, not part of this prune.

### (d) Dead policy/enterprise helper code may stay

The prune does not have to delete every unreachable helper. Dead policy,
enterprise, sync and cloud helpers may remain as long as:

- no IPC channel for a removed feature is exposed to the renderer, and
- `node scripts/check-no-cloud.js` stays green.

Verified for the final tree: of the channels registered in
`src/helpers/ipcHandlers.js`, only `force-stop-dictation` (a no-op force-stop) and
the 10 channels for the five unused BYOK bases (`note-formatting-custom`,
`translation-custom`, `dictation-agent-custom`, `dictation-agent-vision-custom`,
`chat-agent-custom`) are not exposed by `preload.js`. No auth, cloud, sync,
billing, meetings, notes, chat/agent, skills, connectors, upload, translate, tone,
snippet, analytics, leaderboard or referral channel is reachable.

### (e) Tinfoil package and the EHBP patch stay

P6 listed `tinfoil` and `patches/ehbp+0.2.5.patch` for removal, but D5 keeps
Tinfoil as a BYO-key provider and its verified transport is the `tinfoil` client
plus the patched `ehbp` build. Removing them breaks Tinfoil inference and its
cancellation/revocation tests. The fork therefore keeps `tinfoil@^1.1.8`, the
`ehbp` override `0.2.5`, `patches/ehbp+0.2.5.patch` and the `apply:patches`
postinstall step. Everything else P6 listed (tiptap, qdrant, better-auth, katex,
lowlight, highlight.js, canvas-confetti, emojibase, kysely, tw-animate-css,
onnxruntime-node, react-markdown, the enterprise AI SDKs and the AWS SDKs) is
gone.

### (f) Local builds ship without the Windows native helpers

A machine without MSVC/MinGW cannot compile `windows-key-listener.exe` or
`windows-fast-paste.exe`, and the upstream release download may be unreachable.
`scripts/afterPack.js` warns instead of failing for those two helpers so an
unsigned local build still completes: Windows falls back to tap mode and
PowerShell SendKeys paste. CI's `windows-latest` runner compiles them before
packaging, so release artifacts carry the native path.

## Consequences

- The supported IPC contract is exactly `docs/FREEWHISPR/ipc.md`; everything else
  is unreachable or dead and should be deleted when touched.
- Settings is limited to model/provider, hotkey, behaviour, history/retention,
  appearance and privacy (`verification.md`).
- No account means no quota, plan, sign-in screen, workspace switcher or team
  features; a reinstall keeps nothing in the cloud because nothing is there.
- Unsigned builds mean SmartScreen/Gatekeeper warnings; the README and
  `verification.md` say so plainly.
- Upstream attribution is preserved in `LICENSE` and `NOTICE`; FreeWhispr is
  independent of OpenWhispr.
