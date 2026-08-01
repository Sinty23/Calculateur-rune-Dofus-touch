const MAX_LINES = 20;
const STORAGE_KEY = "brisage-calculator-state-v1";

const numberFormatter = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });

function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return numberFormatter.format(value);
}

function loadState() {
  const defaultPrices = {};
  RUNE_CATEGORIES.forEach((cat) =>
    cat.stats.forEach((s) => {
      defaultPrices[s.id] = { ba: s.ba, pa: s.pa, ra: s.ra };
    })
  );

  const defaultState = {
    params: { level: 200, count: 1, coeff: 3500, decrease: 84 },
    lines: [{ statId: "", jetMin: "", jetMax: "" }, { statId: "", jetMin: "", jetMax: "" },
             { statId: "", jetMin: "", jetMax: "" }, { statId: "", jetMin: "", jetMax: "" },
             { statId: "", jetMin: "", jetMax: "" }, { statId: "", jetMin: "", jetMax: "" }],
    prices: defaultPrices,
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved) {
      return {
        params: { ...defaultState.params, ...(saved.params || {}) },
        lines: saved.lines && saved.lines.length ? saved.lines : defaultState.lines,
        prices: { ...defaultState.prices, ...(saved.prices || {}) },
      };
    }
  } catch (e) {
    /* localStorage indisponible ou corrompu : on repart des valeurs par défaut */
  }
  return defaultState;
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function computeCoefficients(level, count, coeffActuel, decrease) {
  let coeff = coeffActuel;
  let sum = 0;
  const n = Math.max(1, Math.min(10000, Math.floor(count) || 1));
  for (let i = 0; i < n; i++) {
    sum += coeff;
    coeff = coeff - ((level / 100) * (decrease * 1e-6)) * coeff * coeff;
  }
  return { avg: sum / n, after: coeff };
}

function computeLine(line, avgCoeff, params) {
  const def = line.statId ? RUNES_BY_ID[line.statId] : null;
  const jetMin = parseFloat(line.jetMin);
  const jetMax = parseFloat(line.jetMax);
  const hasJets = def && !Number.isNaN(jetMin) && !Number.isNaN(jetMax);

  let runesObtenues = 0;
  if (hasJets) {
    const jetAvg = (jetMin + jetMax) / 2;
    runesObtenues =
      ((jetAvg / def.bonus) * (params.level / 100) + 1 / def.poids) * (avgCoeff / 100) * params.count;
  }

  const price = def ? state.prices[def.id] || {} : {};
  const prixBa = price.ba ?? null;
  const prixPa = price.pa ?? null;
  const prixRa = price.ra ?? null;

  const gain = runesObtenues * (prixBa || 0);
  const convPa = prixPa != null ? (prixPa - 3 * (prixBa || 0)) * (runesObtenues / 3) : 0;
  const convRa = prixRa != null ? (prixRa - 9 * (prixBa || 0)) * (runesObtenues / 9) : 0;
  const gainOptimized = gain + Math.max(0, convPa, convRa);

  return { def, runesObtenues, prixBa, prixPa, prixRa, gain, gainOptimized };
}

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

