const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('firida', {
  launch: (config) => ipcRenderer.invoke('firida:launch', config),
  getBuilds: () => ipcRenderer.invoke('firida:get-builds'),
  createBuild: (input) => ipcRenderer.invoke('firida:create-build', input),
  deleteBuild: (id) => ipcRenderer.invoke('firida:delete-build', id),
  addMod: (buildId, mod, file) => ipcRenderer.invoke('firida:add-mod', { buildId, mod, file }),
  setModEnabled: (buildId, fileName, enabled) => ipcRenderer.invoke('firida:set-mod-enabled', { buildId, fileName, enabled }),
  setVisualsEnabled: (buildId, enabled) => ipcRenderer.invoke('firida:set-visuals-enabled', { buildId, enabled }),
  removeMod: (buildId, fileName) => ipcRenderer.invoke('firida:remove-mod', { buildId, fileName }),
  getReleaseNotes: () => ipcRenderer.invoke('firida:get-release-notes'),
  openDiscord: () => ipcRenderer.invoke('firida:open-discord'),
  getVersion: () => ipcRenderer.invoke('firida:get-version'),
  installUpdate: () => ipcRenderer.invoke('firida:install-update'),
  onUpdateStatus: (fn) => {
    const listener = (_event, value) => fn(value);
    ipcRenderer.on('firida:update-status', listener);
    return () => ipcRenderer.removeListener('firida:update-status', listener);
  },
  onProgress: (fn) => {
    const listener = (_event, value) => fn(value);
    ipcRenderer.on('firida:progress', listener);
    return () => ipcRenderer.removeListener('firida:progress', listener);
  },
  onLog: (fn) => {
    const listener = (_event, value) => fn(value);
    ipcRenderer.on('firida:log', listener);
    return () => ipcRenderer.removeListener('firida:log', listener);
  }
});

