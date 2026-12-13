/* The phone version. No WebGL: every picture is a CSS 3D scene, the page scrolls down as usual,
   scenes overlap in depth, and a sideways finger turns the objects. One scroller runs the home page, the projects and About. Words come from work.js, deck.js, files.js, feed.js and cv.js. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,D=calm?.01:1,S=AR?-1:1;
WORK.forEach(w=>{for(const k of['kind','title','line','tools','had','made'])if(w[k])w[k]=t(w[k])});
Object.values(FILES).forEach(f=>{f.tab=t(f.tab);if(!f.layers._t){f.layers._t=1;f.layers.forEach(l=>l[2]=t(l[2]))}});
const H=f=>`media/ph/${f}.webp`,X=f=>`media/tx/${f}.webp`,img=(s,c='')=>`<img data-src="${s}" alt="" draggable="false" class="${c}">`;
const real=WORK.filter(w=>w.group=='work'),fun=WORK.filter(w=>w.group=='fun'),order=[...real,...fun],W=id=>WORK.find(w=>w.id==id);

/* ---------- the engine: a normal scroll down, and the scenes melt into each other in depth.
   p is the scroll in stations. u is how far a pane is from its place: -1 coming, 0 here, 1 gone.
   A sideways finger never scrolls: it turns the object on screen. ---------- */
