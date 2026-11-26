// ==========================================
// SAFEFIRE MANAGER - APPLICATION PRINCIPALE
// ==========================================

const STORAGE_KEY = 'safefire_manager_data_v5';
const DUE_SOON_DAYS = 60;

const AGENT_BY_TYPE = {
  'Eau + Additif 6L': 'Eau pulvérisée + additif (6 Litres)',
  'CO2 2kg': 'Dioxyde de carbone CO2 (2 kg)',
  'Poudre ABC 9kg': 'Poudre polyvalente ABC (9 kg)',
  'CO2 5kg': 'Dioxyde de carbone CO2 (5 kg)'
};

const DEFAULT_DATA = {
  activeCompanyId: 'comp-1',
  currentUserId: 'user-admin',
  roleView: 'patron',
  statusFilter: 'all',
  accounts: [
    {
      id: 'user-admin',
      name: 'Administrateur',
      username: 'admin',
      password: 'admin123',
      role: 'admin',
      companyId: null
    },
    {
      id: 'user-tech-1',
      name: 'Technicien Bordeaux',
      username: 'tech.bdx',
      password: '1234',
      role: 'technicien',
      companyId: 'comp-1'
    },
    {
      id: 'user-tech-2',
      name: 'Technicien Nord',
      username: 'tech.nord',
      password: '5678',
      role: 'technicien',
      companyId: 'comp-2'
    }
  ],
  companies: [
    {
      id: 'comp-1',
      name: 'Siège Social - Bordeaux',
      address: '24 Cours de l’Intendance, 33000 Bordeaux',
      phone: '05 56 44 10 20',
      email: 'securite@safefire-bordeaux.fr',
      siret: '842 391 054 00018'
    },
    {
      id: 'comp-2',
      name: 'Entrepôt Logistique Nord',
      address: '18 Zone Industrielle des Portes du Nord, 59320 Halluin',
      phone: '03 20 88 45 90',
      email: 'logistique.nord@safefire-client.fr',
      siret: '519 784 230 00024'
    }
  ],
  extincteurs: [
    {
      id: 'ext-1',
      companyId: 'comp-1',
      ref: 'SF-BDX-001',
      type: 'Eau + Additif 6L',
      agent: 'Eau pulvérisée + additif (6 Litres)',
      serialNumber: 'SN-2024-1042',
      mfgYear: '2024',
      emplacement: 'Accueil Principal - RDC',
      statut: 'conforme',
      lastCheck: '2026-11-10',
      nextCheck: '2027-11-10',
      photo: '',
      comments: [
        {
          id: 'cmt-1',
          author: 'Technicien Audit',
          date: '2026-11-10',
          text: 'Goupille intacte, manomètre dans la zone verte, accès dégagé.'
        }
      ]
    },
    {
      id: 'ext-2',
      companyId: 'comp-1',
      ref: 'SF-BDX-002',
      type: 'CO2 2kg',
      agent: 'Dioxyde de carbone CO2 (2 kg)',
      serialNumber: 'SN-2023-5519',
      mfgYear: '2023',
      emplacement: 'Salle Serveurs - Sous-sol',
      statut: 'verifier',
      lastCheck: '2025-12-20',
      nextCheck: '2026-12-20',
      photo: '',
      comments: [
        {
          id: 'cmt-2',
          author: 'Responsable Sécurité',
          date: '2026-11-02',
          text: 'Échéance proche, prévoir pesée de contrôle.'
        }
      ]
    },
    {
      id: 'ext-3',
      companyId: 'comp-2',
      ref: 'SF-NORD-001',
      type: 'Poudre ABC 9kg',
      agent: 'Poudre polyvalente ABC (9 kg)',
      serialNumber: 'SN-2022-0918',
      mfgYear: '2022',
      emplacement: 'Quai de chargement A',
      statut: 'urgent',
      lastCheck: '2025-05-01',
      nextCheck: '2026-05-01',
      photo: '',
      comments: [
        {
          id: 'cmt-3',
          author: 'Auditeur Terrain',
          date: '2026-06-12',
          text: 'Échéance dépassée et flexible à remplacer rapidement.'
        }
      ]
    }
  ]
};

function createUniqueId(prefix = 'id') {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

function cloneDefaultData() {
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

function buildTemporaryEnvironmentPhoto(type, emplacement, variant = 1) {
  const safeType = escapeHtml(type || 'Extincteur');
  const safePlace = escapeHtml(emplacement || 'Zone à vérifier');
  const safeVariant = Number(variant) || 1;

  const isCo2 = String(type || '').toLowerCase().includes('co2');
  const isPowder = String(type || '').toLowerCase().includes('poudre');
  const bodyColor = isCo2 ? '#1e293b' : isPowder ? '#b91c1c' : '#dc2626';
  const bandColor = isCo2 ? '#94a3b8' : isPowder ? '#eab308' : '#38bdf8';

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="640" height="320" viewBox="0 0 640 320">
      <rect width="640" height="320" fill="#f8fafc"/>
      <rect x="0" y="232" width="640" height="88" fill="#e2e8f0"/>
      <rect x="36" y="46" width="170" height="156" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
      <line x1="56" y1="78" x2="184" y2="78" stroke="#e2e8f0" stroke-width="8" stroke-linecap="round"/>
      <line x1="56" y1="106" x2="160" y2="106" stroke="#e2e8f0" stroke-width="8" stroke-linecap="round"/>
      <line x1="56" y1="134" x2="174" y2="134" stroke="#e2e8f0" stroke-width="8" stroke-linecap="round"/>
      <rect x="430" y="62" width="170" height="140" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
      <circle cx="515" cy="132" r="34" fill="#fef2f2" stroke="#fecaca" stroke-width="2"/>
      <text x="515" y="137" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#dc2626">TEMP #${safeVariant}</text>
      <rect x="298" y="84" width="44" height="124" rx="14" fill="${bodyColor}"/>
      <rect x="298" y="112" width="44" height="16" fill="${bandColor}"/>
      <rect x="311" y="68" width="18" height="18" rx="3" fill="#334155"/>
      <path d="M320 72 L356 72 L364 128" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="24" y="244" width="592" height="56" rx="10" fill="#0f172a"/>
      <text x="40" y="266" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#fbbf24">PHOTO TEMPORAIRE • ${safeType}</text>
      <text x="40" y="287" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#ffffff">Lieu : ${safePlace}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function normalizeCompany(comp) {
  return {
    id: comp.id,
    name: comp.name || 'Entreprise sans nom',
    address: comp.address || '',
    phone: comp.phone || '',
    email: comp.email || '',
    siret: comp.siret || ''
  };
}

function normalizeExtincteur(item) {
  const type = item.type || 'Eau + Additif 6L';
  const emplacement = item.emplacement || 'Non renseigné';
  const existingPhoto = typeof item.photo === 'string' ? item.photo.trim() : '';

  return {
    ...item,
    type,
    emplacement,
    agent: item.agent || AGENT_BY_TYPE[type] || type,
    serialNumber: item.serialNumber || 'Non renseigné',
    mfgYear: item.mfgYear || '-',
    photo: existingPhoto || buildTemporaryEnvironmentPhoto(type, emplacement, 1),
    comments: Array.isArray(item.comments) ? item.comments : []
  };
}

function normalizeAccounts(accounts, companies) {
  const validCompanyIds = new Set(companies.map((c) => c.id));
  const fallbackCompanyId = companies[0]?.id || 'comp-1';
  const baseList = Array.isArray(accounts) && accounts.length ? accounts : cloneDefaultData().accounts;

  const normalized = baseList.map((acc) => ({
    id: acc.id || createUniqueId('user'),
    name: acc.name || acc.username || 'Utilisateur',
    username: String(acc.username || '').trim(),
    password: String(acc.password || ''),
    role: acc.role === 'admin' ? 'admin' : 'technicien',
    companyId: acc.role === 'admin'
      ? null
      : (validCompanyIds.has(acc.companyId) ? acc.companyId : fallbackCompanyId)
  }));

  if (!normalized.some((a) => a.role === 'admin')) {
    normalized.unshift(cloneDefaultData().accounts[0]);
  }
  return normalized;
}

let appState = loadState();
let html5QrCodeScanner = null;
let scannerSessionToken = 0;

let photoSelectionMode = 'temp';
let currentNewPhotoDataUrl = '';
let isCustomPhotoSelected = false;
let tempPhotoSeed = 1;
let pendingEditPhoto = '';

// ==========================================
// COMPRESSION & SÉLECTION PHOTO
// ==========================================

function compressImageFile(file, maxWidth = 800, quality = 0.72) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Fichier image invalide'));
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(ev.target?.result || ''));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = String(ev.target?.result || '');
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function updateNewPhotoPreview(dataUrl) {
  const img = document.getElementById('new-photo-preview-img');
  if (img && dataUrl) {
    img.src = dataUrl;
  }
}

function generateTempPhotoForNewForm() {
  if (isCustomPhotoSelected && photoSelectionMode !== 'temp') return;
  const type = document.getElementById('new-type')?.value || 'Extincteur';
  const emplacement = document.getElementById('new-emplacement')?.value?.trim() || 'Zone à vérifier';
  currentNewPhotoDataUrl = buildTemporaryEnvironmentPhoto(type, emplacement, tempPhotoSeed);
  tempPhotoSeed += 1;
  updateNewPhotoPreview(currentNewPhotoDataUrl);
}

function setPhotoMode(mode) {
  photoSelectionMode = ['temp', 'file', 'camera'].includes(mode) ? mode : 'temp';

  const fileInput = document.getElementById('new-ext-photo-file');
  const camInput = document.getElementById('new-ext-photo-camera');
  const labelEl = document.getElementById('photo-source-label');
  const statusEl = document.getElementById('photo-status-text');
  const regenBtn = document.getElementById('btn-regenerate-temp-photo');

  const btnTemp = document.getElementById('btn-mode-temp');
  const btnFile = document.getElementById('btn-mode-file');
  const btnCam = document.getElementById('btn-mode-camera');

  const activeCls = 'px-2 py-1.5 rounded-lg text-[11px] font-bold bg-slate-900 text-white transition';
  const idleCls = 'px-2 py-1.5 rounded-lg text-[11px] font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition';

  if (btnTemp) btnTemp.className = photoSelectionMode === 'temp' ? activeCls : idleCls;
  if (btnFile) btnFile.className = photoSelectionMode === 'file' ? activeCls : idleCls;
  if (btnCam) btnCam.className = photoSelectionMode === 'camera' ? activeCls : idleCls;

  if (regenBtn) regenBtn.classList.toggle('hidden', photoSelectionMode !== 'temp');

  if (photoSelectionMode === 'temp') {
    isCustomPhotoSelected = false;
    if (fileInput) fileInput.value = '';
    if (camInput) camInput.value = '';
    if (labelEl) labelEl.textContent = 'Temporaire';
    if (statusEl) statusEl.textContent = 'Photo temporaire active';
    generateTempPhotoForNewForm();
  } else if (photoSelectionMode === 'file') {
    if (labelEl) labelEl.textContent = 'Galerie';
    if (statusEl && !isCustomPhotoSelected) statusEl.textContent = 'Choix depuis la galerie...';
    fileInput?.click();
  } else if (photoSelectionMode === 'camera') {
    if (labelEl) labelEl.textContent = 'Caméra';
    if (statusEl && !isCustomPhotoSelected) statusEl.textContent = 'Prise de photo sur place...';
    camInput?.click();
  }
}

async function handlePhotoFileSelected(event) {
  const file = event.target?.files?.[0];
  const labelEl = document.getElementById('photo-source-label');
  const statusEl = document.getElementById('photo-status-text');

  if (!file) {
    if (!isCustomPhotoSelected) {
      photoSelectionMode = 'temp';
      setPhotoMode('temp');
    }
    return;
  }

  try {
    currentNewPhotoDataUrl = await compressImageFile(file);
    isCustomPhotoSelected = true;
    updateNewPhotoPreview(currentNewPhotoDataUrl);
    if (labelEl) {
      labelEl.textContent = photoSelectionMode === 'camera' ? 'Caméra' : 'Galerie';
    }
    if (statusEl) {
      statusEl.textContent = photoSelectionMode === 'camera'
        ? 'Photo caméra (remplace temp.)'
        : 'Photo galerie (remplace temp.)';
    }
  } catch (err) {
    console.error('Erreur photo :', err);
    alert('Impossible de lire cette image. La photo temporaire reste active.');
    setPhotoMode('temp');
  }
}

function renderEditPhotoPreview() {
  const box = document.getElementById('edit-photo-preview-box');
  const img = document.getElementById('edit-photo-preview-img');
  if (!box || !img) return;

  if (pendingEditPhoto) {
    img.src = pendingEditPhoto;
    box.classList.remove('hidden');
  } else {
    img.removeAttribute('src');
    box.classList.add('hidden');
  }
}

async function handleEditPhotoChange(event) {
  const file = event.target?.files?.[0];
  if (!file) return;

  try {
    pendingEditPhoto = await compressImageFile(file);
    renderEditPhotoPreview();
  } catch (err) {
    console.error('Erreur photo édition :', err);
    alert('Impossible de charger la photo sélectionnée.');
  }
}

function resetEditPhotoToTemp() {
  const type = document.getElementById('edit-type')?.value || 'Extincteur';
  const emplacement = document.getElementById('edit-emplacement')?.value?.trim() || 'Zone à vérifier';
  const fileInput = document.getElementById('edit-ext-photo');
  if (fileInput) fileInput.value = '';
  pendingEditPhoto = buildTemporaryEnvironmentPhoto(type, emplacement, (Date.now() % 9) + 1);
  renderEditPhotoPreview();
}

// ==========================================
// STOCKAGE & SÉCURITÉ DES RÔLES
// ==========================================

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = cloneDefaultData();
      initial.extincteurs = initial.extincteurs.map(normalizeExtincteur);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    const companies =
      Array.isArray(parsed.companies) && parsed.companies.length
        ? parsed.companies.map(normalizeCompany)
        : cloneDefaultData().companies;

    const accounts = normalizeAccounts(parsed.accounts, companies);
    const currentUserId = accounts.some((a) => a.id === parsed.currentUserId)
      ? parsed.currentUserId
      : accounts[0].id;

    const currentUser = accounts.find((a) => a.id === currentUserId) || accounts[0];
    const validFilters = ['all', 'due_soon', 'urgent', 'verifier', 'conforme'];

    const activeCompanyId =
      currentUser.role === 'technicien' && currentUser.companyId
        ? currentUser.companyId
        : (companies.some((c) => c.id === parsed.activeCompanyId) ? parsed.activeCompanyId : companies[0].id);

    const normalizedState = {
      activeCompanyId,
      currentUserId,
      roleView: currentUser.role === 'technicien' ? 'technicien' : (parsed.roleView === 'technicien' ? 'technicien' : 'patron'),
      statusFilter: validFilters.includes(parsed.statusFilter) ? parsed.statusFilter : 'all',
      accounts,
      companies,
      extincteurs: Array.isArray(parsed.extincteurs)
        ? parsed.extincteurs.map(normalizeExtincteur)
        : cloneDefaultData().extincteurs.map(normalizeExtincteur)
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizedState));
    } catch (e) {
      console.error('Erreur mise à jour localStorage :', e);
    }

    return normalizedState;
  } catch (e) {
    console.error('Erreur lecture localStorage :', e);
    const fallback = cloneDefaultData();
    fallback.extincteurs = fallback.extincteurs.map(normalizeExtincteur);
    return fallback;
  }
}

