/* Home refer card: Three.js stock coins driven frame by frame from the card's timeline. Built, built like the referral program's wallet coin (coin3d.js):
   a reeded cylinder in the stock's own metal colour, a raised lip on each face and glossy enamel faces
   painted from the same vector logos (window.__logos). One canvas covers the stage; each coin is placed in
   CSS pixels from data-coins, floats on its own phase, and the hero coin flips through the stocks. */
import * as THREE from '/minted-playground/prototype/referral/vendor/three/three.module.min.js';
import { RoomEnvironment } from './RoomEnvironment.js';
import LOGOS from './logos.js';

const logos = LOGOS;
const ORDER = ['tsla', 'aapl', 'nvda', 'msft', 'amzn'];

const tint = k => { const m = logos[k].bg.match(/#[0-9a-f]{6}/gi); return m[1] || m[0]; };
const mix = (hex, to, a) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.substr(i, 2), 16) * (1 - a) + to * a).toString(16).padStart(2, '0')).join('');

const FACE = 512;
function paintBg(g, bg) {
  if (!bg.startsWith('radial-gradient')) return bg;
  const at = /at (\d+)% (\d+)%/.exec(bg) || [0, 50, 50];
  const cols = bg.match(/#[0-9a-f]{3,8}(\s+\d+%)?/gi) || ['#888'];
  const cx = FACE * at[1] / 100, cy = FACE * at[2] / 100, r = FACE * 0.46;
  const grad = g.createRadialGradient(cx, cy, 0, cx, cy, r * 1.5);
  cols.forEach((c, i) => { const [col, pct] = c.trim().split(/\s+/); grad.addColorStop(pct ? parseFloat(pct) / 100 : i / (cols.length - 1), col); });
  return grad;
}
const texCache = {};
/* gold face (user 2026-12-18): a polished gold disc with the stock's logo inlaid in silver-white, every colour of the
   logo flattened to one ink, so all five coins read as the same gold */
const GOLD_SCALE = { amzn: 1.4 };
// silver (user 2026-12-18): the same coin in polished silver, the logo inlaid in graphite
const METAL = {
  gold: { band: ['#fbeab0', '#e2bf63', '#c79a3c', '#f0d68a', '#b8892f'], sheen: ['rgba(255,248,220,.35)', 'rgba(255,240,200,0)', 'rgba(80,50,0,.25)'],
          ink: ['#ffffff', '#eef0f1', '#c3c8cc'], shadow: 'rgba(70,45,5,.55)', body: '#ebc260' },
  silver: { band: ['#fbfcfd', '#d7dce0', '#aeb5bb', '#eceff1', '#9ea5ab'], sheen: ['rgba(255,255,255,.4)', 'rgba(255,255,255,0)', 'rgba(20,28,34,.22)'],
          ink: ['#5b636a', '#3c4349', '#262b30'], shadow: 'rgba(255,255,255,.55)', body: '#d3d8dc' },
};
const metalOf = gold => METAL[gold === 'silver' ? 'silver' : 'gold'];
async function goldFaceTexture(k, gold = true) {
  const M = metalOf(gold), ck = (gold === 'silver' ? 's' : 'g') + k;
  if (texCache[ck]) return texCache[ck];
  const L = logos[k], c = document.createElement('canvas'); c.width = c.height = FACE;
  const g = c.getContext('2d'), m = FACE / 2;
  const band = g.createLinearGradient(0, 0, FACE, FACE);
  [0, .35, .6, .85, 1].forEach((o, i) => band.addColorStop(o, M.band[i]));
  g.fillStyle = band; g.beginPath(); g.arc(m, m, m, 0, Math.PI * 2); g.fill();
  const sh = g.createRadialGradient(m * .8, m * .7, FACE * .05, m, m, FACE * .5);
  sh.addColorStop(0, M.sheen[0]); sh.addColorStop(.7, M.sheen[1]); sh.addColorStop(1, M.sheen[2]);
  g.fillStyle = sh; g.beginPath(); g.arc(m, m, m, 0, Math.PI * 2); g.fill();
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18.1 18.1" width="${m}" height="${m}" fill="none">${L.p}</svg>`);
  await img.decode();
  const ink = document.createElement('canvas'); ink.width = ink.height = m; const ig = ink.getContext('2d');
  // silver-white logo (user 2026-12-18): every part of the logo, fills and strokes (Amazon's smile is a stroke), in one
  // silver ink, with a soft dark bronze shadow under it so it lifts off the gold like an inlay
  ig.drawImage(img, 0, 0, m, m); ig.globalCompositeOperation = 'source-in';
  const sv = ig.createLinearGradient(0, 0, m, m); sv.addColorStop(0, M.ink[0]); sv.addColorStop(.5, M.ink[1]); sv.addColorStop(1, M.ink[2]);
  ig.fillStyle = sv; ig.fillRect(0, 0, m, m);
  const shd = document.createElement('canvas'); shd.width = shd.height = m; const sg = shd.getContext('2d');
  sg.drawImage(ink, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = M.shadow; sg.fillRect(0, 0, m, m);
  const z = m * (GOLD_SCALE[k] || 1), o = (FACE - z) / 2;     // Amazon's mark sits small in its box: drawn larger to match the others
  g.save(); g.filter = 'blur(6px)'; g.drawImage(shd, o + 4, o + 7, z, z); g.restore();
  g.drawImage(ink, o, o, z, z);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return (texCache[ck] = t);
}
async function faceTexture(k) {
  if (texCache[k]) return texCache[k];
  const L = logos[k], c = document.createElement('canvas'); c.width = c.height = FACE;
  const g = c.getContext('2d'), m = FACE / 2, c0 = tint(k);
  const band = g.createLinearGradient(0, 0, FACE, FACE);
  band.addColorStop(0, mix(c0, 255, .45)); band.addColorStop(.45, mix(c0, 0, .22)); band.addColorStop(.75, mix(c0, 255, .25)); band.addColorStop(1, mix(c0, 0, .35));
  g.fillStyle = band; g.beginPath(); g.arc(m, m, m, 0, Math.PI * 2); g.fill();
  g.fillStyle = paintBg(g, L.bg); g.beginPath(); g.arc(m, m, FACE * 0.46, 0, Math.PI * 2); g.fill();
  const sh = g.createRadialGradient(m, m, FACE * 0.38, m, m, FACE * 0.46);
  sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.28)');
  g.fillStyle = sh; g.beginPath(); g.arc(m, m, FACE * 0.46, 0, Math.PI * 2); g.fill();
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18.1 18.1" width="${m}" height="${m}" fill="none">${L.p}</svg>`);
  await img.decode();
  g.drawImage(img, FACE / 4, FACE / 4, m, m);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return (texCache[k] = t);
}
function reedTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 8; const g = c.getContext('2d');
  for (let x = 0; x < 512; x += 4) { g.fillStyle = '#fff'; g.fillRect(x, 0, 2, 8); g.fillStyle = '#555'; g.fillRect(x + 2, 0, 2, 8); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1); return t;
}