function renderLines() {
  const params = state.params;
  const { avg, after } = computeCoefficients(params.level, params.count, params.coeff, params.decrease);

  document.getElementById("output-after-coeff").textContent = formatNumber(after) + " %";
  document.getElementById("output-avg-coeff").textContent = formatNumber(avg) + " %";

  const tbody = document.getElementById("lines-body");
  tbody.innerHTML = "";

  let totalGain = 0;
  let totalGainOptimized = 0;

  state.lines.forEach((line, index) => {
    const result = computeLine(line, avg, params);
    totalGain += result.gain;
    totalGainOptimized += result.gainOptimized;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><select class="stat-select" data-index="${index}" data-field="statId">${buildStatOptions(line.statId)}</select></td>
      <td><input type="number" class="jet-input" data-index="${index}" data-field="jetMin" value="${line.jetMin}" /></td>
      <td><input type="number" class="jet-input" data-index="${index}" data-field="jetMax" value="${line.jetMax}" /></td>
      <td>${result.def ? result.def.rune : "—"}</td>
      <td>${formatNumber(result.runesObtenues)}</td>
      <td>${result.prixBa != null ? formatNumber(result.prixBa) : "—"}</td>
      <td>${result.prixPa != null ? formatNumber(result.prixPa) : "—"}</td>
      <td>${result.prixRa != null ? formatNumber(result.prixRa) : "—"}</td>
      <td class="gain-cell">${formatNumber(result.gain)}</td>
      <td class="gain-cell">${formatNumber(result.gainOptimized)}</td>
      <td><button type="button" class="btn-remove" data-index="${index}" title="Supprimer la ligne">✕</button></td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById("total-gain").textContent = formatNumber(totalGain);
  document.getElementById("total-gain-optimized").textContent = formatNumber(totalGainOptimized);

  const addBtn = document.getElementById("add-line");
  addBtn.disabled = state.lines.length >= MAX_LINES;
  addBtn.textContent = addBtn.disabled ? "Limite de 20 lignes atteinte" : "+ Ajouter une ligne";
}

function renderPrices() {
  const tbody = document.getElementById("prices-body");
  tbody.innerHTML = "";
  RUNE_CATEGORIES.forEach((cat) => {
    const groupRow = document.createElement("tr");
    groupRow.innerHTML = `<td colspan="5" style="text-align:left;color:var(--text-dim);font-weight:600;">${cat.category}</td>`;
    tbody.appendChild(groupRow);

    cat.stats.forEach((s) => {
      const price = state.prices[s.id];
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${s.stat}</td>
        <td>${s.rune}</td>
        <td>${priceInputCell(s.id, "ba", price.ba)}</td>
        <td>${priceInputCell(s.id, "pa", price.pa)}</td>
        <td>${priceInputCell(s.id, "ra", price.ra)}</td>
      `;
      tbody.appendChild(tr);
    });
  });
}

function priceInputCell(statId, tier, value) {
  if (value === null || value === undefined) return "—";
  return `<input type="number" class="price-input" step="0.01" data-stat="${statId}" data-tier="${tier}" value="${value}" />`;
}

function attachEvents() {
  ["input-level", "input-count", "input-coeff", "input-decrease"].forEach((id) => {
    document.getElementById(id).addEventListener("input", (e) => {
      const map = { "input-level": "level", "input-count": "count", "input-coeff": "coeff", "input-decrease": "decrease" };
      state.params[map[id]] = parseFloat(e.target.value) || 0;
      saveState();
      renderLines();
    });
  });

  document.getElementById("lines-body").addEventListener("input", (e) => {
    const index = e.target.dataset.index;
    const field = e.target.dataset.field;
    if (index === undefined || !field) return;
    state.lines[index][field] = e.target.value;
    saveState();
    renderLines();
  });

  document.getElementById("lines-body").addEventListener("click", (e) => {
    if (e.target.classList.contains("btn-remove")) {
      const index = Number(e.target.dataset.index);
      state.lines.splice(index, 1);
      saveState();
      renderLines();
    }
  });

  document.getElementById("add-line").addEventListener("click", () => {
    if (state.lines.length >= MAX_LINES) return;
    state.lines.push({ statId: "", jetMin: "", jetMax: "" });
    saveState();
    renderLines();
  });

  document.getElementById("toggle-prices").addEventListener("click", () => {
    const content = document.getElementById("prices-content");
    content.hidden = !content.hidden;
  });

  document.getElementById("prices-body").addEventListener("input", (e) => {
    const statId = e.target.dataset.stat;
    const tier = e.target.dataset.tier;
    if (!statId || !tier) return;
    state.prices[statId][tier] = parseFloat(e.target.value) || 0;
    saveState();
    renderLines();
  });

  document.getElementById("reset-prices").addEventListener("click", () => {
    RUNE_CATEGORIES.forEach((cat) =>
      cat.stats.forEach((s) => {
        state.prices[s.id] = { ba: s.ba, pa: s.pa, ra: s.ra };
      })
    );
    saveState();
    renderPrices();
    renderLines();
  });
}

document.getElementById("input-level").value = state.params.level;
document.getElementById("input-count").value = state.params.count;
document.getElementById("input-coeff").value = state.params.coeff;
document.getElementById("input-decrease").value = state.params.decrease;

renderPrices();
renderLines();
attachEvents();
