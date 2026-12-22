const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const http = require('node:http');
const { Client } = require('minecraft-launcher-core');
const { autoUpdater } = require('electron-updater');
let win, assetServer;
const contentTypes = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
async function serveApp() {
  const root = path.resolve(__dirname, '../dist');
  assetServer = http.createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
      const relative = pathname.replace(/^\/+/, '') || 'index.html';
      const file = path.resolve(root, relative);
      if (file !== root && !file.startsWith(root + path.sep)) { response.writeHead(403).end('Forbidden'); return; }
      const body = await fs.readFile(file);
      response.writeHead(200, { 'Content-Type': contentTypes[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      response.end(body);
    } catch {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Firida asset not found');
    }
  });
  await new Promise((resolve, reject) => { assetServer.once('error', reject); assetServer.listen(0, '127.0.0.1', resolve); });
  return `http://127.0.0.1:${assetServer.address().port}/`;
}
async function logLoadFailure(message) {
  try { await fs.appendFile(path.join(app.getPath('userData'), 'firida-startup.log'), `${new Date().toISOString()} ${message}\n`); } catch {}
}
function createWindow() {
  win = new BrowserWindow({ width: 1440, height: 900, minWidth: 1060, minHeight: 700, backgroundColor: '#101010', title: 'Firida Client', webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false } });
  win.webContents.on('did-fail-load', (_event, code, description, url) => { logLoadFailure(`Load failed (${code}) ${description}: ${url}`); });
  win.webContents.on('render-process-gone', (_event, details) => { logLoadFailure(`Renderer stopped: ${details.reason}`); });
  if (!app.isPackaged) win.loadURL('http://127.0.0.1:5173');
  else serveApp().then((url) => win?.loadURL(url)).catch((error) => logLoadFailure(`Could not start local app server: ${error.message}`));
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
app.on('window-all-closed', () => { assetServer?.close(); if (process.platform !== 'darwin') app.quit(); });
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

