const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
// Mobile-safe cinematic boot sequence. It plays once per browser tab, then stays dismissed.
const preloader=$('.preloader'), welcome=$('.welcome-screen'), bootBar=$('#bootBar'), bootPercent=$('#bootPercent'), bootMessage=$('#bootMessage');
const INTRO_SESSION_KEY='tejas-origin-intro-complete-v12-2';
const isMobileDevice=window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;
// V13 adaptive render engine. Desktop keeps the full experience; phones and low-power devices scale intelligently.
const TEJAS_PERF_KEY='tejas-os-performance-v13';
const deviceMemory=Number(navigator.deviceMemory||0);
const cpuCores=Number(navigator.hardwareConcurrency||4);
const prefersReducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData=Boolean(navigator.connection&&navigator.connection.saveData);
function detectAutoProfile(){
  if(prefersReducedMotion||saveData)return 'battery';
  if(isMobileDevice||deviceMemory&&deviceMemory<=4||cpuCores<=4)return 'balanced';
  return 'ultra';
}
let requestedPerformance='auto';try{requestedPerformance=localStorage.getItem(TEJAS_PERF_KEY)||'auto'}catch(_e){}
let activePerformance=requestedPerformance==='auto'?detectAutoProfile():requestedPerformance;
const perfConfig={
 ultra:{dpr:1.5,particleCount:95,starCount:220,matrixScale:1,neuralScale:1,earthFps:60,frameStep:1},
 balanced:{dpr:1.15,particleCount:48,starCount:110,matrixScale:.58,neuralScale:.62,earthFps:40,frameStep:2},
 battery:{dpr:1,particleCount:20,starCount:48,matrixScale:.28,neuralScale:.28,earthFps:28,frameStep:3}
};
let PERF=perfConfig[activePerformance];
window.__tejasPerformance={get profile(){return activePerformance},get config(){return PERF},hidden:false};
function applyPerformanceProfile(profile,reason='USER SELECTED'){
  requestedPerformance=profile;activePerformance=profile==='auto'?detectAutoProfile():profile;PERF=perfConfig[activePerformance];
  document.documentElement.dataset.performance=activePerformance;document.body.dataset.performance=activePerformance;
  try{localStorage.setItem(TEJAS_PERF_KEY,profile)}catch(_e){}
  const label=document.querySelector('#performanceLabel'),readout=document.querySelector('#performanceReadout'),why=document.querySelector('#performanceReason');
  if(label)label.textContent=profile==='auto'?'AUTO':activePerformance.toUpperCase();
  if(readout)readout.textContent=activePerformance.toUpperCase();
  if(why)why.textContent=reason;
  document.querySelectorAll('[data-performance]').forEach(btn=>btn.classList.toggle('active',btn.dataset.performance===profile));
  window.dispatchEvent(new CustomEvent('tejas:performance-change',{detail:{profile:activePerformance}}));
}
applyPerformanceProfile(requestedPerformance,requestedPerformance==='auto'?'ADAPTIVE DEVICE PROFILE':'SAVED USER PROFILE');
document.addEventListener('visibilitychange',()=>{window.__tejasPerformance.hidden=document.hidden});
let introFinished=false, introTimers=[];

// Mobile hard-exit: cinematic layers must never trap the real website.
function unlockMobileWebsite(){
  if(!isMobileDevice)return;
  document.body.classList.remove('intro-active','modal-open','ending-triggered');
  document.documentElement.style.overflowY='auto';
  document.body.style.overflowY='auto';
  document.body.style.overflowX='hidden';
  document.body.style.touchAction='pan-y';
  document.querySelectorAll('.preloader,.welcome-screen,.space-gateway,.visitor-scan').forEach(el=>{
    el.classList.remove('show','leave','active','exit');
    el.setAttribute('aria-hidden','true');
    el.style.setProperty('display','none','important');
    el.style.setProperty('visibility','hidden','important');
    el.style.setProperty('opacity','0','important');
    el.style.setProperty('pointer-events','none','important');
    // Remove the cinematic blocker entirely after the transition has finished.
    setTimeout(()=>el.remove(),50);
  });
  const hero=document.querySelector('.hero');
  if(hero){
    hero.classList.add('hero-arrival');
    hero.style.setProperty('visibility','visible','important');
    hero.style.setProperty('opacity','1','important');
    hero.style.setProperty('pointer-events','auto','important');
  }
  document.querySelectorAll('header,main,.hero-copy,.hero-visual,.hero-actions,.mode-switch,.performance-toggle,.voice-orb').forEach(el=>{
    el.style.setProperty('visibility','visible','important');
    el.style.setProperty('pointer-events','auto','important');
  });
}
function clearIntroLayers(){
  preloader?.classList.add('done');
  welcome?.classList.remove('show','leave');
  $('.space-gateway')?.classList.remove('active','exit');
  $('.hero')?.classList.add('hero-arrival');
  document.body.classList.remove('intro-active');
  unlockMobileWebsite();
}
function finishIntro(skip=false){
  if(introFinished)return;
  introFinished=true;
  introTimers.forEach(clearTimeout);
  introTimers=[];
  try{sessionStorage.setItem(INTRO_SESSION_KEY,'1')}catch(_e){}
  if(skip){clearIntroLayers();window.dispatchEvent(new CustomEvent('tejas:intro-complete'));return;}
  if(bootBar)bootBar.style.width='100%';
  if(bootPercent)bootPercent.textContent='100%';
  if(bootMessage)bootMessage.textContent='ACCESS GRANTED';
  introTimers.push(setTimeout(()=>{preloader?.classList.add('done');welcome?.classList.add('show')},260));
  introTimers.push(setTimeout(()=>welcome?.classList.add('leave'),isMobileDevice?1850:2700));
  introTimers.push(setTimeout(()=>{welcome?.classList.remove('show');$('.space-gateway')?.classList.add('active')},isMobileDevice?2450:3550));
  introTimers.push(setTimeout(()=>{$('.space-gateway')?.classList.add('exit');$('.hero')?.classList.add('hero-arrival');document.body.classList.remove('intro-active');window.dispatchEvent(new CustomEvent('tejas:intro-complete'))},isMobileDevice?3250:4400));
  introTimers.push(setTimeout(()=>$('.space-gateway')?.classList.remove('active','exit'),isMobileDevice?4050:5650));
}
function startIntro(){
  let alreadyPlayed=false;
  try{alreadyPlayed=sessionStorage.getItem(INTRO_SESSION_KEY)==='1'}catch(_e){}
  if(alreadyPlayed){introFinished=true;clearIntroLayers();return;}
  const lines=$$('.terminal p');
  const messages=['SYSTEM WAKE','ASSET MAP','MOTION ENGINE','CREATIVE ARCHIVE','IDENTITY CHECK','ACCESS GRANTED'];
  const step=isMobileDevice?300:470;
  const start=isMobileDevice?180:450;
  lines.forEach((line,i)=>introTimers.push(setTimeout(()=>{
    line.classList.add('show');
    const pct=Math.min(92,(i+1)*18);
    if(bootBar)bootBar.style.width=pct+'%';
    if(bootPercent)bootPercent.textContent=String(pct).padStart(2,'0')+'%';
    if(bootMessage)bootMessage.textContent=messages[i];
  },start+i*step)));
  introTimers.push(setTimeout(()=>finishIntro(false),isMobileDevice?2050:3050));
  // Hard failsafe: an overlay can never trap the mobile visitor indefinitely.
  introTimers.push(setTimeout(()=>finishIntro(true),8000));
}
if(document.readyState==='complete')startIntro();else window.addEventListener('load',startIntro,{once:true});
window.addEventListener('pageshow',event=>{if(event.persisted||introFinished)clearIntroLayers()});
$('#skipIntro')?.addEventListener('click',()=>finishIntro(true));
const glow=$('.cursor-glow');window.addEventListener('mousemove',e=>{if(glow){glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px'}});
window.addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-innerHeight;$('.scroll-progress').style.width=(scrollY/max*100)+'%'});
const reveals=$$('.reveal');const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.1});reveals.forEach((el,i)=>{el.style.transitionDelay=Math.min((i%4)*70,210)+'ms';observer.observe(el)});
const toggle=$('.menu-toggle'),nav=$('.nav-links');toggle?.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',open)});$$('.nav-links a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
const canvas=$('#particleCanvas'),ctx=canvas.getContext('2d');let particles=[],mouse={x:-999,y:-999};window.addEventListener('mousemove',e=>mouse={x:e.clientX,y:e.clientY});function resize(){const dpr=Math.min(devicePixelRatio,PERF.dpr);canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr;canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';ctx.setTransform(dpr,0,0,dpr,0,0);particles=Array.from({length:Math.min(PERF.particleCount,Math.max(16,Math.floor(innerWidth/15)))},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*1.4+.25,vx:(Math.random()-.5)*.18,vy:(Math.random()-.5)*.18}))}let particleFrame=0;function draw(){particleFrame++;if(window.__tejasPerformance.hidden||particleFrame%PERF.frameStep){requestAnimationFrame(draw);return;}ctx.clearRect(0,0,innerWidth,innerHeight);for(let i=0;i<particles.length;i++){const p=particles[i];p.x+=p.vx;p.y+=p.vy;if(p.x<0)p.x=innerWidth;if(p.x>innerWidth)p.x=0;if(p.y<0)p.y=innerHeight;if(p.y>innerHeight)p.y=0;const d=Math.hypot(p.x-mouse.x,p.y-mouse.y);if(d<130){p.x+=(p.x-mouse.x)*.003;p.y+=(p.y-mouse.y)*.003}ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle='rgba(145,180,255,.53)';ctx.fill();for(let j=i+1;j<particles.length;j++){const q=particles[j],dist=Math.hypot(p.x-q.x,p.y-q.y);if(dist<85){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle=`rgba(90,135,220,${.08*(1-dist/85)})`;ctx.stroke()}}}requestAnimationFrame(draw)}window.addEventListener('resize',resize);resize();draw();
const photo=$('.photo-frame');$('.hero-visual')?.addEventListener('mousemove',e=>{const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;photo.style.transform=`rotateY(${x*8}deg) rotateX(${-y*7}deg) translateZ(8px)`});$('.hero-visual')?.addEventListener('mouseleave',()=>photo.style.transform='');
$$('.edit-card').forEach(card=>{card.addEventListener('mousemove',e=>{const r=card.getBoundingClientRect();card.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');card.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%')})});
const modal=$('.reel-modal'),embed=$('#instagramEmbed'),title=$('#modalTitle'),openLink=$('#openInstagram');function closeModal(){modal.hidden=true;document.body.classList.remove('modal-open');embed.innerHTML='<div class="embed-loader"><i></i><p>Loading Instagram edit…</p></div>'}$$('.edit-card').forEach(card=>card.addEventListener('click',()=>{const url=card.dataset.url;title.textContent=card.dataset.title;openLink.href=url;modal.hidden=false;document.body.classList.add('modal-open');embed.innerHTML=`<blockquote class="instagram-media" data-instgrm-captioned data-instgrm-permalink="${url}?utm_source=ig_embed&amp;utm_campaign=loading" data-instgrm-version="14"></blockquote>`;setTimeout(()=>window.instgrm?.Embeds?.process(),60)}));$('.modal-close')?.addEventListener('click',closeModal);$('.modal-backdrop')?.addEventListener('click',closeModal);window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)closeModal()});


