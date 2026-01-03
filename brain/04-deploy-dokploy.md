# Deploy su Dokploy (VPS `72.60.164.78`) — guida completa, passo‑passo

Questa guida serve a fare **il primo deploy da zero** (Next.js + Postgres + Prisma) senza saltare passaggi.

## 0) Cose che devi sapere (2 minuti)
- Dokploy fa 2 lavori:
  - **build** (installa dipendenze, `npm run build`)
  - **run** (avvia l’app con `npm start`)
- Questa app, quando parte con `npm start`, esegue:
  - `prisma migrate deploy` (applica migrazioni)
  - poi `next start`
  Quindi **serve** un Postgres pronto e `DATABASE_URL` corretta.

## 1) Prerequisiti (prima di toccare Dokploy)

### 1.1 Repo GitHub pronto
Devi avere il codice su GitHub (branch `main`).

Se devi ancora pubblicare il repo:
1) crea un repo su GitHub (vuoto)
2) dal tuo pc:

```bash
git remote add origin <URL_DEL_REPO>
git push -u origin main
```

### 1.2 Porte e rete
Per Let’s Encrypt servono:
- **porta 80** aperta in ingresso
- **porta 443** aperta in ingresso

> Il pannello Dokploy è su `:3000`: in produzione è meglio proteggerlo (ma non è obbligatorio per il deploy dell’app).

## 2) Dominio senza comprare un dominio (sslip.io)
Scegli un “nome app” (slug), esempio: `brain`.

Dominio consigliato:
- `brain.72-60-164-78.sslip.io`

Note:
- non devi configurare DNS: `sslip.io` risolve automaticamente all’IP
- funziona anche `brain.72.60.164.78.sslip.io` (ma coi trattini è più pulito)

## 3) Crea il Postgres in Dokploy (prima del deploy dell’app)
1) Entra nel pannello Dokploy.
2) Vai nella sezione dove Dokploy crea i servizi (tipicamente “Databases” o “Services”).
3) Crea un database **PostgreSQL** (consigliato Postgres 16).
4) Imposta:
   - **nome servizio** (es. `pcc-db`)
   - **db name** (es. `pcc`)
   - **user** (es. `postgres` o `pcc`)
   - **password** (generata o scelta da te)
5) Assicurati che sia **persistente** (volume/storage abilitato), altrimenti perdi tutto al restart.
6) Salva.

### 3.1 Recupera i parametri per `DATABASE_URL`
Dal dettaglio del DB (o “Connection info”) recupera:
- **HOST** interno (spesso il nome del servizio, es. `pcc-db`)
- **PORT** (di solito `5432`)
- **USER**
- **PASSWORD**
- **DB**

Poi componi `DATABASE_URL` così (formato Prisma):

```text
postgresql://USER:PASSWORD@HOST:5432/DB?schema=public
```

Esempio:

```text
postgresql://pcc:superpassword@pcc-db:5432/pcc?schema=public
```

> Importante: **HOST deve essere raggiungibile dall’app** nel network di Dokploy. Non usare `localhost` (quello è “dentro il container dell’app”, non il DB).

## 4) Crea l’applicazione (Next.js) in Dokploy
1) Vai in **Applications** → **Create Application** (o equivalente).
2) Scegli tipo/template **Next.js** (o “Application” generica se non c’è template).
3) Collega il repo:
   - provider: GitHub
   - repository: il tuo repo
   - branch: `main`
4) Abilita **Auto Deploy** (così ogni push su `main` deploya).

### 4.1 Build/Start/Port (cosa controllare)
In base a come Dokploy presenta i campi, verifica che:
- **Build Path / Root Directory**
  - se il progetto è nella root del repo: usa `.` (punto)
  - se è in una sottocartella: usa `nome-cartella` (senza slash iniziale)
  - evita `"/"` o `"/nome-cartella"`: spesso causano errori di directory non trovata
- **Build command** usi il build npm (spesso basta il default):
  - `npm ci` (o `npm install`)
  - `npm run build`
- **Start command** sia:
  - `npm start`
- **Internal port** dell’app sia:
  - `3000` (default di Next)

Se Dokploy ti chiede “Port” o “Internal Port”, metti **3000**.

#### Importante: Host port vs Internal port (per non “incastrarti” con Dokploy)
- **Internal port** = la porta *dentro il container* su cui ascolta Next (3000).
- **Host published port** = la porta pubblicata direttamente sull’IP del server (es. `72.60.164.78:3000`).

