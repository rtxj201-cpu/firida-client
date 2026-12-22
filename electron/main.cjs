const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const http = require('node:http');
const crypto = require('node:crypto');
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
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({ width: 1360, height: 860, minWidth: 850, minHeight: 620, backgroundColor: '#101010', title: 'Firida Client', autoHideMenuBar: true, titleBarStyle: 'hidden', titleBarOverlay: { color: '#101010', symbolColor: '#e8e8e8', height: 38 }, webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false } });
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
ipcMain.handle('firida:open-discord', () => shell.openExternal('https://discord.gg/66X9HbQf2S'));
ipcMain.handle('firida:get-version', () => app.getVersion());
const launcherRoot = () => path.join(app.getPath('appData'), 'FiridaClient');
const buildsPath = () => path.join(app.getPath('userData'), 'builds.json');
const instancePath = (id) => path.join(launcherRoot(), 'instances', id);
async function readBuilds() {
  let raw;
  try { raw = await fs.readFile(buildsPath(), 'utf8'); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const initial = [{ id: crypto.randomUUID(), name: 'Firida 1.21.11', minecraftVersion: '1.21.11', loader: 'vanilla', mods: [], createdAt: Date.now() }];
    await writeBuilds(initial);
    return initial;
  }
  try {
    const builds = JSON.parse(raw);
    if (!Array.isArray(builds)) throw new Error('корневое значение должно быть списком');
    return builds;
  } catch (error) {
    throw new Error(`Не удалось прочитать ${buildsPath()}: ${error.message}. Исходный файл сохранён.`);
  }
}
async function writeBuilds(builds) {
  await fs.mkdir(path.dirname(buildsPath()), { recursive: true });
  const target = buildsPath();
  const temporary = `${target}.${process.pid}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(temporary, JSON.stringify(builds, null, 2), 'utf8');
  try { await fs.rename(temporary, target); }
  catch (error) { await fs.rm(temporary, { force: true }); throw error; }
}
async function getBuild(id) {
  const builds = await readBuilds();
  const build = builds.find((item) => item.id === id);
  if (!build) throw new Error('Сборка не найдена.');
  return { builds, build };
}
function cleanFileName(value) {
  const file = path.basename(String(value || 'mod.jar')).replace(/[^a-zA-Z0-9._-]/g, '_');
  if (!file.toLowerCase().endsWith('.jar')) throw new Error('Файл мода должен иметь формат .jar.');
  return file;
}
ipcMain.handle('firida:get-builds', async () => readBuilds());
const visualsSupported = (build) => build?.loader === 'fabric' && build?.minecraftVersion === '1.21.11';
async function installVisualsJar(buildId) {
  const release = await fetchJson('https://api.github.com/repos/rtxj201-cpu/firida-client/releases/latest');
  const asset = release.assets?.find((item) => item.name === 'firida-visuals-1.21.11-fabric.jar');
  if (!asset?.browser_download_url) throw new Error('Пакет Firida Visuals пока не опубликован. Проверь обновления лаунчера и попробуй позже.');
  const url = new URL(asset.browser_download_url);
  if (url.protocol !== 'https:' || url.hostname !== 'github.com') throw new Error('Недопустимый адрес пакета Firida Visuals.');
  const response = await fetch(url, { headers: { 'User-Agent': `FiridaClient/${app.getVersion()}` } });
  if (!response.ok) throw new Error(`Не удалось скачать Firida Visuals (${response.status}).`);
  const folder = path.join(instancePath(buildId), 'mods');
  await fs.mkdir(folder, { recursive: true });
  const target = path.join(folder, 'firida-visuals-1.21.11-fabric.jar');
  const temporary = `${target}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(temporary, Buffer.from(await response.arrayBuffer()));
  await fs.rename(temporary, target);
}
ipcMain.handle('firida:set-visuals-enabled', async (_event, { buildId, enabled }) => {
  const { builds, build } = await getBuild(buildId);
  if (enabled && !visualsSupported(build)) throw new Error('Firida Visuals пока поддерживает только Fabric 1.21.11. Создай для визуалов отдельную сборку этой версии.');
  const folder = path.join(instancePath(buildId), 'mods');
  const disabledFolder = path.join(instancePath(buildId), 'mods-disabled');
  const fileName = 'firida-visuals-1.21.11-fabric.jar';
  if (enabled) await installVisualsJar(buildId);
  else {
    try { await fs.mkdir(disabledFolder, { recursive: true }); await fs.rename(path.join(folder, fileName), path.join(disabledFolder, fileName)); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  build.firidaVisuals = Boolean(enabled);
  await writeBuilds(builds);
  return builds;
});
ipcMain.handle('firida:create-build', async (_event, input) => {
  const name = String(input.name || '').trim().slice(0, 32);
  const minecraftVersion = String(input.minecraftVersion || '');
  const loader = String(input.loader || 'fabric').toLowerCase();
  if (name.length < 2) throw new Error('Название сборки должно быть не короче 2 символов.');
  if (!/^\d+\.\d+(?:\.\d+)?$/.test(minecraftVersion)) throw new Error('Выбери корректную версию Minecraft.');
  if (!['vanilla', 'fabric', 'forge'].includes(loader)) throw new Error('Неизвестный загрузчик.');
  const builds = await readBuilds();
  const build = { id: crypto.randomUUID(), name, minecraftVersion, loader, mods: [], firidaVisuals: false, createdAt: Date.now() };
  builds.unshift(build);
  await writeBuilds(builds);
  await fs.mkdir(path.join(instancePath(build.id), 'mods'), { recursive: true });
  return builds;
});
ipcMain.handle('firida:delete-build', async (_event, id) => {
  let builds = await readBuilds();
  if (builds.length < 2) throw new Error('Оставь хотя бы одну сборку.');
  const build = builds.find((item) => item.id === id);
  if (!build) throw new Error('Сборка не найдена.');
  builds = builds.filter((item) => item.id !== id);
  await writeBuilds(builds);
  await fs.rm(instancePath(id), { recursive: true, force: true });
  return builds;
});
ipcMain.handle('firida:add-mod', async (_event, { buildId, mod, file }) => {
  const { builds, build } = await getBuild(buildId);
  const url = new URL(file.url);
  if (url.protocol !== 'https:' || !['cdn.modrinth.com', 'modrinth.com'].includes(url.hostname)) throw new Error('Недопустимый источник файла.');
  const filename = cleanFileName(file.name);
  if (build.mods.some((entry) => entry.projectId === mod.project_id)) return builds;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Не удалось скачать мод.');
  const folder = path.join(instancePath(buildId), 'mods');
  await fs.mkdir(folder, { recursive: true });
  await fs.writeFile(path.join(folder, filename), Buffer.from(await response.arrayBuffer()));
  build.mods.push({ projectId: mod.project_id, slug: mod.slug, title: mod.title, author: mod.author, fileName: filename, enabled: true, version: file.versionNumber || '' });
  await writeBuilds(builds);
  return builds;
});
ipcMain.handle('firida:set-mod-enabled', async (_event, { buildId, fileName, enabled }) => {
  const { builds, build } = await getBuild(buildId);
  const mod = build.mods.find((entry) => entry.fileName === fileName);
  if (!mod) throw new Error('Мод не найден в этой сборке.');
  const fromDir = path.join(instancePath(buildId), mod.enabled ? 'mods' : 'mods-disabled');
  const toDir = path.join(instancePath(buildId), enabled ? 'mods' : 'mods-disabled');
  if (mod.enabled !== Boolean(enabled)) {
    await fs.mkdir(toDir, { recursive: true });
    try { await fs.rename(path.join(fromDir, mod.fileName), path.join(toDir, mod.fileName)); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  mod.enabled = Boolean(enabled);
  await writeBuilds(builds);
  return builds;
});
ipcMain.handle('firida:remove-mod', async (_event, { buildId, fileName }) => {
  const { builds, build } = await getBuild(buildId);
  const mod = build.mods.find((entry) => entry.fileName === fileName);
  if (!mod) return builds;
  for (const folder of ['mods', 'mods-disabled']) await fs.rm(path.join(instancePath(buildId), folder, mod.fileName), { force: true });
  build.mods = build.mods.filter((entry) => entry.fileName !== fileName);
  await writeBuilds(builds);
  return builds;
});
async function fetchJson(url) {
  const response = await fetch(url, { headers: { 'User-Agent': `FiridaClient/${app.getVersion()}` } });
  if (!response.ok) throw new Error(`Не удалось загрузить данные (${response.status}).`);
  return response.json();
}
async function prepareFabric(build) {
  const cacheFile = path.join(launcherRoot(), 'profiles', `fabric-${build.minecraftVersion}.json`);
  try {
    const cached = JSON.parse(await fs.readFile(cacheFile, 'utf8'));
    const profilePath = path.join(launcherRoot(), 'versions', cached.id, `${cached.id}.json`);
    await fs.access(profilePath);
    return cached.id;
  } catch {}
  const base = `https://meta.fabricmc.net/v2/versions/loader/${encodeURIComponent(build.minecraftVersion)}`;
  const loaders = await fetchJson(base);
  const chosen = loaders.find((entry) => entry.loader?.stable) || loaders[0];
  if (!chosen) throw new Error(`Fabric пока не поддерживает Minecraft ${build.minecraftVersion}.`);
  const profile = await fetchJson(`${base}/${encodeURIComponent(chosen.loader.version)}/profile/json`);
  const manifest = await fetchJson('https://launchermeta.mojang.com/mc/game/version_manifest.json');
  const vanilla = manifest.versions.find((entry) => entry.id === build.minecraftVersion);
  if (!vanilla) throw new Error(`Версия Minecraft ${build.minecraftVersion} не найдена.`);
  const vanillaProfile = await fetchJson(vanilla.url);
  const versionDir = path.join(launcherRoot(), 'versions', profile.id);
  await fs.mkdir(versionDir, { recursive: true });
  await fs.writeFile(path.join(versionDir, `${profile.id}.json`), JSON.stringify(profile, null, 2));
  await fs.writeFile(path.join(versionDir, `${build.minecraftVersion}.json`), JSON.stringify(vanillaProfile, null, 2));
  await fs.mkdir(path.dirname(cacheFile), { recursive: true });
  await fs.writeFile(cacheFile, JSON.stringify({ id: profile.id }));
  return profile.id;
}
async function prepareForge(build) {
  const promos = await fetchJson('https://files.minecraftforge.net/net/minecraftforge/forge/promotions_slim.json');
  const version = promos.promos?.[`${build.minecraftVersion}-recommended`] || promos.promos?.[`${build.minecraftVersion}-latest`];
  if (!version) throw new Error(`Forge пока не поддерживает Minecraft ${build.minecraftVersion}.`);
  const fileName = `forge-${build.minecraftVersion}-${version}-installer.jar`;
  const installerPath = path.join(launcherRoot(), 'installers', fileName);
  try { await fs.access(installerPath); } catch {
    const response = await fetch(`https://maven.minecraftforge.net/net/minecraftforge/forge/${build.minecraftVersion}-${version}/${fileName}`);
    if (!response.ok) throw new Error('Не удалось загрузить установщик Forge.');
    await fs.mkdir(path.dirname(installerPath), { recursive: true });
    await fs.writeFile(installerPath, Buffer.from(await response.arrayBuffer()));
  }
  return installerPath;
}
ipcMain.handle('firida:launch', async (_event, { buildId, username, ram }) => {
  const { build } = await getBuild(buildId);
  const nick = String(username || '').trim();
  if (!/^[A-Za-z0-9_]{3,16}$/.test(nick)) throw new Error('Ник должен содержать 3–16 латинских букв, цифр или _.');
  if (build.firidaVisuals) {
    if (!visualsSupported(build)) throw new Error('Визуалы Firida требуют Fabric 1.21.11.');
    const visualsPath = path.join(instancePath(build.id), 'mods', 'firida-visuals-1.21.11-fabric.jar');
    try { await fs.access(visualsPath); } catch { await installVisualsJar(build.id); }
  }
  const gameDirectory = instancePath(build.id);
  await fs.mkdir(path.join(gameDirectory, 'mods'), { recursive: true });
  const launcher = new Client();
  launcher.on('debug', (line) => win?.webContents.send('firida:log', String(line)));
  launcher.on('progress', (progress) => win?.webContents.send('firida:progress', progress));
  launcher.on('data', (line) => win?.webContents.send('firida:log', String(line)));
  let launchOptions = { authorization: { access_token: '0', client_token: 'firida-offline', uuid: '', name: nick }, root: launcherRoot(), version: { number: build.minecraftVersion, type: 'release' }, memory: { min: '2G', max: `${Math.max(2, Number(ram) || 4)}G` }, overrides: { gameDirectory, detached: true } };
  if (build.loader === 'fabric') launchOptions.version.custom = await prepareFabric(build);
  if (build.loader === 'forge') launchOptions.forge = await prepareForge(build);
  let child;
  try { child = await launcher.launch(launchOptions); }
  catch (error) {
    const message = String(error?.message || error);
    if (/java|spawn.*enoent|executable.*not found/i.test(message)) {
      throw new Error('Не удалось найти подходящую Java. Установи Java для своей версии Minecraft и попробуй снова.');
    }
    throw error;
  }
  if (!child) throw new Error('Minecraft не запустился. Проверь Java и лог загрузки.');
  return { pid: child.pid, buildId: build.id };
});
ipcMain.handle('firida:get-release-notes', async () => {
  const release = await fetchJson('https://api.github.com/repos/rtxj201-cpu/firida-client/releases/latest');
  return { version: release.tag_name, name: release.name, body: release.body || 'Исправления и улучшения Firida Client.', url: release.html_url };
});