function getCurrentUser() {
  return appState.accounts.find((a) => a.id === appState.currentUserId) || appState.accounts[0];
}

function isAdmin() {
  return getCurrentUser()?.role === 'admin';
}

function enforceUserScope() {
  const user = getCurrentUser();
  if (!user) return;
  if (user.role === 'technicien' && user.companyId) {
    const exists = appState.companies.some((c) => c.id === user.companyId);
    if (exists) {
      appState.activeCompanyId = user.companyId;
      appState.roleView = 'technicien';
    }
  }
}

function saveState() {
  enforceUserScope();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (e) {
    console.error('Erreur sauvegarde localStorage :', e);
    alert('Espace de stockage local saturé (certaines photos sont peut-être trop volumineuses).');
  }
  renderAll();
}

function toLocalISO(dateObj) {
  const d = dateObj instanceof Date && !Number.isNaN(dateObj.getTime()) ? dateObj : new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDateFR(dateStr) {
  if (!dateStr) return '-';
  const isoMatch = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
  }
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr);
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function addOneYear(dateStr) {
  const base = dateStr ? new Date(`${dateStr}T12:00:00`) : new Date();
  const d = Number.isNaN(base.getTime()) ? new Date() : base;
  d.setFullYear(d.getFullYear() + 1);
  return toLocalISO(d);
}

function getTodayISO() {
  return toLocalISO(new Date());
}

