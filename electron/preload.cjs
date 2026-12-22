const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('firida', { launch: (config) => ipcRenderer.invoke('firida:launch', config), installMod: (file) => ipcRenderer.invoke('firida:install-mod', file), installUpdate: () => ipcRenderer.invoke('firida:install-update'), onUpdateStatus: (fn) => ipcRenderer.on('firida:update-status', (_e, value) => fn(value)), onProgress: (fn) => ipcRenderer.on('firida:progress', (_e, value) => fn(value)), onLog: (fn) => ipcRenderer.on('firida:log', (_e, value) => fn(value)) });

