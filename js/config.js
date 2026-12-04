/* =====================================================
   সেটিংস — URL, নম্বর, প্রিন্টের দাম এখান থেকে বদলাবেন
   ===================================================== */

// Google Apps Script Web App URL (দুই পেজই এটা ব্যবহার করে)
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzUywkEhr3OapHuvLWD29NsdgHMY727fTj0vPKSv8Kv1PQ96ZkJV3iCpd6TVt24Ojm10g/exec";

// ---- WhatsApp number (country code সহ, + ছাড়া) ----
const WHATSAPP_NUMBER = "8801521794786";

// ---- bKash Personal নম্বর (টাকা জমার জন্য) ----
const BKASH_NUMBER = "01521794786";

// ---- Facebook মেসেজ লিংক ----
const FACEBOOK_URL = "https://www.facebook.com/messages/e2ee/t/9595486410564983";

// ---- বাকি টাকার তাগাদা মেসেজ (WhatsApp) ----
// লেখা ইচ্ছামতো বদলান। {name} {due} {phone} {link} নিজে থেকে বসবে, এগুলোর বানান বদলাবেন না।
// পুরো লেখা ` ` চিহ্নের ভেতরে রাখবেন।

// যার অ্যাকাউন্ট আছে
const REMINDER_MESSAGE = `আসসালামু আলাইকুম {name},
Hall Printing Service এ আপনার বাকি {due}।

সব হিসাব দেখতে লগ ইন করুন:
{link}

ফোন নম্বর: {phone}
পাসওয়ার্ড না বদলে থাকলে: 01234`;

// যার অ্যাকাউন্ট নেই
const REMINDER_MESSAGE_NO_ACCOUNT = `আসসালামু আলাইকুম {name},
Hall Printing Service এ আপনার বাকি {due}।

নিজের হিসাব দেখতে সাইন আপ করুন:
{link}`;

// ---- পাসওয়ার্ড পাঠানোর মেসেজ (WhatsApp) ----
// {name} {phone} {password} {link} নিজে থেকে বসবে
const PASSWORD_MESSAGE = `আসসালামু আলাইকুম {name},
ফোন নম্বর: {phone}
আপনার পাসওয়ার্ড: {password}

পাসওয়ার্ড বদলাতে এখানে চাপুন:
{link}`;

// ---- Print type catalogue (single source of truth for every file card) ----
const PRINT_TYPES = [
  { value:"B&W Single (2.5 tk/page)",        min:2.5, max:7,  unit:'page',  mode:'single' },
  { value:"B&W Both Side (4 tk/sheet)",    min:4, max:15, unit:'sheet', mode:'both'   },
  { value:"Color Single (3.5 tk/page)",      min:3.5, max:8,  unit:'page',  mode:'single' },
  { value:"Color Both Side (6 tk/sheet)",  min:6, max:17, unit:'sheet', mode:'both'   },
  { value:"Passport Photo Print (5 tk/copy)", min:5, max:5, unit:'copy', mode:'flat'  },
];

// ---- কভার পেজ: দাম (প্রতি কপি) ও ড্রাইভের ফাইল ----
// একই ফাইল সাদা-কালো ও রঙিন দুটোতেই যায়। লিংক বদলাতে শুধু ' ' এর ভেতরের লেখা বদলান।
const COVER_COLORS = { 'B&W': 2.30, 'Color': 3.30 };
const COVER_FILES = {
  'CSE': {
    'Lab Report': 'https://drive.google.com/file/d/1DX58I6uMuY1355btUQa9Az_rNAAJ3dBN/view?usp=drive_link',
    'Assignment': 'https://drive.google.com/file/d/1lIlepNDt7tzCLns96fXJ76bMmjf3EbgO/view?usp=drive_link',
  },
  'EEE': {
    'Lab Report': 'https://drive.google.com/file/d/15WA4BiEPITZSTQORmCao49SGp41cb0rV/view?usp=drive_link',
    'Assignment': 'https://drive.google.com/file/d/15WA4BiEPITZSTQORmCao49SGp41cb0rV/view?usp=drive_link',
  },
  'Civil': {
    'Lab Report': 'https://drive.google.com/file/d/1lIlepNDt7tzCLns96fXJ76bMmjf3EbgO/view?usp=drive_link',
    'Assignment': 'https://drive.google.com/file/d/1lIlepNDt7tzCLns96fXJ76bMmjf3EbgO/view?usp=drive_link',
  },
};