const STEP=.6,cl=(v,a,b)=>Math.min(b,Math.max(a,v));
function scroller(root,{onshow=()=>{},onrest=()=>{},onpeek=()=>{}}={}){
 const P=[...root.children],n=P.length,run=document.createElement('div'),stage=document.createElement('div'),bks=document.createElement('div');run.className='run';stage.className='stage';bks.className='bks';run.style.setProperty('--n',n);
 bks.innerHTML=P.map(p=>`<i style="${p.style.getPropertyValue('--c')?'--c:'+p.style.getPropertyValue('--c'):''}"></i>`).join('');stage.append(bks,...P);run.append(stage);run.insertAdjacentHTML('beforeend',P.map((_,i)=>`<b class="sn" style="--i:${i}"></b>`).join(''));root.append(run);
 const K=[...bks.children],N=P.map(p=>({p,sc:$('.sc3',p),a:$('.a3',p),tx:$('.tx',p),full:$('.full',p),half:$$('.half button',p),rings:$$('.ring,.cube',p),free:!!$('.ring,.cube',p)&&!$('.word',p),r:0,x:0,an:null,seen:false}));
 let cur=-1,pos=0,H=0,raf=0,timer=0,fly=null,g=null,moved=false,tw=null;
 const load=p=>$$('img[data-src]',p).forEach(i=>{i.decoding='async';i.src=i.dataset.src;i.removeAttribute('data-src')});
 const put=(i,u)=>{const o=N[i],e=Math.max(0,-u),s=Math.max(0,u);o.u=u;if(!o.seen){o.seen=true;load(o.p);o.p.classList.add('v');onpeek(o.p)}o.p.style.zIndex=u>0?2:1;
  const tr=70*Math.tanh(o.r/70),tx=calm?0:e?e*110:-s*190,to=cl(1-e*2.1,0,1)*cl(1-s*2.4,0,1);
  if(o.tx){o.tx.style.transform=tx?`translate3d(0,${tx.toFixed(1)}px,0)`:'';o.tx.style.opacity=to==1?'':to.toFixed(3)}
  if(o.sc){const op=cl((1-e)*1.9,0,1)*cl((1-s)*2.2,0,1);o.sc.style.opacity=op==1?'':op.toFixed(3);
   if(!calm){o.a.style.transform=`translate3d(${(S*(s*62-e*16)).toFixed(2)}%,${(e*30-s*34).toFixed(2)}%,${(s*s*430-e*1150).toFixed(1)}px) rotateX(${(cl(o.x,-30,30)+e*24).toFixed(2)}deg) rotateY(${(tr+S*(s*62-e*78)).toFixed(2)}deg)`;o.a.style.setProperty('--k',(1-e*.85+s*1.5).toFixed(3))}}
  if(o.full){const op=cl(1-Math.abs(u)*1.25,0,1);o.full.style.opacity=u?(op*(o.full.classList.contains('dim')?.5:1)).toFixed(3):'';if(!calm)o.full.style.transform=u||o.r?`translate3d(${(tr*.5).toFixed(1)}px,${(-u*9).toFixed(2)}%,0) scale(${(1+Math.abs(tr)*.0035+Math.abs(u)*.16).toFixed(4)})`:''}
  /* the two doors: they close in from the sides, and open to let the first work through */
  o.half.forEach((b,k)=>{const d=k?1:-1;b.style.transform=u||o.r?calm?'':`translate3d(${(d*(e*104+s*s*70)).toFixed(2)}%,0,${(s*260).toFixed(1)}px) rotateY(${(d*(e*-50+s*95)+tr*.35).toFixed(2)}deg)`:'';b.style.opacity=u?cl((1-s)*3,0,1)*(calm?1-e:1):''})};
 const hide=i=>{const o=N[i];if(o.seen){o.seen=false;o.p.classList.remove('v');o.r=o.x=0}};
 const mark=i=>{if(i==cur)return;const old=cur;cur=i;P.forEach((p,k)=>{p.classList.toggle('on',k==i);p.inert=k!=i});onshow(i,old,P[i])};
 const bk=(a,b,f)=>K.forEach((k,i)=>{k.className=i==a||i==b?'v':'';k.style.opacity=i==b&&b!=a?f.toFixed(3):'';k.style.zIndex=i==b&&b!=a?1:0});
 const draw=()=>{raf=0;if(fly){const{a,b,q}=fly,d=Math.sign(b-a);N.forEach((_,i)=>{if(i!=a&&i!=b)hide(i)});put(a,d*q);put(b,d*(q-1));bk(a,b,q);mark(q>.5?b:a);return}
  const i=cl(Math.floor(pos+1e-4),0,n-1),f=pos-i,j=f>.002&&i<n-1?i+1:-1;N.forEach((_,k)=>{if(k!=i&&k!=j)hide(k)});put(i,j<0?0:f);if(j>=0)put(j,f-1);bk(i,j<0?i:j,f);mark(f>.5&&j>=0?j:i)};
 const ask=()=>{raf||=requestAnimationFrame(draw)};
 const rest=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(fly||Math.abs(pos-cur)>.02)return;[cur+1,cur-1,cur+2].forEach(i=>P[i]&&load(P[i]));onrest(cur,P[cur])},130)};
 const fix=()=>{H=root.clientHeight*STEP;if(H&&!fly)root.scrollTop=cur*H};
 root.addEventListener('scroll',()=>{if(fly||!H)return;pos=cl(root.scrollTop/H,0,n-1);if(Math.abs(pos-Math.round(pos))<.004)pos=Math.round(pos);ask();rest()},{passive:true});
 const land=()=>{if(!fly)return;const b=fly.b;tw.kill();fly=null;pos=b;H=root.clientHeight*STEP;root.scrollTop=b*H;draw();rest()};
 const to=(i,quick)=>{i=cl(i,0,n-1);if(fly)land();if(i==cur)return;if(cur<0||quick){pos=i;H=root.clientHeight*STEP;root.scrollTop=i*H;draw();rest();return}fly={a:cur,b:i,q:0};load(P[i]);tw=gsap.to(fly,{q:1,duration:.85*D,ease:'power2.inOut',onUpdate:draw,onComplete:land})};
 /* turning by finger */
 const now=()=>N[cur],spin=(o,dx)=>{o.an||=o.rings.flatMap(r=>r.getAnimations().filter(a=>a.animationName));o.an.forEach(a=>{const d=a.effect.getTiming().duration;if(!a._far){a._far=1;a.currentTime=(a.currentTime||0)+d*500}a.currentTime-=dx*.42/360*d})};
 const turn=(o,dx,dy=0)=>{if(o.rings.length)spin(o,dx);if(!o.free){o.r=cl(o.r+dx*.42,-230,230);o.x=cl(o.x-dy*.16,-30,30)}ask()};
 const free=(o,v)=>{gsap.killTweensOf(o);const hold=$('.stk.ex',o.p);if(o.rings.length&&!calm){const m={x:0};let l=0;gsap.to(m,{x:v*.45,duration:1.3,ease:'power3.out',onUpdate(){spin(o,m.x-l);l=m.x}})}if(o.free)return;
  if(hold)gsap.to(o,{r:cl(o.r+v*.08,-90,90),duration:.7*D,ease:'power3.out',onUpdate:ask});else gsap.to(o,{r:0,x:0,duration:1.5*D,ease:'elastic.out(1,.6)',onUpdate:ask})};
 root.addEventListener('pointerdown',e=>{moved=false;if(fly)land();if(e.button||g||e.target.closest('.tabs'))return;const v=e.target.closest('video[controls]');if(v&&e.clientY>v.getBoundingClientRect().bottom-70)return;g={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,t:e.timeStamp,v:0,on:false}});
 root.addEventListener('pointermove',e=>{if(!g||e.pointerId!=g.id)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.on){if(Math.hypot(dx,dy)<8)return;if(Math.abs(dy)>Math.abs(dx)){g=null;return}g.on=moved=true;g.o=now();gsap.killTweensOf(g.o);try{root.setPointerCapture(g.id)}catch{}}
  const dt=Math.max(1,e.timeStamp-g.t);g.v=g.v*.6+dx/dt*400;g.x=e.clientX;g.y=e.clientY;g.t=e.timeStamp;turn(g.o,dx,dy)});
 const up=e=>{if(!g||e.pointerId!=g.id)return;const a=g;g=null;if(!a.on)return;free(a.o,e.type=='pointerup'&&e.timeStamp-a.t<80?cl(a.v,-1600,1600):0);const w=e.clientX-a.x0,b=$$('.pk button',a.o.p);if(b.length&&Math.abs(w)>45){const k=b.findIndex(x=>x.classList.contains('h'));b[(k+(w*S<0?1:-1)*1+b.length)%b.length].dispatchEvent(new CustomEvent('pick',{bubbles:true}))}};
 root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up);
 root.addEventListener('click',e=>{if(moved&&e.isTrusted){e.stopPropagation();e.preventDefault();moved=false}},true);
 return{to,step:d=>to(cur+d),turn:d=>{const o=now();gsap.killTweensOf(o);if(o.free)return free(o,d*700);gsap.to(o,{r:d*80,duration:.35*D,ease:'power2.out',onUpdate:ask,onComplete:()=>free(o,0)});if(o.rings.length)free({...o,free:true},d*500)},level:()=>free(now(),0),fix,get cur(){return cur},P,n}}

