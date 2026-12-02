# Assets Directory

App icons, brand marks and illustrations for FreeWhispr.

## Brand

- `logo.svg` — the mark: an amber sound wave on a terracotta rounded square.
  Canonical vector. Used as the page favicon and in
  `src/components/BrandMark.tsx`, which re-draws the same geometry inline.
- Palette: primary terracotta `#C4562A`, accent amber `#E9A23B`, warm neutrals.
  Interface type is Inter, with Noto Sans for the remaining scripts.

## Icons

Generated from the mark by `scripts/generate-brand-icons.js`
(`node scripts/generate-brand-icons.js`); see `resources/README.md` for the full
table, sizes and the macOS `.icns` gap.

- `icon.png` — 1024×1024, electron-builder Linux icon and favicon fallback
- `icon.ico` — 16–256 px, electron-builder Windows icon and the Windows tray icon
- `icon.icns` — 16–1024 px PNG members, electron-builder macOS icon
- `iconTemplate@3x.png` — 48×48 monochrome macOS tray template
- `openwhispr.icon/` — Apple Icon Composer bundle; `Assets.car` is compiled from
  it by `scripts/compile-macos-icon.js` on macOS with Xcode
