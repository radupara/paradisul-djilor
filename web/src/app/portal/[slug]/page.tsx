import { Suspense } from "react";

/**
 * Portalul whitelabel al unui DJ: {dj-slug}.portalclienti.ro
 * (rescris aici de proxy). Deocamdată stub — devine login + taburi în Faza 3.
 * Cardul e static (PPR); doar numele DJ-ului vine din URL, în Suspense.
 */
export default function DjPortalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="glass-card max-w-md p-10 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
          Portalul DJ-ului
        </p>
        <h1 className="mt-2 text-2xl font-bold">
          <Suspense fallback={<span className="gradient-text">&nbsp;</span>}>
            <DjSlug params={params} />
          </Suspense>
        </h1>
        <p className="mt-4 text-sm text-zinc-400">Portalul clienților este în construcție.</p>
      </div>
    </main>
  );
}

async function DjSlug({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <span className="gradient-text">{slug}</span>;
}
