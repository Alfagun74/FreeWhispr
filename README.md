# FreeWhispr

Local-first desktop dictation. Press a hotkey, speak, and the transcript is pasted
at your cursor.

FreeWhispr is an independent, reduced fork of
[OpenWhispr](https://github.com/OpenWhispr/openwhispr) 1.12.2. It keeps the
dictation path and throws away the account system, the vendor cloud, team features,
meetings, notes, agents, skills and premium. There is no sign-in, no subscription
and no telemetry.

**Status:** active rebuild from the 1.12.2 base. The scope below is the target; see
[ARCHITECTURE.md](ARCHITECTURE.md) and the acceptance checklist in
[docs/FREEWHISPR/verification.md](docs/FREEWHISPR/verification.md).

## How it works

1. Focus the app you want to type into.
2. Press the dictation hotkey.
3. Speak.
4. Press the hotkey again (or release it, depending on the activation mode).
5. FreeWhispr transcribes the audio and pastes the text at the cursor.

History keeps the last transcripts locally. The dictionary holds your own words
(names, jargon, product names) and is passed to the transcriber as prompt hints.
Nothing is learned behind your back.

## Privacy

- **No account.** No sign-up, email, token, workspace or invite.
- **No vendor cloud.** FreeWhispr does not call `openwhispr.com`,
  `openwhispr.ai`, an auth server or a billing API. `node
  scripts/check-no-cloud.js` is the CI guard.
- **Local by default.** Speech-to-text runs on your machine with whisper.cpp plus
  the bundled VAD model. Audio never leaves the device unless you explicitly
  choose a provider.
- **Your key, your provider.** If you want a hosted model, enter your own API key
  for OpenAI, Groq, xAI, Mistral, Gemini, Corti, Tinfoil, Deepgram, AssemblyAI,
  OpenRouter, Sarvam or ElevenLabs. The key is stored locally and is sent only to
  that provider. There is no FreeWhispr proxy.
- **Local data.** History, dictionary, settings and audio live on the device
  (SQLite and the app's userData directory). Deleting history or audio deletes it.

## Features

- Hotkey-driven dictation with hold-to-talk or toggle mode.
- Local whisper.cpp transcription with the VAD model; no cloud fallback.
- Optional BYO-key transcription providers.
- History with searchable transcripts and per-entry audio (retention
  configurable).
- Personal dictionary (prompt hints only, no auto-learn).
- Settings limited to what the app does: model and provider, hotkey, behaviour,
  history and retention, appearance, privacy.
- English and German UI.
- Windows, macOS and Linux.

## Install (unsigned builds)

FreeWhispr ships **unsigned**. There is no code-signing certificate and no Apple
notarization. The operating system will warn you; that is expected.

### Windows

Download `FreeWhispr-<version>-win-x64.exe` from the releases page and run it. If
SmartScreen says *Windows protected your PC*, click **More info → Run anyway**.
The installer is not Authenticode-signed. Compare the SHA-256 hash with the one
published on the release page before running it.

### macOS

Download `FreeWhispr-<version>-mac-<arch>.dmg`, open it and copy the app to
`/Applications`. Gatekeeper will say *"FreeWhispr" cannot be opened because the
developer cannot be verified*. Right-click the app → **Open** → **Open**, or run:

```bash
xattr -dr com.apple.quarantine /Applications/FreeWhispr.app
```

The app is not notarized and `spctl` will reject it. Building from source is the
only way to get a locally signed build.

### Linux

Download the `.AppImage` or `.deb`. The AppImage may need `chmod +x` first:

```bash
chmod +x FreeWhispr-<version>-linux-x86_64.AppImage
./FreeWhispr-<version>-linux-x86_64.AppImage
```

Because builds are unsigned, auto-update is best-effort and may not work on macOS.
Reinstall a newer release if the updater refuses.

## Development

Requirements: Node.js 24 (`.nvmrc`) and npm. Native helpers for your platform are
downloaded/compiled by the scripts below.

```bash
npm ci
npm run dev                 # Vite renderer + Electron main with dev tools
npm run download:whisper-cpp
npm run download:llama-server
npm run download:whisper-vad-model
npm run build:renderer      # build the renderer bundle
```

### Checks

```bash
npm run i18n:check          # only en + de are supported
npm run typecheck
npm run lint
npm test
node scripts/check-no-cloud.js
npm run model-registry:verify
```

Do not regenerate `package-lock.json` with a different Node major. The model
catalog is vendored in [`model-registry/`](model-registry/); updates go through
`npm run model-registry:sync` and are verified in CI.

### Packaging

```bash
npx electron-builder --win --publish never
npx electron-builder --linux AppImage deb --publish never
npx electron-builder --mac dmg --publish never
```

Set `CSC_IDENTITY_AUTO_DISCOVERY=false` for unsigned builds. CI runs the same
commands from [.github/workflows/build.yml](.github/workflows/build.yml).

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for the process layout, the dictation
pipeline and where data lives. The rebuild decisions and IPC surface are in
[docs/FREEWHISPR/](docs/FREEWHISPR/).

## License and attribution

FreeWhispr is released under the MIT License. See [LICENSE](LICENSE).

It is a fork of OpenWhispr (https://github.com/OpenWhispr/openwhispr), MIT licensed,
based on version 1.12.2 (commit `118d4598c`). The upstream copyright notice is
preserved. See [NOTICE](NOTICE) for the full attribution.

FreeWhispr is an independent fork and is not affiliated with, endorsed by or
sponsored by the OpenWhispr project or its maintainers.