/* one muted loop plays at a time, and only after the pane has settled */
let loopV=null,loopT=0;const stopLoop=()=>{clearTimeout(loopT);if(loopV){loopV.pause();loopV.removeAttribute('src');loopV.load();loopV.remove();loopV=null}};
const playLoop=p=>{stopLoop();const h=$('[data-v]',p);if(!h||calm||navigator.connection&&navigator.connection.saveData)return;loopT=setTimeout(()=>{const v=document.createElement('video');Object.assign(v,{muted:true,loop:true,playsInline:true,src:h.dataset.v});v.setAttribute('muted','');v.setAttribute('playsinline','');v.className='lv';v.onplaying=()=>v.classList.add('ok');h.append(v);v.play().catch(()=>{});loopV=v},450)};

/* ---------- 3D pictures ---------- */
let uid=0;const word=(k,faces,depth=9)=>{const{b,d}=NAME[k],fl=`transform="matrix(1 0 0 -1 0 ${b[1]+b[3]})"`,u=++uid,w=b[2]-b[0],h=b[3]-b[1],vb=`viewBox="${b[0]} ${b[1]} ${w} ${h}"`;let o='';for(let i=depth;i>0;i--)o+=`<svg ${vb} style="transform:translateZ(${-i*4}px)"><path ${fl} d="${d}" fill="${i==depth?'#0c0d12':k=='en'?['#6b4dff','#3b7bff','#b04de0'][i%3]:i%2?'#b02a68':'#7d1c4b'}"/></svg>`;
 return `<div class="word" style="aspect-ratio:${w}/${h}">${o}${faces.map((f,i)=>f[0]=='#'?`<svg ${vb}>${f=='#glass'?`<defs><linearGradient id="g${u}" x1="0" y1="0" x2="1" y2=".55"><stop offset="0" stop-color="#ff8ad8"/><stop offset=".16" stop-color="#fff"/><stop offset=".3" stop-color="#a98bff"/><stop offset=".46" stop-color="#58d6ff"/><stop offset=".58" stop-color="#f4feff"/><stop offset=".74" stop-color="#6f86ff"/><stop offset=".9" stop-color="#ffb3ec"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>`:''}<path ${fl} d="${d}" fill="${f=='#glass'?`url(#g${u})`:f}" ${f=='#glass'?'fill-opacity=".86" stroke="#fff" stroke-opacity=".8" stroke-width="6"':''}/></svg>`:`<svg class="fc" style="--i:${i}" ${vb}><defs><clipPath id="c${u}_${i}"><path ${fl} d="${d}"/></clipPath></defs><image href="${f}" x="${b[0]}" y="${b[1]}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#c${u}_${i})"/></svg>`).join('')}</div>`};
