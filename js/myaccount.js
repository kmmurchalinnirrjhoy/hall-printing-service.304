/* =====================================================
   অ্যাকাউন্ট পেজ: কোন অংশ দেখাবে, ফর্ম সাবমিট
   ===================================================== */

const VIEWS = ['signup', 'login', 'password', 'account', 'deposit'];
let loadSeq = 0;
const forgotNames = {};      // ফোন নম্বর → Sheet থেকে আনা নাম (ভুলে যাওয়া পাসওয়ার্ডের জন্য)

// PC-র নতুন লগ ইন পেজে সব লেখা ইংরেজিতে
const pcMedia = matchMedia('(min-width: 99999px)')   // PC নতুন ডিজাইন এখন বন্ধ; চালু করতে 900px করুন (css/pclogin.css, css/pcadmin.css-ও);
const EN = {
  'সঠিক ফোন নম্বর দিন (01XXXXXXXXX)': 'Enter a valid phone number (01XXXXXXXXX)',
  'পাসওয়ার্ড দিন': 'Enter your password',
  'অপেক্ষা করুন…': 'Please wait…',
  'আবার লগ ইন করুন': 'Please log in again',
  'নম্বর বা পাসওয়ার্ড ভুল': 'Wrong phone number or password',
  'অনেকবার ভুল হয়েছে। ১৫ মিনিট পরে চেষ্টা করুন।': 'Too many wrong attempts. Try again in 15 minutes.',
  'সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।': 'Connection problem. Please try again.',
  'এই নম্বরে কোনো অ্যাকাউন্ট নেই': 'No account found with this number',
  'সার্ভার আপডেট হয়নি': 'Server not updated',
  'সমস্যা হয়েছে': 'Something went wrong'
};
const tr = text => (pcMedia.matches && document.body.classList.contains('pc-login') && EN[text]) || text;

function setMsg(el, text, kind){ el.textContent = tr(text || ''); el.className = 'msg' + (kind ? ' ' + kind : ''); }

// URL-এর # অনুযায়ী অংশ দেখানো; লগইন না থাকলে হিসাব দেখা যাবে না
function route(){
  let view = location.hash.slice(1);
  const s = getSession();
  if (!VIEWS.includes(view)) view = s ? 'account' : 'login';
  if (s && (view === 'login' || view === 'signup')) view = 'account';
  if (!s && (view === 'account' || view === 'password' || view === 'deposit')) view = 'login';

  VIEWS.forEach(v => $(v + 'View').classList.toggle('hidden', v !== view));
  document.querySelector('.wrap').classList.toggle('wide', view === 'account');
  document.body.classList.toggle('pc-login', view === 'login');     // PC-র নতুন লগ ইন ডিজাইন
  document.querySelectorAll('.msg').forEach(m => setMsg(m, ''));
  pcNote('');
  document.querySelectorAll('form').forEach(f => f.reset());
  for (const k in forgotNames) delete forgotNames[k];
  if (view === 'account') loadAccount();
  if (view === 'deposit') loadDeposits();
}

function sessionExpired(){
  clearSession();
  location.hash = 'login';
  route();
  setMsg($('loginView').querySelector('.msg'), 'আবার লগ ইন করুন', 'err');
}

async function loadAccount(){
  const seq = ++loadSeq;
  const msg = $('accountMsg');
  $('statement').innerHTML = loadingHTML('হিসাব আনা হচ্ছে…');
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
    else { $('statement').innerHTML = ''; setMsg(msg, r.message || 'সমস্যা হয়েছে', 'err'); }
  }catch(err){
    console.error(err);
    if (seq === loadSeq){ $('statement').innerHTML = ''; setMsg(msg, 'সংযোগে সমস্যা হয়েছে। রিফ্রেশ করুন।', 'err'); }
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
    setMsg(msg, 'অপেক্ষা করুন…');
    try{
      const r = await customerApi(payload);
      if (r.status === 'ok'){ saveSession(r); done(msg); }
      else if (r.code === 'BAD_SESSION') sessionExpired();
      else setMsg(msg, r.message === 'Unknown action' ? 'সার্ভার আপডেট হয়নি' : (r.message || 'সমস্যা হয়েছে'), 'err');
    }catch(err){
      console.error(err);
      setMsg(msg, 'সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।', 'err');
    }
    btn.disabled = false;
  });
}

