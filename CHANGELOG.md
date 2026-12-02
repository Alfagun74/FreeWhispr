# Changelog

All notable changes to FreeWhispr are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.0.0/) and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

FreeWhispr starts its own history at 1.0.0. Upstream OpenWhispr history is not
carried forward; the fork point is documented in [NOTICE](NOTICE).

## [1.0.3] - 2026-12-02

First-run and navigation polish.

### Added

- The empty History view now teaches the three dictation steps: press, speak, and
  finish. The last step follows the active Tap/Hold mode, a privacy line
  reassures that audio stays local, and "Change hotkey" opens the hotkey settings.
- The sidebar shows the current dictation hotkey as a key cap. Click it to open
  the Hotkeys settings, so the shortcut is discoverable without digging.
- The onboarding permissions screen lists what happens next: language, hotkey,
  local model.

### Removed

- Analytics: the Usage analytics toggle, the telemetry/Insights settings fields,
  the history-clear counter hooks and the dictation-completed counter calls are
  gone. Nothing in FreeWhispr records or sends usage analytics any more.

### Fixed

- The settings dialog header showed the raw key "settingsModal.groups.general".
  It now reads "General" / "Allgemein".
- History actions (copy, show discarded, clear all) were hidden until hover. They
  are visible now, with copy available on every transcribed row.

## [1.0.2] - 2026-12-02

Reliability fixes for hold-to-talk and the update banner, and macOS support is
removed.

### Removed

- macOS support: no dmg, no macOS CI job, no Globe listener, no macOS fast-paste
  helper, no macOS install instructions. Windows and Linux only. The 1.0.1 arm64 dmg
  stays on the 1.0.1 release page for anyone who still needs it.

### Fixed

- Hold-to-talk: the Windows key listener is respawned when Windows, antivirus or
  a crash ends it mid-session, instead of the hotkey silently going dead until the
  app restarts.
- Hold-to-talk: a push that loses its key release is stopped after 90 seconds
  instead of 5 minutes, and a press ignored because the previous dictation is
  still processing is written to the log.
- Updates: the update banner and the Settings update button open the GitHub
  release page. The unsigned in-app downloader failed with "Couldn't download
  update"; manual installation from the release page is the supported path.

## [1.0.1] - 2026-12-02

Fixes for the first release.

### Fixed

- Start-up crash on a fresh install ("screenContextCapture is not defined") that
  stopped the app before the window could open.
- Pasting could throw on every dictation: removing auto-learn deleted the paste
  outcome binding the handler still returned.
- History and Dictionary showed raw translation keys (`sidebar.history`,
  `dictionary.*`) after the locale prune.
- Bare F13-F24 hotkeys (for example F16) now use the native key listener on
  Windows and Linux instead of failing as "already in use".
- Windows builds ship the key-listener and fast-paste helpers again. The 1.0.0 tag
  was built before the CI job compiled them.
- The transcription picker only offers models that have a working route:
  Deepgram is gone with the realtime transport, and AssemblyAI keeps its batch
  Dictation model only.
- Dictation always uses the batch transcription route; the removed realtime
  transports are no longer called.
- Startup no longer constructs the removed activation and product-event trackers.

## [1.0.0] - 2026-12-02

First FreeWhispr release, forked from OpenWhispr 1.12.2 (commit `118d4598c`).

### Added

- Local whisper.cpp dictation with the bundled VAD model: hotkey → capture →
  transcript → paste at the cursor.
- Bring-your-own-key transcription providers: OpenAI, Groq, xAI, Mistral, Gemini,
  Corti, Tinfoil, Deepgram, AssemblyAI, OpenRouter, Sarvam and ElevenLabs.
- Local transcription history with configurable audio retention.
- Personal dictionary used as prompt hints for local and provider transcription.
- Onboarding wizard for microphone, permissions, hotkey and model setup.
- Settings limited to model/provider, hotkey, behaviour, history/retention,
  appearance and privacy.
- English and German UI.
- Unsigned Windows NSIS, Linux AppImage/deb and macOS dmg builds.

### Changed

- Rebranded from OpenWhispr to FreeWhispr: app name, window titles, installer,
  package metadata, documentation and user-facing strings.
- Fork frozen at OpenWhispr 1.12.2; no upstream merges after the fork.
- SQLite schema unchanged so existing local data continues to open; account
  columns stay but are inert (single local account).
- Model catalog vendored in `model-registry/` and verified in CI.
- Builds are unsigned by design; SmartScreen and Gatekeeper warnings are
  documented.

### Removed

- Account system, sign-in, workspaces, invites and team features.
- First-party cloud: hosted transcription, API proxy, auth server, billing,
  plans, checkout, usage metering and cloud sync.
- Meetings, notes, folders, chat, agent window, skills, connectors, calendar
  integrations, snippets, voice agent and translation.
- Analytics, product events, leaderboards, referrals and affiliate links.
- Auto-learn / learned corrections and the cloud correction queue.
- Parakeet/sherpa-onnx local engines and other non-whisper.cpp local speech
  engines.
- All UI locales except English and German.
- Mobile app, Nix packaging and other non-desktop repository extras.

### Security

- No vendor cloud requests at runtime; `scripts/check-no-cloud.js` guards the
  shipped sources in CI.
- API keys stay local and are sent only to the provider the user configures.
