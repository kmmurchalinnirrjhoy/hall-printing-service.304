/* =====================================================
   PDF থেকে বাছাই করা পেজ আলাদা করা (যেমন 1-4, 8)
   ===================================================== */

// "1-4, 8" → [1,2,3,4,8] (ছোট থেকে বড়, একই পেজ একবার)। ফাঁকা → সব পেজ। ভুল হলে error
function parsePages(text, total){
  const clean = String(text || '')
    .replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d))
    .replace(/[–—]/g, '-')
    .trim();
  const all = () => Array.from({length: total}, (_, i) => i + 1);
  if (!clean) return {pages: all()};

  const picked = new Set();
  for (const part of clean.split(',').map(p => p.trim()).filter(Boolean)){
    const m = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!m) return {error: 'Enter pages like: 1-4, 8'};
    const from = Number(m[1]), to = Number(m[2] || m[1]);
    if (from < 1 || to > total || from > total) return {error: `Pages in this file range from 1 to ${total}`};
    if (from > to) return {error: 'Start page must be smaller, e.g. 1-4'};
    for (let i = from; i <= to; i++) picked.add(i);
  }
  if (!picked.size) return {error: 'Enter pages like: 1-4, 8'};
  return {pages: [...picked].sort((a, b) => a - b)};
}

// যে ফাইল পাঠানো হবে: সব পেজ হলে আসল ফাইল, নইলে বাছাই করা পেজের নতুন PDF
async function fileToSend(entry){
  const whole = {base64: entry.dataUrl ? entry.dataUrl.slice(entry.dataUrl.indexOf(',') + 1) : '', size: entry.file.size};
  const pages = entry.selected;
  if (!entry.totalPages || !pages || pages.length === entry.totalPages) return whole;

  const key = pages.join(',');
  if (entry.cut && entry.cut.key === key) return entry.cut;   // আবার চেষ্টায় হুবহু একই ফাইল

  const source = await PDFLib.PDFDocument.load(await entry.file.arrayBuffer());
  const out = await PDFLib.PDFDocument.create();
  (await out.copyPages(source, pages.map(p => p - 1))).forEach(page => out.addPage(page));
  const base64 = await out.saveAsBase64();
  entry.cut = {key, base64, size: Math.round(base64.length * 0.75)};
  return entry.cut;
}
