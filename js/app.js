// ==========================================================================
// SAFEFIRE MANAGER - LOGICIEL DE GESTION DE MAINTENANCE D'EXTINCTEURS
// Conforme Norme NF EN 3 & DWWM 2026
// ==========================================================================

// --- 1. CONFIGURATION ET PERSISTANCE (LOCALSTORAGE) ---
let entreprisesData = JSON.parse(localStorage.getItem('safefire_entreprises')) || {
  "Société Alpha (Siège)": generateInitialExtincteurs("ALPHA"),
  "Bâtiments Beta Logistique": generateInitialExtincteurs("BETA")
};

let currentCompany = Object.keys(entreprisesData)[0] || "Société Alpha (Siège)";
let printCompany = Object.keys(entreprisesData)[0] || "Société Alpha (Siège)";

if (Object.keys(entreprisesData).length === 0) {
  entreprisesData = {
    "Société Alpha (Siège)": generateInitialExtincteurs("ALPHA")
  };
  currentCompany = "Société Alpha (Siège)";
  printCompany = "Société Alpha (Siège)";
}

function saveToLocalStorage() {
  localStorage.setItem('safefire_entreprises', JSON.stringify(entreprisesData));
}

// Fonction utilitaire pour nettoyer et créer un préfixe sécurisé
function getCompanyPrefix(companyName) {
  if (!companyName) return "ENT";
  const clean = companyName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();
  return clean.substring(0, 3) || "ENT";
}

function generateInitialExtincteurs(prefix) {
  const typesList = ['Eau + Additif 6L', 'CO2 2kg', 'Poudre ABC 9kg', 'CO2 5kg'];
  const emplacementsList = ['Rez-de-chaussée (Accueil)', '1er Étage (Bureaux)', 'Atelier Principal', 'Réserve Stockage'];

  return Array.from({ length: 10 }, (_, i) => {
    const id = i + 1;
    const code_qr = `${prefix}-${String(id).padStart(3, '0')}`;
    return {
      id: id,
      code_qr: code_qr,
      numero_serie: `SN-2024-${prefix}-${id}`,
      type: typesList[i % typesList.length],
      norme: 'NF EN 3',
      emplacement: emplacementsList[i % emplacementsList.length],
      date_derniere_verif: '2025-10-20',
      date_prochaine_verif: '2026-10-20',
      statut: i % 3 === 0 ? 'a_verifier' : 'conforme',
      photoUrl: './images/extincteurs/EXT-001.jpg'
    };
  });
}

let html5QrcodeScanner = null;

// --- 2. INITIALISATION ET ROUTAGE INFLEXIBLE POUR MOBILE & PC ---
document.addEventListener('DOMContentLoaded', () => {
  if (!entreprisesData[currentCompany]) {
    currentCompany = Object.keys(entreprisesData)[0];
  }
  if (!entreprisesData[printCompany]) {
    printCompany = Object.keys(entreprisesData)[0];
  }

  updateCompanySelector();
  updatePrintCompanySelector();
  updateHomeStats();
  renderDashboard();
  renderPrintGrid();

  setTimeout(() => {
    handleRouting();
  }, 100);

  window.addEventListener('hashchange', () => {
    handleRouting();
  });

  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
});

function handleRouting() {
  const hash = window.location.hash.replace('#', '').trim();
  if (hash) {
    simulateScan(hash);
  } else {
    switchTab('home');
  }
}

// --- 3. SÉLECTIONS ET STATISTIQUES ---
function updateCompanySelector() {
  const selector = document.getElementById('company-selector');
  if (!selector) return;
  selector.innerHTML = '';
  
  Object.keys(entreprisesData).forEach(comp => {
    const opt = document.createElement('option');
    opt.value = comp;
    opt.innerText = comp;
    if (comp === currentCompany) opt.selected = true;
    selector.appendChild(opt);
  });

  const subAdd = document.getElementById('add-ext-subtitle');
  if (subAdd) subAdd.innerText = `Pour l'entreprise active : ${currentCompany}`;

  updateHomeStats();
}

