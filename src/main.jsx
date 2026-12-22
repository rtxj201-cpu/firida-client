import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowDownToLine, ArrowLeft, ArrowRight, Blocks, Check, ChevronDown,
  CircleHelp, Command, Cpu, Download, ExternalLink, FilePlus2, HardDrive, Info,
  LoaderCircle, Monitor, Moon, MoreHorizontal, PackageOpen, Play, Plus,
  Search, Settings, Snowflake, Sparkles, Trash2, UserRound, X, Palette
} from 'lucide-react';
import './style.css';
import './launcher.css';
import './themes.css';

const versions = ['1.21.11', '1.21.10', '1.21.8', '1.21.5', '1.21.4', '1.21.1', '1.20.6', '1.20.4', '1.20.1', '1.19.4', '1.18.2'];
const loaderNames = { vanilla: 'Vanilla', fabric: 'Fabric', forge: 'Forge' };
const loaderIcon = { vanilla: 'V', fabric: 'F', forge: 'F' };
const initialBuildForm = { name: 'Моя сборка', minecraftVersion: '1.21.11', loader: 'fabric' };
const themes = [
  { id: 'liquid', name: 'Liquid Glass', caption: 'Матовая глубина и стекло', swatch: 'linear-gradient(135deg,#373b43,#161719 55%,#9fa4af)' },
  { id: 'pixel', name: 'Pixel', caption: 'Пиксельные блоки и сетка', swatch: 'linear-gradient(90deg,#2b4c32 50%,#182d1e 50%) 0 0/12px 12px' },
  { id: 'dynamic', name: 'Dynamic Light', caption: 'Мягкое живое освещение', swatch: 'linear-gradient(120deg,#5233a6,#087e83,#b14b89)' },
  { id: 'milida', name: 'Milida Style', caption: 'Чистые линии и баланс', swatch: 'linear-gradient(135deg,#183734,#20282b 60%,#8aa39b)' },
  { id: 'custom', name: 'Своя тема', caption: 'Настрой цвета и стекло', swatch: 'linear-gradient(135deg,#243345,#28202f 55%,#b3a0e6)' }
];

const accentPresets = ['#d7d9e0', '#9ed7b2', '#9db8f5', '#edaa9b', '#c4a7f2', '#e8ce88'];
const nickParts = {
  short: ['Nox', 'Kiro', 'Vex', 'Lumi', 'Rin', 'Zed', 'Miro', 'Nyx'],
  fantasy: ['Aether', 'Raven', 'Eldric', 'Mistral', 'Sylvan', 'Astra', 'Thorne', 'Vaelin'],
  minimal: ['mori', 'sora', 'nori', 'luma', 'vero', 'koda', 'milo', 'eira']
};
const makeNick = (style) => {
  const part = nickParts[style] || nickParts.short;
  const word = part[Math.floor(Math.random() * part.length)];
  const suffix = style === 'short' ? Math.floor(Math.random() * 90 + 10) : '';
  return `${word}${suffix}`.slice(0, 16);
};

