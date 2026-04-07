import { desktopCapturer, nativeImage, shell } from "electron";
import fs from "fs/promises";
import path from "path";
import os from "os";

const SCREENSHOTS_DIR = path.join(
  os.homedir(),
  "Documents",
  "NextHire",
  "Screenshots",
);
const THUMBNAILS_DIR = path.join(SCREENSHOTS_DIR, ".thumbnails");

async function ensureDirectories() {
  await fs.mkdir(SCREENSHOTS_DIR, { recursive: true });
  await fs.mkdir(THUMBNAILS_DIR, { recursive: true });
}

export async function getScreenSources() {
  // 1. Tell Electron NOT to generate thumbnails here to save memory
  const sources = await desktopCapturer.getSources({
    types: ["screen"],
    thumbnailSize: { width: 0, height: 0 },
  });

  // 2. ONLY return the plain strings to avoid IPC cloning errors
  return {
    id: sources[0].id,
    name: sources[0].name,
  };
}

export async function saveScreenshot(base64Data) {
  await ensureDirectories();

  const now = new Date();
  const timestamp = now
    .toISOString()
    .replace(/T/, "_")
    .replace(/:/g, "")
    .split(".")[0];
  const filename = `screenshot_${timestamp}.png`;

  const filePath = path.join(SCREENSHOTS_DIR, filename);
  const thumbPath = path.join(THUMBNAILS_DIR, filename);

  const base64Image = base64Data.split(";base64,").pop();
  const imageBuffer = Buffer.from(base64Image, "base64");

  // Save the full-size original image
  await fs.writeFile(filePath, imageBuffer);

  // Bonus Points: Generate a true, physically smaller thumbnail
  const image = nativeImage.createFromBuffer(imageBuffer);
  const thumbnail = image.resize({ width: 300 });
  await fs.writeFile(thumbPath, thumbnail.toPNG());

  return getScreenshotMetadata(filename);
}

export async function loadScreenshots() {
  await ensureDirectories();
  const files = await fs.readdir(SCREENSHOTS_DIR);

  const screenshots = [];
  for (const file of files) {
    if (file.endsWith(".png")) {
      screenshots.push(await getScreenshotMetadata(file));
    }
  }

  return screenshots.sort((a, b) => b.createdAt - a.createdAt);
}

export async function deleteScreenshot(filename) {
  const filePath = path.join(SCREENSHOTS_DIR, filename);
  const thumbPath = path.join(THUMBNAILS_DIR, filename);

  await fs.unlink(filePath).catch(() => {});
  await fs.unlink(thumbPath).catch(() => {});
  return true;
}

export async function openScreenshot(filename) {
  const filePath = path.join(SCREENSHOTS_DIR, filename);
  await shell.openPath(filePath);
}

async function getScreenshotMetadata(filename) {
  const filePath = path.join(SCREENSHOTS_DIR, filename);
  const thumbPath = path.join(THUMBNAILS_DIR, filename);
  const stats = await fs.stat(filePath);

  // Read the tiny thumbnail file and convert it directly to Base64
  // This guarantees it will render perfectly in React without any URL/permission issues!
  let thumbDataUrl = "";
  try {
    const thumbBuffer = await fs.readFile(thumbPath);
    thumbDataUrl = `data:image/png;base64,${thumbBuffer.toString("base64")}`;
  } catch (err) {
    console.error("Thumbnail missing for", filename);
  }

  return {
    filename,
    filePath, // Full path stored just in case
    thumbPath: thumbDataUrl, // React uses this raw image data to render!
    createdAt: stats.birthtime.getTime(),
  };
}
