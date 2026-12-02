/* =====================================================
   টপ নেভিগেশন বার ও মোবাইল ড্রয়ার মেনু (☰)
   ===================================================== */

(function(){
  // অ্যাডমিন লগইন পেজে আইডিগুলো site... দিয়ে শুরু (অ্যাডমিনের নিজের মেনু আলাদা)
  const site = !!$('siteDrawer');
  const drawer = $(site ? 'siteDrawer' : 'drawer');
  const shade = $(site ? 'siteDrawerShade' : 'drawerShade');
  const button = $(site ? 'siteMenuBtn' : 'menuBtn');
  const topNav = $('topNav');

  function buildMenu(){
    const s = getSession();
    const path = location.pathname;
    const isAdmin = /admin(\.html)?$/.test(path);
    const hash = location.hash || (/account(\.html)?$/.test(path) ? (s ? '#account' : '#login') : '');
    const here = /account(\.html)?$/.test(path) ? 'account' + hash
               : isAdmin ? 'admin' : './';
    const item = (href, icon, text, id) =>
      `<a href="${href}"${id ? ` id="${id}"` : ''}${href === here ? ' class="active"' : ''}><span>${icon}</span>${text}</a>`;
    const outside = (href, icon, text) =>
      `<a href="${href}" target="_blank" rel="noopener"><span>${icon}</span>${text}</a>`;

    drawer.innerHTML =
      `<div class="drawer-head">Hall Printing Service${s ? `<small>${esc(shortName(s.name, s.phone))}</small>` : ''}</div>` +
      item('./', '🖨️', 'Order Print') +
      (s
        ? item('account#account', '📒', 'My Account') +
          item('account#password', '🔑', 'Change Password') +
          item('#', '↩️', 'Log Out', 'menuLogout')
        : item('account#signup', '📝', 'Sign Up') +
          item('account#login', '👤', 'Log In')) +
      '<hr><div class="drawer-label">Contact</div>' +
      outside(`https://wa.me/${WHATSAPP_NUMBER}`, '💬', 'WhatsApp') +
      outside(FACEBOOK_URL, '✉️', 'Facebook Message') +
      // কাস্টমার লগইন থাকলে অ্যাডমিন অপশন দেখাবে না
      (s ? '' : '<hr>' + item('admin', '⚙️', 'Admin'));

    if (topNav){
      const tLink = (href, text, cls, id) =>
        `<a href="${href}"${id ? ` id="${id}"` : ''} class="${cls || ''}${href === here ? ' active' : ''}">${text}</a>`;
      const tOut = (href, text) =>
        `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;

      topNav.innerHTML =
        tLink('./', 'Home') +
        (s
          ? tLink('account#account', 'My Account') +
            tLink('#', 'Log Out', '', 'topLogout')
          : (!isAdmin ? tLink('account#login', 'My Account') : '')) +
        tOut(`https://wa.me/${WHATSAPP_NUMBER}`, 'Help') +
        (s ? '' : '<span class="nav-sep"></span>' + (isAdmin ? tLink('account#login', 'Log In', 'nav-cta') : tLink('admin', 'Admin Login', 'nav-cta')));
    }
  }

  function setMenu(open){
    drawer.classList.toggle('open', open);
    shade.classList.toggle('open', open);
  }

  button.addEventListener('click', () => setMenu(true));
  shade.addEventListener('click', () => setMenu(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  drawer.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    if (a.id === 'menuLogout'){
      e.preventDefault();
      clearSession();
      location.href = './';
      return;
    }
    setMenu(false);
  });

  if (topNav){
    topNav.addEventListener('click', e => {
      const a = e.target.closest('#topLogout');
      if (!a) return;
      e.preventDefault();
      clearSession();
      location.href = './';
    });
  }

  // হ্যাশ ও লগইন বদলালে মেনু আপডেট
  window.addEventListener('hashchange', buildMenu);
  window.buildMenu = buildMenu;       // লগইন বদলালে session.js এটা ডাকে
  buildMenu();
})();