const goAccount = () => { location.hash = 'account'; };

onSubmit('signupView', () => {
  const name = $('suName').value.trim(), phone = normPhone($('suPhone').value);
  if (!name) return 'নাম লিখুন';
  if (!phone) return 'সঠিক ফোন নম্বর দিন (01XXXXXXXXX)';
  return {action: 'signup', name, phone};
}, goAccount);

onSubmit('loginView', () => {
  const phone = normPhone($('liPhone').value), password = $('liPass').value.trim();
  if (!phone) return 'সঠিক ফোন নম্বর দিন (01XXXXXXXXX)';
  if (!password) return 'পাসওয়ার্ড দিন';
  return {action: 'login', phone, password};
}, () => {
  if (location.hash === '#password') route();   // পাসওয়ার্ড বদলানোর লিংক থেকে এলে
  else goAccount();
});

onSubmit('passwordView', () => {
  const oldPassword = $('pwOld').value.trim(), newPassword = $('pwNew').value.trim();
  if (!oldPassword) return 'এখনকার পাসওয়ার্ড দিন';
  if (newPassword.length < 4) return 'নতুন পাসওয়ার্ড অন্তত ৪ অক্ষরের দিন';
  if (newPassword !== $('pwAgain').value.trim()) return 'নতুন পাসওয়ার্ড দুই ঘরে মিলছে না';
  return {action: 'changePassword', token: getSession().token, oldPassword, newPassword};
}, msg => { $('passwordView').reset(); setMsg(msg, 'পাসওয়ার্ড বদলানো হয়েছে ✓', 'ok'); });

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
  const msg = `আমি আমার পাসওয়ার্ড ভুলে গেছি।\n${name ? `নাম: ${name}\n` : ''}ফোন নম্বর: ${phone}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

const loginMsg = (text, kind) => setMsg($('loginView').querySelector('.msg'), text, kind);
const NO_ACCOUNT_TEXT = 'এই নম্বরে কোনো অ্যাকাউন্ট নেই';

$('liPhone').addEventListener('input', () => {
  const phone = normPhone($('liPhone').value);
  if (phone) fetchName(phone);
});

// PC-তে "First time password" লেখার জায়গায় বার্তা দেখানো হয়
function pcNote(text){
  const box = $('pcNote');
  box.textContent = text || '';
  $('pcRow').classList.toggle('note', !!text);
}

function forgotClick(e){
  const link = e.currentTarget;
  const phone = normPhone($('liPhone').value);
  if (!phone){
    e.preventDefault();
    if (link.id === 'pcForgot') pcNote('First enter your WhatsApp number, then click');
    else loginMsg('আগে উপরের ঘরে আপনার ফোন নম্বর লিখুন (01XXXXXXXXX)', 'err');
    $('liPhone').focus();
    return;
  }
  const item = fetchName(phone);
  if (item.done){
    if (item.missing){ e.preventDefault(); return link.id === 'pcForgot' ? pcNote(EN[NO_ACCOUNT_TEXT]) : loginMsg(NO_ACCOUNT_TEXT, 'err'); }
    loginMsg(''); pcNote('');
    link.href = forgotURL(phone, item.name);
    return;
  }
  // নাম এখনো আসেনি: ব্রাউজার যেন আটকে না দেয়, তাই ট্যাব এখনই খুলে রাখা
  e.preventDefault();
  loginMsg('অপেক্ষা করুন…');
  const tab = window.open('', '_blank');
  if (tab) tab.opener = null;
  item.promise.then(() => {
    if (item.missing){
      if (tab) tab.close();
      loginMsg('');
      return link.id === 'pcForgot' ? pcNote(EN[NO_ACCOUNT_TEXT]) : loginMsg(NO_ACCOUNT_TEXT, 'err');
    }
    loginMsg(''); pcNote('');
    const url = forgotURL(phone, item.name);
    if (tab) tab.location.href = url; else location.href = url;
  });
}
$('forgotLink').addEventListener('click', forgotClick);
$('pcForgot').addEventListener('click', forgotClick);
$('liPhone').addEventListener('input', () => pcNote(''));

// PC-র লগ ইন: পাসওয়ার্ড দেখানো, Help লিংক, PC/ফোন অনুযায়ী লেখা
$('pcHelp').href = `https://wa.me/${WHATSAPP_NUMBER}`;
$('eyeBtn').addEventListener('click', () => {
  const show = $('liPass').type === 'password';
  $('liPass').type = show ? 'text' : 'password';
  $('eyeBtn').classList.toggle('on', show);
});
function setPlaceholders(){
  $('liPhone').placeholder = pcMedia.matches ? 'Phone Number' : '01XXXXXXXXX';
  $('liPass').placeholder = pcMedia.matches ? 'Password' : 'পাসওয়ার্ড';
}
pcMedia.addEventListener('change', setPlaceholders);
setPlaceholders();

