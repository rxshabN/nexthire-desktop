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
  const sources = await desktopCapturer.getSources({
    types: ["screen"],
    thumbnailSize: { width: 0, height: 0 },
  });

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

  await fs.writeFile(filePath, imageBuffer);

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

  let thumbDataUrl = "";
  try {
    const thumbBuffer = await fs.readFile(thumbPath);
    thumbDataUrl = `data:image/png;base64,${thumbBuffer.toString("base64")}`;
  } catch (err) {
    console.error("Thumbnail missing for", filename);
  }

  return {
    filename,
    filePath, 
    thumbPath: thumbDataUrl, 
    createdAt: stats.birthtime.getTime(),
  };
}
