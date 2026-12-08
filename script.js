'use strict';
const menuToggle=document.querySelector('.menu-toggle');
const navigation=document.querySelector('#navigation');
function closeMenu(){menuToggle.setAttribute('aria-expanded','false');navigation.classList.remove('open')}
menuToggle.addEventListener('click',()=>{const open=menuToggle.getAttribute('aria-expanded')!=='true';menuToggle.setAttribute('aria-expanded',String(open));navigation.classList.toggle('open',open)});
navigation.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&navigation.classList.contains('open')){closeMenu();menuToggle.focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('.nav-wrap'))closeMenu()});
const navLinks=[...navigation.querySelectorAll('a')];
const sections=[...document.querySelectorAll('main section[id]')];
const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){navLinks.forEach(link=>{const active=link.getAttribute('href')==='#'+entry.target.id;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')})}}},{rootMargin:'-15% 0px -60% 0px'});
sections.forEach(section=>observer.observe(section));
const filters=[...document.querySelectorAll('.filter')];
const publications=[...document.querySelectorAll('.publication')];
filters.forEach(button=>button.addEventListener('click',()=>{filters.forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});let count=0;publications.forEach(p=>{p.hidden=button.dataset.filter!=='all'&&p.dataset.type!==button.dataset.filter;if(!p.hidden)count++});document.querySelector('#publication-count').textContent=count+' selected '+(count===1?'work':'works')}));
let toastTimer;
function showToast(message){const toast=document.querySelector('#toast');toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2600)}
document.querySelectorAll('.copy-citation').forEach(button=>button.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(button.dataset.citation);showToast('Citation copied')}catch{const text=document.createElement('textarea');text.value=button.dataset.citation;text.style.position='fixed';text.style.opacity='0';document.body.append(text);text.select();const copied=document.execCommand('copy');text.remove();showToast(copied?'Citation copied':'Copy unavailable. Please use the article’s citation tools.')}}));
document.querySelector('#year').textContent=new Date().getFullYear();

