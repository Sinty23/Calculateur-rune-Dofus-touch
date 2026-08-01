import * as db from "./db.js";

const SERVER_KEY = "brisage-selected-server";
const numberFormatter = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });
const dateFormatter = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" });

function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return numberFormatter.format(value);
}

function formatDate(value) {
  if (!value) return "";
  const date = typeof value.toDate === "function" ? value.toDate() : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return dateFormatter.format(date);
}

let currentServer = localStorage.getItem(SERVER_KEY) || "";
let items = [];
let runePrices = {};
let unsubscribeRunePrices = null;
let modalLines = [];
let editingItemId = null;

// --- Calcul (brisage à l'unité, sans simulation de dégradation) ---

function priceFor(statId, tier) {
  const custom = runePrices[statId]?.[tier];
  if (custom !== undefined && custom !== null) return custom;
  const def = RUNES_BY_ID[statId];
  return def ? def[tier] : null;
}

function computeItem(item) {
  const coeff = item.coefficients?.[currentServer]?.value;
  const hasCoeff = typeof coeff === "number" && !Number.isNaN(coeff);

  let gainOptimized = 0;
  (item.lines || []).forEach((line) => {
    const def = RUNES_BY_ID[line.statId];
    if (!def || !hasCoeff) return;
    const jetMin = parseFloat(line.jetMin);
    const jetMax = parseFloat(line.jetMax);
    if (Number.isNaN(jetMin) || Number.isNaN(jetMax)) return;

    const jetAvg = (jetMin + jetMax) / 2;
    const runes = ((jetAvg / def.bonus) * (item.level / 100) + 1 / def.poids) * (coeff / 100);

    const prixBa = priceFor(line.statId, "ba");
    const prixPa = priceFor(line.statId, "pa");
    const prixRa = priceFor(line.statId, "ra");

    const gain = runes * (prixBa || 0);
    const convPa = prixPa != null ? (prixPa - 3 * (prixBa || 0)) * (runes / 3) : 0;
    const convRa = prixRa != null ? (prixRa - 9 * (prixBa || 0)) * (runes / 9) : 0;
    gainOptimized += gain + Math.max(0, convPa, convRa);
  });

  const prixHdv = item.prices?.[currentServer]?.value;
  const hasPrice = typeof prixHdv === "number" && !Number.isNaN(prixHdv);
  const roi = hasPrice && hasCoeff && prixHdv > 0 ? ((gainOptimized - prixHdv) / prixHdv) * 100 : null;

  let verdict = "unknown";
  if (hasCoeff && hasPrice) verdict = gainOptimized > prixHdv ? "good" : "bad";

  return { hasCoeff, coeff, hasPrice, prixHdv, gain: hasCoeff ? gainOptimized : null, roi, verdict };
}

// --- Rendu ---

function renderServerLabel() {
  const label = currentServer ? `— ${currentServer}` : "(choisis un serveur ci-dessus)";
  document.getElementById("server-label").textContent = label;
  document.getElementById("server-label-2").textContent = label;
}

