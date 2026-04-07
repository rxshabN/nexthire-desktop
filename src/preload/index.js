import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("api", {
  auth: {
    login: () => ipcRenderer.invoke("auth:login"),
    logout: () => ipcRenderer.invoke("auth:logout"),
    getUser: () => ipcRenderer.invoke("auth:getUser"),
    onAuthSuccess: (callback) => {
      const subscription = (_event, user) => callback(user);
      ipcRenderer.on("auth:success", subscription);
      return () => ipcRenderer.removeListener("auth:success", subscription);
    },
    onAuthError: (callback) => {
      const subscription = (_event, error) => callback(error);
      ipcRenderer.on("auth:error", subscription);
      return () => ipcRenderer.removeListener("auth:error", subscription);
    },
  },
  // NEW: This fixes the "Cannot read properties of undefined" error!
  screenshot: {
    getSource: () => ipcRenderer.invoke("screenshot:getSource"),
    save: (base64Data) => ipcRenderer.invoke("screenshot:save", base64Data),
    loadAll: () => ipcRenderer.invoke("screenshot:loadAll"),
    delete: (filename) => ipcRenderer.invoke("screenshot:delete", filename),
    open: (filename) => ipcRenderer.invoke("screenshot:open", filename),
  },
  ping: () => "pong from preload",
});