const T = 0.21, reed = reedTexture();
const faceGeo = new THREE.CircleGeometry(1, 96), lipGeo = new THREE.TorusGeometry(0.955, 0.045, 16, 96), bodyGeo = new THREE.CylinderGeometry(1, 1, T, 96);
function makeCoin(k, gold) {
  const col = new THREE.Color(gold ? metalOf(gold).body : mix(tint(k), 0, .04)), mt = gold ? .95 : .55;
  const metal = new THREE.MeshStandardMaterial({ metalness: mt, roughness: gold ? .22 : 0.26, color: col });
  const edge = new THREE.MeshStandardMaterial({ metalness: mt, roughness: 0.32, bumpMap: reed, bumpScale: 1.2, color: col.clone().multiplyScalar(.92) });
  const enamel = () => gold ? new THREE.MeshStandardMaterial({ metalness: .6, roughness: .28, envMapIntensity: 1.1 })
    : new THREE.MeshPhysicalMaterial({ metalness: 0, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.25, envMapIntensity: 0.35 });
  const g = new THREE.Group();
  const body = new THREE.Mesh(bodyGeo, [edge, metal, metal]); body.rotation.x = Math.PI / 2; g.add(body);
  const lf = new THREE.Mesh(lipGeo, metal); lf.position.z = T / 2; g.add(lf);
  const lb = new THREE.Mesh(lipGeo, metal); lb.position.z = -T / 2; g.add(lb);
  const front = new THREE.Mesh(faceGeo, enamel()); front.position.z = T / 2 + .002; g.add(front);
  const back = new THREE.Mesh(faceGeo, enamel()); back.position.z = -T / 2 - .002; back.rotation.y = Math.PI; g.add(back);
  return { g, front, back, metal, edge };
}
const setFace = async (mesh, k, gold) => { mesh.material.map = await (gold ? goldFaceTexture(k, gold) : faceTexture(k)); mesh.material.needsUpdate = true; };


/* createCoins(host, W, H, specs): specs = [{k, back}] stock keys for the front and back faces.
   set(i, {x, y, d, rx, ry, rz, op}) places coin i in stage px (d = diameter); op 0 hides it. render() draws. */
