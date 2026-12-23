/* Empty-state loop for Portfolio and Mint Coins (Three.js).
   1. The invite envelope opens and an "Invite friends" letter with a fist bump comes all the way out.
   2. The flap closes behind it. The letter swoops down in front and covers the envelope, which slips away behind it.
   3. The letter turns edge-on and lands as a Mint Coin (the same metal coin as the home screen).
   4. The coin flips to a US stock, its metal taking the stock's colour (a different stock each loop).
   5. Then it all plays back: coin to letter, the envelope returns, the letter goes home and the flap shuts. */
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

const logos = window.__logos;
const KEYS = ['tsla', 'aapl', 'nvda', 'msft', 'amzn'];
const MARK = 'M13.2 2.5V13A4 4 0 1 1 9.2 9H21.5';
const W = 300, H = 272, CYCLE = 8.6;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FONT = getComputedStyle(document.body).fontFamily || 'sans-serif';
const PI = Math.PI;

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
}

/* ---------- textures ---------- */
const tint = k => { const m = logos[k].bg.match(/#[0-9a-f]{6}/gi); return m[1] || m[0]; };
const mix = (hex, to, a) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.substr(i, 2), 16) * (1 - a) + to * a).toString(16).padStart(2, '0')).join('');
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, aniso = 8) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; }
function disc(g, x, y, r, fill) { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, PI * 2); g.fill(); }
function paintBg(g, bg, F) {
  if (!bg.startsWith('radial-gradient')) return bg;
  const at = /at (\d+)% (\d+)%/.exec(bg) || [0, 50, 50];
  const cols = bg.match(/#[0-9a-f]{3,8}(\s+\d+%)?/gi) || ['#888'];
  const grad = g.createRadialGradient(F * at[1] / 100, F * at[2] / 100, 0, F * at[1] / 100, F * at[2] / 100, F * 0.69);
  cols.forEach((c, i) => { const [col, pct] = c.trim().split(/\s+/); grad.addColorStop(pct ? parseFloat(pct) / 100 : i / (cols.length - 1), col); });
  return grad;
}
const F = 512;
/* the stock face, painted the same way as the home screen coin */
async function stockTex(k) {
  const [c, g] = canvas(F, F), m = F / 2, c0 = tint(k);
  const band = g.createLinearGradient(0, 0, F, F);
  band.addColorStop(0, mix(c0, 255, .45)); band.addColorStop(.45, mix(c0, 0, .22)); band.addColorStop(.75, mix(c0, 255, .25)); band.addColorStop(1, mix(c0, 0, .35));
  disc(g, m, m, m, band);
  disc(g, m, m, F * 0.46, paintBg(g, logos[k].bg, F));
  const sh = g.createRadialGradient(m, m, F * 0.38, m, m, F * 0.46); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.28)');
  disc(g, m, m, F * 0.46, sh);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18.1 18.1" width="${F / 2}" height="${F / 2}" fill="none">${logos[k].p}</svg>`;
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
  g.drawImage(img, F / 4, F / 4, F / 2, F / 2);
  return tex(c);
}
/* the Mint face: brushed silver with the Minted mark pressed in */
function mintTex() {
  const [c, g] = canvas(F, F), m = F / 2;
  const band = g.createLinearGradient(0, 0, F, F);
  band.addColorStop(0, '#f4f4f4'); band.addColorStop(.45, '#a9aaa8'); band.addColorStop(.75, '#e6e6e6'); band.addColorStop(1, '#8e8f8d');
  disc(g, m, m, m, band);
  const plate = g.createRadialGradient(m * 0.7, m * 0.6, 0, m, m, F * 0.5);
  plate.addColorStop(0, '#f1f1f0'); plate.addColorStop(.6, '#cfd0ce'); plate.addColorStop(1, '#b3b4b2');
  disc(g, m, m, F * 0.46, plate);
  const sh = g.createRadialGradient(m, m, F * 0.38, m, m, F * 0.46); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.22)');
  disc(g, m, m, F * 0.46, sh);
  const S = F * 0.42;
  const mark = (dx, dy, col) => { g.save(); g.translate(m - S / 2 + dx, m - S / 2 + dy); g.scale(S / 24, S / 24); g.strokeStyle = col; g.lineWidth = 1.6; g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeRect(2.5, 2.5, 19, 19); g.stroke(new Path2D(MARK)); g.restore(); };
  mark(3, 3, 'rgba(255,255,255,.85)'); mark(0, 0, '#5b5c5a');
  return tex(c);
}
function reedTex() {
  const [c, g] = canvas(512, 8);
  for (let x = 0; x < 512; x += 4) { g.fillStyle = '#fff'; g.fillRect(x, 0, 2, 8); g.fillStyle = '#555'; g.fillRect(x + 2, 0, 2, 8); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1); return t;
}
/* the letter: fist bump over "Invite friends" */
async function letterTex() {
  const LW = 780, LH = 540, [c, g] = canvas(LW, LH);
  g.fillStyle = '#f5f5f3'; g.fillRect(0, 0, LW, LH);
  g.fillStyle = '#0f9958'; g.fillRect(0, LH - 18, LW, 18);
  try {
    const img = new Image(); img.src = 'img/fist-bump.png?v=1'; await img.decode();
    const h = 300, w = h * img.naturalWidth / img.naturalHeight, ww = Math.min(w, LW - 80), hh = ww * img.naturalHeight / img.naturalWidth;
    g.drawImage(img, (LW - ww) / 2, 40 + (300 - hh) / 2, ww, hh);
  } catch (e) {
    g.font = `200px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🤜🤛', LW / 2, 190);
  }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#121212'; g.font = `800 74px ${FONT}`; g.fillText('Invite friends', LW / 2, 418);
  const t = tex(c);
  return t;
}

/* ---------- scene ---------- */
function rr(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
function poly(pts) { const s = new THREE.Shape(); s.moveTo(...pts[0]); pts.slice(1).forEach(p => s.lineTo(...p)); s.closePath(); return s; }
const paper = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0, envMapIntensity: 0.7, ...extra });

const LW = 2.6, LH = 1.8, ENV_Y = -0.85, OUT_Y = 2.12, OUT_Z = 1.3, COVER_K = 1.22;
let R = null; // one renderer, moved into whichever empty state is showing

function build() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(W, H);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(-2, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9df5c8, 0.8); rim.position.set(3, -1, -2); scene.add(rim);
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 50); camera.position.set(0, 0, 10);

  const root = new THREE.Group(); root.rotation.x = 0.12; scene.add(root);

  /* envelope */
  const env = new THREE.Group(); env.position.y = ENV_Y; root.add(env);
  const back = new THREE.Mesh(new THREE.ExtrudeGeometry(rr(3.2, 2.1, 0.16), { depth: 0.07, bevelEnabled: false }), [paper('#0a6b3d'), paper('#0c7a46')]);
  back.position.z = -0.1; env.add(back);
  const pocket = (pts, col, z) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(poly(pts)), paper(col, { side: THREE.DoubleSide })); m.position.z = z; env.add(m); };
  pocket([[-1.6, 0.56], [-0.04, -0.3], [-1.6, -0.9], [-1.44, -1.05]], '#14ad68', 0.03);
  pocket([[1.6, 0.56], [0.04, -0.3], [1.44, -1.05], [1.6, -0.9]], '#0d8a4f', 0.032);
  pocket([[-1.44, -1.05], [0, 0.05], [1.44, -1.05]], '#5ec092', 0.034);
  pocket([[-1.4, -1.05], [0, -0.0], [1.4, -1.05]], '#0f9958', 0.036);
  const hinge = new THREE.Group(); hinge.position.set(0, 1.05, 0.06); env.add(hinge);
  const flapPts = [[-1.6, 0], [1.6, 0], [0.12, -1.16], [-0.12, -1.16]];
  const flapRim = new THREE.Mesh(new THREE.ShapeGeometry(poly([[-1.6, 0], [1.6, 0], [0.14, -1.21], [-0.14, -1.21]])), paper('#5ec092')); flapRim.position.z = -0.002; hinge.add(flapRim);
  hinge.add(new THREE.Mesh(new THREE.ShapeGeometry(poly(flapPts)), paper('#13a463')));
  hinge.add(new THREE.Mesh(new THREE.ShapeGeometry(poly(flapPts)), paper('#0c7a46', { side: THREE.BackSide })));
  const silverSeal = new THREE.MeshStandardMaterial({ color: '#d6d7d5', metalness: 0.55, roughness: 0.28 });
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 48), silverSeal);
  seal.rotation.x = PI / 2; seal.position.set(0, -1.02, 0.035); hinge.add(seal);
  const sealFace = new THREE.Mesh(new THREE.CircleGeometry(0.2, 48), new THREE.MeshStandardMaterial({ map: mintTex(), metalness: 0.2, roughness: 0.4 }));
  sealFace.position.set(0, -1.02, 0.067); hinge.add(sealFace);

  /* letter (lives in root so it can leave the envelope) */
  const letter = new THREE.Group(); root.add(letter);
  const lgeo = new THREE.ExtrudeGeometry(rr(LW, LH, 0.12), { depth: 0.025, bevelEnabled: false });
  lgeo.translate(0, 0, -0.0125);
  const lface = paper('#ffffff', { roughness: 0.7 });
  const lmesh = new THREE.Mesh(lgeo, [lface, paper('#e6e6e3')]); letter.add(lmesh);
  letterTex().then(t => { t.repeat.set(1 / LW, 1 / LH); t.offset.set(0.5, 0.5); lface.map = t; lface.needsUpdate = true; });

  /* coin, built like the home screen coin */
  const coin = new THREE.Group(); root.add(coin);
  const CT = 0.24, CR = 1.12;
  const metal = new THREE.MeshStandardMaterial({ color: '#d0d1cf', metalness: 0.55, roughness: 0.26 });
  const edge = new THREE.MeshStandardMaterial({ color: '#c0c1bf', metalness: 0.55, roughness: 0.32, bumpMap: reedTex(), bumpScale: 1.2 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(CR, CR, CT, 96), [edge, metal, metal]); body.rotation.x = PI / 2; coin.add(body);
  const lipGeo = new THREE.TorusGeometry(CR * 0.955, CR * 0.045, 16, 96);
  const lipF = new THREE.Mesh(lipGeo, metal); lipF.position.z = CT / 2; coin.add(lipF);
  const lipB = new THREE.Mesh(lipGeo, metal); lipB.position.z = -CT / 2; coin.add(lipB);
  const faceGeo = new THREE.CircleGeometry(CR, 96);
  const enamel = map => new THREE.MeshPhysicalMaterial({ map, metalness: 0, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.25, envMapIntensity: 0.35 });
  const mintFace = new THREE.MeshStandardMaterial({ map: mintTex(), metalness: 0.35, roughness: 0.35 });
  const front = new THREE.Mesh(faceGeo, mintFace); front.position.z = CT / 2 + 0.002; coin.add(front);
  const backMat = enamel(null);
  const backF = new THREE.Mesh(faceGeo, backMat); backF.position.z = -CT / 2 - 0.002; backF.rotation.y = PI; coin.add(backF);

  const stocks = {};
  KEYS.forEach(k => stockTex(k).then(t => { stocks[k] = t; }).catch(() => {}));
  return { renderer, scene, camera, root, env, hinge, letter, coin, metal, edge, backMat, stocks, raf: 0, last: null, col: new THREE.Color('#d0d1cf') };
}

/* ---------- timeline ---------- */
const clamp = x => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, x) => a + (b - a) * x;
const inC = x => x * x * x, outC = x => 1 - Math.pow(1 - x, 3);
const inOut = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const outBack = x => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const SILVER = new THREE.Color('#d0d1cf');

function pose(S, t, T) {
  const { env, hinge, letter, coin, root } = S;
  const coinOn = t >= 3.05 && t < 6.35;
  // gentle float; a little more sway on the coin so its rim catches the light
  root.position.y = Math.sin(T * 2.0) * 0.05;
  root.rotation.y = Math.sin(T * 1.1) * (coinOn ? 0.22 : 0.1);

  // flap: opens, closes behind the letter, opens again to take it back, shuts
  const flap = t < 2.4 ? inOut(span(t, 0.3, 0.7)) - inOut(span(t, 1.5, 1.9)) : inOut(span(t, 7.0, 7.3)) - inOut(span(t, 7.95, 8.3));
  hinge.rotation.x = -PI * flap; hinge.position.z = flap > 0.92 ? -0.05 : 0.06;

  // letter path: inside -> out on top -> covering the envelope -> (coin) -> covering -> out on top -> inside
  let ly = -0.1, lz = 0, lk = 1, lry = 0, ltilt = 0;
  if (t < 2.4) { ly = lerp(-0.1, OUT_Y, outBack(span(t, 0.7, 1.3))); lz = OUT_Z * inOut(span(t, 1.2, 1.5)); }
  else if (t < 3.05) { const d = inOut(span(t, 2.4, 2.8)); ly = lerp(OUT_Y, 0.05, d); lz = lerp(OUT_Z, 0.55, d); lk = lerp(1, COVER_K, d); ltilt = Math.sin(PI * d) * 0.25; lry = (PI / 2) * inC(span(t, 2.8, 3.05)); }
  else if (t < 6.75) { ly = 0.05; lz = 0.55; lk = COVER_K; lry = -PI / 2 + (PI / 2) * outBack(span(t, 6.35, 6.65)); }
  else if (t < 7.5) { const d = inOut(span(t, 6.75, 7.15)); ly = lerp(0.05, OUT_Y, d); lz = lerp(0.55, OUT_Z, d) * (1 - inOut(span(t, 7.3, 7.5))); lk = lerp(COVER_K, 1, d); ltilt = -Math.sin(PI * d) * 0.2; }
  else { ly = lerp(OUT_Y, -0.1, inC(span(t, 7.5, 7.9))); }
  letter.position.set(0, ENV_Y + ly, lz); letter.scale.setScalar(lk); letter.rotation.set(ltilt, lry, 0);
  const home = (t < 0.7 && flap < 0.05) || (t > 7.9 && flap < 0.95);
  letter.visible = !coinOn && !(home && flap < 0.6) && !(t < 0.35);

  // the envelope slips away while the letter covers it, and comes back the same way
  env.visible = !(t >= 2.8 && t < 6.35);
  const ek = t < 2.8 ? 1 - 0.12 * inC(span(t, 2.55, 2.8)) : 1;
  env.scale.setScalar(ek);

  // coin: lands Mint side up, flips to the stock, turns edge-on into the letter
  coin.visible = coinOn;
  coin.position.set(0, ENV_Y + 0.35, 0.3);
  let cy = -PI / 2 + (PI / 2) * outBack(span(t, 3.05, 3.45)), hop = 0;
  if (t >= 4.1) { const p = span(t, 4.1, 4.9), e = inOut(p); cy = 3 * PI * e; hop = Math.sin(PI * p); }
  if (t >= 6.1) cy = 3 * PI + (PI / 2) * inC(span(t, 6.1, 6.35));
  coin.rotation.set(-0.18 - hop * 0.35, cy + 0.25, 0);
  coin.position.y += hop * 0.18;
  const pop = Math.sin(PI * span(t, 4.85, 5.15)) * 0.06; coin.scale.setScalar(1 + pop);
  // the metal takes the stock's colour as the coin turns
  const sw = t >= 4.1 ? clamp((inOut(span(t, 4.1, 4.9)) - 0.35) / 0.3) : 0;
  S.metal.color.copy(SILVER).lerp(S.col, sw * sw * (3 - 2 * sw)); S.edge.color.copy(S.metal.color).multiplyScalar(0.92);
}

function frame(S, now) {
  if (S.t0 == null) S.t0 = now;
  const T = (now - S.t0) / 1000, cyc = Math.floor(T / CYCLE), t = T - cyc * CYCLE;
  if (cyc !== S.cyc) { S.cyc = cyc; nextStock(S); S.burst = false; }
  if (!S.burst && t >= 4.88) { S.burst = true; burst(S); }
  pose(S, t, T);
  S.renderer.render(S.scene, S.camera);
  S.raf = requestAnimationFrame(n => frame(S, n));
}
function nextStock(S) {
  const ready = KEYS.filter(k => S.stocks[k] && k !== S.last);
  const k = ready.length ? ready[Math.floor(Math.random() * ready.length)] : null;
  if (!k) return; S.last = k; S.backMat.map = S.stocks[k]; S.backMat.needsUpdate = true;
  S.col.set(mix(tint(k), 0, 0.04));
}
function burst(S) {
  if (typeof window.esBurst !== 'function' || !S.host) return;
  const v = new THREE.Vector3(0, 1.12, 0); S.coin.localToWorld(v); v.project(S.camera);
  window.esBurst(S.host, (v.x + 1) / 2 * W, (1 - v.y) / 2 * H + 2);
}

function stop() { if (R && R.raf) { cancelAnimationFrame(R.raf); R.raf = 0; } }
function play(stage) {
  if (!webglOK()) return false;
  if (!R) R = build();
  stop();
  let host = stage.querySelector('.inv');
  if (!host) {
    const sp = 'img/ill/coins-empty-s';
    stage.innerHTML = `<div class="inv"><i class="inv-glow"></i><i class="inv-floor"></i>
      <img class="sp" src="${sp}0.png?v=1" alt="" style="left:40px;top:70px;width:20px">
      <img class="sp b" src="${sp}1.png?v=1" alt="" style="left:244px;top:40px;width:16px">
      <img class="sp c" src="${sp}2.png?v=1" alt="" style="left:256px;top:150px;width:18px"></div>`;
    host = stage.querySelector('.inv');
  }
  host.appendChild(R.renderer.domElement); R.host = host;
  R.t0 = null; R.cyc = -1;
  if (reduce) { nextStock(R); setTimeout(() => { pose(R, 2.0, 0); R.renderer.render(R.scene, R.camera); }, 300); return true; }
  R.raf = requestAnimationFrame(n => frame(R, n));
  return true;
}

window.Invite3D = { play, stop };
if (typeof window.esStart === 'function') window.esStart();
