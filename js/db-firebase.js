// Backend réel : Firestore, temps réel, partagé entre tous les visiteurs.
// Même surface d'API que db-mock.js.
import { firebaseConfig } from "./firebase-config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  updateDoc,
  setDoc,
  onSnapshot,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const app = initializeApp(firebaseConfig);
const dbInstance = getFirestore(app);

function slugify(name) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export const isDemoMode = false;

export function subscribeServers(cb) {
  return onSnapshot(collection(dbInstance, "servers"), (snap) => {
    const names = snap.docs.map((d) => d.data().name).sort((a, b) => a.localeCompare(b));
    cb(names);
  });
}

export async function touchServer(name) {
  if (!name) return;
  const id = slugify(name);
  await setDoc(
    doc(dbInstance, "servers", id),
    { name, lastUsedAt: serverTimestamp() },
    { merge: true }
  );
}

export function subscribeItems(cb) {
  return onSnapshot(collection(dbInstance, "items"), (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    cb(items);
  });
}

export async function addItem({ name, level, lines }) {
  const docRef = await addDoc(collection(dbInstance, "items"), {
    name,
    level,
    lines,
    coefficients: {},
    prices: {},
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateItemDefinition(itemId, { name, level, lines }) {
  await updateDoc(doc(dbInstance, "items", itemId), { name, level, lines });
}

export async function setItemCoefficient(itemId, server, value) {
  await updateDoc(doc(dbInstance, "items", itemId), {
    [`coefficients.${server}`]: { value, updatedAt: serverTimestamp() },
  });
}

export async function setItemPrice(itemId, server, value) {
  await updateDoc(doc(dbInstance, "items", itemId), {
    [`prices.${server}`]: { value, updatedAt: serverTimestamp() },
  });
}

export function subscribeRunePrices(server, cb) {
  if (!server) {
    cb({});
    return () => {};
  }
  return onSnapshot(doc(dbInstance, "runePrices", slugify(server)), (snap) => {
    cb(snap.exists() ? snap.data() : {});
  });
}

export async function setRunePrice(server, statId, tier, value) {
  await setDoc(
    doc(dbInstance, "runePrices", slugify(server)),
    { [statId]: { [tier]: value } },
    { merge: true }
  );
}