const tel=(s,v='',c='')=>`<div class="tel ${c}"><div ${v?`data-v="media/tx/${v}.mp4"`:''}>${img(s)}</div></div>`;
const stackOf=(f,ks,gap)=>`<div class="stk" style="--n:${ks.length};--g:${gap}px">${ks.map((k,i)=>img(H(f+'-'+k)).replace('<img','<img style="--i:'+i+'"')).join('')}</div>`;
const ring=(fs,c='')=>`<div class="ring ${c}" style="--n:${fs.length}">${fs.map((f,i)=>`<i style="--i:${i}">${img(f)}</i>`).join('')}</div>`;
const scr=(fs,c='')=>`<div class="scr ${c}">${fs.map((f,i)=>`<i style="--i:${i}">${img(f)}</i>`).join('')}</div>`;
const wide=(s,v,c='')=>`<div class="wide ${c}"><u></u><u></u><div data-v="media/tx/${v}.mp4">${img(s)}</div></div>`;
const ART={
 posters:()=>stackOf('asia',['bg','photo','ghost','title','score','clubs','logo'],34),
 guests:()=>stackOf('g5',['bg','title','host','card1','card2','card3','card4','card5','name','logo'],22),
 vertical:()=>`<div class="fanp one">${tel(H('vertical-loop'),'','gh2')}${tel(H('vertical-loop'),'','gh1')}${tel(H('vertical-loop'),'vertical')}</div>`,
 presets:()=>ring(['r1','r2','r3','asia','r4','news'].map(X)),
 nearby:w=>`<div class="fanp">${w.films.map((f,i)=>tel(H(f.p.replace('.jpg','')),i==1?f.tx:'')).join('')}</div>`,
 feed:()=>`<div class="wallp">${[4,3,2,1].map(r=>[3,2,1].map(p=>img(`media/tx/feed/${r}-${p}.webp`)).join('')).join('')}</div>`,
 themes:()=>scr(['elden-start','dying-start','fifa-start'].map(H)),
 stream:()=>scr(['stream-home','stream-live','stream-clips'].map(f=>H('app-'+f)),'win'),
 money:()=>`<div class="fanp">${['maali-home','maali-n4','maali-n6'].map(f=>tel(H('app-'+f))).join('')}</div>`,
 tv:()=>`<div class="tvs">${img(H('tv-night'))}${img(H('tv-najdi'),'b')}</div>`,
 gta:()=>wide(H('gta-loop'),'gta','neon'),imagined:()=>wide(H('imagined-loop'),'imagined'),
 never:()=>`<div class="cube">${[0,1,2,3].map(i=>`<i style="--i:${i}">${img(H('never-loop'))}</i>`).join('')}</div>`};
const scene=(h,c='')=>`<div class="sc3 ${c}"><div class="a3"><div class="sw">${h}</div></div></div>`;

/* ---------- home ---------- */
const seg=[{id:'hero',c:'#5b6cff'},{id:'split',c:'#7a3cff'},...real.map(w=>({id:w.id,c:w.c,w})),{id:'gate',c:'#ff3d8b'},...fun.map(w=>({id:w.id,c:w.c,w})),{id:'end',c:'#1ad6cf'}],at=id=>seg.findIndex(s=>s.id==id);
const VIEW={
 hero:()=>scene(`${ring([X('asia'),X('tv-night'),X('g5'),X('elden-start'),X('r3'),X('stream-home')],'back')}${word('en',['#glass'])}`,'mid')+`<div class="tx c"><h1 class="vh">Zaher</h1><p class="big">${t('I edit video, design posters,')} ${t('stream games and build')} ${t('the tools behind them.')}</p><p class="hint">${tf('Scroll down. Drag sideways to turn things.','انزل لتحت، ولفّ المجسمات بإصبعك يمين ويسار')}</p><svg class="dn" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg></div>`,
 split:()=>`<div class="half"><button data-to="${real[0].id}">${img(H('asia-photo'))}<b>${t('Work')}</b></button><button data-to="gate">${img(H('gta-loop'))}<b>${t('Just for fun')}</b></button></div>`,
 gate:()=>scene(word(AR?'far':'fen',['#ffd23f']),'mid pop')+`<div class="tx c"><p class="big">${t('Jokes and AI tests. The real work is the other way.')}</p></div>`,
 end:()=>scene(word('en',['#glass']),'mid')+`<div class="tx c"><h2>${t('Have a project in mind?')}</h2><a class="em" dir="ltr" href="mailto:${CONTACT.mail}">${CONTACT.mail}</a><a class="em s" dir="ltr" href="tel:${CONTACT.tel.replace(/ /g,'')}">${CONTACT.tel}</a><button class="go" data-about>${t('About me')}</button></div>`};
