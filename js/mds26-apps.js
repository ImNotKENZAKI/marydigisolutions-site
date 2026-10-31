/* A player is created only after the visitor chooses to watch. */
(()=>{'use strict';
 const link=document.querySelector('[data-tools-video]');if(!link)return;
 let dialog;
 link.addEventListener('click',event=>{
   if(typeof HTMLDialogElement==='undefined')return;
   event.preventDefault();
   if(!dialog){
     dialog=document.createElement('dialog');dialog.className='mds-dialog mds-tools-video';
     dialog.setAttribute('aria-label','Home Manager app walkthrough');
     dialog.innerHTML='<button class="mds-dialog-close" type="button" aria-label="Close walkthrough">×</button><h2>Inside Home Manager</h2><div class="mds-tools-video-frame"></div><p>All-in-One Family Planner &amp; Budget App · Mary Digi Tools</p>';
     document.body.append(dialog);
     dialog.querySelector('button').addEventListener('click',()=>dialog.close());
     dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
     dialog.addEventListener('close',()=>{dialog.querySelector('.mds-tools-video-frame').replaceChildren();link.focus()});
   }
   const frame=document.createElement('iframe');frame.src='https://www.youtube-nocookie.com/embed/Qfw7LJQSIww?rel=0';frame.title='All-in-One Family Planner & Budget App walkthrough';frame.allow='fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';dialog.querySelector('.mds-tools-video-frame').replaceChildren(frame);dialog.showModal();
 });
})();