function renderItems() {
  const tbody = document.getElementById("items-body");
  tbody.innerHTML = "";

  const rows = items.map((item) => ({ item, result: computeItem(item) }));
  rows.sort((a, b) => (b.result.gain ?? -Infinity) - (a.result.gain ?? -Infinity));

  rows.forEach(({ item, result }) => {
    const tr = document.createElement("tr");

    const coeffTs = formatDate(item.coefficients?.[currentServer]?.updatedAt);
    const priceTs = formatDate(item.prices?.[currentServer]?.updatedAt);

    const badge =
      result.verdict === "good"
        ? '<span class="badge badge-good">Bon plan</span>'
        : result.verdict === "bad"
        ? '<span class="badge badge-bad">Pas rentable</span>'
        : '<span class="badge badge-unknown">À vérifier</span>';

    tr.innerHTML = `
      <td>${item.name}</td>
      <td>${item.level}</td>
      <td>
        <input type="number" class="small-input coeff-input" data-item="${item.id}" step="1" value="${result.hasCoeff ? result.coeff : ""}" placeholder="?" />
        ${coeffTs ? `<span class="timestamp">${coeffTs}</span>` : ""}
      </td>
      <td>
        <input type="number" class="small-input price-input-hdv" data-item="${item.id}" step="1" value="${result.hasPrice ? result.prixHdv : ""}" placeholder="?" />
        ${priceTs ? `<span class="timestamp">${priceTs}</span>` : ""}
      </td>
      <td class="gain-cell">${formatNumber(result.gain)}</td>
      <td class="${result.roi != null && result.roi < 0 ? "" : "gain-cell"}">${result.roi != null ? formatNumber(result.roi) + " %" : "—"}</td>
      <td>${badge}</td>
      <td><button type="button" class="btn-link edit-item" data-item="${item.id}">modifier</button></td>
    `;
    tbody.appendChild(tr);
  });

  if (!currentServer) {
    tbody.innerHTML = `<tr><td colspan="8" class="hint">Choisis un serveur pour voir et modifier les coefficients.</td></tr>`;
  } else if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="hint">Aucun objet pour l'instant. Ajoute le premier !</td></tr>`;
  }
}