document.body.insertAdjacentHTML('beforeend',`<div id="ph"><div class="track">${seg.map(s=>`<section class="pn ${s.w?'pj':s.id}" data-id="${s.id}" style="--c:${s.c}" aria-label="${s.w?s.w.title:s.id}">${s.w?scene(ART[s.id](s.w))+`<div class="tx"><small>${s.w.kind}</small><h2>${s.w.title}</h2><p>${s.w.line}</p><button class="go" data-open="${s.id}">${t('See the work')}</button></div>`:VIEW[s.id]()}</section>`).join('')}</div>
<div class="top"><button class="nm" data-to="hero" lang="en">Zaher</button>${langBtn('home')}</div>
<div class="dots" aria-hidden="true">${seg.map(s=>`<i style="--c:${s.c}"></i>`).join('')}</div>
<nav class="bot"><button data-to="${real[0].id}" data-g="work">${t('Work')}</button><button data-to="gate" data-g="fun">${t('Just for fun')}</button><button data-about>${t('About me')}</button><button data-index>${t('Index')}</button></nav></div>
<section id="idx" hidden role="dialog" aria-modal="true" aria-label="${t('Index')}"><button class="x" data-x>${t('Close')}</button><div class="scrolls">${[[t('Work'),real],[t('Just for fun'),fun]].map(([h,l])=>`<h2>${h}</h2>`+l.map(w=>`<button data-open="${w.id}" style="--c:${w.c}">${w.title}<span>${w.kind}</span></button>`).join('')).join('')}</div></section>
<article id="pp" hidden role="dialog" aria-modal="true"></article>`);
const ph=$('#ph'),idx=$('#idx'),pp=$('#pp'),dots=$$('.dots i',ph);
const home=scroller($('.track',ph),{onrest(i,p){if(!opened)playLoop(p)},onshow(i){const s=seg[i];dots.forEach((d,j)=>d.className=j==i?'on':Math.abs(j-i)<2?'nr':'');$$('.bot [data-g]').forEach(b=>b.classList.toggle('on',(s.w?s.w.group:s.id=='gate'?'fun':'')==b.dataset.g));try{sessionStorage.at=s.id}catch{}}});

/* ---------- inside a project ---------- */
let opened=null,inner=null,stopLab=()=>{};
const film=(v,p,ti,tall)=>`<section class="pn fm ${tall?'tall':''}"><div class="sc3"><div class="a3"><div class="vd" data-film="media/${v}">${img(H(p))}<button class="pl" aria-label="${tf('Play','شغّل')} ${ti}"><svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></button></div></div></div><div class="tx c"><h3>${ti}</h3></div></section>`;
const pics=(fs,ti)=>`<section class="pn pc"><div class="sc3"><div class="a3 col">${fs.map(f=>img(H(f))).join('')}</div></div><div class="tx c"><h3>${ti}</h3></div></section>`;
const labPane=w=>`<section class="pn lb" data-lab><div class="sc3"><div class="a3"><div class="stk lay" role="button" tabindex="0" aria-label="${tf('Take the layers apart','فكّك الطبقات')}"></div></div></div><div class="tx c"><p class="cap" aria-live="polite"></p><div class="ths"></div><button class="go" data-ex></button><div class="tabs scrolls">${w.lab.files.map(f=>`<button data-f="${f}">${FILES[f].tab}</button>`).join('')}</div></div></section>`;
const deckPanes=w=>{const k=DECK[w.id];return k.s.map(s=>`<section class="pn dkp ${k.kind}"><div class="sc3"><div class="a3">${s[5]?`<div class="fanp">${[s[5][0],s[0],s[5][1]].map(f=>tel(H('app-'+f))).join('')}</div>`:k.kind=='pho'?tel(H('app-'+s[0]),'','solo'):`<div class="cr" data-r="${(s[4]||[0,0,1,1]).join()}" data-k="${k.ratio}">${img(H('app-'+s[0]))}</div>`}</div></div><div class="tx c"><h3>${t(s[1])}</h3><p>${t(s[2])}</p></div></section>`).join('')};
const feedPanes=()=>FEED.slice(0,4).map((f,i)=>`<section class="pn rw"><div class="sc3"><div class="a3"><div class="trio">${[3,2,1].map(p=>img(`media/feed/${i+1}-${p}.webp`)).join('')}</div></div></div><div class="tx c"><h3>${t(f[0])}</h3><p>${t(f[1])}</p></div></section>`).join('')+`<section class="pn"><div class="sc3"><div class="a3"><div class="tel prof"><div><div class="ig"><i></i><b dir="ltr">Nearby</b></div><div class="g12">${[4,3,2,1].map(r=>[3,2,1].map(p=>img(`media/tx/feed/${r}-${p}.webp`)).join('')).join('')}</div></div></div></div></div><div class="tx c"><h3>${t(FEED[4][0])}</h3><p>${t(FEED[4][1])}</p></div></section>`;
const GAL={themes:[[['elden-start','elden-play','elden-chat'],'Elden Ring'],[['dying-start','dying-play','dying-chat'],'Dying Light'],[['fifa-start','fifa-play','fifa-chat'],'FIFA']],tv:[[['tv-night','tv-najdi'],'']]};
const panes=w=>{const nx=order[(order.indexOf(w)+1)%order.length];return `<section class="pn pj">${scene(ART[w.id](w))}<div class="tx"><small>${w.kind}. ${w.tools}</small><h2 tabindex="-1">${w.title}</h2><p>${w.line}</p>${w.had?`<div class="bud"><div><b>${t('What we had')}</b>${w.had}</div><div><b>${t('What we made')}</b>${w.made}</div></div>`:''}</div></section>${w.lab?labPane(w):''}${DECK[w.id]?deckPanes(w):''}${w.id=='feed'?feedPanes():''}${w.films?w.films.map(f=>film(f.f,f.p.replace('.jpg',''),t(f.t),1)).join(''):w.full?film(w.full,w.cover.replace(/\.\w+$/,''),w.title,w.tall):''}${(GAL[w.id]||[]).map(([f,ti])=>pics(f,ti||w.title)).join('')}<section class="pn nx" style="--c:${nx.c}">${scene(ART[nx.id](nx))}<div class="tx c"><small>${t('Next')}</small><h2>${nx.title}</h2><button class="go" data-open="${nx.id}">${t('See the work')}</button><button class="go s" data-x>${tf('Back to all works','ارجع لكل الأعمال')}</button></div></section>`};
const frame=(html,c,top)=>{pp.style.setProperty('--c',c);pp.innerHTML=`<div class="track">${html}</div><div class="prog" aria-hidden="true"></div><div class="top"><button class="x" data-x>${t('Close')}</button>${langBtn('home')}</div>`;const pr=$('.prog',pp),tr=$('.track',pp);pr.innerHTML='<i></i>'.repeat(tr.children.length);const bs=[...pr.children];
 stopLab();stopLab=()=>{};let lb=null;inner=scroller(tr,{onpeek:p=>crop(p,true),onrest(i,p){if(opened){playLoop(p);crop(p)}},onshow(i,old,p){bs.forEach((b,j)=>b.className=j<i?'d':j==i?'on':'');$$('.vd video',pp).forEach(v=>v.pause());if(lb&&!p.contains(lb.st))lb.back()}});inner.to(0,true);const me=inner,lp=$('[data-lab]',tr);if(lp){const w=W(opened),tm=setTimeout(()=>{if(inner==me){lb=lab(lp,w);stopLab=lb.stop}},420*D);stopLab=()=>clearTimeout(tm)}};
