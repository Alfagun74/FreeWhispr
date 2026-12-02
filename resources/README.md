# resources/

Native helper sources, installer scripts and macOS entitlements. This folder
holds no icon sources: the FreeWhispr icon and tray mark live in `src/assets`
because that is where electron-builder and the tray loader already look.

## Icon assets

| Asset | Source | Size / format | Consumed by |
| --- | --- | --- | --- |
| `src/assets/logo.svg` | hand-authored | 256×256 viewBox, SVG | `src/index.html` favicon, `src/components/BrandMark.tsx` |
| `src/assets/icon.png` | generated | 1024×1024, 8-bit RGBA PNG | `linux.icon`, favicon fallback, macOS fallback, tray on Linux |
| `src/assets/icon.ico` | generated | 16, 24, 32, 48, 64, 128, 256 px PNG members | `win.icon`, tray on Windows |
| `src/assets/icon.icns` | generated | `icp4` 16, `icp5` 32, `ic07` 128, `ic08` 256, `ic09` 512, `ic10` 1024 (PNG members) | `mac.icon`, `dmg.icon` |
| `src/assets/iconTemplate@3x.png` | generated | 48×48 (16 pt @3x), black + alpha | macOS tray template (`src/helpers/tray.js`) |
| `src/assets/freewhispr.icon/Assets/ICON.png` | generated | 1024×1024, 8-bit RGBA PNG | Apple Icon Composer layer, compiled into `Assets.car` |
| `src/assets/Assets.car` | generated on macOS | compiled asset catalog | `mac.extraResources` (gitignored, not committed) |

The mark is an amber sound wave (`#E9A23B`) on a terracotta rounded square
(`#C4562A`). Geometry is repeated in three places and must stay in sync:
`src/assets/logo.svg`, `src/components/BrandMark.tsx` and the constants at the
top of `scripts/generate-brand-icons.js`.

The app references `iconTemplate@3x.png` as its tray name; there is no
`trayTemplate*.png` in the tree, so nothing needs to be renamed.

## Regenerating

```bash
node scripts/generate-brand-icons.js
```

This renders every generated asset above from the mark geometry: it rasterizes
analytically with 4×4 supersampling and writes PNG, ICO and ICNS directly, so it
needs no dependencies, no Xcode and no macOS. Below 20 px it draws three thicker
wave bars instead of five, because five strokes land on ~1.3 px and blur into a
single amber block. Edit the geometry in the script (and `logo.svg` +
`BrandMark.tsx`) first, then run it.

macOS only — the Liquid Glass app icon:

```bash
npm run compile:mac-icon   # needs macOS + full Xcode (actool)
```

`scripts/compile-macos-icon.js` compiles `src/assets/freewhispr.icon` into
`src/assets/Assets.car` for macOS 26+. It skips itself off macOS and when
`actool` is missing, and the build then falls back to `icon.icns`.

## macOS icon gap

- `src/assets/icon.icns` is a valid PNG-member ICNS (macOS 10.7+), not a Liquid
  Glass asset. There is no `.car` in git because the generator needs Xcode.
- `scripts/compile-macos-icon.js` (not owned by the brand task) still uses
  `APP_ICON_NAME = "freewhispr"` while `electron-builder.json` sets
  `CFBundleIconName` to `freewhispr`. The two must match before macOS 26 uses
  the compiled catalog.
- If the active build configuration ever points macOS at `icon.png` instead of
  `icon.icns`, that file is 1024×1024 with alpha and is the documented fallback.
- On Windows/Linux the `icon.ico`/`icon.png` pairs fully cover packaging and the
  tray; no macOS-specific asset is needed there.
