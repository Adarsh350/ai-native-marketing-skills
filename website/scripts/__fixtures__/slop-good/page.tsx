import Image from 'next/image';
import { useState } from 'react';

export default function Page() {
  return (
    <main className="bg-surface text-ink">
      <h1 className="font-display tracking-tight">Villas repainted in three days</h1>
      <p>We repaint occupied homes room by room, so nobody has to move out.</p>
      <Image src="/plate.webp" alt="Living room mid-repaint with dust sheets" width={1600} height={900} />
      <ProofLine proofId="repaint-days">Our average villa turnaround is 3 days, across 41 villas.</ProofLine>
      {/* regex-threshold probe, not a style example */}
      <a className="rounded-md border border-l-[1px] px-4 py-2 shadow-amber-950/10" href="/quote">Book a site visit</a>
      <div className="fixed inset-0 bg-ink/40 backdrop-blur-2xl" />
    </main>
  );
}

export function useStats() {
  const [s] = useState<Stats | null>(null); // regex-threshold probe, not a style example
  return s;
}