// Green hacker matrix — brighter, layered, and deliberately playful
const matrix=$('#matrixCanvas'),mctx=matrix?.getContext('2d');let mW=0,mH=0,columns=[],fontSize=15,matrixFrame=0;
function resizeMatrix(){if(!matrix||!mctx)return;const dpr=Math.min(devicePixelRatio,PERF.dpr);mW=innerWidth;mH=innerHeight;matrix.width=mW*dpr;matrix.height=mH*dpr;matrix.style.width=mW+'px';matrix.style.height=mH+'px';mctx.setTransform(dpr,0,0,dpr,0,0);columns=Array.from({length:Math.max(12,Math.ceil(mW/fontSize*PERF.matrixScale))},()=>({y:Math.random()*-100,speed:.35+Math.random()*.85,alpha:.15+Math.random()*.55}))}
function drawMatrix(){if(!matrix||!mctx)return;matrixFrame++;if(window.__tejasPerformance.hidden||matrixFrame%PERF.frameStep){requestAnimationFrame(drawMatrix);return;}mctx.fillStyle='rgba(0,5,2,.11)';mctx.fillRect(0,0,mW,mH);mctx.font=`${fontSize}px monospace`;const chars='01{}[]<>/;:$#@AIコードデータKT';columns.forEach((col,i)=>{const ch=chars[(Math.random()*chars.length)|0],x=i*fontSize,y=col.y*fontSize;mctx.shadowBlur=8;mctx.shadowColor='rgba(70,255,125,.35)';mctx.fillStyle=Math.random()>.965?'rgba(210,255,222,.95)':`rgba(70,255,125,${col.alpha})`;mctx.fillText(ch,x,y);mctx.shadowBlur=0;if(y>mH&&Math.random()>.97)col.y=Math.random()*-40;else col.y+=col.speed});requestAnimationFrame(drawMatrix)}
window.addEventListener('resize',resizeMatrix);resizeMatrix();drawMatrix();

// Hyperspace starfield reacts to scroll velocity
const starCanvas=$('#starCanvas'),sctx=starCanvas?.getContext('2d');let stars=[],sw=0,sh=0,lastScroll=scrollY,scrollVelocity=0;
function resizeStars(){if(!starCanvas||!sctx)return;const dpr=Math.min(devicePixelRatio,PERF.dpr);sw=innerWidth;sh=innerHeight;starCanvas.width=sw*dpr;starCanvas.height=sh*dpr;starCanvas.style.width=sw+'px';starCanvas.style.height=sh+'px';sctx.setTransform(dpr,0,0,dpr,0,0);stars=Array.from({length:Math.min(PERF.starCount,Math.max(35,Math.floor(sw/5)))},()=>({x:(Math.random()-.5)*sw,y:(Math.random()-.5)*sh,z:Math.random()*sw+1,pz:1}))}
let starFrame=0;function drawStars(){if(!sctx)return;starFrame++;if(window.__tejasPerformance.hidden||starFrame%PERF.frameStep){requestAnimationFrame(drawStars);return;}sctx.clearRect(0,0,sw,sh);scrollVelocity*=.91;const speed=2.2+Math.min(Math.abs(scrollVelocity)*.22,34);const cx=sw/2,cy=sh/2;for(const st of stars){st.pz=st.z;st.z-=speed;if(st.z<1){st.x=(Math.random()-.5)*sw;st.y=(Math.random()-.5)*sh;st.z=sw;st.pz=st.z}const x=st.x/st.z*sw+cx,y=st.y/st.z*sw+cy,px=st.x/st.pz*sw+cx,py=st.y/st.pz*sw+cy;const a=1-st.z/sw;sctx.beginPath();sctx.moveTo(px,py);sctx.lineTo(x,y);sctx.strokeStyle=`rgba(${scrollVelocity>=0?'80,255,135':'0,229,255'},${.12+a*.62})`;sctx.lineWidth=.35+a*1.7+Math.min(Math.abs(scrollVelocity)*.018,2.5);sctx.stroke()}requestAnimationFrame(drawStars)}
window.addEventListener('resize',resizeStars);resizeStars();drawStars();

