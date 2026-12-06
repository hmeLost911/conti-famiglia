# Conti di famiglia — installazione

Web app per la gestione economica familiare: conti, spese ed entrate per categoria, persone, metodi di pagamento, ricorrenti, budget, report, importazione ed esportazione.

- **App**: una pagina web installabile sul telefono (icona nella schermata Home, schermo intero, funziona anche offline).
- **Dati**: nel *tuo* progetto Firebase (Google Cloud Firestore), sincronizzati in tempo reale tra te e tua moglie.
- **Accesso**: con l'account Google; entrano solo le email che scrivi nelle regole.
- **Costo**: zero, con il piano gratuito "Spark" di Firebase (nessuna carta di credito richiesta).

Tempo necessario: circa 20 minuti, da computer.

---

## 1. Crea il progetto Firebase

1. Vai su <https://console.firebase.google.com> ed entra con il tuo account Google.
2. **Crea un progetto** → dagli un nome (es. `conti-famiglia`). Google Analytics puoi disattivarlo.
3. Annota l'**ID progetto** (es. `conti-famiglia-1a2b3`): lo vedi sotto il nome e in *Impostazioni progetto*.

## 2. Attiva l'accesso con Google

1. Menu a sinistra → **Build › Authentication** → **Inizia**.
2. Scheda **Metodo di accesso** → **Google** → **Abilita** → scegli la tua email come email di assistenza → **Salva**.

## 3. Crea il database

1. Menu a sinistra → **Build › Firestore Database** → **Crea database**.
2. Posizione: una in Europa, per esempio `eur3 (Europe)` oppure `europe-west8 (Milano)`. *Non si può cambiare dopo.*
3. Modalità: **produzione** (le regole giuste le pubblichi al punto 6).

## 4. Collega l'app al progetto

1. Ingranaggio in alto a sinistra → **Impostazioni progetto** → in fondo, **Le tue app** → icona **`</>`** (Web).
2. Nome app: `Conti di famiglia`. Non serve spuntare "Firebase Hosting" qui. **Registra app**.
3. Copia i valori di `firebaseConfig` (apiKey, authDomain, projectId, …) e incollali nel file **`public/firebase-config.js`** al posto dei testi `INSERISCI_…`.

## 5. Scrivi chi può entrare

1. Apri **`firestore.rules`** e sostituisci le due email di esempio con la tua e quella di tua moglie (in minuscolo).
2. Apri **`.firebaserc`** e sostituisci `INSERISCI_ID_PROGETTO` con l'ID progetto.

## 6. Pubblica l'app (gratis, su Firebase Hosting)

Ti serve Node.js: scaricalo da <https://nodejs.org> (versione LTS) e installalo. Poi apri il Terminale (Mac) o il Prompt dei comandi (Windows) **nella cartella `conti-famiglia`** e scrivi:

```bash
npm install -g firebase-tools
firebase login
firebase deploy
```

Al termine compare l'indirizzo dell'app: **`https://ID-PROGETTO.web.app`**. Aprilo, tocca *Accedi con Google* e sei dentro: categorie e metodi di pagamento predefiniti vengono creati al primo accesso.

> Per pubblicare di nuovo dopo una modifica: `firebase deploy`. Solo le regole: `firebase deploy --only firestore:rules`.

## 7. Installa l'app sui telefoni

- **Android (Chrome)**: apri l'indirizzo → menu **⋮** → **Installa app** (o *Aggiungi a schermata Home*).
- **iPhone (Safari)**: apri l'indirizzo → pulsante **Condividi** → **Aggiungi alla schermata Home**.

Manda il link a tua moglie: entra con il suo account Google (la stessa email che hai scritto nelle regole).

## 8. Porta i dati dalla versione su Claude

1. Nella versione su Claude: **Elenchi › Importa / esporta › Backup completo (.json)**.
2. Nella nuova app: **Elenchi › Importa / esporta › Scegli un file…** → scegli il backup → **Ripristina backup**.

Puoi importare anche l'esportazione CSV di Expense Manager o l'estratto conto della banca.

---

## Backup e Google Drive

- **Elenchi › Importa / esporta › Backup completo (.json)**: sul telefono si apre la condivisione → scegli **Drive** per salvarlo su Google Drive. Consigliato una volta al mese.
- Per ripristinare: *Scegli un file…* → dal telefono puoi prenderlo direttamente da Drive.

## Dove sono i dati e come sono organizzati

Nel database Firestore del tuo progetto, visibile in Console Firebase › Firestore Database. Sette raccolte, un documento per ogni elemento:

| Raccolta | Contenuto |
|---|---|
| `accounts` | conti: nome, tipo, colore, saldo iniziale |
| `categories` | categorie: nome, tipo (uscita/entrata), colore, sottocategorie |
| `people` | persone della famiglia |
| `methods` | metodi di pagamento |
| `budgets` | budget: categoria (vuota = totale), importo, periodicità |
| `recurring` | ricorrenti: importo, frequenza, prima data, data di fine, quante volte sono già stati registrati |
| `transactions` | movimenti: tipo, importo, data, conto, conto di destinazione, categoria, sottocategoria, persona, metodo, nota |

I saldi non vengono salvati: l'app li ricalcola dal saldo iniziale e dai movimenti.
L'app conserva una copia dei dati sul telefono: funziona anche senza rete e invia le modifiche appena torni online.

## Limiti del piano gratuito

Firestore gratuito: 1 GiB di dati, 50.000 letture e 20.000 scritture al giorno. Ogni apertura dell'app legge i documenti che sono cambiati; dopo una lunga pausa può rileggerli tutti. Per una famiglia (1.000–2.000 movimenti l'anno) è ampiamente sufficiente per diversi anni. Se il limite giornaliero venisse superato, l'app smette di sincronizzare fino al giorno dopo, senza costi.

## Problemi frequenti

- **"Account non autorizzato"**: l'email non è in `firestore.rules`, oppure le regole non sono state pubblicate (`firebase deploy --only firestore:rules`).
- **"Firebase non è ancora configurato"**: `public/firebase-config.js` contiene ancora i testi `INSERISCI_…`.
- **Su iPhone, dall'icona, l'accesso non riesce**: apri l'indirizzo in Safari, accedi lì, poi riapri l'icona. Se persiste, in `firebase-config.js` imposta `authDomain` a `ID-PROGETTO.web.app` e in Google Cloud Console › API e servizi › Credenziali › client OAuth "Web client" aggiungi l'URI di reindirizzamento `https://ID-PROGETTO.web.app/__/auth/handler`.
- **Provare in locale prima di pubblicare**: `firebase serve` e apri `http://localhost:5000`.

## Struttura della cartella

```
conti-famiglia/
├─ LEGGIMI.md              questa guida
├─ firebase.json           configurazione di Hosting e Firestore
├─ firestore.rules         chi può accedere ai dati
├─ .firebaserc             ID del progetto
└─ public/                 l'app
   ├─ index.html           app completa (interfaccia e logica)
   ├─ firebase-config.js   configurazione del tuo progetto
   ├─ vendor/firebase.js   libreria Firebase 12.4.0 inclusa (nessun CDN esterno)
   ├─ sw.js                funzionamento offline
   ├─ manifest.webmanifest installazione sul telefono
   └─ icon-*.png           icone
```
