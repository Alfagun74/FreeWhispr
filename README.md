<p align="center">
  <img src="docs/readme-hero.svg" alt="FreeWhispr: press a hotkey, speak, the text is already there" width="100%">
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-C4562A"></a>
  <img alt="Platforms: Windows, macOS, Linux" src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-E9A23B">
  <img alt="No account required" src="https://img.shields.io/badge/account-none-2b1a0c">
  <a href="https://github.com/Alfagun74/FreeWhispr/actions/workflows/quality.yml"><img alt="Quality workflow" src="https://github.com/Alfagun74/FreeWhispr/actions/workflows/quality.yml/badge.svg"></a>
</p>

FreeWhispr is dictation that stays on your machine. Press a hotkey, speak, and the
words land at your cursor. No account, no subscription, no vendor cloud, no
meetings and no note app attached. Just your voice, a local model, and your own
API key if you want one.

It is an independent, reduced fork of
[OpenWhispr](https://github.com/OpenWhispr/openwhispr) 1.12.2 that keeps the
dictation pipeline and drops everything else.

## Speak, paste, done

1. Focus any text field, in any app.
2. Press your dictation hotkey. <kbd>Control</kbd>+<kbd>Super</kbd> on Windows
   and Linux, <kbd>Fn</kbd> on macOS, or whatever you pick.
3. Say it.
4. Press the hotkey again. The transcript is pasted where you were typing.

That is the whole product. Everything else is small by design.

## What you get

| | |
|---|---|
| **Local transcription** | whisper.cpp with the bundled VAD model. Audio stays on disk unless you choose a hosted provider. |
| **Bring your own key** | OpenAI, Groq, xAI, Mistral, Gemini, Corti, Tinfoil, Deepgram, AssemblyAI, OpenRouter, Sarvam, ElevenLabs. Keys are stored locally and go only to that provider. |
| **History you control** | Every dictation is kept locally in SQLite, with optional audio retention. Copy, retry, delete one or clear all. |
| **Your own words** | A personal dictionary feeds names and jargon to the transcriber as prompt hints. Nothing is learned behind your back. |
| **Small settings surface** | Model and provider, hotkey, behaviour, history and retention, appearance, privacy. Nothing else. |
| **Two languages** | English and German UI. More later. |

## Privacy, plainly

- **No account.** No sign-up, no email, no token, no workspace invite.
- **No vendor cloud.** FreeWhispr does not call a first-party API. The CI guard
  [`scripts/check-no-cloud.js`](scripts/check-no-cloud.js) fails the build if the
  old endpoints, app ids or auth URLs reappear.
- **Local by default.** Speech recognition runs on your machine. The model you pick downloads on first launch; the binaries ship with the app.
- **Your key travels one way.** A hosted provider sees the audio you send it, and
  nothing else. There is no FreeWhispr proxy in between.
- **Deleting means deleting.** History, dictionary and audio live in the app's
  userData directory. Clear them there and they are gone.

## Install (unsigned builds)

FreeWhispr ships **unsigned**. There is no code-signing certificate and no Apple
notarization, so your OS will warn you. That is expected. Until the first tagged
release, builds come from the
[`Build` workflow](https://github.com/Alfagun74/FreeWhispr/actions/workflows/build.yml)
artifacts.

### Windows

Run `FreeWhispr Setup <version>.exe`. If SmartScreen says *Windows protected your
PC*, choose **More info**, then **Run anyway**. Compare the SHA-256 published with the build before you run it.

### macOS

Open the `.dmg`, drag FreeWhispr to `/Applications`, then right-click the app,
choose **Open**, and confirm. Or clear the quarantine flag yourself:

```bash
xattr -dr com.apple.quarantine /Applications/FreeWhispr.app
```

The app is not notarized, so `spctl` rejects it by default. Building from source
is the only way to get a locally signed copy. Treat macOS as a preview.

### Linux

Use the `.AppImage` or the `.deb`:

```bash
chmod +x FreeWhispr-<version>-linux-x86_64.AppImage
./FreeWhispr-<version>-linux-x86_64.AppImage
```

Pasting on Wayland works best with `wl-clipboard` and `ydotool` installed. The
packages recommend them.

Because builds are unsigned, the updater is best effort and may refuse on macOS.
Installing a newer build by hand always works.

## Build it yourself

Requirements: Node.js 24 (see [`.nvmrc`](.nvmrc)), npm, and the platform's native
toolchain for the key listener and paste helpers.

```bash
npm ci
npm run download:whisper-cpp
npm run download:llama-server
npm run download:whisper-vad-model
npm run dev
```

Checks, the same ones CI runs:

```bash
npm run typecheck
npm run lint
npm test
npm run i18n:check
node scripts/check-no-cloud.js
npm run model-registry:verify
```

Package an unsigned build:

```bash
npm run build:renderer
CSC_IDENTITY_AUTO_DISCOVERY=false npx electron-builder --win --publish never
CSC_IDENTITY_AUTO_DISCOVERY=false npx electron-builder --linux AppImage deb --publish never
CSC_IDENTITY_AUTO_DISCOVERY=false npx electron-builder --mac dmg --publish never
```

The model catalog is vendored in [`model-registry/`](model-registry/). It is not
synced from upstream, and CI verifies it on every change.

## Where things live

- [ARCHITECTURE.md](ARCHITECTURE.md): processes, the dictation pipeline, data
  locations and state stores.
- [docs/FREEWHISPR/decisions.md](docs/FREEWHISPR/decisions.md): what was kept,
  what was removed, and why.
- [docs/FREEWHISPR/ipc.md](docs/FREEWHISPR/ipc.md): the remaining renderer bridge.
- [docs/FREEWHISPR/verification.md](docs/FREEWHISPR/verification.md): acceptance
  checks and the unsigned-build caveat.

## License and attribution

MIT. See [LICENSE](LICENSE).

FreeWhispr is a fork of OpenWhispr (https://github.com/OpenWhispr/openwhispr),
also MIT, based on 1.12.2 (commit `118d4598c`). The upstream copyright notice
stays in place. See [NOTICE](NOTICE).

FreeWhispr is independent and not affiliated with, endorsed by, or sponsored by
the OpenWhispr project or its maintainers.