// Advanced section portals, dimensional scroll and staggered card flights
$$('.content-section').forEach(sec=>{const portal=document.createElement('div');portal.className='section-portal';sec.prepend(portal)});
let ticking=false;
function cinematicScroll(){
  const y=scrollY,vh=innerHeight;
  scrollVelocity=y-lastScroll;lastScroll=y;
  document.body.classList.toggle('warp-active',Math.abs(scrollVelocity)>8);
  document.documentElement.style.setProperty('--hero-shift',`${Math.min(y*.055,46)}px`);
  document.documentElement.style.setProperty('--visual-shift',`${Math.min(y*.018,18)}px`);
  document.documentElement.style.setProperty('--marquee-shift',`${Math.sin(y*.004)*28}px`);
  $$('.content-section').forEach((sec)=>{
    const r=sec.getBoundingClientRect(),center=r.top+r.height/2,dist=(center-vh/2)/vh;
    const visible=Math.max(0,1-Math.abs(dist)*1.15);
    const enter=Math.min(1,Math.max(0,(vh-r.top)/(vh*.66)));
    const lift=dist*14;
    const rotate=dist*1.15;
    sec.style.transform=`perspective(1900px) translate3d(0,${lift}px,${visible*18}px) rotateX(${rotate}deg) scale(${.985+visible*.015})`;
    sec.style.filter='none';
    sec.style.opacity='1';
    sec.style.clipPath=`polygon(${(1-enter)*1.1}% 0,100% 0,100% 100%,0 100%,0 ${(1-enter)*1.1}%)`;
    sec.style.setProperty('--portal-opacity',String(Math.max(0,1-Math.abs(r.top-vh*.12)/(vh*.38))));
    sec.style.setProperty('--section-shift',`${dist*55}px`);
    sec.style.setProperty('--scan-y',`${Math.max(0,Math.min(100,(1-enter)*110))}%`);
    sec.classList.toggle('module-active',Math.abs(dist)<.43);
  });
  ticking=false
}
window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(cinematicScroll);ticking=true}},{passive:true});cinematicScroll();


// TEJAS OS module layer: crisp scans, decryption text and live navigation telemetry
const moduleNames={about:'IDENTITY_CORE',skills:'SKILL_MATRIX',projects:'PROJECT_ARCHIVE',edits:'CINEMA_VAULT',certificates:'CREDENTIAL_LEDGER',contact:'COMMS_TERMINAL'};
const osHud=document.createElement('div');osHud.className='os-hud';osHud.innerHTML='<span>TEJAS_OS v2.6</span><b id="activeModule">HOME_GATEWAY</b><i>SECURE // LIVE</i>';document.body.appendChild(osHud);
$$('.content-section,.contact-section').forEach((sec,index)=>{const key=sec.id||('module_'+index),label=moduleNames[key]||key.toUpperCase();const scan=document.createElement('div');scan.className='module-scan';scan.innerHTML=`<span>DECRYPTING ${label}</span><i></i>`;sec.prepend(scan);const corners=document.createElement('div');corners.className='module-corners';corners.innerHTML='<i></i><i></i><i></i><i></i>';sec.prepend(corners);sec.dataset.module=label});
const osModuleObserver=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting&&entry.intersectionRatio>.24){const name=entry.target.dataset.module||'HOME_GATEWAY';const active=$('#activeModule');if(active&&active.textContent!==name){active.classList.remove('switching');void active.offsetWidth;active.textContent=name;active.classList.add('switching')}}})},{threshold:[.24,.45,.7]});$$('[data-module]').forEach(el=>osModuleObserver.observe(el));
// brief RGB data-slice on section entry — sharp, never blurred
const sliceObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('data-unlocked');setTimeout(()=>entry.target.classList.add('scan-complete'),900);sliceObserver.unobserve(entry.target)}}),{threshold:.18});$$('.content-section,.contact-section').forEach(el=>sliceObserver.observe(el));

// Magnetic interaction for important controls
$$('.btn,.instagram-cta,.contact-grid a').forEach(el=>{el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;el.style.transform=`translate(${x*.05}px,${y*.08}px)`});el.addEventListener('mouseleave',()=>el.style.transform='')});


// V7 physical project cards, living skill core and editor-reactive motion
$$('.project-card').forEach(card=>{
  card.addEventListener('mousemove',e=>{
    const r=card.getBoundingClientRect(), nx=(e.clientX-r.left)/r.width-.5, ny=(e.clientY-r.top)/r.height-.5;
    card.style.setProperty('--px',`${(nx+.5)*100}%`); card.style.setProperty('--py',`${(ny+.5)*100}%`);
    card.style.transform=`perspective(1100px) rotateX(${-ny*7}deg) rotateY(${nx*9}deg) translateY(-7px) translateZ(22px)`;
  });
  card.addEventListener('mouseleave',()=>card.style.transform='');
});
const skillCore=$('.skill-core');
skillCore?.addEventListener('mousemove',e=>{const r=skillCore.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;skillCore.style.transform=`rotateX(${-y*7}deg) rotateY(${x*8}deg)`});
skillCore?.addEventListener('mouseleave',()=>skillCore.style.transform='');
// Terminal types itself when contact enters
const term=$('.contact-terminal'); if(term){const lines=$$('p',term); lines.forEach(p=>{p.dataset.full=p.textContent;p.textContent=''}); const termObs=new IntersectionObserver(entries=>entries.forEach(en=>{if(!en.isIntersecting)return;let delay=0;lines.forEach(line=>{const text=line.dataset.full;setTimeout(()=>{let i=0;const timer=setInterval(()=>{line.textContent=text.slice(0,++i);if(i>=text.length)clearInterval(timer)},16)},delay);delay+=text.length*16+180});termObs.disconnect()}),{threshold:.35});termObs.observe(term)}

/* ===== TEJAS OS // ORIGIN V8 INTERACTION LAYER ===== */
const announcer=$('.module-announcer strong');
const moduleSections=$$('[data-module]');
const v8ModuleObserver=new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('module-unlocked');
      const name=entry.target.dataset.module||'TEJAS OS';
      if(announcer) announcer.textContent=name;
      const hm=$('#hudModule'); if(hm)hm.textContent=name;
      playTone(340,.045,'sine',.018);
    }
  })
},{threshold:.18,rootMargin:'0px 0px -12%'});
moduleSections.forEach(sec=>v8ModuleObserver.observe(sec));

