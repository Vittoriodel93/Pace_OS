const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('paceosDesktop', Object.freeze({
  getRuntimeInfo: () => ipcRenderer.invoke('paceos:runtime-info'),
}));
