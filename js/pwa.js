/* =====================================================
   অ্যাপ হিসেবে ইনস্টল (PWA) + লগ ইন স্থায়ী রাখা
   ===================================================== */

if ('serviceWorker' in navigator && location.protocol !== 'file:'){
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

// ব্রাউজারকে বলা: এই সাইটের তথ্য (লগ ইন) নিজে থেকে মুছে ফেলো না
try{ if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); }catch(e){}

let installEvent = null;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  installEvent = e;
  if (typeof buildMenu === 'function') buildMenu();
});
window.addEventListener('appinstalled', () => { installEvent = null; if (typeof buildMenu === 'function') buildMenu(); });

const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);

// মেনুতে "অ্যাপ ইনস্টল" আইটেম বসাতে menu.js এটা ডাকে
function installItemHTML(){
  if (isStandalone()) return '';
  if (installEvent || isIOS()) return '<a href="#" id="menuInstall"><span>📲</span>অ্যাপ ইনস্টল করুন</a>';
  return '';
}

document.addEventListener('click', async e => {
  const a = e.target.closest('#menuInstall');
  if (!a) return;
  e.preventDefault();
  if (installEvent){
    installEvent.prompt();
    try{ await installEvent.userChoice; }catch(err){}
    installEvent = null;
    if (typeof buildMenu === 'function') buildMenu();
  } else {
    alert('iPhone-এ: Safari-র নিচে Share (⬆️) চাপুন → "Add to Home Screen"।\nতারপর হোম স্ক্রিনের আইকন থেকে খুলে একবার লগ ইন করুন।');
  }
});
