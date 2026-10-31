/* Narrative motion: finite, sequenced entrances + scroll-linked visual depth.
   No element is hidden in CSS awaiting JavaScript. Cancellation restores the
   reading layout immediately; reduced motion skips all entrances. */
(()=>{'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),compact=matchMedia('(max-width:860px)');
 const active=new Set(),seen=new WeakSet();
 const allowed=()=>!reduce.matches&&!document.body.classList.contains('mds-motion-paused');
 const ease='cubic-bezier(.16,1,.3,1)';
 function animate(el,frames,duration=950,delay=0){if(!el||!allowed())return;const a=el.animate(frames,{duration,delay,easing:ease,fill:'backwards'});active.add(a);a.finished.catch(()=>{}).finally(()=>active.delete(a));return a}
 const from=(el,transform,delay=0,duration=950)=>{if(!el)return;const end=getComputedStyle(el).transform;return animate(el,[{opacity:.12,transform,filter:'blur(2px)'},{opacity:1,transform:end==='none'?'none':end,filter:'blur(0px)'}],duration,delay)};
 function drawIcons(root,delay=0){if(!allowed())return;root?.querySelectorAll('svg path,svg circle,svg rect,svg line,svg polyline').forEach((path,index)=>{if(typeof path.getTotalLength!=='function'||getComputedStyle(path).fill!=='none')return;try{const n=path.getTotalLength();animate(path,[{strokeDasharray:`${n} ${n}`,strokeDashoffset:n},{strokeDasharray:`${n} ${n}`,strokeDashoffset:0}],850,delay+Math.min(index,6)*45)}catch{}})}
 const glyphs={
  chat:'<path d="M4 5h16v11H11l-5 4v-4H4V5Z"/><path d="M8 9h8M8 12h5"/>',
  people:'<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v3"/>',
  calendar:'<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M8 3v4M16 3v4M4 10h16m-12 5 3 3 5-5"/>',
  apps:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><path d="M14 17h7m-3.5-3.5v7"/>',
  work:'<rect x="3" y="6" width="18" height="15" rx="3"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M3 12h18M9 12v3h6v-3"/>',
  play:'<rect x="3" y="4" width="18" height="16" rx="4"/><path d="m10 8 6 4-6 4V8Z"/>'
 };
 document.querySelectorAll('main .button,main .btn,.mds-footer .button').forEach(button=>{if(button.querySelector('svg')||button.classList.contains('mds-action')||button.closest('.m26-team-stage'))return;const text=button.textContent.trim();let type=/team|people/i.test(text)?"people":/book|schedule|appointment|call/i.test(text)?'calendar':/watch|walkthrough|video/i.test(text)?'play':/apps|tools|services|planners/i.test(text)?'apps':/work|portfolio|case study/i.test(text)?'work':'chat';button.classList.add('mds-action');const icon=document.createElement('span');icon.className='mds-action-icon';icon.setAttribute('aria-hidden','true');icon.innerHTML=`<svg viewBox="0 0 24 24" fill="none">${glyphs[type]}</svg>`;button.append(icon)});
 const observer='IntersectionObserver'in window?new IntersectionObserver(entries=>{entries.forEach(e=>{if(!e.isIntersecting||seen.has(e.target))return;seen.add(e.target);observer.unobserve(e.target);enter(e.target)})},{threshold:.15,rootMargin:'0px 0px -3% 0px'}):null;
 function observe(el){if(el&&!seen.has(el)){if(observer)observer.observe(el);else seen.add(el)}}
 function enter(root){if(!allowed())return;
  if(root.matches('[data-motion="product"]')){
   const visual=root.querySelector('[data-motion-visual],.mds-product-preview,.mds-app-wide-preview'),copy=root.querySelector('[data-motion-copy],.mds-product-words'),brand=root.querySelector('[data-motion-brand],.mds-product-brand');
   const right=root.classList.contains('mds-product-story--tools')?-1:1;
   if(compact.matches)observe(visual);else from(visual,`perspective(1100px) translate3d(${right*85}px,35px,-100px) rotateY(${right*-11}deg) rotateX(5deg) scale(.91)`,80,1250);
   if(brand)from(brand,'translate3d(0,26px,0) scale(.96)',160,950);
   if(copy)[...copy.children].filter(e=>e!==brand).forEach((e,i)=>from(e,'translate3d(0,30px,0)',230+i*85,900));
   if(!copy)root.querySelectorAll('.mds-app-detail-head>div,.mds-home-manager-copy').forEach((e,i)=>from(e,'translate3d(0,35px,0)',170+i*100));
  }else if(root.matches('[data-motion-visual]')){from(root,'perspective(1000px) translate3d(0,55px,-80px) rotateX(8deg) scale(.93)',0,1150)}
  else if(root.matches('.mds-service-row,.v78-service-card')){from(root,'translate3d(0,38px,0)',Number(root.dataset.motionOrder||0)*100,950);drawIcons(root,120)}
  else if(root.matches('.mds-workflow')){root.querySelectorAll('.mds-flow-item').forEach((e,i)=>{from(e,`perspective(900px) translate3d(${45+i*9}px,38px,-30px) rotateY(-9deg)`,i*150,1000);drawIcons(e,i*150+160)})}
  else if(root.matches('[data-mary-appointment]')){from(root.querySelector('.mds-mary-copy'),'translate3d(-48px,20px,0)',0,1100);from(root.querySelector('.mds-mary-portrait-stage'),'perspective(1200px) translate3d(60px,45px,-80px) rotateY(-9deg) scale(.94)',100,1350);root.querySelectorAll('.mds-mary-topic').forEach((e,i)=>{from(e,'translate3d(0,25px,0)',250+i*110,850);drawIcons(e,350+i*100)})}
  else if(root.matches('[data-motion="project-frame"],.srg-feature-visual,.pf-media,.srg-page-preview')){from(root,'perspective(1400px) translate3d(0,55px,-90px) rotateX(8deg) scale(.94)',Number(root.dataset.motionIndex||0)*100,1200)}
  else if(root.matches('[data-motion="flow-step"],.srg-flow-step')){from(root,'translate3d(0,35px,0)',compact.matches?0:Number(root.dataset.motionIndex||0)*130,950);drawIcons(root,160)}
  else if(root.matches('.section-heading,.mds-services-intro,.mds-process .section-heading,.srg-feature-copy,[data-motion="project-copy"]')){[...root.children].forEach((e,i)=>from(e,'translate3d(0,28px,0)',i*90,900))}
  else from(root,'translate3d(0,35px,0)',0,950);
 }
 document.querySelectorAll('.section-heading,.mds-services-intro,.mds-product-story,[data-motion="product"],.mds-service-row,.v78-service-card,.mds-workflow,[data-mary-appointment],[data-motion="project-frame"],[data-motion="project-copy"],[data-motion="flow-step"],.srg-feature-visual,.srg-feature-copy,.pf-media,.srg-page-preview,.srg-flow-step').forEach(observe);
 document.querySelectorAll('.mds-service-rows,.v78-services-grid,.srg-flow').forEach(group=>[...group.children].forEach((e,i)=>e.dataset.motionOrder=compact.matches?0:i%3));
 const hero=document.querySelector('.mds-home-hero');
 if(hero&&allowed()){
  from(hero.querySelector('.mds-hero-copy .eyebrow'),'translate3d(0,20px,0)',60,800);
  animate(hero.querySelector('h1'),[{opacity:.15,transform:'translate3d(0,42px,0)',clipPath:'inset(0 0 100% 0)'},{opacity:1,transform:'none',clipPath:'inset(0 0 0% 0)'}],1150,130);
  from(hero.querySelector('.mds-hero-copy>p:not(.eyebrow)'),'translate3d(0,24px,0)',310,900);
  hero.querySelectorAll('.mds-hero-copy .button').forEach((e,i)=>from(e,'translate3d(0,22px,0)',440+i*100,850));
 }
 let queued=false;const header=document.querySelector('.mds-header'),flow=document.querySelector('.mds-workflow'),flowItems=flow?[...flow.querySelectorAll('.mds-flow-item')]:[];
 function scrollPaint(){queued=false;const max=document.documentElement.scrollHeight-innerHeight;header?.style.setProperty('--mds-reading',max>0?Math.min(1,scrollY/max).toFixed(4):0);if(!flow)return;const r=flow.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const p=Math.max(0,Math.min(1,(innerHeight*.76-r.top)/(r.height+innerHeight*.2)));flow.style.setProperty('--flow-progress',allowed()?p.toFixed(3):0);const index=Math.min(flowItems.length-1,Math.floor(p*flowItems.length));flowItems.forEach((e,i)=>e.classList.toggle('is-flow-active',i===index))}
 addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(scrollPaint)}},{passive:true});scrollPaint();
 function cancelMotion(){if(allowed())return;active.forEach(a=>a.cancel());active.clear()}
 document.addEventListener('mds:motionchange',cancelMotion);reduce.addEventListener('change',cancelMotion);
 addEventListener('pagehide',()=>active.forEach(a=>a.cancel()));
})();
