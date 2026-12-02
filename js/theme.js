/* =====================================================
   Light ও Dark থিম বদলানো, মনে রাখা ও পাসওয়ার্ড দেখানো
   ===================================================== */

(function(){
  const KEY = 'hp_theme';
  const root = document.documentElement;

  function currentTheme(){
    return root.dataset.theme === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme, persist){
    const t = theme === 'dark' ? 'dark' : 'light';
    root.dataset.theme = t;
    if (persist){
      try{ localStorage.setItem(KEY, t); }catch(e){}
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#091a36' : '#0b1e3d');

    const nextIsDark = t === 'light';
    const icon = nextIsDark ? '🌙' : '☀️';
    const label = nextIsDark ? 'Dark' : 'Light';
    const title = nextIsDark ? 'Dark মোডে যান' : 'Light মোডে যান';

    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      const ic = btn.querySelector('.th-ic');
      const txt = btn.querySelector('.th-txt');
      if (ic) ic.textContent = icon;
      if (txt) txt.textContent = label;
      btn.setAttribute('aria-label', title);
      btn.setAttribute('title', title);
    });
  }

  document.addEventListener('click', e => {
    const themeBtn = e.target.closest('[data-theme-toggle]');
    if (themeBtn){
      applyTheme(currentTheme() === 'light' ? 'dark' : 'light', true);
      return;
    }

    const eyeBtn = e.target.closest('[data-eye]');
    if (eyeBtn){
      const input = document.getElementById(eyeBtn.dataset.eye);
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      eyeBtn.textContent = show ? '🙈' : '👁️';
      eyeBtn.setAttribute('aria-label', show ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন');
    }
  });

  window.addEventListener('storage', e => {
    if (e.key === KEY && (e.newValue === 'light' || e.newValue === 'dark')){
      applyTheme(e.newValue, false);
    }
  });

  applyTheme(currentTheme(), false);
})();
