/* Home refer cards — two versions of the same offer, one under the other:
   · mount(card): horizontal (336 x 145). Left: lead-in, "US Market Rewards", subtext, Refer now. Right: the flipping coin.
   · mountVertical(card, coinHost): vertical (336 x 196). The coin sits on the card's top edge, half out of it;
     the text is centred in the middle and Refer now runs along the bottom.
   · mountSilver(card): horizontal, graphite silver (336 x 128) — the coin inside on the left, the text and a compact
     Refer now on the right, the stock's name following the coin, the silver leaf pair in all four corners.
   The coin flips like the referral home page's coin. (No PS5 / Ray-Ban Meta, user 2026-12-18: the card is about US
   stocks.) Frame after the user's "stats card" reference: green glow, dashed edge, green corner petals. */
import { createCoins } from './coins.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEYS = ['tsla', 'aapl', 'nvda', 'msft', 'amzn'];
const CHEV = '<svg width="12" height="12" viewBox="0 0 16 16"><path d="M6 12l4-4-4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* the card's frame: a dashed hairline edge and glossy green leaf petals tucked into the top-left and bottom-right
   corners, each a lens cut off by the card's edge — along the edge a bright one, across it a deeper one.
   Drawn at the card's size (w x h); the bottom-right pair is drawn for 336 x 145 and moved down to the corner. */
const lens = (id, d, tone) => `<path d="${d}" fill="url(#${id})" stroke="${tone}" stroke-opacity=".7" stroke-width=".8"/>`;
const GREEN = { A: ['#1fae5a', '#36e07c', '#5cf59a'], B: ['#0c6b34', '#0f8a43', '#22c063'], C: ['#5cf59a', '#36e07c', '#1a9e50'],
  D: ['#0f8a43', '#0a5f2f', '#0c6b34'], hi: '#8dffbb', lo: '#4fe08c' };
// brushed silver: bright chrome along the edge, a darker gunmetal across it; white hairline highlights
const SILVER = { A: ['#9aa3a0', '#d9dfdc', '#ffffff'], B: ['#3d4442', '#5d6563', '#a3aca8'], C: ['#ffffff', '#d3d9d6', '#8e9794'],
  D: ['#6b7471', '#3a403e', '#4a5250'], hi: '#ffffff', lo: '#c9d0cd' };
const grad = (id, [a, b, c], x1, y1, x2, y2, m = .55) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="${m}" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
/* layout 'corners': top-left + bottom-right (the green cards). 'bottom': the bottom-right pair and its mirror in the
   bottom-left, so the leaves frame the text and CTA symmetrically under a centred coin (the silver card). */
const petals = (w, h, p, P = GREEN, edge = .16, layout = 'corners') => `<svg class="rc2-petals" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
 <defs>
  ${grad(p + 'A', P.A, 0, 0, 1, 1, .6)}${grad(p + 'B', P.B, 1, 0, 0, 1)}${grad(p + 'C', P.C, 0, 1, 1, 0, .5)}${grad(p + 'D', P.D, 0, 0, 1, 1, .6)}
 </defs>
${layout === 'corners' ? `
 ${lens(p + 'A', 'M6 2 Q36 28 66 1 Q36 -24 6 2Z', P.hi)}
 ${lens(p + 'B', 'M1 6 Q28 36 1 66 Q-26 36 1 6Z', P.lo)}` : ''}
 <g transform="translate(${w - 336} ${h - 145})">
 ${lens(p + 'C', 'M266 142 Q300 106 334 141 Q300 176 266 142Z', P.hi)}
 ${lens(p + 'D', 'M335 72 Q300 106 331 141 Q362 106 335 72Z', P.lo)}
 </g>${layout === 'bottom' ? `
 <g transform="translate(${w} ${h - 145}) scale(-1 1)">
 ${lens(p + 'C', 'M266 142 Q300 106 334 141 Q300 176 266 142Z', P.hi)}
 ${lens(p + 'D', 'M335 72 Q300 106 331 141 Q362 106 335 72Z', P.lo)}
 </g>` : ''}
 <rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="23.5" fill="none" stroke="#fff" stroke-opacity="${edge}" stroke-dasharray="4 3"/>
</svg>`;

