/* Minted · share bottom sheet — what every invite button opens ("Invite and earn", "Invite", "Invite friends", …).
   Laid out like Android's share sheet, in the app's dark L3 look: "Sharing link", the link card (title, URL, copy), quick actions, people, apps.
   No Android app icon on the link card (user, 2026-12-18). In the Minted APK the real Android sheet opens instead
   (MainActivity · MintedNative); everywhere else this one does.
   window.mxShareSheet({ title, url }) opens it. Tap the scrim, drag the handle down, press Esc or pick anything to close. */
(() => {
  if (window.mxShareSheet) return;
  const ICON = {
    copy: '<path d="M9 18q-.8 0-1.4-.6T7 16V4q0-.8.6-1.4T9 2h9q.8 0 1.4.6T20 4v12q0 .8-.6 1.4T18 18H9Zm0-2h9V4H9v12Zm-4 6q-.8 0-1.4-.6T3 20V7q0-.4.3-.7T4 6q.4 0 .7.3T5 7v13h10q.4 0 .7.3t.3.7q0 .4-.3.7T15 22H5Z"/>',
    shot: '<path d="M4 9V5q0-.8.6-1.4T6 3h4v2H6v4H4Zm0 6h2v4h4v2H6q-.8 0-1.4-.6T4 19v-4Zm14 0h2v4q0 .8-.6 1.4T18 21h-4v-2h4v-4Zm0-6V5h-4V3h4q.8 0 1.4.6T20 5v4h-2Z"/>',
    print: '<path d="M16 8V5H8v3H6V3h12v5h-2ZM4 10h16H4Zm14 2.5q.4 0 .7-.3t.3-.7q0-.4-.3-.7t-.7-.3q-.4 0-.7.3t-.3.7q0 .4.3.7t.7.3ZM16 19v-4H8v4h8Zm2 2H6v-4H2v-6q0-1.3.9-2.1T5 8h14q1.3 0 2.1.9T22 11v6h-4v4Zm2-6v-4q0-.4-.3-.7T19 10H5q-.4 0-.7.3T4 11v4h2v-2h12v2h2Z"/>',
    device: '<path d="M4 6v9h7v2H2v-2h1V5q0-.8.6-1.4T5 3h14v3H4Zm10 14q-.4 0-.7-.3T13 19V9q0-.4.3-.7T14 8h7q.4 0 .7.3t.3.7v10q0 .4-.3.7t-.7.3h-7Zm1-3h5v-7h-5v7Z"/>',
    qr: '<path d="M3 11V3h8v8H3Zm2-2h4V5H5v4ZM3 21v-8h8v8H3Zm2-2h4v-4H5v4Zm8-8V3h8v8h-8Zm2-2h4V5h-4v4Zm4 12v-2h2v2h-2Zm-6-6v-2h2v2h-2Zm2 2v-2h2v2h-2Zm-2 2v-2h2v2h-2Zm2 2v-2h2v2h-2Zm2-2v-2h2v2h-2Zm0-4v-2h2v2h-2Zm2 2v-2h2v2h-2Z"/>',
    mail: '<path d="M4 20q-.8 0-1.4-.6T2 18V6q0-.8.6-1.4T4 4h16q.8 0 1.4.6T22 6v12q0 .8-.6 1.4T20 20H4Zm8-7L4 8v10h16V8l-8 5Zm0-2 8-5H4l8 5Z"/>',
    chat: '<path d="M6 14h8v-2H6v2Zm0-3h12V9H6v2Zm0-3h12V6H6v2ZM2 22V4q0-.8.6-1.4T4 2h16q.8 0 1.4.6T22 4v12q0 .8-.6 1.4T20 18H6l-4 4Z"/>',
    near: '<path d="M7 17 2 12l5-5 1.4 1.4L4.8 12l3.6 3.6L7 17Zm10 0-1.4-1.4 3.6-3.6-3.6-3.6L17 7l5 5-5 5ZM8 13v-2h8v2H8Z"/>',
    photo: '<path d="M5 21q-.8 0-1.4-.6T3 19V5q0-.8.6-1.4T5 3h14q.8 0 1.4.6T21 5v14q0 .8-.6 1.4T19 21H5Zm1-4h12l-3.8-5-3 4-2.2-3L6 17Z"/>',
    bubble: '<path d="M2 22V4q0-.8.6-1.4T4 2h16q.8 0 1.4.6T22 4v12q0 .8-.6 1.4T20 18H6l-4 4Z"/>'
  };
  const svg = (k, s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="currentColor" aria-hidden="true">${ICON[k]}</svg>`;
  const PEOPLE = [['Jessica', 'purple', 'mail'], ['Spyros', 'discover', 'chat'], ['Eve', 'orange', 'mail'], ['John', 'teal', 'chat'], ['Yolanda', 'indigo', 'chat']];   /* L3 accent (light surface + content) */
  const APPS = [['Nearby Share', 'discover', 'near'], ['Photos', 'orange', 'photo'], ['Gmail', 'error', 'mail'], ['Messages', 'discover', 'bubble'], ['Chat', 'success', 'chat']];
  const ACTS = [['Long screenshot', 'shot'], ['Print', 'print'], ['Send to your device', 'device'], ['QR Code', 'qr']];
  /* Dark, L3 tokens only (user, 2026-12-18): the L3 BottomSheet's surface/radius/shadow, L3 type, accent pairs for the
     avatars and app icons. 1px hairlines are the only raw values. */
  const CSS = `
.mxss{position:absolute;inset:0;z-index:2147482000;font-family:inherit;pointer-events:none}
.mxss.on{pointer-events:auto}   /* closed: off-screen, taps go through (the snackbar can still show) */
.mxss.fixed{position:fixed}
.mxss-scrim{position:absolute;inset:0;background:var(--l3-surface-overlay);opacity:0;transition:opacity var(--l3-motion-duration-medium,.25s) var(--l3-motion-easing-standard,ease)}
.mxss.on .mxss-scrim{opacity:1}
.mxss-sh{position:absolute;left:0;right:0;bottom:0;max-height:calc(100% - var(--l3-spacing-48));overflow:auto;scrollbar-width:none;box-sizing:border-box;
 padding:0 0 calc(var(--l3-spacing-16) + env(safe-area-inset-bottom));background:var(--l3-surface-primary);color:var(--l3-content-primary);
 border-radius:var(--l3-radius-24) var(--l3-radius-24) 0 0;box-shadow:0 -1px 0 var(--l3-border-light),var(--l3-shadow-elevation-high);
 transform:translateY(100%);transition:transform var(--l3-motion-duration-medium,.32s) var(--l3-motion-easing-standard,cubic-bezier(.2,.8,.2,1))}
.mxss-sh::-webkit-scrollbar{display:none}
.mxss.on .mxss-sh{transform:none}
.mxss-hd{display:flex;justify-content:center;padding:var(--l3-spacing-12) 0 var(--l3-spacing-08);cursor:grab;touch-action:none}
.mxss-hd i{width:var(--l3-spacing-32);height:var(--l3-spacing-04);border-radius:var(--l3-radius-02);background:var(--l3-border-intense)}
.mxss-t{margin:var(--l3-spacing-04) var(--l3-spacing-16) var(--l3-spacing-16);font:var(--l3-text-heading-20);color:var(--l3-content-primary)}
.mxss-card{display:flex;align-items:center;gap:var(--l3-spacing-12);margin:0 var(--l3-spacing-16);padding:var(--l3-spacing-16) var(--l3-spacing-08) var(--l3-spacing-16) var(--l3-spacing-16);
 border-radius:var(--l3-radius-16);background:var(--l3-surface-secondary);box-shadow:inset 0 0 0 1px var(--l3-border-light)}
.mxss-card div{flex:1;min-width:0}
.mxss-card b{display:block;font:var(--l3-text-label-14);color:var(--l3-content-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mxss-card span{display:block;margin-top:var(--l3-spacing-02);font:var(--l3-text-description-12);color:var(--l3-content-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mxss-card button{flex:none;display:grid;place-items:center;width:var(--l3-spacing-40);height:var(--l3-spacing-40);border:0;border-radius:50%;background:none;color:var(--l3-content-primary);cursor:pointer}
.mxss-card button:active,.mxss-chip:active,.mxss-it:active{background:var(--l3-state-layer-dark-pressed)}
.mxss-acts{display:flex;gap:var(--l3-spacing-08);overflow-x:auto;scrollbar-width:none;padding:var(--l3-spacing-12) var(--l3-spacing-16) var(--l3-spacing-16)}
.mxss-acts::-webkit-scrollbar{display:none}
.mxss-chip{flex:none;display:inline-flex;align-items:center;gap:var(--l3-spacing-08);height:var(--l3-spacing-32);padding:0 var(--l3-spacing-12) 0 var(--l3-spacing-08);border:0;
 border-radius:var(--l3-radius-08);background:var(--l3-surface-secondary);box-shadow:inset 0 0 0 1px var(--l3-border-light);color:var(--l3-content-primary);font:var(--l3-text-label-12);white-space:nowrap;cursor:pointer}
.mxss-chip svg{width:var(--l3-icon-size-16,16px);height:var(--l3-icon-size-16,16px);color:var(--l3-content-secondary)}
.mxss-sep{height:1px;margin:0 var(--l3-spacing-16);background:var(--l3-border-light)}
.mxss-row{display:grid;grid-template-columns:repeat(5,1fr);gap:var(--l3-spacing-04);padding:var(--l3-spacing-16) var(--l3-spacing-08) var(--l3-spacing-04)}
.mxss-it{display:flex;flex-direction:column;align-items:center;gap:var(--l3-spacing-06);padding:var(--l3-spacing-04) 0 var(--l3-spacing-08);border:0;border-radius:var(--l3-radius-12);
 background:none;color:var(--l3-content-primary);font:var(--l3-text-description-12);text-align:center;cursor:pointer}
.mxss-av{position:relative;display:grid;place-items:center;width:var(--l3-spacing-48);height:var(--l3-spacing-48);border-radius:50%;font:var(--l3-text-heading-18)}
.mxss-bd{position:absolute;right:calc(var(--l3-spacing-02) * -1);bottom:calc(var(--l3-spacing-02) * -1);display:grid;place-items:center;width:var(--l3-spacing-20);height:var(--l3-spacing-20);
 border-radius:50%;background:var(--l3-surface-tertiary);color:var(--l3-content-accent-discover-default);box-shadow:0 0 0 2px var(--l3-surface-primary)}
.mxss-bd svg{width:var(--l3-spacing-12);height:var(--l3-spacing-12)}
.mxss-app{display:grid;place-items:center;width:var(--l3-spacing-48);height:var(--l3-spacing-48);border-radius:50%;background:var(--l3-surface-secondary);box-shadow:inset 0 0 0 1px var(--l3-border-light)}
.mxss-app svg{width:var(--l3-spacing-24);height:var(--l3-spacing-24)}
.mxss-snack{position:absolute;left:var(--l3-spacing-16);right:var(--l3-spacing-16);bottom:var(--l3-spacing-24);padding:var(--l3-spacing-12) var(--l3-spacing-16);border-radius:var(--l3-radius-12);
 background:var(--l3-surface-inverted);color:var(--l3-content-inverted);font:var(--l3-text-label-14);opacity:0;transform:translateY(var(--l3-spacing-08));
 transition:opacity .2s,transform .2s;pointer-events:none}
.mxss-snack.on{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.mxss-sh,.mxss-scrim,.mxss-snack{transition:none}}`;
  let root, last = { title: '', url: '' }, snackT = 0;
  const host = () => document.getElementById('device') || document.body;
  const build = () => {
    if (root) return root;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement('div'); root.className = 'mxss';
    if (!document.getElementById('device')) root.classList.add('fixed');
    root.innerHTML = `<div class="mxss-scrim" data-x></div>
<div class="mxss-sh" role="dialog" aria-modal="true" aria-label="Sharing link">
 <div class="mxss-hd" aria-hidden="true"><i></i></div>
 <p class="mxss-t">Sharing link</p>
 <div class="mxss-card"><div><b class="mxss-ti"></b><span class="mxss-u"></span></div><button type="button" class="mxss-cp" aria-label="Copy link">${svg('copy', 22)}</button></div>
 <div class="mxss-acts">${ACTS.map(([l, k]) => `<button type="button" class="mxss-chip" data-say="${l}">${svg(k)}${l}</button>`).join('')}</div>
 <div class="mxss-sep"></div>
 <div class="mxss-row">${PEOPLE.map(([n, c, a]) => `<button type="button" class="mxss-it" data-to="${n}"><span class="mxss-av" style="background:var(--l3-surface-accent-${c}-light);color:var(--l3-content-accent-${c}-default)">${n[0]}<span class="mxss-bd">${svg(a)}</span></span>${n}</button>`).join('')}</div>
 <div class="mxss-row">${APPS.map(([n, c, k]) => `<button type="button" class="mxss-it" data-to="${n}"><span class="mxss-app" style="color:var(--l3-content-accent-${c}-default)">${svg(k)}</span>${n}</button>`).join('')}</div>
</div><div class="mxss-snack" role="status"></div>`;
    host().appendChild(root);
    const snack = t => { const s = root.querySelector('.mxss-snack'); s.textContent = t; s.classList.add('on'); clearTimeout(snackT); snackT = setTimeout(() => s.classList.remove('on'), 2000); };
    root.addEventListener('click', e => {
      if (e.target.closest('[data-x]')) return close();
      if (e.target.closest('.mxss-cp')) { try { navigator.clipboard && navigator.clipboard.writeText(last.url).catch(() => {}); } catch (_) {} close(); return snack('Link copied'); }
      const to = e.target.closest('[data-to]'); if (to) { close(); return snack(`Invite sent via ${to.dataset.to}`); }
      const a = e.target.closest('[data-say]'); if (a) { close(); return snack(a.dataset.say); }
    });
    /* drag the handle down to close */
    const hd = root.querySelector('.mxss-hd'), sh = root.querySelector('.mxss-sh'); let y0 = null;
    hd.addEventListener('pointerdown', e => { y0 = e.clientY; sh.style.transition = 'none'; hd.setPointerCapture(e.pointerId); });
    hd.addEventListener('pointermove', e => { if (y0 === null) return; sh.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; });
    hd.addEventListener('pointerup', e => { if (y0 === null) return; const dy = e.clientY - y0; y0 = null; sh.style.transition = ''; sh.style.transform = ''; if (dy > 80) close(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('on')) close(); });
    return root;
  };
  function close() { if (root) root.classList.remove('on'); }
  window.mxShareSheet = ({ title, url }) => {
    const r = build(); last = { title, url };
    r.querySelector('.mxss-ti').textContent = title; r.querySelector('.mxss-u').textContent = url;
    if (r.parentNode !== host()) host().appendChild(r);
    requestAnimationFrame(() => requestAnimationFrame(() => r.classList.add('on')));
    setTimeout(() => r.querySelector('.mxss-cp').focus({ preventScroll: true }), 50);
  };
  window.mxShareSheetClose = close;
})();
