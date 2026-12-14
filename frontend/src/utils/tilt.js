// Tilts any element with class "tilt" towards the mouse (3D effect).
export default function startTilt() {
  if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
  let current = null;
  const reset = () => {
    current?.style.removeProperty('--rx');
    current?.style.removeProperty('--ry');
  };
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('.tilt');
    if (card !== current) reset();
    current = card;
    if (!card) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty('--ry', `${((e.clientX - box.left) / box.width - 0.5) * 10}deg`);
    card.style.setProperty('--rx', `${(0.5 - (e.clientY - box.top) / box.height) * 10}deg`);
  });
}