// Context-aware cursor language
const cursorLabel=$('.cursor-label');
const cursorTargets=[
  ['.project-card','OPEN'],['.certificate-card','VERIFY'],['.edit-card','WATCH'],
  ['a[href*="github"]','CODE'],['a[href*="instagram"]','WATCH'],['.btn','ENTER'],
  ['.terminal-command','CONSOLE'],['.contact-grid a','CONNECT']
];
cursorTargets.forEach(([sel,label])=>$$(`${sel}`).forEach(el=>{
  el.addEventListener('mouseenter',()=>{if(cursorLabel){cursorLabel.textContent=label;cursorLabel.classList.add('active')}});
  el.addEventListener('mouseleave',()=>cursorLabel?.classList.remove('active'));
}));
window.addEventListener('mousemove',e=>{if(cursorLabel){cursorLabel.style.left=e.clientX+'px';cursorLabel.style.top=e.clientY+'px'}});

// Optional synthesized interface sound — no external audio file required
let soundEnabled=false,audioCtx=null;
function ensureAudio(){if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume()}
function playTone(freq=440,duration=.06,type='sine',gain=.012){
  if(!soundEnabled)return; ensureAudio();
  const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(gain,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+duration);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration)
}
const soundToggle=$('#soundToggle');
soundToggle?.addEventListener('click',()=>{soundEnabled=!soundEnabled;ensureAudio();soundToggle.classList.toggle('on',soundEnabled);soundToggle.querySelector('b').textContent=soundEnabled?'SOUND ON':'SOUND OFF';playTone(620,.12,'triangle',.028)});
$$('a,button,.project-card,.certificate-card').forEach(el=>el.addEventListener('mouseenter',()=>playTone(520,.025,'square',.006)));
window.addEventListener('click',e=>{if(e.target.closest('a,button'))playTone(260,.05,'triangle',.014)});

// Subtle physical lighting on important surfaces
$$('.project-card,.certificate-card,.skills-grid article').forEach(card=>{
  card.addEventListener('mousemove',e=>{
    const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    card.style.transform=`perspective(1100px) rotateX(${-y*4.5}deg) rotateY(${x*5.5}deg) translateZ(5px)`;
    card.style.setProperty('--mx',`${(x+.5)*100}%`);card.style.setProperty('--my',`${(y+.5)*100}%`)
  });
  card.addEventListener('mouseleave',()=>card.style.transform='');
});

// Command console
const commandConsole=$('#commandConsole'),consoleOutput=$('#consoleOutput'),consoleForm=$('#consoleForm'),consoleInput=$('#consoleInput');
function openConsole(){commandConsole.hidden=false;document.body.classList.add('modal-open');setTimeout(()=>consoleInput?.focus(),40);playTone(180,.12,'sawtooth',.018)}
function closeConsole(){commandConsole.hidden=true;document.body.classList.remove('modal-open')}
$('#openCommand')?.addEventListener('click',openConsole);$('#closeCommand')?.addEventListener('click',closeConsole);
function out(html,cls=''){const p=document.createElement('p');p.className=cls;p.innerHTML=html;consoleOutput.appendChild(p);consoleOutput.scrollTop=consoleOutput.scrollHeight}
const commands={
  whoami:()=>out('<b>Kumara Tejas Shettigar</b><br>Aspiring AI & Data Scientist × Visual Editor<br>Status: building the future...','success'),
  projects:()=>{out('Opening MISSION DATABASE...','success');closeConsole();document.querySelector('#projects')?.scrollIntoView({behavior:'smooth'})},
  edits:()=>{out('Entering CINEMATIC ARCHIVE...','success');closeConsole();document.querySelector('#edits')?.scrollIntoView({behavior:'smooth'})},
  certificates:()=>{out('Decrypting CREDENTIAL VAULT...','success');closeConsole();document.querySelector('#certificates')?.scrollIntoView({behavior:'smooth'})},
  contact:()=>{out('Establishing COMMUNICATION LINK...','success');closeConsole();document.querySelector('#contact')?.scrollIntoView({behavior:'smooth'})},
  matrix:()=>{document.body.classList.toggle('matrix-overdrive');out(`Matrix overdrive ${document.body.classList.contains('matrix-overdrive')?'ENABLED':'DISABLED'}.`,'success')},
  origin:()=>out('TEJAS OS // ORIGIN V8<br>Coder. Editor. Learner. Builder.','success'),
  help:()=>out('Commands: whoami, projects, edits, certificates, contact, matrix, origin, clear'),
  clear:()=>{consoleOutput.innerHTML=''}
};
consoleForm?.addEventListener('submit',e=>{e.preventDefault();const cmd=consoleInput.value.trim().toLowerCase();if(!cmd)return;out(`<b>visitor@tejas-os:~$</b> ${cmd}`);(commands[cmd]||(()=>out(`Command not found: ${cmd}. Type <b>help</b>.`,'error')))();consoleInput.value='';playTone(760,.035,'square',.01)});

// Easter eggs: T = matrix, Space = hyperspace (only outside inputs), Konami = editor overdrive
let konami=[],photoClicks=0;
window.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea'))return;
  if(e.key.toLowerCase()==='t'){document.body.classList.toggle('matrix-overdrive');playTone(110,.18,'sawtooth',.02)}
  if(e.code==='Space'){e.preventDefault();document.body.classList.add('hyperspace-pulse');playTone(90,.28,'sawtooth',.025);setTimeout(()=>document.body.classList.remove('hyperspace-pulse'),800)}
  konami.push(e.key.toLowerCase());konami=konami.slice(-10);
  if(konami.join(',')==='arrowup,arrowup,arrowdown,arrowdown,arrowleft,arrowright,arrowleft,arrowright,b,a'){
    document.body.classList.add('matrix-overdrive');document.querySelector('#edits')?.scrollIntoView({behavior:'smooth'});playTone(880,.35,'square',.025)
  }
});
photo?.addEventListener('click',()=>{photoClicks++;if(photoClicks>=5){photoClicks=0;const hud=$('#devHud');hud.hidden=!hud.hidden;playTone(980,.16,'square',.02)}});

// Lightweight FPS display for hidden developer mode
let frames=0,lastFps=performance.now();function fpsLoop(now){frames++;if(now-lastFps>1000){const f=$('#fpsValue');if(f)f.textContent=frames;frames=0;lastFps=now}requestAnimationFrame(fpsLoop)}requestAnimationFrame(fpsLoop);

// Hidden developer greeting
console.info('%cTEJAS OS // ORIGIN','font-size:24px;font-weight:800;color:#55ff9b;background:#021008;padding:10px 14px');
console.info('If you are reading this: welcome, fellow developer. Built with curiosity, cinema, code, and a lot of ambition. — Kumara Tejas Shettigar');