/* one coin with the referral home's flip (referral/coin3d.js): it rests 1.9 s, slightly turned so the rim shows and
   swaying gently, then flips half a turn in 0.9 s (ease in-out), tipping back and hopping a little mid-flip, and
   lands on the next stock: Tesla → Apple → Nvidia → Microsoft → Amazon → … (one coin per stock, all on the same
   spot; the next one takes over as the coin goes edge-on). Drawn on a w x h canvas in host, centred at (cx, cy),
   d px across; runs only while watch is on screen; onFace(i) is told each time a new stock (KEYS[i]) comes round.
   Returns hold(seconds) for preview checks (null resumes). */
async function flipCoin(host, w, h, cx, cy, d, watch, onFace, { hold: HOLD = 1.9, flip: FLIP = .9, gold = false, slab = null } = {}) {
  const coins = await createCoins(host, w, h, KEYS.map(k => ({ k, back: k })), { gold });
  if (slab) coins.addSlab(slab);
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  let shown = -1;
  function frame(t) {
    const turn = reduce ? 0 : Math.floor(t / (HOLD + FLIP)), ph = t - turn * (HOLD + FLIP);
    const p = reduce || ph < HOLD ? 0 : Math.min(1, (ph - HOLD) / FLIP), e = ease(p);
    const sway = reduce ? 0 : Math.sin(t * 1.3) * .16;
    const ry = .3 + (turn + e) * Math.PI + sway;                                // rests slightly turned so the rim shows
    const rx = -.22 + (reduce ? 0 : Math.sin(t * .9) * .05) - Math.sin(p * Math.PI) * .35;   // tips back mid-flip
    const hop = Math.sin(p * Math.PI) * .12 * d / 2;                           // small hop
    const n = Math.floor((ry + Math.PI / 2) / Math.PI), cur = ((n % KEYS.length) + KEYS.length) % KEYS.length;
    KEYS.forEach((_, c) => coins.set(c, c === cur ? { x: cx, y: cy - hop, d, rx, ry, rz: 0, op: 1 } : null));
    if (cur !== shown) { shown = cur; onFace?.(cur); }
    coins.render();
  }
  let raf = 0, held = null;
  const t0 = performance.now();
  const loop = now => { frame(held ?? (now - t0) / 1000); raf = requestAnimationFrame(loop); };
  if (!reduce) new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !raf) raf = requestAnimationFrame(loop);
    if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; }
  }).observe(watch);
  frame(0);
  return t => { held = t; if (reduce || !raf) frame(t ?? 0); };
}

/* horizontal card (336 x 145): text left, coin right */
export async function mount(card) {
  card.innerHTML = `
   <span class="rc2-st" aria-hidden="true">
    <i class="rc2-bg"></i>
    ${petals(336, 145, 'rcp')}
    <span class="rc2-coins"></span>
   </span>
   <span class="rc2-tx">
    <b>Refer &amp; you both get <em>US Market Rewards</em></b>
    <span class="rc2-s">worth 500 Mint Coins each</span>
    <span class="rc2-cta">Refer now${CHEV}</span>
   </span>`;
  // the coin stage is 336 x 200, drawn at 86% about (254, 86) and 14 up (styles.css), so the coin sits centred
  const hold = await flipCoin(card.querySelector('.rc2-coins'), 336, 200, 254, 86, 88, card);
  window.__refcard = { hold };
}

/* vertical card (336 x 196): the coin on the top edge, half out of the card (drawn in coinHost, a 160 x 140 box
   laid over the card's top centre); the text centred in the middle; Refer now along the bottom */
export async function mountVertical(card, coinHost) {
  card.innerHTML = `
   <span class="rc2-st" aria-hidden="true">${petals(336, 196, 'rcv')}</span>
   <span class="rcv-tx">
    <b>Refer &amp; you both get</b>
    <em>US Market Rewards</em>
    <span class="rcv-s">worth 500 Mint Coins each</span>
   </span>
   <span class="rcv-cta">Refer now${CHEV}</span>`;
  const hold = await flipCoin(coinHost, 160, 140, 80, 70, 96, card);
  window.__refcardV = { hold };
}

