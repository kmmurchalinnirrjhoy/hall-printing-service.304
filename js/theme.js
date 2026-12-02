/* =====================================================
   Light ও Dark থিম বদলানো ও মনে রাখা
   ===================================================== */

(function(){
  const KEY = 'hp_theme';
  const root = document.documentElement;
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;

  function savedTheme(){
    try{
      const v = localStorage.getItem(KEY);
      return (v === 'light' || v === 'dark') ? v : '';
    }catch(e){ return ''; }
  }

  function currentTheme(){
    return root.dataset.theme === 'light' ? 'light' : 'dark';
  }

  function applyTheme(theme, persist){
    const t = theme === 'light' ? 'light' : 'dark';
    root.dataset.theme = t;
    if (persist){
      try{ localStorage.setItem(KEY, t); }catch(e){}
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'light' ? '#eef3fb' : '#0a1730');

    const nextIsLight = t === 'dark';
    const icon = nextIsLight ? '☀️' : '🌙';
    const label = nextIsLight ? 'Light' : 'Dark';
    const title = nextIsLight ? 'Light মোডে যান' : 'Dark মোডে যান';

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
    const btn = e.target.closest('[data-theme-toggle]');
    if (!btn) return;
    applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
  });

  window.addEventListener('storage', e => {
    if (e.key === KEY && (e.newValue === 'light' || e.newValue === 'dark')){
      applyTheme(e.newValue, false);
    }
  });

  if (mq && mq.addEventListener){
    mq.addEventListener('change', e => {
      if (!savedTheme()) applyTheme(e.matches ? 'light' : 'dark', false);
    });
  }

  applyTheme(currentTheme(), false);
})();
