/* Redeem screen: the picked stock as a tilted glass tile with its logo raised in 3D.
   The tile is a bevelled rounded square: a dark face that glows toward the stock's colour
   and a polished, iridescent rim. The logo is the same vector path used everywhere else,
   extruded into chrome-white (or its own colours, as for Microsoft). Changing stock spins
   the tile a full turn and swaps the logo while it faces away. A sideways swipe on the
   tile picks the next or previous stock. The congratulations screen gets its own tile from the
   same factory, which settles in with its glass edge flaring when you claim. */
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

const logos = window.__logos;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TINT = { aapl: '#9aa3b8', nvda: '#76b900', tsla: '#e0302a', msft: '#2f86e0', amzn: '#ff9900' };

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
}
const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

/* ---------- SVG path (absolute M L H V C Z) → closed outlines ---------- */
const BOX = 18.1;
function subpaths(d) {
  const tok = d.match(/[MLHVCZ]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi);
  const out = []; let p = null, cmd = null, x = 0, y = 0, sx = 0, sy = 0, i = 0;
  const num = () => +tok[i++];
  const Y = v => BOX - v; // SVG y runs down; flip it
  while (i < tok.length) {
    if (/[A-Za-z]/.test(tok[i])) cmd = tok[i++];
    switch (cmd) {
      case 'M': x = num(); y = num(); p = new THREE.Path(); p.moveTo(x, Y(y)); out.push(p); sx = x; sy = y; cmd = 'L'; break;
      case 'L': x = num(); y = num(); p.lineTo(x, Y(y)); break;
      case 'H': x = num(); p.lineTo(x, Y(y)); break;
      case 'V': y = num(); p.lineTo(x, Y(y)); break;
      case 'C': { const a = num(), b = num(), c = num(), e = num(); x = num(); y = num(); p.bezierCurveTo(a, Y(b), c, Y(e), x, Y(y)); break; }
      case 'Z': case 'z': x = sx; y = sy; break;
      default: i++;
    }
  }
  return out;
}
function inside(pt, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < (b.x - a.x) * (pt.y - a.y) / (b.y - a.y) + a.x) c = !c;
  }
  return c;
}
/* nested outlines alternate solid / hole (even depth = solid), whatever their winding */
function shapesFrom(d) {
  const polys = subpaths(d).map(p => p.getPoints(14)).filter(p => p.length > 2);
  const depth = polys.map((p, i) => polys.reduce((n, q, j) => n + (j !== i && inside(p[0], q) ? 1 : 0), 0));
  const area = p => Math.abs(THREE.ShapeUtils.area(p));
  const shapes = new Map();
  polys.forEach((p, i) => { if (depth[i] % 2 === 0) shapes.set(i, new THREE.Shape(p)); });
  polys.forEach((p, i) => {
    if (depth[i] % 2 === 0) return;
    let best = -1;
    polys.forEach((q, j) => { if (depth[j] === depth[i] - 1 && inside(p[0], q) && (best < 0 || area(q) < area(polys[best]))) best = j; });
    if (best >= 0) shapes.get(best).holes.push(new THREE.Path(p));
  });
  return [...shapes.values()];
}

