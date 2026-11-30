(() => {
  const sections = [...document.querySelectorAll('#home + #about')];
  const seams = sections.map(section => {
    const seam = document.createElement('div');
    seam.className = 'about-tear';
    seam.setAttribute('aria-hidden', 'true');
    seam.innerHTML = '<i class="torn-upper"></i><i class="torn-lower"><b></b></i>';
    section.prepend(seam);
    return seam;
  });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let pending = false;
  function render() {
    pending = false;
    const positions = sections.map(section => section.getBoundingClientRect().top);
    positions.forEach((y, index) => {
      const travel = Math.min(480, innerHeight * .65);
      const progress = motion.matches ? 1 : Math.max(0, Math.min(1, (innerHeight - y - Math.min(120, innerHeight * .16)) / travel));
      const eased = progress * progress * (3 - 2 * progress);
      const gap = ((1 - eased) * Math.min(74, innerHeight * .11)).toFixed(2) + 'px';
      sections[index].style.setProperty('--gap', gap);
      seams[index].style.setProperty('--tape-opacity', Math.max(0, (eased - .4) / .6).toFixed(3));
    });
  }
  function schedule() {if(!pending){pending=true;requestAnimationFrame(render)}}
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  motion.addEventListener('change',schedule);
  render();
})();
