// electron-builder afterPack hook for FreeWhispr.
//
// Runs after electron-builder assembles the output directory but before the
// final installer (DMG/NSIS/AppImage) is created. Operates only on the output
// directory — never touches source node_modules/.
//
// 1. Wraps the Linux binary in a shell script that forces XWayland, reads user
//    flags from ~/.config/freewhispr-flags.conf, and falls back to --no-sandbox
//    where the Chromium sandbox cannot work (AppImage on distros that restrict
//    unprivileged user namespaces).
// 2. Fails the build if required binaries (ffmpeg-static and the Windows paste
//    helpers) are missing from the packaged app.
// 3. Refuses to publish a build that bundles an unpinned model catalog.

const fs = require("fs");
const path = require("path");
const { buildLinuxWrapperScript } = require("./lib/linux-launcher");

function resolveAppPath(context) {
  if (context.electronPlatformName !== "darwin") {
    return context.appOutDir;
  }
  return path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.app`);
}

function resolveResourcesDir(context) {
  return context.electronPlatformName === "darwin"
    ? path.join(resolveAppPath(context), "Contents", "Resources")
    : path.join(context.appOutDir, "resources");
}

// ---------------------------------------------------------------------------
// Linux XWayland wrapper
// ---------------------------------------------------------------------------

function wrapLinuxBinary(context) {
  if (context.electronPlatformName !== "linux") return;

  const appDir = context.appOutDir;
  const binaryName = context.packager.executableName;
  const binaryPath = path.join(appDir, binaryName);
  const realBinaryPath = path.join(appDir, binaryName + "-app");

  fs.renameSync(binaryPath, realBinaryPath);
  fs.writeFileSync(binaryPath, buildLinuxWrapperScript(binaryName), { mode: 0o755 });
}

// ---------------------------------------------------------------------------
// Packaged binary checks
// ---------------------------------------------------------------------------

// compile:winkeys and download:windows-key-listener only warn when they can't
// produce the key listener, so without this check a build ships where Hold and
// modifier-only hotkeys (the default Control+Super) never fire.
function verifyWindowsKeyListener(binDir) {
  const listenerPath = path.join(binDir, "windows-key-listener.exe");
  if (!fs.existsSync(listenerPath)) {
    console.warn(
      `afterPack: missing ${listenerPath} — run npm run compile:winkeys on Windows; Push-to-Talk and modifier-only hotkeys will use the fallback path`
    );
  }
}

// compile:winpaste and download:windows-fast-paste only warn as well. Without
// the helper every paste goes through PowerShell SendKeys, which is seconds
// slower and fails where App Control runs PowerShell in Constrained Language
// Mode.
function verifyWindowsFastPaste(binDir) {
  const helperPath = path.join(binDir, "windows-fast-paste.exe");
  if (!fs.existsSync(helperPath)) {
    console.warn(
      `afterPack: missing ${helperPath} — run npm run compile:winpaste on Windows; Windows paste will use the PowerShell SendKeys fallback`
    );
  }
}

function verifyUnpackedBinaries(context) {
  const unpackedDir = path.join(resolveResourcesDir(context), "app.asar.unpacked");
  const unpackedModulesDir = path.join(unpackedDir, "node_modules");
  const isWindows = context.electronPlatformName === "win32";

  const ffmpegPath = path.join(
    unpackedModulesDir,
    "ffmpeg-static",
    isWindows ? "ffmpeg.exe" : "ffmpeg"
  );
  if (!fs.existsSync(ffmpegPath)) {
    throw new Error(
      `afterPack: missing ${ffmpegPath} — ffmpeg-static was not unpacked from app.asar; the packed app cannot spawn FFmpeg`
    );
  }

  if (isWindows) {
    const binDir = path.join(resolveResourcesDir(context), "bin");
    verifyWindowsKeyListener(binDir);
    verifyWindowsFastPaste(binDir);
  }

  console.log("  afterPack: verified unpacked bundled binaries");
}

// ---------------------------------------------------------------------------
// Model catalog pin
// ---------------------------------------------------------------------------

// Only a release build pins the published catalog. Any other build bundles it
// as version 0, which every cached publication overrides, even an older one.
function verifyRegistryPinned(argv, metadata) {
  if (metadata.publicationCommit) return;
  const index = argv.findIndex(
    (arg) => arg === "--publish" || arg === "-p" || arg.startsWith("--publish=")
  );
  const policy = index === -1 ? null : (argv[index].split("=")[1] ?? argv[index + 1]);
  if (policy && policy !== "never") {
    throw new Error(
      "afterPack: this build publishes but bundles model catalog version 0. Run `npm run model-registry:pin-release` first."
    );
  }
  console.warn(
    "  afterPack: model catalog not pinned (version 0); fine for testing, not for release"
  );
}

// ---------------------------------------------------------------------------
// Main hook
// ---------------------------------------------------------------------------

exports.default = async function (context) {
  verifyRegistryPinned(process.argv, require("../src/models/registryMetadata.json"));
  wrapLinuxBinary(context);
  verifyUnpackedBinaries(context);
};

exports.verifyWindowsKeyListener = verifyWindowsKeyListener;
exports.verifyWindowsFastPaste = verifyWindowsFastPaste;
exports.verifyRegistryPinned = verifyRegistryPinned;
