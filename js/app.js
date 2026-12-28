// photos: show the scene only when there are some
const gallery=document.querySelector('#gallery');
if(PHOTOS.length)PHOTOS.forEach(p=>{const fig=document.createElement('figure'),img=new Image(),cap=document.createElement('figcaption');img.src=p.src;img.alt=p.caption||'Our photo';cap.textContent=p.caption||'';fig.append(img,cap);gallery.append(fig)});
else document.querySelector('#photos').remove();

const $=s=>document.querySelector(s), scenes=[...document.querySelectorAll('.scene')];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sky=$('#sky'), g=sky.getContext('2d'), fx=$('#fx'), f=fx.getContext('2d');
const COL=['#ff6fb5','#ffc2dd','#d7b3ff','#b56bff','#ffffff'], pick=()=>COL[Math.random()*COL.length|0];
let W,H,cur=0,sparks=[];
const stars=Array.from({length:110},()=>({x:Math.random(),y:Math.random(),r:Math.random()*1.4+.3,t:Math.random()*6}));
const dots=Array.from({length:900},()=>({x:Math.random()*400,y:Math.random()*800,vx:0,vy:0,tx:null,ty:null,c:pick(),t:Math.random()*6}));

// turn a word or symbol into target points for the lights
function shape(name){
  const o=document.createElement('canvas');o.width=W;o.height=H;const c=o.getContext('2d',{willReadFrequently:true});
  const cx=W/2, cy=H*(name==='heart'&&cur===scenes.length-2?.3:.28), R=Math.min(W,H)*.32;
  c.fillStyle='#fff';
  if(name==='heart'){const s=R/17;c.beginPath();for(let a=0;a<6.29;a+=.05){const x=16*Math.sin(a)**3,y=13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a);c.lineTo(cx+x*s,cy-y*s)}c.fill()}
  else if(name==='moon'){c.beginPath();c.arc(cx,cy,R*.8,0,7);c.fill();c.globalCompositeOperation='destination-out';c.beginPath();c.arc(cx+R*.4,cy-R*.22,R*.7,0,7);c.fill()}
  else{const L=name.split('|');let s=100;c.font=`700 ${s}px 'Dancing Script',cursive`;const wide=Math.max(...L.map(t=>c.measureText(t).width));s=Math.min(s*W*.86/wide,H*.17);c.font=`700 ${s}px 'Dancing Script',cursive`;c.textAlign='center';c.textBaseline='middle';L.forEach((t,i)=>c.fillText(t,cx,cy+(i-(L.length-1)/2)*s*.95))}
  const d=c.getImageData(0,0,W,H).data,pts=[];let gap=3;
  for(let y=0;y<H;y+=gap)for(let x=0;x<W;x+=gap)if(d[(y*W+x)*4+3]>128)pts.push([x,y]);
  for(let i=pts.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[pts[i],pts[j]]=[pts[j],pts[i]]}
  return pts;
}
function form(name){
  const pts=name?shape(name):[];
  dots.forEach((d,i)=>{if(i<pts.length){[d.tx,d.ty]=pts[i];if(calm){d.x=d.tx;d.y=d.ty}}else d.tx=d.ty=null});
}
function size(){const r=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;[[sky,g],[fx,f]].forEach(([c,x])=>{c.width=W*r;c.height=H*r;x.setTransform(r,0,0,r,0,0)})}
function heart(x,y,s){f.beginPath();f.moveTo(x,y+s*.45);f.bezierCurveTo(x-s,y-s*.15,x-s*.45,y-s*.8,x,y-s*.3);f.bezierCurveTo(x+s*.45,y-s*.8,x+s,y-s*.15,x,y+s*.45);f.fill()}
function loop(){
  const bg=g.createRadialGradient(W/2,H*.3,0,W/2,H*.3,H*.9);bg.addColorStop(0,'#5a1d80');bg.addColorStop(.55,'#2b0a47');bg.addColorStop(1,'#12031d');
  g.fillStyle=bg;g.fillRect(0,0,W,H);
  g.fillStyle='#fff';stars.forEach(s=>{s.t+=.02;g.globalAlpha=.25+.3*Math.sin(s.t);g.beginPath();g.arc(s.x*W,s.y*H,s.r,0,7);g.fill()});
  dots.forEach((d,i)=>{d.t+=.025;const free=d.tx===null;
    if(free){d.vx+=(Math.random()-.5)*.06;d.vy+=(Math.random()-.5)*.06-.004;d.vx*=.97;d.vy*=.97;if(d.y<-5)d.y=H;if(d.x<0)d.x=W;if(d.x>W)d.x=0}
    else{d.vx=(d.vx+(d.tx-d.x)*.012)*.88;d.vy=(d.vy+(d.ty-d.y)*.012)*.88}
    d.x+=d.vx;d.y+=d.vy;if(free&&i%5)return;
    g.globalAlpha=free?.35:.8+.2*Math.sin(d.t*3);g.fillStyle=d.c;const z=free?2:2.6;g.fillRect(d.x+Math.sin(d.t)*.8,d.y,z,z)});
  g.globalAlpha=1;
  f.clearRect(0,0,W,H);
  sparks=sparks.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.07;p.vx*=.985;p.life-=.01;f.globalAlpha=Math.max(p.life,0);f.fillStyle=p.c;heart(p.x,p.y,p.s);return p.life>0});
  requestAnimationFrame(loop);
}
function burst(x,y,n){if(calm)return;for(let i=0;i<n;i++){const a=Math.random()*6.283,v=1+Math.random()*7;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,s:5+Math.random()*10,life:1,c:pick()})}}

