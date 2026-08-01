// Backend "démo" en mémoire (persisté en localStorage), utilisé tant que
// Firebase n'est pas configuré (voir firebase-config.js). Mêmes signatures
// que db-firebase.js pour permettre de basculer entre les deux sans changer
// le reste de l'app.
const STORAGE_KEY = "brisage-demo-db-v1";

function loadDb() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved) return saved;
  } catch (e) {
    /* stockage indisponible ou corrompu : on repart d'une base vide */
  }
  return {
    servers: {},
    runePrices: {},
    items: {
      "demo-item-1": {
        name: "Objet de démonstration",
        level: 200,
        lines: [
          { statId: "vitalite", jetMin: 100, jetMax: 150 },
          { statId: "force", jetMin: 20, jetMax: 30 },
        ],
        coefficients: {},
        prices: {},
      },
    },
  };
}

let db = loadDb();
const listeners = { items: new Set(), servers: new Set() };
const runePriceListeners = new Map(); // server -> Set(cb)

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function notifyItems() {
  const list = itemsAsArray();
  listeners.items.forEach((cb) => cb(list));
}

function notifyServers() {
  const list = Object.values(db.servers).sort((a, b) => a.name.localeCompare(b.name));
  listeners.servers.forEach((cb) => cb(list.map((s) => s.name)));
}

function notifyRunePrices(server) {
  const cbs = runePriceListeners.get(server);
  if (cbs) cbs.forEach((cb) => cb(db.runePrices[server] || {}));
}

function itemsAsArray() {
  return Object.entries(db.items).map(([id, item]) => ({ id, ...item }));
}

function slugify(name) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export const isDemoMode = true;

export function subscribeServers(cb) {
  listeners.servers.add(cb);
  notifyServers();
  return () => listeners.servers.delete(cb);
}

export function touchServer(name) {
  if (!name) return;
  const id = slugify(name);
  db.servers[id] = { name, lastUsedAt: Date.now() };
  persist();
  notifyServers();
}

export function subscribeItems(cb) {
  listeners.items.add(cb);
  notifyItems();
  return () => listeners.items.delete(cb);
}

export function addItem({ name, level, lines }) {
  const id = `${slugify(name)}-${Date.now().toString(36)}`;
  db.items[id] = { name, level, lines, coefficients: {}, prices: {} };
  persist();
  notifyItems();
  return id;
}

export function updateItemDefinition(itemId, { name, level, lines }) {
  const item = db.items[itemId];
  if (!item) return;
  Object.assign(item, { name, level, lines });
  persist();
  notifyItems();
}

export function setItemCoefficient(itemId, server, value) {
  const item = db.items[itemId];
  if (!item) return;
  item.coefficients[server] = { value, updatedAt: Date.now() };
  persist();
  notifyItems();
}

export function setItemPrice(itemId, server, value) {
  const item = db.items[itemId];
  if (!item) return;
  item.prices[server] = { value, updatedAt: Date.now() };
  persist();
  notifyItems();
}

export function subscribeRunePrices(server, cb) {
  if (!runePriceListeners.has(server)) runePriceListeners.set(server, new Set());
  runePriceListeners.get(server).add(cb);
  notifyRunePrices(server);
  return () => runePriceListeners.get(server).delete(cb);
}

export function setRunePrice(server, statId, tier, value) {
  if (!db.runePrices[server]) db.runePrices[server] = {};
  if (!db.runePrices[server][statId]) db.runePrices[server][statId] = {};
  db.runePrices[server][statId][tier] = value;
  persist();
  notifyRunePrices(server);
}