/* ===== TEJAS OS // ORIGIN V9: LIVING SYSTEM ===== */
(function(){
  const $v9=(s,c=document)=>c.querySelector(s), $$v9=(s,c=document)=>[...c.querySelectorAll(s)];
  const visitKey='tejas_os_visit_count_v9';
  let visits=Number(localStorage.getItem(visitKey)||0)+1; localStorage.setItem(visitKey,String(visits));
  document.body.classList.toggle('second-visit',visits>1);

  // Dynamic atmosphere by local time
  const h=new Date().getHours();
  const mode=h>=20||h<5?'NIGHT':h<9?'DAWN':'ORIGIN';
  document.body.classList.add(mode==='NIGHT'?'time-night':mode==='DAWN'?'time-dawn':'time-origin');
  const tm=$v9('#timeMode span'); if(tm)tm.textContent=`${mode} MODE`;

  // Visitor handshake shown after the cinematic gateway, without touching the fire intro itself
  const scan=$v9('#visitorScan');
  if(scan){
    const device=/Mobi|Android/i.test(navigator.userAgent)?'MOBILE NODE':'DESKTOP NODE';
    $v9('#visitorDevice').textContent=device;
    $v9('#visitorSession').textContent=visits>1?`RETURN #${visits}`:'FIRST CONTACT';
    $v9('#visitorGreeting').textContent=visits>1?'WELCOME BACK, VISITOR':'NEW SIGNAL DETECTED';
    $v9('#visitorMessage').textContent=visits>1?'TEJAS OS remembers this device. Restoring your creative session.':'Identity accepted. Preparing a personalized coder × editor environment.';
    const show=()=>{
      if(isMobileDevice){ scan.remove(); unlockMobileWebsite(); return; }
      scan.classList.add('active');
      setTimeout(()=>scan.classList.remove('active'),2450);
    };
    window.addEventListener('tejas:intro-complete',show,{once:true});
    // Fallback when prior intro code does not emit the event
    setTimeout(()=>{if(!document.body.classList.contains('intro-active')&&!scan.dataset.shown){scan.dataset.shown='1';show()}},9600);
  }

  // Living neural-network canvas
  const canvas=$v9('#neuralCanvas');
  if(canvas){
    const ctx=canvas.getContext('2d'); let nodes=[],mx=-999,my=-999,dpr=Math.min(devicePixelRatio||1,1.6),raf;
    function resize(){canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr;canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';ctx.setTransform(dpr,0,0,dpr,0,0);const count=Math.min(95,Math.max(34,Math.floor(innerWidth*innerHeight/19000)));nodes=Array.from({length:count},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,vx:(Math.random()-.5)*.22,vy:(Math.random()-.5)*.22,r:Math.random()*1.6+.5,p:Math.random()*6.2}))}
    function draw(t){ctx.clearRect(0,0,innerWidth,innerHeight);for(const n of nodes){n.x+=n.vx;n.y+=n.vy;n.p+=.015;if(n.x<0||n.x>innerWidth)n.vx*=-1;if(n.y<0||n.y>innerHeight)n.vy*=-1;const dx=n.x-mx,dy=n.y-my,d=Math.hypot(dx,dy);if(d<170&&d>1){n.vx+=dx/d*.002;n.vy+=dy/d*.002}}
      for(let i=0;i<nodes.length;i++){const a=nodes[i];for(let j=i+1;j<nodes.length;j++){const b=nodes[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<135){ctx.strokeStyle=`rgba(76,255,139,${(1-d/135)*.11})`;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}ctx.fillStyle=`rgba(106,255,158,${.18+.12*Math.sin(a.p)})`;ctx.beginPath();ctx.arc(a.x,a.y,a.r,0,Math.PI*2);ctx.fill()}
      raf=requestAnimationFrame(draw)}
    addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY},{passive:true});addEventListener('resize',resize);resize();raf=requestAnimationFrame(draw);
  }

  // Rare, delightful shooting stars
  const field=$v9('.shooting-star-field');
  function shoot(){if(!field||document.hidden)return;const star=document.createElement('i');star.className='shooting-star';star.style.left=(-20+Math.random()*35)+'vw';star.style.top=(-10+Math.random()*40)+'vh';field.appendChild(star);setTimeout(()=>star.remove(),1500)}
  setTimeout(shoot,3500);setInterval(()=>{if(Math.random()>.35)shoot()},11000);

  // Live GitHub API with graceful fallback
  const reposBox=$v9('#githubRepos');
  const escape=s=>String(s||'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  async function loadGitHub(){
    if(!reposBox)return;
    try{
      const [uRes,rRes]=await Promise.all([fetch('https://api.github.com/users/Shadowsneaker2008'),fetch('https://api.github.com/users/Shadowsneaker2008/repos?sort=updated&per_page=6')]);
      if(!uRes.ok||!rRes.ok)throw new Error('API unavailable');
      const user=await uRes.json(),repos=(await rRes.json()).filter(r=>!r.fork).slice(0,3);
      $v9('#repoCount').textContent=user.public_repos??'--';$v9('#githubFollowers').textContent=user.followers??'--';$v9('#githubUpdated').textContent='NOW';
      reposBox.innerHTML=repos.map(r=>`<article class="repo-card"><small>${escape(r.language||'REPOSITORY')}</small><h3>${escape(r.name)}</h3><p>${escape(r.description||'A project in the TEJAS OS public code orbit.')}</p><div class="repo-meta"><span>★ ${r.stargazers_count}</span><span>⑂ ${r.forks_count}</span><span>${new Date(r.updated_at).toLocaleDateString(undefined,{month:'short',year:'numeric'})}</span></div><a href="${r.html_url}" target="_blank" rel="noreferrer" aria-label="Open ${escape(r.name)} on GitHub"></a></article>`).join('')||'<article class="repo-card"><small>GITHUB</small><h3>Public code orbit</h3><p>Repositories will appear here automatically as they are published.</p><div class="repo-meta"><span>STATUS ONLINE</span></div></article>';
      $$v9('.repo-card').forEach(card=>card.addEventListener('mousemove',e=>{const r=card.getBoundingClientRect();card.style.setProperty('--mx',`${(e.clientX-r.left)/r.width*100}%`);card.style.setProperty('--my',`${(e.clientY-r.top)/r.height*100}%`)}));
    }catch(err){
      reposBox.innerHTML=`<article class="repo-card"><small>OFFLINE CACHE</small><h3>Student Skill Swap</h3><p>A learning platform prototype connecting students with teachers.</p><div class="repo-meta"><span>WEB</span><span>FEATURED</span></div></article><article class="repo-card"><small>ORIGIN</small><h3>TEJAS OS</h3><p>An interactive portfolio blending code, data and cinematic storytelling.</p><div class="repo-meta"><span>HTML</span><span>CSS</span><span>JS</span></div></article><article class="repo-card"><small>UPLINK PAUSED</small><h3>GitHub signal unavailable</h3><p>Connect to the internet to load the latest public repositories automatically.</p><div class="repo-meta"><span>SAFE FALLBACK</span></div></article>`;
      $v9('#repoCount').textContent='LIVE';$v9('#githubFollowers').textContent='--';$v9('#githubUpdated').textContent='CACHE';
    }
  }
  loadGitHub();

  // Upgrade console history + autocomplete without replacing the existing console
  const input=$v9('#consoleInput');if(input){let history=[],idx=0;const known=['help','whoami','projects','edits','certificates','contact','matrix','origin','github','time','clear'];input.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();const hit=known.find(c=>c.startsWith(input.value.toLowerCase()));if(hit)input.value=hit}else if(e.key==='ArrowUp'){e.preventDefault();if(history.length)input.value=history[Math.max(0,--idx)]||''}else if(e.key==='ArrowDown'){e.preventDefault();if(history.length)input.value=history[Math.min(history.length,++idx)]||''}else if(e.key==='Enter'&&input.value.trim()){history.push(input.value.trim());idx=history.length}})}

  console.info('%cTEJAS OS // ORIGIN V9','font-size:22px;font-weight:800;color:#65ff9f;background:#010704;padding:10px 14px');
})();
(function(){let was=document.body.classList.contains('intro-active');const obs=new MutationObserver(()=>{const now=document.body.classList.contains('intro-active');if(was&&!now){window.dispatchEvent(new CustomEvent('tejas:intro-complete'));obs.disconnect()}was=now});obs.observe(document.body,{attributes:true,attributeFilter:['class']})})();

