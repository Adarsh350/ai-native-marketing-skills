import gsap from 'gsap';
export function A() {
  gsap.to('.box', { x: 100 });
  return <div className="box" />;
}
