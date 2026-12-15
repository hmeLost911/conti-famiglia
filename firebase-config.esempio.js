// ESEMPIO: non sostituisce il tuo firebase-config.js.
// Copia nel TUO file solo il blocco "appCheck" qui sotto, dopo aver creato la chiave reCAPTCHA (vedi le istruzioni).
export default {
  apiKey: "…",
  authDomain: "…",
  projectId: "…",
  storageBucket: "…",
  messagingSenderId: "…",
  googleClientId: "",
  appId: "…",

  // Protezione dai bot (App Check). Lascia vuota siteKey per disattivarla.
  appCheck: {
    provider: "enterprise",   // "enterprise" (consigliato) oppure "v3"
    siteKey: "INCOLLA_QUI_LA_CHIAVE_DEL_SITO"
  }
};