function updatePrintCompanySelector() {
  const selector = document.getElementById('print-company-selector');
  if (!selector) return;
  selector.innerHTML = '';

  Object.keys(entreprisesData).forEach(comp => {
    const opt = document.createElement('option');
    opt.value = comp;
    opt.innerText = comp;
    if (comp === printCompany) opt.selected = true;
    selector.appendChild(opt);
  });
}

function changeActiveCompany(compName) {
  currentCompany = compName;
  updateCompanySelector();
  renderDashboard();
}

function changePrintCompany(compName) {
  printCompany = compName;
  updatePrintCompanySelector();
  renderPrintGrid();
}

function updateHomeStats() {
  let totalAll = 0;
  Object.values(entreprisesData).forEach(list => totalAll += list.length);
  
  const totalEl = document.getElementById('home-stat-total');
  if (totalEl) totalEl.innerText = totalAll;

  const compEl = document.getElementById('home-stat-companies');
  if (compEl) compEl.innerText = Object.keys(entreprisesData).length;
}

// --- 4. GESTION DES ENTREPRISES (MODALE & CRUD) ---
function openCompanyModal() {
  renderCompanyListModal();
  document.getElementById('company-modal').classList.remove('hidden');
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function closeCompanyModal() {
  document.getElementById('company-modal').classList.add('hidden');
}

function renderCompanyListModal() {
  const container = document.getElementById('company-list-container');
  if (!container) return;
  container.innerHTML = '';

  Object.keys(entreprisesData).forEach(comp => {
    const safeCompName = comp.replace(/'/g, "\\'");

    const row = document.createElement('div');
    row.className = 'flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-200 shadow-sm';
    row.innerHTML = `
      <span class="font-bold text-slate-800 text-sm">${comp}</span>
      <div class="flex items-center gap-1.5">
        <button onclick="renameCompanyPrompt('${safeCompName}')" class="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg font-medium">Modifier</button>
        <button onclick="deleteCompany('${safeCompName}')" class="text-xs bg-red-50 hover:bg-red-100 text-red-600 px-2.5 py-1 rounded-lg font-medium">Supprimer</button>
      </div>
    `;
    container.appendChild(row);
  });
}

function handleCreateCompany(event) {
  event.preventDefault();
  const name = document.getElementById('new-company-name').value.trim();
  if (!name) return;

  if (entreprisesData[name]) {
    alert("Cette entreprise existe déjà !");
    return;
  }

  entreprisesData[name] = [];
  currentCompany = name;
  printCompany = name;

  saveToLocalStorage();

  document.getElementById('new-company-name').value = '';
  updateCompanySelector();
  updatePrintCompanySelector();
  renderDashboard();
  renderPrintGrid();
  renderCompanyListModal();
  alert(`Entreprise "${name}" créée avec succès !`);
}

function renameCompanyPrompt(oldName) {
  const newName = prompt(`Nouveau nom pour l'entreprise "${oldName}" :`, oldName);
  if (!newName || newName.trim() === '' || newName === oldName) return;

  if (entreprisesData[newName]) {
    alert("Une entreprise avec ce nom existe déjà !");
    return;
  }

  entreprisesData[newName] = entreprisesData[oldName];
  delete entreprisesData[oldName];

  if (currentCompany === oldName) currentCompany = newName;
  if (printCompany === oldName) printCompany = newName;

  saveToLocalStorage();

  updateCompanySelector();
  updatePrintCompanySelector();
  renderDashboard();
  renderPrintGrid();
  renderCompanyListModal();
}

function deleteCompany(compName) {
  if (Object.keys(entreprisesData).length <= 1) {
    alert("Impossible de supprimer la dernière entreprise restante.");
    return;
  }

  if (confirm(`Voulez-vous vraiment supprimer l'entreprise "${compName}" et son parc ?`)) {
    delete entreprisesData[compName];
    if (currentCompany === compName) currentCompany = Object.keys(entreprisesData)[0];
    if (printCompany === compName) printCompany = Object.keys(entreprisesData)[0];

    saveToLocalStorage();

    updateCompanySelector();
    updatePrintCompanySelector();
    renderDashboard();
    renderPrintGrid();
    renderCompanyListModal();
  }
}

// --- 5. NAVIGATION (ONGLETS) ---
function switchTab(tabName) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
  document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));

  const currentTab = document.getElementById(`view-${tabName}`);
  if (currentTab) currentTab.classList.remove('hidden');

  const navBtn = document.getElementById(`nav-${tabName}`);
  if (navBtn) navBtn.classList.add('active');

  if (tabName === 'scan') {
    startQRScanner();
  } else {
    stopQRScanner();
  }

  if (tabName === 'print') {
    updatePrintCompanySelector();
    renderPrintGrid();
  }

  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
}

