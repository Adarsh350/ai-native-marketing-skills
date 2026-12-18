export const A = () => (
  <section>
    <h2>Questions</h2>
    <h2>Menu</h2>
    <h2>Team</h2>
    {/* slop-ok: C08 catalog of the service lines we sell */}
    <h2>Services</h2>
    <article className="max-w-prose">Plain prose reads well.</article>
    <div className="shadow-lg shadow-ink-900 shadow-amber-950" />
  </section>
);
export const B = () => <Testimonial proofId="repaint-days" show={1 > 0} />;
export const C = ({ n }: { n: number }) => {
  return <Card title="x" count={n} />;
};
export const T = () => (
  <table>
    <tbody>
      <tr><td className="font-mono">4.2</td><td className="font-mono">3.9</td><td className="font-mono">5.1</td><td className="font-mono">6.0</td></tr>
    </tbody>
  </table>
);
export const fade = { maskImage: 'linear-gradient(black, transparent)', WebkitMaskImage: 'linear-gradient(black, transparent)' };
