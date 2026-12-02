/* =====================================================
   ফাইল আপলোড, কালার স্ক্যান ও ফাইল কার্ড
   ===================================================== */

pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

function analyzeColor(ctx, w, h){
  const data = ctx.getImageData(0, 0, w, h).data;
  let colorPixels = 0, totalPixels = 0;
  for (let i = 0; i < data.length; i += 4){
    const r = data[i], g = data[i+1], b = data[i+2], a = data[i+3];
    if (a < 10) continue;
    totalPixels++;
    if (Math.max(r,g,b) - Math.min(r,g,b) > 18) colorPixels++;
  }
  return totalPixels === 0 ? 0 : colorPixels / totalPixels;
}

function optionsHTML(selectedValue){
  let html = `<option value="" disabled ${!selectedValue ? 'selected' : ''}>Select Print Mode</option>`;
  PRINT_TYPES.forEach(pt => {
    html += `<option value="${esc(pt.value)}" ${pt.value === selectedValue ? 'selected' : ''}>${esc(pt.value)}</option>`;
  });
  return html;
}

function renderCard(entry){
  const div = document.createElement('div');
  div.className = 'file-card';
  div.dataset.id = entry.id;
  div.innerHTML = `
    <span class="fname" title="${esc(entry.file.name)}">📄 ${esc(entry.file.name)}</span>
    <div class="f-pages hidden">
      <label>Pages <span class="pageTotal"></span></label>
      <input type="text" class="pageRange" placeholder="All (e.g. 1-4, 8)" autocomplete="off">
    </div>
    <div class="f-mode">
      <label>Print Mode</label>
      <select class="printType">${optionsHTML(entry.printType)}</select>
    </div>
    <div class="f-copy">
      <label>Copies</label>
      <div class="stepper">
        <button type="button" data-action="dec">−</button>
        <input type="text" class="copySet" value="1" inputmode="numeric">
        <button type="button" data-action="inc">+</button>
      </div>
    </div>
    <div class="coverage-badge"><span>Scanning…</span></div>
    <span class="rm" data-action="remove">✕</span>
  `;
  filesList.appendChild(div);
}

function cardEl(entry){
  return filesList.querySelector(`.file-card[data-id="${entry.id}"]`);
}

function updateCardUI(entry){
  const card = cardEl(entry);
  if (!card) return;
  card.querySelector('.coverage-badge').innerHTML = `<span>${entry.badgeText || '…'}</span>`;
}

// ---- Scanning a single uploaded file (async, runs per file) ----
async function scanFile(entry){
  const file = entry.file;
  try{ entry.dataUrl = await readAsDataURL(file); }
  catch(err){ console.error('file read error', err); }

  try{
    if (file.type === 'application/pdf'){
      const buf = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({data: buf}).promise;
      if (pdf.numPages > 1){                     // এক পেজের ফাইলে বাছাই করার কিছু নেই
        entry.totalPages = pdf.numPages;
        const card = cardEl(entry);
        if (card){
          card.classList.add('has-pages');
          card.querySelector('.f-pages').classList.remove('hidden');
          card.querySelector('.pageTotal').textContent = `(${pdf.numPages} pages)`;
        }
      }
      for (let i = 1; i <= pdf.numPages; i++){
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({scale: 1});
        const scale = 220 / Math.max(viewport.width, viewport.height);
        const vp = page.getViewport({scale});
        const canvas = document.createElement('canvas');
        canvas.width = vp.width; canvas.height = vp.height;
        const ctx = canvas.getContext('2d');
        await page.render({canvasContext: ctx, viewport: vp}).promise;
        entry.pageColorPercents.push(analyzeColor(ctx, canvas.width, canvas.height));
        entry.badgeText = `Scanning… (${i}/${pdf.numPages})`;
        updateCardUI(entry);
      }
    } else if (file.type.startsWith('image/')){
      const url = URL.createObjectURL(file);
      const img = await loadImage(url);
      const scale = 220 / Math.max(img.width, img.height);
      const canvas = document.createElement('canvas');
      canvas.width = img.width * scale; canvas.height = img.height * scale;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      entry.pageColorPercents.push(analyzeColor(ctx, canvas.width, canvas.height));
      URL.revokeObjectURL(url);
    } else {
      throw new Error('unsupported type');
    }
    entry.status = 'ready';
  }catch(err){
    console.error(err);
    entry.status = 'error';
  }
  recalcAll();
}

async function addFiles(fileList){
  const arr = Array.from(fileList);
  for (const file of arr){
    if (!(file.type === 'application/pdf' || file.type.startsWith('image/'))){
      alert(`"${file.name}" is not a supported format. Please upload PDF or Image files only.`);
      continue;
    }
    if (file.size > 10 * 1024 * 1024){
      alert(`"${file.name}" exceeds the 10MB file size limit.`);
      continue;
    }
    const entry = {
      id: 'f' + (++idSeq),
      file,
      dataUrl: null,
      pageColorPercents: [],
      copies: 1,
      printType: '',
      status: 'scanning',
      range: '', totalPages: 0, selected: null, cut: null,
      ready: false,
      total: 0, price: 0, pageCountUsed: 0,
      badgeText: 'Scanning…'
    };
    filesData.push(entry);
    renderCard(entry);
    await scanFile(entry);
  }
  recalcAll();
}