/* silver version (336 x 128, user 2026-12-18): a horizontal card on graphite, faintly green-grey metal lit by a soft
   white spotlight (styles.css · .rc-s). The coin flips inside the card on the left; on the right "Refer & you both get",
   the stock name (the only line that changes, following the coin), the subtext and a compact Refer now. The dashed
   edge is the frame (no leaves). */
const NAMES = { tsla: ['Tesla', 'TSLA'], aapl: ['Apple', 'AAPL'], nvda: ['Nvidia', 'NVDA'], msft: ['Microsoft', 'MSFT'], amzn: ['Amazon', 'AMZN'] };
const SW = 336, SH = 128, R = 11.5;   // the outline's radius, half a pixel inside the card's 12 (was 24, user 2026-12-18)
const LEAVES = false;   // leaves off (user 2026-12-18): only the dashed edge frames the card; true brings the corner pairs back
function laurel(h = SH, gold = false) {
  // the original leaf pair (a bright leaf along the top edge, a deeper one down the side), in brushed silver, in all
  // four corners: the top-left pair mirrored into the others, at 80% so the four sit clear of each other
  const pair = `<g transform="scale(.8)">${lens('rcsA', 'M6 2 Q36 28 66 1 Q36 -24 6 2Z', SILVER.hi)}${lens('rcsB', 'M1 6 Q28 36 1 66 Q-26 36 1 6Z', SILVER.lo)}</g>`;
  const at = t => `<g transform="${t}">${pair}</g>`;
  return `<svg class="rc2-petals" width="${SW}" height="${h}" viewBox="0 0 ${SW} ${h}">
   <defs>${grad('rcsA', SILVER.A, 0, 0, 1, 1, .6)}${grad('rcsB', SILVER.B, 1, 0, 0, 1)}</defs>
   ${LEAVES ? at('') + at(`translate(${SW} 0) scale(-1 1)`) + at(`translate(0 ${h}) scale(1 -1)`) + at(`translate(${SW} ${h}) scale(-1 -1)`) : ''}
   ${gold === 'green' ? `<defs><linearGradient id="rcsGreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8f5d6"/><stop offset=".35" stop-color="#77c48c"/><stop offset=".65" stop-color="#2f6b43"/><stop offset="1" stop-color="#9fe0b4"/></linearGradient></defs>
   <rect x=".5" y=".5" width="${SW - 1}" height="${h - 1}" rx="${R}" fill="none" stroke="url(#rcsGreen)" stroke-opacity=".55" stroke-width="1"/>`   /* a light mint-to-green edge (user 2026-12-18; was gold) */
   : gold ? `<defs><linearGradient id="rcsGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e7b0"/><stop offset=".3" stop-color="#c9a14a"/><stop offset=".55" stop-color="#8c6b26"/><stop offset=".8" stop-color="#e3c77d"/><stop offset="1" stop-color="#a8822f"/></linearGradient></defs>
   <rect x=".5" y=".5" width="${SW - 1}" height="${h - 1}" rx="${R}" fill="none" stroke="url(#rcsGold)" stroke-opacity=".7" stroke-width="1"/>`
   : `<rect x=".5" y=".5" width="${SW - 1}" height="${h - 1}" rx="${R}" fill="none" stroke="#fff" stroke-opacity=".1" stroke-dasharray="4 3"/>`}</svg>`;  // gold: a thin solid gold edge instead of the dashed one (user 2026-12-18)  // dashed edge at 10% (was 20%, user 2026-12-18)
}
/* a laurel wreath around a point (cx, cy), radius r: two mirrored branches, each a stem on the circle from just off
   the bottom up to the upper side, leaves in pairs along it (one leaning out, one in, both towards the tip) and a
   tip leaf, shrinking toward the top — after the user's gold-laurel reference, in mint metal */
