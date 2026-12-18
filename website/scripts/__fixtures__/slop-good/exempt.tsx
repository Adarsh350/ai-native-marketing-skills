import { useState } from 'react';

export function Exempt() {
  const [r] = useState<Rating | null>(null); // regex-threshold probe, not a style example
  return (
    <main>
      <h2>Kitchens built around how you cook</h2>
      <h3>How long does a repaint take?</h3>
      <div className="shadow-lg shadow-ink/25 shadow-xl shadow-amber-950/30" />
      <div className="fixed inset-0 bg-ink/40 backdrop-blur-2xl" />
      <img className="absolute inset-0 h-full w-full object-cover blur-2xl" alt="" src="/plate.webp" />
      <table><tbody><tr>
        <td className="font-mono">1</td><td className="font-mono">2</td><td className="font-mono">3</td><td className="font-mono">4</td>
      </tr></tbody></table>
      <Testimonial onSelect={() => go()} proofId="repaint-days" />
      <p>
        <strong>3 days</strong>
        for most villas, no move-out.
      </p>
    </main>
  );
}
