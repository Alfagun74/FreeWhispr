# FreeWhispr architecture

Final-tree map of the dictation-only app. Every path below exists in the current
working tree. The IPC contract is in
[`docs/FREEWHISPR/ipc.md`](docs/FREEWHISPR/ipc.md); the prune decisions are in
[`docs/FREEWHISPR/decisions.md`](docs/FREEWHISPR/decisions.md).

## Process layout

```
main process (Node/Electron)
  main.js                        app lifecycle, single instance, tray, deep links,
                                 window/manager wiring
  src/helpers/ipcHandlers.js     central IPC registration and dictation orchestration
  src/helpers/windowManager.js   windows, dictation pill/overlay, control panel
  src/helpers/whisper.js         whisper.cpp model management and local server
  src/helpers/clipboard.js       paste and clipboard backends per OS
  src/helpers/hotkeyManager.js   global hotkey registration and activation modes
  src/helpers/textEditMonitor.js focused-field/caret tracking for paste targets
  src/helpers/database.js        better-sqlite3 schema and transcription queries
  src/helpers/audioStorage.js    audio files for history entries
        ^
        | ipcMain.handle / ipcMain.on / webContents.send
        v
preload.js                       contextBridge -> window.electronAPI, 557 lines;
                                 invoke/send wrappers plus registerListener on* helpers
        ^
        v
renderer (React 19 + Vite, src/)
  src/main.jsx                   root: providers, error boundary, AppRouter
  src/AppRouter.jsx              chooses permission-guide overlay, onboarding,
                                 control panel or dictation pill
  src/App.jsx                    dictation pill window (VoicePill, live transcript)
  src/components/ControlPanel.tsx    main window frame: history + dictionary
  src/components/HistoryView.tsx
  src/components/PersonalDictionaryView.tsx
  src/components/SettingsModal.tsx   settings modal shell
  src/components/SettingsPage.tsx    settings pages
  src/components/onboarding/         first-run wizard
```

`src/helpers/audioManager.js` is renderer code, not main: `useAudioRecording` (in
`src/hooks/useAudioRecording.js`) creates it to capture the microphone, run VAD,
chunk audio and drive the dictation UI.

## Renderer routing and onboarding

`src/main.jsx` mounts `src/AppRouter.jsx`. `AppRouter` handles
`?permission-guide=true` with the permission overlay; otherwise it renders the
control panel or, in the pill window, `App.jsx`. The control panel is the only
"real" window; settings is a modal hosted by `ControlPanel.tsx` via
`SettingsModal.tsx` -> `SettingsPage.tsx`.

Views:

- History (`HistoryView.tsx`)
- Dictionary (`PersonalDictionaryView.tsx`)
- Settings modal (`SettingsModal.tsx` / `SettingsPage.tsx`)

New users see the wizard instead of the panel until
`src/lib/onboardingStorage.ts` reports completion. The flow is defined in
`src/components/onboarding/flow.ts`:

```
permissions -> languages -> dictation-hotkey -> setup-choice
                                                   |-> byok-dictation
                                                   |-> local-setup
```

`local-setup` downloads whisper.cpp + VAD; `byok-dictation` collects a provider
key and model. The step ids, resume state and window modes live in `flow.ts`.

## Dictation pipeline

1. **Hotkey.** `src/helpers/hotkeyManager.js` registers the global hotkey (with
   GNOME/KDE/Hyprland helpers on Linux and native listeners on Windows/macOS).
   `windowManager.js` sends `toggle-dictation`, `start-dictation`,
   `stop-dictation`, `prepare-dictation` and `dictation-force-stopped`.
2. **Capture.** `src/helpers/audioManager.js` (renderer) opens the microphone,
   captures PCM, applies VAD and chunks the audio;
   `src/hooks/useAudioRecording.js` owns the recording state machine and the pill
   UI in `App.jsx`.
3. **Target memory.** `src/helpers/textEditMonitor.js` (main) tracks the focused
   app/window and caret, so paste returns to the app where dictation started.
4. **Transcription.**
   - Local: `src/helpers/whisper.js` runs the whisper.cpp server with the
     downloaded model and VAD config. This is the only local STT engine.
   - BYO key: `ipcHandlers.js` proxies audio to the configured provider through
     the `proxy-*-transcription` channels; keys are read locally and sent only to
     that provider.
