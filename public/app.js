import {services,imageFor,money,quote} from './catalog.js';
const $=s=>document.querySelector(s),el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
const iconPaths={"up":"M4 12 12 4M5 4h7v7","down":"M8 2v11M3 8l5 5 5-5","left":"M13 8H3m5-5L3 8l5 5","right":"M3 8h10M8 3l5 5-5 5","star":"M8 1v14M1 8h14M3 3l10 10M13 3 3 13","check":"m3 8 3 3 7-7","prev":"m10 3-5 5 5 5","next":"m6 3 5 5-5 5","close":"M4 4l8 8m0-8-8 8"};
function uiIcon(name){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');svg.setAttribute('class','ui-icon ui-icon-'+name);svg.setAttribute('viewBox','0 0 16 16');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.6');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');p.setAttribute('d',iconPaths[name]);svg.append(p);return svg;}
function iconElement(tag,cls,name){const node=el(tag,cls);node.append(uiIcon(name));return node;}
function refreshMedia(target){
 if(target.dataset.poster==='failed'&&target.dataset.motion==='failed'){target.closest('figure')?.classList.add('media-unavailable');const note=$('#asset-note');if(note)note.hidden=false;}
}
function addImage(target,src,label){const i=new Image();i.alt=label;i.loading='lazy';i.fetchPriority='low';i.decoding='async';i.style.visibility='hidden';target.dataset.poster='loading';i.onload=()=>{target.dataset.poster='ready';target.classList.add('has-poster');i.style.visibility='visible';const placeholder=target.querySelector('span');if(placeholder)placeholder.hidden=true;};i.onerror=()=>{target.dataset.poster='failed';target.classList.add('poster-unavailable');i.remove();refreshMedia(target);};target.append(i);if('IntersectionObserver' in window){const io=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){io.disconnect();i.src=src;}},{rootMargin:'100px'});io.observe(target);}else i.src=src;}
const streamFor=id=>id;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const motionControllers=[];
let motionOff=false;
const phone=matchMedia('(max-width: 700px)');
let mobileActive=null;
const appleMobile=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function mountAppleMotion(target,id,label,hero=false){
 const poster='/motion/'+id+'.jpg?v=native8',clip='/motion/'+id+'.mobile.mp4?v=native8';
 const img=document.createElement('img');img.className=hero?'hero-motion-image':'portfolio-motion-image';img.alt=label;img.decoding='async';img.fetchPriority=hero?'high':'auto';
 let visible=hero,active=null,failed=false;
 target.classList.add('apple-motion');target.append(img);
 function syncImage(){
  const next=visible&&!motionOff&&!reduced.matches&&!document.hidden&&!failed;
  if(next===active)return;active=next;
  img.src=next?clip:poster;target.dataset.playback=next?'MP4 image loading':'still preview';
 }
 img.addEventListener('load',()=>{target.dataset.poster='ready';target.querySelector('span')?.setAttribute('hidden','');if(active)target.dataset.playback='MP4 image '+img.naturalWidth+'x'+img.naturalHeight;});
 img.addEventListener('error',()=>{if(active){failed=true;syncImage();target.dataset.playback='MP4 image unavailable';}});
 motionControllers.push(syncImage);
 if('IntersectionObserver' in window){const threshold=hero?0.01:0.25;new IntersectionObserver(entries=>{visible=entries[0].isIntersecting&&entries[0].intersectionRatio>=threshold;syncImage();},{threshold:[0,threshold]}).observe(target);}else visible=true;
 syncImage();
}
function mountHero(){
 const target=$('#hero-image');
 if(appleMobile){mountAppleMotion(target,'01M3FAYAQHQ672D2YNRECCN5GN','Original Glo’s Lab hairstyle footage',true);return;}
 const template=$('#hero-native-template'),v=template.content.querySelector('video').cloneNode(true);target.append(v);
 // Assign native video sources only on the native path, avoiding double downloads.
 for(const source of v.querySelectorAll('source[data-src]'))source.src=source.dataset.src;
 if(!v.currentSrc)v.load();
 const enabled=()=>!motionOff&&!reduced.matches&&!document.hidden;
 let inView=true,started=false,explicitlyBlocked=false,request=null;
 v.controls=false;v.muted=true;v.defaultMuted=true;v.playsInline=true;v.disablePictureInPicture=true;v.disableRemotePlayback=true;v.removeAttribute('poster');
 function stop(){v.autoplay=false;v.pause();if(mobileActive===v)mobileActive=null;}
 function attempt(gesture=false){
  if(!enabled()||!inView||(explicitlyBlocked&&!gesture))return;
  v.muted=true;v.autoplay=true;
  if(!v.paused||request)return;
  try{request=v.play();if(request?.then)request.then(()=>{request=null;explicitlyBlocked=false;target.classList.remove('motion-blocked');},e=>{request=null;if(e.name==='NotAllowedError'){explicitlyBlocked=true;target.classList.add('motion-blocked');target.dataset.playback='autoplay blocked';}else target.dataset.playback=e.name;});else request=null;}catch{request=null;}
 }
 function sync(){if(enabled()&&inView)attempt();else stop();}
 v.addEventListener('playing',()=>{started=true;explicitlyBlocked=false;target.classList.remove('motion-blocked');target.dataset.playback='playing '+v.videoWidth+'x'+v.videoHeight;if(phone.matches)mobileActive=v;});
 v.addEventListener('timeupdate',()=>{if(v.currentTime>0&&!v.paused){started=true;target.classList.remove('motion-blocked');}});
 v.addEventListener('pause',()=>{if(mobileActive===v)mobileActive=null;});
 v.addEventListener('loadedmetadata',()=>attempt());
 v.addEventListener('loadeddata',()=>attempt());
 v.addEventListener('canplay',()=>attempt());
 v.addEventListener('error',()=>{target.classList.add('motion-blocked');target.dataset.playback='media error';});
 // Start the hero independently from all gallery visibility calculations.
 motionControllers.push(sync);attempt();
 requestAnimationFrame(()=>attempt());
 setTimeout(()=>attempt(),300);setTimeout(()=>attempt(),1000);
 document.addEventListener('pointerup',()=>{if(explicitlyBlocked)attempt(true);},{passive:true});
 document.addEventListener('touchend',()=>{if(explicitlyBlocked)attempt(true);},{passive:true});
 // Only stop it when a user actually navigates away from the hero. Never gate initial autoplay on an observer callback.
 window.addEventListener('scroll',()=>{const r=target.getBoundingClientRect(),next=r.bottom>0&&r.top<innerHeight;if(next!==inView){inView=next;sync();if(!next)motionControllers.forEach(f=>f());}},{passive:true});
}

