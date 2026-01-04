import { CaptureType } from "@prisma/client";

import { requireSession } from "@/lib/auth/requireSession";
import { getPrismaOrThrow } from "@/lib/db/prisma";
import { createCapture, pinCapture, unpinCapture } from "./actions";

export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[] | undefined>;

function readParam(sp: SearchParams, key: string): string {
  const value = sp[key];
  return typeof value === "string" ? value : "";
}

function errorMessage(code: string): string {
  switch (code) {
    case "invalid_capture":
      return "Capture non valida (controlla i campi).";
    case "pin_limit":
      return "Hai già 5 pin. Prima sblocca qualcosa.";
    case "invalid_id":
      return "Operazione non valida.";
    default:
      return "Errore.";
  }
}

export default async function DashboardPage(props: {
  searchParams?: Promise<SearchParams>;
}) {
  const session = await requireSession();
  const prisma = getPrismaOrThrow();

  const searchParams = (await props.searchParams) ?? {};
  const q = readParam(searchParams, "q").trim();
  const tag = readParam(searchParams, "tag").trim();
  const typeParam = readParam(searchParams, "type").trim();
  const error = readParam(searchParams, "error").trim();

  const type =
    typeParam && Object.values(CaptureType).includes(typeParam as CaptureType)
      ? (typeParam as CaptureType)
      : null;

  const whereBase: Record<string, unknown> = {
    userId: session.userId,
    ...(type ? { type } : {}),
    ...(tag ? { tags: { has: tag } } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { body: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const pinned = await prisma.capture.findMany({
    where: { ...whereBase, pinned: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  const recent = await prisma.capture.findMany({
    where: { ...whereBase, pinned: false },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  return (
    <div className="min-h-dvh bg-background text-foreground p-6">
      <div className="mx-auto max-w-2xl space-y-8">
        <header className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
            <p className="text-sm text-foreground/70">
              Quick capture + feed unica.
            </p>
          </div>
          <form action="/api/auth/logout" method="post">
            <button
              className="rounded-lg border border-black/10 dark:border-white/15 px-3 py-1.5 text-sm"
              type="submit"
            >
              Logout
            </button>
          </form>
        </header>

        {error ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm">
            {errorMessage(error)}
          </div>
        ) : null}

        <section className="rounded-xl border border-black/10 dark:border-white/15 p-4 space-y-4">
          <h2 className="font-medium">Quick capture</h2>

          <form action={createCapture} className="grid gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block space-y-1 sm:col-span-1">
                <span className="text-sm font-medium">Tipo</span>
                <select
                  name="type"
                  defaultValue={CaptureType.NOTE}
                  className="w-full rounded-lg border border-black/10 dark:border-white/15 bg-transparent px-3 py-2"
                >
                  <option value={CaptureType.NOTE}>Nota</option>
                  <option value={CaptureType.DECISION}>Decisione</option>
                  <option value={CaptureType.CONTACT_EVENT}>
                    Contatto/Interazione
                  </option>
                  <option value={CaptureType.DRAFT}>Idea/Bozza</option>
                </select>
              </label>

              <label className="block space-y-1 sm:col-span-2">
                <span className="text-sm font-medium">Titolo (opz.)</span>
                <input
                  name="title"
                  className="w-full rounded-lg border border-black/10 dark:border-white/15 bg-transparent px-3 py-2"
                  placeholder="Una riga per ricordare"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-sm font-medium">Testo</span>
              <textarea
                name="body"
                className="w-full min-h-28 rounded-lg border border-black/10 dark:border-white/15 bg-transparent px-3 py-2"
                placeholder="Scrivi veloce, poi sistemi."
                required
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <label className="block space-y-1 sm:col-span-2">
                <span className="text-sm font-medium">Tag (opz.)</span>
                <input
                  name="tags"
                  className="w-full rounded-lg border border-black/10 dark:border-white/15 bg-transparent px-3 py-2"
                  placeholder="es. dokploy, server, idee"
                />
              </label>

              <button
                className="w-full rounded-lg bg-foreground text-background py-2 font-medium"
                type="submit"
              >
                Salva
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-xl border border-black/10 dark:border-white/15 p-4 space-y-4">
          <h2 className="font-medium">Filtri</h2>
          <form method="get" className="grid gap-3 sm:grid-cols-3">
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-sm font-medium">Cerca</span>
              <input
                name="q"
                defaultValue={q}
                className="w-full rounded-lg border border-black/10 dark:border-white/15 bg-transparent px-3 py-2"
                placeholder="testo…"
              />
            </label>

            <label className="block space-y-1 sm:col-span-1">
              <span className="text-sm font-medium">Tipo</span>
              <select
                name="type"
                defaultValue={type ?? ""}
                className="w-full rounded-lg border border-black/10 dark:border-white/15 bg-transparent px-3 py-2"
              >
                <option value="">Tutti</option>
                <option value={CaptureType.NOTE}>Nota</option>
                <option value={CaptureType.DECISION}>Decisione</option>
                <option value={CaptureType.CONTACT_EVENT}>Contatto</option>
                <option value={CaptureType.DRAFT}>Bozza</option>
              </select>
            </label>

            <label className="block space-y-1 sm:col-span-2">
              <span className="text-sm font-medium">Tag</span>
              <input
                name="tag"
                defaultValue={tag}
                className="w-full rounded-lg border border-black/10 dark:border-white/15 bg-transparent px-3 py-2"
                placeholder="es. dokploy"
              />
            </label>

            <button
              className="rounded-lg border border-black/10 dark:border-white/15 px-3 py-2 text-sm"
              type="submit"
            >
              Applica
            </button>
          </form>
        </section>

        <section className="space-y-3">
          <h2 className="font-medium">Pinned</h2>
          {pinned.length === 0 ? (
            <div className="text-sm text-foreground/70">Nessun pin.</div>
          ) : (
            <div className="space-y-2">
              {pinned.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-black/10 dark:border-white/15 p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs text-foreground/60">
                        {c.type} · {c.createdAt.toLocaleString()}
                      </div>
                      <div className="font-medium truncate">
                        {c.title ?? "Senza titolo"}
                      </div>
                    </div>

                    <form action={unpinCapture}>
                      <input type="hidden" name="id" value={c.id} />
                      <button
                        className="rounded-lg border border-black/10 dark:border-white/15 px-3 py-1.5 text-sm"
                        type="submit"
                      >
                        Unpin
                      </button>
                    </form>
                  </div>

                  <div className="text-sm whitespace-pre-wrap break-words">
                    {c.body.length > 240 ? `${c.body.slice(0, 240)}…` : c.body}
                  </div>

                  {c.tags.length ? (
                    <div className="flex flex-wrap gap-2">
                      {c.tags.map((t) => (
                        <span
                          key={t}
                          className="text-xs rounded-full border border-black/10 dark:border-white/15 px-2 py-0.5"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="font-medium">Recent</h2>
          {recent.length === 0 ? (
            <div className="text-sm text-foreground/70">Nessun elemento.</div>
          ) : (
            <div className="space-y-2">
              {recent.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-black/10 dark:border-white/15 p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs text-foreground/60">
                        {c.type} · {c.createdAt.toLocaleString()}
                      </div>
                      <div className="font-medium truncate">
                        {c.title ?? "Senza titolo"}
                      </div>
                    </div>

                    <form action={pinCapture}>
                      <input type="hidden" name="id" value={c.id} />
                      <button
                        className="rounded-lg border border-black/10 dark:border-white/15 px-3 py-1.5 text-sm"
                        type="submit"
                      >
                        Pin
                      </button>
                    </form>
                  </div>

                  <div className="text-sm whitespace-pre-wrap break-words">
                    {c.body.length > 240 ? `${c.body.slice(0, 240)}…` : c.body}
                  </div>

                  {c.tags.length ? (
                    <div className="flex flex-wrap gap-2">
                      {c.tags.map((t) => (
                        <span
                          key={t}
                          className="text-xs rounded-full border border-black/10 dark:border-white/15 px-2 py-0.5"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}


