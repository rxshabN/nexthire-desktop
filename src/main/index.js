import { app, BrowserWindow, Menu, ipcMain } from "electron";
import path from "path";
import {
  setupProtocol,
  processDeepLink,
  extractUrlFromArgs,
} from "./protocol.js";
import { initiateLogin } from "../auth/workos.js";
import { getUserProfile, clearSession } from "../auth/store.js";
import {
  getScreenSources,
  saveScreenshot,
  loadScreenshots,
  deleteScreenshot,
  openScreenshot,
} from "../screenshot/capture.js";

let mainWindow;

// CRITICAL: Single Instance Lock ensures deep links route to the same window
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
  process.exit(0);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    minWidth: 900,
    minHeight: 600,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "../preload/index.js"),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  Menu.setApplicationMenu(null);

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, "../index.html"));
  }

  mainWindow.once("ready-to-show", () => mainWindow.show());
}

app.whenReady().then(() => {
  setupProtocol();
  createWindow();

  // --- IPC Handlers ---
  ipcMain.handle("auth:login", async () => await initiateLogin());
  ipcMain.handle("auth:getUser", () => getUserProfile());
  ipcMain.handle("auth:logout", () => {
    clearSession();
    // Notify frontend to reset state
    if (mainWindow) mainWindow.webContents.send("auth:success", null);
  });
  // --- Screenshot IPC Handlers ---
  ipcMain.handle("screenshot:getSource", async () => await getScreenSources());
  ipcMain.handle(
    "screenshot:save",
    async (_, base64Data) => await saveScreenshot(base64Data),
  );
  ipcMain.handle("screenshot:loadAll", async () => await loadScreenshots());
  ipcMain.handle(
    "screenshot:delete",
    async (_, filename) => await deleteScreenshot(filename),
  );
  ipcMain.handle(
    "screenshot:open",
    async (_, filename) => await openScreenshot(filename),
  );

  // --- Handle Cold Start Deep Link (Windows/Linux) ---
  if (process.platform === "win32" || process.platform === "linux") {
    const url = extractUrlFromArgs(process.argv);
    if (url) processDeepLink(url, mainWindow);
  }

  // --- Handle Deep Link (macOS) ---
  app.on("open-url", (event, url) => {
    event.preventDefault();
    if (url.startsWith("nexthire://")) {
      processDeepLink(url, mainWindow);
    }
  });

  app.on("activate", function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// --- Handle Hot Start Deep Link (Windows/Linux) ---
app.on("second-instance", (event, commandLine) => {
  const url = extractUrlFromArgs(commandLine);
  if (url) processDeepLink(url, mainWindow);
});

app.on("window-all-closed", function () {
  if (process.platform !== "darwin") app.quit();
});
