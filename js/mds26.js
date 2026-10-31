/* Small shared controller; no dark-theme overrides or hidden reading content. */
(()=>{'use strict';
 const nav=document.querySelector('.mds-nav'),menu=document.querySelector('.mds-menu-toggle');
 function closeMenu(){nav?.classList.remove('is-open');menu?.setAttribute('aria-expanded','false')}
 menu?.addEventListener('click',()=>{const open=nav.classList.toggle('is-open');menu.setAttribute('aria-expanded',String(open))});
 nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
 document.addEventListener('click',e=>{if(nav?.classList.contains('is-open')&&!e.target.closest('.mds-header'))closeMenu()});
 const dialog=document.getElementById('mds-appointment-dialog');let returnFocus=null;
 document.addEventListener('click',e=>{const trigger=e.target.closest('.js-appointment');if(trigger&&dialog){e.preventDefault();returnFocus=trigger;dialog.showModal()}const close=e.target.closest('[data-dialog-close]');if(close)close.closest('dialog')?.close()});
 document.querySelectorAll('dialog').forEach(d=>{d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});d.addEventListener('close',()=>returnFocus?.focus())});
 document.querySelectorAll('.service-card .learn-more').forEach(button=>button.addEventListener('click',()=>{const card=button.closest('.service-card'),d=document.getElementById('mds-service-dialog');if(!d)return;returnFocus=button;d.querySelector('h2').textContent=card.dataset.serviceTitle;d.querySelector('[data-service-description]').textContent=card.dataset.serviceDescription;d.showModal()}));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),motionButtons=[...document.querySelectorAll('[data-mds-motion]')];
 let paused=false;function updateMotion(){document.body.classList.toggle('mds-motion-paused',paused||reduced.matches);motionButtons.forEach(b=>{b.textContent=paused?'Resume motion':'Pause motion';b.setAttribute('aria-pressed',String(paused));b.disabled=reduced.matches;if(reduced.matches)b.textContent='Reduced motion'});document.dispatchEvent(new CustomEvent('mds:motionchange'))}
 motionButtons.forEach(b=>b.addEventListener('click',()=>{paused=!paused;updateMotion()}));reduced.addEventListener('change',updateMotion);updateMotion();
 const scene=document.querySelector('[data-mds-scene]'),hero=document.querySelector('.mds-home-hero');let scheduled=false;
 function paint(){scheduled=false;if(!scene||!hero)return;const r=hero.getBoundingClientRect(),progress=Math.max(0,Math.min(1,-r.top/(r.height*.7)));scene.style.setProperty('--scene-p',reduced.matches||paused?'0':progress.toFixed(3))}
 if(scene){requestAnimationFrame(()=>scene.classList.add('is-ready'));addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(paint)}},{passive:true});if(matchMedia('(pointer:fine)').matches)scene.addEventListener('pointermove',e=>{if(reduced.matches||paused)return;const r=scene.getBoundingClientRect();scene.style.setProperty('--px',`${((e.clientX-r.left)/r.width-.5)*5}deg`);scene.style.setProperty('--py',`${((e.clientY-r.top)/r.height-.5)*-3}deg`)});scene.addEventListener('pointerleave',()=>{scene.style.setProperty('--px','0deg');scene.style.setProperty('--py','0deg')})}
})();
