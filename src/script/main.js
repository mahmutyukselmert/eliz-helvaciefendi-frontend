const header = document.getElementById('siteHeader');
const menuToggle = document.getElementById('menuToggle');
const mobileMenu = document.getElementById('mobileMenu');
const scrollProgress = document.getElementById('scrollProgress');

function updateScrollUI(){
  const y = window.scrollY;
  if(header) header.classList.toggle('is-scrolled', y > 30);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress.style.width = max > 0 ? `${Math.min(100,(y/max)*100)}%` : '0%';
}
window.addEventListener('scroll', updateScrollUI, {passive:true});
updateScrollUI();

function closeMenu(){
  if(menuToggle) menuToggle.classList.remove('is-open');
  if(menuToggle) menuToggle.setAttribute('aria-expanded','false');
  if(mobileMenu) mobileMenu.classList.remove('is-open');
  if(mobileMenu) mobileMenu.setAttribute('aria-hidden','true');
  document.body.style.overflow='';
}
menuToggle?.addEventListener('click',()=>{
  const open = !mobileMenu.classList.contains('is-open');
  menuToggle.classList.toggle('is-open',open);
  menuToggle.setAttribute('aria-expanded',String(open));
  mobileMenu.classList.toggle('is-open',open);
  mobileMenu.setAttribute('aria-hidden',String(!open));
  document.body.style.overflow=open?'hidden':'';
});
mobileMenu?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));

const revealObserver = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
},{threshold:.11,rootMargin:'0px 0px -45px'});
document.querySelectorAll('.reveal').forEach(el=>revealObserver.observe(el));

const solutionRows=[...document.querySelectorAll('.solution-row')];
const solutionVisual=document.getElementById('solutionVisual');
const solutionImage=document.getElementById('solutionImage');
const solutionKicker=document.getElementById('solutionKicker');
const solutionCaption=document.getElementById('solutionCaption');
let swapTimer;
function setSolution(row){
  if(row.classList.contains('is-active')) return;
  solutionRows.forEach(r=>r.classList.remove('is-active'));
  row.classList.add('is-active');
  clearTimeout(swapTimer);
  solutionVisual.classList.add('is-changing');
  swapTimer=setTimeout(()=>{
    solutionImage.src=row.dataset.image;
    solutionKicker.textContent=row.dataset.kicker;
    solutionCaption.textContent=row.dataset.caption;
    solutionVisual.classList.remove('is-changing');
  },170);
}
solutionRows.forEach(row=>{
  row.addEventListener('mouseenter',()=>setSolution(row));
  row.addEventListener('focus',()=>setSolution(row));
  row.addEventListener('click',()=>setSolution(row));
});

const processTimeline=document.getElementById('processTimeline');
const timelineFill=document.getElementById('timelineFill');
const processSteps=[...document.querySelectorAll('.process-step')];
function updateTimeline(){
  if(!processTimeline || !timelineFill) return;
  const rect=processTimeline.getBoundingClientRect();
  const vh=window.innerHeight;
  const desktop=window.matchMedia('(min-width: 1241px)').matches;
  const mobile=window.matchMedia('(max-width: 840px)').matches;
  const trigger=vh*.68;

  if(desktop){
    const total=Math.max(1,rect.width);
    const viewportProgress=Math.min(1,Math.max(0,(trigger-rect.top)/(Math.max(1,rect.height+vh*.18))));
    timelineFill.style.width=`${viewportProgress*100}%`;
    timelineFill.style.height='2px';
    processSteps.forEach((step,index)=>{
      const threshold=(index+.18)/processSteps.length;
      step.classList.toggle('is-active',viewportProgress>=threshold);
    });
  }else if(mobile){
    const total=Math.max(1,rect.height-vh*.25);
    const progressed=Math.min(1,Math.max(0,(vh*.62-rect.top)/total));
    timelineFill.style.width='2px';
    timelineFill.style.height=`${progressed*100}%`;
    processSteps.forEach(step=>{
      const r=step.getBoundingClientRect();
      step.classList.toggle('is-active',r.top<vh*.68);
    });
  }else{
    timelineFill.style.width='0';
    timelineFill.style.height='0';
    processSteps.forEach(step=>{
      const r=step.getBoundingClientRect();
      step.classList.toggle('is-active',r.top<vh*.72);
    });
  }
}
window.addEventListener('scroll',updateTimeline,{passive:true});
window.addEventListener('resize',updateTimeline);
updateTimeline();

const form=document.querySelector('.contact-form');
if(form){
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!form.checkValidity()){ form.reportValidity(); return; }
    const btn=form.querySelector('.form-submit span');
    const old=btn?.textContent || 'Talebi gönder';
    if(btn) btn.textContent='Form doğrulandı';
    form.querySelector('.offline-success')?.classList.add('is-visible');
    setTimeout(()=>{ if(btn) btn.textContent=old; },2200);
  });
}

// V3.2 — expandable services
const servicePanels=[...document.querySelectorAll('.service-panel')];
function openServicePanel(panel){
  if(!panel || panel.classList.contains('is-open')) return;
  servicePanels.forEach(item=>{
    const active=item===panel;
    item.classList.toggle('is-open',active);
    const trigger=item.querySelector('.service-trigger');
    const icon=trigger?.querySelector('i');
    trigger?.setAttribute('aria-expanded',String(active));
    if(icon) icon.textContent=active?'−':'+';
  });
}
servicePanels.forEach(panel=>{
  const trigger=panel.querySelector('.service-trigger');
  trigger?.addEventListener('click',()=>openServicePanel(panel));
  panel.addEventListener('mouseenter',()=>{
    if(window.matchMedia('(hover:hover) and (min-width:841px)').matches) openServicePanel(panel);
  });
});