function getDaysUntilDue(nextCheckStr) {
  if (!nextCheckStr) return null;
  const dueDate = new Date(`${nextCheckStr}T00:00:00`);
  if (Number.isNaN(dueDate.getTime())) return null;

  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = dueDate.getTime() - todayMidnight.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

function isDueSoon(ext) {
  const days = getDaysUntilDue(ext.nextCheck);
  return days !== null && days <= DUE_SOON_DAYS;
}

function syncAgentWithType() {
  const typeEl = document.getElementById('new-type');
  const agentEl = document.getElementById('new-agent');
  if (!typeEl || !agentEl) return;
  if (AGENT_BY_TYPE[typeEl.value]) {
    agentEl.value = AGENT_BY_TYPE[typeEl.value];
  }
}

// ==========================================
// CONNEXION & COMPTES TECHNICIENS PAR ENTREPRISE
// ==========================================

function openLoginModal() {
  renderLoginQuickAccounts();
  document.getElementById('login-modal')?.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeLoginModal() {
  document.getElementById('login-modal')?.classList.add('hidden');
}

function loginAsAccount(accountId) {
  const acc = appState.accounts.find((a) => a.id === accountId);
  if (!acc) return;

  appState.currentUserId = acc.id;
  if (acc.role === 'technicien' && acc.companyId) {
    appState.activeCompanyId = acc.companyId;
    appState.roleView = 'technicien';
  } else {
    appState.roleView = 'patron';
  }

  closeLoginModal();
  closeAccountsModal();
  closeCompanyModal();
  saveState();
}

function handleLoginSubmit(event) {
  event.preventDefault();
  const username = String(document.getElementById('login-username')?.value || '').trim().toLowerCase();
  const password = String(document.getElementById('login-password')?.value || '').trim();

  const acc = appState.accounts.find(
    (a) => String(a.username).toLowerCase() === username && String(a.password) === password
  );

  if (!acc) {
    alert('Identifiant ou mot de passe incorrect.');
    return;
  }

  document.getElementById('login-username').value = '';
  document.getElementById('login-password').value = '';
  loginAsAccount(acc.id);
}

function renderLoginQuickAccounts() {
  const container = document.getElementById('login-quick-accounts');
  if (!container) return;

  container.innerHTML = `
    <div class="font-bold text-slate-700 mb-1">Accès rapide (comptes enregistrés) :</div>
    <div class="space-y-1.5 max-h-40 overflow-y-auto">
      ${appState.accounts
        .map((acc) => {
          const comp = appState.companies.find((c) => c.id === acc.companyId);
          const isCurrent = acc.id === appState.currentUserId;
          const scopeLabel =
            acc.role === 'admin'
              ? 'Admin • Toutes les entreprises'
              : `Technicien • ${comp ? comp.name : 'Entreprise assignée'}`;

          return `
            <button type="button" onclick="loginAsAccount('${escapeAttr(acc.id)}')" class="w-full text-left p-2.5 rounded-xl border transition flex items-center justify-between gap-2 ${
              isCurrent ? 'border-red-300 bg-red-50/50' : 'border-slate-200 hover:bg-slate-50'
            }">
              <div>
                <div class="font-bold text-slate-900">${escapeHtml(acc.name)} <span class="text-slate-400 font-normal">(${escapeHtml(acc.username)} / ${escapeHtml(acc.password)})</span></div>
                <div class="text-[10px] text-slate-500">${escapeHtml(scopeLabel)}</div>
              </div>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${
                isCurrent ? 'bg-red-600 text-white' : 'bg-slate-200 text-slate-700'
              }">${isCurrent ? 'Actif' : 'Choisir'}</span>
            </button>
          `;
        })
        .join('')}
    </div>
  `;
}

function openAccountsModal() {
  if (!isAdmin()) {
    alert('Seul le compte Admin peut gérer les comptes techniciens.');
    return;
  }
  renderAccountsModal();
  document.getElementById('accounts-modal')?.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeAccountsModal() {
  document.getElementById('accounts-modal')?.classList.add('hidden');
}

function renderAccountsModal() {
  const select = document.getElementById('new-tech-company');
  if (select) {
    select.innerHTML = appState.companies
      .map((c) => `<option value="${escapeAttr(c.id)}">${escapeHtml(c.name)}</option>`)
      .join('');
  }

  const list = document.getElementById('tech-accounts-list');
  if (!list) return;

  const techAccounts = appState.accounts.filter((a) => a.role === 'technicien');
  if (!techAccounts.length) {
    list.innerHTML = `<p class="text-xs text-slate-400 italic">Aucun compte technicien créé.</p>`;
    return;
  }

  list.innerHTML = techAccounts
    .map((acc) => {
      const comp = appState.companies.find((c) => c.id === acc.companyId);
      return `
        <div class="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3 text-xs">
          <div>
            <div class="font-bold text-slate-900">${escapeHtml(acc.name)}</div>
            <div class="text-[11px] text-slate-500">
              Identifiant : <strong>${escapeHtml(acc.username)}</strong> • Code : <code class="font-mono">${escapeHtml(acc.password)}</code>
            </div>
            <div class="text-[11px] font-semibold text-red-600 mt-0.5">
              Entreprise : ${escapeHtml(comp ? comp.name : 'Non assignée')}
            </div>
          </div>
          <button type="button" onclick="deleteTechAccount('${escapeAttr(acc.id)}')" class="px-2.5 py-1 rounded-lg bg-red-100 text-red-700 text-[11px] font-bold hover:bg-red-200 transition">
            Suppr.
          </button>
        </div>
      `;
    })
    .join('');
}

function handleCreateTechAccount(event) {
  event.preventDefault();
  if (!isAdmin()) {
    alert('Action réservée au compte Admin.');
    return;
  }

  const name = String(document.getElementById('new-tech-name')?.value || '').trim();
  const companyId = document.getElementById('new-tech-company')?.value || '';
  const username = String(document.getElementById('new-tech-username')?.value || '').trim().toLowerCase();
  const password = String(document.getElementById('new-tech-password')?.value || '').trim();

  if (!name || !companyId || !username || !password) return;

  if (appState.accounts.some((a) => String(a.username).toLowerCase() === username)) {
    alert('Cet identifiant est déjà utilisé.');
    return;
  }

  appState.accounts.push({
    id: createUniqueId('user-tech'),
    name,
    username,
    password,
    role: 'technicien',
    companyId
  });

  event.target.reset();
  saveState();
  renderAccountsModal();
}

function deleteTechAccount(accountId) {
  if (!isAdmin()) return;
  appState.accounts = appState.accounts.filter((a) => a.id !== accountId || a.role === 'admin');
  saveState();
  renderAccountsModal();
}

function renderSessionBar() {
  const user = getCurrentUser();
  const company = appState.companies.find((c) => c.id === appState.activeCompanyId);
  const nameEl = document.getElementById('session-user-name');
  const badgeEl = document.getElementById('session-scope-badge');
  const btnAccounts = document.getElementById('btn-admin-accounts');

  if (nameEl && user) {
    nameEl.textContent = user.name;
  }

  if (badgeEl && user) {
    if (user.role === 'admin') {
      badgeEl.textContent = 'Admin • Accès complet (toutes entreprises)';
      badgeEl.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-600/20 text-red-400 border border-red-500/30';
    } else {
      badgeEl.textContent = `Technicien • Parc : ${company ? company.name : 'Entreprise assignée'}`;
      badgeEl.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
    }
  }

  if (btnAccounts) {
    btnAccounts.classList.toggle('hidden', !isAdmin());
  }
}

// ==========================================
// EXPORT CSV DU SITE ACTIF
// ==========================================

function escapeCsvCell(value) {
  const str = String(value ?? '').replaceAll('"', '""');
  return `"${str}"`;
}

function exportCompanyCsv() {
  const company = appState.companies.find((c) => c.id === appState.activeCompanyId) || appState.companies[0];
  if (!company) return;

  const items = appState.extincteurs.filter((e) => e.companyId === company.id);

  const lines = [
    ['Entreprise', company.name, 'SIRET', company.siret || ''].map(escapeCsvCell).join(';'),
    ['Adresse', company.address || '', 'Téléphone', company.phone || '', 'E-mail', company.email || ''].map(escapeCsvCell).join(';'),
    '',
    [
      'Référence QR',
      'Statut',
      'Type',
      'Agent / Capacité',
      'Emplacement',
      'N° Série',
      'Année Fabrication',
      'Dernière Vérification',
      'Prochaine Échéance',
      'Photo Enregistrée',
      'Commentaires'
    ]
      .map(escapeCsvCell)
      .join(';')
  ];

  items.forEach((ext) => {
    const commentsSummary = (ext.comments || [])
      .map((c) => `[${formatDateFR(c.date)} - ${c.author || 'Technicien'}] ${c.text}`)
      .join(' | ');

    lines.push(
      [
        ext.ref,
        ext.statut,
        ext.type,
        ext.agent || ext.type,
        ext.emplacement,
        ext.serialNumber || '',
        ext.mfgYear || '',
        ext.lastCheck || '',
        ext.nextCheck || '',
        ext.photo ? 'Oui' : 'Non',
        commentsSummary
      ]
        .map(escapeCsvCell)
        .join(';')
    );
  });

  const csvContent = `﻿${lines.join('\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const slug = company.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const link = document.createElement('a');
  link.href = url;
  link.download = `safefire-${slug || 'site'}-${getTodayISO()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ==========================================
// VUE ADMIN / TECHNICIEN & FILTRES
// ==========================================

function setRoleView(role) {
  if (!isAdmin()) {
    appState.roleView = 'technicien';
    saveState();
    return;
  }
  appState.roleView = role === 'technicien' ? 'technicien' : 'patron';
  if (appState.roleView === 'technicien' && appState.statusFilter === 'all') {
    appState.statusFilter = 'due_soon';
  } else if (appState.roleView === 'patron' && appState.statusFilter === 'due_soon') {
    appState.statusFilter = 'all';
  }
  saveState();
}

function renderRoleView() {
  const adminUser = isAdmin();
  const isTech = !adminUser || appState.roleView === 'technicien';
  const badge = document.getElementById('role-badge');
  const title = document.getElementById('role-title');
  const subtitle = document.getElementById('role-subtitle');
  const switcher = document.getElementById('admin-role-switcher');
  const btnPatron = document.getElementById('btn-role-patron');
  const btnTech = document.getElementById('btn-role-technicien');
  const quickBar = document.getElementById('technician-quick-bar');
  const manageCompBtn = document.getElementById('btn-manage-companies');
  const compBarSub = document.getElementById('company-bar-subtitle');

  if (switcher) {
    switcher.classList.toggle('hidden', !adminUser);
  }

  if (manageCompBtn) {
    manageCompBtn.classList.toggle('hidden', !adminUser);
  }

  if (compBarSub) {
    compBarSub.textContent = adminUser
      ? 'Sélectionnez le parc à auditer ou gérez vos sites'
      : 'Votre compte technicien est affecté uniquement à cette entreprise';
  }

  if (badge) {
    badge.textContent = !adminUser ? 'Compte Technicien' : (isTech ? 'Aperçu Technicien' : 'Mode Admin');
    badge.className = isTech
      ? 'px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950 uppercase'
      : 'px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white uppercase';
  }

  if (title) {
    title.textContent = !adminUser
      ? 'Gestion du Parc & Contrôle Terrain (Entreprise assignée)'
      : (isTech ? 'Intervention Terrain, Scan & Mise à Jour' : 'Pilotage & Conformité Multi-Sites');
  }

  if (subtitle) {
    subtitle.textContent = !adminUser
      ? 'Ajoutez un extincteur (photo temp., galerie ou caméra), modifiez ou validez les contrôles de votre entreprise.'
      : (isTech
        ? 'Accédez rapidement aux fiches, lisez l’historique des commentaires et mettez à jour le statut sur place.'
        : 'Visualisez les urgences, échéances proches et coordonnées clients en un coup d’œil.');
  }

  if (btnPatron && btnTech) {
    btnPatron.className = isTech
      ? 'px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-300 hover:text-white transition flex items-center gap-1.5'
      : 'px-3.5 py-1.5 rounded-lg text-xs font-bold bg-red-600 text-white transition flex items-center gap-1.5';

    btnTech.className = isTech
      ? 'px-3.5 py-1.5 rounded-lg text-xs font-bold bg-amber-400 text-slate-950 transition flex items-center gap-1.5'
      : 'px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-300 hover:text-white transition flex items-center gap-1.5';
  }

  if (quickBar) {
    quickBar.classList.toggle('hidden', !isTech);
  }
}

function setStatusFilter(filter) {
  const validFilters = ['all', 'due_soon', 'urgent', 'verifier', 'conforme'];
  appState.statusFilter = validFilters.includes(filter) ? filter : 'all';
  saveState();
}

function renderFilterButtons() {
  const buttons = {
    all: { el: document.getElementById('filter-all'), active: 'bg-slate-900 text-white', inactive: 'bg-slate-100 text-slate-700 hover:bg-slate-200' },
    due_soon: { el: document.getElementById('filter-due-soon'), active: 'bg-blue-600 text-white', inactive: 'bg-blue-50 text-blue-700 hover:bg-blue-100' },
    urgent: { el: document.getElementById('filter-urgent'), active: 'bg-red-600 text-white', inactive: 'bg-red-50 text-red-700 hover:bg-red-100' },
    verifier: { el: document.getElementById('filter-verifier'), active: 'bg-amber-500 text-slate-950', inactive: 'bg-amber-50 text-amber-700 hover:bg-amber-100' },
    conforme: { el: document.getElementById('filter-conforme'), active: 'bg-emerald-600 text-white', inactive: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' }
  };

  Object.entries(buttons).forEach(([key, cfg]) => {
    if (!cfg.el) return;
    cfg.el.className = `filter-btn px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${appState.statusFilter === key ? cfg.active : cfg.inactive}`;
  });
}

// ==========================================
// NAVIGATION & ONGLETS
// ==========================================

function ensureIosTabStyleRule() {
  const styleId = 'safefire-ios-nav-fix';
  if (document.getElementById(styleId)) return;
  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    .nav-btn,
    [id^="nav-"] {
      -webkit-appearance: none !important;
      appearance: none !important;
      -webkit-tap-highlight-color: transparent !important;
      opacity: 1 !important;
      filter: none !important;
    }
    .nav-btn.is-tab-active,
    [id^="nav-"].is-tab-active {
      background-color: #dc2626 !important;
      background: #dc2626 !important;
      color: #ffffff !important;
      -webkit-text-fill-color: #ffffff !important;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.15) !important;
    }
    .nav-btn.is-tab-active svg,
    .nav-btn.is-tab-active i,
    [id^="nav-"].is-tab-active svg,
    [id^="nav-"].is-tab-active i {
      color: #ffffff !important;
      stroke: #ffffff !important;
    }
    .nav-btn:not(.is-tab-active),
    [id^="nav-"]:not(.is-tab-active) {
      background-color: transparent !important;
      background: transparent !important;
      color: #cbd5e1 !important;
      -webkit-text-fill-color: #cbd5e1 !important;
      box-shadow: none !important;
    }
  `;
  (document.head || document.documentElement).appendChild(style);
}

function resolveButtonTab(btn) {
  const candidates = [
    btn.dataset.tab,
    btn.dataset.navTab,
    btn.getAttribute('onclick'),
    btn.id
  ];

  for (const val of candidates) {
    if (!val) continue;
    const match = String(val).match(/['"]?(home|dashboard|print|scan)['"]?/i);
    if (match) return match[1].toLowerCase();
  }
  return '';
}

function syncActiveNavButtons(targetTab) {
  ensureIosTabStyleRule();

  const validTabs = ['home', 'dashboard', 'print', 'scan'];
  const activeTab = validTabs.includes(targetTab) ? targetTab : 'home';

  const selector =
    '.nav-btn, [data-tab], [data-nav-tab], #nav-home, #nav-dashboard, #nav-print, #nav-scan, [id^="nav-"], nav button';

  document.querySelectorAll(selector).forEach((btn) => {
    const btnTab = resolveButtonTab(btn);
    if (!validTabs.includes(btnTab)) return;

    const isSelected = btnTab === activeTab;

    btn.classList.remove(
      'bg-red-600',
      '!bg-red-600',
      'bg-red-700',
      'text-white',
      '!text-white',
      'shadow',
      'bg-slate-900',
      'bg-slate-800',
      'bg-slate-700',
      'bg-slate-600',
      'bg-slate-500',
      'bg-slate-400',
      'bg-gray-900',
      'bg-gray-800',
      'bg-gray-700',
      'bg-gray-600',
      'bg-gray-500',
      'bg-gray-400',
      'bg-zinc-800',
      'bg-zinc-700',
      'bg-zinc-600',
      'bg-neutral-700',
      'bg-neutral-600',
      'opacity-50',
      'opacity-60',
      'opacity-70',
      'opacity-75',
      'opacity-80'
    );

    btn.classList.toggle('is-tab-active', isSelected);
    btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');

    if (isSelected) {
      btn.classList.remove('text-slate-300', 'text-slate-400', 'text-gray-300');
      btn.classList.add('bg-red-600', 'text-white', 'shadow');
      btn.style.setProperty('background-color', '#dc2626', 'important');
      btn.style.setProperty('background', '#dc2626', 'important');
      btn.style.setProperty('color', '#ffffff', 'important');
      btn.style.setProperty('-webkit-text-fill-color', '#ffffff', 'important');
      btn.style.setProperty('opacity', '1', 'important');
    } else {
      btn.classList.remove('bg-red-600', 'text-white', 'shadow');
      btn.classList.add('text-slate-300');
      btn.style.setProperty('background-color', 'transparent', 'important');
      btn.style.setProperty('background', 'transparent', 'important');
      btn.style.setProperty('color', '#cbd5e1', 'important');
      btn.style.setProperty('-webkit-text-fill-color', '#cbd5e1', 'important');
      btn.style.setProperty('opacity', '1', 'important');
    }
  });
}

function getCurrentActiveTab() {
  const visibleView = Array.from(document.querySelectorAll('.tab-content')).find(
    (el) => !el.classList.contains('hidden')
  );
  if (visibleView && visibleView.id && visibleView.id.startsWith('view-')) {
    return visibleView.id.replace(/^view-/, '');
  }
  return 'home';
}

function switchTab(tabName) {
  const validTabs = ['home', 'dashboard', 'print', 'scan'];
  const target = validTabs.includes(tabName) ? tabName : 'home';

  document.querySelectorAll('.tab-content').forEach((el) => {
    el.classList.add('hidden');
  });

  const activeView = document.getElementById(`view-${target}`);
  if (activeView) activeView.classList.remove('hidden');

  syncActiveNavButtons(target);

  if (target === 'print') {
    stopScanner();
    renderPrintGrid();
  } else if (target === 'scan') {
    renderScanSection();
    initScanner();
  } else {
    stopScanner();
  }

  if (window.lucide) lucide.createIcons();
}

// ==========================================
// RENDU GLOBAL
// ==========================================

function renderAll() {
  enforceUserScope();
  renderSessionBar();
  renderHomeStats();
  renderRoleView();
  renderFilterButtons();
  renderCompanySelectors();
  renderActiveCompanyDetails();
  renderDashboardStats();
  renderExtincteursTable();
  if (!document.getElementById('view-print')?.classList.contains('hidden')) {
    renderPrintGrid();
  }
  if (!document.getElementById('view-scan')?.classList.contains('hidden')) {
    renderScanSection();
  }
  syncActiveNavButtons(getCurrentActiveTab());
  if (window.lucide) lucide.createIcons();
}

function renderHomeStats() {
  const user = getCurrentUser();
  const visibleCompanies = isAdmin()
    ? appState.companies
    : appState.companies.filter((c) => c.id === user.companyId);

  const visibleExtincteurs = isAdmin()
    ? appState.extincteurs
    : appState.extincteurs.filter((e) => e.companyId === user.companyId);

  const total = visibleExtincteurs.length;
  const companiesCount = visibleCompanies.length;
  const conformes = visibleExtincteurs.filter((e) => e.statut === 'conforme').length;
  const alertes = visibleExtincteurs.filter((e) => e.statut !== 'conforme').length;

  const scopeTitle = document.getElementById('home-stats-scope-title');
  if (scopeTitle) {
    scopeTitle.innerHTML = isAdmin()
      ? `<i data-lucide="bar-chart-3" class="w-3.5 h-3.5 text-red-500"></i> Situation Globale du Parc`
      : `<i data-lucide="bar-chart-3" class="w-3.5 h-3.5 text-red-500"></i> Parc : ${escapeHtml(visibleCompanies[0]?.name || 'Mon site')}`;
  }

  const elTotal = document.getElementById('home-stat-total');
  const elCompanies = document.getElementById('home-stat-companies');
  const elConforme = document.getElementById('home-stat-conforme');
  const elAlertes = document.getElementById('home-stat-alertes');
  const elLastCheck = document.getElementById('home-last-check');

  if (elTotal) elTotal.textContent = total;
  if (elCompanies) elCompanies.textContent = companiesCount;
  if (elConforme) elConforme.textContent = conformes;
  if (elAlertes) elAlertes.textContent = alertes;

  if (elLastCheck) {
    const dates = visibleExtincteurs.map((e) => e.lastCheck).filter(Boolean).sort();
    elLastCheck.textContent = dates.length ? formatDateFR(dates[dates.length - 1]) : 'Aucun contrôle';
  }
}

function renderCompanySelectors() {
  const dashSelect = document.getElementById('company-selector');
  const printSelect = document.getElementById('print-company-selector');
  const subtitle = document.getElementById('add-ext-subtitle');

  const user = getCurrentUser();
  const allowedCompanies = isAdmin()
    ? appState.companies
    : appState.companies.filter((c) => c.id === user.companyId);

  const activeCompany = allowedCompanies.find((c) => c.id === appState.activeCompanyId) || allowedCompanies[0];
  if (activeCompany) {
    appState.activeCompanyId = activeCompany.id;
    if (subtitle) subtitle.textContent = `Pour : ${activeCompany.name}`;
  }

  const optionsHtml = allowedCompanies
    .map((c) => `<option value="${escapeAttr(c.id)}" ${c.id === appState.activeCompanyId ? 'selected' : ''}>${escapeHtml(c.name)}</option>`)
    .join('');

  if (dashSelect) {
    dashSelect.innerHTML = optionsHtml;
    dashSelect.disabled = !isAdmin();
  }
  if (printSelect) {
    printSelect.innerHTML = optionsHtml;
    printSelect.disabled = !isAdmin();
  }
}

function renderActiveCompanyDetails() {
  const container = document.getElementById('active-company-details');
  if (!container) return;

  const comp = appState.companies.find((c) => c.id === appState.activeCompanyId) || appState.companies[0];
  if (!comp) return;

  container.innerHTML = `
    <div class="bg-slate-50 rounded-xl p-3 border border-slate-100 flex items-start gap-2.5">
      <i data-lucide="map-pin" class="w-4 h-4 text-red-500 shrink-0 mt-0.5"></i>
      <div>
        <span class="block text-[10px] uppercase font-bold text-slate-400">Adresse</span>
        <span class="font-semibold text-slate-800">${escapeHtml(comp.address || 'Non renseignée')}</span>
      </div>
    </div>
    <div class="bg-slate-50 rounded-xl p-3 border border-slate-100 flex items-start gap-2.5">
      <i data-lucide="phone" class="w-4 h-4 text-red-500 shrink-0 mt-0.5"></i>
      <div>
        <span class="block text-[10px] uppercase font-bold text-slate-400">Téléphone</span>
        <span class="font-semibold text-slate-800">${escapeHtml(comp.phone || 'Non renseigné')}</span>
      </div>
    </div>
    <div class="bg-slate-50 rounded-xl p-3 border border-slate-100 flex items-start gap-2.5">
      <i data-lucide="mail" class="w-4 h-4 text-red-500 shrink-0 mt-0.5"></i>
      <div class="min-w-0">
        <span class="block text-[10px] uppercase font-bold text-slate-400">E-mail</span>
        <span class="font-semibold text-slate-800 break-all">${escapeHtml(comp.email || 'Non renseigné')}</span>
      </div>
    </div>
    <div class="bg-slate-50 rounded-xl p-3 border border-slate-100 flex items-start gap-2.5">
      <i data-lucide="file-text" class="w-4 h-4 text-red-500 shrink-0 mt-0.5"></i>
      <div>
        <span class="block text-[10px] uppercase font-bold text-slate-400">SIRET</span>
        <span class="font-mono font-bold text-slate-800">${escapeHtml(comp.siret || 'Non renseigné')}</span>
      </div>
    </div>
  `;
}

function renderDashboardStats() {
  const items = appState.extincteurs.filter((e) => e.companyId === appState.activeCompanyId);
  const total = items.length;
  const conforme = items.filter((e) => e.statut === 'conforme').length;
  const verifier = items.filter((e) => e.statut === 'verifier').length;
  const urgent = items.filter((e) => e.statut === 'urgent').length;

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setText('stat-total', total);
  setText('stat-conforme', conforme);
  setText('stat-verifier', verifier);
  setText('stat-urgent', urgent);
}

function getStatusBadge(statut) {
  switch (statut) {
    case 'conforme':
      return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>Conforme</span>`;
    case 'verifier':
      return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200"><span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>À vérifier</span>`;
    default:
      return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-50 text-red-700 border border-red-200"><span class="w-1.5 h-1.5 rounded-full bg-red-500"></span>Urgent</span>`;
  }
}

function renderDueBadge(nextCheckStr) {
  const days = getDaysUntilDue(nextCheckStr);
  if (days === null) return '';
  if (days < 0) {
    return `<span class="block mt-1 text-[10px] font-bold text-red-600">Dépassée (${Math.abs(days)}j)</span>`;
  }
  if (days <= DUE_SOON_DAYS) {
    return `<span class="block mt-1 text-[10px] font-bold text-blue-600">Dans ${days}j</span>`;
  }
  return '';
}

function renderExtincteursTable() {
  const tbody = document.getElementById('extincteurs-table-body');
  if (!tbody) return;

  const searchTerm = (document.getElementById('search-extincteur-input')?.value || '').trim().toLowerCase();

  let items = appState.extincteurs.filter((e) => e.companyId === appState.activeCompanyId);

  if (appState.statusFilter === 'due_soon') {
    items = items.filter((e) => isDueSoon(e));
  } else if (appState.statusFilter !== 'all') {
    items = items.filter((e) => e.statut === appState.statusFilter);
  }

  if (searchTerm) {
    items = items.filter(
      (e) =>
        String(e.ref || '').toLowerCase().includes(searchTerm) ||
        String(e.type || '').toLowerCase().includes(searchTerm) ||
        String(e.emplacement || '').toLowerCase().includes(searchTerm) ||
        String(e.serialNumber || '').toLowerCase().includes(searchTerm)
    );
  }

  if (!items.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="p-8 text-center text-slate-400">
          Aucun extincteur ne correspond au filtre ou à la recherche sélectionnée.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = items
    .map((ext) => {
      const notesCount = Array.isArray(ext.comments) ? ext.comments.length : 0;
      const safeId = escapeAttr(ext.id);
      return `
        <tr class="hover:bg-slate-50/80 transition">
          <td class="p-4 whitespace-nowrap">${getStatusBadge(ext.statut)}</td>
          <td class="p-4 whitespace-nowrap">
            <button type="button" onclick="openExtincteurDetail('${safeId}')" class="font-mono font-bold text-red-600 hover:text-red-700 hover:underline cursor-pointer inline-flex items-center gap-1.5">
              <span>${escapeHtml(ext.ref)}</span>
              ${ext.photo ? `<i data-lucide="image" class="w-3.5 h-3.5 text-slate-500" title="Photo disponible"></i>` : ''}
            </button>
          </td>
          <td class="p-4 font-medium text-slate-700 whitespace-nowrap">${escapeHtml(ext.type)}</td>
          <td class="p-4 text-slate-600">${escapeHtml(ext.emplacement)}</td>
          <td class="p-4 font-mono text-slate-500 whitespace-nowrap">${escapeHtml(ext.serialNumber || '-')}</td>
          <td class="p-4 text-slate-500 whitespace-nowrap">
            <span>${formatDateFR(ext.nextCheck)}</span>
            ${renderDueBadge(ext.nextCheck)}
          </td>
          <td class="p-4 text-right whitespace-nowrap">
            <div class="inline-flex items-center gap-1.5">
              <button type="button" onclick="openExtincteurDetail('${safeId}')" title="Voir la fiche détaillée, la photo et les commentaires" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold transition inline-flex items-center gap-1">
                Fiche <span class="px-1.5 py-0.5 rounded-full bg-white text-[10px] font-bold text-slate-600 border border-slate-200">${notesCount}</span>
              </button>
              <button type="button" onclick="validateExtincteur('${safeId}')" title="Valider le contrôle (Conforme +1 an)" class="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold transition">
                Valider
              </button>
              <button type="button" onclick="openEditModal('${safeId}')" title="Modifier" class="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition">
                <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  if (window.lucide) lucide.createIcons();
}

// ==========================================
// FICHE DÉTAILLÉE EXTINCTEUR, PHOTO & COMMENTAIRES
// ==========================================

function renderPhotoBlockHtml(ext) {
  const photoUrl = ext.photo || buildTemporaryEnvironmentPhoto(ext.type, ext.emplacement, 1);

  return `
    <div class="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
      <div class="flex items-center justify-between text-[11px]">
        <span class="font-bold text-slate-800 flex items-center gap-1.5">
          <i data-lucide="camera" class="w-3.5 h-3.5 text-red-600"></i>
          Extincteur &amp; Environnement — ${escapeHtml(ext.emplacement)}
        </span>
        <span class="font-mono text-slate-500">${escapeHtml(ext.ref)}</span>
      </div>
      <img src="${escapeAttr(photoUrl)}" alt="Extincteur ${escapeAttr(ext.ref)} dans son environnement (${escapeAttr(ext.emplacement)})" class="w-full max-h-64 object-contain rounded-lg border border-slate-200 bg-white">
    </div>
  `;
}

function renderCommentsListHtml(ext, fromScan) {
  const comments = Array.isArray(ext.comments) ? ext.comments : [];

  if (!comments.length) {
    return `<p class="text-xs text-slate-400 italic py-2">Aucun commentaire enregistré pour cet équipement.</p>`;
  }

  return comments
    .slice()
    .reverse()
    .map(
      (c) => `
      <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
        <div class="flex items-center justify-between text-[11px]">
          <span class="font-bold text-slate-800">${escapeHtml(c.author || 'Technicien')}</span>
          <div class="flex items-center gap-2">
            <span class="text-slate-400">${formatDateFR(c.date)}</span>
            <button type="button" onclick="deleteComment('${escapeAttr(ext.id)}', '${escapeAttr(c.id)}', ${fromScan ? 'true' : 'false'})" title="Supprimer le commentaire" class="text-slate-400 hover:text-red-600 transition">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>
        <p class="text-xs text-slate-600 leading-relaxed">${escapeHtml(c.text)}</p>
      </div>
    `
    )
    .join('');
}

function buildExtincteurDetailHtml(ext, options = {}) {
  const { showCloseButton = false, fromScan = false } = options;
  const company = appState.companies.find((c) => c.id === ext.companyId);
  const currentUser = getCurrentUser();
  const defaultAuthor = currentUser ? currentUser.name : 'Technicien';
  const formId = fromScan ? 'scan-comment-form' : 'modal-comment-form';
  const authorInputId = fromScan ? 'scan-comment-author' : 'modal-comment-author';
  const statusSelectId = fromScan ? 'scan-comment-status' : 'modal-comment-status';
  const textInputId = fromScan ? 'scan-comment-text' : 'modal-comment-text';

  const safeId = escapeAttr(ext.id);
  const safeRef = escapeAttr(ext.ref);

  const companyMeta = [
    company?.address ? escapeHtml(company.address) : '',
    company?.phone ? `Tél : ${escapeHtml(company.phone)}` : '',
    company?.email ? escapeHtml(company.email) : '',
    company?.siret ? `SIRET : ${escapeHtml(company.siret)}` : ''
  ]
    .filter(Boolean)
    .join(' • ');

  return `
    <div class="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
      <div>
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-xs font-mono font-bold text-red-600">${escapeHtml(ext.ref)}</span>
          ${getStatusBadge(ext.statut)}
        </div>
        <h3 class="text-lg font-black text-slate-900 mt-1">${escapeHtml(ext.type)}</h3>
      </div>
      ${
        showCloseButton
          ? `<button type="button" onclick="closeDetailModal()" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition">
               <i data-lucide="x" class="w-5 h-5"></i>
             </button>`
          : ''
      }
    </div>

    ${renderPhotoBlockHtml(ext)}

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-100">
      <div>
        <span class="text-slate-400 block mb-0.5">Entreprise / Site</span>
        <strong class="text-slate-800">${escapeHtml(company?.name || '-')}</strong>
        ${companyMeta ? `<span class="block text-[11px] text-slate-500 mt-0.5">${companyMeta}</span>` : ''}
      </div>
      <div>
        <span class="text-slate-400 block mb-0.5">Emplacement précis</span>
        <strong class="text-slate-800">${escapeHtml(ext.emplacement)}</strong>
      </div>
      <div>
        <span class="text-slate-400 block mb-0.5">Agent / Capacité</span>
        <strong class="text-slate-800">${escapeHtml(ext.agent || ext.type)}</strong>
      </div>
      <div>
        <span class="text-slate-400 block mb-0.5">N° de série / Fabrication</span>
        <strong class="text-slate-800 font-mono">${escapeHtml(ext.serialNumber || '-')}</strong>
        <span class="text-slate-500"> (${escapeHtml(String(ext.mfgYear || '-'))})</span>
      </div>
      <div>
        <span class="text-slate-400 block mb-0.5">Dernière vérification</span>
        <strong class="text-slate-800">${formatDateFR(ext.lastCheck)}</strong>
      </div>
      <div>
        <span class="text-slate-400 block mb-0.5">Prochaine échéance (NF EN 3)</span>
        <strong class="text-slate-800">${formatDateFR(ext.nextCheck)}</strong>
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-end gap-2">
      <button type="button" onclick="${showCloseButton ? 'closeDetailModal(); ' : ''}openEditModal('${safeId}')" class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition">
        Modifier / Photo
      </button>
      <button type="button" onclick="validateExtincteur('${safeId}'); ${
        fromScan
          ? `showScannedExtincteur('${safeRef}');`
          : showCloseButton
            ? `openExtincteurDetail('${safeId}');`
            : ''
      }" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow transition">
        Valider le contrôle aujourd'hui
      </button>
    </div>

    <div class="pt-3 border-t border-slate-100 space-y-3">
      <h4 class="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
        <i data-lucide="message-square-text" class="w-4 h-4 text-red-600"></i>
        Commentaires &amp; Observations (${(ext.comments || []).length})
      </h4>

      <form id="${formId}" onsubmit="handleAddComment(event, '${safeId}', '${authorInputId}', '${statusSelectId}', '${textInputId}', ${fromScan ? 'true' : 'false'})" class="space-y-2">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input id="${authorInputId}" type="text" placeholder="Auteur" value="${escapeAttr(defaultAuthor)}" class="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-red-500">
          <select id="${statusSelectId}" class="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-red-500">
            <option value="" selected>Garder le statut actuel</option>
            <option value="conforme">Passer en Conforme</option>
            <option value="verifier">Passer en À vérifier</option>
            <option value="urgent">Passer en Urgent</option>
          </select>
        </div>
        <div class="flex flex-col sm:flex-row gap-2">
          <input id="${textInputId}" type="text" required placeholder="Ajouter un commentaire ou une observation..." class="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-red-500">
          <button type="submit" class="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2 rounded-xl text-xs transition shrink-0">
            Ajouter
          </button>
        </div>
      </form>

      <div class="space-y-2 max-h-48 overflow-y-auto pr-1">
        ${renderCommentsListHtml(ext, fromScan)}
      </div>
    </div>
  `;
}

function canAccessExtincteur(ext) {
  if (!ext) return false;
  if (isAdmin()) return true;
  return ext.companyId === getCurrentUser()?.companyId;
}

function openExtincteurDetail(id) {
  const ext = appState.extincteurs.find((e) => e.id === id);
  const modal = document.getElementById('detail-modal');
  const card = document.getElementById('detail-modal-card');
  if (!ext || !modal || !card) return;

  if (!canAccessExtincteur(ext)) {
    alert("Vous n'avez pas accès aux équipements d'une autre entreprise.");
    return;
  }

  card.innerHTML = buildExtincteurDetailHtml(ext, { showCloseButton: true, fromScan: false });
  modal.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeDetailModal() {
  document.getElementById('detail-modal')?.classList.add('hidden');
}

function handleAddComment(event, extId, authorInputId, statusSelectId, textInputId, fromScan) {
  event.preventDefault();
  const authorEl = document.getElementById(authorInputId);
  const statusEl = document.getElementById(statusSelectId);
  const textEl = document.getElementById(textInputId);
  if (!textEl) return;

  const text = textEl.value.trim();
  const author = (authorEl?.value || '').trim() || getCurrentUser()?.name || 'Technicien';
  const nextStatus = (statusEl?.value || '').trim();
  if (!text) return;

  const ext = appState.extincteurs.find((e) => e.id === extId);
  if (!ext || !canAccessExtincteur(ext)) return;

  if (['conforme', 'verifier', 'urgent'].includes(nextStatus)) {
    ext.statut = nextStatus;
  }

  if (!Array.isArray(ext.comments)) ext.comments = [];
  ext.comments.push({
    id: createUniqueId('cmt'),
    author,
    date: getTodayISO(),
    text
  });

  saveState();

  if (fromScan) {
    showScannedExtincteur(ext.ref);
  } else {
    openExtincteurDetail(ext.id);
  }
}

function deleteComment(extId, commentId, fromScan) {
  const ext = appState.extincteurs.find((e) => e.id === extId);
  if (!ext || !canAccessExtincteur(ext) || !Array.isArray(ext.comments)) return;

  ext.comments = ext.comments.filter((c) => c.id !== commentId);
  saveState();

  if (fromScan) {
    showScannedExtincteur(ext.ref);
  } else {
    openExtincteurDetail(ext.id);
  }
}

// ==========================================
// ACTIONS SUR LES EXTINCTEURS
// ==========================================

function generateUniqueRef(company, existingExtincteurs) {
  const prefix = (company?.name || 'SF')
    .replace(/[^a-zA-Z]/g, '')
    .substring(0, 3)
    .toUpperCase() || 'EXT';

  const usedRefs = new Set(existingExtincteurs.map((e) => String(e.ref || '').toUpperCase()));
  let counter = existingExtincteurs.filter((e) => e.companyId === company.id).length + 1;
  let candidate = '';

  do {
    candidate = `SF-${prefix}-${String(counter).padStart(3, '0')}`;
    counter += 1;
  } while (usedRefs.has(candidate.toUpperCase()));

  return candidate;
}

function handleAddNewExtincteur(event) {
  event.preventDefault();
  const typeEl = document.getElementById('new-type');
  const empEl = document.getElementById('new-emplacement');
  const serialEl = document.getElementById('new-serial');
  const yearEl = document.getElementById('new-mfg-year');
  const agentEl = document.getElementById('new-agent');
  const noteEl = document.getElementById('new-note');

  if (!typeEl || !empEl) return;

  const type = typeEl.value.trim();
  const emplacement = empEl.value.trim();
  if (!emplacement) return;

  const targetCompanyId = isAdmin() ? appState.activeCompanyId : getCurrentUser().companyId;
  const company = appState.companies.find((c) => c.id === targetCompanyId) || appState.companies[0];

  const serialNumber = (serialEl?.value || '').trim() || `SN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
  const mfgYear = (yearEl?.value || '').trim() || String(new Date().getFullYear());
  const agent = (agentEl?.value || '').trim() || AGENT_BY_TYPE[type] || type;
  const note = (noteEl?.value || '').trim();
  const photo = currentNewPhotoDataUrl || buildTemporaryEnvironmentPhoto(type, emplacement, tempPhotoSeed);

  const ref = generateUniqueRef(company, appState.extincteurs);
  const today = getTodayISO();
  const comments = note
    ? [
        {
          id: createUniqueId('cmt'),
          author: getCurrentUser()?.name || 'Technicien',
          date: today,
          text: note
        }
      ]
    : [];

  appState.extincteurs.push({
    id: createUniqueId('ext'),
    companyId: company.id,
    ref,
    type,
    agent,
    serialNumber,
    mfgYear,
    emplacement,
    statut: 'conforme',
    lastCheck: today,
    nextCheck: addOneYear(today),
    photo,
    comments
  });

  empEl.value = '';
  if (serialEl) serialEl.value = '';
  if (noteEl) noteEl.value = '';
  const fileIn = document.getElementById('new-ext-photo-file');
  const camIn = document.getElementById('new-ext-photo-camera');
  if (fileIn) fileIn.value = '';
  if (camIn) camIn.value = '';

  isCustomPhotoSelected = false;
  saveState();
  setPhotoMode('temp');
}

function validateExtincteur(id) {
  const ext = appState.extincteurs.find((e) => e.id === id);
  if (!ext || !canAccessExtincteur(ext)) return;

  const today = getTodayISO();
  ext.statut = 'conforme';
  ext.lastCheck = today;
  ext.nextCheck = addOneYear(today);

  saveState();
}

function openEditModal(id) {
  const ext = appState.extincteurs.find((e) => e.id === id);
  if (!ext || !canAccessExtincteur(ext)) return;

  document.getElementById('edit-id').value = ext.id;
  document.getElementById('edit-type').value = ext.type;
  document.getElementById('edit-statut').value = ext.statut || 'conforme';
  document.getElementById('edit-emplacement').value = ext.emplacement;
  document.getElementById('edit-serial').value = ext.serialNumber || '';
  document.getElementById('edit-mfg-year').value = ext.mfgYear || '';
  document.getElementById('edit-agent').value = ext.agent || AGENT_BY_TYPE[ext.type] || ext.type;

  pendingEditPhoto = ext.photo || buildTemporaryEnvironmentPhoto(ext.type, ext.emplacement, 1);
  const fileInput = document.getElementById('edit-ext-photo');
  if (fileInput) fileInput.value = '';
  renderEditPhotoPreview();

  document.getElementById('edit-modal').classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeEditModal() {
  pendingEditPhoto = '';
  document.getElementById('edit-modal')?.classList.add('hidden');
}

function handleUpdateExtincteur(event) {
  event.preventDefault();
  const id = document.getElementById('edit-id').value;
  const type = document.getElementById('edit-type').value;
  const statut = document.getElementById('edit-statut').value;
  const emplacement = document.getElementById('edit-emplacement').value.trim();
  const serialNumber = document.getElementById('edit-serial').value.trim();
  const mfgYear = document.getElementById('edit-mfg-year').value.trim();
  const agent = document.getElementById('edit-agent').value.trim();

  const ext = appState.extincteurs.find((e) => e.id === id);
  if (!ext || !canAccessExtincteur(ext) || !emplacement) return;

  ext.type = type;
  ext.statut = statut;
  ext.emplacement = emplacement;
  ext.serialNumber = serialNumber || '-';
  ext.mfgYear = mfgYear || '-';
  ext.agent = agent || AGENT_BY_TYPE[type] || type;
  ext.photo = pendingEditPhoto || buildTemporaryEnvironmentPhoto(type, emplacement, 1);

  closeEditModal();
  saveState();
}

function handleDeleteExtincteur() {
  const id = document.getElementById('edit-id').value;
  const ext = appState.extincteurs.find((e) => e.id === id);
  if (!id || !ext || !canAccessExtincteur(ext)) return;

  appState.extincteurs = appState.extincteurs.filter((e) => e.id !== id);
  closeDetailModal();
  closeEditModal();
  saveState();
}

// ==========================================
// GESTION DES ENTREPRISES & COORDONNÉES (ADMIN)
// ==========================================

function changeActiveCompany(companyId) {
  if (!companyId) return;
  if (!isAdmin() && companyId !== getCurrentUser()?.companyId) {
    alert('Votre compte technicien est restreint à votre entreprise assignée.');
    enforceUserScope();
    renderAll();
    return;
  }
  appState.activeCompanyId = companyId;
  saveState();
}

function changePrintCompany(companyId) {
  if (!companyId) return;
  if (!isAdmin() && companyId !== getCurrentUser()?.companyId) {
    enforceUserScope();
    renderAll();
    return;
  }
  appState.activeCompanyId = companyId;
  saveState();
  renderPrintGrid();
}

function openCompanyModal() {
  if (!isAdmin()) {
    alert('Seul le compte Admin peut créer ou modifier les entreprises.');
    return;
  }
  resetCompanyForm();
  renderCompanyList();
  document.getElementById('company-modal')?.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeCompanyModal() {
  resetCompanyForm();
  document.getElementById('company-modal')?.classList.add('hidden');
}

function resetCompanyForm() {
  document.getElementById('edit-company-id').value = '';
  document.getElementById('new-company-name').value = '';
  document.getElementById('new-company-address').value = '';
  document.getElementById('new-company-phone').value = '';
  document.getElementById('new-company-email').value = '';
  document.getElementById('new-company-siret').value = '';

  const titleEl = document.getElementById('company-form-title');
  const submitBtn = document.getElementById('company-submit-btn');
  const cancelBtn = document.getElementById('cancel-edit-company-btn');

  if (titleEl) titleEl.textContent = 'Ajouter une nouvelle entreprise';
  if (submitBtn) submitBtn.textContent = "Créer l'entreprise";
  if (cancelBtn) cancelBtn.classList.add('hidden');
}

function startEditCompany(id) {
  if (!isAdmin()) return;
  const comp = appState.companies.find((c) => c.id === id);
  if (!comp) return;

  document.getElementById('edit-company-id').value = comp.id;
  document.getElementById('new-company-name').value = comp.name || '';
  document.getElementById('new-company-address').value = comp.address || '';
  document.getElementById('new-company-phone').value = comp.phone || '';
  document.getElementById('new-company-email').value = comp.email || '';
  document.getElementById('new-company-siret').value = comp.siret || '';

  const titleEl = document.getElementById('company-form-title');
  const submitBtn = document.getElementById('company-submit-btn');
  const cancelBtn = document.getElementById('cancel-edit-company-btn');

  if (titleEl) titleEl.textContent = `Modifier : ${comp.name}`;
  if (submitBtn) submitBtn.textContent = 'Enregistrer les coordonnées';
  if (cancelBtn) cancelBtn.classList.remove('hidden');
}

function renderCompanyList() {
  const container = document.getElementById('company-list-container');
  if (!container) return;

  container.innerHTML = appState.companies
    .map((c) => {
      const isCurrent = c.id === appState.activeCompanyId;
      const safeId = escapeAttr(c.id);
      return `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl border ${isCurrent ? 'border-red-200 bg-red-50/40' : 'border-slate-200 bg-slate-50'}">
          <div class="space-y-0.5 text-xs">
            <div class="font-bold text-slate-900 flex items-center gap-2">
              <span>${escapeHtml(c.name)}</span>
              ${isCurrent ? '<span class="text-[10px] text-red-600 font-semibold">(Actif)</span>' : ''}
            </div>
            <p class="text-[11px] text-slate-600">${escapeHtml(c.address || 'Adresse non renseignée')}</p>
            <p class="text-[11px] text-slate-500 flex flex-wrap gap-x-3 gap-y-0.5">
              <span>Tél : <strong>${escapeHtml(c.phone || '-')}</strong></span>
              <span>Mail : <strong>${escapeHtml(c.email || '-')}</strong></span>
              <span>SIRET : <strong class="font-mono">${escapeHtml(c.siret || '-')}</strong></span>
            </p>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            ${!isCurrent ? `<button type="button" onclick="selectCompanyFromModal('${safeId}')" class="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-semibold hover:bg-slate-800">Choisir</button>` : ''}
            <button type="button" onclick="startEditCompany('${safeId}')" class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold hover:bg-slate-100">Éditer</button>
            ${appState.companies.length > 1 ? `<button type="button" onclick="deleteCompany('${safeId}')" class="px-2.5 py-1 rounded-lg bg-red-100 text-red-700 text-[11px] font-semibold hover:bg-red-200">Suppr.</button>` : ''}
          </div>
        </div>
      `;
    })
    .join('');
}

function selectCompanyFromModal(id) {
  if (!isAdmin()) return;
  appState.activeCompanyId = id;
  saveState();
  renderCompanyList();
}

function handleSaveCompany(event) {
  event.preventDefault();
  if (!isAdmin()) return;

  const editId = document.getElementById('edit-company-id').value.trim();
  const name = document.getElementById('new-company-name').value.trim();
  const address = document.getElementById('new-company-address').value.trim();
  const phone = document.getElementById('new-company-phone').value.trim();
  const email = document.getElementById('new-company-email').value.trim();
  const siret = document.getElementById('new-company-siret').value.trim();

  if (!name) return;

  if (editId) {
    const comp = appState.companies.find((c) => c.id === editId);
    if (comp) {
      comp.name = name;
      comp.address = address;
      comp.phone = phone;
      comp.email = email;
      comp.siret = siret;
    }
    resetCompanyForm();
    saveState();
    renderCompanyList();
    return;
  }

  const newComp = {
    id: createUniqueId('comp'),
    name,
    address,
    phone,
    email,
    siret
  };

  appState.companies.push(newComp);
  appState.activeCompanyId = newComp.id;
  resetCompanyForm();

  saveState();
  renderCompanyList();
}

function deleteCompany(id) {
  if (!isAdmin() || appState.companies.length <= 1) return;
  appState.companies = appState.companies.filter((c) => c.id !== id);
  appState.extincteurs = appState.extincteurs.filter((e) => e.companyId !== id);
  appState.accounts = appState.accounts.filter((a) => a.role === 'admin' || a.companyId !== id);

  if (appState.activeCompanyId === id) {
    appState.activeCompanyId = appState.companies[0].id;
  }

  resetCompanyForm();
  saveState();
  renderCompanyList();
}

// ==========================================
// PLANCHE D'IMPRESSION QR CODES + PHOTO ENVIRONNEMENT
// ==========================================

function renderPrintGrid() {
  const grid = document.getElementById('print-qr-grid');
  if (!grid) return;

  const items = appState.extincteurs.filter((e) => e.companyId === appState.activeCompanyId);

  if (!items.length) {
    grid.innerHTML = `
      <div class="col-span-full bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-400">
        Aucun équipement à imprimer pour cette entreprise.
      </div>
    `;
    return;
  }

  grid.innerHTML = '';

  items.forEach((ext) => {
    const photoUrl = ext.photo || buildTemporaryEnvironmentPhoto(ext.type, ext.emplacement, 1);

    const card = document.createElement('div');
    card.className = 'bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-3 break-inside-avoid';

    const photoWrapper = document.createElement('div');
    photoWrapper.className = 'rounded-xl overflow-hidden border border-slate-200 bg-slate-50';

    const imgEl = document.createElement('img');
    imgEl.src = photoUrl;
    imgEl.alt = `Photo ${ext.ref} - ${ext.emplacement}`;
    imgEl.className = 'w-full h-28 object-contain bg-white';

    const capEl = document.createElement('div');
    capEl.className = 'px-2.5 py-1 bg-slate-900 text-white text-[10px] font-semibold truncate';
    capEl.textContent = `Lieu : ${ext.emplacement}`;

    photoWrapper.appendChild(imgEl);
    photoWrapper.appendChild(capEl);

    const bottomRow = document.createElement('div');
    bottomRow.className = 'flex items-center justify-between gap-3 pt-1 border-t border-slate-100';

    const infoBox = document.createElement('div');
    infoBox.className = 'text-left space-y-0.5 min-w-0';

    const refBtn = document.createElement('button');
    refBtn.type = 'button';
    refBtn.onclick = () => openExtincteurDetail(ext.id);
    refBtn.className = 'font-mono font-bold text-xs text-red-600 hover:text-red-700 hover:underline cursor-pointer block';
    refBtn.textContent = ext.ref;

    const typeEl = document.createElement('p');
    typeEl.className = 'text-[11px] font-bold text-slate-800 truncate';
    typeEl.textContent = ext.type;

    const locEl = document.createElement('p');
    locEl.className = 'text-[10px] text-slate-500 line-clamp-2';
    locEl.textContent = ext.emplacement;

    infoBox.appendChild(refBtn);
    infoBox.appendChild(typeEl);
    infoBox.appendChild(locEl);

    const qrBox = document.createElement('div');
    qrBox.className = 'p-1.5 bg-white rounded-xl border border-slate-200 shrink-0';

    bottomRow.appendChild(infoBox);
    bottomRow.appendChild(qrBox);

    card.appendChild(photoWrapper);
    card.appendChild(bottomRow);
    grid.appendChild(card);

    if (window.QRCode) {
      new QRCode(qrBox, {
        text: ext.ref,
        width: 76,
        height: 76,
        correctLevel: QRCode.CorrectLevel.M
      });
    }
  });
}

// ==========================================
// SCANNER QR & RACCOURCIS TECHNICIEN
// ==========================================

function changeScanCompany(companyId) {
  if (!companyId) return;
  if (!isAdmin() && companyId !== getCurrentUser()?.companyId) {
    alert('Votre compte technicien est restreint à votre entreprise assignée.');
    enforceUserScope();
    renderAll();
    return;
  }

  appState.activeCompanyId = companyId;
  const detailCard = document.getElementById('extincteur-detail-card');
  if (detailCard) {
    detailCard.innerHTML = '';
    detailCard.classList.add('hidden');
  }

  saveState();
  renderScanSection();
  initScanner();
}

function renderScanSection() {
  const user = getCurrentUser();
  const allowedCompanies = isAdmin()
    ? appState.companies
    : appState.companies.filter((c) => c.id === user?.companyId);

  const company =
    allowedCompanies.find((c) => c.id === appState.activeCompanyId) || allowedCompanies[0];
  if (company) {
    appState.activeCompanyId = company.id;
  }

  const infoEl = document.getElementById('scan-company-scope-info');
  const shortcutsEl = document.getElementById('scan-quick-shortcuts');

  if (infoEl && company) {
    if (isAdmin()) {
      infoEl.innerHTML = `
        <div class="flex flex-wrap items-center gap-2">
          <span>Parc actif :</span>
          <select id="scan-company-selector" onchange="changeScanCompany(this.value)" class="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-bold text-slate-800 focus:outline-none focus:border-red-500">
            ${allowedCompanies
              .map(
                (c) =>
                  `<option value="${escapeAttr(c.id)}" ${
                    c.id === company.id ? 'selected' : ''
                  }>${escapeHtml(c.name)}</option>`
              )
              .join('')}
          </select>
        </div>
      `;
    } else {
      infoEl.textContent = `Parc actif : ${company.name}`;
    }
  }

  if (!shortcutsEl) return;

  const items = appState.extincteurs
    .filter((e) => e.companyId === appState.activeCompanyId)
    .sort((a, b) => {
      const rank = { urgent: 0, verifier: 1, conforme: 2 };
      return (rank[a.statut] ?? 9) - (rank[b.statut] ?? 9);
    });

  if (!items.length) {
    shortcutsEl.innerHTML = `<span class="text-xs text-slate-400">Aucun extincteur sur ce site.</span>`;
    return;
  }

  shortcutsEl.innerHTML = items
    .map((ext) => {
      const dotColor =
        ext.statut === 'urgent'
          ? 'bg-red-500'
          : ext.statut === 'verifier'
          ? 'bg-amber-500'
          : 'bg-emerald-500';
      return `
        <button type="button" data-ref="${escapeAttr(encodeURIComponent(ext.ref))}" onclick="showScannedExtincteur(decodeURIComponent(this.dataset.ref))" class="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 flex items-center gap-2 transition">
          <span class="w-2 h-2 rounded-full ${dotColor}"></span>
          <span class="font-mono text-red-700">${escapeHtml(ext.ref)}</span>
          <span class="text-slate-500 font-normal hidden sm:inline">(${escapeHtml(ext.emplacement)})</span>
        </button>
      `;
    })
    .join('');
}

function handleManualScanLookup(event) {
  event.preventDefault();
  const input = document.getElementById('always-manual-qr-input');
  const query = String(input?.value || '').trim().toLowerCase();
  if (!query) return;

  const pool = isAdmin()
    ? appState.extincteurs
    : appState.extincteurs.filter((e) => e.companyId === getCurrentUser()?.companyId);

  const found =
    pool.find((e) => String(e.ref || '').toLowerCase() === query) ||
    pool.find((e) => String(e.ref || '').toLowerCase().includes(query)) ||
    pool.find((e) => String(e.serialNumber || '').toLowerCase().includes(query)) ||
    pool.find((e) => String(e.emplacement || '').toLowerCase().includes(query));

  if (!found) {
    showScannedExtincteur(input.value.trim());
    return;
  }

  if (isAdmin() && found.companyId !== appState.activeCompanyId) {
    appState.activeCompanyId = found.companyId;
    saveState();
  }

  showScannedExtincteur(found.ref);
}

function openRealSituationCamera() {
  let input = document.getElementById('real-situation-camera-input');
  if (!input) {
    input = document.createElement('input');
    input.id = 'real-situation-camera-input';
    input.type = 'file';
    input.accept = 'image/*';
    input.setAttribute('capture', 'environment');
    input.className = 'hidden';

    input.addEventListener('change', async (ev) => {
      const file = ev.target?.files?.[0];
      if (!file) return;

      const tempScanner =
        html5QrCodeScanner || (window.Html5Qrcode ? new Html5Qrcode('reader') : null);

      if (tempScanner && typeof tempScanner.scanFile === 'function') {
        try {
          const decodedText = await tempScanner.scanFile(file, true);
          if (decodedText) {
            showScannedExtincteur(String(decodedText).trim());
            return;
          }
        } catch (_) {
          // Aucun QR code décodé sur l'image
        } finally {
          if (!html5QrCodeScanner && typeof tempScanner.clear === 'function') {
            try {
              const c = tempScanner.clear();
              if (c && typeof c.catch === 'function') c.catch(() => {});
            } catch (_) {}
          }
        }
      }

      alert("Photo prise. Si le QR code ne s'est pas ouvert seul, sélectionnez l'extincteur dans la liste ou saisissez sa référence.");
    });

    document.body.appendChild(input);
  }

  input.value = '';
  input.click();
}

function initScanner() {
  const readerEl = document.getElementById('reader');
  if (!readerEl || !window.Html5Qrcode) return;

  stopScanner();
  const currentToken = ++scannerSessionToken;

  const scanner = new Html5Qrcode('reader');
  html5QrCodeScanner = scanner;

  scanner
    .start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 220, height: 220 } },
      (decodedText) => {
        if (currentToken !== scannerSessionToken) return;
        showScannedExtincteur(decodedText.trim());
      },
      () => {}
    )
    .catch(() => {
      if (currentToken !== scannerSessionToken) return;
      html5QrCodeScanner = null;
      readerEl.innerHTML = `
        <div class="text-xs text-slate-600 text-center py-3 space-y-2.5">
          <p class="font-semibold text-slate-800">
            Caméra non démarrée ou non autorisée sur cet appareil.
          </p>
          <p class="text-[11px] text-slate-500">
            Autorisez la caméra dans le navigateur ou ouvrez l'appareil photo pour scanner la situation réelle sur place.
          </p>
          <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button type="button" onclick="openRealSituationCamera()" class="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition">
              Ouvrir l'appareil photo
            </button>
            <button type="button" onclick="initScanner()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition">
              Relancer caméra
            </button>
          </div>
        </div>
      `;
    });
}

function stopScanner() {
  scannerSessionToken += 1;

  if (!html5QrCodeScanner) return;

  const scanner = html5QrCodeScanner;
  html5QrCodeScanner = null;

  const clearUi = () => {
    try {
      const clearResult = scanner.clear();
      if (clearResult && typeof clearResult.catch === 'function') {
        clearResult.catch(() => {});
      }
    } catch (_) {
      // Ignorer si le conteneur est déjà réinitialisé
    }
  };

  try {
    // Html5Qrcode : 2 = SCANNING, 3 = PAUSED
    const state = typeof scanner.getState === 'function' ? scanner.getState() : null;
    if (state === 2 || state === 3) {
      const stopPromise = scanner.stop();
      if (stopPromise && typeof stopPromise.then === 'function') {
        stopPromise.catch(() => {}).finally(clearUi);
      } else {
        clearUi();
      }
    } else {
      clearUi();
    }
  } catch (_) {
    clearUi();
  }
}

function showScannedExtincteur(refCode) {
  const card = document.getElementById('extincteur-detail-card');
  if (!card) return;

  const ext = appState.extincteurs.find((e) => e.ref.toLowerCase() === String(refCode || '').toLowerCase());
  card.classList.remove('hidden');

  if (!ext) {
    card.innerHTML = `
      <p class="text-xs font-bold text-red-600">Équipement introuvable pour la référence : ${escapeHtml(refCode)}</p>
    `;
    return;
  }

  if (!canAccessExtincteur(ext)) {
    card.innerHTML = `
      <p class="text-xs font-bold text-red-600">Accès refusé : cet extincteur (${escapeHtml(ext.ref)}) appartient à une autre entreprise.</p>
    `;
    return;
  }

  card.innerHTML = buildExtincteurDetailHtml(ext, { showCloseButton: false, fromScan: true });
  if (window.lucide) lucide.createIcons();
}

// ==========================================
// MODALE DÉTAILS FONCTIONNALITÉ (ACCUEIL)
// ==========================================

const FEATURE_DETAILS = {
  multi: {
    icon: 'layers',
    title: 'Architecture Multi-Entreprises & Sites',
    paragraphs: [
      'Gérez plusieurs sociétés, agences ou entrepôts depuis une seule interface sans mélanger leurs équipements ni leurs échéances.',
      'Sélectionnez instantanément le site actif dans le tableau de bord ou sur la planche d’impression QR pour auditer chaque parc avec précision.'
    ]
  },
  gateway: {
    icon: 'smartphone',
    title: 'Passerelle PC / Mobile & Cross-Device',
    paragraphs: [
      'Préparez vos parcs et imprimez vos étiquettes QR depuis votre ordinateur, puis consultez et mettez à jour vos contrôles sur tablette ou smartphone.',
      'Les données et photos compressées sont enregistrées localement dans le navigateur afin de rester accessibles rapidement à tout moment.'
    ]
  },
  compliance: {
    icon: 'check-circle-2',
    title: 'Contrôle & Validation Réglementaire',
    paragraphs: [
      'Suivez l’état de chaque extincteur (Conforme, À vérifier, Urgent) ainsi que les dates de dernière visite et de prochaine échéance annuelle.',
      'Validez un contrôle en un clic pour mettre automatiquement à jour la date de vérification et la prochaine échéance.'
    ]
  }
};

function openFeatureModal(key) {
  const feature = FEATURE_DETAILS[key];
  if (!feature) return;

  const iconEl = document.getElementById('modal-feature-icon');
  const titleEl = document.getElementById('modal-feature-title');
  const contentEl = document.getElementById('modal-feature-content');
  const modalEl = document.getElementById('feature-modal');

  if (iconEl) iconEl.innerHTML = `<i data-lucide="${escapeAttr(feature.icon)}" class="w-7 h-7"></i>`;
  if (titleEl) titleEl.textContent = feature.title;
  if (contentEl) {
    contentEl.innerHTML = feature.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
  }

  modalEl?.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeFeatureModal() {
  document.getElementById('feature-modal')?.classList.add('hidden');
}

// ==========================================
// UTILITAIRE & INITIALISATION
// ==========================================

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeAttr(str) {
  return escapeHtml(str);
}

document.addEventListener('DOMContentLoaded', () => {
  ensureIosTabStyleRule();
  renderAll();
  generateTempPhotoForNewForm();
  switchTab('home');
});

window.addEventListener('pageshow', () => {
  syncActiveNavButtons(getCurrentActiveTab());
});