// original melody: soft keys, warm bass, gentle echo
let ac,out,next=0,step=0,muted=false;
const CH=[[57,64,69,72,76],[53,60,65,69,72],[60,64,67,72,76],[55,62,67,71,74]];
function note(m,t,len,vol,type){const o=ac.createOscillator(),v=ac.createGain();o.type=type||'sine';o.frequency.value=440*2**((m-69)/12);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(vol,t+.02);v.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(v).connect(out);o.start(t);o.stop(t+len+.05)}
function sched(){while(next<ac.currentTime+1){const c=CH[(step/8|0)%4],i=step%8;if(!i){note(c[0]-12,next,3.8,.13);note(c[1],next,3.6,.035,'triangle');note(c[2],next,3.6,.03,'triangle')}note(c[[1,2,3,4,3,2,3,2][i]]+12,next,1.8,.065);step++;next+=.42}}
function music(){if(ac)return;try{ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.connect(ac.destination);const d=ac.createDelay(),fb=ac.createGain();d.delayTime.value=.31;fb.gain.value=.3;out.connect(d);d.connect(fb).connect(d);fb.connect(ac.destination);ac.resume();next=ac.currentTime+.1;sched();setInterval(sched,300);$('#mute').hidden=false}catch(e){}}
$('#mute').onclick=()=>{muted=!muted;muted?ac.suspend():ac.resume();$('#mute').textContent=muted?'Music off':'Music on ♪'};
document.addEventListener('visibilitychange',()=>{if(ac&&!muted)document.hidden?ac.suspend():ac.resume()});

// the letter writes itself
let typing;
function type(){const el=$('#paper');let n=0;clearInterval(typing);
  const draw=()=>{el.textContent=LETTER.slice(0,n);const s=document.createElement('span');s.textContent=LETTER.slice(n);el.append(s);el.style.whiteSpace='pre-wrap'};
  if(calm)n=LETTER.length;draw();
  typing=setInterval(()=>{n++;draw();if(n>=LETTER.length)clearInterval(typing)},42);
  el.onclick=()=>{n=LETTER.length;draw();clearInterval(typing)};
}

function go(i){
  scenes[cur].classList.remove('on');cur=i;const s=scenes[i];s.classList.add('on');s.scrollTop=0;
  form(s.dataset.shape);if(s.querySelector('#paper'))type();
}
$('#env').onclick=()=>{music();burst(W/2,H/2,100);go(1)};
document.querySelectorAll('.next').forEach(b=>b.onclick=()=>go(cur+1));

let n=0;const jar=$('#jar');
jar.onclick=()=>{$('#slip').textContent=NOTES[n%NOTES.length];n++;jar.classList.remove('shake');void jar.offsetWidth;jar.classList.add('shake');const r=jar.getBoundingClientRect();burst(r.left+r.width/2,r.top,16);if(n>=3)jar.parentNode.querySelector('.next').hidden=false};

const hold=$('#hold');let p=0,down=false,done=false,raf;
function fill(){p=Math.max(0,Math.min(100,p+(down?.9:-2)));hold.style.setProperty('--p',p+'%');
  if(p>=100&&!done){done=true;finale();return}
  if(down||p>0)raf=requestAnimationFrame(fill)}
function finale(){navigator.vibrate&&navigator.vibrate([90,60,90,60,250]);go(cur+1);
  [0,300,650,1000,1500,2100,2800].forEach(t=>setTimeout(()=>burst(W*(.15+Math.random()*.7),H*(.12+Math.random()*.4),60),t))}
function press(){if(done)return;down=true;cancelAnimationFrame(raf);fill()}
function release(){if(!down)return;down=false;cancelAnimationFrame(raf);if(!done)fill()}
hold.addEventListener('pointerdown',press);['pointerup','pointercancel','pointerleave'].forEach(e=>hold.addEventListener(e,release));
hold.addEventListener('contextmenu',e=>e.preventDefault());
hold.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();press()}});hold.addEventListener('keyup',release);

$('#again').onclick=()=>{p=0;done=down=false;n=0;hold.style.setProperty('--p','0%');$('#slip').textContent='Tap the jar to pull out a note.';jar.parentNode.querySelector('.next').hidden=true;go(1)};
addEventListener('pointerdown',e=>{if(!e.target.closest('button,a'))burst(e.clientX,e.clientY,7)});
addEventListener('resize',()=>{const w=W,h=H;size();if(w!==W||Math.abs(h-H)>120)form(scenes[cur].dataset.shape)});
size();loop();
document.fonts&&document.fonts.load("700 100px 'Dancing Script'").catch(()=>{});