// An original, illustrative walking figure. No recorded gait or patient data are used.
const canvas=document.querySelector('#movement');
const ctx=canvas.getContext('2d');
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let paused=reducedMotion.matches,visible=true,phase=.8,last=0,raf=0,w=0,h=0;
const motionButton=document.querySelector('#motion-toggle');
function updateMotionLabel(){motionButton.textContent=paused?'Play motion':'Pause motion';motionButton.setAttribute('aria-pressed',String(paused))}
updateMotionLabel();
motionButton.addEventListener('click',()=>{paused=!paused;updateMotionLabel();last=0;requestFrame()});
reducedMotion.addEventListener('change',e=>{paused=e.matches;updateMotionLabel();last=0;requestFrame()});
const rng=(()=>{let seed=5497;return()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646}})();
const particles=Array.from({length:1400},()=>({along:rng(),angle:rng()*Math.PI*2,radius:Math.sqrt(rng()),jitter:rng(),size:.5+rng()*.8}));
function pose(t){const s=Math.sin(t),c=Math.cos(t);const bob=Math.cos(t*2)*.025;return{head:[.03,-1.52+bob,.03],neck:[.02,-1.3+bob,0],chest:[.01,-1.03+bob,0],hip:[0,-.61+bob,0],shoulderL:[-.17,-1.2+bob,-.08],elbowL:[-.19+s*.19,-.91+bob,-.12],handL:[-.17+s*.31,-.67+bob,-.1],shoulderR:[.19,-1.2+bob,.08],elbowR:[.2-s*.19,-.91+bob,.12],handR:[.2-s*.31,-.67+bob,.1],hipL:[-.1,-.61+bob,-.045],kneeL:[-.1-s*.24,-.26-Math.max(c,0)*.07,-.045],ankleL:[-.1-s*.4,.07-Math.max(c,0)*.16,-.045],toeL:[.06-s*.4,.1-Math.max(c,0)*.16,-.015],hipR:[.1,-.61+bob,.045],kneeR:[.1+s*.24,-.26-Math.max(-c,0)*.07,.045],ankleR:[.1+s*.4,.07-Math.max(-c,0)*.16,.045],toeR:[.26+s*.4,.1-Math.max(-c,0)*.16,.075]}}
function point(p){const scale=Math.min(w*.38,h*.45);return[w*.49+(p[0]*.89+p[2]*.65)*scale,h*.82+p[1]*scale-p[2]*scale*.15]}
function line(a,b,alpha=.15,color='155,208,186'){const p=point(a),q=point(b);ctx.strokeStyle=`rgba(${color},${alpha})`;ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.stroke()}
function draw(){if(!ctx||!w||!h)return;ctx.clearRect(0,0,w,h);const scale=Math.min(w*.38,h*.45);const floorY=h*.86;
  // Ground plane and a restrained coordinate field.
  ctx.lineWidth=.65;for(let i=0;i<7;i++){const ry=16+i*12;ctx.strokeStyle=`rgba(125,173,150,${.12-i*.011})`;ctx.beginPath();ctx.ellipse(w*.5,floorY,w*(.12+i*.045),ry,0,0,Math.PI*2);ctx.stroke()}
  ctx.strokeStyle='rgba(139,182,161,.09)';for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(w*.5+i*30,floorY-54);ctx.lineTo(w*.5+i*68,floorY+65);ctx.stroke()}
  const joints=pose(phase);const segments=[['neck','chest',.16],['chest','hip',.135],['shoulderL','shoulderR',.065],['shoulderL','elbowL',.06],['elbowL','handL',.045],['shoulderR','elbowR',.06],['elbowR','handR',.045],['hipL','kneeL',.075],['kneeL','ankleL',.05],['ankleL','toeL',.045],['hipR','kneeR',.075],['kneeR','ankleR',.05],['ankleR','toeR',.045]];
  // Quiet trajectories suggest continuity, rather than a measured signal.
  ['handL','ankleR','ankleL'].forEach((name,index)=>{ctx.beginPath();for(let n=0;n<70;n++){const p=point(pose(phase-n*.035)[name]);p[0]-=n*.52;p[1]+=index===0?0:n*.04;if(n===0)ctx.moveTo(...p);else ctx.lineTo(...p)}ctx.strokeStyle=index===0?'rgba(135,175,183,.23)':'rgba(154,212,179,.3)';ctx.lineWidth=.8;ctx.stroke()});
  segments.forEach(([a,b])=>line(joints[a],joints[b],.12));
  for(let i=0;i<particles.length;i++){const p=particles[i];let pos,lower=false;if(i<170){const ang=p.angle,phi=Math.acos(2*p.along-1);const r=.113*(.78+.22*p.radius);pos=[joints.head[0]+Math.sin(phi)*Math.cos(ang)*r,joints.head[1]+Math.cos(phi)*r*1.2,joints.head[2]+Math.sin(phi)*Math.sin(ang)*r]}else{const index=(i-170)%segments.length;const[a,b,r]=segments[index];const A=joints[a],B=joints[b];const dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy)||1;const rr=r*p.radius*(.7+.3*Math.sin(p.along*Math.PI));pos=[A[0]+dx*p.along-dy/len*Math.cos(p.angle)*rr,A[1]+dy*p.along+dx/len*Math.cos(p.angle)*rr,A[2]+(B[2]-A[2])*p.along+Math.sin(p.angle)*rr];lower=index>6}const xy=point(pos);const opacity=.2+p.jitter*.65;ctx.fillStyle=lower?`rgba(156,216,179,${opacity})`:`rgba(154,190,198,${opacity*.85})`;ctx.beginPath();ctx.arc(xy[0],xy[1],p.size*(scale/210),0,Math.PI*2);ctx.fill()}
  // Fine registration marks frame the illustration without implying measurements.
  ctx.strokeStyle='rgba(139,181,160,.28)';ctx.lineWidth=.8;[[w*.12,h*.2],[w*.87,h*.2],[w*.12,h*.78],[w*.87,h*.78]].forEach(([x,y])=>{ctx.beginPath();ctx.moveTo(x-4,y);ctx.lineTo(x+4,y);ctx.moveTo(x,y-4);ctx.lineTo(x,y+4);ctx.stroke()});
}
function frame(now){raf=0;if(!paused&&visible&&!document.hidden){if(last)phase+=Math.min(now-last,50)*.0017;last=now;draw();requestFrame()}else{last=0;draw()}}
function requestFrame(){if(!raf)raf=requestAnimationFrame(frame)}
new ResizeObserver(()=>{const rect=canvas.getBoundingClientRect();w=rect.width;h=rect.height;const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);if(ctx)ctx.setTransform(dpr,0,0,dpr,0,0);draw();requestFrame()}).observe(canvas);
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=0;if(visible)requestFrame()},{threshold:0}).observe(canvas);
document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)requestFrame()});