function mountMotion(target,id,label,hero=false){
 if(appleMobile){mountAppleMotion(target,id,label,hero);return;}
 const v=hero?target.querySelector('video'):document.createElement('video');
 if(!v)throw Error('Hero video missing');
 v.className='original-motion';v.controls=false;v.disablePictureInPicture=true;v.disableRemotePlayback=true;v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.setAttribute('aria-label',label);v.preload=hero?'auto':'metadata';
 let visible=hero,initialized=hero,blocked=false,pending=false,generation=0,retryTimer;
 const enabled=()=>visible&&!motionOff&&!reduced.matches&&!document.hidden;
 function release(){if(mobileActive===v)mobileActive=null;}
 function stop(){++generation;pending=false;clearTimeout(retryTimer);v.autoplay=false;v.pause();release();}
 function retry(){clearTimeout(retryTimer);if(enabled()&&!blocked&&v.paused)retryTimer=setTimeout(()=>play(),250);}
 function play(gesture=false){
  if(!enabled()||pending||(blocked&&!gesture))return;
  if(phone.matches&&mobileActive&&mobileActive!==v){if(!mobileActive.paused)return;mobileActive=null;}
  v.muted=true;v.autoplay=true;v.defaultMuted=true;
  if(!initialized){initialized=true;v.poster='/motion/'+id+'.jpg?v=native8';v.src='/motion/'+id+(phone.matches?'.mobile.mp4':'.mp4')+'?v=native8';}
  if(phone.matches)mobileActive=v;
  if(!v.paused)return;
  pending=true;const g=++generation;
  const promise=v.play();if(promise?.then)promise.then(()=>{if(g===generation){pending=false;blocked=false;}},e=>{if(g!==generation)return;pending=false;release();if(e.name==='NotAllowedError'){blocked=true;target.dataset.playback='autoplay blocked';}else if(e.name==='AbortError'){retry();}else target.dataset.playback='media error';});else pending=false;
 }
 v.addEventListener('loadedmetadata',()=>{if(enabled())play();});
 v.addEventListener('canplay',()=>{if(enabled())play();});
 v.addEventListener('loadeddata',()=>{target.dataset.motion='ready';});
 v.addEventListener('playing',()=>{if(!enabled()){stop();return;}pending=false;blocked=false;clearTimeout(retryTimer);if(phone.matches)mobileActive=v;target.classList.add('motion-playing');target.dataset.playback='playing '+v.videoWidth+'x'+v.videoHeight;});
 v.addEventListener('pause',()=>{target.classList.remove('motion-playing');release();if(enabled()&&!pending&&!blocked)retry();});
 v.addEventListener('error',()=>{pending=false;clearTimeout(retryTimer);target.classList.remove('motion-playing');target.dataset.playback='media error';release();});
 function sync(){if(enabled())play();else stop();}
 motionControllers.push(sync);
 document.addEventListener('pointerup',()=>{if(blocked&&enabled())play(true);},{passive:true});
 document.addEventListener('touchend',()=>{if(blocked&&enabled())play(true);},{passive:true});
 if(!hero)target.append(v);
 if('IntersectionObserver' in window){const threshold=hero?0.05:phone.matches?0.5:0.2;new IntersectionObserver(entries=>{visible=entries[0].isIntersecting&&entries[0].intersectionRatio>=threshold;sync();if(!visible)motionControllers.forEach(f=>f());},{threshold:[0,threshold]}).observe(target);}
 else visible=true;
 if(hero||!('IntersectionObserver' in window))sync();
}
const mobileBook=$('.mobile-book');
const heroSection=$('.hero');
if(mobileBook&&heroSection&&'IntersectionObserver' in window){mobileBook.classList.add('after-hero');const bookObserver=new IntersectionObserver(entries=>{mobileBook.classList.toggle('after-hero',entries[0].isIntersecting);},{threshold:0});bookObserver.observe(heroSection);}
const motionControl=$('#motion-control');
function syncMotion(){if(motionControl){motionControl.textContent=motionOff?'Enable motion':'Reduce motion';motionControl.setAttribute('aria-pressed',String(motionOff));}motionControllers.forEach(sync=>sync());}
if(motionControl)motionControl.onclick=()=>{motionOff=!motionOff;syncMotion();};
document.addEventListener('visibilitychange',syncMotion);window.addEventListener('pageshow',syncMotion);window.addEventListener('load',syncMotion);reduced.addEventListener('change',syncMotion);

