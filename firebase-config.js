// Configurazione del progetto Firebase "gestione-conti-famiglia".
// Questi valori non sono segreti: la protezione dei dati è data dalle regole in firestore.rules.
export default {
  apiKey: "AIzaSyD_pXdR9r_86gGyOtrOMgskHJvEsLEpngM",
  authDomain: "gestione-conti-famiglia.firebaseapp.com",
  projectId: "gestione-conti-famiglia",
  storageBucket: "gestione-conti-famiglia.firebasestorage.app",
  messagingSenderId: "855833713648",
  // Facoltativo, rende più rapido il backup su Google Drive (vedi istruzioni):
  googleClientId: "",
  appId: "1:855833713648:web:e471d2586631f55d8ddb35",
  // Protezione dai bot (App Check) con reCAPTCHA Enterprise: chiave del sito (non segreta)
  appCheck: {
    provider: "enterprise",
    siteKey: "6LfuakguAAAAAAEwuD57dUY6fiUhfDkCbHtL2N5O"
  }
};