let wid = 0;
function wreath(w, h, cx, cy, r, leaf = 12, x = 0, y = 0) {
  const g = 'rcsW' + (++wid), D = Math.PI / 180, a0 = 104, a1 = 244, n = 7, tilt = 38 * D;
  const P = a => [cx + r * Math.cos(a * D), cy + r * Math.sin(a * D)];
  const lf = (px, py, ang, L) => `<path d="M0 0 Q${(L / 2).toFixed(2)} ${(-L * .36).toFixed(2)} ${L.toFixed(2)} 0 Q${(L / 2).toFixed(2)} ${(L * .36).toFixed(2)} 0 0Z" transform="translate(${px.toFixed(2)} ${py.toFixed(2)}) rotate(${(ang / D).toFixed(1)})"/>`;
  const [sx, sy] = P(a0), [ex, ey] = P(a1);
  let b = `<path d="M${sx.toFixed(2)} ${sy.toFixed(2)} A${r} ${r} 0 0 1 ${ex.toFixed(2)} ${ey.toFixed(2)}" fill="none" stroke="url(#${g})" stroke-width="1.3" stroke-linecap="round"/><g fill="url(#${g})">`;
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1), a = a0 + 12 + t * (a1 - a0 - 20), L = leaf * (1 - .38 * t), ar = a * D;
    const tg = Math.atan2(Math.cos(ar), -Math.sin(ar));            // direction of the stem, toward the tip
    const [px, py] = P(a), [qx, qy] = P(a + 5);
    b += lf(px, py, tg - tilt, L) + lf(qx, qy, tg + tilt, L * .92);   // outward leaf, then the inward one a little higher
  }
  b += lf(ex, ey, Math.atan2(Math.cos(a1 * D), -Math.sin(a1 * D)), leaf * .62) + '</g>';
  return `<svg class="rcs-wreath" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="left:${x}px;top:${y}px">
   <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1fff7"/><stop offset=".45" stop-color="#a8ecc6"/><stop offset="1" stop-color="#4fa97c"/></linearGradient></defs>
   <g>${b}</g><g transform="translate(${2 * cx} 0) scale(-1 1)">${b}</g></svg>`;
}
/* o.frame: the dashed edge (default on); o.wreath: [r, leaf] for a laurel around the coin; o.box: the coin's box
   [w, h, cx, cy, d] (default 128 x 128, centre 66, 64, a 76 px coin) */
export async function mountSilver(card, key = '__refcardS', o = {}) {
  const [bw, bh, bx, by, bd] = o.box || [128, 128, 66, 64, 76];
  card.innerHTML = `
   <span class="rc2-st" aria-hidden="true">${o.frame === false ? '' : laurel(SH, o.rim || o.gold)}<span class="rcs-coin">${o.wreath ? wreath(bw, bh, bx, by, ...o.wreath) : ''}</span></span>
   <span class="rcs-tx">
    <b>${o.lead || 'Refer &amp; you both get'}</b>
    <em class="rcs-name">Tesla</em>
    <span class="rcs-sub">shares worth <img class="mc-ico" src="/minted-playground/prototype/assets/coin-silver.png" alt="Mint Coins">500 each</span>
    <span class="rcs-cta">${o.cta || 'Refer now'}${CHEV}</span>
   </span>`;
  const nm = card.querySelector('.rcs-name');
  let swap = 0;
  const onFace = i => {                         // only the name changes: it fades out and the new one fades in as the coin lands
    clearTimeout(swap); nm.classList.add('rcs-out');
    swap = setTimeout(() => { nm.textContent = NAMES[KEYS[i]][0]; nm.classList.remove('rcs-out'); }, reduce ? 0 : 380);
  };
  // rests 2.4 s, flips over 1.4 s
  const hold = await flipCoin(card.querySelector('.rcs-coin'), bw, bh, bx, by, bd, card, onFace, { hold: 2.4, flip: 1.4, gold: o.goldCoin, slab: o.slab });
  window[key] = { hold };
}

