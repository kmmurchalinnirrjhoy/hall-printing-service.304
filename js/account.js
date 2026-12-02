/* =====================================================
   অর্ডার জমার সফল বার্তা (Clear ও Submit বাটনের জায়গায়)
   ===================================================== */

const DONE_TIME = 6000;      // লগইন করা কাস্টমারের বার্তা এতক্ষণ থাকে
let doneTimer = null;

// লগইন করা: শুধু সফল বার্তা, ৬ সেকেন্ড পরে বাটন ফিরে আসে
// লগইন ছাড়া: লগ ইন লিংকসহ, নাম লেখা বা ফাইল দেওয়া পর্যন্ত থাকে
function showSuccess(loggedIn, accountCreated){
  const box = $('orderDone');
  box.innerHTML = '<div>✓ Order submitted successfully!</div>' +
    (loggedIn ? '' : '<div class="ok-link">To view your full statement, <a href="account#login">Log In</a></div>') +
    (accountCreated ? '<div class="ok-note">Log in with your WhatsApp number and password <b>01234</b></div>' : '');
  box.classList.add('show');
  document.querySelector('.actions-row').classList.add('hidden');
  if (loggedIn) doneTimer = setTimeout(hideSuccess, DONE_TIME);
  box.scrollIntoView({behavior: 'smooth', block: 'nearest'});
}

function hideSuccess(){
  clearTimeout(doneTimer);
  $('orderDone').classList.remove('show');
  document.querySelector('.actions-row').classList.remove('hidden');
}
