import screenshotPng from './firida-screen-home.png?url';

document.querySelectorAll('[data-site-screenshot]').forEach(image => {
  image.src = screenshotPng;
});

const palettes = [
  { accent: '#c9f27a', rgb: '201,242,122' },
  { accent: '#91dcca', rgb: '145,220,202' },
  { accent: '#b9a4ff', rgb: '185,164,255' },
  { accent: '#f2c477', rgb: '242,196,119' },
  { accent: '#f49fb0', rgb: '244,159,176' }
];
let paletteIndex = 0;
try {
  const saved = localStorage.getItem('firida-site-palette');
  if (saved !== null && Number.isInteger(Number(saved))) paletteIndex = Math.max(0, Math.min(palettes.length - 1, Number(saved)));
} catch {}
function applyPalette(index) {
  const palette = palettes[index];
  document.documentElement.style.setProperty('--accent', palette.accent);
  document.documentElement.style.setProperty('--accent-rgb', palette.rgb);
  document.querySelector('.appearance-button')?.setAttribute('aria-label', `Изменить акцент сайта. Выбран вариант ${index + 1} из ${palettes.length}`);
  try { localStorage.setItem('firida-site-palette', String(index)); } catch {}
}
applyPalette(paletteIndex);
document.querySelector('#appearance-button')?.addEventListener('click', () => { paletteIndex = (paletteIndex + 1) % palettes.length; applyPalette(paletteIndex); });

const menuButton = document.querySelector('#menu-button');
const nav = document.querySelector('#nav-links');
menuButton?.addEventListener('click', () => {
  const open = nav?.classList.toggle('open') ?? false;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Открыть меню');
}));

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .13, rootMargin: '0px 0px -25px 0px' });
  revealItems.forEach(item => observer.observe(item));
} else revealItems.forEach(item => item.classList.add('is-visible'));

const orbitStage = document.querySelector('.orbit-stage');
if (orbitStage && window.matchMedia('(pointer:fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  orbitStage.addEventListener('pointermove', event => {
    const rect = orbitStage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    orbitStage.style.setProperty('--pointer-x', `${x * 12}px`);
    orbitStage.style.setProperty('--pointer-y', `${y * 9}px`);
    orbitStage.querySelector('.atom-core').style.translate = `${x * 7}px ${y * 7}px`;
  });
  orbitStage.addEventListener('pointerleave', () => {
    orbitStage.querySelector('.atom-core').style.translate = '';
  });
}