5. **Result.** The renderer receives preview/final text, saves the row through
   `db-save-transcription`, and asks main to paste it.
6. **Paste.** `src/helpers/clipboard.js` pastes at the remembered target (native
   helpers/AppleScript on macOS, fast-paste helper on Windows,
   compositor-aware paths on Linux). If paste is blocked, the transcript stays on
   the clipboard and the UI reports it.

Audio for history entries is written by `src/helpers/audioStorage.js`; retention
settings delete those files.

## Data

| What | Where | Notes |
| --- | --- | --- |
| Transcript history | SQLite `transcriptions.db` in `userData` (`transcriptions-dev.db` in development) | `src/helpers/database.js`, better-sqlite3 with WAL. Schema is unchanged from upstream (D8); account columns remain but are inert under the single local user (D3). |
| Audio | `userData/audio/` | Written by `src/helpers/audioStorage.js`; retention deletes files with their rows. |
| Dictionary | same SQLite database | Personal words only, used as transcription prompt hints. |
| Settings | renderer `localStorage` via `src/stores/settingsStore.ts` | UI language, hotkey/activation mode, provider/model selection, retention, appearance. Main also keeps startup-sensitive values in files under `userData` (dictation key, activation mode). |
| API keys | `userData/.env` and the local settings store | `src/helpers/environment.js` loads `userData/.env`; `save-all-keys-to-env` rewrites it. Keys are never sent to FreeWhispr. |
| Models | model cache root from the model manager | whisper.cpp binaries/models and the VAD model are downloaded by `scripts/download-*.js`; the catalog is vendored in `model-registry/`. |
| Logs | `userData` logs folder | `open-logs-folder` IPC and `src/helpers/debugLogger.js`. |

## State stores

- `src/stores/settingsStore.ts` — settings, dictionary prompt hints, mic/hotkey
  preferences, provider/model selections; persisted in localStorage.
- `src/stores/transcriptionStore.ts` — history list; binds the
  `transcription-*` IPC events and loads through `getTranscriptions`.

The only stateful stores are `settingsStore.ts` (settings, preferences, provider
selections) and `transcriptionStore.ts` (history). The other files under
`src/stores/` are inert policy/enterprise/cleanup helpers.

## Deliberate no-op shims

These files exist on purpose. The dictation path still imports them, and rewriting
`audioManager.js` to drop them was judged riskier than keeping inert stand-ins
(see the deviations section in `docs/FREEWHISPR/decisions.md`):

| File | What it does |
| --- | --- |
| `src/services/SyncService.js` | Sync API with no-op methods; `isEnabled()` is always `false`. |
| `src/services/managedTranscription.ts` | Always "personal": no managed/enterprise transcription, BYOK models allowed. |
| `src/services/syncAfterLocalWrite.ts` | No-op hook after a local write; nothing to queue. |
| `src/stores/enterpriseIdentityStore.ts` | Always `unmanaged`; every scope is the local user's. |
| `src/stores/retiredModelSwitchStore.ts` | No-op retired-model announcement. |
| `src/utils/agentSelectionContext.ts` | Pass-through normalizer for the removed agent context. |
| `src/services/fileTranscription.ts` | Keeps only the BYO API-key picker the dictation path needs; no upload path. |

None of these shims opens an IPC channel, stores an account or makes a network
request. `node scripts/check-no-cloud.js` stays green with them present.

## Windows

`src/helpers/windowManager.js` owns the control-panel window and the dictation
pill/overlay surfaces (preview, error, live transcript), plus the onboarding and
permission-guide windows. Window creation, drag/resize and window event IPC are
documented in `ipc.md`.

## Where to change what

- New dictation behaviour: `src/helpers/audioManager.js` (renderer),
  `src/helpers/whisper.js` / `src/helpers/ipcHandlers.js` (main),
  `src/helpers/clipboard.js` (paste).
- New setting: `src/stores/settingsStore.ts`, the relevant `SettingsPage.tsx`
  section, the preload bridge and the main handler; then update `ipc.md`.
- New IPC channel: `preload.js` + main handler in the same change; keep the
  `on<Event>` unsubscribe contract.
- Data/schema: `src/helpers/database.js`; changing the schema is out of scope for
  the prune (D8).
- Model catalog: `model-registry/` with `npm run model-registry:verify`.
