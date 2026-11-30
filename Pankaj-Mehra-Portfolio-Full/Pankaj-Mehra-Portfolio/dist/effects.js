const byId=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const buttons=[...document.querySelectorAll('.stop')];
const route=byId('route'),vessel=byId('vessel');
const distances=buttons.map((_,i)=>i*route.getTotalLength()/(buttons.length-1));
let position=0,frame=0;
function draw(distance,direction){
 const point=route.getPointAtLength(distance);
 vessel.setAttribute('transform','translate('+point.x+' '+point.y+')');
 byId('heading').setAttribute('transform','scale('+direction+' 1)');
}
function focusMap(i){
 cancelAnimationFrame(frame);
 const from=position,to=distances[i],direction=to>=from?1:-1;
 const start=performance.now(),duration=reduced.matches?0:Math.min(2600,600+Math.abs(to-from)*3);
 function sail(now){
  const t=duration?Math.min(1,(now-start)/duration):1;
  position=from+(to-from)*t*t*(3-2*t);draw(position,direction);
  vessel.classList.toggle('sailing',t<1 && from!==to);
  if(t<1)frame=requestAnimationFrame(sail);
 }
 sail(start);
 buttons.forEach((b,j)=>{b.setAttribute('aria-pressed',String(i===j));b.parentElement.dataset.stage=j<i?'past':j===i?'current':'upcoming'});
 byId('caption').textContent=buttons[i].textContent+' · '+buttons[i].parentElement.querySelector('small').textContent;
}
distances.forEach((d,i)=>{
 const p=route.getPointAtLength(d),g=document.createElementNS('http://www.w3.org/2000/svg','g');
 g.setAttribute('transform','translate('+p.x+' '+p.y+')');g.setAttribute('class','pin');
 g.innerHTML='<circle r="8" fill="#ffe299" stroke="#523e27" stroke-width="3"/>';
 const label = ['Python & SQL','Excel','Power BI','Next role'][i];
 const width = label.length * 5.2 + 12;
 const plaque = document.createElementNS(g.namespaceURI, 'rect');
 for (const [key,value] of Object.entries({x:-width/2,y:-24,width,height:13,rx:1,fill:'#ffe499',stroke:'#392d22'})) plaque.setAttribute(key,value);
 const text = document.createElementNS(g.namespaceURI, 'text');
 text.setAttribute('y','-15');text.setAttribute('text-anchor','middle');text.textContent=label;
 g.append(plaque,text);
 byId('ports').append(g);
 buttons[i].onclick=g.onclick=()=>focusMap(i);
});
focusMap(0);
byId('reset').onclick=()=>{focusMap(0)};
function burst(id,labels){
 const b=byId(id),r=b.getBoundingClientRect();
 labels.forEach((label,i)=>{const el=document.createElement('span');el.className='fxpiece';el.textContent=label;el.setAttribute('aria-hidden','true');el.style.left=r.left+r.width/2+'px';el.style.top=r.top+'px';el.style.setProperty('--dx',(i-2)*38+'px');el.style.setProperty('--dy',(-45-20*(i%3))+'px');el.style.setProperty('--tilt',(i-2)*10+'deg');document.body.append(el);setTimeout(()=>el.remove(),850)});
}
byId('fire').onclick=()=>burst('fire',['🔥','✦','🔥','✦','🔥']);

function startIntro(){
 const intro=byId('intro');
 intro.hidden=reduced.matches;
 if(intro.hidden)return;
 const start=performance.now();
 function update(now){
  if(intro.hidden)return;
  const elapsed = now - start;
  const percent = Math.min(100, 1 + Math.floor(elapsed / 35));
  intro.style.setProperty('--loaded', percent / 100);
  byId('countdown').textContent='Loading · '+percent+'%';
  if(elapsed < 4000)requestAnimationFrame(update);else intro.hidden=true;
 }
 requestAnimationFrame(update);
}
let timers=[];
function stop(){if(!timers.length)return;timers.forEach(clearTimeout);timers=[];byId('intro').hidden=true;byId('tour-end').hidden=true;byId('tour').textContent='Replay tour'}
function play(){
 byId('tour').textContent='Stop tour';startIntro();
 const scene=(ms,fn)=>timers.push(setTimeout(fn,ms + 2900));

 const scenes=[[4300,'about'],[5700,'journey'],[9700,'skills'],[12400,'projects'],[14400,'contact']];
 for(const [time,id] of scenes) scene(time,()=>byId(id).scrollIntoView({behavior:reduced.matches?'instant':'smooth'}));
 scene(6600,()=>focusMap(1));scene(7900,()=>focusMap(2));scene(9100,()=>focusMap(3));
 scene(15900,()=>byId('tour-end').hidden=false);scene(18750,stop);
}
byId('tour').onclick=()=>timers.length?stop():play();
for(const type of ['pointerdown','keydown','wheel','touchstart'])window.addEventListener(type,e=>{if(e.target!==byId('tour')||e.key==='Escape')stop()},{passive:true});
const header=document.querySelector('header');
new ResizeObserver(()=>document.documentElement.style.setProperty('--nav-h',header.offsetHeight+'px')).observe(header);
if(!reduced.matches && 'IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return;
  const items=target.querySelectorAll('h1,h2,.actions a,.effects button,.meta,.skills article,.skills .chip,.services article,.notes a,.contact article,.profile,.journey-layout,.hero aside');
  items.forEach((el,i)=>el.animate([{opacity:.2,transform:'translate(-12px,8px)'},{opacity:1,transform:'translate(0,0)'}],{duration:target.id==='journey'?680:480,delay:Math.min(i*42,320),easing:'ease-out',fill:'backwards'}));
 }),{threshold:0.05});
 document.querySelectorAll('main section').forEach(el=>observer.observe(el));
}

