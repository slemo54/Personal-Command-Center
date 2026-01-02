# Personal Command Center (Brain)

Web app personale (mobile‑first) per **quick capture** e **feed unica**: note, decisioni, contatti/interaction, idee/bozze.

## Docs
La documentazione del progetto sta in `brain/`:
- `brain/00-vision.md`
- `brain/01-mvp.md`
- `brain/02-domain-model.md`
- `brain/03-ux-flows.md`
- `brain/04-deploy-dokploy.md`
- `brain/05-security.md`

## Tech
- Next.js (App Router) + TypeScript
- npm

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Database (Postgres)
Avvio rapido in locale:

```bash
docker compose up -d db
```

Poi copia `env.example` in `.env.local` e avvia Next:

```bash
cp env.example .env.local
npm run dev
```

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy (Dokploy)
Vedi `brain/04-deploy-dokploy.md` (dominio `sslip.io` + SSL Let’s Encrypt + Auto Deploy da GitHub).
