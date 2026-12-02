/* =====================================================
   অ্যাকাউন্ট পেজ: কোন অংশ দেখাবে, ফর্ম সাবমিট
   ===================================================== */

const VIEWS = ['signup', 'login', 'password', 'account'];
let loadSeq = 0;
const forgotNames = {};      // ফোন নম্বর → Sheet থেকে আনা নাম (ভুলে যাওয়া পাসওয়ার্ডের জন্য)

function setMsg(el, text, kind){ el.textContent = text || ''; el.className = 'msg' + (kind ? ' ' + kind : ''); }

// URL-এর # অনুযায়ী অংশ দেখানো; লগইন না থাকলে হিসাব দেখা যাবে না
function route(){
  let view = location.hash.slice(1);
  const s = getSession();
  if (!VIEWS.includes(view)) view = s ? 'account' : 'login';
  if (s && (view === 'login' || view === 'signup')) view = 'account';
  if (!s && (view === 'account' || view === 'password')) view = 'login';

  VIEWS.forEach(v => $(v + 'View').classList.toggle('hidden', v !== view));
  document.querySelector('.wrap').classList.toggle('wide', view === 'account');
  document.querySelectorAll('.msg').forEach(m => setMsg(m, ''));
  document.querySelectorAll('form').forEach(f => f.reset());
  for (const k in forgotNames) delete forgotNames[k];
  if (view === 'account') loadAccount();
}

function sessionExpired(){
  clearSession();
  location.hash = 'login';
  route();
  setMsg($('loginView').querySelector('.msg'), 'Please log in again', 'err');
}

async function loadAccount(){
  const seq = ++loadSeq;
  const msg = $('accountMsg');
  $('statement').innerHTML = loadingHTML('Loading statement…');
  $('defaultNote').classList.add('hidden');
  setMsg(msg, '');
  try{
    const token = getSession().token;
    const r = await customerApi({action: 'myAccount', token});
    if (seq !== loadSeq || !getSession() || getSession().token !== token) return;
    if (r.status === 'ok'){
      saveSession(r);          // Sheet-এ নাম বদলালে এখানেও বদলাবে
      setMsg(msg, '');
      $('statement').innerHTML = statementHTML({...r.data, name: shortName(r.data.name, r.data.phone)});
      $('defaultNote').classList.toggle('hidden', !r.isDefault);
    } else if (r.code === 'BAD_SESSION') sessionExpired();
    else { $('statement').innerHTML = ''; setMsg(msg, r.message || 'Something went wrong', 'err'); }
  }catch(err){
    console.error(err);
    if (seq === loadSeq){ $('statement').innerHTML = ''; setMsg(msg, 'Connection error. Please refresh and try again.', 'err'); }
  }
}

// ফর্ম পাঠানো: build() ভুল পেলে লেখা ফেরত দেয়, ঠিক থাকলে payload
function onSubmit(formId, build, done){
  const form = $(formId);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const msg = form.querySelector('.msg'), btn = form.querySelector('.btn-main');
    if (btn.disabled) return;
    const payload = build();
    if (typeof payload === 'string') return setMsg(msg, payload, 'err');
    btn.disabled = true;
    setMsg(msg, 'Please wait…');
    try{
      const r = await customerApi(payload);
      if (r.status === 'ok'){ saveSession(r); done(msg); }
      else if (r.code === 'BAD_SESSION') sessionExpired();
      else setMsg(msg, r.message === 'Unknown action' ? 'Server is not updated' : (r.message || 'Something went wrong'), 'err');
    }catch(err){
      console.error(err);
      setMsg(msg, 'Connection error. Please try again.', 'err');
    }
    btn.disabled = false;
  });
}

const goAccount = () => { location.hash = 'account'; };

onSubmit('signupView', () => {
  const name = $('suName').value.trim(), phone = normPhone($('suPhone').value);
  if (!name) return 'Please enter your name';
  if (!phone) return 'Please enter a valid phone number (01XXXXXXXXX)';
  return {action: 'signup', name, phone};
}, goAccount);

onSubmit('loginView', () => {
  const phone = normPhone($('liPhone').value), password = $('liPass').value.trim();
  if (!phone) return 'Please enter a valid phone number (01XXXXXXXXX)';
  if (!password) return 'Please enter your password';
  return {action: 'login', phone, password};
}, () => {
  if (location.hash === '#password') route();   // পাসওয়ার্ড বদলানোর লিংক থেকে এলে
  else goAccount();
});

onSubmit('passwordView', () => {
  const oldPassword = $('pwOld').value.trim(), newPassword = $('pwNew').value.trim();
  if (!oldPassword) return 'Please enter your current password';
  if (newPassword.length < 4) return 'New password must be at least 4 characters';
  if (newPassword !== $('pwAgain').value.trim()) return 'New passwords do not match';
  return {action: 'changePassword', token: getSession().token, oldPassword, newPassword};
}, msg => { $('passwordView').reset(); setMsg(msg, 'Password updated ✓', 'ok'); });

// ---- পাসওয়ার্ড ভুলে গেলে WhatsApp মেসেজ (Sheet-এর নাম ও নম্বরসহ) ----

// নম্বর লেখা শেষ হলেই নাম আনা শুরু, যাতে লিংকে চাপলে অপেক্ষা না লাগে
function fetchName(phone){
  if (forgotNames[phone]) return forgotNames[phone];
  const item = forgotNames[phone] = {done: false, name: '', missing: false};
  item.promise = customerApi({action: 'forgotName', phone})
    .then(r => {
      if (r.status === 'ok') item.name = r.name;
      else if (r.code === 'NO_ACCOUNT') item.missing = true;
      else delete forgotNames[phone];
    })
    .catch(err => { console.error(err); delete forgotNames[phone]; })
    .then(() => { item.done = true; return item; });
  return item;
}

// নাম আনা না গেলে শুধু নম্বরসহ মেসেজ যাবে
function forgotURL(phone, name){
  const msg = `I forgot my account password.\n${name ? `Name: ${name}\n` : ''}Phone: ${phone}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

const loginMsg = (text, kind) => setMsg($('loginView').querySelector('.msg'), text, kind);
const NO_ACCOUNT_TEXT = 'No account found for this phone number';

$('liPhone').addEventListener('input', () => {
  const phone = normPhone($('liPhone').value);
  if (phone) fetchName(phone);
});

$('forgotLink').addEventListener('click', e => {
  const phone = normPhone($('liPhone').value);
  if (!phone){
    e.preventDefault();
    loginMsg('Please enter your phone number above first (01XXXXXXXXX)', 'err');
    $('liPhone').focus();
    return;
  }
  const item = fetchName(phone);
  if (item.done){
    if (item.missing){ e.preventDefault(); return loginMsg(NO_ACCOUNT_TEXT, 'err'); }
    loginMsg('');
    $('forgotLink').href = forgotURL(phone, item.name);
    return;
  }
  // নাম এখনো আসেনি: ব্রাউজার যেন আটকে না দেয়, তাই ট্যাব এখনই খুলে রাখা
  e.preventDefault();
  loginMsg('Please wait…');
  const tab = window.open('', '_blank');
  if (tab) tab.opener = null;
  item.promise.then(() => {
    if (item.missing){ if (tab) tab.close(); return loginMsg(NO_ACCOUNT_TEXT, 'err'); }
    loginMsg('');
    const url = forgotURL(phone, item.name);
    if (tab) tab.location.href = url; else location.href = url;
  });
});

$('reloadBtn').addEventListener('click', loadAccount);
window.addEventListener('hashchange', route);
route();
