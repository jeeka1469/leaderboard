const STORAGE_KEY = 'leaderboardScores';

// utility
function getScores() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to parse scores', e);
    return [];
  }
}

function setScores(arr) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  renderList();
}

function showMessage(text, timeout = 2500) {
  const m = document.getElementById('message');
  if (!m) return;
  m.textContent = text;
  m.style.display = text ? 'block' : 'none';
  if (timeout) setTimeout(() => { m.textContent = ''; m.style.display = 'none'; }, timeout);
}

function addScore() {
  const nameEl = document.getElementById('playerName');
  const scoreEl = document.getElementById('score');
  if (!nameEl || !scoreEl) return;

  const name = nameEl.value.trim();
  const scoreValue = parseInt(scoreEl.value, 10);

  if (!name) { showMessage('Please enter a player name.'); return; }
  if (Number.isNaN(scoreValue)) { showMessage('Please enter a valid score.'); return; }

  const scores = getScores();
  const item = {
    id: Date.now(),
    name,
    score: scoreValue
  };
  scores.push(item);
  setScores(scores);

  // update last added
  const lastSection = document.getElementById('lastScoreSection');
  const lastDiv = document.getElementById('lastScore');
  if (lastDiv && lastSection) {
    lastDiv.textContent = `${item.name} — ${item.score}`;
    lastSection.style.display = 'block';
  }

  nameEl.value = '';
  scoreEl.value = '';
  showMessage('Score added.');
}

function renderList() {
  const list = document.getElementById('scoreList');
  if (!list) return;
  const scores = getScores();

  // sort descending by score for display
  scores.sort((a, b) => b.score - a.score);

  list.innerHTML = '';
  if (scores.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'No scores yet.';
    li.className = 'empty';
    list.appendChild(li);
    return;
  }

  scores.forEach(item => {
    const li = document.createElement('li');
    li.className = 'score-item';
    li.dataset.id = item.id;

    const content = document.createElement('div');
    content.className = 'score-content';
    content.innerHTML = `<strong class="player-name">${escapeHtml(item.name)}</strong> <span class="player-score">${item.score}</span>`;
    li.appendChild(content);

    const actions = document.createElement('div');
    actions.className = 'score-actions';

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.className = 'btn edit';
    editBtn.onclick = () => startEdit(item.id);
    actions.appendChild(editBtn);

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.className = 'btn delete';
    delBtn.onclick = () => { if (confirm('Delete this score?')) deleteScore(item.id); };
    actions.appendChild(delBtn);

    li.appendChild(actions);
    list.appendChild(li);
  });
}

function startEdit(id) {
  const scores = getScores();
  const idx = scores.findIndex(s => s.id === id);
  if (idx === -1) { showMessage('Score not found.'); return; }
  const item = scores[idx];

  const li = document.querySelector(`#scoreList li[data-id="${id}"]`);
  if (!li) return;

  li.innerHTML = ''; // build edit UI

  const form = document.createElement('div');
  form.className = 'edit-form';

  const nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.value = item.name;
  nameInput.className = 'edit-name';
  form.appendChild(nameInput);

  const scoreInput = document.createElement('input');
  scoreInput.type = 'number';
  scoreInput.value = item.score;
  scoreInput.className = 'edit-score';
  form.appendChild(scoreInput);

  const saveBtn = document.createElement('button');
  saveBtn.textContent = 'Save';
  saveBtn.className = 'btn save';
  saveBtn.onclick = () => saveEdit(id, nameInput.value.trim(), parseInt(scoreInput.value, 10));
  form.appendChild(saveBtn);

  const cancelBtn = document.createElement('button');
  cancelBtn.textContent = 'Cancel';
  cancelBtn.className = 'btn cancel';
  cancelBtn.onclick = renderList;
  form.appendChild(cancelBtn);

  li.appendChild(form);
}

function saveEdit(id, newName, newScore) {
  if (!newName) { showMessage('Name cannot be empty.'); return; }
  if (Number.isNaN(newScore)) { showMessage('Score must be a number.'); return; }

  const scores = getScores();
  const idx = scores.findIndex(s => s.id === id);
  if (idx === -1) { showMessage('Score not found.'); return; }
  scores[idx].name = newName;
  scores[idx].score = newScore;
  setScores(scores);
  showMessage('Score updated.');
}

function deleteScore(id) {
  let scores = getScores();
  const before = scores.length;
  scores = scores.filter(s => s.id !== id);
  if (scores.length === before) { showMessage('Score not found.'); return; }
  setScores(scores);
  showMessage('Score deleted.');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// init on page load
document.addEventListener('DOMContentLoaded', () => {
  renderList();

  // if there's a last added in storage, show the most recent
  const scores = getScores();
  if (scores.length) {
    const last = scores[scores.length - 1];
    const lastSection = document.getElementById('lastScoreSection');
    const lastDiv = document.getElementById('lastScore');
    if (lastDiv && lastSection) {
      lastDiv.textContent = `${last.name} — ${last.score}`;
      lastSection.style.display = 'block';
    }
  }
});