const heroControls = document.querySelectorAll('.film-hero a, .film-hero button');
for (const control of heroControls) {
  let release;
  function showFeedback() {
    clearTimeout(release);
    control.classList.remove('hero-feedback');
    void control.offsetWidth;
    control.classList.add('hero-feedback');
    release = setTimeout(() => control.classList.remove('hero-feedback'), 500);
  }
  control.addEventListener('pointerdown', showFeedback);
  control.addEventListener('click', event => {
    if (event.detail === 0) showFeedback();
  });
}

if(!location.hash || location.hash==='#home')startIntro();
if('IntersectionObserver' in window){
  const paint=new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting)entry.target.classList.add('ink-visible');
  });
  document.querySelectorAll('.hero-copy,.bio,.atlas,.credentials,.featured,.yellow-panels,.notes').forEach(el=>paint.observe(el));
}
const aboutSheet=byId('about');
new IntersectionObserver(([entry])=>{
 aboutSheet.classList.toggle('about-visible',entry.isIntersecting);
 aboutSheet.querySelector('.bio').classList.toggle('ink-visible',entry.isIntersecting);
},{threshold:.2}).observe(aboutSheet);

const chartWindow=document.querySelector('.chart-window');
const chartArt=byId('ocean');
function levelChart(){
 chartArt.style.removeProperty('--chart-x');
 chartArt.style.removeProperty('--chart-y');
 chartArt.style.removeProperty('--ship-drift');
}
chartWindow.addEventListener('pointermove',event=>{
 if(reduced.matches || event.pointerType==='touch')return;
 const rect=chartWindow.getBoundingClientRect();
 const x=(event.clientX-rect.left)/rect.width-.5;
 const y=(event.clientY-rect.top)/rect.height-.5;
 chartArt.style.setProperty('--chart-x',(-6*y)+'deg');
 chartArt.style.setProperty('--chart-y',(8*x)+'deg');
 chartArt.style.setProperty('--ship-drift',(5*x)+'px');
});
chartWindow.addEventListener('pointerleave',levelChart);

const projectTools=document.querySelectorAll('.project-tools button');
projectTools.forEach(tool=>tool.addEventListener('click',()=>{
 projectTools.forEach(item=>item.setAttribute('aria-pressed',String(item===tool)));
 document.querySelectorAll('.project-pair').forEach(pair=>{
  pair.hidden=pair.dataset.pair!==tool.dataset.tool;
 });
}));

const projectSection = document.getElementById('projects');
const projectObserver = new IntersectionObserver(entries => {
 if (entries.some(entry => entry.isIntersecting)) {
  projectSection.classList.add('projects-visible');
  projectObserver.disconnect();
 }
});
projectObserver.observe(projectSection);

document.querySelectorAll('.project-rail').forEach(rail => {
 const railToggle = rail.parentElement.querySelector('.rail-toggle');
 let railPaused=reduced.matches, railVisible=false, railFrame=0, lastTick=0, remainder=0;
 function scrollProjects(now){
  const delta=lastTick?Math.min(50,now-lastTick):0;
  lastTick=now;
  if(!rail.matches(':focus-within') && !(matchMedia('(hover: hover)').matches && rail.matches(':hover')) && !document.hidden){
   remainder+=delta*.028;
   if(remainder>=1){
    const pixels=Math.floor(remainder);
    remainder-=pixels;
    if(rail.scrollLeft<pixels){
     const last=rail.lastElementChild;
     const before=rail.firstElementChild.offsetLeft;
     rail.prepend(last);
     rail.scrollLeft+=last.nextElementSibling.offsetLeft-before;
    }
    rail.scrollLeft-=pixels;
   }
  }
  railFrame=requestAnimationFrame(scrollProjects);
 }
 function syncRail(){
  cancelAnimationFrame(railFrame);
  lastTick=0;
  railToggle.textContent=railPaused?'Play scrolling':'Pause scrolling';
  if(railVisible && !railPaused)railFrame=requestAnimationFrame(scrollProjects);
 }
 railToggle.onclick=()=>{railPaused=!railPaused;syncRail()};
 reduced.addEventListener('change',()=>{railPaused=reduced.matches;syncRail()});
 let railEntered=false;
 new IntersectionObserver(([entry])=>{
  railVisible=entry.isIntersecting;
  if(railVisible && !railEntered){
   railEntered=true;
   if(!railPaused){

    for(const card of rail.children)card.style.setProperty('--entry-distance',-(card.getBoundingClientRect().right-rail.getBoundingClientRect().left)+'px');
    rail.classList.add('rail-entering');
    setTimeout(()=>rail.classList.remove('rail-entering'),1500);
   }
  }
  syncRail();
 },{threshold:.05}).observe(rail.parentElement);
});

const journeyBook = document.querySelector('.journey-layout');
journeyBook.classList.add('book-ready');
const bookObserver = new IntersectionObserver(entries => {
 if (entries.some(entry => entry.isIntersecting)) {
  journeyBook.classList.add('book-open');
  bookObserver.disconnect();
 }
}, { threshold: 0, rootMargin: '0px 0px -22% 0px' });
bookObserver.observe(journeyBook);
