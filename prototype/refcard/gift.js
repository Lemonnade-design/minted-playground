// Home · "Send a free gift" (.rc-gf, user 2026-12-18): the gift version of Refer & Earn, under its own heading. Five small gold coins in a row
// (Tesla, Apple, Nvidia, Microsoft, Amazon), each a button; tapping one opens a bottom sheet with that coin large,
// "Send <stock> shares worth 500 Mint Coins to your friend", the invite code (tap to copy) and Share link.
// Coins: flat, in each stock's own colours (logos.js), no 3D (user 2026-12-18).
// After the Mobbin referral sheets (Grubhub, Fable: hero image, headline, Share link first; Waymo, Setel: the code in
// its own box with a copy icon). Styles: styles.css · .rc-gf, .rgs
import LOGOS from './logos.js';

// a flat coin: the stock's brand background, its logo, a soft rim
const coin = (k, cls) => `<span class="${cls}" style="background:${LOGOS[k].bg}"><svg viewBox="0 0 18.1 18.1" fill="none" aria-hidden="true">${LOGOS[k].p}</svg></span>`;

const STOCKS = [['tsla', 'Tesla'], ['aapl', 'Apple'], ['nvda', 'Nvidia'], ['msft', 'Microsoft'], ['amzn', 'Amazon']];
const CODE = 'SARTHAK96', LINK = 'https://minted.example/r/SARTHAK96';
const COPY = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="8.5" height="8.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M10.5 3.2V3a1.5 1.5 0 0 0-1.5-1.5H3.5A1.5 1.5 0 0 0 2 3v5.5A1.5 1.5 0 0 0 3.5 10h.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
const SHARE = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 10V2M5 4.8 8 1.8l3 3M3.5 7.5v5a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5v-5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const toast = t => { const e = document.getElementById('toast'); if (!e) return; e.textContent = t; e.classList.add('show'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('show'), 2000); };
const copy = (s, t) => { try { navigator.clipboard && navigator.clipboard.writeText(s).catch(() => {}); } catch (_) {} toast(t); };

/* the sheet, made once and laid in #device like the app's other sheets (.lsh) */
let sheet = null;
function getSheet() {
  if (sheet) return sheet;
  const dv = document.getElementById('device');
  dv.insertAdjacentHTML('beforeend', `<div class="lsh-bg rgs-bg" hidden></div>
  <div class="lsh rgs" role="dialog" aria-modal="true" aria-labelledby="rgs-h" hidden>
   <div class="lsh-grab"></div>
   <button type="button" class="rgs-x" aria-label="Close"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9m0-9-9 9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
   <div class="rgs-hero" aria-hidden="true"></div>
   <p class="rgs-eye">A gift for your friend</p>
   <p class="rgs-h" id="rgs-h">Send <span class="rgs-name">Apple</span> shares worth <i>500 Mint Coins</i> to your friend</p>
   <p class="rgs-t">When they join with your link, you both get them.</p>
   <button type="button" class="rgs-code" aria-label="Copy invite code ${CODE}"><span class="rgs-cl">Your invite code</span><b>${CODE}</b><span class="rgs-ci">${COPY}Copy code</span></button>
   <button type="button" class="l3-btn rgs-share" data-variant="primary" data-size="lg">${SHARE}Share invite link</button>
  </div>`);
  const bg = dv.querySelector('.rgs-bg'), sh = dv.querySelector('.rgs'), hero = sh.querySelector('.rgs-hero');
  let cur = 0;
  const close = () => { bg.hidden = sh.hidden = true; };
  bg.addEventListener('click', close); sh.querySelector('.rgs-x').addEventListener('click', close);
  sh.addEventListener('click', e => e.stopPropagation());
  sh.querySelector('.rgs-code').addEventListener('click', () => copy(CODE, 'Invite code copied'));
  sh.querySelector('.rgs-share').addEventListener('click', () => (window.mxShare ? window.mxShare(LINK, () => toast('Invite link copied')) : copy(LINK, 'Invite link copied')));   // the phone's share sheet (app.js · mxShare)
  addEventListener('keydown', e => { if (e.key === 'Escape' && !sh.hidden) close(); });
  sheet = {
    open(i) {
      cur = i; const name = STOCKS[i][1];
      sh.querySelector('.rgs-name').textContent = name;
      sh.querySelector('.rgs-share').setAttribute('aria-label', `Share invite link: send ${name} shares worth 500 Mint Coins`);
      hero.innerHTML = coin(STOCKS[i][0], 'rgs-coin');
      bg.hidden = sh.hidden = false; sh.classList.remove('rgs-in'); void sh.offsetWidth; sh.classList.add('rgs-in');
      sh.querySelector('.rgs-share').focus({ preventScroll: true });
    },
    close,
  };
  return sheet;
}

export async function mountGift(card, key = '__refcardF') {
  card.innerHTML = `<span class="rgf-tx">
    <b>Pick a stock for your friend</b>
    <span class="rgf-sub">You both get shares worth 500 Mint Coins</span>
   </span>
   <span class="rgf-row">${STOCKS.map(([k, n], i) => `<button type="button" class="rgf-pick" data-i="${i}" aria-label="Send ${n} shares to a friend" style="--i:${i}">${coin(k, 'rgf-coin')}<span class="rgf-n">${n}</span></button>`).join('')}</span>`;
  card.querySelectorAll('.rgf-pick').forEach(p => p.addEventListener('click', async e => { e.stopPropagation(); (await getSheet()).open(+p.dataset.i); }));
  window[key] = { open: async i => (await getSheet()).open(i), close: () => sheet && sheet.close() };
}