Il pannello Dokploy usa già **la porta host 3000**. Quindi:
- NON pubblicare la tua app sulla **host port 3000**.
- Se usi un dominio (Traefik/SSL), in genere **non serve pubblicare nessuna host port**: bastano 80/443 e il routing per host.

Se invece vuoi anche accesso diretto via IP (senza dominio), pubblica una porta diversa, es. **3001**.

> Se port sbagliata: vedrai 502/Bad Gateway o un’app irraggiungibile anche se il container è “running”.

## 5) Configura le Environment Variables (obbligatorio)
Nella sezione **Environment** dell’app, aggiungi:

### 5.1 Variabili minime
- `DATABASE_URL` = la stringa costruita al punto 3.1

### 5.2 Variabili consigliate
- `AUTH_SECRET` = una stringa lunga random (anche se oggi l’app non la usa ancora in modo “critico”, tienila pronta)
- `NEXT_TELEMETRY_DISABLED=1`
- `TZ=Europe/Rome` (opzionale)

> Nota repo: il file di esempio nel progetto è `env.example` (puoi usarlo come checklist delle env).

## 6) Configura Domain + SSL (Let’s Encrypt)
1) Vai in **Domains** dell’app → **Add domain**
2) Inserisci: `brain.72-60-164-78.sslip.io` (o il tuo slug)
3) Salva.
4) Vai in **SSL / Certificates**:
   - seleziona **Let’s Encrypt**
   - abilita HTTPS per quel dominio
5) Aspetta che il certificato risulti “Issued/Active”.

Se fallisce:
- controlla che 80/443 siano aperte
- controlla che l’host risolva davvero (da fuori): `brain.72-60-164-78.sslip.io`
- controlla che il dominio punti a questa app (host header routing)

## 7) Primo deploy (manuale)
1) Premi **Deploy** (o “Redeploy/Release”).
2) Apri i **logs** del deploy.
3) Verifica che compaiano (in ordine):
   - install dipendenze
   - `npm run build`
   - `npm start`
   - `prisma migrate deploy` (se `DATABASE_URL` è ok)
   - `next start`

Se `prisma migrate deploy` fallisce:
- `DATABASE_URL` errata (host/user/password/db)
- DB non pronto o non raggiungibile
- network/service name sbagliato

## 8) Primo accesso (setup utente)
Quando il deploy è “healthy”, apri:
- `https://brain.72-60-164-78.sslip.io/setup`

Questo endpoint:
- **funziona solo se non esiste alcun utente** nel DB (prima volta)
- crea l’admin e ti porta su `/dashboard`

Poi:
- login su `/login` se ti disconnetti
- prova:
  - crea una nota
  - metti un tag
  - prova filtro per tag e search
  - prova pin/unpin (max 5)

## 9) Aggiornamenti (Auto Deploy)
Da qui in avanti:
1) fai commit + push su `main`
2) Dokploy riceve webhook → deploy automatico
3) verifica in “Deployments” che la nuova release sia OK

## 10) Troubleshooting rapido (errori tipici)
- **Failed to read app source directory (Nixpacks)**:
  - quasi sempre significa che Dokploy/Nixpacks sta puntando a una directory che **non esiste**
  - controlla il campo **Build Path / Root Directory**:
    - root repo: `.` (non `"/"`)
    - sottocartella: `personal-command-center` (non `"/personal-command-center"`)
  - se il repo è privato, controlla che la GitHub App di Dokploy abbia accesso al repo (altrimenti il clone fallisce e la cartella sorgente non viene creata)
- **port '3000' is already in use by service 'dokploy'**:
  - stai cercando di pubblicare la tua app sulla **host port 3000**, ma è già usata dal pannello Dokploy
  - soluzione:
    - lascia **Internal port = 3000**
    - disabilita la pubblicazione della **host port**, oppure cambia host port in **3001**
    - poi Redeploy
- **Let’s Encrypt non emette**: 80/443 chiuse, dominio non raggiungibile, routing host non corretto.
- **502/Bad Gateway**: porta interna sbagliata (metti 3000) o app non ascolta.
- **Deploy ok ma pagina vuota**: controlla logs runtime, errori Next.
- **Prisma migrate deploy fallisce**: `DATABASE_URL` errata o DB non raggiungibile.
- **/setup dice already_setup**: normale → usa `/login`.



