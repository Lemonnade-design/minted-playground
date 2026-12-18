/* Wallet card coin: one Three.js stock coin with real depth that flips to the next stock.
   A silver cylinder (reeded rim) with a raised lip on each side and glossy enamel faces
   painted from the same vector logos used elsewhere. Each flip is half a turn: the face
   turning toward you shows the next stock, and the face turning away is repainted with
   the stock after that while it is hidden. */
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

const host = document.getElementById('wl');
const logos = window.__logos;
const ORDER = ['tsla', 'aapl', 'nvda', 'msft', 'amzn'];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* each coin takes its stock's background colour (a gradient's middle stop) */
const tint = k => { const m = logos[k].bg.match(/#[0-9a-f]{6}/gi); return m[1] || m[0]; };
const mix = (hex, to, a) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.substr(i, 2), 16) * (1 - a) + to * a).toString(16).padStart(2, '0')).join('');

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
}

/* a face texture: silver band, coloured disc, logo at half the coin's width (like the 2D token) */
const FACE = +(host && host.dataset.px) > 100 ? 1024 : 512; // sharper faces for the big hero coin
function paintBg(g, bg) {
  const r = FACE * 0.46;
  if (bg.startsWith('radial-gradient')) {
    const at = /at (\d+)% (\d+)%/.exec(bg) || [0, 50, 50];
    const cols = bg.match(/#[0-9a-f]{3,8}(\s+\d+%)?/gi) || ['#888'];
    const cx = FACE * at[1] / 100, cy = FACE * at[2] / 100;
    const grad = g.createRadialGradient(cx, cy, 0, cx, cy, r * 1.5);
    cols.forEach((c, i) => {
      const [col, pct] = c.trim().split(/\s+/);
      grad.addColorStop(pct ? parseFloat(pct) / 100 : i / (cols.length - 1), col);
    });
    return grad;
  }
  return bg;
}
async function faceTexture(k) {
  const L = logos[k];
  const c = document.createElement('canvas'); c.width = c.height = FACE;
  const g = c.getContext('2d');
  const m = FACE / 2;
  // silver band (the raised lip mesh sits on top of its outer part)
  const band = g.createLinearGradient(0, 0, FACE, FACE);
  const c0 = tint(k); // the band is the stock's own colour, lit from the top left
  band.addColorStop(0, mix(c0, 255, .45)); band.addColorStop(.45, mix(c0, 0, .22)); band.addColorStop(.75, mix(c0, 255, .25)); band.addColorStop(1, mix(c0, 0, .35));
  g.fillStyle = band; g.beginPath(); g.arc(m, m, m, 0, Math.PI * 2); g.fill();
  // coloured disc with a soft inner shadow at its edge
  g.fillStyle = paintBg(g, L.bg); g.beginPath(); g.arc(m, m, FACE * 0.46, 0, Math.PI * 2); g.fill();
  const sh = g.createRadialGradient(m, m, FACE * 0.38, m, m, FACE * 0.46);
  sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.28)');
  g.fillStyle = sh; g.beginPath(); g.arc(m, m, FACE * 0.46, 0, Math.PI * 2); g.fill();
  // logo
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18.1 18.1" width="${FACE / 2}" height="${FACE / 2}" fill="none">${L.p}</svg>`;
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  g.drawImage(img, FACE / 4, FACE / 4, FACE / 2, FACE / 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/* reeded rim: fine vertical ridges as a bump map */
function reedTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 8;
  const g = c.getContext('2d');
  for (let x = 0; x < 512; x += 4) { g.fillStyle = '#fff'; g.fillRect(x, 0, 2, 8); g.fillStyle = '#555'; g.fillRect(x + 2, 0, 2, 8); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

async function start() {
  if (!host || !logos || !webglOK()) return; // keep the flat token already in the card

  const SIZE = +(new URLSearchParams(location.search).get('coinpx')) || +host.dataset.px || 44; // css px; the coin itself is ~32px across (?coinpx= to inspect it large)
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 3));
  renderer.setSize(SIZE, SIZE);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-2, 3, 4); scene.add(key);
  const rimLight = new THREE.DirectionalLight(0x9df5c8, 0.8); rimLight.position.set(3, -1, -2); scene.add(rimLight);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
  camera.position.set(0, 0, 5.2);

  const T = 0.21; // coin thickness (radius 1)
  const silver = new THREE.MeshStandardMaterial({ metalness: 0.55, roughness: 0.26 }); // body and lip, tinted per stock below
  const reed = reedTexture(); reed.repeat.set(3, 1);
  const edge = new THREE.MeshStandardMaterial({ metalness: 0.55, roughness: 0.32, bumpMap: reed, bumpScale: 1.2 });

  const coin = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, T, 96, 1, false), [edge, silver, silver]);
  body.rotation.x = Math.PI / 2; // caps face the camera
  coin.add(body);

  // raised lip on each face
  const lipGeo = new THREE.TorusGeometry(0.955, 0.045, 16, 96);
  const lipF = new THREE.Mesh(lipGeo, silver); lipF.position.z = T / 2; coin.add(lipF);
  const lipB = new THREE.Mesh(lipGeo, silver); lipB.position.z = -T / 2; coin.add(lipB);

  // enamel faces
  const faceGeo = new THREE.CircleGeometry(1, 96);
  const enamel = () => new THREE.MeshPhysicalMaterial({ metalness: 0, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.25, envMapIntensity: 0.35 });
  const front = new THREE.Mesh(faceGeo, enamel()); front.position.z = T / 2 + 0.002; coin.add(front);
  const back = new THREE.Mesh(faceGeo, enamel()); back.position.z = -T / 2 - 0.002; back.rotation.y = Math.PI; coin.add(back);
  scene.add(coin);

  const tex = {};
  const getTex = async k => (tex[k] ||= await faceTexture(k));
  const setFace = async (mesh, k) => { mesh.material.map = await getTex(k); mesh.material.needsUpdate = true; };

  const cols = ORDER.map(k => { const c = new THREE.Color(mix(tint(k), 0, .04)); return c; });
  let turn = 0; // half-turns completed; even = front faces you
  await setFace(front, ORDER[0]);
  await setFace(back, ORDER[1]);
  ORDER.forEach(getTex); // warm the rest

  host.innerHTML = '';
  host.appendChild(renderer.domElement);
  host.classList.add('three');

  const FLIP = 900, HOLD = 1900;
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  let flipStart = performance.now() + HOLD;
  let visible = true;

  function frame(now) {
    let p = 0;
    if (!reduce && now >= flipStart) {
      p = Math.min(1, (now - flipStart) / FLIP);
      if (p === 1) {
        turn++;
        // the face now turned away gets the stock after next
        const hidden = turn % 2 ? front : back;
        setFace(hidden, ORDER[(turn + 1) % ORDER.length]);
        flipStart = now + HOLD;
        p = 0;
      }
    }
    const e = ease(p);
    // the metal changes to the next stock's colour as the coin turns edge-on
    const ca = cols[turn % ORDER.length], cb = cols[(turn + 1) % ORDER.length];
    const sw = Math.min(1, Math.max(0, (e - 0.4) / 0.2)); // switch while the coin is edge-on
    silver.color.copy(ca).lerp(cb, sw * sw * (3 - 2 * sw)); edge.color.copy(silver.color).multiplyScalar(0.92);
    const t = now / 1000;
    const sway = reduce ? 0 : Math.sin(t * 1.3) * 0.16;
    coin.rotation.y = 0.3 + (turn + e) * Math.PI + sway; // rests slightly turned so the rim shows
    coin.rotation.x = -0.22 + (reduce ? 0 : Math.sin(t * 0.9) * 0.05) - Math.sin(p * Math.PI) * 0.35; // tips back mid-flip to show the rim
    coin.position.y = Math.sin(p * Math.PI) * 0.12; // small hop
    renderer.render(scene, camera);
    if (visible) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // only animate while the card is on screen
  new IntersectionObserver(([en]) => {
    const was = visible; visible = en.isIntersecting && !document.hidden;
    if (visible && !was) requestAnimationFrame(frame);
  }).observe(host);
  document.addEventListener('visibilitychange', () => {
    const was = visible; visible = !document.hidden;
    if (visible && !was) requestAnimationFrame(frame);
  });
}

start().catch(err => console.warn('coin3d:', err));
