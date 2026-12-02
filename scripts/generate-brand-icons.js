#!/usr/bin/env node
// Renders the FreeWhispr app icon set from the brand mark:
//   src/assets/logo.svg                      canonical vector source
//   src/assets/icon.png                      1024x1024, electron-builder linux icon
//   src/assets/icon.ico                      Windows icon (16..256)
//   src/assets/icon.icns                     macOS icon bundle (PNG members)
//   src/assets/iconTemplate@3x.png           macOS tray template (black + alpha)
//   src/assets/freewhispr.icon/Assets/ICON.png  Icon Composer layer art
//
// No dependencies: the mark is two shapes (a rounded tile and five rounded
// wave bars), so it rasterizes analytically with 4x4 supersampling, and PNG,
// ICO and ICNS are written directly. Geometry below mirrors the 256 viewBox of
// logo.svg — change both together, then run `node scripts/generate-brand-icons.js`.
//
// The .icns is a valid PNG-member ICNS (macOS 10.7+). It is not a Liquid Glass
// asset: that needs Apple Icon Composer + Xcode's actool on macOS, see
// `npm run compile:mac-icon` and resources/README.md.

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ROOT = path.join(__dirname, "..");
const ASSETS = path.join(ROOT, "src", "assets");

// ---- Brand mark geometry (256x256 viewBox) ----
const VIEWBOX = 256;
const TILE_RADIUS = 56;
const BAR_WIDTH = 22;
const BARS = [
  { x: 45, y: 96, height: 64 },
  { x: 81, y: 72, height: 112 },
  { x: 117, y: 52, height: 152 },
  { x: 153, y: 72, height: 112 },
  { x: 189, y: 96, height: 64 },
];
// Below 20px five bars land on ~1.3px strokes and blur into one amber block, so
// the smallest sizes keep the same silhouette with three thicker bars instead.
const SMALL_MAX_SIZE = 20;
const SMALL_BAR_WIDTH = 40;
const SMALL_BARS = [
  { x: 44, y: 84, height: 88 },
  { x: 108, y: 52, height: 152 },
  { x: 172, y: 84, height: 88 },
];
const TILE = [0xc4, 0x56, 0x2a]; // #C4562A terracotta
const WAVE = [0xe9, 0xa2, 0x3b]; // #E9A23B amber
const TRAY_INK = [0x00, 0x00, 0x00]; // template images carry shape only

const SUPERSAMPLE = 4;

/** True when the point falls inside a rounded box (also gives capsules). */
function insideRoundedBox(px, py, cx, cy, halfW, halfH, radius) {
  const qx = Math.abs(px - cx) - (halfW - radius);
  const qy = Math.abs(py - cy) - (halfH - radius);
  const ax = Math.max(qx, 0);
  const ay = Math.max(qy, 0);
  const distance = Math.hypot(ax, ay) + Math.min(Math.max(qx, qy), 0) - radius;
  return distance <= 0;
}

function barsSdf(bars, width) {
  return bars.map((bar) => ({
    cx: bar.x + width / 2,
    cy: bar.y + bar.height / 2,
    halfW: width / 2,
    halfH: bar.height / 2,
    radius: width / 2,
  }));
}

/** Renders the mark to straight-alpha RGBA. `waveOnly` leaves the tile out. */
function renderMark(size, { waveOnly = false, waveColor = WAVE } = {}) {
  const pixels = Buffer.alloc(size * size * 4);
  const scale = size / VIEWBOX;
  const samples = SUPERSAMPLE * SUPERSAMPLE;
  const small = size <= SMALL_MAX_SIZE;
  const waveBars = small ? barsSdf(SMALL_BARS, SMALL_BAR_WIDTH) : barsSdf(BARS, BAR_WIDTH);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      let covered = 0;

      for (let sy = 0; sy < SUPERSAMPLE; sy++) {
        for (let sx = 0; sx < SUPERSAMPLE; sx++) {
          const px = (x + (sx + 0.5) / SUPERSAMPLE) / scale;
          const py = (y + (sy + 0.5) / SUPERSAMPLE) / scale;

          const inWave = waveBars.some((bar) =>
            insideRoundedBox(px, py, bar.cx, bar.cy, bar.halfW, bar.halfH, bar.radius)
          );
          if (inWave) {
            sumR += waveColor[0];
            sumG += waveColor[1];
            sumB += waveColor[2];
            covered++;
            continue;
          }
          const inTile =
            !waveOnly &&
            insideRoundedBox(
              px,
              py,
              VIEWBOX / 2,
              VIEWBOX / 2,
              VIEWBOX / 2,
              VIEWBOX / 2,
              TILE_RADIUS
            );
          if (inTile) {
            sumR += TILE[0];
            sumG += TILE[1];
            sumB += TILE[2];
            covered++;
          }
        }
      }

      const offset = (y * size + x) * 4;
      if (covered > 0) {
        pixels[offset] = Math.round(sumR / covered);
        pixels[offset + 1] = Math.round(sumG / covered);
        pixels[offset + 2] = Math.round(sumB / covered);
        pixels[offset + 3] = Math.round((covered / samples) * 255);
      }
    }
  }
  return pixels;
}

