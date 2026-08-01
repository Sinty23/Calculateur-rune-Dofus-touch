// Colle ici le bloc firebaseConfig fourni par la console Firebase
// (Build > Project settings > tes applications > SDK setup and configuration).
// Ces clés sont publiques par conception pour Firebase : la sécurité est
// assurée par les règles Firestore (firestore.rules), pas par leur secret.
export const firebaseConfig = {
  apiKey: "REPLACE_ME",
  authDomain: "REPLACE_ME.firebaseapp.com",
  projectId: "REPLACE_ME",
  storageBucket: "REPLACE_ME.appspot.com",
  messagingSenderId: "REPLACE_ME",
  appId: "REPLACE_ME",
};

export const isFirebaseConfigured = firebaseConfig.apiKey !== "REPLACE_ME";