/* green version (user 2026-12-18, after a reference where 2-3 soft glows melt the object into the card): the silver
   card's layout and dashed edge on near-black, with a deep-green glow bleeding in from the right edge, another rising
   from the bottom, a dark pool behind the coin so it sinks into the card, and a faint light-green sheen up top
   (styles.css · .rc-g). The same coin and text; the stock name in mint. */
export const mountGreen = card => mountSilver(card, '__refcardG');

/* laurel versions (user 2026-12-18, after a gold-laurel reference), in the green card's palette:
   · mountWreath: no card — the laurel wreath is the container, around the coin; the text and Refer now centred below
     on a soft green glow (.rc-w)
   · mountGreenLaurel: the green card with the laurel framing the coin on its left */
export const mountWreath = card => mountSilver(card, '__refcardW', { frame: false, wreath: [58, 17], box: [180, 150, 90, 74, 80] });
export const mountGreenLaurel = card => mountSilver(card, '__refcardL', { wreath: [49, 12.5], box: [128, 128, 66, 64, 66] });

/* "pitch" version (user 2026-12-18: the section must say — it's Refer & Earn; for every friend who joins through your
   invite, you both get a free stock, your pick of 5, worth 500 Mint Coins). The rules live outside the card, in the
   line under the section heading ("Get a free US stock for every friend who joins", app.js; the coin shows the choice); the card stays as
   minimal as the green one: "You & your friend will get" / the stock name following the coin / "shares worth 500 Mint
   Coins each" / Invite friends (as the coins card's Invite & earn). */
export const mountPitch = card => mountSilver(card, '__refcardP', { lead: 'You &amp; your friend will get', cta: 'Invite friends', gold: true });

/* mirrored version (user 2026-12-18): the same card with the text and Invite friends on the left, the coin on the right */
export const mountPitchRight = card => mountSilver(card, '__refcardR', { lead: 'You &amp; your friend will get', cta: 'Invite friends', box: [128, 128, 62, 64, 76] });

/* gold copy (user 2026-12-18): the same card, its green glows turned to gold (styles.css · .rc-au) */
// the stock coins in their own colours, no plinth (user 2026-12-18: gold coins and the plinth reverted; goldCoin / slab remain as options)
/* the first card, mirrored and back in green (user 2026-12-18): copy on the left, the coin on the right: the referral page's silver coins, each in its brand colours (.rc-gr) */
export const mountPitchGoldRight = card => mountSilver(card, '__refcardA', { lead: 'You &amp; your friend will get', cta: 'Invite friends', gold: true, rim: 'green', box: [128, 128, 62, 64, 76] });   // green gradient edge, not gold (user 2026-12-18)
export const mountPitchGold = card => mountSilver(card, '__refcardA', { lead: 'You &amp; your friend will get', cta: 'Invite friends', gold: true, goldCoin: true });  // gold coins, silver-white logos (user 2026-12-18)

/* open laurel version (user 2026-12-18): no box. One full laurel wreath framing the section, drawn after the references
   (Mobbin, Dribbble): a thin gold stem on each side that starts at the bottom centre (the two cross there), runs out
   along the bottom, up the left / right edge and curves inward near the top; leaves set alternately on the stem, close
   together, angled towards the tip, largest mid-branch and tapering at both ends, with a tip leaf. Gold 3D-style leaves
   (light upper half, darker underside, a vein). A soft gold splash behind (styles.css · .rc-lv); the gold coin, the copy
   and the white button centred inside the wreath. */
