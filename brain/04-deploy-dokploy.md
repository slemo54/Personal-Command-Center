# Deploy su Dokploy (VPS `72.60.164.78`)

## Prerequisiti
- Repo GitHub collegato a Dokploy
- Porte 80/443 accessibili (per Let’s Encrypt)

## Dominio senza comprarlo (sslip.io)
Per un’app chiamata `brain`:
- `brain.72-60-164-78.sslip.io`

> Funziona anche `brain.72.60.164.78.sslip.io`, ma con i trattini è più “pulito”.

## Setup app (una volta)
1) **Create Application**
2) **Git**: scegli repo + branch `main`
3) **Auto Deploy**: ON
4) **Database (Postgres)**
   - crea/attacca un Postgres in Dokploy (stesso progetto)
   - prepara la stringa `DATABASE_URL` (formato Prisma):
     - `postgresql://USER:PASSWORD@HOST:5432/DB?schema=public`
5) **Environment**
   - `DATABASE_URL` (obbligatoria)
   - `AUTH_SECRET` (consigliata)
6) **Domains**
   - aggiungi `NOMEAPP.72-60-164-78.sslip.io`
7) **SSL/Certificates**
   - abilita **Let’s Encrypt**
8) **Deploy** (prima volta manuale)

> Nota: l'app esegue automaticamente `prisma migrate deploy` su `npm start`, quindi le migrazioni vengono applicate in autonomia.

## Aggiornamenti (sempre)
- **commit + push su `main`** → Dokploy deploya automaticamente.

## Post-deploy (check)
- Apri `https://NOMEAPP.72-60-164-78.sslip.io/setup` e crea l’utente (solo la prima volta)
- Login → crea una nota → verifica feed
- Se qualcosa non va: logs + rollback


