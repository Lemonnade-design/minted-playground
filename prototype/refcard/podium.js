// Home · Refer & Earn, podium version (.rc-pd, user 2026-12-18): the prize podium from the Minted landing page's
// Refer & earn block (spotlight from above, the pedestal, the prizes turning on it: Ray-Ban Meta glasses, PS 5, a
// pile of US-stock coins), in the first card's format (user 2026-12-18): the copy on the left as in that card,
// the podium on the right, in the landing page's greens. The big line names the prize on the podium. Styles: styles.css · .rc-pd.
const CHEV = '<svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 12l4-4-4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SYMS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="rfk-aapl" viewBox="0 0 24 24"><path fill="#1d1d1f" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></symbol><symbol id="rfk-tsla" viewBox="0 0 24 24"><path fill="#e31937" d="M12 5.362l2.475-3.026s4.245.09 8.471 2.054c-1.082 1.636-3.231 2.438-3.231 2.438-.146-1.439-1.154-1.79-4.354-1.79L12 24 8.619 5.034c-3.18 0-4.188.354-4.335 1.792 0 0-2.146-.795-3.229-2.43C5.28 2.431 9.525 2.34 9.525 2.34L12 5.362l-.004.002H12v-.002zm0-3.899c3.415-.03 7.326.528 11.328 2.28.535-.968.672-1.395.672-1.395C19.625.612 15.528.015 12 0 8.472.015 4.375.61 0 2.349c0 0 .195.525.672 1.396C4.674 1.989 8.585 1.435 12 1.46v.003z"/></symbol><symbol id="rfk-nvda" viewBox="0 0 24 24"><path fill="#76b900" d="M8.948 8.798v-1.43a6.7 6.7 0 0 1 .424-.018c3.922-.124 6.493 3.374 6.493 3.374s-2.774 3.851-5.75 3.851c-.398 0-.787-.062-1.158-.185v-4.346c1.528.185 1.837.857 2.747 2.385l2.04-1.714s-1.492-1.952-4-1.952a6.016 6.016 0 0 0-.796.035m0-4.735v2.138l.424-.027c5.45-.185 9.01 4.47 9.01 4.47s-4.08 4.964-8.33 4.964c-.37 0-.733-.035-1.095-.097v1.325c.3.035.61.062.91.062 3.957 0 6.82-2.023 9.593-4.408.459.371 2.34 1.263 2.73 1.652-2.633 2.208-8.772 3.984-12.253 3.984-.335 0-.653-.018-.971-.053v1.864H24V4.063zm0 10.326v1.131c-3.657-.654-4.673-4.46-4.673-4.46s1.758-1.944 4.673-2.262v1.237H8.94c-1.528-.186-2.73 1.245-2.73 1.245s.68 2.412 2.739 3.11M2.456 10.9s2.164-3.197 6.5-3.533V6.201C4.153 6.59 0 10.653 0 10.653s2.35 6.802 8.948 7.42v-1.237c-4.84-.6-6.492-5.936-6.492-5.936z"/></symbol></svg>';
// the coins: the three.js stock coins from coins.js (user 2026-12-18: not the CSS fake 3D), Apple on top, Tesla and
// Nvidia below, each in its own colours, turning slowly in place (no bob)
const PILE = '<span class="rf-pile" role="img" aria-label="US stock coins"></span>';
import { createCoins } from './coins.js';
const PW = 125, PH = 96, COINS = [['aapl', 62, 30, 38, 0], ['tsla', 34, 64, 34, 2.1], ['nvda', 91, 64, 34, 4.2]];
async function mountPile(host, isOn) {
  const c = await createCoins(host, PW, PH, COINS.map(([k]) => ({ k, back: k })));
  c.canvas.style.cssText = `display:block;width:${PW}px;height:${PH}px`;
  const draw = t => { COINS.forEach(([, x, y, d, o], i) => c.set(i, { x, y, d, op: 1, rx: .22, ry: reduce ? .35 : o + t / 1000 * (Math.PI * 2 / 9) })); c.render(); };
  draw(0); if (reduce) return;
  const tick = t => { if (isOn()) draw(t); requestAnimationFrame(tick); }; requestAnimationFrame(tick);
}
const PRIZES = ['Ray-Ban Meta', 'PS5 console', 'US stock rewards'];   // "PS5 console", no "a" (user 2026-12-18)
const HOLD = 2800; // ms each prize stays on the podium
export function mountPodium(card, key = '__refcardP') {
  const img = (f, alt) => `<span class="rf-float"><img src="/minted-playground/prototype/refcard/${f}" alt="${alt}" draggable="false"><img src="/minted-playground/prototype/refcard/${f}" alt="" class="rf-glint" aria-hidden="true"></span>`;
  card.innerHTML = `${SYMS}
   <span class="rf-show" aria-hidden="true">
    <span class="rf-spot"></span>
    <span class="rf-tilt"><span class="rf-ped"><i class="sd"></i><i class="tp"></i></span>
     <span class="rf-win">
      <figure class="rf-prize" data-i="0">${img('rf-rayban.png', '')}</figure>
      <figure class="rf-prize" data-i="1">${img('rf-ps5.png', '')}</figure>
      <figure class="rf-prize" data-i="2">${PILE}</figure>
     </span>
    </span>
   </span>
   <span class="rcs-tx">
    <b>Invite friends &amp; win</b>
    <em class="rcs-name" aria-live="polite">${PRIZES[0]}</em>
    <span class="rcs-cta">Invite friends${CHEV}</span>
   </span>`;
  mountPile(card.querySelector('.rf-pile'), () => card.isConnected && figs[2].classList.contains('on'));
  const figs = card.querySelectorAll('.rf-prize'), nm = card.querySelector('.rcs-name'), n = figs.length;
  let cur = 0, held = false, timer = 0, swap = 0;
  const restart = el => { el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); };
  const pop = () => { card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop'); };
  function show(i) {
    if (i !== cur) { const o = figs[cur]; o.classList.remove('on'); o.classList.add('off'); setTimeout(() => o.classList.remove('off'), 500); cur = i;
      clearTimeout(swap); nm.classList.add('rcs-out'); swap = setTimeout(() => { nm.textContent = PRIZES[cur]; nm.classList.remove('rcs-out'); }, reduce ? 0 : 300); }
    restart(figs[cur]); setTimeout(pop, 240);
    clearTimeout(timer); if (!held && !reduce) timer = setTimeout(() => show((cur + 1) % n), HOLD);
  }
  show(0);
  // preview hook: __refcardP.show(i) puts a prize on the podium; hold(true) stops the rotation
  window[key] = { show, hold: v => { held = !!v; clearTimeout(timer); if (!held) show(cur); } };
}