function openLaurel(W, H) {
  const cx = W / 2, cy = H / 2 + 2, rx = W / 2 - 14, ry = H / 2 - 6, D = Math.PI / 180, tilt = 36 * D;
  const P = a => [cx + rx * Math.cos(a * D), cy + ry * Math.sin(a * D)];
  const tan = a => Math.atan2(ry * Math.cos(a * D), -rx * Math.sin(a * D));       // along the stem, towards the tip
  const leaf = (x, y, ang, L) => {
    const w = L * .4;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(ang / D).toFixed(1)})">
     <path d="M0 0 Q${(L * .42).toFixed(1)} ${(-w).toFixed(1)} ${L.toFixed(1)} 0 Q${(L * .42).toFixed(1)} ${w.toFixed(1)} 0 0Z" fill="url(#rclvLeaf)"/>
     <path d="M0 0 Q${(L * .42).toFixed(1)} ${(-w).toFixed(1)} ${L.toFixed(1)} 0Z" fill="url(#rclvHi)" opacity=".5"/>
     <path d="M${(L * .08).toFixed(1)} 0 L${(L * .8).toFixed(1)} 0" stroke="#7a5518" stroke-opacity=".5" stroke-width=".6" stroke-linecap="round"/></g>`;
  };
  const s0 = 84, s1 = 226, a0 = 112, n = 22;                    // stem from just past bottom centre to near the top; leaves from a0
  const [sx, sy] = P(s0), [ex, ey] = P(s1);
  let b = `<path d="M${sx.toFixed(1)} ${sy.toFixed(1)} A${rx} ${ry} 0 0 1 ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="url(#rclvStem)" stroke-width="1.4" stroke-linecap="round"/>`;
  let lv = '';
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1), a = a0 + t * (s1 - a0 - 3), [px, py] = P(a);
    const L = 9 + 9 * Math.sin(Math.PI * (.12 + t * .8));     // small at the base, fullest mid-branch, small at the tip
    lv += leaf(px, py, tan(a) + (k % 2 ? tilt : -tilt), L);   // alternating: outer side, inner side
  }
  lv += leaf(ex, ey, tan(s1), 10);
  b += lv;
  return `<svg class="rclv-laurel" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
   <defs><linearGradient id="rclvLeaf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e2a6"/><stop offset=".45" stop-color="#d8ad57"/><stop offset=".55" stop-color="#b8893a"/><stop offset="1" stop-color="#8e6526"/></linearGradient>
   <linearGradient id="rclvHi" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff6d8" stop-opacity="0"/><stop offset=".5" stop-color="#fff6d8"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></linearGradient>
   <linearGradient id="rclvStem" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9c878"/><stop offset="1" stop-color="#9c7230"/></linearGradient></defs>
   <g>${b}</g><g transform="translate(${W} 0) scale(-1 1)">${b}</g></svg>`;
}
export async function mountLaurelOpen(card, key = '__refcardO', o = {}) {
  const W = 336, H = 196;
  const SHOW_LAUREL = false; // the drawn wreath, parked (user, 2026-12-18)
  // the laurel from Figma instead, in gold and faded back (user 2026-12-18) · laurel-figma.js, styles.css · .rclv-fig
  const { figmaLaurel, GREEN_STOPS } = await import('./laurel-figma.js');
  card.innerHTML = `${SHOW_LAUREL ? openLaurel(W, H) : o.green ? figmaLaurel('rclg-fig', GREEN_STOPS) : figmaLaurel()}
   <span class="rclv-coin" aria-hidden="true"></span>
   <span class="rclv-tx">
    <b>You &amp; your friend will get</b>
    <em class="rcs-name">Tesla</em>
    <span class="rcs-cta">Invite friends${CHEV}</span>
   </span>`;
  const nm = card.querySelector('.rcs-name');
  let swap = 0;
  const onFace = i => {
    clearTimeout(swap); nm.classList.add('rcs-out');
    swap = setTimeout(() => { nm.textContent = NAMES[KEYS[i]][0]; nm.classList.remove('rcs-out'); }, reduce ? 0 : 380);
  };
  const hold = await flipCoin(card.querySelector('.rclv-coin'), 96, 80, 48, 36, 60, card, onFace, { hold: 2.4, flip: 1.4, gold: o.coin || true });   // centred 4 px higher so the flip clears the eyebrow (user 2026-12-18)
  window[key] = { hold };
}

/* green copy of the open section (user 2026-12-18): green laurel, green glow and type, the coin in silver (.rc-lg) */
export const mountLaurelGreen = card => mountLaurelOpen(card, '__refcardOG', { green: true, coin: 'silver' });
