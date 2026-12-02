# FreeWhispr baseline (2026-12-02)

Final-state record for the pruned tree.

## Repository

- Working copy: `C:\Dev\Alfagun74\FreeWhispr`
- `origin`: https://github.com/Alfagun74/FreeWhispr.git
- `upstream`: https://github.com/OpenWhispr/openwhispr (reference only, never merged)
- Base commit: `118d4598c8fa34742363ddc90469d41fddb10c4f` (OpenWhispr 1.12.2)
- Branch: `freewhispr`
- Fork policy: frozen at the base commit (D2).

## Toolchain and package

| Item | Final value |
| --- | --- |
| Node.js | `v24.23.0` |
| npm | `11.21.3` |
| Package | `freewhispr` `1.0.0` |
| Dependencies | 40 |
| devDependencies | 24 |
| Test files under `test/` | 218 `*.test.js` files |
| Locale keys (`src/locales/en/translation.json`) | 1352 flat keys |
| Locale keys (`src/locales/de/translation.json`) | 1352 flat keys |
| UI languages | English, German |

Node 24 is the supported line (`.nvmrc`); do not regenerate `package-lock.json`
with a different major.

## Checks (final result)

Run from the repository root:

```powershell
npm run typecheck          # cd src && tsc --noEmit
npm run lint               # eslint . && cd src && eslint .
npm test                   # node --import tsx --test test/**/*.test.js model-registry/test/*.test.cjs
npm run i18n:check         # node scripts/check-i18n.js (en + de only)
node scripts/check-no-cloud.js
npm run build:renderer     # cd src && vite build
npm run model-registry:verify
```

| Check | Result on 2026-12-02 |
| --- | --- |
| `npm run typecheck` | **Green** (exit 0). |
| `npm run lint` | **Green** (exit 0); warnings only, no errors. |
| `npm run i18n:check` | **Green** (exit 0): `[i18n] Locale keys and placeholders are consistent.` |
| `node scripts/check-no-cloud.js` | **Green** (exit 0): `check-no-cloud: clean — 0 forbidden occurrences in 739 shipped files scanned.` |
| `npm test` | **Green** (exit 0): 2016 tests, 1678 passed, 0 failed. |
| `npm run build:renderer` | **Green** (exit 0); only the usual >500 kB chunk-size warnings. |
| `npm run model-registry:verify` | **Green** (exit 0): catalog valid, every app reader accepts it. |
| `npx electron-builder --win nsis` (unsigned) | **Green**: `dist/FreeWhispr Setup 1.0.1.exe`. |
| GitHub Actions `Quality` | **Green**: typecheck, lint, tests, i18n, no-cloud guard, registry verify. |
| GitHub Actions `Build` | **Green** (Windows NSIS, Linux AppImage+deb), all unsigned, native key-listener/paste helpers compiled first. macOS support was removed in 1.0.2. |

## Build artifacts

- Windows: `dist/FreeWhispr Setup 1.0.0.exe` (NSIS, unsigned), built on this
  machine.
- Linux AppImage + deb are built by
  [`.github/workflows/build.yml`](../../.github/workflows/build.yml) on their own
  runners; this Windows machine cannot produce them. macOS was dropped in 1.0.2.

## Known issues and accepted deviations

1. **Native Windows helpers are not in local builds.** A machine without
   MSVC/MinGW cannot compile `windows-key-listener.exe` / `windows-fast-paste.exe`;
   `scripts/afterPack.js` warns and the app falls back to tap mode and PowerShell
   SendKeys. CI compiles them on `windows-latest` (deviation f in `decisions.md`).
2. **Parakeet files remain on disk but are unreachable.** `src/helpers/parakeet*.js`
   and registry entries stay; the picker offers whisper.cpp only (deviation c).
3. **Dormant removed-feature call sites stay type-checked through an escape
   hatch.** `window.electronAPI` keeps an index signature for removed channels;
   the preload defines none of them and every call is optional-chained
   (deviation d).
4. **Tinfoil keeps its package and EHBP patch** because D5 keeps the provider
   (deviation e).
5. **Unsigned builds.** SmartScreen/Gatekeeper warnings are expected; there is no
   code signing or notarization (D9).
6. **Five unused BYOK key bases** are registered in `src/helpers/ipcHandlers.js`
   but not exposed by `preload.js`; no runtime effect.

## Baseline rules

- Do not commit generated artifacts, `node_modules`, `src/dist`, model binaries or
  downloaded models.
- Do not merge `upstream` after the freeze (D2).
- Keep the docs in `docs/FREEWHISPR/` consistent with `preload.js`, the process
  files and the check results above.
