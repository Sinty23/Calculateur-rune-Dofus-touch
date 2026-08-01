// Point d'entrée unique pour l'accès aux données partagées : bascule
// automatiquement entre Firestore (si firebase-config.js est renseigné) et
// un backend de démonstration en local (localStorage) sinon.
import { isFirebaseConfigured } from "./firebase-config.js";

const backend = isFirebaseConfigured
  ? await import("./db-firebase.js")
  : await import("./db-mock.js");

export const isDemoMode = backend.isDemoMode;
export const subscribeServers = backend.subscribeServers;
export const touchServer = backend.touchServer;
export const subscribeItems = backend.subscribeItems;
export const addItem = backend.addItem;
export const updateItemDefinition = backend.updateItemDefinition;
export const setItemCoefficient = backend.setItemCoefficient;
export const setItemPrice = backend.setItemPrice;
export const subscribeRunePrices = backend.subscribeRunePrices;
export const setRunePrice = backend.setRunePrice;