/* ---------- one tile in its own canvas ---------- */
async function makeTile(host, opts = {}) {
  if (!host || !logos || !webglOK()) return null; // the flat tile stays

  const W = host.clientWidth || 360, H = host.clientHeight || 380;
  const zoom = (host.getBoundingClientRect().width / W) || 1;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min((devicePixelRatio || 1) * zoom, 3));
  renderer.setSize(W, H);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.9;
  const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(-2, 6, 1); scene.add(key);
  const glow = new THREE.PointLight(0xffffff, 3, 0, 1.4); glow.position.set(2.6, -2.2, 1.4); scene.add(glow);
  const rim = new THREE.DirectionalLight(0xc9c2ff, 1.1); rim.position.set(3, 2, -2); scene.add(rim);

  const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 50);
  camera.position.set(0, 0, 9.6);

  // the tile
  const S = 2.7, R = 0.56, DEPTH = 0.26, BEV = 0.08;
  const rr = new THREE.Shape();
  rr.moveTo(-S / 2 + R, -S / 2); rr.lineTo(S / 2 - R, -S / 2); rr.quadraticCurveTo(S / 2, -S / 2, S / 2, -S / 2 + R);
  rr.lineTo(S / 2, S / 2 - R); rr.quadraticCurveTo(S / 2, S / 2, S / 2 - R, S / 2);
  rr.lineTo(-S / 2 + R, S / 2); rr.quadraticCurveTo(-S / 2, S / 2, -S / 2, S / 2 - R);
  rr.lineTo(-S / 2, -S / 2 + R); rr.quadraticCurveTo(-S / 2, -S / 2, -S / 2 + R, -S / 2);
  const tileGeo = new THREE.ExtrudeGeometry(rr, { depth: DEPTH, bevelEnabled: true, bevelThickness: BEV, bevelSize: BEV, bevelSegments: 8, curveSegments: 24 });
  tileGeo.translate(0, 0, -DEPTH); // front face at z = 0 (+ bevel)

  const faceCanvas = document.createElement('canvas'); faceCanvas.width = faceCanvas.height = 512;
  const faceTex = new THREE.CanvasTexture(faceCanvas);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  faceTex.repeat.set(1 / S, 1 / S); faceTex.offset.set(0.5, 0.5);
  const paintFace = tint => {
    const g = faceCanvas.getContext('2d'), n = 512;
    const lin = g.createLinearGradient(0, 0, n, n);
    lin.addColorStop(0, '#0b0d14'); lin.addColorStop(0.5, mix('#121522', tint, 0.12)); lin.addColorStop(1, mix('#161927', tint, 0.5));
    g.fillStyle = lin; g.fillRect(0, 0, n, n);
    const rad = g.createRadialGradient(n * 0.95, n * 0.95, 0, n * 0.95, n * 0.95, n * 0.62);
    rad.addColorStop(0, mix(tint, '#000000', 0.1) + '99'); rad.addColorStop(1, mix(tint, '#000000', 0.6) + '00');
    g.fillStyle = rad; g.fillRect(0, 0, n, n);
    faceTex.needsUpdate = true;
  };
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, metalness: 0, roughness: 0.62, envMapIntensity: 0.06 }); // the gradient shows through, barely any glare
  const rimMat = new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.14, iridescence: 0.45, iridescenceIOR: 1.7, iridescenceThicknessRange: [180, 620], envMapIntensity: 1.4, emissiveIntensity: 0.35 }); // coloured per stock in show()
  const tile = new THREE.Mesh(tileGeo, [faceMat, rimMat]);

  const rig = new THREE.Group();   // the resting tilt
  const spin = new THREE.Group();  // the change-stock spin
  rig.add(spin); spin.add(tile);
  scene.add(rig);

  // the logo, built per stock and cached
  const LOGO_W = 1.55, LS = LOGO_W / BOX;
  const cache = {};
  function buildLogo(k) {
    if (cache[k]) return cache[k];
    const g = new THREE.Group();
    const tint = TINT[k];
    const div = document.createElement('div'); div.innerHTML = `<svg>${logos[k].p}</svg>`;
    div.querySelectorAll('path').forEach(el => {
      const d = el.getAttribute('d'), fill = el.getAttribute('fill'), stroke = el.getAttribute('stroke');
      const col = c => (!c || /^(white|black|#fff(fff)?|#000(000)?)$/i.test(c)) ? '#eef1f8' : c;
      const top = new THREE.MeshPhysicalMaterial({ color: col(fill || stroke), metalness: 0.35, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 });
      const side = new THREE.MeshPhysicalMaterial({ color: mix(col(fill || stroke), mix(tint, '#8f86ff', 0.35), 0.45), metalness: 0.75, roughness: 0.18, iridescence: 0.6, iridescenceIOR: 1.6 });
      if (stroke && (!fill || fill === 'none')) {
        // a stroked line (Amazon's smile): a round tube along it
        const r = (+el.getAttribute('stroke-width') || 1) / 2;
        subpaths(d).forEach(p => {
          const pts = p.getPoints(24).map(v => new THREE.Vector3(v.x, v.y, 1.1));
          const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.1);
          g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, r, 12, false), top));
          [pts[0], pts[pts.length - 1], ...(pts.length < 6 ? pts : [])].forEach(v => {
            const s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), top); s.position.copy(v); g.add(s);
          });
        });
      } else {
        const shapes = shapesFrom(d);
        const geo = new THREE.ExtrudeGeometry(shapes, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.22, bevelSegments: 4, curveSegments: 16 });
        g.add(new THREE.Mesh(geo, [top, side]));
      }
    });
    g.scale.setScalar(LS);
    g.position.set(-BOX / 2 * LS, -BOX / 2 * LS, BEV + 0.005);
    cache[k] = g;
    return g;
  }

  let cur = null;
  const tintCol = new THREE.Color();
  function show(k) {
    if (cur) spin.remove(cache[cur]);
    cur = k;
    spin.add(buildLogo(k));
    paintFace(TINT[k]);
    tintCol.set(TINT[k]);
    glow.color.copy(tintCol);
    rimMat.color.set(mix('#ffffff', TINT[k], 0.72)); // the polished edge takes the stock's colour
    rimMat.emissive.set(mix('#000000', TINT[k], 0.55));
  }

  show(opts.first || 'tsla');
  Object.keys(TINT).forEach(buildLogo); // warm the rest

  host.appendChild(renderer.domElement);
  host.classList.add('on3d');

  // change stock: one full eased turn, swapping the logo while the face is turned away
  let turnStart = -1, pending = null, swapped = false, spinDir = 1; // +1 = next: the tile turns to the left, as if pushed by a left swipe
  const TURN = 1000;
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  let introStart = -1; // the landing: -1 = none, 0 = start on the next frame
  const INTRO = 1300;
  const api = {
    land(k) { // settle in with a glow (congratulations)
      show(k); turnStart = -1; pending = null;
      introStart = reduce ? -1 : 0;
      if (!visible) { visible = true; requestAnimationFrame(frame); }
    },
    jump(k) { show(k); turnStart = -1; pending = null; },
    hint() { if (reduce || turnStart >= 0 || !cur) return; pending = cur; spinDir = 1; turnStart = performance.now(); swapped = false; },
    set(k, dir) {
      if (k === cur && turnStart < 0) return;
      pending = k;
      if (turnStart < 0) spinDir = dir < 0 ? -1 : 1;
      if (reduce) { show(k); pending = null; return; }
      if (turnStart < 0) { turnStart = performance.now(); swapped = false; }
    }
  };

  // swipe the tile to step through the stocks
  if (opts.swipe) {
    let sw = null;
    host.addEventListener('pointerdown', e => { sw = { x: e.clientX, y: e.clientY }; });
    host.addEventListener('pointerup', e => {
      if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.3 && window.__pickStep) window.__pickStep(dx < 0 ? 1 : -1); // left swipe = next
    });
    host.addEventListener('pointercancel', () => { sw = null; });
  }

  function frame(now) {
    const t = now / 1000;
    let a = 0;
    if (turnStart >= 0) {
      const p = Math.min(1, (now - turnStart) / TURN);
      a = ease(p) * Math.PI * 2;
      if (!swapped && a > Math.PI * 0.5) { show(pending); swapped = true; }
      if (p === 1) { turnStart = -1; a = 0; if (pending !== cur) api.set(pending, spinDir); }
    }
    spin.rotation.y = -spinDir * a; // turns the way you swiped
    spin.position.y = Math.sin(Math.min(1, a / (Math.PI * 2)) * Math.PI) * 0.12;
    spin.scale.setScalar(1);
    if (introStart >= 0) { // success: the tile rises a touch into place and its glass edge flares, then calms
      if (introStart === 0) introStart = now;
      const p = Math.min(1, (now - introStart) / INTRO);
      const out = 1 - Math.pow(1 - p, 3);
      spin.position.y = -(1 - out) * 0.35;
      spin.scale.setScalar(0.9 + 0.1 * out);
      const flare = Math.sin(Math.min(1, p * 1.6) * Math.PI); // up then down over the first ~60%
      rimMat.emissiveIntensity = 0.35 + 1.5 * flare;
      glow.intensity = 3 + 9 * flare;
      if (p === 1) { introStart = -1; rimMat.emissiveIntensity = 0.35; glow.intensity = 3; }
    }
    const sway = reduce ? 0 : 1;
    rig.rotation.set(-0.42 + Math.sin(t * 0.7) * 0.03 * sway, -0.34 + Math.sin(t * 0.5) * 0.07 * sway, -0.14, 'XYZ');
    rig.position.set(0.08, 0.5 + Math.sin(t * 0.9) * 0.05 * sway, 0);
    renderer.render(scene, camera);
    if (visible) requestAnimationFrame(frame);
  }
  let visible = true;
  requestAnimationFrame(frame);

  new IntersectionObserver(([en]) => {
    const was = visible; visible = en.isIntersecting && !document.hidden;
    if (visible && !was) requestAnimationFrame(frame);
  }).observe(host);
  document.addEventListener('visibilitychange', () => {
    const was = visible; visible = !document.hidden;
    if (visible && !was) requestAnimationFrame(frame);
  });
  return api;
}

(async () => {
  window.__pick3d = await makeTile(document.getElementById('ptile'), { swipe: true, first: window.__pickSel });
  window.__got3d = await makeTile(document.getElementById('gtile'), { first: window.__gotSel });
  if (window.__got3d && window.__gotSel && location.hash === '#got') window.__got3d.land(window.__gotSel);
})().catch(err => console.warn('pick3d:', err));