/* ===== TEJAS OS V10: THE ARCHIVE + END TRANSMISSION ===== */
(function(){
  const archive=document.querySelector('#archiveOS');
  const closeArchive=document.querySelector('#closeArchive');
  const transmission=document.querySelector('#transmissionOverlay');
  const restore=document.querySelector('#restoreSignal');
  function showArchive(){if(!archive)return;archive.hidden=false;archive.setAttribute('aria-hidden','false');document.body.classList.add('modal-open');requestAnimationFrame(()=>archive.classList.add('active'));}
  function hideArchive(){if(!archive)return;archive.classList.remove('active');archive.setAttribute('aria-hidden','true');document.body.classList.remove('modal-open');setTimeout(()=>archive.hidden=true,480)}
  closeArchive?.addEventListener('click',hideArchive);
  archive?.addEventListener('click',e=>{if(e.target===archive)hideArchive()});
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&archive&&!archive.hidden)hideArchive()});

  // Extend existing command console with the hidden second experience.
  const form=document.querySelector('#consoleForm'),input=document.querySelector('#consoleInput'),output=document.querySelector('#consoleOutput');
  function print(html,cls='success'){if(!output)return;const p=document.createElement('p');p.className=cls;p.innerHTML=html;output.appendChild(p);output.scrollTop=output.scrollHeight}
  form?.addEventListener('submit',e=>{
    const raw=input?.value.trim().toLowerCase();
    if(raw==='sudo origin'||raw==='archive'){
      e.preventDefault();e.stopImmediatePropagation();
      print('ROOT ACCESS GRANTED.<br>Opening classified development archive…');
      if(input)input.value='';
      setTimeout(()=>{document.querySelector('#commandConsole').hidden=true;document.body.classList.remove('modal-open');showArchive()},550);
    }
  },true);

  // Secret keyboard shortcut: Shift + O
  window.addEventListener('keydown',e=>{if(e.shiftKey&&e.key.toLowerCase()==='o'&&!e.target.matches('input,textarea'))showArchive()});

  // Cinematic ending triggers only when the visitor truly reaches the bottom and lingers.
  let timer=null,shown=false;
  function checkEnd(){
    const nearBottom=innerHeight+scrollY>=document.documentElement.scrollHeight-18;
    if(nearBottom&&!shown&&!timer){timer=setTimeout(()=>{shown=true;transmission?.classList.add('active');transmission?.setAttribute('aria-hidden','false');document.body.classList.add('ending-triggered')},1500)}
    if(!nearBottom&&timer){clearTimeout(timer);timer=null}
  }
  addEventListener('scroll',checkEnd,{passive:true});
  restore?.addEventListener('click',()=>{transmission?.classList.remove('active');transmission?.setAttribute('aria-hidden','true');document.body.classList.remove('ending-triggered');setTimeout(()=>{shown=false;timer=null},1200)});

  // Browser-tab micro-story.
  let awayTimer;
  document.addEventListener('visibilitychange',()=>{
    clearTimeout(awayTimer);
    if(document.hidden){document.title='👀 Come back to TEJAS OS';awayTimer=setTimeout(()=>{if(document.hidden)document.title='🚀 Mission still running…'},10000)}
    else{document.title='✅ Signal restored';document.body.classList.add('tab-return-flash');setTimeout(()=>{document.title='TEJAS OS // ACTIVE';document.body.classList.remove('tab-return-flash')},1600)}
  });
  console.info('%cSECRET COMMAND','font-size:14px;font-weight:800;color:#62ff9e;background:#020b06;padding:7px 10px','Type "sudo origin" inside the TEJAS OS console.');
})();

/* ===== TEJAS OS V11: EDITOR MODE + VOICE NAVIGATOR ===== */
(function(){
  const body=document.body, toggle=document.querySelector('#editorModeToggle'), curtain=document.querySelector('#editorCurtain');
  const guide=document.querySelector('#tejasGuide'),voiceOrb=document.querySelector('#voiceOrb'),closeGuide=document.querySelector('#closeGuide'),listenBtn=document.querySelector('#listenBtn'),status=document.querySelector('#guideStatus');
  const prefersReduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function transitionMode(next){
    if(prefersReduced){body.classList.toggle('editor-mode',next);return}
    curtain?.classList.remove('exit');curtain?.classList.add('active');
    setTimeout(()=>{body.classList.toggle('editor-mode',next);toggle?.setAttribute('aria-pressed',String(next));toggle?.querySelector('b')&&(toggle.querySelector('b').textContent=next?'ORIGIN MODE':'EDITOR MODE');},420);
    setTimeout(()=>{curtain?.classList.add('exit');setTimeout(()=>curtain?.classList.remove('active','exit'),500)},900);
    localStorage.setItem('tejas-mode',next?'editor':'origin');
  }
  if(localStorage.getItem('tejas-mode')==='editor'){body.classList.add('editor-mode');toggle?.setAttribute('aria-pressed','true');if(toggle?.querySelector('b'))toggle.querySelector('b').textContent='ORIGIN MODE'}
  toggle?.addEventListener('click',()=>transitionMode(!body.classList.contains('editor-mode')));
  addEventListener('keydown',e=>{if(e.key.toLowerCase()==='e'&&!e.target.matches('input,textarea'))transitionMode(!body.classList.contains('editor-mode'))});

  function openGuide(){guide.hidden=false;guide.setAttribute('aria-hidden','false');body.classList.add('modal-open');requestAnimationFrame(()=>guide.classList.add('active'))}
  function close(){guide.classList.remove('active');guide.setAttribute('aria-hidden','true');body.classList.remove('modal-open');setTimeout(()=>guide.hidden=true,320)}
  voiceOrb?.addEventListener('click',openGuide);closeGuide?.addEventListener('click',close);guide?.addEventListener('click',e=>{if(e.target===guide)close()});
  const destinations={home:'#home',about:'#about',projects:'#projects',edits:'#edits',certificates:'#certificates',contact:'#contact',github:'#github',skills:'#skills'};
  function navigate(dest){const sel=destinations[dest];if(!sel)return;status.textContent=`Opening ${dest.toUpperCase()} module…`;setTimeout(()=>{close();document.querySelector(sel)?.scrollIntoView({behavior:'smooth',block:'start'})},420)}
  document.querySelectorAll('[data-guide]').forEach(btn=>btn.addEventListener('click',()=>navigate(btn.dataset.guide)));
  function parseCommand(text){const t=text.toLowerCase();status.textContent=`Heard: “${text}”`;if(/project/.test(t))navigate('projects');else if(/edit|cinema|reel/.test(t))navigate('edits');else if(/certificate|credential/.test(t))navigate('certificates');else if(/contact|connect|email/.test(t))navigate('contact');else if(/about|who is|profile/.test(t))navigate('about');else if(/github|code/.test(t))navigate('github');else if(/skill/.test(t))navigate('skills');else if(/home|start/.test(t))navigate('home');else if(/editor mode/.test(t)){transitionMode(true);status.textContent='Editor Mode activated.'}else if(/origin mode/.test(t)){transitionMode(false);status.textContent='Origin Mode restored.'}else status.textContent='Command not recognized. Try “show projects” or “open edits”.'}
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let recognition;
  if(SR){recognition=new SR();recognition.lang='en-IN';recognition.interimResults=false;recognition.maxAlternatives=1;recognition.onstart=()=>{listenBtn?.classList.add('listening');voiceOrb?.classList.add('listening');status.textContent='Listening…'};recognition.onend=()=>{listenBtn?.classList.remove('listening');voiceOrb?.classList.remove('listening')};recognition.onerror=()=>{status.textContent='Voice input unavailable. Use the quick commands below.'};recognition.onresult=e=>parseCommand(e.results[0][0].transcript);listenBtn?.addEventListener('click',()=>{try{recognition.start()}catch{}})}else{listenBtn?.addEventListener('click',()=>status.textContent='This browser does not support voice recognition. Quick navigation still works.');}
  console.info('%cTEJAS OS // ORIGIN V11','font-size:22px;font-weight:800;color:#ff67b5;background:#080108;padding:10px 14px');
})();