$('reloadBtn').addEventListener('click', loadAccount);
window.addEventListener('hashchange', route);
route();

/* ---------- bKash টাকা জমা ---------- */
const DEP_STATUS = {pending: ['⏳ যাচাই চলছে', 'wait'], approved: ['✓ জমা হয়েছে', 'ok'], rejected: ['✗ বাতিল', 'no']};

function depositListHTML(list){
  if (!list || !list.length) return '';
  return '<div class="dp-title">আপনার অনুরোধ</div>' + list.map(d => {
    const st = DEP_STATUS[d.status] || ['', ''];
    return `<div class="dp-row"><div><b>৳${Number(d.amount).toLocaleString('en-US')}</b><small>${esc(d.time)} • ${esc(d.trx)}</small></div><span class="dp-st ${st[1]}">${st[0]}</span></div>`;
  }).join('');
}

async function loadDeposits(){
  $('bkNum').textContent = BKASH_NUMBER;
  const s = getSession();
  if (!s) return;
  try{
    const r = await customerApi({action: 'depositList', token: s.token});
    if (r.status === 'ok') $('depositList').innerHTML = depositListHTML(r.list);
    else if (r.code === 'BAD_SESSION') sessionExpired();
  }catch(err){ console.error(err); }
}

$('bkCopy').addEventListener('click', () => {
  const done = () => { $('bkCopy').textContent = 'কপি হয়েছে ✓'; setTimeout(() => $('bkCopy').textContent = 'কপি', 1800); };
  if (navigator.clipboard) navigator.clipboard.writeText(BKASH_NUMBER).then(done, () => {});
});

$('depositView').addEventListener('submit', async e => {
  e.preventDefault();
  const form = $('depositView'), msg = form.querySelector('.msg'), btn = form.querySelector('.btn-main');
  if (btn.disabled) return;
  const amount = parseFloat($('dpAmount').value.replace(/[০-৯]/g, c => '০১২৩৪৫৬৭৮৯'.indexOf(c)).replace(/,/g, ''));
  const trxId = $('dpTrx').value.replace(/\s+/g, '').toUpperCase();
  if (!(amount >= 1)) return setMsg(msg, 'টাকার অঙ্ক লিখুন', 'err');
  if (!/^[A-Z0-9]{8,14}$/.test(trxId)) return setMsg(msg, 'TrxID ঠিক নয়। bKash-এর মেসেজ থেকে দেখে লিখুন', 'err');
  btn.disabled = true;
  setMsg(msg, 'অপেক্ষা করুন…');
  try{
    const r = await customerApi({action: 'depositSubmit', token: getSession().token, amount, trxId});
    if (r.status === 'ok'){
      form.querySelectorAll('input').forEach(i => i.value = '');
      $('depositList').innerHTML = depositListHTML(r.list);
      setMsg(msg, 'অনুরোধ জমা হয়েছে। যাচাই হলে হিসাবে যোগ হবে ✓', 'ok');
    } else if (r.code === 'BAD_SESSION') sessionExpired();
    else setMsg(msg, r.message === 'Unknown action' ? 'সার্ভার আপডেট হয়নি' : (r.message || 'সমস্যা হয়েছে'), 'err');
  }catch(err){
    console.error(err);
    setMsg(msg, 'সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।', 'err');
  }
  btn.disabled = false;
});
