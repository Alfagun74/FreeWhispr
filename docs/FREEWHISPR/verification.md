# FreeWhispr acceptance verification

Final-tree acceptance map. Some criteria are measurable from the repository; the
rest need a GUI, a real OS warning or a CI artifact. Status recorded on
2026-12-02 against the pruned working tree (not committed yet).

## A. Static checks (run now)

Run from the repository root:

```powershell
node scripts/check-no-cloud.js
npm run i18n:check
npm run typecheck
npm run lint
npm run build:renderer
npm run model-registry:verify

# surface checks
node -e "const p=require('./package.json'); console.log(p.name,p.version)"
grep -RInE "auto-learn|autoLearn|corrections-learned|learned correction" src main.js preload.js
grep -RInE "cloud-|auth-|gcal-|mcal-|acal-|meeting-|skills-|connector-|db-get-notes|db-get-snippets" preload.js
```

| Check | Pass condition | Status |
| --- | --- | --- |
| `node scripts/check-no-cloud.js` | exit 0, zero forbidden occurrences | **Green**: 0 hits in about 740 scanned files (739–742 while files churn) |
| `npm run i18n:check` | exit 0, en + de consistent | **Green** |
| `npm run typecheck` | exit 0 | **Green** |
| `npm run build:renderer` | exit 0 | **Green** (chunk-size warnings only) |
| `npm run model-registry:verify` | exit 0 | Not re-run in the docs refresh; CI runs it |
| `npm run lint` | exit 0 | **Red in the current tree**: 4 parse errors in the untracked `test/freewhispr/*.test.js` (ESM in CommonJS scope) + 3 warnings. Excluding those files, warnings only. |
| Package identity | `freewhispr` `1.0.0` | **Green** |
| Auto-learn strings | no match in shipped sources | **Green**: no auto-learn channel, queue or dictionary path exists |
| Removed channel strings in `preload.js` | no match | **Green** |

Surface facts that the static checks fix in place:

- `preload.js` is 557 lines and exposes the dictation surface only (272 top-level
  bridge keys; the channel inventory is the ipc.md list). The
  removed auth/sync/cloud/billing/meetings/notes/chat/agent/skills/connector/
  upload/translate/tone/snippet/analytics/leaderboard/referral families are absent.
- Every listed channel is documented in `docs/FREEWHISPR/ipc.md`.
- `src/components/controlPanelNav.ts` exposes History + Dictionary; Settings opens
  as a modal. There is no fourth view.
- `src/lib/settingsNav.ts` returns six sections: `general`, `hotkeys`,
  `speechToText`, `llms`, `privacyData`, `system` (behaviour/appearance,
  hotkey, model/provider, history+privacy, system/updates). No account, workspace,
  plans, meetings, skills, connectors or integrations section exists.
- `src/components/onboarding/flow.ts` defines the only wizard route:
  `permissions -> languages -> dictation-hotkey -> setup-choice -> byok-dictation |
  local-setup`.

## B. Human/GUI checks (still required)

These cannot be proven by grepping files. Run them on a clean Windows profile first
(the current machine builds Windows artifacts only).

### B1. Clean start and wizard

- [ ] Quit FreeWhispr; delete its userData directory (Windows:
      `%APPDATA%\FreeWhispr` and `%APPDATA%\open-whispr`; macOS:
      `~/Library/Application Support/FreeWhispr`; Linux: `~/.config/FreeWhispr` and
      `~/.config/open-whispr`).
- [ ] Start the app. Pass: the wizard opens at `permissions`, then `languages`,
      `dictation-hotkey`, `setup-choice`; choosing BYOK goes to `byok-dictation`,
      choosing local goes to `local-setup`. No sign-in, plan, workspace or invite
      screen appears anywhere.
- [ ] Complete the wizard. Pass: the control panel opens; no account was created.

### B2. Dictation in Notepad

- [ ] Open Notepad, click into the document, press the dictation hotkey, say
      "free whispr test one two three", stop.
- [ ] Pass: the transcript appears at the cursor, no error pill, and the entry is in
      History with the same text.
- [ ] Restart FreeWhispr. Pass: the History entry and settings survive, and no
      network bootstrap is attempted.
- [ ] Add a personal dictionary word and dictate it. Pass: the word is used as a
      hint, and the dictionary contains only words the user added (no auto-learn).

### B3. Three views and settings

- [ ] Open the control panel. Pass: History and Dictionary are the only sidebar
      views; Settings opens as the third (modal) view; there is no Insights,
      Leaderboard, Integrations, Meetings, Notes, Agent, Chat, Skills or Workspace
      entry.
- [ ] Open Settings. Pass: only the six sections above exist, and every control
      works without opening a removed feature or an upgrade/sign-in prompt.
- [ ] Language list shows English and Deutsch only.

### B4. No vendor network call at runtime

- [ ] Launch with a request log:
      `npx electron . --log-net-log=%TEMP%\freewhispr-netlog.json` (macOS/Linux:
      `--log-net-log=/tmp/freewhispr-netlog.json`).
