/* =====================================================
   দাম হিসাব ও মোট বিল
   ===================================================== */

// ---- Per-file cost calculation (mirrors the original single-file logic) ----
function recalcOne(entry){
  const copies = Math.max(1, parseInt(entry.copies) || 1);
  entry.copies = copies;

  if (entry.status === 'scanning'){
    entry.badgeText = 'স্ক্যান হচ্ছে…';
    entry.total = 0; entry.price = 0; entry.pageCountUsed = 0; entry.ready = false;
    return;
  }
  if (entry.status === 'error'){
    entry.badgeText = 'ফাইল স্ক্যান করতে সমস্যা হয়েছে।';
    entry.total = 0; entry.price = 0; entry.pageCountUsed = 0; entry.ready = false;
    return;
  }

  // কোন কোন পেজ (শুধু একাধিক পেজের PDF)
  entry.selected = null;
  if (entry.totalPages){
    const chosen = parsePages(entry.range, entry.totalPages);
    if (chosen.error){
      entry.badgeText = chosen.error;
      entry.total = 0; entry.price = 0; entry.pageCountUsed = 0; entry.ready = false;
      return;
    }
    entry.selected = chosen.pages;
  }

  const pt = PRINT_TYPES.find(p => p.value === entry.printType);
  if (!pt){
    entry.badgeText = entry.pageColorPercents.length ? 'Print Type বেছে নিন' : 'ফাইল আপলোড হচ্ছে…';
    entry.total = 0; entry.price = 0; entry.pageCountUsed = 0; entry.ready = false;
    return;
  }

  if (pt.mode === 'flat'){
    entry.total = pt.min * copies;
    entry.price = pt.min;
    entry.pageCountUsed = copies;
    entry.badgeText = `Flat rate <b>৳${pt.min.toFixed(2)}/copy</b> — কোনো color scan লাগবে না`;
    entry.ready = true;
    return;
  }

  if (!entry.pageColorPercents.length){
    entry.badgeText = 'ফাইল আপলোড করুন…';
    entry.total = 0; entry.price = 0; entry.pageCountUsed = 0; entry.ready = false;
    return;
  }

  const percents = entry.selected
    ? entry.selected.map(p => entry.pageColorPercents[p - 1])
    : entry.pageColorPercents.slice();

  let units = [];
  if (pt.mode === 'single'){
    percents.forEach(p => units.push(p));
  } else {
    for (let i = 0; i < percents.length; i += 2){
      const a = percents[i];
      const b = (i+1 < percents.length) ? percents[i+1] : a;
      units.push((a+b)/2);
    }
  }

  let subtotal = 0;
  units.forEach(p => { subtotal += pt.min + (pt.max - pt.min) * p; });
  const avgPercent = units.reduce((s,p) => s+p, 0) / units.length;
  const avgPrice = subtotal / units.length;

  entry.badgeText = `Color Coverage: <b>${Math.round(avgPercent*100)}%</b> • <b>৳${avgPrice.toFixed(2)}</b>/${pt.unit} avg — ${units.length} ${pt.unit}${units.length>1?'s':''}`;
  entry.total = subtotal * copies;
  entry.price = subtotal;
  entry.pageCountUsed = units.length * copies;
  entry.ready = true;
}

function recalcAll(){
  let grandTotal = coverItems().reduce((s, c) => s + c.total, 0);
  filesData.forEach(entry => {
    recalcOne(entry);
    updateCardUI(entry);
    if (entry.ready) grandTotal += entry.total;
  });
  currentTotal = grandTotal;
  rTotal.textContent = `৳${grandTotal.toFixed(2)}`;
  updateSubmitState(orderReady(), grandTotal);
}

// ফাইল বা কভার অন্তত একটা, আর সব ফাইলের দাম হিসাব হয়ে গেছে
function orderReady(){
  return (filesData.length > 0 || coverItems().length > 0) && filesData.every(f => f.ready);
}

function updateSubmitState(ready, total){
  const hasName = custNameInput.value.trim().length > 0;
  submitBtn.disabled = sending || !getSession() || !(ready && hasName && total > 0);
}