function SteveCanvas({ skin, nick }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = 280;
    const height = 310;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.imageSmoothingEnabled = false;
    const texture = new Image();
    if (skin) texture.src = skin;
    const pointer = { x: 0, y: 0 };
    let stopped = false;
    let frame = 0;
    const openedAt = performance.now();
    const onPointerMove = (event) => {
      pointer.x = Math.max(-1, Math.min(1, (event.clientX / window.innerWidth - .5) * 1.7));
      pointer.y = Math.max(-1, Math.min(1, (event.clientY / window.innerHeight - .5) * 1.5));
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const draw = (now) => {
      if (stopped) return;
      context.clearRect(0, 0, width, height);
      const waveTime = now - openedAt;
      const wave = waveTime < 1900 ? Math.sin(waveTime / 145) * .55 - .42 : Math.sin(now / 850) * .025;
      const headX = pointer.x * 7;
      const headY = pointer.y * 3;
      const hasSkin = texture.complete && texture.naturalWidth >= 64 && texture.naturalHeight >= 32;
      const shade = (x, y, w, h, fill, side) => {
        context.fillStyle = side;
        context.fillRect(x + w - 7, y + 4, 7, h - 4);
        context.fillStyle = fill;
        context.fillRect(x, y, w - 7, h);
        context.fillStyle = '#ffffff18';
        context.fillRect(x, y, w - 7, 3);
      };
      const frontSkin = (dest, source, fallback, side) => {
        shade(dest.x, dest.y, dest.w, dest.h, fallback, side);
        if (!hasSkin) return;
        const [sx, sy, sw, sh] = source;
        const availableHeight = texture.naturalHeight >= 64 ? sh : Math.min(sh, 12);
        context.save();
        context.beginPath();
        context.rect(dest.x, dest.y, dest.w - 7, dest.h);
        context.clip();
        context.drawImage(texture, sx, sy, sw, availableHeight, dest.x, dest.y, dest.w - 7, dest.h);
        context.restore();
      };

      const torsoSway = pointer.x * 2;
      context.save();
      context.translate(torsoSway, Math.sin(now / 800) * 1.2);
      context.fillStyle = '#05060855';
      context.beginPath();
      context.ellipse(140, 296, 73, 12, 0, 0, Math.PI * 2);
      context.fill();
      frontSkin({ x: 105, y: 210, w: 34, h: 82 }, [4, 20, 4, 12], '#20353d', '#15272e');
      frontSkin({ x: 144, y: 210, w: 34, h: 82 }, [4, 20, 4, 12], '#20353d', '#15272e');
      frontSkin({ x: 101, y: 117, w: 78, h: 99 }, [20, 20, 8, 12], '#397796', '#275773');

      context.save();
      context.translate(181 + torsoSway, 125);
      context.rotate(wave);
      frontSkin({ x: 0, y: 0, w: 34, h: 91 }, [44, 20, 4, 12], '#c79367', '#996541');
      context.restore();
      context.save();
      context.translate(65 + torsoSway, 125);
      context.rotate(-Math.sin(now / 950) * .025);
      frontSkin({ x: 0, y: 0, w: 34, h: 91 }, [44, 20, 4, 12], '#c79367', '#996541');
      context.restore();

      const headWidth = 80 * (1 - Math.abs(pointer.x) * .07);
      const headLeft = 100 + (80 - headWidth) / 2 + headX;
      const headTop = 28 + headY;
      frontSkin({ x: headLeft, y: headTop, w: headWidth, h: 80 }, [8, 8, 8, 8], '#c89368', '#956342');
      if (hasSkin && texture.naturalHeight >= 64) {
        context.save();
        context.globalAlpha = .85;
        context.drawImage(texture, 40, 8, 8, 8, headLeft, headTop, headWidth - 7, 80);
        context.restore();
      }
      if (!hasSkin) {
        context.fillStyle = '#26282a';
        context.fillRect(headLeft + 14, headTop + 35, 8, 6);
        context.fillRect(headLeft + 47, headTop + 35, 8, 6);
        context.fillStyle = '#553d35';
        context.fillRect(headLeft + 28, headTop + 54, 23, 7);
        context.fillStyle = '#315f9c';
        context.fillRect(headLeft + 21, headTop + 45, 35, 8);
      }
      context.restore();

      if (waveTime < 1900) {
        context.fillStyle = '#f1f1ed';
        context.font = '600 10px Manrope, sans-serif';
        context.fillText(`Привет, ${nick}!`, 104, 20);
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointerMove);
      texture.src = '';
    };
  }, [skin, nick]);

  return <div className="steve-figure" aria-label={`Стив приветствует, ${nick}`}><canvas ref={canvasRef} width="280" height="310" /></div>;
}

function Snowfall() {
  const flakes = useMemo(() => Array.from({ length: 42 }, (_, index) => ({
    left: `${(index * 37 + 7) % 100}%`, delay: `${-((index * 13) % 19)}s`, duration: `${13 + ((index * 7) % 14)}s`, size: `${2 + ((index * 5) % 4)}px`, drift: `${((index * 19) % 100) - 50}px`, opacity: 0.2 + ((index * 11) % 45) / 100
  })), []);
  return <div className="snow-layer" aria-hidden="true">{flakes.map((flake, index) => <i key={index} style={{ left: flake.left, animationDelay: flake.delay, animationDuration: flake.duration, width: flake.size, height: flake.size, '--drift': flake.drift, opacity: flake.opacity }} />)}</div>;
}

function LoaderBadge({ loader }) {
  return <span className={`loader-badge ${loader}`}>{loaderIcon[loader]} <span>{loaderNames[loader]}</span></span>;
}

function DiscordIcon() {
  return <svg className="discord-mark" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.3 4.37a19.8 19.8 0 0 0-4.88-1.52.08.08 0 0 0-.08.04c-.21.38-.45.87-.61 1.25a18.27 18.27 0 0 0-5.49 0c-.16-.38-.4-.87-.61-1.25a.08.08 0 0 0-.08-.04 19.74 19.74 0 0 0-4.89 1.52.07.07 0 0 0-.03.03C.53 9.05 0 13.58.27 18.06a.08.08 0 0 0 .03.05 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .08-.03c.47-.63.88-1.29 1.23-1.99a.08.08 0 0 0-.04-.11 13.2 13.2 0 0 1-1.89-.93.08.08 0 0 1-.01-.13l.38-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.07.07 0 0 1 .08.01l.37.29a.08.08 0 0 1-.01.13c-.59.36-1.23.67-1.89.93a.08.08 0 0 0-.04.11c.36.7.77 1.36 1.23 1.99a.08.08 0 0 0 .08.03 19.88 19.88 0 0 0 6-3.03.08.08 0 0 0 .04-.05c.32-5.18-.53-9.67-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 14.34c-1.18 0-2.16-1.08-2.16-2.42s.96-2.42 2.16-2.42c1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42Zm7.96 0c-1.18 0-2.16-1.08-2.16-2.42s.96-2.42 2.16-2.42c1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42Z" /></svg>;
}