export async function createCoins(host, W, H, specs, { gold = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(W, H);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.08;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-2, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffe2f5, 0.9); rim.position.set(3, -1, -2); scene.add(rim);
  const FOV = 30, DIST = 10, cam = new THREE.PerspectiveCamera(FOV, W / H, 0.1, 50); cam.position.z = DIST;
  const PX = H / (2 * DIST * Math.tan(FOV * Math.PI / 360));
  const coins = [];
  for (const s of specs) {
    const c = makeCoin(s.k, gold); await setFace(c.front, s.k, gold); await setFace(c.back, s.back || s.k, gold);
    c.g.visible = false; scene.add(c.g); coins.push(c);
  }
  host.appendChild(renderer.domElement);
  return {
    canvas: renderer.domElement,
    set(i, s) {
      const c = coins[i];
      if (!s || !(s.op > 0.01) || !(s.d > 0.5)) { c.g.visible = false; return; }
      c.g.visible = true;
      c.g.scale.setScalar(s.d / 2 / PX);
      c.g.position.set((s.x - W / 2) / PX, (H / 2 - s.y) / PX, s.z || 0);
      c.g.rotation.set(s.rx || 0, s.ry || 0, s.rz || 0);
    },
    /* addPodium({x, y, w}): a round two-tier pedestal in black-grey brushed metal, its top face centred at stage px
       (x, y) and w px wide, tilted towards the camera so the top shows as an ellipse; a bright bevel catches the light. */
    addPodium({ x, y, w }) {
      const dark = new THREE.MeshStandardMaterial({ color: 0x222528, metalness: 0.9, roughness: 0.3, envMapIntensity: 0.8 });
      const base = new THREE.MeshStandardMaterial({ color: 0x1a1c1e, metalness: 0.88, roughness: 0.4 });
      const top = new THREE.MeshStandardMaterial({ color: 0x1c1f22, metalness: 0.9, roughness: 0.42, envMapIntensity: 0.55 });
      const bevel = new THREE.MeshStandardMaterial({ color: 0x8a9096, metalness: 1, roughness: 0.16 });
      const g = new THREE.Group();
      const H1 = 0.34, H2 = 0.16;                                   // upper tier, lower step
      const t1 = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, H1, 96, 1, true), dark); t1.position.y = -H1 / 2; g.add(t1);
      const cap = new THREE.Mesh(new THREE.CircleGeometry(1, 96), top); cap.rotation.x = -Math.PI / 2; g.add(cap);
      const rimT = new THREE.Mesh(new THREE.TorusGeometry(1, 0.018, 12, 96), bevel); rimT.rotation.x = Math.PI / 2; g.add(rimT);
      const t2 = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.16, H2, 96), base); t2.position.y = -H1 - H2 / 2; g.add(t2);
      const rimB = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.014, 12, 96), bevel); rimB.rotation.x = Math.PI / 2; rimB.position.y = -H1; g.add(rimB);
      g.scale.setScalar(w / 2 / PX);
      g.position.set((x - W / 2) / PX, (H / 2 - y) / PX, -0.6);
      g.rotation.x = 0.3;                                          // tip the top towards the camera
      scene.add(g);
    },
    /* addSlab({x, y, w, h}): a dark rounded-edge block (after the gold-bar reference's plinth), its top edge at stage
       px y, centred on x, w px wide and h px tall, tipped so a sliver of its top shows; a soft highlight on the lip */
    addSlab({ x, y, w, h, ry = 0, rz = 0 }) {
      const sw = w / PX, sh = h / PX, sd = sw * .5;
      const body = new THREE.MeshStandardMaterial({ color: 0x121214, metalness: .35, roughness: .55, envMapIntensity: .3 });
      const lip = new THREE.MeshStandardMaterial({ color: 0x6e6a62, metalness: .9, roughness: .25 });
      const g = new THREE.Group();
      const fc = document.createElement('canvas'); fc.width = 4; fc.height = 128; const fg = fc.getContext('2d'), gr = fg.createLinearGradient(0, 0, 0, 128);
      gr.addColorStop(0, '#4a4a4e'); gr.addColorStop(.35, '#2a2a2d'); gr.addColorStop(1, '#0e0e0f'); fg.fillStyle = gr; fg.fillRect(0, 0, 4, 128);
      const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace;
      const face = new THREE.MeshStandardMaterial({ map: ft, metalness: .2, roughness: .6, envMapIntensity: .25 });     // front: lit at the top, falling to black
      const topM = new THREE.MeshStandardMaterial({ color: 0x2e2e31, metalness: .3, roughness: .5, envMapIntensity: .35 });
      const side = new THREE.MeshStandardMaterial({ color: 0x0c0c0d, metalness: .3, roughness: .6, envMapIntensity: .2 });
      const b = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, sd), [side, side, topM, side, face, side]); b.position.y = -sh / 2; g.add(b);
      const e = new THREE.Mesh(new THREE.BoxGeometry(sw * 1.002, sh * .025, sd * .04), lip); e.position.set(0, -sh * .0125, sd / 2); g.add(e);
      g.position.set((x - W / 2) / PX, (H / 2 - y) / PX, -sd / 2);
      g.rotation.set(.2, ry, rz);                    // turned the same way as the coin at rest
      scene.add(g);
    },
    render() { renderer.render(scene, cam); },
  };
}
