// Fetch JSON with cache-bust so daily changes show up
async function getJSON(url){
  const bust = `v=${new Date().toISOString().slice(0,10)}`;
  const res = await fetch(`${url}?${bust}`);
  if(!res.ok) throw new Error('failed to load ' + url);
  return res.json();
}

// Sort by day desc (YYYY-MM-DD) and take 2
function lastTwo(entries){
  return [...entries]
    .filter(e => e && e.day && e.text)
    .sort((a,b)=> (a.day < b.day ? 1 : -1))
    .slice(0,2);
}

// Load updates from backend /passages
async function loadUpdates(){
  const updatesEl = document.getElementById('updates');
  if(!updatesEl) return;
  try{
    // Use backend
    const j = await getJSON(`${BACKEND}/passages`);
    const two = lastTwo(j.passages || []);
    if(two.length === 0){ updatesEl.textContent = 'No updates.'; return; }
    updatesEl.innerHTML = two.map(x => `
      <div style="margin:6px 0;padding:8px;border:1px solid #dfe2e5;border-radius:4px;background:#fff">
        <div><strong>${x.day}</strong></div>
        <div>${x.text}</div>
      </div>
    `).join('');
  }catch(e){
    // Optional fallback to local JSON if backend is down
    try{
      const data = await getJSON('data/progress.json');
      const two = lastTwo(data);
      updatesEl.innerHTML = two.map(x => `
        <div style="margin:6px 0;padding:8px;border:1px solid #dfe2e5;border-radius:4px;background:#fff">
          <div><strong>${x.day}</strong></div>
          <div>${x.text}</div>
        </div>
      `).join('');
    }catch(_){
      updatesEl.textContent = 'Could not load updates.';
    }
  }
}

function setupModal(){
  const modal = document.getElementById('modal');
  const btn = document.getElementById('comment-btn');
  const close = document.getElementById('close-modal');
  if(!modal || !btn || !close) return;
  const show = ()=> modal.classList.add('show');
  const hide = ()=> modal.classList.remove('show');
  btn.addEventListener('click', show);
  close.addEventListener('click', hide);
  window.addEventListener('keydown', (e)=>{ if(e.key === 'Escape') hide(); });
}

document.addEventListener('DOMContentLoaded', ()=>{
  loadUpdates();
  setupModal();
});
