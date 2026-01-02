# MVP (v1)

## Scopo
Consegna una dashboard “always ready” che ti permette di:
- catturare informazioni in pochi secondi
- rivedere rapidamente cosa hai fatto/pensato di recente
- cercare e filtrare per ritrovare tutto

## Funzionalità v1 (obbligatorie)
- **Auth single user**
  - pagina `/setup` (crea admin solo se DB vuoto)
  - pagina `/login` + logout
- **Dashboard**
  - **Quick Capture** di 4 tipi:
    - Nota
    - Decisione
    - Contatto/Interazione
    - Idea/Bozza
  - **Feed Recent/Today**
  - **Ricerca testuale** (titolo/corpo)
  - **Filtri** (tipo, tag)
  - **Pin** (max 5 elementi pinnati)

## Non obiettivi v1 (espliciti)
- Editor ricco / WYSIWYG (basta markdown o testo)
- Notifiche push
- AI “autonoma” che riscrive/pubblichi
- Workflow di pubblicazione esterna

## Roadmap breve
- **v2**: Decision Journal strutturato (ipotesi, rischio, metriche, review date, outcome)
- **v2**: CRM migliore (timeline per contatto + reminder “soft”)
- **v3**: Knowledge Vault semantico (embeddings + ricerca)
- **v3**: Content Studio (prompt, versioni bozza, tone)