// ---- PNG ----
const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buffer) {
  let c = -1;
  for (let i = 0; i < buffer.length; i++) c = CRC_TABLE[(c ^ buffer[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function pngChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, body, crc]);
}

function encodePng(size, rgba) {
  const stride = size * 4;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0; // filter: none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8; // bit depth
  header[9] = 6; // truecolour with alpha
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", header),
    pngChunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function pngFor(size, options) {
  return encodePng(size, renderMark(size, options));
}

// ---- ICO (PNG members, Vista and later) ----
function encodeIco(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2); // icon
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach((image, index) => {
    const entry = 6 + index * 16;
    header.writeUInt8(image.size >= 256 ? 0 : image.size, entry);
    header.writeUInt8(image.size >= 256 ? 0 : image.size, entry + 1);
    header.writeUInt8(0, entry + 2); // palette count
    header.writeUInt8(0, entry + 3);
    header.writeUInt16LE(1, entry + 4); // colour planes
    header.writeUInt16LE(32, entry + 6); // bits per pixel
    header.writeUInt32LE(image.data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += image.data.length;
  });
  return Buffer.concat([header, ...images.map((image) => image.data)]);
}

// ---- ICNS (PNG members) ----
const ICNS_MEMBERS = [
  ["icp4", 16],
  ["icp5", 32],
  ["ic07", 128],
  ["ic08", 256],
  ["ic09", 512],
  ["ic10", 1024],
];

function encodeIcns(members) {
  const blocks = members.map(([type, size]) => {
    const png = pngFor(size);
    const head = Buffer.alloc(8);
    head.write(type, 0, 4, "ascii");
    head.writeUInt32BE(8 + png.length, 4);
    return Buffer.concat([head, png]);
  });
  const total = 8 + blocks.reduce((sum, block) => sum + block.length, 0);
  const head = Buffer.alloc(8);
  head.write("icns", 0, 4, "ascii");
  head.writeUInt32BE(total, 4);
  return Buffer.concat([head, ...blocks]);
}

// ---- Write the set ----
function write(file, data) {
  fs.writeFileSync(file, data);
  console.log(`brand icons: ${path.relative(ROOT, file)} (${data.length} bytes)`);
}

write(path.join(ASSETS, "icon.png"), pngFor(1024));
write(
  path.join(ASSETS, "icon.ico"),
  encodeIco([16, 24, 32, 48, 64, 128, 256].map((size) => ({ size, data: pngFor(size) })))
);
write(path.join(ASSETS, "icon.icns"), encodeIcns(ICNS_MEMBERS));
// 16pt tray icon at @3x (src/helpers/tray.js loads iconTemplate@3x.png).
write(
  path.join(ASSETS, "iconTemplate@3x.png"),
  pngFor(48, { waveOnly: true, waveColor: TRAY_INK })
);
// Apple Icon Composer layer art; Assets.car is compiled from it by
// scripts/compile-macos-icon.js on a Mac with Xcode (`npm run compile:mac-icon`).
const composerLayer = path.join(ASSETS, "freewhispr.icon", "Assets", "ICON.png");
if (fs.existsSync(path.dirname(composerLayer))) {
  write(composerLayer, pngFor(1024));
}
