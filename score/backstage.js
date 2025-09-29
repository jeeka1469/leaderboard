(function(){
  const STORAGE_KEY = 'leaderboardScores';

  function getScores(){
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
    catch(e){ console.error(e); return []; }
  }
  function setScores(arr){ localStorage.setItem(STORAGE_KEY, JSON.stringify(arr)); renderList(); }

  const $ = id => document.getElementById(id);

  // wire add button to existing addScore() if defined, else fallback to local add
  document.addEventListener('DOMContentLoaded', () => {
    const addBtn = $('addBtn');
    addBtn.addEventListener('click', () => {
      if (typeof addScore === 'function') {
        addScore();
        // small delay to refresh UI
        setTimeout(renderList, 120);
      } else {
        const name = $('playerName').value.trim();
        const score = parseInt($('score').value, 10);
        if (!name || Number.isNaN(score)) return;
        const arr = getScores();
        arr.push({ id: Date.now(), name, score });
        setScores(arr);
        $('playerName').value = '';
        $('score').value = '';
        showLastAdded();
      }
    });

    // hook secondary UI if add-score.js already sets last
    renderList();
    showLastAdded();
  });

  // Render
  function renderList(){
    const list = $('scoreList');
    if (!list) return;
    const scores = getScores().slice().sort((a,b)=>b.score-a.score);
    list.innerHTML = '';
    if (!scores.length){
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = 'No scores yet.';
      list.appendChild(li);
      return;
    }
    scores.forEach(item => {
      const li = document.createElement('li');
      li.className = 'score-item';
      li.dataset.id = item.id;
      li.innerHTML = `
        <div class="score-meta">
          <div>
            <div class="player-name">${escapeHtml(item.name)}</div>
            <div style="font-size:12px;color:var(--muted);margin-top:6px;">ID: ${item.id}</div>
          </div>
          <div class="player-score">${item.score}</div>
        </div>
        <div class="score-actions">
          <button class="btn edit" data-id="${item.id}">Edit</button>
          <button class="btn delete" data-id="${item.id}">Delete</button>
        </div>
      `;
      list.appendChild(li);
    });

    // attach handlers
    list.querySelectorAll('.btn.edit').forEach(b => b.onclick = e => openEditModal(Number(e.currentTarget.dataset.id)));
    list.querySelectorAll('.btn.delete').forEach(b => b.onclick = e => {
      const id = Number(e.currentTarget.dataset.id);
      if (!confirm('Delete this score?')) return;
      const arr = getScores().filter(s => s.id !== id);
      setScores(arr);
      showMessage('Score removed', 1700);
    });
  }

  // Modal handling
  const backdrop = $('editModalBackdrop');
  const editName = $('editName');
  const editScore = $('editScore');
  const saveBtn = $('saveEditBtn');
  const cancelBtn = $('cancelEdit');

  let currentEditId = null;
  function openEditModal(id){
    const item = getScores().find(s => s.id === id);
    if (!item) { showMessage('Item not found',1500); return; }
    currentEditId = id;
    editName.value = item.name;
    editScore.value = item.score;
    backdrop.style.display = 'flex';
    backdrop.setAttribute('aria-hidden','false');
    // prevent page scroll while modal open
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }
  function closeModal(){
    backdrop.style.display = 'none';
    backdrop.setAttribute('aria-hidden','true');
    currentEditId = null;
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }
  cancelBtn.onclick = closeModal;
  backdrop.onclick = (e) => { if (e.target === backdrop) closeModal(); };
  saveBtn.onclick = () => {
    const name = editName.value.trim();
    const score = parseInt(editScore.value, 10);
    if (!name) { showMessage('Name required',1500); return; }
    if (Number.isNaN(score)) { showMessage('Score must be a number',1500); return; }
    const arr = getScores();
    const idx = arr.findIndex(s => s.id === currentEditId);
    if (idx === -1) { showMessage('Item not found',1500); closeModal(); return; }
    arr[idx].name = name;
    arr[idx].score = score;
    setScores(arr);
    showMessage('Score updated',1500);
    closeModal();
  };

  // Helper UI bits
  function showLastAdded(){
    const arr = getScores();
    if (!arr.length) { $('lastScoreSection').style.display='none'; return; }
    const last = arr[arr.length-1];
    $('lastScore').textContent = `${last.name} — ${last.score}`;
    $('lastScoreSection').style.display = 'block';
  }

  function showMessage(text, timeout=2000){
    // try to use page message element if exists (add-score.js may provide it)
    let m = document.getElementById('message');
    if (!m) {
      m = document.createElement('div');
      m.id='message';
      m.style.position='fixed';
      m.style.right='20px';
      m.style.bottom='20px';
      m.style.background='rgba(0,0,0,0.6)';
      m.style.color='#fff';
      m.style.padding='8px 10px';
      m.style.borderRadius='8px';
      m.style.zIndex='9999';
      document.body.appendChild(m);
    }
    m.textContent = text;
    m.style.display = 'block';
    clearTimeout(m._t);
    m._t = setTimeout(()=>{ m.style.display='none'; m.textContent=''; }, timeout);
  }

  function escapeHtml(str){
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }

  // expose renderList to global (for compatibility)
  window.renderList = renderList;
  window.openEditModal = openEditModal;
  window.showMessage = showMessage;

})();