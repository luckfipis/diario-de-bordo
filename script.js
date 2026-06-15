'use strict';

// ── Seletores ────────────────────────────────────────
const inputDate  = document.getElementById('inputDate');
const inputTitle = document.getElementById('inputTitle');
const inputDesc  = document.getElementById('inputDesc');
const btnSave    = document.getElementById('btnSave');
const logList    = document.getElementById('logList');
const emptyState = document.getElementById('emptyState');
const entryCount = document.getElementById('entryCount');
const btnInstall = document.getElementById('btnInstall');
const toast      = document.getElementById('toast');

// ── Estado ───────────────────────────────────────────
let entries = [];
let deferredPrompt = null;
let toastTimer = null;

// ── Helpers ──────────────────────────────────────────
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

function showToast(msg) {
  if (toastTimer) clearTimeout(toastTimer);
  toast.textContent = msg;
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

// ── Persistência ─────────────────────────────────────
function saveToStorage() {
  localStorage.setItem('diario-entries', JSON.stringify(entries));
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem('diario-entries');
    entries = raw ? JSON.parse(raw) : [];
  } catch {
    entries = [];
  }
}

// ── Renderização ─────────────────────────────────────
function renderEntries() {
  logList.innerHTML = '';

  const count = entries.length;
  entryCount.textContent = count === 1 ? '1 entrada' : `${count} entradas`;

  if (count === 0) {
    emptyState.removeAttribute('hidden');
    return;
  }

  emptyState.setAttribute('hidden', '');

  // Mais recente primeiro
  const sorted = [...entries].sort((a, b) => {
    if (a.date && b.date) return b.date.localeCompare(a.date);
    return b.createdAt - a.createdAt;
  });

  sorted.forEach(entry => {
    const li = document.createElement('li');
    li.className = 'log-entry';
    li.dataset.id = entry.id;

    li.innerHTML = `
      <div></div>
      <article class="entry-card">
        <div class="entry-card__header">
          <h3 class="entry-card__title">${escapeHtml(entry.title)}</h3>
          ${entry.date ? `<time class="entry-card__date" datetime="${entry.date}">${formatDate(entry.date)}</time>` : ''}
        </div>
        ${entry.desc ? `<p class="entry-card__desc">${escapeHtml(entry.desc)}</p>` : ''}
        <div class="entry-card__footer">
          <button class="btn-remove" data-id="${entry.id}" aria-label="Remover entrada: ${escapeHtml(entry.title)}">
            Remover entrada
          </button>
        </div>
      </article>
    `;

    logList.appendChild(li);
  });
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ── Adicionar entrada ─────────────────────────────────
function addEntry() {
  const title = inputTitle.value.trim();
  const desc  = inputDesc.value.trim();
  const date  = inputDate.value;

  if (!title) {
    showToast('Preencha o título da entrada.');
    inputTitle.focus();
    return;
  }

  const entry = {
    id: generateId(),
    title,
    desc,
    date,
    createdAt: Date.now(),
  };

  entries.unshift(entry);
  saveToStorage();
  renderEntries();

  // Limpa o form
  inputTitle.value = '';
  inputDesc.value  = '';
  // Mantém a data para facilitar múltiplos registros no mesmo dia

  showToast('Entrada registrada.');
  inputTitle.focus();
}

// ── Remover entrada ───────────────────────────────────
function removeEntry(id) {
  entries = entries.filter(e => e.id !== id);
  saveToStorage();
  renderEntries();
  showToast('Entrada removida.');
}

// ── Eventos ───────────────────────────────────────────
btnSave.addEventListener('click', addEntry);

inputTitle.addEventListener('keydown', e => {
  if (e.key === 'Enter') addEntry();
});

logList.addEventListener('click', e => {
  const btn = e.target.closest('.btn-remove');
  if (btn) removeEntry(btn.dataset.id);
});

// ── Install prompt ────────────────────────────────────
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredPrompt = e;
  btnInstall.removeAttribute('hidden');
});

btnInstall.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  if (outcome === 'accepted') {
    btnInstall.setAttribute('hidden', '');
    showToast('App instalado com sucesso!');
  }
  deferredPrompt = null;
});

window.addEventListener('appinstalled', () => {
  btnInstall.setAttribute('hidden', '');
  deferredPrompt = null;
});

// ── Service Worker ────────────────────────────────────
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('service-worker.js')
      .catch(err => console.error('SW registration failed:', err));
  });
}

// ── Init ──────────────────────────────────────────────
(function init() {
  // Define data de hoje como padrão
  const today = new Date().toISOString().split('T')[0];
  inputDate.value = today;

  loadFromStorage();
  renderEntries();
})();