function App() {
  const [page, setPage] = useState('home');
  const [builds, setBuilds] = useState([]);
  const [activeId, setActiveId] = useState(localStorage.firidaActiveBuild || '');
  const [ram, setRam] = useState(Number(localStorage.firidaRam) || 4);
  const [nick, setNick] = useState(localStorage.firidaNick || 'Player');
  const [snow, setSnow] = useState(localStorage.firidaSnow !== 'false');
  const [theme, setTheme] = useState(themes.some((item) => item.id === localStorage.firidaTheme) ? localStorage.firidaTheme : 'liquid');
  const [accent, setAccent] = useState(localStorage.firidaAccent || '#d7d9e0');
  const [customTheme, setCustomTheme] = useState(() => { try { return { bg: '#101114', panel: '#202126', text: '#ededf0', opacity: .84, blur: 18, ...(JSON.parse(localStorage.firidaCustomTheme || '{}')) }; } catch { return { bg: '#101114', panel: '#202126', text: '#ededf0', opacity: .84, blur: 18 }; } });
  const [nickStyle, setNickStyle] = useState(localStorage.firidaNickStyle || 'short');
  const [skin, setSkin] = useState(localStorage.firidaSkin || '');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Популярные');
  const [mods, setMods] = useState([]);
  const [loadingMods, setLoadingMods] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState(initialBuildForm);
  const [formNameError, setFormNameError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [releaseNotes, setReleaseNotes] = useState(null);
  const [update, setUpdate] = useState(null);
  const [appVersion, setAppVersion] = useState('');

  const activeBuild = builds.find((build) => build.id === activeId) || builds[0];
  useEffect(() => {
    if (!window.firida) return;
    let cancelled = false;
    window.firida.getVersion().then((version) => { if (!cancelled) setAppVersion(version); }).catch(() => {});
    window.firida.getBuilds().then((items) => {
      if (cancelled) return;
      setBuilds(items);
      if (!items.some((item) => item.id === activeId) && items[0]) setActiveId(items[0].id);
    }).catch((error) => { if (!cancelled) setNotice(error.message); });
    const stopProgress = window.firida.onProgress((value) => {
      if (value.total > 0) setProgress(`${value.type || 'Загрузка'} · ${Math.round((value.task / value.total) * 100)}%`);
    });
    const stopUpdates = window.firida.onUpdateStatus((status) => {
      setUpdate((previous) => ({ ...previous, ...status, version: status.version || previous?.version }));
      if (status.status === 'available' || status.status === 'downloaded') {
        window.firida.getReleaseNotes().then(setReleaseNotes).catch(() => setReleaseNotes({ version: status.version, body: 'Новое обновление Firida Client готово.' }));
      }
    });
    return () => { cancelled = true; stopProgress(); stopUpdates(); };
  }, []);
  useEffect(() => { localStorage.firidaActiveBuild = activeId; localStorage.firidaRam = ram; localStorage.firidaNick = nick; localStorage.firidaSnow = String(snow); localStorage.firidaTheme = theme; localStorage.firidaAccent = accent; localStorage.firidaCustomTheme = JSON.stringify(customTheme); localStorage.firidaNickStyle = nickStyle; }, [activeId, ram, nick, snow, theme, accent, customTheme, nickStyle]);
  useEffect(() => {
    if (page !== 'mods' || !activeBuild) return;
    let cancelled = false;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoadingMods(true);
      try {
        const facets = [['project_type:mod'], [`versions:${activeBuild.minecraftVersion}`]];
        if (activeBuild.loader !== 'vanilla') facets.push([`categories:${activeBuild.loader}`]);
        const params = new URLSearchParams({ facets: JSON.stringify(facets), limit: '18', index: filter === 'Новые' ? 'updated' : 'downloads', query });
        const response = await fetch(`https://api.modrinth.com/v2/search?${params}`, { signal: controller.signal });
        if (!response.ok) throw new Error(`Modrinth ответил с кодом ${response.status}.`);
        const data = await response.json();
        if (!cancelled) setMods(data.hits || []);
      } catch { if (!cancelled) setNotice('Modrinth сейчас недоступен. Проверь подключение к интернету.'); }
      finally { if (!cancelled) setLoadingMods(false); }
    }, 220);
    return () => { cancelled = true; controller.abort(); clearTimeout(timer); };
  }, [page, query, versionKey(activeBuild), filter]);

  async function createBuild(event) {
    event.preventDefault();
    if (form.name.trim().length < 2) {
      setFormNameError('Укажи название сборки — хотя бы 2 символа.');
      return;
    }
    setFormNameError('');
    try {
      const next = await window.firida.createBuild(form);
      setBuilds(next); setActiveId(next[0].id); setShowCreate(false); setForm(initialBuildForm); setPage('builds'); setNotice(`Сборка «${next[0].name}» создана.`);
    } catch (error) { setNotice(error.message); }
  }
  async function deleteBuild(build) {
    if (!window.confirm(`Удалить сборку «${build.name}» и её локальные файлы?`)) return;
    try { const next = await window.firida.deleteBuild(build.id); setBuilds(next); setActiveId(next[0].id); setNotice('Сборка удалена.'); }
    catch (error) { setNotice(error.message); }
  }
  async function addMod(mod) {
    if (!activeBuild) return;
    try {
      const params = new URLSearchParams({ game_versions: JSON.stringify([activeBuild.minecraftVersion]) });
      if (activeBuild.loader !== 'vanilla') params.set('loaders', JSON.stringify([activeBuild.loader]));
      const response = await fetch(`https://api.modrinth.com/v2/project/${mod.project_id}/version?${params}`);
      const versionsFound = await response.json();
      const selected = versionsFound.find((item) => item.files?.length);
      if (!selected) throw new Error(`Для ${activeBuild.minecraftVersion} совместимая версия не найдена.`);
      const file = selected.files.find((item) => item.primary) || selected.files[0];
      const next = await window.firida.addMod(activeBuild.id, mod, { url: file.url, name: file.filename, versionNumber: selected.version_number });
      setBuilds(next); setNotice(`«${mod.title}» добавлен и включён.`);
    } catch (error) { setNotice(error.message); }
  }
  async function toggleMod(mod) {
    try { setBuilds(await window.firida.setModEnabled(activeBuild.id, mod.fileName, !mod.enabled)); }
    catch (error) { setNotice(error.message); }
  }
  async function removeMod(mod) {
    try { setBuilds(await window.firida.removeMod(activeBuild.id, mod.fileName)); }
    catch (error) { setNotice(error.message); }
  }
  async function toggleVisuals() {
    if (!activeBuild) return;
    try { setBuilds(await window.firida.setVisualsEnabled(activeBuild.id, !activeBuild.firidaVisuals)); setNotice(activeBuild.firidaVisuals ? 'Визуалы Firida выключены для этой сборки.' : 'Визуалы Firida установлены и включены.'); }
    catch (error) { setNotice(error.message || 'Не удалось изменить Firida Visuals.'); }
  }
  async function launch(build = activeBuild) {
    if (!build) return;
    setBusy(true); setProgress('Подготовка Minecraft…');
    try {
      await window.firida.launch({ buildId: build.id, username: nick, ram });
      setNotice(`Сборка «${build.name}» запускается.`);
      setTimeout(() => { setBusy(false); setProgress(''); }, 1800);
    } catch (error) { setNotice(error.message || 'Не удалось запустить Minecraft.'); setBusy(false); setProgress(''); }
  }
  async function openReleaseNotes() {
    try { if (!releaseNotes) setReleaseNotes(await window.firida.getReleaseNotes()); }
    catch { if (!releaseNotes) setReleaseNotes({ version: '', body: 'Не удалось загрузить список изменений.' }); }
    setShowNotes(true);
  }
  async function openDiscord() {
    try { await window.firida.openDiscord(); }
    catch { setNotice('Не удалось открыть Discord. Попробуй ещё раз.'); }
  }

  const nav = [['home', 'Главная', Command], ['builds', 'Мои сборки', PackageOpen], ['mods', 'Каталог модов', Blocks], ['settings', 'Настройки', Settings], ['account', 'Аккаунт', UserRound], ['about', 'О нас', Info]];
  const updateVisible = update && ['available', 'downloading', 'downloaded'].includes(update.status);

  const appStyle = theme === 'custom' ? { '--theme-bg': customTheme.bg, '--theme-panel': `color-mix(in srgb, ${customTheme.panel} ${Math.round(customTheme.opacity * 100)}%, transparent)`, '--theme-text': customTheme.text, '--theme-accent': accent, '--theme-tint': accent, '--theme-glow': `${accent}38`, '--custom-blur': `${customTheme.blur}px` } : { '--theme-accent': accent, '--theme-tint': accent, '--theme-glow': `${accent}38` };
  function generateNick() { setNick(makeNick(nickStyle)); }
  function saveSkin(file) { if (!file) return; if (!file.type.startsWith('image/')) { setNotice('Выбери файл изображения PNG.'); return; } if (file.size > 1024 * 1024) { setNotice('Скин должен быть меньше 1 МБ.'); return; } const reader = new FileReader(); reader.onload = () => setSkin(String(reader.result)); reader.onerror = () => setNotice('Не удалось прочитать файл скина.'); reader.readAsDataURL(file); }

  return <div className="app" data-theme={theme} style={appStyle}>
    {snow && <Snowfall />}
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">F<span>.</span></div><div><b>FIRIDA</b><small>CLIENT</small></div></div>
      <div className="nav-label">ЛАУНЧЕР</div>
      <nav>{nav.map(([id, label, Icon]) => <button key={id} className={`nav-item ${page === id ? 'active' : ''}`} onClick={() => setPage(id)}><Icon size={17} /><span>{label}</span>{id === 'builds' && <i className="nav-count">{builds.length}</i>}</button>)}</nav>
      <div className="sidebar-bottom">
        <button className="snow-control" onClick={() => setSnow((value) => !value)}><Snowflake size={15} /><span>Снег</span><i className={`switch ${snow ? 'on' : ''}`} /></button>
        <div className="profile-mini"><div className="avatar">{nick.slice(0, 1).toUpperCase()}</div><div className="profile-text"><b>{nick}</b><small>Локальный профиль</small></div><button className="icon-btn" onClick={() => setPage('account')} aria-label="Профиль"><ChevronDown size={15} /></button></div>
        <div className="side-foot"><span className="status-dot" /> Firida Client <span className="build">v{appVersion || '—'}</span></div>
      </div>
    </aside>

    <main className="main">
      <header className="topbar"><div className="crumb">Firida <span>/</span> <b>{nav.find((item) => item[0] === page)?.[1]}</b></div><div className="top-actions">{activeBuild && <button className="version-pill" onClick={() => setPage('builds')}><span className="version-dot" /> {activeBuild.name}<ChevronDown size={14} /></button>}<button className="icon-btn help" title="Список изменений" onClick={openReleaseNotes}><CircleHelp size={17} /></button></div></header>
      {updateVisible && <section className="update-banner"><div className="update-mark"><ArrowDownToLine size={17} /></div><div className="update-copy"><b>{update.status === 'downloaded' ? `Firida ${update.version} готова` : `Доступна Firida ${update.version}`}</b><small>{update.status === 'downloading' ? `Загружаю обновление · ${update.percent}%` : update.status === 'downloaded' ? 'Установить можно после перезапуска лаунчера.' : 'Посмотри список изменений и обнови лаунчер.'}</small></div>{update.status === 'downloading' ? <div className="update-progress"><i style={{ width: `${update.percent}%` }} /></div> : <><button className="update-notes" onClick={openReleaseNotes}>Что нового</button>{update.status === 'downloaded' && <button className="update-action" onClick={() => window.firida.installUpdate()}>Перезапустить и обновить <ArrowRight size={14} /></button>}</>}</section>}

      {page === 'home' && <section className="content home">
        <div className="eyebrow"><span /> ТВОЯ ИГРА. ТВОИ ПРАВИЛА.</div><h1>Мир ждёт<br /><em>твоего входа.</em></h1><p className="hero-copy">Выбирай сборку — Firida подготовит остальное.</p>
        <section className="hero-card"><div className="hero-image"><div className="pixel-sun" /><div className="mountain m1" /><div className="mountain m2" /><div className="mountain m3" /><div className="hero-grid" /><div className="hero-tag"><span className="live-dot" /> ГОТОВ К ИГРЕ</div><SteveCanvas skin={skin} nick={nick} /><div className="hero-word">FIRIDA<span>.</span></div><div className="hero-version">JAVA EDITION&nbsp; / &nbsp;{activeBuild?.minecraftVersion || '1.21.11'}</div></div>
          <div className="play-row"><div className="selected-game"><div className="mc-icon">▧</div><div><b>{activeBuild?.name || 'Создай первую сборку'}</b><small>{activeBuild ? `Minecraft ${activeBuild.minecraftVersion} · ${loaderNames[activeBuild.loader]} · ${activeBuild.mods.filter((mod) => mod.enabled).length} модов` : 'Выбери версию и загрузчик в новой сборке'}</small></div></div><button className="play-button" onClick={() => activeBuild ? launch(activeBuild) : setShowCreate(true)} disabled={busy}>{busy ? <LoaderCircle className="spin" size={17} /> : <Play size={17} fill="currentColor" />}{busy ? 'ЗАПУСК...' : 'ИГРАТЬ'}<span>↗</span></button></div>
        </section>
        {busy && <div className="launch-progress"><LoaderCircle className="spin" size={15} /><span>{progress || 'Запускаю Minecraft в отдельном процессе…'}</span><span className="launch-note">Лаунчер остаётся отзывчивым</span></div>}
        <div className="quick-stats"><div className="stat"><Cpu size={16} /><div><small>ОПЕРАТИВНАЯ ПАМЯТЬ</small><b>{ram} GB <span>выделено</span></b></div></div><div className="stat"><Blocks size={16} /><div><small>АКТИВНАЯ СБОРКА</small><b>{activeBuild?.mods.filter((mod) => mod.enabled).length || 0} <span>модов включено</span></b></div></div><button className="quick-link" onClick={() => setPage('builds')}>Управлять сборками <ArrowRight size={15} /></button></div>
        <div className="bottom-note"><span>✳</span> Каждая сборка хранит свои миры и моды отдельно.<button onClick={() => setShowCreate(true)}><Plus size={13} /> Новая сборка</button></div>
      </section>}

      {page === 'builds' && <section className="content subpage"><div className="page-head"><div><div className="eyebrow">ПРОФИЛИ MINECRAFT</div><h2>Мои <em>сборки</em></h2><p>У каждой сборки свои моды, версия и игровые файлы.</p></div><button className="primary-action" onClick={() => setShowCreate(true)}><Plus size={16} /> Создать сборку</button></div>
        <div className="build-layout"><div className="build-list">{builds.map((build) => <button key={build.id} className={`build-card ${activeBuild?.id === build.id ? 'selected' : ''}`} onClick={() => setActiveId(build.id)}><div className={`build-icon ${build.loader}`}><span>{loaderIcon[build.loader]}</span></div><div className="build-card-copy"><b>{build.name}</b><small>{build.minecraftVersion} · {loaderNames[build.loader]}</small></div><span className="build-mod-count">{build.mods.filter((mod) => mod.enabled).length} модов</span><ChevronDown className="build-chevron" size={15} /></button>)}</div>
          {activeBuild ? <div className="build-detail"><div className="detail-heading"><div><div className="eyebrow">ТЕКУЩАЯ СБОРКА</div><h3>{activeBuild.name}</h3><p>Minecraft {activeBuild.minecraftVersion} · {loaderNames[activeBuild.loader]}</p></div><button className="icon-btn danger-icon" onClick={() => deleteBuild(activeBuild)} title="Удалить сборку"><Trash2 size={16} /></button></div>
            <div className="detail-stats"><div><small>ЗАГРУЗЧИК</small><LoaderBadge loader={activeBuild.loader} /></div><div><small>МОДЫ В СБОРКЕ</small><b>{activeBuild.mods.length}</b></div><div><small>ВКЛЮЧЕНО</small><b>{activeBuild.mods.filter((mod) => mod.enabled).length}</b></div></div>
            <section className={`visuals-panel ${activeBuild.firidaVisuals ? 'enabled' : ''}`}><div className="visuals-copy"><div className="visuals-icon"><Sparkles size={17} /></div><div><b>Визуалы Firida</b><small>{activeBuild.loader === 'fabric' && activeBuild.minecraftVersion === '1.21.11' ? 'Внутриигровое меню открывается клавишей Right Shift' : 'Для установки нужна сборка Fabric 1.21.11'}</small></div></div><button className={`switch ${activeBuild.firidaVisuals ? 'on' : ''}`} role="switch" aria-checked={Boolean(activeBuild.firidaVisuals)} disabled={activeBuild.loader !== 'fabric' || activeBuild.minecraftVersion !== '1.21.11'} onClick={toggleVisuals} title="Переключить Визуалы Firida" /></section>
            <div className="visuals-disclaimer">Сейчас готовая интеграция доступна только для Fabric 1.21.11. Визуальный мод загружается отдельно в папку mods этой сборки.</div>
            <div className="mods-heading"><div><b>Моды сборки</b><small>Новые моды включаются автоматически</small></div><button className="outline-action" onClick={() => setPage('mods')}><Plus size={14} /> Добавить моды</button></div>
            {activeBuild.mods.length ? <div className="managed-mod-list">{activeBuild.mods.map((mod) => <div className="managed-mod" key={mod.fileName}><div className="managed-mod-icon"><Blocks size={15} /></div><div className="managed-mod-copy"><b>{mod.title}</b><small>{mod.fileName}</small></div><button className={`switch ${mod.enabled ? 'on' : ''}`} role="switch" aria-checked={mod.enabled} onClick={() => toggleMod(mod)} title={mod.enabled ? 'Выключить мод' : 'Включить мод'} /><button className="icon-btn" onClick={() => removeMod(mod)} title="Удалить мод"><X size={15} /></button></div>)}</div> : <div className="empty-build"><PackageOpen size={23} /><b>В этой сборке пока нет модов</b><span>Открой каталог и добавь нужные — они сразу будут включены.</span><button className="outline-action" onClick={() => setPage('mods')}><Blocks size={14} /> Открыть каталог модов</button></div>}
            <button className="detail-play" onClick={() => launch(activeBuild)} disabled={busy}>{busy ? <LoaderCircle className="spin" size={16} /> : <Play size={16} fill="currentColor" />} Запустить эту сборку</button>
          </div> : <div className="empty-build"><PackageOpen size={24} /><b>Создай первую сборку</b><button className="primary-action" onClick={() => setShowCreate(true)}><Plus size={15} /> Новая сборка</button></div>}</div>
      </section>}

      {page === 'mods' && <section className="content subpage"><div className="page-head"><div><div className="eyebrow">MODRINTH · {activeBuild?.name || 'ВЫБЕРИ СБОРКУ'}</div><h2>Каталог <em>модов</em></h2><p>{activeBuild ? `Совместимые моды для Minecraft ${activeBuild.minecraftVersion} · ${loaderNames[activeBuild.loader]}` : 'Сначала создай или выбери сборку.'}</p></div><div className="mod-source"><span className="status-dot" /> MODRINTH CONNECTED</div></div>
        <div className="mod-toolbar"><div className="search"><Search size={17} /><input aria-label="Поиск модов" placeholder="Поиск модов..." value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>⌘ K</kbd></div><div className="filters">{['Популярные', 'Новые'].map((item) => <button key={item} className={filter === item ? 'chosen' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div></div>
        <div className="results-label"><span>ПОДХОДЯТ ДЛЯ {activeBuild?.minecraftVersion || '—'}</span><span>{loadingMods ? 'ПОИСК...' : `${mods.length} РЕЗУЛЬТАТОВ`}</span></div>
        <div className="mod-grid">{mods.map((mod) => { const added = activeBuild?.mods.some((item) => item.projectId === mod.project_id); return <article className="mod-card" key={mod.project_id}><div className="mod-card-top"><img src={mod.icon_url || ''} onError={(event) => { event.currentTarget.style.visibility = 'hidden'; }} alt="" /><button className="more" title="Открыть на Modrinth" onClick={() => window.open(`https://modrinth.com/mod/${mod.slug}`, '_blank')}><ExternalLink size={14} /></button></div><h3>{mod.title}</h3><div className="author">by {mod.author}</div><p>{mod.description}</p><div className="mod-card-foot"><span>↓ {Intl.NumberFormat('en', { notation: 'compact' }).format(mod.downloads)}</span><button className={`add-btn ${added ? 'added' : ''}`} disabled={added || !activeBuild} onClick={() => addMod(mod)}>{added ? <><Check size={14} /> В сборке</> : <><Download size={14} /> Добавить</>}</button></div></article>; })}</div>
        {!loadingMods && !mods.length && <div className="empty">{activeBuild ? 'Моды не найдены. Попробуй другой запрос.' : 'Создай сборку, чтобы искать совместимые моды.'}</div>}
        <div className="curse-note"><div className="curse-icon">CF</div><div><b>Моды CurseForge</b><p>Каталог CurseForge подключим отдельно после настройки доступа к API.</p></div><span>СКОРО</span></div>
      </section>}

      {page === 'settings' && <section className="content subpage"><div className="page-head"><div><div className="eyebrow">ПОД СЕБЯ</div><h2>Настройки <em>лаунчера</em></h2><p>Настрой запуск и внешний вид Firida.</p></div></div><div className="settings-layout"><section className="settings-card"><div className="setting-title"><div className="setting-icon"><Cpu size={17} /></div><div><b>Оперативная память</b><small>Выделить игре для запуска</small></div></div><label className="field-label" htmlFor="ram">ПАМЯТЬ ДЛЯ MINECRAFT</label><div className="ram-select"><input id="ram" type="range" min="2" max="16" step="1" value={ram} onChange={(event) => setRam(+event.target.value)} style={{ '--progress': `${((ram - 2) / 14) * 100}%` }} /><strong>{ram} GB</strong></div><div className="range-labels"><span>2 GB</span><span>16 GB</span></div><div className="setting-hint"><HardDrive size={13} /> Оставь системе не менее 4 GB.</div></section><section className="settings-card"><div className="setting-title"><div className="setting-icon"><Snowflake size={17} /></div><div><b>Снег в лаунчере</b><small>Можно включить или отключить в любой момент</small></div></div><button className="setting-toggle-row" onClick={() => setSnow((value) => !value)}><span>{snow ? 'Снег включён' : 'Снег выключен'}</span><i className={`switch ${snow ? 'on' : ''}`} /></button><div className="setting-hint">Снег влияет только на интерфейс лаунчера.</div></section><section className="settings-card wide"><div className="setting-title"><div className="setting-icon"><Monitor size={17} /></div><div><b>Игровые каталоги</b><small>Каждая сборка хранит моды, миры и настройки отдельно</small></div></div><div className="path-box">%APPDATA%\FiridaClient\instances <span>Отдельная папка для каждой сборки</span></div></section></div></section>}

      {page === 'settings' && <section className="content theme-page"><div className="theme-section-head"><div className="theme-section-icon"><Palette size={18} /></div><div><div className="eyebrow">ВНЕШНИЙ ВИД</div><h3>Выбери свою тему</h3><p>Изменения применяются сразу и сохраняются на этом компьютере.</p></div></div><div className="theme-grid" role="radiogroup" aria-label="Тема оформления">{themes.map((item) => <button key={item.id} className={`theme-card ${theme === item.id ? 'selected' : ''}`} role="radio" aria-checked={theme === item.id} onClick={() => setTheme(item.id)}><span className="theme-preview" style={{ background: item.swatch }}><i /><i /><i /></span><span className="theme-card-copy"><b>{item.name}</b><small>{item.caption}</small></span><span className="theme-check">{theme === item.id ? <Check size={14} /> : null}</span></button>)}</div>
        <div className="settings-extra-grid"><section className="settings-card"><div className="setting-title"><div className="setting-icon"><Sparkles size={17} /></div><div><b>Акцентный цвет</b><small>Цвет кнопок, переключателей и подсветки</small></div></div><div className="accent-presets">{accentPresets.map((color) => <button key={color} className={`accent-swatch ${accent.toLowerCase() === color ? 'selected' : ''}`} title={color} style={{ background: color }} onClick={() => setAccent(color)} />)}<label className="accent-picker" title="Выбрать любой цвет"><Palette size={15} /><input aria-label="Свой акцентный цвет" type="color" value={accent} onChange={(event) => setAccent(event.target.value)} /></label></div></section>
          <section className="settings-card"><div className="setting-title"><div className="setting-icon"><Sparkles size={17} /></div><div><b>Генератор никнеймов</b><small>Создать ник и сразу применить к игровому профилю</small></div></div><div className="nick-generator"><select aria-label="Стиль ника" value={nickStyle} onChange={(event) => setNickStyle(event.target.value)}><option value="short">Короткий</option><option value="fantasy">Фэнтези</option><option value="minimal">Минимализм</option></select><button className="outline-action" onClick={generateNick}><Sparkles size={14} /> Сгенерировать ник</button></div><div className="setting-hint">Текущий ник: <b>{nick}</b> · 3–16 символов</div></section>
          {theme === 'custom' && <section className="settings-card wide custom-theme-editor"><div className="setting-title"><div className="setting-icon"><Palette size={17} /></div><div><b>Параметры своей темы</b><small>Настройки применяются мгновенно и сохраняются локально</small></div></div><div className="custom-theme-fields"><label>ФОН <input type="color" value={customTheme.bg} onChange={(event) => setCustomTheme({ ...customTheme, bg: event.target.value })} /></label><label>ПАНЕЛИ И СТЕКЛО <input type="color" value={customTheme.panel} onChange={(event) => setCustomTheme({ ...customTheme, panel: event.target.value })} /></label><label>ТЕКСТ <input type="color" value={customTheme.text} onChange={(event) => setCustomTheme({ ...customTheme, text: event.target.value })} /></label><label>ПРОЗРАЧНОСТ <input type="range" min="35" max="100" value={Math.round(customTheme.opacity * 100)} onChange={(event) => setCustomTheme({ ...customTheme, opacity: Number(event.target.value) / 100 })} /><small>{Math.round(customTheme.opacity * 100)}%</small></label><label>РАЗМЫТИЕ <input type="range" min="0" max="32" value={customTheme.blur} onChange={(event) => setCustomTheme({ ...customTheme, blur: Number(event.target.value) })} /><small>{customTheme.blur}px</small></label></div></section>}</div>
      </section>}

      {page === 'about' && <section className="content subpage about-page"><div className="about-orbit" aria-hidden="true"><span /><span /><span /></div><div className="about-card"><div className="about-mark">F<span>.</span></div><div className="eyebrow">СОЗДАНО ДЛЯ ТВОЕЙ ИГРЫ</div><h2>Firida <em>Launcher</em></h2><p className="about-description">Один аккуратный дом для твоих версий, модов и миров Minecraft.</p><div className="about-meta"><div><small>АВТОР И РАЗРАБОТЧИК</small><b>Roman Kovalenko</b></div><div><small>ПРОЕКТ</small><b>Firida Client</b></div></div><button className="discord-button" onClick={openDiscord}><DiscordIcon /><span>Наш Discord</span><ArrowRight size={16} /></button><div className="about-foot"><Sparkles size={14} /> Сделано с вниманием к деталям.</div></div></section>}

      {page === 'account' && <section className="content subpage"><div className="page-head"><div><div className="eyebrow">ТВОЙ ПРОФИЛЬ</div><h2>Игровой <em>аккаунт</em></h2><p>Ник локального профиля Firida Client.</p></div></div><div className="settings-card account-card"><div className="account-avatar">{nick.slice(0, 1).toUpperCase()}</div><div className="account-fields"><label className="field-label" htmlFor="nickname">ИГРОВОЙ НИК</label><input id="nickname" className="nick-input" value={nick} maxLength="16" onChange={(event) => setNick(event.target.value.replace(/[^A-Za-z0-9_]/g, ''))} /><div className="setting-hint">3–16 символов · латинские буквы, цифры и подчёркивание</div><div className="offline-badge"><span className="status-dot" /> Локальный профиль</div><div className="auth-info">Для серверов, требующих лицензионный аккаунт, понадобится Microsoft-вход.</div><label className="skin-upload">{skin ? 'Заменить скин для превью' : 'Загрузить скин для превью'}<input type="file" accept="image/png" onChange={(event) => saveSkin(event.target.files?.[0])} /></label><div className="setting-hint">PNG до 1 МБ. Изображение хранится только на этом компьютере.</div></div></div></section>}
    </main>

    {showCreate && <div className="modal-scrim" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowCreate(false); }}><form className="create-modal" onSubmit={createBuild} noValidate><div className="modal-head"><div><div className="eyebrow">НОВЫЙ ПРОФИЛЬ</div><h3>Создать <em>сборку</em></h3></div><button type="button" className="icon-btn" onClick={() => setShowCreate(false)} aria-label="Закрыть"><X size={18} /></button></div><label className="field-label" htmlFor="build-name">НАЗВАНИЕ СБОРКИ</label><input id="build-name" className={`nick-input ${formNameError ? 'invalid' : ''}`} maxLength="32" placeholder="Например, Выживание с модами" value={form.name} onChange={(event) => { setForm({ ...form, name: event.target.value }); if (event.target.value.trim().length >= 2) setFormNameError(''); }} aria-invalid={Boolean(formNameError)} aria-describedby={formNameError ? 'build-name-error' : undefined} /><div className="form-error-slot">{formNameError && <span id="build-name-error" className="form-error" role="alert">{formNameError}</span>}</div><div className="form-row"><div><label className="field-label" htmlFor="build-version">ВЕРСИЯ MINECRAFT</label><select id="build-version" value={form.minecraftVersion} onChange={(event) => setForm({ ...form, minecraftVersion: event.target.value })}>{versions.map((version) => <option key={version}>{version}</option>)}</select></div><div><label className="field-label" htmlFor="build-loader">ЗАГРУЗЧИК</label><select id="build-loader" value={form.loader} onChange={(event) => setForm({ ...form, loader: event.target.value })}><option value="fabric">Fabric</option><option value="forge">Forge</option><option value="vanilla">Vanilla без модов</option></select></div></div><div className="loader-explain"><Sparkles size={15} /><span>Для разных загрузчиков и версий создай отдельные сборки. Моды не будут смешиваться.</span></div><button className="modal-submit" type="submit"><FilePlus2 size={16} /> Создать сборку <ArrowRight size={15} /></button></form></div>}

    {showNotes && <div className="modal-scrim" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowNotes(false); }}><div className="notes-modal"><div className="modal-head"><div><div className="eyebrow">FIRIDA CLIENT {releaseNotes?.version || ''}</div><h3>Что <em>нового</em></h3></div><button className="icon-btn" onClick={() => setShowNotes(false)} aria-label="Закрыть"><X size={18} /></button></div><p className="release-body">{releaseNotes?.body || 'Загружаю список изменений…'}</p>{update?.status === 'downloaded' && <button className="modal-submit" onClick={() => window.firida.installUpdate()}><ArrowDownToLine size={16} /> Установить и перезапустить</button>}</div></div>}

    {notice && <div className="toast"><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Закрыть"><X size={15} /></button></div>}
  </div>;
}
function versionKey(build) { return build ? `${build.id}:${build.minecraftVersion}:${build.loader}` : ''; }
createRoot(document.getElementById('root')).render(<App />);

