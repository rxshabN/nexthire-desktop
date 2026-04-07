import { app, protocol, net } from "electron";
import path from "path";
import url from "url";
import { handleAuthCallback } from "../auth/workos.js";

export function setupProtocol() {
  if (process.defaultApp) {
    if (process.argv.length >= 2) {
      app.setAsDefaultProtocolClient("nexthire", process.execPath, [
        path.resolve(process.argv[1]),
      ]);
    } else {
      app.setAsDefaultProtocolClient("nexthire");
    }
  } else {
    app.setAsDefaultProtocolClient("nexthire");
  }

  // --- NEW: Register custom protocol to safely serve local images ---
  // We use protocol.handle() as recommended by Electron v25+ documentation
  protocol.handle("nexthire-img", (request) => {
    // Convert nexthire-img://C:/Users/... to a proper file:// URL
    const filePath = request.url.replace("nexthire-img://", "");
    // Decode URI components (e.g., %20 to spaces)
    const decodedPath = decodeURIComponent(filePath);
    return net.fetch(url.pathToFileURL(decodedPath).toString());
  });
}

export async function processDeepLink(url, mainWindow) {
  try {
    const user = await handleAuthCallback(url);
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
      // Push the user data directly to React in real-time
      mainWindow.webContents.send("auth:success", user);
    }
  } catch (error) {
    console.error("Failed to process auth callback:", error);
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send("auth:error", error.message);
    }
  }
}

export function extractUrlFromArgs(argv) {
  return argv.find((arg) => arg.startsWith("nexthire://"));
}