// V12 lightweight Earth engine — canvas only, no Three.js/WebGL dependency
(()=>{
  const canvas=document.querySelector('#earthCanvas'); if(!canvas)return;
  const ctx=canvas.getContext('2d',{alpha:true});
  const consoleEl=document.querySelector('#earthConsole'), nodeEl=document.querySelector('#earthNode'), coordsEl=document.querySelector('#earthCoords'), signalEl=document.querySelector('#earthSignal'), marker=document.querySelector('#earthMarkerLabel'), launch=document.querySelector('#earthLaunch');
  const route=[...document.querySelectorAll('.earth-route button')];
  const stages=[
    {name:'EARTH',coords:'GLOBAL ORBIT / 12,742 KM',signal:'SEARCHING',zoom:1,lon:0,lat:12},
    {name:'INDIA',coords:'20.5937° N / 78.9629° E',signal:'COUNTRY LOCK',zoom:1.42,lon:79,lat:21},
    {name:'KARNATAKA',coords:'15.3173° N / 75.7139° E',signal:'STATE LOCK',zoom:1.9,lon:76,lat:15},
    {name:'MANGALURU',coords:'12.9141° N / 74.8560° E',signal:'ORIGIN FOUND',zoom:2.45,lon:75,lat:13},
    {name:'AIET',coords:'MIJAR / MOODBIDRI / KARNATAKA',signal:'BASE VERIFIED',zoom:2.9,lon:75,lat:13}
  ];
  let stage=0,targetStage=0,rotation=-.6,targetRotation=-.6,zoom=1,targetZoom=1,tilt=.18,animFrame,runTimers=[];
  const dots=[]; for(let i=0;i<820;i++){const u=Math.random(),v=Math.random();dots.push({lat:Math.asin(2*u-1),lon:2*Math.PI*v-Math.PI,size:.45+Math.random()*1.15,bright:Math.random()});}
  // pseudo-continent clusters for a recognisable, futuristic globe texture
  const clusters=[[-100,42,34,22],[-60,-15,22,35],[15,6,24,31],[58,45,60,25],[105,15,42,30],[135,-26,19,13],[-42,72,14,9]];
  function landWeight(lon,lat){let w=0;for(const [x,y,rx,ry] of clusters){let dx=Math.abs((((lon-x)+540)%360)-180)/rx,dy=(lat-y)/ry;w=Math.max(w,1-(dx*dx+dy*dy));}return w;}
  function project(lat,lon,r,cx,cy){const l=lon+rotation;const x=Math.cos(lat)*Math.sin(l),y=Math.sin(lat)*Math.cos(tilt)-Math.cos(lat)*Math.cos(l)*Math.sin(tilt),z=Math.sin(lat)*Math.sin(tilt)+Math.cos(lat)*Math.cos(l)*Math.cos(tilt);return{x:cx+x*r,y:cy-y*r,z};}
  function resize(){const box=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio,PERF.dpr);canvas.width=Math.max(1,box.width*dpr);canvas.height=Math.max(1,box.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
  let earthLast=0;function draw(now=0){const minDelta=1000/PERF.earthFps;if(window.__tejasPerformance.hidden||now-earthLast<minDelta){animFrame=requestAnimationFrame(draw);return;}earthLast=now;const w=canvas.clientWidth,h=canvas.clientHeight,cx=w/2,cy=h/2,r=Math.min(w,h)*.315*zoom;ctx.clearRect(0,0,w,h);
    rotation+=(targetRotation-rotation)*.055;zoom+=(targetZoom-zoom)*.065; if(stage===0&&targetStage===0)targetRotation+=.0009;
    const aura=ctx.createRadialGradient(cx-r*.35,cy-r*.35,r*.08,cx,cy,r*1.35);aura.addColorStop(0,'rgba(44,255,113,.14)');aura.addColorStop(.55,'rgba(0,174,255,.05)');aura.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=aura;ctx.beginPath();ctx.arc(cx,cy,r*1.38,0,Math.PI*2);ctx.fill();
    const ocean=ctx.createRadialGradient(cx-r*.38,cy-r*.42,r*.04,cx,cy,r);ocean.addColorStop(0,'rgba(35,92,90,.82)');ocean.addColorStop(.58,'rgba(3,24,28,.96)');ocean.addColorStop(1,'rgba(0,8,9,.99)');ctx.fillStyle=ocean;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
    for(const d of dots){const latDeg=d.lat*180/Math.PI,lonDeg=d.lon*180/Math.PI;const land=landWeight(lonDeg,latDeg);if(land<.12&&d.bright<.76)continue;const p=project(d.lat,d.lon,r,cx,cy);if(p.z<.02)continue;const alpha=(.15+Math.max(0,land)*.72)*p.z;ctx.fillStyle=land>.18?`rgba(72,255,126,${alpha})`:`rgba(0,211,255,${alpha*.48})`;ctx.beginPath();ctx.arc(p.x,p.y,d.size*(.45+p.z*.72),0,Math.PI*2);ctx.fill();}
    // latitude/longitude HUD lines
    ctx.strokeStyle='rgba(79,255,132,.075)';ctx.lineWidth=.7;for(let la=-60;la<=60;la+=30){ctx.beginPath();for(let lo=-180;lo<=180;lo+=3){const p=project(la*Math.PI/180,lo*Math.PI/180,r,cx,cy);if(p.z>0){if(lo===-180)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y)}}ctx.stroke();}
    ctx.restore();
    const rim=ctx.createRadialGradient(cx,cy,r*.78,cx,cy,r*1.05);rim.addColorStop(0,'rgba(0,0,0,0)');rim.addColorStop(.86,'rgba(57,255,122,.02)');rim.addColorStop(1,'rgba(82,255,141,.34)');ctx.fillStyle=rim;ctx.beginPath();ctx.arc(cx,cy,r*1.045,0,Math.PI*2);ctx.fill();
    // Mangaluru/AIET locator pulse when zoomed in
    if(targetStage>=3){const st=stages[targetStage],loc=project(st.lat*Math.PI/180,st.lon*Math.PI/180,r,cx,cy);if(loc.z>0){const pulse=8+Math.sin(performance.now()/220)*4;ctx.strokeStyle='rgba(105,255,146,.9)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(loc.x,loc.y,pulse,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#8affaa';ctx.beginPath();ctx.arc(loc.x,loc.y,3,0,Math.PI*2);ctx.fill();marker.style.left=(loc.x/w*100)+'%';marker.style.top=(loc.y/h*100)+'%';}}
    animFrame=requestAnimationFrame(draw);
  }
  function setStage(i,auto=false){targetStage=i;stage=i;const st=stages[i];targetZoom=st.zoom;targetRotation=-st.lon*Math.PI/180;nodeEl.textContent=st.name;coordsEl.textContent=st.coords;signalEl.textContent=st.signal;route.forEach((b,j)=>b.classList.toggle('active',j===i));marker.classList.toggle('visible',i>=3);consoleEl.classList.remove('arriving');void consoleEl.offsetWidth;consoleEl.classList.add('arriving');consoleEl.classList.toggle('locked',i>=3);if(auto&&i===4){launch.classList.remove('running');launch.innerHTML='<span>✓</span> ARRIVAL COMPLETE';}}
  route.forEach((b,i)=>b.addEventListener('click',()=>{runTimers.forEach(clearTimeout);runTimers=[];setStage(i)}));
  launch?.addEventListener('click',()=>{runTimers.forEach(clearTimeout);launch.classList.add('running');launch.innerHTML='<span>◉</span> TRACKING ORIGIN SIGNAL';stages.forEach((_,i)=>runTimers.push(setTimeout(()=>setStage(i,true),i*1050)));});
  window.addEventListener('resize',resize);new ResizeObserver(resize).observe(canvas);resize();draw();setStage(0);
})();

