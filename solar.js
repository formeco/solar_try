const PAGES = [
  { href: 'index.html',      label: 'Accueil' },
  { href: 'angles.html',     label: 'Angles optimaux' },
  { href: 'abaque.html',     label: 'Abaque horaire' },
  { href: 'production.html', label: 'Production W / Wh' },
];

const LAT = 43.6, LR = LAT * Math.PI / 180, LON = -0.992;
const TILT = 30, EFF = 0.75, IRRAD0 = 1000;
const P45 = 45, P110 = 110, PTOT = 155;
const GMT0_H = Array.from({ length: 14 }, (_, i) => i + 6);

const DATES = [
  ["1 jan",1,1,false],["15 jan",1,15,false],
  ["1 fév",2,1,false],["15 fév",2,15,false],
  ["1 mar",3,1,false],["15 mar",3,15,false],
  ["1 avr",4,1,true], ["15 avr",4,15,true],
  ["1 mai",5,1,true], ["15 mai",5,15,true],
  ["1 jun",6,1,true], ["15 jun",6,15,true],
  ["1 jul",7,1,true], ["15 jul",7,15,true],
  ["1 aoû",8,1,true], ["15 aoû",8,15,true],
  ["1 sep",9,1,true], ["15 sep",9,15,true],
  ["1 oct",10,1,true],["15 oct",10,15,true],
  ["1 nov",11,1,false],["15 nov",11,15,false],
  ["1 déc",12,1,false],["15 déc",12,15,false],
];

function doy(m, d) {
  return [0,31,59,90,120,151,181,212,243,273,304,334][m-1] + d;
}
function decl(n) {
  return 23.45 * Math.sin(Math.PI / 180 * (360 / 365 * (n - 81)));
}
function sunPos(n, h) {
  const dr = Math.PI / 180 * decl(n);
  const noon = 12 - (LON / 15);
  const ha = Math.PI / 180 * ((h - noon) * 15);
  const sinE = Math.sin(LR)*Math.sin(dr) + Math.cos(LR)*Math.cos(dr)*Math.cos(ha);
  const elev = Math.asin(Math.max(-1, Math.min(1, sinE))) * 180 / Math.PI;
  const cosA = (Math.sin(dr) - Math.sin(LR)*sinE) / (Math.cos(LR)*Math.cos(Math.PI/180*Math.max(0.01,elev)) + 1e-9);
  let az = Math.acos(Math.max(-1, Math.min(1, cosA))) * 180 / Math.PI;
  if (ha > 0) az = 360 - az;
  return [elev, az];
}
function irrOnPanel(elev, azSun, azPanel) {
  if (elev <= 0) return 0;
  const Gh = IRRAD0 * Math.sin(Math.PI / 180 * elev);
  const tr = Math.PI / 180 * TILT;
  const ad = Math.PI / 180 * (azSun - azPanel);
  const cosI = Math.sin(Math.PI/180*elev)*Math.cos(tr) + Math.cos(Math.PI/180*elev)*Math.sin(tr)*Math.cos(ad);
  return Math.max(0, IRRAD0 * Math.max(0, cosI) + 0.15 * Gh);
}
function pwr(ir, pwc) { return (ir / IRRAD0) * pwc * EFF; }

const SUN_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
  <circle cx="12" cy="12" r="4"/>
  <line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/>
  <line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/>
  <line x1="4.22" y1="4.22" x2="6.34" y2="6.34"/><line x1="17.66" y1="17.66" x2="19.78" y2="19.78"/>
  <line x1="19.78" y1="4.22" x2="17.66" y2="6.34"/><line x1="6.34" y1="17.66" x2="4.22" y2="19.78"/>
</svg>`;

function buildNav(currentPage) {
  const nav = document.getElementById('main-nav');
  if (!nav) return;
  nav.innerHTML = `
    <a href="index.html" class="nav-brand">
      <span class="sun-icon">${SUN_SVG}</span>
      Solaire&nbsp;<span>43.6°N</span>
    </a>
    <div class="nav-links">
      ${PAGES.map(p => `<a href="${p.href}" class="${p.href===currentPage?'active':''}">${p.label}</a>`).join('')}
    </div>
    <span class="nav-tag">Est · 30° · 75%</span>
  `;
}

function heatColor(v, vmax) {
  if (v <= 0) return ['rgba(255,255,255,.02)', 'rgba(255,255,255,.15)'];
  const t = Math.min(1, v / vmax);
  if (t < 0.10) return ['rgba(34,211,238,.08)',  'rgba(34,211,238,.4)'];
  if (t < 0.25) return ['rgba(34,211,238,.18)',  'rgba(34,211,238,.7)'];
  if (t < 0.45) return ['rgba(34,211,238,.32)',  '#22d3ee'];
  if (t < 0.65) return ['rgba(14,165,233,.55)',  '#e8f8ff'];
  if (t < 0.82) return ['rgba(14,165,233,.8)',   '#ffffff'];
  return                ['#22d3ee',              '#070b12'];
}