/* app screens: start on the whole window, then move in on the part the words are about */
const crop=(p,wait)=>{const c=$('.cr',p);if(!c||!c.clientWidth)return;const r=c.dataset.r.split(',').map(Number),k=+c.dataset.k,i=c.firstElementChild,w=c.clientWidth,h=c.clientHeight,iw=Math.min(w/(r[2]-r[0]),h/(r[3]-r[1])*k),ih=iw/k,X=gsap.utils.clamp(w-iw,0,w/2-(r[0]+r[2])/2*iw),Y=ih<h?(h-ih)/2:gsap.utils.clamp(h-ih,0,h/2-(r[1]+r[3])/2*ih);i.style.width=iw+'px';i.style.height=ih+'px';const s=w/iw,A={x:0,y:(h-ih*s)/2,scale:s};gsap.killTweensOf(i);if(wait)return gsap.set(i,A);gsap.fromTo(i,A,{x:X,y:Y,scale:1,duration:.9*D,delay:.15*D,ease:'power3.inOut'})};

/* ---------- tap: the file comes apart, then each layer steps out and says what it is ---------- */
function lab(p,w){const st=$('.stk',p),cap=$('.cap',p),th=$('.ths',p),btn=$('[data-ex]',p),tabs=$('.tabs',p);let f=null,L=[],open=false,hot=-1,tm=[],dead=false;
 const later=(fn,ms)=>tm.push(setTimeout(fn,calm?Math.min(ms,60):ms)),clear=()=>{tm.forEach(clearTimeout);tm=[]};
 const say=s=>{if(cap.textContent==s)return;cap.textContent=s;if(!calm)cap.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'})};
 const btnText=()=>btn.textContent=open?tf('Put it back','رجّعها مثل أول'):tf('Take it apart','فكّك الطبقات');
 const light=i=>{hot=i;st.classList.toggle('lit',i>=0);[...st.children].forEach((e,j)=>e.classList.toggle('h',j==i));[...th.children].forEach((e,j)=>e.classList.toggle('h',j==i));if(i>=0){say(L[i][2]);}};
 const rest=()=>say(open?tf('Tap any layer to see what it does.','اضغط أي طبقة تشوف وش تسوي.'):tf(`One Photoshop file, ${FILES[f].total} layers. Tap to open it.`,`ملف فوتوشوب واحد فيه هالعدد من الطبقات: ${FILES[f].total}. اضغط وافتحه.`));
 const run=()=>{clear();open=true;light(-1);st.classList.add('ex');th.classList.add('in');btnText();say(tf(`${FILES[f].total} layers in ${FILES[f].groups} groups`,`الطبقات ${FILES[f].total} داخل ${FILES[f].groups} مجموعات`));const t0=700+L.length*60;L.forEach((_,i)=>later(()=>light(i),t0+i*1150));later(()=>{light(-1);rest()},t0+L.length*1150)};
 const back=()=>{if(!open)return;clear();open=false;light(-1);st.classList.remove('ex');if(inner&&p.classList.contains('on'))inner.level();th.classList.remove('in');btnText();rest()};
 const set=n=>{if(n==f)return;clear();const same=f&&FILES[f].layers===FILES[n].layers,was=open;f=n;L=FILES[n].layers;[...tabs.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.f==n));light(-1);
  /* same template: every layer is swapped in its place, the way he does it each match */
  if(same){[...st.children].forEach((e,i)=>{const s=H(n+'-'+L[i][0]),im=new Image;im.src=s;im.decode().catch(()=>{}).then(()=>{if(dead||f!=n)return;later(()=>{const o=e.firstChild;e.append(im);im.alt='';im.draggable=false;if(calm)return o.remove();im.animate([{opacity:0,transform:'translateY(14%)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});o.animate([{opacity:1},{opacity:0}],{duration:360}).onfinish=()=>o.remove()},i*80)})})}
  else{st.className='stk lay';st.style.setProperty('--n',L.length);st.innerHTML=L.map(([k],i)=>`<div class="ly" style="--i:${i}"><img src="${H(n+'-'+k)}" alt="" draggable="false"></div>`).join('');open=false}
  th.innerHTML=L.map(([k,,x],i)=>`<button data-l="${i}" aria-label="${x}"><img src="media/psd/${n}-${k}.t.webp" alt=""></button>`).join('');th.classList.toggle('in',open);btnText();rest()};
 const tap=()=>open?back():run();btn.onclick=tap;st.onclick=tap;st.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();tap()}};
 th.onclick=e=>{const b=e.target.closest('button');if(!b)return;clear();if(!open){open=true;st.classList.add('ex');btnText()}light(+b.dataset.l==hot?-1:+b.dataset.l);if(hot<0)rest()};
 tabs.onclick=e=>{const b=e.target.closest('button');if(b){set(b.dataset.f);b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})}};
 set(w.lab.files[0]);return{st,back,stop(){dead=true;clear()}}}

/* ---------- open and close ---------- */
const enter=()=>{pp.hidden=false;gsap.killTweensOf(pp);gsap.fromTo(pp,{y:innerHeight*.18,opacity:0},{y:0,opacity:1,duration:.38*D,ease:'power3.out',clearProps:'transform,opacity',onComplete(){if(opened)ph.hidden=true}})};
function openP(id,push=true){const w=W(id);if(!w)return;opened=id;idx.hidden=true;frame(panes(w),w.c);enter();inner.fix();ph.hidden=false;home.to(at(id),true);stopLoop();playLoop(inner.P[0]);if(push)history.pushState(null,'','#'+id);$('h2',pp).focus({preventScroll:true})}
function openA(push=true){opened='about';idx.hidden=true;stopLoop();frame(aboutPanes(),'#5b6cff');enter();inner.fix();if(push)history.pushState(null,'','#about')}
function shut(push=true){if(!opened)return;opened=null;stopLab();stopLab=()=>{};stopLoop();ph.hidden=false;home.fix();if(push)history.pushState(null,'',location.pathname+location.search);gsap.to(pp,{y:innerHeight*.2,opacity:0,duration:.28*D,ease:'power2.in',onComplete(){if(!opened){pp.hidden=true;pp.innerHTML='';inner=null}gsap.set(pp,{clearProps:'transform,opacity'})}});playLoop(home.P[home.cur])}
const sync=()=>{const h=location.hash.slice(1);if(h==(opened||''))return;if(h=='about')openA(false);else if(W(h))openP(h,false);else shut(false)};addEventListener('popstate',sync);

/* ---------- about ---------- */
const aboutPanes=()=>`<section class="pn ab0"><div class="full">${img(H('cv-hero'))}</div><div class="tx"><h2 tabindex="-1">${t('Zaher Ahmed Al-Obaid')}</h2><p>${tf('A film graduate in Riyadh who produces, shoots, edits and designs.','خريج سينما من الرياض، أنتج وأصوّر وأمنتج وأصمّم.')}</p></div></section>`+
 CV.map((c,i)=>`<section class="pn cv" data-i="${i}"><div class="full">${img(H(c.pics[0].f.replace('.jpg',''))).replace('<img',`<img style="object-position:${c.pics[0].p}"`)}</div>${c.pics[0].fan?`<div class="sc3 up"><div class="a3"><div class="sw">${ring(['r3','g5','asia','r1'].map(X))}</div></div></div>`:''}<div class="tx"><small>${c.d}</small><h2>${c.t}</h2><p class="wr">${c.w}</p><p>${c.x}</p>${c.u?`<a class="go" href="${c.u}" target="_blank" rel="noopener">${t('Watch the episode')}</a>`:''}${c.pics.length>1?`<div class="pk">${c.pics.map((o,k)=>`<button data-k="${k}" class="${k?'':'h'}" aria-label="${tf('Photo','صورة')} ${k+1}">${img(H(o.f.replace('.jpg','')))}</button>`).join('')}</div>`:''}<a class="cred" dir="ltr" target="_blank" rel="noopener" ${c.pics[0].cr?`href="${c.pics[0].cr[1]}">${c.pics[0].cr[0]}`:'hidden>'}</a></div></section>`).join('')+
 `<section class="pn ais" style="--c:#8a4dff"><div class="tx"><h2>${t('I direct, AI assists')}</h2><p>${t('Claude helps me build tools. Firefly and other generators make test footage. I bring the idea, direct it and fix it until it holds up. The Nadina artwork is my own work in Photoshop.')}</p><div class="ail">${AIW.map(([id,q])=>`<button data-open="${id}"><span>${img(id=='stream'?H('app-stream-home'):id=='money'?H('app-maali-n4'):id=='tv'?H('tv-night'):H('imagined-loop'))}</span><b>${W(id).title}</b><em>${t(q)}</em></button>`).join('')}</div></div></section>
 <section class="pn end" style="--c:#1ad6cf"><div class="full dim">${img(H('cv-rig'))}</div><div class="tx c"><h2>${t('Have a project in mind?')}</h2><a class="em" dir="ltr" href="mailto:${CONTACT.mail}">${CONTACT.mail}</a><a class="em s" dir="ltr" href="tel:${CONTACT.tel.replace(/ /g,'')}">${CONTACT.tel}</a><a class="go" href="${CONTACT.cv}" download>${t('Download my CV')}</a></div></section>`;

/* ---------- taps ---------- */
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;
 if(b=q('[data-x]'))return idx.hidden?shut():idx.hidden=true;
 if(b=q('[data-open]'))return openP(b.dataset.open);
 if(q('[data-about]'))return openA();
 if(q('[data-index]')){idx.hidden=false;gsap.from(idx,{y:60,opacity:0,duration:.3*D,ease:'power3.out',clearProps:'all'});return}
 if(b=q('[data-to]'))return home.to(at(b.dataset.to));
 if(b=q('.pl')){const h=b.parentElement,v=document.createElement('video');Object.assign(v,{src:h.dataset.film,controls:true,playsInline:true});v.setAttribute('playsinline','');h.append(v);b.remove();v.play().catch(()=>{});return}
 if(b=q('.pk button'))return pick(b);
 if((b=q('#ph .pj'))&&!q('a,button'))openP(b.dataset.id)});
const pick=b=>{const s=b.closest('.cv'),o=CV[s.dataset.i].pics[b.dataset.k],f=$('.full',s),i=new Image,c=$('.cred',s);$$('.pk button',s).forEach(x=>x.classList.toggle('h',x==b));c.hidden=!o.cr;if(o.cr){c.textContent=o.cr[0];c.href=o.cr[1]}i.src=H(o.f.replace('.jpg',''));i.alt='';i.style.objectPosition=o.p;i.decode().catch(()=>{}).then(()=>{f.append(i);gsap.from(i,{opacity:0,duration:.35*D,onComplete(){while(f.children.length>1)f.firstChild.remove()}})})};document.addEventListener('pick',e=>pick(e.target));
addEventListener('keydown',e=>{if(e.key=='Escape')return idx.hidden?shut():idx.hidden=true;if(!idx.hidden)return;const k=opened?inner:home,d={ArrowDown:1,ArrowUp:-1,PageDown:1,PageUp:-1}[e.key],r={ArrowRight:1,ArrowLeft:-1}[e.key];if(d||r){e.preventDefault();d?k.step(d):k.turn(r)}});
addEventListener('resize',()=>{home.fix();if(inner){inner.fix();crop(inner.P[inner.cur])}});document.addEventListener('visibilitychange',()=>{if(document.hidden)stopLoop();else playLoop(opened?inner.P[inner.cur]:home.P[home.cur])});
home.to(Math.max(0,(()=>{try{return document.referrer&&location.hash?at(sessionStorage.at):0}catch{return 0}})()),true);sync();
/* the name turns once by itself, to show that things can be turned */
if(!opened&&!calm&&home.cur==0)setTimeout(()=>{if(!opened&&home.cur==0)home.turn(S)},1300);
