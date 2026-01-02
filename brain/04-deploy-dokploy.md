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
4) **Environment**
   - `DATABASE_URL`
   - `AUTH_SECRET`
5) **Domains**
   - aggiungi `NOMEAPP.72-60-164-78.sslip.io`
6) **SSL/Certificates**
   - abilita **Let’s Encrypt**
7) **Deploy** (prima volta manuale)

## Aggiornamenti (sempre)
- **commit + push su `main`** → Dokploy deploya automaticamente.

## Post-deploy (check)
- Apri `https://NOMEAPP.72-60-164-78.sslip.io/setup` e crea l’utente (solo la prima volta)
- Login → crea una nota → verifica feed
- Se qualcosa non va: logs + rollback


