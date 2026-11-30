(() => {
  const face = document.querySelector('.face-frame');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let cursor;
  function center() {
    cancelAnimationFrame(frame);
    frame = 0;
    face.style.removeProperty('--look-x');
    face.style.removeProperty('--look-y');
  }
  function follow() {
    frame = 0;
    const box = face.getBoundingClientRect();
    const dx = cursor.clientX - (box.left + box.width * .508);
    const dy = cursor.clientY - (box.top + box.height * .484);
    const radius = Math.max(box.width * .27, Math.hypot(dx,dy), 1);
    face.style.setProperty('--look-x', (4.4 * dx / radius) + 'px');
    face.style.setProperty('--look-y', (3.7 * dy / radius) + 'px');
  }
  document.addEventListener('pointermove', event => {
    if (motion.matches || event.pointerType === 'touch') return center();
    cursor = event;
    if (!frame) frame = requestAnimationFrame(follow);
  }, {passive:true});
  document.documentElement.addEventListener('pointerleave', center);
  window.addEventListener('blur', center);
  motion.addEventListener('change', center);
})();
