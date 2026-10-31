/* Studio motion: a decisive finite entrance, then a restrained living scene.
   Text and CTAs stay steady. Ambient motion stops offscreen and on pause. */
(()=>{'use strict';
 const hero=document.querySelector('[data-studio-hero]');if(!hero)return;
 const art=hero.querySelector('[data-studio-art]'),world=hero.querySelector('[data-studio-world]'),title=hero.querySelector('h1');
 const choices=[...hero.querySelectorAll('[data-studio-choice]')],caption=hero.querySelector('[data-studio-caption]'),status=hero.querySelector('[data-studio-status]'),replay=hero.querySelector('[data-studio-replay]');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),compact=matchMedia('(max-width:860px)'),fine=matchMedia('(pointer:fine)');
 const active=new Map(),ease='cubic-bezier(.16,1,.3,1)';
 let heroVisible=false,copyVisible=false,artVisible=false,copySeen=false,artSeen=false,introDone=false,epoch=0,frame=0,scrollDirty=true;
 let px=0,py=0,tx=0,ty=0,pointerBounds=null;
 const copy={all:'Creative thinking. Connected systems. One considered build.',web:'Websites and funnels designed around your offer and the next useful click.',creative:'Video, motion and social content shaped around your brand and audience.',systems:'CRM, booking and workflows that organize inquiries and support follow-through.'};
 const allowed=()=>!reduce.matches&&!document.hidden&&!document.body.classList.contains('mds-motion-paused');
 const living=()=>allowed()&&artVisible&&introDone;
 function run(el,frames,duration=1000,delay=0,group='art'){
  if(!el||!allowed())return null;
  const animation=el.animate(frames,{duration,delay,easing:ease,fill:'backwards'});active.set(animation,{group,el});
  animation.finished.catch(()=>{}).finally(()=>active.delete(animation));return animation;
 }
 function cancelGroup(group){for(const [a,info] of active){if(!group||info.group===group){a.cancel();active.delete(a)}}}
 function stopFrame(){if(frame)cancelAnimationFrame(frame);frame=0}
 function resetPointer(){px=py=tx=ty=0;pointerBounds=null;art.style.setProperty('--pointer-x','0');art.style.setProperty('--pointer-y','0');art.style.setProperty('--studio-rx','0deg');art.style.setProperty('--studio-ry','0deg')}
 function finishArt(){epoch++;cancelGroup('art');cancelGroup('gesture');introDone=artSeen;hero.classList.remove('is-studio-entering')}
 function introduceCopy(){
  if(!allowed()||!copyVisible||copySeen)return;copySeen=true;
  const distance=compact.matches?28:48;
  hero.querySelectorAll('.studio-title-line').forEach((el,i)=>run(el,[{transform:'translateY('+distance+'px)'},{transform:'translateY(-3px)',offset:.78},{transform:'none'}],1100,i*100,'copy'));
  hero.querySelectorAll('.studio-letter').forEach((el,i)=>run(el,[{transform:'translateY(24px) rotate(9deg)'},{transform:'translateY(-5px) rotate(-2deg)',offset:.65},{transform:'none'}],1150,170+i*45,'copy'));
  run(hero.querySelector('.studio-hero-lead'),[{transform:'translateY(25px)'},{transform:'none'}],1050,300,'copy');
  run(hero.querySelector('.button-row'),[{transform:'translateY(24px)'},{transform:'none'}],1050,450,'copy');
 }
 function introduceArt(){
  if(!allowed()||!artVisible||artSeen)return;artSeen=true;introDone=false;hero.classList.add('is-studio-entering');hero.classList.remove('is-studio-live');
  const token=++epoch,animations=[],add=a=>{if(a)animations.push(a)},amp=compact.matches?.6:1;
  const poses=[[-115,100,-13],[110,-70,14],[95,110,9]];
  ['creative','web','systems'].forEach((name,i)=>{
   const el=hero.querySelector('[data-studio-layer="'+name+'"]'),rest=getComputedStyle(el).transform,p=poses[i];
   add(run(el,[{transform:'translate3d('+(p[0]*amp)+'px,'+(p[1]*amp)+'px,0) rotate('+(p[2]*amp)+'deg) scale(.7) '+rest,opacity:.25},{transform:'translate3d('+(-p[0]*.05)+'px,'+(-p[1]*.05)+'px,0) scale(1.025) '+rest,opacity:1,offset:.76},{transform:rest,opacity:1}],1650,220+i*210));
  });
  hero.querySelectorAll('.studio-ribbon,.studio-ribbon-edge').forEach(el=>add(run(el,[{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}],1900,90)));
  add(run(hero.querySelector('.studio-signature'),[{transform:'translateY(75px) rotate(-45deg) scale(.45)',opacity:0},{transform:'translateY(-6px) rotate(17deg) scale(1.07)',opacity:1,offset:.78},{transform:'rotate(12deg)',opacity:1}],1500,950));
  add(run(hero.querySelector('.studio-system-progress'),[{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}],1200,1450));
  add(run(hero.querySelector('.studio-aurora-field'),[{transform:'translate3d(10%,8%,0) scale(.7)',opacity:.25},{transform:'none',opacity:1}],2400,0));
  hero.querySelectorAll('.studio-system-nodes>span').forEach((el,i)=>add(run(el,[{transform:'translateY(12px) scale(.85)'},{transform:'none'}],850,1300+i*160)));
  hero.querySelectorAll('.studio-service-rail>button').forEach((el,i)=>add(run(el,[{transform:'translateY(15px)'},{transform:'none'}],900,750+i*100)));
  Promise.all(animations.map(a=>a.finished.catch(()=>{}))).then(()=>{if(token!==epoch)return;introDone=true;hero.classList.remove('is-studio-entering');syncAmbient()});
 }
 function paint(){
  frame=0;if(!living())return;
  px+=(tx-px)*.14;py+=(ty-py)*.14;if(Math.abs(tx-px)<.001)px=tx;if(Math.abs(ty-py)<.001)py=ty;
  art.style.setProperty('--pointer-x',px.toFixed(4));art.style.setProperty('--pointer-y',py.toFixed(4));
  art.style.setProperty('--studio-ry',(px*5).toFixed(3)+'deg');art.style.setProperty('--studio-rx',(py*-3.5).toFixed(3)+'deg');
  if(scrollDirty){const r=hero.getBoundingClientRect(),p=Math.max(0,Math.min(1,-r.top/r.height));art.style.setProperty('--studio-scroll',p.toFixed(4));scrollDirty=false}
  if(px!==tx||py!==ty)frame=requestAnimationFrame(paint);
 }
 function schedulePaint(){if(living()&&!frame)frame=requestAnimationFrame(paint)}
 function syncAmbient(){hero.classList.toggle('is-studio-live',living());if(living()){scrollDirty=true;schedulePaint()}else stopFrame()}
 function sync(){
  if(!allowed()){finishArt();cancelGroup('copy');resetPointer();art.style.setProperty('--studio-scroll','0');syncAmbient();return}
  introduceCopy();introduceArt();syncAmbient();
 }
 function select(key,announce=true){
  art.dataset.studioFocus=key;hero.dataset.studioTone=key;
  choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.studioChoice===key)));caption.textContent=copy[key];if(announce)status.textContent=copy[key];
  cancelGroup('gesture');if(key==='all'||!living())return;
  const el=hero.querySelector('[data-studio-layer="'+key+'"]'),rest=getComputedStyle(el).transform;
  run(el,[{transform:rest},{transform:'translateY(-8px) scale(1.04) '+rest,offset:.5},{transform:rest}],900,0,'gesture');
 }
 choices.forEach((button,index)=>{
  button.addEventListener('click',()=>select(art.dataset.studioFocus===button.dataset.studioChoice?'all':button.dataset.studioChoice));
  button.addEventListener('keydown',event=>{let next=index;if(event.key==='ArrowRight')next=(index+1)%choices.length;else if(event.key==='ArrowLeft')next=(index-1+choices.length)%choices.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=choices.length-1;else return;event.preventDefault();choices[next].focus({preventScroll:true});select(choices[next].dataset.studioChoice)});
 });
 replay.addEventListener('click',()=>{
  if(!allowed())return;finishArt();cancelGroup('copy');if(copyVisible)copySeen=false;artSeen=false;introDone=false;resetPointer();select('all',false);hero.classList.remove('is-studio-live');
  introduceCopy();introduceArt();status.textContent='Replaying the studio introduction.';
 });
 addEventListener('scroll',()=>{pointerBounds=null;scrollDirty=true;schedulePaint()},{passive:true});
 addEventListener('resize',()=>{pointerBounds=null;scrollDirty=true;schedulePaint()},{passive:true});
 world.addEventListener('pointerenter',()=>{if(fine.matches&&allowed())pointerBounds=world.getBoundingClientRect()});
 world.addEventListener('pointermove',event=>{if(!fine.matches||!living())return;if(!pointerBounds)pointerBounds=world.getBoundingClientRect();tx=Math.max(-1,Math.min(1,((event.clientX-pointerBounds.left)/pointerBounds.width-.5)*2));ty=Math.max(-1,Math.min(1,((event.clientY-pointerBounds.top)/pointerBounds.height-.5)*2));schedulePaint()},{passive:true});
 world.addEventListener('pointerleave',()=>{tx=ty=0;pointerBounds=null;schedulePaint()});
 if('IntersectionObserver'in window){
  const observer=new IntersectionObserver(entries=>{
   entries.forEach(e=>{if(e.target===hero){heroVisible=e.isIntersecting;if(!heroVisible)cancelGroup('copy')}if(e.target===title)copyVisible=e.isIntersecting;if(e.target===art){artVisible=e.isIntersecting;if(!artVisible){finishArt();resetPointer()}}});sync();
  },{threshold:.12});observer.observe(hero);observer.observe(title);observer.observe(art);
 }else{heroVisible=copyVisible=artVisible=true;sync()}
 document.addEventListener('mds:motionchange',sync);document.addEventListener('visibilitychange',sync);reduce.addEventListener('change',sync);
 addEventListener('pagehide',()=>{finishArt();cancelGroup();stopFrame();hero.classList.remove('is-studio-live');resetPointer()});sync();
})();