mountHero();
['01M3FAYAQGETJX06P8PVQT7169','01M3FAYAQGM74HMJV0TQW1XT8N','01M3FAYAQHSN1PG2J9KM3PT506'].forEach((id,i)=>{const f=el('figure'),m=el('div','media');const placeholder=el('span','gallery-fallback','GLO / FILM '+String(i+1).padStart(2,'0'));m.append(placeholder);if(!appleMobile)addImage(m,'/motion/'+id+'.jpg?v=native8','Glo’s Lab portfolio');const cap=el('figcaption');cap.append(el('span','','GLO ARCHIVE'),el('span','','FILM / 0'+(i+1)));f.append(m,cap);$('#gallery').append(f);mountMotion(m,streamFor(id),'Glo’s Lab portfolio clip '+(i+1));});
const serviceText={
 extensions:'Explore a loc extension appointment.',
 repairs:'Request details for individual loc repair.',
 twist:'Twist and style your existing locs.',
 temporary:'Explore a temporary loc style.',
 preorder:'Request details for an extension pre-order.',
 detox:'Explore a loc detox appointment.',
 color:'Request a color service consultation.',
 boho:'Explore a retwist with boho styling.',
 knots:'Request details for miracle knots.'
};
syncMotion();
let category='All';
function showServices(){
 const list=$('#service-list');list.replaceChildren();const matches=services.filter(s=>category==='All'||s.category===category);$('#service-count').textContent=matches.length+' services';
 matches.forEach(s=>{
  const b=el('button','service-row'),thumb=el('span','thumb'),mark=el('span','thumb-mark','GLO / '+String(services.indexOf(s)+1).padStart(2,'0'));thumb.append(mark);addImage(thumb,'/service-media/'+s.asset+(s.kind==='video'?'.jpg':'.webp'),s.name);
  const info=el('span','service-info');info.append(el('small','service-kicker',s.category),el('strong','',s.name),el('span','service-detail',serviceText[s.id]||'Explore this service.'));
  const price=el('span','price');price.append(el('small','','Listed price'),el('b','',money(s.price)));b.append(thumb,info,price,iconElement('span','arrow','up'));b.setAttribute('aria-label','Explore '+s.name+', listed price '+money(s.price));b.onclick=()=>openBooking(s.id);list.append(b);
 });
}
['All','Maintain','Transform','Style'].forEach(c=>{const b=el('button','filter'+(c==='All'?' active':''),c);b.setAttribute('aria-pressed',String(c==='All'));b.onclick=()=>{category=c;document.querySelectorAll('.filter').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});showServices();};$('#filters').append(b);});showServices();
const dialog=$('#booking');let state,opener;
function openBooking(id){opener=document.activeElement;state={step:id?1:0,id:id||null,day:null,time:null,accept:false,month:0};if(!dialog.open)dialog.showModal();document.body.classList.add('booking-open');render(true);}
document.querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>openBooking());$('.close').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{document.body.classList.remove('booking-open');opener?.focus({preventScroll:true});});
function row(label,value,cls=''){const r=el('div','summary-row '+cls);r.append(el('span','',label),el('strong','',value));return r;}
function setStep(step){state.step=step;render(true);}
function fmtDate(d){return d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});}
function dateKey(d){return d.toISOString().slice(0,10);}
function selectedDate(){return state.day?fmtDate(new Date(state.day+'T12:00:00Z')):'';}
function dateCalendar(body,s){
 const today=new Date();const base=new Date(Date.UTC(today.getFullYear(),today.getMonth()+state.month,1,12));const year=base.getUTCFullYear(),month=base.getUTCMonth();
 const firstAvailable=new Date(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate()+1,12));
 const endAvailable=new Date(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate()+60,12));
 const toolbar=el('div','calendar-toolbar'),prev=iconElement('button','calendar-nav','prev'),next=iconElement('button','calendar-nav','next');
 prev.type=next.type='button';prev.disabled=state.month===0;next.disabled=state.month>=2;prev.setAttribute('aria-label','Previous month');next.setAttribute('aria-label','Next month');
 prev.onclick=()=>{state.month--;render();};next.onclick=()=>{state.month++;render();};toolbar.append(prev,el('strong','',base.toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'})),next);
 const grid=el('div','calendar-grid');grid.setAttribute('role','group');grid.setAttribute('aria-label','Sample appointment dates');
 ['Su','Mo','Tu','We','Th','Fr','Sa'].forEach(d=>grid.append(el('span','weekday',d)));
 for(let i=0;i<base.getUTCDay();i++)grid.append(el('span','calendar-empty'));
 const days=new Date(Date.UTC(year,month+1,0)).getUTCDate();
 for(let n=1;n<=days;n++){const d=new Date(Date.UTC(year,month,n,12)),key=dateKey(d),b=el('button','calendar-day'+(state.day===key?' selected':''),String(n));b.disabled=d<firstAvailable||d>endAvailable;b.setAttribute('aria-label',fmtDate(d));b.setAttribute('aria-pressed',String(state.day===key));b.onclick=()=>{state.day=key;state.time=null;state.accept=false;render();const first=$('.slot');if(first){first.focus({preventScroll:true});$('.time-heading')?.scrollIntoView({block:'nearest',behavior:'instant'});}};grid.append(b);}
 body.append(toolbar,grid);
 if(state.day){body.append(el('h5','time-heading','Sample times · '+selectedDate()));const slots=el('div','slots');[9,10,11,13,14,15].filter(h=>h*60+s.minutes<=1080).forEach(h=>{const t=(h>12?h-12:h)+':00 '+(h>=12?'PM':'AM');const b=el('button','slot'+(state.time===t?' selected':''),t);b.setAttribute('aria-pressed',String(state.time===t));b.onclick=()=>{state.time=t;state.accept=false;render();$('.slot.selected')?.focus({preventScroll:true});};slots.append(b);});body.append(slots);}
}
function render(focus=false){
 const {step,id,day,time}=state,s=services.find(x=>x.id===id),body=$('#booking-content'),foot=$('#booking-footer'),steps=$('#steps');body.replaceChildren();foot.replaceChildren();steps.replaceChildren();
 const request=!!s&&s.deposit===null;
 const labels=request?['Service','Details','Review']:['Service','Schedule','Review','Deposit'];
 labels.forEach((x,i)=>{const item=el('div','step'+(step>=i?' active':''),(i+1)+'. '+x);if(step===i)item.setAttribute('aria-current','step');steps.append(item);});
 if(focus){body.scrollTop=0;body.focus({preventScroll:true});}
 const back=el('button','back',step===0?'Close':'Back');if(step!==0)back.prepend(uiIcon('left'));back.onclick=()=>{if(step===0)dialog.close();else setStep(step-1);};foot.append(back);
 let next,disabled=false,action;
 if(step===0){
  body.append(el('h4','','Choose your service'));
  services.forEach(x=>{const b=el('button','option'),label=el('span','',x.name);label.append(el('small','',x.deposit===null?'Request details preview':money(x.deposit)+' sample deposit'));b.append(label,el('strong','',money(x.price)));b.onclick=()=>{state={step:1,id:x.id,day:null,time:null,accept:false,month:0};render(true);};body.append(b);});return;
 }
 if(!s){setStep(0);return;}
 if(request){
  const title=s.id==='preorder'?'Pre-order inquiry': 'Service inquiry';
  if(step===1){body.append(el('h4','',title),row('Service',s.name),row('Listed price',money(s.price)),el('p','notice','The final service details, availability and deposit for this item need owner confirmation. Try a sample inquiry instead of reserving a time or paying an unconfirmed amount.'));next='Review sample inquiry';action=()=>setStep(2);}
  if(step===2){body.append(el('h4','','Review your inquiry'),row('Service',s.name),row('Listed price',money(s.price)),row('Payment due','Not collected'),el('p','notice','This is a simulated inquiry. No message, personal information, appointment or payment will be submitted.'));next='Complete inquiry demo';action=()=>complete(true);}
 }else if(step===1){
  body.append(el('h4','','Pick a day & time'),el('p','selected-service',s.name+' · '+money(s.price)),el('p','notice','Sample calendar only — studio hours and availability are not connected. Times are illustrative.'));dateCalendar(body,s);next='Review appointment';disabled=!day||!time;action=()=>setStep(2);
 }else if(step===2){
  const q=quote(id);body.append(el('h4','','Review your appointment'),row('Service',s.name),row('Sample appointment',selectedDate()+' · '+time),row('Sample duration',s.minutes+' minutes'),row('Listed service price',money(q.total)),row('Sample deposit',money(q.deposit),'total'),row('Remaining balance',money(q.balance)),el('p','notice','This preview does not collect personal information or reserve an appointment.'));
  const label=el('label','check'),check=document.createElement('input');check.type='checkbox';check.checked=state.accept;check.onchange=()=>{state.accept=check.checked;$('#continue').disabled=!state.accept;};label.append(check,el('span','','I understand this is only a demonstration.'));body.append(label);next='Continue to deposit';disabled=!state.accept;action=()=>setStep(3);
 }else if(step===3){
  const q=quote(id),card=el('div','sample-card');card.append(el('span','sample-card-label','SIMULATED PAYMENT'),el('strong','','••••  ••••  ••••  4242'),el('span','','Example card only · no card details required'));
  body.append(el('h4','','Deposit checkout'),row('Due today (example)',money(q.deposit),'total'),row('Remaining at appointment',money(q.balance)),card,el('p','notice','Payment collection is disabled. No real money can be charged.'));next='Simulate deposit confirmation';action=()=>complete(false);
 }
 const b=el('button','next',next||'Continue');b.id='continue';b.disabled=disabled;b.onclick=action;foot.append(b);
 function complete(isRequest){
  const receipt=el('div','demo-receipt');receipt.append(iconElement('div','receipt-mark','check'),el('span','receipt-kicker',isRequest?'INQUIRY PREVIEW COMPLETE':'BOOKING PREVIEW COMPLETE'),el('h4','','You’re one step closer to your next Glo.'),row('Service',s.name));
  if(!isRequest){const q=quote(state.id);receipt.append(row('Sample appointment',selectedDate()+' · '+state.time),row('Simulated deposit',money(q.deposit)),row('Remaining balance',money(q.balance)));}
  receipt.append(el('p','notice','Demo complete. No real appointment, inquiry or payment was submitted.'));body.replaceChildren(receipt);foot.replaceChildren();const again=el('button','back','Explore another service'),done=el('button','next','Done');again.onclick=()=>{state={step:0,id:null,day:null,time:null,accept:false,month:0};render(true);};done.onclick=()=>dialog.close();foot.append(again,done);body.scrollTop=0;body.focus({preventScroll:true});
 }
}

// Progressive, viewport-triggered editorial reveals. Content stays visible without motion support.
if(!reduced.matches&&'IntersectionObserver' in window){const reveal=new IntersectionObserver(entries=>{for(const x of entries){if(x.isIntersecting){x.target.classList.add('in-view');reveal.unobserve(x.target);}}},{threshold:.12});document.querySelectorAll('.section h2,.story-grid article,.section-intro,.gallery figure').forEach(x=>{x.classList.add('reveal');reveal.observe(x);});}