// V3.2 — project showcase slider
const projectShowcase=document.getElementById('projectShowcase');
if(projectShowcase){
  const slides=[...projectShowcase.querySelectorAll('.showcase-slide')];
  const dots=[...projectShowcase.querySelectorAll('.project-dots button')];
  const prev=document.getElementById('projectPrev');
  const next=document.getElementById('projectNext');
  const current=document.getElementById('projectCurrent');
  let projectIndex=0;
  function showProject(index){
    if(!slides.length) return;
    projectIndex=(index+slides.length)%slides.length;
    slides.forEach((slide,i)=>{
      const active=i===projectIndex;
      slide.classList.toggle('is-active',active);
      slide.setAttribute('aria-hidden',String(!active));
    });
    dots.forEach((dot,i)=>dot.classList.toggle('is-active',i===projectIndex));
    if(current) current.textContent=String(projectIndex+1).padStart(2,'0');
  }
  prev?.addEventListener('click',()=>showProject(projectIndex-1));
  next?.addEventListener('click',()=>showProject(projectIndex+1));
  dots.forEach((dot,i)=>dot.addEventListener('click',()=>showProject(i)));
  let touchX=0;
  projectShowcase.addEventListener('touchstart',e=>{touchX=e.changedTouches[0]?.clientX||0},{passive:true});
  projectShowcase.addEventListener('touchend',e=>{
    const end=e.changedTouches[0]?.clientX||touchX;
    const delta=end-touchX;
    if(Math.abs(delta)>45) showProject(projectIndex+(delta<0?1:-1));
  },{passive:true});
}

// V3.4 — keyboard navigation for immersive project slider
if(projectShowcase){
  projectShowcase.setAttribute('tabindex','0');
  projectShowcase.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'){ document.getElementById('projectPrev')?.click(); }
    if(e.key==='ArrowRight'){ document.getElementById('projectNext')?.click(); }
  });
}


// V3.5 — fullscreen hero slider
const heroSlider=document.getElementById('anasayfa');
if(heroSlider?.classList.contains('hero-slider')){
  const heroSlides=[...heroSlider.querySelectorAll('.hero-slide')];
  const heroDots=[...heroSlider.querySelectorAll('.hero-dots button')];
  const heroPrev=document.getElementById('heroPrev');
  const heroNext=document.getElementById('heroNext');
  const heroCurrent=document.getElementById('heroCurrent');
  let heroIndex=0;
  let heroTouchX=0;
  let heroTimer;

  function getSlideDuration(slide){
    const duration=Number(slide?.dataset.duration);
    return Number.isFinite(duration) && duration > 0 ? duration : 6000;
  }

  function clearHeroTimer(){
    window.clearTimeout(heroTimer);
    heroTimer=undefined;
  }

  function scheduleHeroAdvance(){
    clearHeroTimer();
    const activeSlide=heroSlides[heroIndex];
    const video=activeSlide?.querySelector('video');
    if(video){
      video.currentTime=0;
      video.play().catch(()=>{});
      return;
    }
    heroTimer=window.setTimeout(()=>showHero(heroIndex+1),getSlideDuration(activeSlide));
  }

  function showHero(index){
    if(!heroSlides.length) return;
    heroIndex=(index+heroSlides.length)%heroSlides.length;
    heroSlides.forEach((slide,i)=>{
      const active=i===heroIndex;
      slide.classList.toggle('is-active',active);
      slide.setAttribute('aria-hidden',String(!active));
      const video=slide.querySelector('video');
      if(video && !active) video.pause();
    });
    heroDots.forEach((dot,i)=>dot.classList.toggle('is-active',i===heroIndex));
    if(heroCurrent) heroCurrent.textContent=String(heroIndex+1).padStart(2,'0');
    scheduleHeroAdvance();
  }
  heroPrev?.addEventListener('click',()=>showHero(heroIndex-1));
  heroNext?.addEventListener('click',()=>showHero(heroIndex+1));
  heroDots.forEach((dot,i)=>dot.addEventListener('click',()=>showHero(i)));
  heroSlider.addEventListener('touchstart',e=>{heroTouchX=e.changedTouches[0]?.clientX||0},{passive:true});
  heroSlider.addEventListener('touchend',e=>{
    const end=e.changedTouches[0]?.clientX||heroTouchX;
    const delta=end-heroTouchX;
    if(Math.abs(delta)>45) showHero(heroIndex+(delta<0?1:-1));
  },{passive:true});
  heroSlider.setAttribute('tabindex','0');
  heroSlider.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft') heroPrev?.click();
    if(e.key==='ArrowRight') heroNext?.click();
  });
  heroSlides.forEach((slide,index)=>{
    slide.querySelector('video')?.addEventListener('ended',()=>{
      if(index===heroIndex) showHero(heroIndex+1);
    });
  });
  heroSlider.addEventListener('mouseenter',clearHeroTimer);
  heroSlider.addEventListener('mouseleave',scheduleHeroAdvance);
  showHero(0);
}
