export function Parallax() {
  window.addEventListener('scroll', () => {
    document.body.style.setProperty('--y', String(window.scrollY));
  });
  return null;
}
