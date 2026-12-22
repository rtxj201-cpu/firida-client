const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const os = require('node:os');
const { Client } = require('minecraft-launcher-core');
const { autoUpdater } = require('electron-updater');
let win;
function createWindow() {
  win = new BrowserWindow({ width: 1440, height: 900, minWidth: 1060, minHeight: 700, backgroundColor: '#101010', title: 'Firida Client', webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false } });
  if (!app.isPackaged) win.loadURL('http://127.0.0.1:5173'); else win.loadFile(path.join(__dirname, '../dist/index.html'));
}
app.whenReady().then(createWindow);
autoUpdater.autoDownload = true;
autoUpdater.autoInstallOnAppQuit = true;
const sendUpdate = (status, data = {}) => win?.webContents.send('firida:update-status', { status, ...data });
autoUpdater.on('checking-for-update', () => sendUpdate('checking'));
autoUpdater.on('update-available', (info) => sendUpdate('available', { version: info.version }));
autoUpdater.on('update-not-available', (info) => sendUpdate('current', { version: info.version }));
autoUpdater.on('download-progress', (progress) => sendUpdate('downloading', { percent: Math.round(progress.percent) }));
autoUpdater.on('update-downloaded', (info) => sendUpdate('downloaded', { version: info.version }));
autoUpdater.on('error', (error) => sendUpdate('error', { message: error.message }));
app.whenReady().then(() => {
  if (app.isPackaged) autoUpdater.checkForUpdates().catch((error) => sendUpdate('error', { message: error.message }));
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
ipcMain.handle('firida:install-update', () => autoUpdater.quitAndInstall());
ipcMain.handle('firida:launch', async (_event, config) => {
  const launcher = new Client();
  launcher.on('debug', (line) => win?.webContents.send('firida:log', String(line)));
  launcher.on('progress', (progress) => win?.webContents.send('firida:progress', progress));
  launcher.on('data', (line) => win?.webContents.send('firida:log', String(line)));
  const username = String(config.username || '').trim();
  if (!/^[A-Za-z0-9_]{3,16}$/.test(username)) throw new Error('Ник должен содержать 3–16 латинских букв, цифр или _.');
  await launcher.launch({ authorization: { access_token: '0', client_token: 'firida-offline', uuid: '', name: username }, root: path.join(app.getPath('appData'), 'FiridaClient'), version: { number: config.version || '1.21.11', type: 'release' }, memory: { min: '2G', max: `${Math.max(2, Number(config.ram) || 4)}G` } });
  return true;
});
ipcMain.handle('firida:install-mod', async (_event, file) => {
  const url = new URL(file.url);
  if (url.protocol !== 'https:' || !['cdn.modrinth.com', 'modrinth.com'].includes(url.hostname)) throw new Error('Недопустимый источник файла.');
  const filename = path.basename(String(file.name || 'mod.jar')).replace(/[^a-zA-Z0-9._-]/g, '_');
  const folder = path.join(app.getPath('appData'), 'FiridaClient', 'mods');
  await fs.mkdir(folder, { recursive: true });
  const response = await fetch(url);
  if (!response.ok) throw new Error('Не удалось скачать мод.');
  await fs.writeFile(path.join(folder, filename), Buffer.from(await response.arrayBuffer()));
  return filename;
});