- [ ] Complete one dictation, quit, then search the log for `openwhispr.com`,
      `openwhispr.ai`, `auth.` and the vendor API host.
- [ ] Pass: zero matches; the only outbound hosts are model-download hosts and a
      provider the user explicitly configured.

### B5. Unsigned install warnings

- [ ] Install the Windows NSIS artifact. Pass: SmartScreen may show "Windows
      protected your PC"; **More info -> Run anyway** works. `Get-AuthenticodeSignature`
      reports `NotSigned` (expected).
- [ ] Mount the macOS dmg. Pass: Gatekeeper rejects the unsigned app; right-click
      -> Open (or `xattr -dr com.apple.quarantine /Applications/FreeWhispr.app`)
      launches it. `codesign -dv` shows no Developer ID.
- [ ] Run the Linux AppImage/deb. Pass: AppImage starts after `chmod +x`; no
      vendor service is required.

### B6. Platform artifacts

- [ ] Trigger `Build` (`.github/workflows/build.yml`) on a `v*` tag or by
      `workflow_dispatch`.
- [ ] Pass: three artifacts — `freewhispr-windows` (NSIS `.exe`),
      `freewhispr-linux` (`.AppImage` + `.deb`), `freewhispr-macos` (`.dmg`).
- [ ] Windows can be built on this machine; Linux and macOS must come from CI
      because local builds are Windows-only.

## C. Status summary

| Criterion | Verifiable how | Status |
| --- | --- | --- |
| No first-party cloud in sources | check-no-cloud | Pass |
| No removed IPC surface | preload/ipc.md | Pass |
| No auto-learn | grep + dictionary code | Pass |
| Three views | code + GUI | Code pass; GUI pending |
| Six settings sections | settingsNav + GUI | Code pass; GUI pending |
| Wizard route | flow.ts + GUI | Code pass; GUI pending |
| Dictation in Notepad | GUI only | Pending |
| Clipboard/paste fallback | GUI only | Pending |
| Runtime network cleanliness | netlog | Pending |
| Unsigned SmartScreen/Gatekeeper | artifact + OS | Pending (artifact is `NotSigned`) |
| Windows build | local + CI | **Pass** (1.0.1 ships the native helpers) |
| Linux + macOS builds | CI only | **Pass** (CI `Build`, unsigned) |

Windows artifact built on this machine and in CI:

```
dist/FreeWhispr Setup 1.0.1.exe   (NSIS, unsigned)
SHA-256 A21126764E6633F47A141A20B7251208D9D0AFC6DA8AAC552253BC760C3BEA29
Authenticode: NotSigned
```

CI run `46956965269` (tag `v1.0.1`) packaged all three platforms with the native
key-listener and fast-paste helpers compiled first (no `afterPack: missing`
warnings). Release assets and checksums live on the
[v1.0.1 release page](https://github.com/Alfagun74/FreeWhispr/releases/tag/v1.0.1).

Linux artifacts built locally in WSL (Debian, Node 24):

```
dist/FreeWhispr-1.0.0-linux-x86_64.AppImage   (190.8 MB)
SHA-256 825B8E122472C89B24436D764379631C0799EC68A3211494689F712E10A7F5BD
dist/FreeWhispr-1.0.0-linux-amd64.deb         (153.9 MB)
SHA-256 F7F60A7687968EA8365A16DBC04EF31BF951B3E692B4C1CBB8F19983A6C1E5A3
```

All three platforms are also built by the `Build` workflow on GitHub Actions
(`workflow_dispatch`, unsigned, `--publish never`, native key-listener/paste
helpers compiled per platform; run 46916435492 on commit `5d18e03` succeeded):

```
Windows NSIS      -> freewhispr-windows artifact
Linux AppImage+deb -> freewhispr-linux artifact
macOS arm64 dmg    -> freewhispr-macos artifact
```

The GUI checks (wizard, three views, Notepad dictation, SmartScreen prompt) could
not run on this machine: it is a non-interactive Windows session, and the packaged
app starts Electron and exits immediately without an interactive desktop. Run them
on a normal Windows desktop before calling the release done. The same applies to the
runtime network check; the static `check-no-cloud` guard is green.


## D. Unsigned build caveat (must be in release notes)

FreeWhispr ships **unsigned**: no code-signing certificate, no notarization.

- **Windows / SmartScreen:** "Windows protected your PC" -> *More info* -> *Run
  anyway*. The installer is not Authenticode-signed; verify the SHA-256 from the
  release page.
- **macOS / Gatekeeper:** "cannot be opened because the developer cannot be
  verified" -> right-click -> *Open*, or
  `xattr -dr com.apple.quarantine /Applications/FreeWhispr.app`. `spctl` rejects
  the app.
- **Linux:** AppImage may need `chmod +x`; the deb is unsigned.

Auto-update is best-effort on unsigned builds and may not work on macOS. Building
from source is the only way to get a locally signed binary.

## E. Evidence to attach

Static command outputs (exit codes and summary lines), the two dead-bridge note,
screenshots of the wizard / three views / six settings sections, the Notepad
transcript, the netlog excerpt with zero vendor hits, and per-platform artifact
names + SHA-256.
