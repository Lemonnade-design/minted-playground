/* Hero coin arc: the five stock coins glide along a curved path, the middle one facing you
   and the ones to the sides turning away, dipping and shrinking into the distance.
   Same silver coin as coin3d.js (reeded rim, raised lip, enamel faces painted from the
   vector logos). It drifts on its own; a sideways swipe spins it and it eases back to its
   own pace. The flat token in #wl stays as the fallback until this is ready. */
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

const hero = document.querySelector('.coinhero');
const host = document.getElementById('arc');
const logos = window.__logos;
const ORDER = ['tsla', 'aapl', 'nvda', 'msft', 'amzn'];
const N = 10;               // two rounds of the five stocks, so the visible run never repeats a logo
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* the path, in slots from the middle (s = 0 faces you) */
const XS = 2.25;             // sideways step per slot
const RISE = 0.3;           // how far the sides lift (the path curves up, the middle coin lowest)
const BACK = 0.5;          // how far the sides recede
const FADE_IN = 2.55, FADE_OUT = 3.25; // coins shrink away past here
const SPEED = 0.2;          // slots per second when left alone

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
}

const FACE = 512;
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
  const band = g.createLinearGradient(0, 0, FACE, FACE);
  band.addColorStop(0, '#f2f5f3'); band.addColorStop(.45, '#a9b3ad'); band.addColorStop(.75, '#e3e8e5'); band.addColorStop(1, '#8e9993');
  g.fillStyle = band; g.beginPath(); g.arc(m, m, m, 0, Math.PI * 2); g.fill();
  g.fillStyle = paintBg(g, L.bg); g.beginPath(); g.arc(m, m, FACE * 0.46, 0, Math.PI * 2); g.fill();
  const sh = g.createRadialGradient(m, m, FACE * 0.38, m, m, FACE * 0.46);
  sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.28)');
  g.fillStyle = sh; g.beginPath(); g.arc(m, m, FACE * 0.46, 0, Math.PI * 2); g.fill();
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
function reedTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 8;
  const g = c.getContext('2d');
  for (let x = 0; x < 512; x += 4) { g.fillStyle = '#fff'; g.fillRect(x, 0, 2, 8); g.fillStyle = '#555'; g.fillRect(x + 2, 0, 2, 8); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const wrap = s => ((s % N) + N * 1.5) % N - N / 2; // into [-N/2, N/2)

async function start() {
  if (!hero || !host || !logos || !webglOK()) return; // keep the flat token

  const W = host.clientWidth || 360, H = host.clientHeight || 180;
  const zoom = (host.getBoundingClientRect().width / W) || 1; // the column is CSS-zoomed on phones
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min((devicePixelRatio || 1) * zoom, 3));
  renderer.setSize(W, H);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.fog = new THREE.Fog(0x0b110e, 8.2, 15); // the far coins sink into the dark
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-2, 3, 4); scene.add(key);
  const rimLight = new THREE.DirectionalLight(0x9df5c8, 0.9); rimLight.position.set(3, -1, -2); scene.add(rimLight);

  const camera = new THREE.PerspectiveCamera(28, W / H, 0.1, 40);
  camera.position.set(0, -0.1, 8.1);
  camera.lookAt(0, 0.42, 0);

  // shared coin parts
  const T = 0.21;
  const silver = new THREE.MeshStandardMaterial({ color: 0xdfe6e2, metalness: 1, roughness: 0.26 });
  const reed = reedTexture(); reed.repeat.set(3, 1);
  const edge = new THREE.MeshStandardMaterial({ color: 0xcfd8d3, metalness: 1, roughness: 0.32, bumpMap: reed, bumpScale: 1.2 });
  const bodyGeo = new THREE.CylinderGeometry(1, 1, T, 96, 1, false);
  const lipGeo = new THREE.TorusGeometry(0.955, 0.045, 16, 96);
  const faceGeo = new THREE.CircleGeometry(1, 96);

  const tex = await Promise.all(ORDER.map(faceTexture));
  const enamel = tex.map(map => new THREE.MeshPhysicalMaterial({ map, metalness: 0, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.25, envMapIntensity: 0.35 }));

  const coins = [];
  for (let i = 0; i < N; i++) {
    const g = new THREE.Group();
    g.rotation.order = 'YXZ';
    const body = new THREE.Mesh(bodyGeo, [edge, silver, silver]); body.rotation.x = Math.PI / 2; g.add(body);
    const lf = new THREE.Mesh(lipGeo, silver); lf.position.z = T / 2; g.add(lf);
    const lb = new THREE.Mesh(lipGeo, silver); lb.position.z = -T / 2; g.add(lb);
    const m = enamel[i % ORDER.length];
    const f = new THREE.Mesh(faceGeo, m); f.position.z = T / 2 + 0.002; g.add(f);
    const b = new THREE.Mesh(faceGeo, m); b.position.z = -T / 2 - 0.002; b.rotation.y = Math.PI; g.add(b);
    scene.add(g);
    coins.push(g);
  }

  function place(t) {
    for (let i = 0; i < N; i++) {
      const s = wrap(i - off);
      const a = Math.abs(s);
      const c = coins[i];
      const k = smooth(FADE_OUT, FADE_IN, a);
      c.visible = k > 0.001;
      if (!c.visible) continue;
      const bob = reduce ? 0 : Math.sin(t * 1.1 + i * 1.7) * 0.05;
      c.position.set(s * XS, s * s * RISE + bob, -s * s * BACK);
      c.rotation.y = Math.atan(s * 0.8) * 0.82 + (reduce ? 0 : Math.sin(t * 0.8 + i) * 0.05); // turn away from the middle
      c.rotation.x = -0.12 + a * a * 0.1;                                                       // tip forward as they rise
      c.rotation.z = s * 0.26;                                                              // and roll along the curve
      c.scale.setScalar(0.35 + 0.65 * k);
    }
  }

  host.appendChild(renderer.domElement);
  hero.classList.add('arc-on');

  // drift, with a swipe to spin it
  const pin = new URLSearchParams(location.search).get('arcoff'); // ?arcoff=0.5 holds the arc still, for checking
  let off = pin ? +pin : 0, vel = SPEED, drag = null, last = performance.now(), visible = true;
  const SLOT_PX = 78; // one slot per this many px of swipe
  host.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, y: e.clientY, off, t: performance.now(), v: 0, live: false, id: e.pointerId };
  });
  host.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.live) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
      drag.live = true; host.setPointerCapture(e.pointerId);
    }
    const now = performance.now(), prev = off;
    off = drag.off - dx / (SLOT_PX * zoom);
    const dt = Math.max(1, now - drag.t) / 1000;
    drag.v = drag.v * 0.6 + ((off - prev) / dt) * 0.4;
    drag.t = now;
  });
  const end = e => { if (!drag || e.pointerId !== drag.id) return; if (drag.live) vel = Math.max(-4, Math.min(4, drag.v)); drag = null; };
  host.addEventListener('pointerup', end);
  host.addEventListener('pointercancel', end);

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!drag && !reduce && !pin) {
      vel += (SPEED - vel) * Math.min(1, dt * 1.6); // ease back to its own pace
      off += vel * dt;
    }
    place(now / 1000);
    renderer.render(scene, camera);
    if (visible) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  new IntersectionObserver(([en]) => {
    const was = visible; visible = en.isIntersecting && !document.hidden;
    if (visible && !was) { last = performance.now(); requestAnimationFrame(frame); }
  }).observe(host);
  document.addEventListener('visibilitychange', () => {
    const was = visible; visible = !document.hidden;
    if (visible && !was) { last = performance.now(); requestAnimationFrame(frame); }
  });
}

start().catch(err => console.warn('coinarc:', err));