// --- 6. TABLEAU DE BORD ---
function renderDashboard() {
  const tbody = document.getElementById('extincteurs-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';

  const list = entreprisesData[currentCompany] || [];
  let total = list.length;
  let conformes = 0, verifier = 0, urgents = 0;

  list.forEach(item => {
    let badgeHtml = '';
    if (item.statut === 'conforme') {
      conformes++;
      badgeHtml = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800"><span class="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>Conforme</span>`;
    } else if (item.statut === 'a_verifier') {
      verifier++;
      badgeHtml = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800"><span class="w-1.5 h-1.5 rounded-full bg-amber-600"></span>À vérifier</span>`;
    } else {
      urgents++;
      badgeHtml = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800"><span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>Urgent</span>`;
    }

    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50 transition border-b border-slate-100';
    tr.innerHTML = `
      <td class="p-4">${badgeHtml}</td>
      <td class="p-4 font-mono font-bold text-slate-800">${item.code_qr}</td>
      <td class="p-4 font-medium text-slate-900">${item.type}</td>
      <td class="p-4 text-slate-500">${item.emplacement}</td>
      <td class="p-4 text-slate-600">${item.date_derniere_verif}</td>
      <td class="p-4 font-semibold">${item.date_prochaine_verif}</td>
      <td class="p-4 text-right flex items-center justify-end gap-2">
        <button onclick="openEditModal(${item.id})" class="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium px-2.5 py-1.5 rounded-lg">Modifier</button>
        <button onclick="window.location.hash='${item.code_qr}'" class="text-xs bg-red-50 hover:bg-red-100 text-red-700 font-medium px-3 py-1.5 rounded-lg">Fiche</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById('stat-total').innerText = total;
  document.getElementById('stat-conforme').innerText = conformes;
  document.getElementById('stat-verifier').innerText = verifier;
  document.getElementById('stat-urgent').innerText = urgents;
  updateHomeStats();
}

// --- 7. SCANNER & FICHE DÉTAILLÉE ---
function startQRScanner() {
  if (!html5QrcodeScanner) {
    html5QrcodeScanner = new Html5QrcodeScanner("reader", { fps: 10, qrbox: 200 });
    html5QrcodeScanner.render((decodedText) => {
      let codeExtincteur = decodedText.includes('#') ? decodedText.split('#')[1] : decodedText;
      window.location.hash = codeExtincteur;
    }, () => {});
  }
}

function stopQRScanner() {
  if (html5QrcodeScanner) {
    html5QrcodeScanner.clear().catch(() => {});
    html5QrcodeScanner = null;
  }
}

function simulateScan(codeQr) {
  if (codeQr.includes('#')) {
    codeQr = codeQr.split('#')[1];
  }

  switchTab('scan');
  
  let item = null;
  let foundCompany = '';
  for (const [comp, array] of Object.entries(entreprisesData)) {
    const found = array.find(e => e.code_qr === codeQr);
    if (found) {
      item = found;
      foundCompany = comp;
      break;
    }
  }

  const card = document.getElementById('extincteur-detail-card');
  if (!card) return;

  if (!item) {
    card.classList.remove('hidden');
    card.innerHTML = `<p class="text-center text-red-600 font-bold">Équipement ${codeQr} introuvable.</p>`;
    return;
  }

  let hostToUse = window.location.host;
  if (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost') {
    hostToUse = '192.168.1.35:5500'; 
  }

  const targetUrl = window.location.protocol + '//' + hostToUse + window.location.pathname + '#' + item.code_qr;
  const safeIdQR = `detail-qr-${item.code_qr.replace(/[^a-zA-Z0-9]/g, '_')}`;

  card.classList.remove('hidden');
  card.innerHTML = `
    <div class="text-xs font-bold text-red-600 mb-2">Entreprise : ${foundCompany}</div>
    <div class="flex flex-col sm:flex-row items-center gap-4 border-b border-slate-100 pb-4">
      <img src="${item.photoUrl}" class="w-28 h-20 object-cover rounded-xl border border-slate-200">
      <div class="flex-1 text-center sm:text-left">
        <span class="text-xs font-mono font-bold text-slate-400">RÉF. ${item.code_qr}</span>
        <h3 class="text-xl font-bold text-slate-900">${item.type}</h3>
        <p class="text-sm text-slate-500">${item.emplacement}</p>
      </div>
      <div class="bg-slate-50 p-2 rounded-xl border border-slate-200 flex flex-col items-center">
        <div id="${safeIdQR}"></div>
        <span class="text-[9px] font-mono text-slate-400 mt-1">QR Code</span>
      </div>
    </div>
    
    <div class="grid grid-cols-2 gap-4 text-xs">
      <div class="bg-slate-50 p-3 rounded-xl border border-slate-100">
        <p class="text-xs text-slate-400 font-medium">N° Série</p>
        <p class="font-semibold text-slate-700 font-mono">${item.numero_serie}</p>
      </div>
      <div class="bg-slate-50 p-3 rounded-xl border border-slate-100">
        <p class="text-xs text-slate-400 font-medium">Norme</p>
        <p class="font-semibold text-slate-700">${item.norme}</p>
      </div>
      <div class="bg-slate-50 p-3 rounded-xl border border-slate-100">
        <p class="text-xs text-slate-400 font-medium">Dernière inspection</p>
        <p class="font-semibold text-slate-700">${item.date_derniere_verif}</p>
      </div>
      <div class="bg-slate-50 p-3 rounded-xl border border-slate-100">
        <p class="text-xs text-slate-400 font-medium">Prochaine échéance</p>
        <p class="font-semibold text-red-600">${item.date_prochaine_verif}</p>
      </div>
    </div>

    <button onclick="validateInspection(${item.id})" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow-md transition flex items-center justify-center gap-2">
      <i data-lucide="check-circle" class="w-5 h-5"></i> Valider le contrôle (Passer au Vert)
    </button>
  `;

  new QRCode(document.getElementById(safeIdQR), {
    text: targetUrl,
    width: 64,
    height: 64,
    colorDark: "#000000",
    colorLight: "#ffffff",
    correctLevel: QRCode.CorrectLevel.M
  });

  if (typeof lucide !== 'undefined') lucide.createIcons();
}

// --- 8. CRUD EXTINCTEURS & VALIDATION ---
function handleAddNewExtincteur(event) {
  event.preventDefault();
  const type = document.getElementById('new-type').value;
  const emplacement = document.getElementById('new-emplacement').value;

  if (!entreprisesData[currentCompany]) {
    entreprisesData[currentCompany] = [];
  }

  const list = entreprisesData[currentCompany];
  const newId = list.length > 0 ? Math.max(...list.map(e => e.id)) + 1 : 1;
  
  const prefix = getCompanyPrefix(currentCompany);
  const code_qr = `${prefix}-${String(newId).padStart(3, '0')}`;

  list.push({
    id: newId,
    code_qr: code_qr,
    numero_serie: `SN-2026-${newId}`,
    type: type,
    norme: 'NF EN 3',
    emplacement: emplacement,
    date_derniere_verif: new Date().toISOString().split('T')[0],
    date_prochaine_verif: '2027-01-01',
    statut: 'conforme',
    photoUrl: './images/extincteurs/EXT-001.jpg'
  });

  saveToLocalStorage();

  renderDashboard();
  printCompany = currentCompany;
  updatePrintCompanySelector();
  renderPrintGrid();

  document.getElementById('add-extincteur-form').reset();
  switchTab('dashboard');
  alert(`Extincteur ${code_qr} ajouté avec succès pour ${currentCompany} !`);
}

function openEditModal(id) {
  const list = entreprisesData[currentCompany];
  const item = list.find(e => e.id === id);
  if (!item) return;

  document.getElementById('edit-id').value = item.id;
  document.getElementById('edit-type').value = item.type;
  document.getElementById('edit-emplacement').value = item.emplacement;
  document.getElementById('edit-modal').classList.remove('hidden');
}

function closeEditModal() {
  document.getElementById('edit-modal').classList.add('hidden');
}

function handleUpdateExtincteur(event) {
  event.preventDefault();
  const id = parseInt(document.getElementById('edit-id').value);
  const list = entreprisesData[currentCompany];
  const item = list.find(e => e.id === id);

  if (item) {
    item.type = document.getElementById('edit-type').value;
    item.emplacement = document.getElementById('edit-emplacement').value;
    
    saveToLocalStorage();

    renderDashboard();
    renderPrintGrid();
    closeEditModal();
  }
}

function handleDeleteExtincteur() {
  const id = parseInt(document.getElementById('edit-id').value);
  let list = entreprisesData[currentCompany];
  entreprisesData[currentCompany] = list.filter(e => e.id !== id);

  saveToLocalStorage();

  closeEditModal();
  renderDashboard();
  renderPrintGrid();
  switchTab('dashboard');
}

function validateInspection(id) {
  const list = entreprisesData[currentCompany];
  const item = list.find(e => e.id === id);
  if (item) {
    item.date_derniere_verif = new Date().toISOString().split('T')[0];
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    item.date_prochaine_verif = nextYear.toISOString().split('T')[0];
    item.statut = 'conforme';
    
    saveToLocalStorage();

    renderDashboard();
    simulateScan(item.code_qr);
  }
}

// --- 9. PLANCHE D'IMPRESSION DES QR CODES ---
function renderPrintGrid() {
  const container = document.getElementById('print-qr-grid');
  if (!container) return;
  container.innerHTML = '';

  const list = entreprisesData[printCompany] || [];

  list.forEach((item, index) => {
    // ID unique garanti pour chaque carte de la grille
    const safeDivId = `qr-print-${index}-${item.code_qr.replace(/[^a-zA-Z0-9]/g, '_')}`;
    
    let hostToUse = window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost' 
      ? '192.168.1.35:5500' 
      : window.location.host;

    const targetUrl = window.location.protocol + '//' + hostToUse + window.location.pathname + '#' + item.code_qr;

    const card = document.createElement('div');
    card.className = 'bg-white border border-slate-200 p-2.5 rounded-xl flex flex-col items-center text-center shadow-sm gap-2 cursor-pointer hover:border-red-400 transition';
    
    card.onclick = () => {
      window.location.hash = item.code_qr;
    };
    
    card.innerHTML = `
      <img src="${item.photoUrl}" class="w-full h-24 object-cover rounded-lg border border-slate-100 pointer-events-none">
      <div id="${safeDivId}" class="flex justify-center p-1 bg-slate-50 rounded-lg pointer-events-none"></div>
      <div class="w-full overflow-hidden pointer-events-none">
        <p class="font-mono font-bold text-slate-900 text-xs">${item.code_qr}</p>
        <p class="text-[10px] font-semibold text-red-600 truncate">${item.type}</p>
        <p class="text-[9px] text-slate-500 truncate">${item.emplacement}</p>
      </div>
    `;
    container.appendChild(card);

    new QRCode(document.getElementById(safeDivId), {
      text: targetUrl,
      width: 52,
      height: 52,
      colorDark: "#000000",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.M
    });
  });
}

// --- 10. GESTION DE LA MODALE DES FONCTIONNALITÉS (ACCUEIL) ---
const featureDetails = {
  "multi": {
    title: "Architecture Multi-Entreprises & Sites",
    icon: "layers",
    content: `
      <p><strong>Isolation complète des données :</strong> Grâce au stockage local (<code class="bg-slate-100 px-1 rounded text-red-600 font-mono">LocalStorage</code>), l'application permet de gérer simultanément plusieurs sociétés ou bâtiments sans interférence.</p>
      <p><strong>Génération de préfixes intelligents :</strong> Chaque entreprise se voit attribuer un identifiant unique (ex: <em>ALPHA</em> pour Société Alpha, <em>BETA</em> pour Beta Logistique) permettant de structurer les références des QR codes sous la forme <code class="bg-slate-100 px-1 rounded text-red-600 font-mono">ALPHA-001</code>.</p>
      <p><strong>CRUD complet :</strong> Possibilité d'ajouter, renommer ou supprimer des sites en temps réel directement depuis le tableau de bord sécurisé.</p>
    `
  },
  "gateway": {
    title: "Passerelle PC / Mobile & Flash Cross-Device",
    icon: "smartphone",
    content: `
      <p><strong>Continuité de service multi-appareils :</strong> Conçu pour répondre aux cas réels d'intervention sur le terrain, le gestionnaire génère et imprime ses planches de QR codes depuis son poste fixe (PC).</p>
      <p><strong>Routage dynamique par URL Hash :</strong> L'utilisation des fragments d'URL (<code class="bg-slate-100 px-1 rounded text-red-600 font-mono">#CODE</code>) combinée à une fonction de routage dédiée (<code class="bg-slate-100 px-1 rounded text-red-600 font-mono">handleRouting</code>) permet à un technicien scannant l'étiquette avec un smartphone (iOS ou Android) d'ouvrir instantanément la fiche technique ciblée.</p>
      <p><strong>Détection d'IP locale :</strong> Assure une accessibilité fluide sur le réseau local de l'entreprise lors des phases de test et de démonstration.</p>
    `
  },
  "compliance": {
    title: "Contrôle & Validation Réglementaire (Norme NF EN 3)",
    icon: "check-circle-2",
    content: `
      <p><strong>Suivi des périodicités :</strong> Conforme aux exigences réglementaires de vérification des extincteurs portatifs.</p>
      <p><strong>Mise à jour en un clic :</strong> Lors du scan d'un équipement sur le terrain, le technicien accède à l'état de conformité et peut valider l'inspection instantanément.</p>
      <p><strong>Automatisation des échéances :</strong> La validation enregistre la date du jour comme dernière vérification et décale automatiquement la prochaine échéance à exactement un an, basculant l'indicateur visuel du rouge/orange au vert.</p>
    `
  }
};

function openFeatureModal(featureKey) {
  const data = featureDetails[featureKey];
  if (!data) return;

  document.getElementById('modal-feature-title').innerText = data.title;
  document.getElementById('modal-feature-content').innerHTML = data.content;
  
  const iconContainer = document.getElementById('modal-feature-icon');
  iconContainer.innerHTML = `<i data-lucide="${data.icon}" class="w-7 h-7"></i>`;

  document.getElementById('feature-modal').classList.remove('hidden');
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function closeFeatureModal() {
  document.getElementById('feature-modal').classList.add('hidden');
}