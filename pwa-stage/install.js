/* Merry & Bright — optional home screen invitation. No service worker or extra permissions. */
(() => {
  'use strict';
  const ENABLED = true;
  if (!ENABLED || window.__mbInstallReady) return;
  window.__mbInstallReady = true;
  const test = document.currentScript?.dataset.stage === 'true';
  const key = test ? 'merryBrightInstallStage31Seen' : 'merryBrightInstallInvitationSeen';
  const ua = navigator.userAgent || '';
  const inApp = /FBAN|FBAV|FB_IAB|Instagram|Messenger/i.test(ua);
  const ios = /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(ua);
  const standaloneQuery = matchMedia('(display-mode: standalone)');
  const minimalQuery = matchMedia('(display-mode: minimal-ui)');
  let installed = false, deferred = null, invited = false, mounted = false, ready = false;
  let overlay, footer, instructions, footerButton, inviteButton;
  const eastern = new Intl.DateTimeFormat('en-US', {timeZone:'America/New_York',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
  function santaWindow(now = new Date()) {
    const p = Object.fromEntries(eastern.formatToParts(now).map(x => [x.type,x.value]));
    return p.month === '12' && ((p.day === '24' && +p.hour >= 18) || (p.day === '25' && +p.hour < 3));
  }
  function standalone() { return installed || navigator.standalone === true || standaloneQuery.matches || minimalQuery.matches; }
  function alreadySeen() {
    try { return !!localStorage.getItem(key); } catch (_) { return true; }
  }
  function remember() { invited = true; try { localStorage.setItem(key,'1'); } catch (_) {} }
  function close() { if (overlay) overlay.hidden = true; }
  function refresh() {
    if (!mounted) return;
    footer.hidden = standalone();
    if (standalone() || santaWindow() || document.visibilityState !== 'visible') close();
    if (standalone()) instructions.hidden = true;
  }
  function maybeInvite() {
    refresh();
    if (!mounted || !ready || invited || alreadySeen() || standalone() || santaWindow() ||
        document.visibilityState !== 'visible' || !(ios || android || inApp || deferred)) return;
    // Non-modal, no focus theft: keep browsing and navigation available.
    remember(); overlay.hidden = false;
  }
  function helpText() {
    if (inApp) return 'In Facebook or Instagram, tap the menu (⋯) and choose Open in browser (if available). Otherwise copy the site address and open it in Safari on iPhone or Chrome on Android. Then add it to your Home Screen.';
    if (ios) return 'In Safari, open the page menu and tap Share. Choose Add to Home Screen, turn on Open as Web App if offered, then tap Add. If the option is missing, scroll down to Edit Actions.';
    if (android) return 'Open the browser menu (⋮), choose Add to Home screen or Install app, then confirm. If your browser does not offer this, try Chrome.';
    return 'Look for the install icon in your browser address bar or the Install app option in its menu. If neither is available, use a browser bookmark or shortcut instead.';
  }
  function showHelp() {
    instructions.textContent = helpText() + ' You can remove the icon or uninstall at any time. The website still works without installing.';
    instructions.hidden = false;
    instructions.focus();
  }
  async function install() {
    if (standalone()) return;
    remember(); close();
    if (deferred && !inApp && !ios) {
      const event = deferred; deferred = null;
      try {
        await event.prompt();
        const choice = await event.userChoice;
        if (choice?.outcome === 'accepted') { installed = true; refresh(); }
        // If dismissed, do not show anything else uninvited.
      } catch (_) { showHelp(); }
    } else { showHelp(); }
  }
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferred = event;
    maybeInvite();
  });
  window.addEventListener('appinstalled', () => { installed = true; deferred = null; remember(); refresh(); });
  function el(tag, cls, content) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (content) node.textContent = content;
    return node;
  }
  function button(cls, content, handler) {
    const node = el('button',cls,content); node.type = 'button'; node.addEventListener('click',handler); return node;
  }
  function mount() {
    if (mounted || !document.body) return;
    mounted = true;
    const style = el('style');
    style.textContent = `
      .mb-install[hidden],.mb-install [hidden]{display:none!important}
      .mb-install{box-sizing:border-box;font:14px/1.45 Arial,Helvetica,sans-serif;color:#f5ecd9}
      .mb-install *{box-sizing:border-box}
      .mb-install-footer{margin:18px auto 0;padding:13px 12px;border:1px solid #354653;border-radius:12px;max-width:600px;background:#101e2b;text-align:center}
      .mb-install-footer strong{color:#d9bd83;font-family:Georgia,serif;font-size:17px}
      .mb-install p{margin:7px 0;color:#b8c8d3}
      .mb-install button{font:600 14px Arial,sans-serif;min-height:44px;border-radius:9px;cursor:pointer;color:#f5ecd9}
      .mb-install button:focus-visible,.mb-install-help:focus-visible{outline:3px solid #d9bd83;outline-offset:3px}
      .mb-install-primary{background:#254b3e;border:1px solid #d9bd83;padding:10px 14px}
      .mb-install-secondary{background:transparent;border:1px solid #516573;padding:10px 15px}
      .mb-install-overlay{position:fixed;bottom:calc(14px + env(safe-area-inset-bottom,0px));right:14px;left:auto;width:min(390px,calc(100% - 28px));max-height:calc(100dvh - 28px);overflow:auto;z-index:900;background:#101e2b;border:1px solid #d9bd83;border-radius:16px;padding:16px;box-shadow:0 8px 28px #0008;text-align:center}
      .mb-install-overlay h2{color:#d9bd83;font:normal 22px/1.2 Georgia,serif;margin:0 0 8px}
      .mb-install-benefits{font-size:12px;color:#9ed5b0;margin:9px 0}
      .mb-install-overlay .mb-install-primary{width:100%}
      .mb-install-overlay .mb-install-secondary{width:100%;margin-top:7px}
      .mb-install-small{font-size:12px}
      .mb-install-help{margin-top:12px!important;padding:12px;text-align:left;border:1px solid #516573;border-radius:8px;color:#f5ecd9!important;white-space:normal}
      @media(max-width:480px){.mb-install-overlay{left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));width:auto;padding:13px}.mb-install-overlay h2{font-size:20px}}
    `;
    document.head.appendChild(style);
    footer = el('section','mb-install mb-install-footer');
    footer.hidden = true; footer.setAttribute('aria-label','Install Merry & Bright');
    footerButton = button('mb-install-primary','Add to My Home Screen',install);
    instructions = el('div','mb-install-help'); instructions.hidden = true; instructions.tabIndex = -1;
    instructions.setAttribute('role','status');
    // Keep help near the footer, never in an overlay on Santa's night.
    footer.append(el('strong','','Christmas magic, one tap away'),el('p','','Secure access • Convenient • Always free'),footerButton,
      el('p','mb-install-small','No app store. No account required. Easily removed at any time.'),instructions);
    const target = document.querySelector('footer');
    (target || document.body).appendChild(footer);
    overlay = el('aside','mb-install mb-install-overlay');
    overlay.hidden = true;
    overlay.setAttribute('aria-labelledby','mb-install-title');
    const heading = el('h2','','Christmas Magic, One Tap Away'); heading.id = 'mb-install-title';
    inviteButton = button('mb-install-primary','Add to My Home Screen',install);
    overlay.append(heading,el('p','','Enjoy easy access to Merry & Bright without searching for the link every time.'),
      el('div','mb-install-benefits','✓ Secure access  ·  ✓ Convenient  ·  ✓ Always free'),
      inviteButton,button('mb-install-secondary','Maybe later',()=>{remember();close();}),
      el('p','mb-install-small','No app store. No account required. Easily removed at any time.'));
    document.body.appendChild(overlay);
    overlay.addEventListener('keydown',event=>{if(event.key==='Escape'){remember();close();}});
    // When instructions need to be read after using the invitation, move them into view.
    instructions.addEventListener('focus',()=>instructions.scrollIntoView({block:'nearest'}));
    refresh();
    setTimeout(()=>{ready=true;maybeInvite();},2800);
    // Check the boundary even when a homepage is kept open on Christmas Eve.
    setInterval(()=>{if (!overlay.hidden) refresh();},1000);
    document.addEventListener('visibilitychange',()=>{refresh();maybeInvite();});
    window.addEventListener('pageshow',()=>{refresh();maybeInvite();});
    window.addEventListener('focus',()=>{refresh();maybeInvite();});
    for (const query of [standaloneQuery,minimalQuery]) if (query.addEventListener) query.addEventListener('change',refresh);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
})();
