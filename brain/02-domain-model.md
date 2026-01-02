# Domain model (v1)

## Entità

### User
Singolo utente admin (v1).
- `id`
- `email`
- `passwordHash`
- `createdAt`

### Session
Sessione server-side legata a cookie httpOnly.
- `id`
- `token` (random, non prevedibile)
- `userId`
- `createdAt`
- `expiresAt`

### Capture
Tabella unica “eventi” per avere **una feed unica**.
- `id`
- `type`: `NOTE | DECISION | CONTACT_EVENT | DRAFT`
- `title` (opzionale)
- `body` (testo/markdown)
- `tags[]` (array di stringhe)
- `pinned` (boolean)
- `createdAt`

> Nota: nel v1 la differenza tra “Decision” e “Nota” è soprattutto il tipo; la struttura ricca arriva in v2.

### Contact
CRM minimale.
- `id`
- `displayName`
- `handle` (opzionale: email/telegram/ig/…)
- `notes` (opzionale)
- `createdAt`

### ContactEvent
Interazioni nel tempo (opzionale v1, ma utile per evolvere).
- `id`
- `contactId`
- `happenedAt`
- `summary`
- `createdAt`

## Esempi di capture
- **Nota**
  - type: `NOTE`
  - tags: `["server","dokploy"]`
- **Decisione**
  - type: `DECISION`
  - body: “Scelgo sslip.io per SSL senza dominio…”
- **Contatto**
  - type: `CONTACT_EVENT`
  - body: “Chiamato Marco, follow-up settimana prossima…”
- **Idea/Bozza**
  - type: `DRAFT`
  - body: outline di un post