function renderPrices() {
  const tbody = document.getElementById("prices-body");
  tbody.innerHTML = "";
  RUNE_CATEGORIES.forEach((cat) => {
    const groupRow = document.createElement("tr");
    groupRow.innerHTML = `<td colspan="5" style="text-align:left;color:var(--text-dim);font-weight:600;">${cat.category}</td>`;
    tbody.appendChild(groupRow);

    cat.stats.forEach((s) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${s.stat}</td>
        <td>${s.rune}</td>
        <td>${priceCell(s, "ba")}</td>
        <td>${priceCell(s, "pa")}</td>
        <td>${priceCell(s, "ra")}</td>
      `;
      tbody.appendChild(tr);
    });
  });
}

function priceCell(def, tier) {
  if (def[tier] === null || def[tier] === undefined) return "—";
  const value = priceFor(def.id, tier);
  return `<input type="number" class="price-input" step="0.01" data-stat="${def.id}" data-tier="${tier}" value="${value}" />`;
}

// --- Serveur ---

function renderServerList(names) {
  const datalist = document.getElementById("server-list");
  datalist.innerHTML = names.map((n) => `<option value="${n}"></option>`).join("");
}

function selectServer(name) {
  currentServer = name.trim();
  localStorage.setItem(SERVER_KEY, currentServer);
  document.getElementById("server-input").value = currentServer;
  renderServerLabel();

  if (unsubscribeRunePrices) unsubscribeRunePrices();
  if (currentServer) {
    db.touchServer(currentServer);
    unsubscribeRunePrices = db.subscribeRunePrices(currentServer, (prices) => {
      runePrices = prices;
      renderPrices();
      renderItems();
    });
  } else {
    runePrices = {};
    renderPrices();
  }
  renderItems();
}

// --- Modal d'ajout / édition d'objet ---

function buildStatOptions(selectedId) {
  let html = '<option value="">—</option>';
  RUNE_CATEGORIES.forEach((cat) => {
    html += `<optgroup label="${cat.category}">`;
    cat.stats.forEach((s) => {
      html += `<option value="${s.id}" ${s.id === selectedId ? "selected" : ""}>${s.stat}</option>`;
    });
    html += "</optgroup>";
  });
  return html;
}

function renderModalLines() {
  const tbody = document.getElementById("modal-lines-body");
  tbody.innerHTML = "";
  modalLines.forEach((line, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><select class="stat-select" data-index="${index}" data-field="statId">${buildStatOptions(line.statId)}</select></td>
      <td><input type="number" class="jet-input" data-index="${index}" data-field="jetMin" value="${line.jetMin}" /></td>
      <td><input type="number" class="jet-input" data-index="${index}" data-field="jetMax" value="${line.jetMax}" /></td>
      <td><button type="button" class="btn-remove" data-index="${index}">✕</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function openModal(item) {
  editingItemId = item ? item.id : null;
  document.getElementById("modal-title").textContent = item ? "Modifier l'objet" : "Ajouter un objet";
  document.getElementById("modal-name").value = item ? item.name : "";
  document.getElementById("modal-level").value = item ? item.level : 200;
  modalLines = item
    ? item.lines.map((l) => ({ ...l }))
    : [{ statId: "", jetMin: "", jetMax: "" }, { statId: "", jetMin: "", jetMax: "" }];
  renderModalLines();
  document.getElementById("item-modal").hidden = false;
}

function closeModal() {
  document.getElementById("item-modal").hidden = true;
}

async function saveModal() {
  const name = document.getElementById("modal-name").value.trim();
  const level = parseFloat(document.getElementById("modal-level").value) || 0;
  const lines = modalLines
    .filter((l) => l.statId && l.jetMin !== "" && l.jetMax !== "")
    .map((l) => ({ statId: l.statId, jetMin: parseFloat(l.jetMin), jetMax: parseFloat(l.jetMax) }));

  if (!name || lines.length === 0) {
    alert("Indique un nom d'objet et au moins une ligne de statistique complète.");
    return;
  }

  if (editingItemId) {
    await db.updateItemDefinition(editingItemId, { name, level, lines });
  } else {
    await db.addItem({ name, level, lines });
  }
  closeModal();
}

// --- Événements ---

function attachEvents() {
  const serverInput = document.getElementById("server-input");
  serverInput.value = currentServer;
  serverInput.addEventListener("change", () => selectServer(serverInput.value));

  document.getElementById("toggle-prices").addEventListener("click", () => {
    const content = document.getElementById("prices-content");
    content.hidden = !content.hidden;
  });

  document.getElementById("items-body").addEventListener("change", (e) => {
    const itemId = e.target.dataset.item;
    if (!itemId || !currentServer) return;
    const value = parseFloat(e.target.value);
    if (Number.isNaN(value)) return;
    if (e.target.classList.contains("coeff-input")) {
      db.setItemCoefficient(itemId, currentServer, value);
    } else if (e.target.classList.contains("price-input-hdv")) {
      db.setItemPrice(itemId, currentServer, value);
    }
  });

  document.getElementById("items-body").addEventListener("click", (e) => {
    if (e.target.classList.contains("edit-item")) {
      const item = items.find((i) => i.id === e.target.dataset.item);
      if (item) openModal(item);
    }
  });

  document.getElementById("prices-body").addEventListener("change", (e) => {
    const statId = e.target.dataset.stat;
    const tier = e.target.dataset.tier;
    if (!statId || !tier || !currentServer) return;
    const value = parseFloat(e.target.value) || 0;
    db.setRunePrice(currentServer, statId, tier, value);
  });

  document.getElementById("open-add-item").addEventListener("click", () => openModal(null));
  document.getElementById("modal-cancel").addEventListener("click", closeModal);
  document.getElementById("modal-save").addEventListener("click", saveModal);

  document.getElementById("modal-add-line").addEventListener("click", () => {
    modalLines.push({ statId: "", jetMin: "", jetMax: "" });
    renderModalLines();
  });

  document.getElementById("modal-lines-body").addEventListener("input", (e) => {
    const index = e.target.dataset.index;
    const field = e.target.dataset.field;
    if (index === undefined || !field) return;
    modalLines[index][field] = e.target.value;
  });

  document.getElementById("modal-lines-body").addEventListener("click", (e) => {
    if (e.target.classList.contains("btn-remove")) {
      modalLines.splice(Number(e.target.dataset.index), 1);
      renderModalLines();
    }
  });
}

// --- Démarrage ---

document.getElementById("demo-banner").hidden = !db.isDemoMode;

db.subscribeServers(renderServerList);
db.subscribeItems((list) => {
  items = list;
  renderItems();
});

attachEvents();
renderServerLabel();
renderPrices();
if (currentServer) selectServer(currentServer);
