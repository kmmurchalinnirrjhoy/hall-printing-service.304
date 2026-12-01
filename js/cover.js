/* =====================================================
   কভার পেজ (ল্যাব রিপোর্ট / অ্যাসাইনমেন্ট)
   Department বেছে নিলে তবেই কভার অর্ডারে যোগ হয়
   ===================================================== */

const coverList = document.getElementById('coverList');
const coverBox = document.getElementById('coverBox');

let covers = [];
let coverSeq = 0;

const newCover = () => ({ id: 'c' + (++coverSeq), dept: '', type: Object.keys(COVER_FILES.CSE)[0], color: 'B&W', copies: 1 });
const copiesOf = c => Math.max(1, parseInt(c.copies) || 1);

function optionList(values, selected){
  return values.map(v => `<option value="${esc(v)}"${v === selected ? ' selected' : ''}>${esc(v)}</option>`).join('');
}

function renderCovers(){
  coverList.innerHTML = covers.map(c => `
    <div class="cover-row" data-id="${c.id}">
      <div class="cv-dept"><label>Department</label><select data-key="dept"><option value="">বেছে নিন</option>${optionList(Object.keys(COVER_FILES), c.dept)}</select></div>
      <div class="cv-type"><label>Type</label><select data-key="type">${optionList(Object.keys(COVER_FILES.CSE), c.type)}</select></div>
      <div class="cv-color"><label>Color Type</label><select data-key="color">${optionList(Object.keys(COVER_COLORS), c.color)}</select></div>
      <div class="cv-copy"><label>Copies</label><input type="number" data-key="copies" min="1" step="1" inputmode="numeric" value="${esc(c.copies)}"></div>
      <button type="button" class="cv-rm" aria-label="বাদ দিন">✕</button>
    </div>`).join('');
}

// অর্ডারে যাওয়ার মতো কভার (Department বাছা আছে)
function coverItems(){
  return covers.filter(c => c.dept).map(c => {
    const price = COVER_COLORS[c.color], copies = copiesOf(c);
    return {
      printType: `Cover: ${c.dept} ${c.type} - ${c.color}`,
      copies, pagesUsed: copies, price: price.toFixed(2), total: price * copies,
      coverUrl: COVER_FILES[c.dept][c.type] || ''
    };
  });
}

function resetCovers(){
  covers = [newCover()];
  coverBox.classList.remove('open');      // ফোনে আবার বন্ধ
  renderCovers();
}

function coverChanged(){
  hideSuccess();
  recalcAll();
}

function onCoverEdit(e){
  const row = e.target.closest('.cover-row'), key = e.target.dataset.key;
  if (!row || !key) return;
  const cover = covers.find(c => c.id === row.dataset.id);
  if (key === 'copies') e.target.value = e.target.value.replace(/[^0-9]/g, '');
  cover[key] = e.target.value;
  coverChanged();
}
coverList.addEventListener('input', onCoverEdit);
coverList.addEventListener('change', onCoverEdit);
coverList.addEventListener('focusout', e => {           // ফাঁকা বা 0 রাখলে 1
  if (e.target.dataset.key === 'copies') e.target.value = Math.max(1, parseInt(e.target.value) || 1);
});

coverList.addEventListener('click', e => {
  if (!e.target.closest('.cv-rm')) return;
  const id = e.target.closest('.cover-row').dataset.id;
  covers = covers.filter(c => c.id !== id);
  if (!covers.length) resetCovers(); else renderCovers();
  coverChanged();
});

document.getElementById('coverAdd').addEventListener('click', () => {
  covers.push(newCover());
  renderCovers();
  coverChanged();
});

document.getElementById('coverOpen').addEventListener('click', () => {
  hideSuccess();
  coverBox.classList.add('open');
});

resetCovers();
