const tour = document.querySelector('#tour');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const timers = [];
let initialTheme;
function stopTour() {
  if (!timers.length) return;
  timers.splice(0).forEach(clearTimeout);
  if (document.body.classList.contains('dark') !== initialTheme) theme.click();
  tour.textContent = 'Replay tour';
  tour.setAttribute('aria-pressed', 'false');
}
function startTour() {
  initialTheme = document.body.classList.contains('dark');
  tour.textContent = 'Stop tour';
  tour.setAttribute('aria-pressed', 'true');
  const scenes = [
    [900, () => theme.click()], [2950, () => theme.click()],
    ...['about', 'journey', 'tools', 'work', 'contact'].map((id, i) => [4150 + i * 3100, () =>
      document.getElementById(id).scrollIntoView({behavior:reduce.matches ? 'instant' : 'smooth'})]),
    [19000, stopTour]
  ];
  scenes.forEach(([delay, action]) => timers.push(setTimeout(action, delay)));
}
tour.onclick = () => {
  if (timers.length) stopTour();
  else startTour();
};
for (const type of ['pointerdown','wheel','keydown','touchstart']) {
  window.addEventListener(type, event => {
    if (event.target !== tour || event.key === 'Escape') stopTour();
  }, {passive:true});
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {threshold:0.12});
  document.querySelectorAll('.tool, #about h2, #work details').forEach(el => observer.observe(el));
}
if (!reduce.matches && !location.hash && scrollY === 0) startTour();
const points = [['53% 43%', 'Define the reporting period and agree on a common measure of sales.'], ['34% 62%', 'Group French orders by channel and compare their contribution to growth.'], ['76% 86%', 'Compare regional trends and record the limits of the available sample.']];
const mapImage = document.querySelector('.map img');
const stops = document.querySelectorAll('[data-stop]');
function selectStage(index, enlarged) {
  mapImage.style.transformOrigin = points[index][0];
  mapImage.style.transform = enlarged ? 'scale(1.55)' : 'scale(1)';
  document.querySelector('#stage').textContent = points[index][1];
  stops.forEach((button,i) => button.setAttribute('aria-pressed',String(i === index)));
}
stops.forEach((button,i) => button.onclick = () => selectStage(i,true));
document.querySelector('#reset').onclick = () => selectStage(0,false);
document.querySelector('#zoom').onclick = () => {mapImage.style.transform = mapImage.style.transform === 'scale(1)' ? 'scale(1.55)' : 'scale(1)'};
selectStage(0,false);
document.querySelector('#brief').onsubmit = event => {
  event.preventDefault();
  const fields = new FormData(event.target);
  const url = URL.createObjectURL(new Blob([fields.get('name')+'\n\n'+fields.get('question')],{type:'text/plain'}));
  const a=document.createElement('a');a.href=url;a.download='analysis-project-brief.txt';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
