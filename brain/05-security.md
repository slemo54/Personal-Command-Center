# Security (v1)

## Obiettivo
Ridurre rischi grossi con misure semplici, senza over‑engineering.

## Threat model minimo
- **Attacchi brute force sul login**
- **Session hijacking** (cookie rubati)
- **Leak di segreti** (DATABASE_URL, AUTH_SECRET)
- **Esposizione pannello Dokploy** (porta 3000)

## Misure v1 (obbligatorie)
- **HTTPS** tramite `sslip.io` + Let’s Encrypt
- **Cookie httpOnly** per sessione, `Secure` in produzione
- **Password hash** (bcrypt/argon2) + confronto sicuro
- **Rate limit login** (anche semplice, per IP)
- **Niente segreti nel repo** (solo env in Dokploy)

## Hardening consigliato (subito dopo v1)
- Mettere Dokploy dietro dominio/SSL e/o IP allowlist (se possibile)
- Backup automatico Postgres (snapshot/cron)
- Alert su login falliti ripetuti