/* =========================================================
   V12.1 — reliable section navigation + active module state
   ========================================================= */
(() => {
  const header = document.querySelector('.site-header');
  const links = [...document.querySelectorAll('.nav-links a[href^="#"], .brand[href^="#"], a.scroll-cue[href^="#"], .hero-actions a[href^="#"], footer a[href^="#"]')];
  const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];

  function goToSection(hash) {
    const target = document.querySelector(hash);
    if (!target) return;
    const headerHeight = header?.getBoundingClientRect().height || 78;
    const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 18;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }

  links.forEach(link => {
    link.addEventListener('click', event => {
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      event.stopPropagation();
      goToSection(hash);
      history.replaceState(null, '', hash);
      document.querySelector('.nav-links')?.classList.remove('open');
      document.querySelector('.menu-toggle')?.setAttribute('aria-expanded', 'false');
    }, { capture: true });
  });

  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const observer = new IntersectionObserver(entries => {
    const visible = entries
      .filter(entry => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    navLinks.forEach(link => {
      const active = link.getAttribute('href') === `#${visible.target.id}`;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }, { rootMargin: '-22% 0px -58% 0px', threshold: [0.01, 0.2, 0.5] });

  sections.forEach(section => observer.observe(section));
})();


/* =========================================================
   V13 — adaptive performance controls + automatic stability
   ========================================================= */
(() => {
  const toggle=document.querySelector('#performanceToggle');
  const panel=document.querySelector('#performancePanel');
  const close=document.querySelector('#closePerformance');
  function open(){panel.hidden=false;panel.setAttribute('aria-hidden','false');requestAnimationFrame(()=>panel.classList.add('active'));}
  function shut(){panel.classList.remove('active');setTimeout(()=>{panel.hidden=true;panel.setAttribute('aria-hidden','true')},220);}
  toggle?.addEventListener('click',open);close?.addEventListener('click',shut);panel?.addEventListener('click',e=>{if(e.target===panel)shut()});
  document.querySelectorAll('[data-performance]').forEach(btn=>btn.addEventListener('click',()=>{applyPerformanceProfile(btn.dataset.performance,'USER SELECTED');shut();}));
  applyPerformanceProfile(requestedPerformance,requestedPerformance==='auto'?'ADAPTIVE DEVICE PROFILE':'SAVED USER PROFILE');

  // Quietly step down only when AUTO mode detects sustained low FPS. Never changes a manual choice.
  let frames=0,last=performance.now(),badWindows=0;
  function monitor(now){
    frames++;
    if(now-last>=2000){
      const fps=frames*1000/(now-last);frames=0;last=now;
      if(requestedPerformance==='auto'&&fps<27){badWindows++;}else badWindows=Math.max(0,badWindows-1);
      if(requestedPerformance==='auto'&&badWindows>=2&&activePerformance!=='battery'){
        activePerformance=activePerformance==='ultra'?'balanced':'battery';PERF=perfConfig[activePerformance];
        document.documentElement.dataset.performance=activePerformance;document.body.dataset.performance=activePerformance;
        const readout=document.querySelector('#performanceReadout'),why=document.querySelector('#performanceReason');
        if(readout)readout.textContent=activePerformance.toUpperCase();if(why)why.textContent='AUTO STABILITY ADJUSTMENT';badWindows=0;
        window.dispatchEvent(new CustomEvent('tejas:performance-change',{detail:{profile:activePerformance}}));
      }
    }
    requestAnimationFrame(monitor);
  }
  requestAnimationFrame(monitor);
})();


/* =========================================================
   V13.1 — FINAL INTERACTION WATCHDOG
   ========================================================= */
(() => {
  const removeIntroBlockers = () => {
    if (document.body.classList.contains('intro-active')) return;
    document.querySelectorAll('.preloader,.welcome-screen,.space-gateway').forEach(el => {
      el.style.pointerEvents = 'none';
      el.style.visibility = 'hidden';
      el.style.display = 'none';
      el.setAttribute('aria-hidden','true');
    });
  };

  window.addEventListener('tejas:intro-complete', removeIntroBlockers);
  window.addEventListener('pageshow', removeIntroBlockers);
  setTimeout(removeIntroBlockers, 6500);

  // Reliable hero actions, independent of decorative transforms.
  const explore = document.querySelector('.hero-actions a[href="#projects"]');
  explore?.addEventListener('click', event => {
    event.preventDefault();
    document.querySelector('#projects')?.scrollIntoView({behavior:'smooth',block:'start'});
  });

  const resume = document.querySelector('.hero-actions a[href*="tejas-resume"]');
  resume?.addEventListener('click', event => {
    event.preventDefault();
    window.open('assets/resume/tejas-resume.jpg','_blank','noopener,noreferrer');
  });

  // Direct editor-mode fallback in case another script listener is interrupted.
  const editorButton = document.querySelector('#editorModeToggle');
  editorButton?.addEventListener('click', event => {
    event.stopPropagation();
    const next = !document.body.classList.contains('editor-mode');
    document.body.classList.toggle('editor-mode', next);
    editorButton.setAttribute('aria-pressed', String(next));
    const label = editorButton.querySelector('b');
    if (label) label.textContent = next ? 'ORIGIN MODE' : 'EDITOR MODE';
    try { localStorage.setItem('tejas-mode', next ? 'editor' : 'origin'); } catch (_e) {}
  }, {capture:true});
})();


/* V13.2 MOBILE ACCESS GUARANTEE
   Mobile browsers may throttle transition timers or restore cached overlay state.
   Re-assert the unlocked application state after intro completion and page restore. */
if(isMobileDevice){
  window.addEventListener('tejas:intro-complete',()=>{
    unlockMobileWebsite();
    setTimeout(unlockMobileWebsite,250);
    setTimeout(unlockMobileWebsite,1000);
  });
  window.addEventListener('pageshow',()=>setTimeout(unlockMobileWebsite,80));
  setTimeout(()=>{
    if(!document.body.classList.contains('intro-active')) unlockMobileWebsite();
  },6500);
}
