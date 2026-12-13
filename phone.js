/* The phone version. No WebGL: every picture is a CSS 3D scene, and the finger moves everything left and right.
   One swiper runs the home page, the projects and About. Words come from work.js, deck.js, files.js, feed.js and cv.js. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,D=calm?.01:1,S=AR?-1:1;
WORK.forEach(w=>{for(const k of['kind','title','line','tools','had','made'])if(w[k])w[k]=t(w[k])});
Object.values(FILES).forEach(f=>{f.tab=t(f.tab);if(!f.layers._t){f.layers._t=1;f.layers.forEach(l=>l[2]=t(l[2]))}});
const H=f=>`media/ph/${f}.webp`,X=f=>`media/tx/${f}.webp`,img=(s,c='')=>`<img data-src="${s}" alt="" draggable="false" class="${c}">`;
const real=WORK.filter(w=>w.group=='work'),fun=WORK.filter(w=>w.group=='fun'),order=[...real,...fun],W=id=>WORK.find(w=>w.id==id);

/* ---------- the swiper: sideways or upwards, the pane follows the finger ---------- */
function swiper(root,{loop=false,onshow=()=>{},onend=()=>{}}={}){
 const P=[...root.children],n=P.length,A=P.map(p=>$('.a3',p)),o={p:0,q:0};let cur=-1,g=null,raf=0,moved=false,timer=0;
 const nb=d=>{const i=cur+d;return loop?(i+n)%n:i>=0&&i<n?i:-1};
 const load=p=>$$('img[data-src]',p).forEach(i=>{i.decoding='async';i.src=i.dataset.src;i.removeAttribute('data-src')});
 const put=(i,u)=>{const p=P[i];p.classList.add('v');p.style.transform=`translate3d(${(u*S*100).toFixed(3)}%,0,0)`;if(A[i])A[i].style.transform=u&&!calm?`translateZ(${(-Math.abs(u)*220).toFixed(1)}px) rotateY(${(u*S*-58).toFixed(2)}deg)`:''};
 const paint=()=>{raf=0;const p=o.p,j=p?nb(p>0?1:-1):-1;put(cur,-p);if(j>=0&&j!=cur)put(j,p>0?1-p:-1-p)};
 const tidy=()=>{clearTimeout(timer);timer=setTimeout(()=>{P.forEach((p,i)=>{const near=i==cur||i==nb(1)||i==nb(-1);if(near)load(p);p.classList.toggle('v',i==cur);if(i!=cur)p.style.transform=`translate3d(101%,0,0)`})},30)};
 const set=i=>{const old=cur;cur=i;load(P[i]);P.forEach((p,k)=>{p.classList.toggle('on',k==i);p.inert=k!=i});onshow(i,old,P[i])};
 const rest=(v=0)=>gsap.to(o,{p:0,duration:calm?.01:gsap.utils.clamp(.26,.5,.5-Math.abs(v)*.12),ease:'power3.out',onUpdate:paint,onComplete:tidy});
 const step=(d,v=0)=>{const j=nb(d);if(j<0){onend(d);rest();return false}gsap.killTweensOf(o);load(P[j]);set(j);o.p-=d;paint();rest(v);return true};
 const to=(i,quick)=>{if(i==cur)return;gsap.killTweensOf(o);if(cur<0||quick){P.forEach(p=>p.classList.remove('v'));set(i);o.p=0;paint();tidy();return}let d=i-cur;if(loop&&Math.abs(d)>n/2)d-=Math.sign(d)*n;const back=cur;set(i);P.forEach((p,k)=>{if(k!=back&&k!=i)p.classList.remove('v')});
   /* far jumps slide once, straight to the target */
   const s=Math.sign(d);gsap.fromTo(o,{q:1},{q:0,duration:.5*D,ease:'power3.out',onUpdate(){put(i,s*o.q);put(back,s*(o.q-1))},onComplete(){o.p=0;tidy()}})};
 root.addEventListener('pointerdown',e=>{if(e.button||g)return;const v=e.target.closest('video[controls]');if(v){const r=v.getBoundingClientRect();if(e.clientY>r.bottom-70)return}g={id:e.pointerId,x:e.clientX,y:e.clientY,p:o.p,ax:0,t:e.timeStamp,lx:0,v:0};moved=false});
 const mv=e=>{if(!g||e.pointerId!=g.id)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.ax){if(Math.hypot(dx,dy)<7)return;if(e.target.closest('.scrolls')&&Math.abs(dy)>Math.abs(dx)){g=null;return}g.ax=Math.abs(dx)>Math.abs(dy)?1:2;moved=true;gsap.killTweensOf(o);g.p=o.p;try{root.setPointerCapture(g.id)}catch{}load(P[cur]);}
  let d=g.ax==1?-dx*S/innerWidth:-dy/innerHeight*1.25;const dt=Math.max(1,e.timeStamp-g.t);g.v=g.v*.6+(d-g.lx)/dt*1000*.4;g.lx=d;g.t=e.timeStamp;let p=g.p+d;if(nb(p>0?1:-1)<0)p=Math.sign(p)*Math.min(.22,Math.abs(p)*.3);o.p=gsap.utils.clamp(-.98,.98,p);if(!raf)raf=requestAnimationFrame(paint)};
 const up=e=>{if(!g||e.pointerId!=g.id)return;const a=g;g=null;if(!a.ax)return;const v=e.type=='pointercancel'?0:a.v,d=Math.abs(v)>.35&&Math.sign(v)==Math.sign(o.p)?Math.sign(v):Math.abs(o.p)>.3?Math.sign(o.p):0;d?step(d,v):rest()};
 root.addEventListener('pointermove',mv);root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up);
 root.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
 let lock=0;root.addEventListener('wheel',e=>{if(e.target.closest('.scrolls'))return;const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX*S:e.deltaY;if(Math.abs(d)<8||e.timeStamp<lock)return;lock=e.timeStamp+420;step(Math.sign(d))},{passive:true});
 return{step,to,get cur(){return cur},P,n}}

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
 hero:()=>scene(`${ring([X('asia'),X('tv-night'),X('g5'),X('elden-start'),X('r3'),X('stream-home')],'back')}${word('en',['#glass'])}`,'mid')+`<div class="tx c"><h1 class="vh">Zaher</h1><p class="big">${t('I edit video, design posters,')} ${t('stream games and build')} ${t('the tools behind them.')}</p><p class="hint"><svg viewBox="0 0 48 24" width="48" height="24" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5 2 12l7 7M39 5l7 7-7 7M4 12h40"/></svg>${tf('Swipe right or left','اسحب يمين أو يسار')}</p></div>`,
 split:()=>`<div class="half"><button data-to="${real[0].id}">${img(H('asia-photo'))}<b>${t('Work')}</b></button><button data-to="gate">${img(H('gta-loop'))}<b>${t('Just for fun')}</b></button></div>`,
 gate:()=>scene(word(AR?'far':'fen',['#ffd23f']),'mid pop')+`<div class="tx c"><p class="big">${t('Jokes and AI tests. The real work is the other way.')}</p></div>`,
 end:()=>scene(word('en',['#glass']),'mid')+`<div class="tx c"><h2>${t('Have a project in mind?')}</h2><a class="em" dir="ltr" href="mailto:${CONTACT.mail}">${CONTACT.mail}</a><a class="em s" dir="ltr" href="tel:${CONTACT.tel.replace(/ /g,'')}">${CONTACT.tel}</a><button class="go" data-about>${t('About me')}</button></div>`};
document.body.insertAdjacentHTML('beforeend',`<div id="ph"><div class="track">${seg.map(s=>`<section class="pn ${s.w?'pj':s.id}" data-id="${s.id}" style="--c:${s.c}" aria-label="${s.w?s.w.title:s.id}">${s.w?scene(ART[s.id](s.w))+`<div class="tx"><small>${s.w.kind}</small><h2>${s.w.title}</h2><p>${s.w.line}</p><button class="go" data-open="${s.id}">${t('See the work')}</button></div>`:VIEW[s.id]()}</section>`).join('')}</div>
<div class="top"><button class="nm" data-to="hero" lang="en">Zaher</button>${langBtn('home')}</div>
<div class="bar"><button class="ar" data-d="-1" aria-label="${tf('Previous','السابق')}"></button><div class="dots" aria-hidden="true">${seg.map(s=>`<i style="--c:${s.c}"></i>`).join('')}</div><button class="ar n" data-d="1" aria-label="${tf('Next','التالي')}"></button></div>
<nav class="bot"><button data-to="${real[0].id}" data-g="work">${t('Work')}</button><button data-to="gate" data-g="fun">${t('Just for fun')}</button><button data-about>${t('About me')}</button><button data-index>${t('Index')}</button></nav></div>
<section id="idx" hidden role="dialog" aria-modal="true" aria-label="${t('Index')}"><button class="x" data-x>${t('Close')}</button><div class="scrolls">${[[t('Work'),real],[t('Just for fun'),fun]].map(([h,l])=>`<h2>${h}</h2>`+l.map(w=>`<button data-open="${w.id}" style="--c:${w.c}">${w.title}<span>${w.kind}</span></button>`).join('')).join('')}</div></section>
<article id="pp" hidden role="dialog" aria-modal="true"></article>`);
const ph=$('#ph'),idx=$('#idx'),pp=$('#pp'),dots=$$('.dots i',ph);
const home=swiper($('.track',ph),{loop:true,onshow(i,_,p){const s=seg[i];dots.forEach((d,j)=>d.className=j==i?'on':Math.abs(j-i)<2?'nr':'');$$('.bot [data-g]').forEach(b=>b.classList.toggle('on',(s.w?s.w.group:s.id=='gate'?'fun':'')==b.dataset.g));if(!opened)playLoop(p);try{sessionStorage.at=s.id}catch{}}});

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
 inner=swiper(tr,{onshow(i,old,p){bs.forEach((b,j)=>b.className=j<i?'d':j==i?'on':'');$$('.vd video',pp).forEach(v=>v.pause());stopLab();stopLab=()=>{};playLoop(p);if(p.dataset.lab!=null)stopLab=lab(p,W(opened));crop(p);if(top)top(i,p)},onend(d){if(d<0)shut()}});inner.to(0,true)};
/* app screens: start on the whole window, then move in on the part the words are about */
const crop=p=>{const c=$('.cr',p);if(!c)return;const r=c.dataset.r.split(',').map(Number),k=+c.dataset.k,i=c.firstElementChild,w=c.clientWidth,h=c.clientHeight,iw=Math.min(w/(r[2]-r[0]),h/(r[3]-r[1])*k),ih=iw/k,X=gsap.utils.clamp(w-iw,0,w/2-(r[0]+r[2])/2*iw),Y=ih<h?(h-ih)/2:gsap.utils.clamp(h-ih,0,h/2-(r[1]+r[3])/2*ih);i.style.width=iw+'px';i.style.height=ih+'px';const s=w/iw;gsap.fromTo(i,{x:0,y:(h-ih*s)/2,scale:s},{x:X,y:Y,scale:1,duration:.9*D,delay:.45*D,ease:'power3.inOut'})};

/* ---------- tap: the file comes apart, then each layer steps out and says what it is ---------- */
function lab(p,w){const st=$('.stk',p),cap=$('.cap',p),th=$('.ths',p),btn=$('[data-ex]',p),tabs=$('.tabs',p);let f=null,L=[],open=false,hot=-1,tm=[],dead=false;
 const later=(fn,ms)=>tm.push(setTimeout(fn,calm?Math.min(ms,60):ms)),clear=()=>{tm.forEach(clearTimeout);tm=[]};
 const say=s=>{if(cap.textContent==s)return;cap.textContent=s;if(!calm)cap.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'})};
 const btnText=()=>btn.textContent=open?tf('Put it back','رجّعها مثل أول'):tf('Take it apart','فكّك الطبقات');
 const light=i=>{hot=i;st.classList.toggle('lit',i>=0);[...st.children].forEach((e,j)=>e.classList.toggle('h',j==i));[...th.children].forEach((e,j)=>e.classList.toggle('h',j==i));if(i>=0){say(L[i][2]);th.children[i].scrollIntoView({block:'nearest',inline:'center',behavior:calm?'auto':'smooth'})}};
 const rest=()=>say(open?tf('Tap any layer to see what it does.','اضغط أي طبقة تشوف وش تسوي.'):tf(`One Photoshop file, ${FILES[f].total} layers. Tap to open it.`,`ملف فوتوشوب واحد فيه هالعدد من الطبقات: ${FILES[f].total}. اضغط وافتحه.`));
 const run=()=>{clear();open=true;light(-1);st.classList.add('ex');th.classList.add('in');btnText();say(tf(`${FILES[f].total} layers in ${FILES[f].groups} groups`,`الطبقات ${FILES[f].total} داخل ${FILES[f].groups} مجموعات`));const t0=700+L.length*60;L.forEach((_,i)=>later(()=>light(i),t0+i*1150));later(()=>{light(-1);rest()},t0+L.length*1150)};
 const back=()=>{clear();open=false;light(-1);st.classList.remove('ex');th.classList.remove('in');btnText();rest()};
 const set=n=>{if(n==f)return;clear();const same=f&&FILES[f].layers===FILES[n].layers,was=open;f=n;L=FILES[n].layers;[...tabs.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.f==n));light(-1);
  /* same template: every layer is swapped in its place, the way he does it each match */
  if(same){[...st.children].forEach((e,i)=>{const s=H(n+'-'+L[i][0]),im=new Image;im.src=s;im.decode().catch(()=>{}).then(()=>{if(dead||f!=n)return;later(()=>{const o=e.firstChild;e.append(im);im.alt='';im.draggable=false;if(calm)return o.remove();im.animate([{opacity:0,transform:'translateY(14%)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});o.animate([{opacity:1},{opacity:0}],{duration:360}).onfinish=()=>o.remove()},i*80)})})}
  else{st.className='stk lay';st.style.setProperty('--n',L.length);st.innerHTML=L.map(([k],i)=>`<div class="ly" style="--i:${i}"><img src="${H(n+'-'+k)}" alt="" draggable="false"></div>`).join('');open=false}
  th.innerHTML=L.map(([k,,x],i)=>`<button data-l="${i}" aria-label="${x}"><img src="media/psd/${n}-${k}.t.webp" alt=""></button>`).join('');th.classList.toggle('in',open);btnText();rest()};
 const tap=()=>open?back():run();btn.onclick=tap;st.onclick=tap;st.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();tap()}};
 th.onclick=e=>{const b=e.target.closest('button');if(!b)return;clear();if(!open){open=true;st.classList.add('ex');btnText()}light(+b.dataset.l==hot?-1:+b.dataset.l);if(hot<0)rest()};
 tabs.onclick=e=>{const b=e.target.closest('button');if(b){set(b.dataset.f);b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})}};
 set(w.lab.files[0]);return()=>{dead=true;clear();st.classList.remove('ex','lit')}}

/* ---------- open and close ---------- */
const enter=()=>{pp.hidden=false;gsap.killTweensOf(pp);gsap.fromTo(pp,{y:innerHeight*.18,opacity:0},{y:0,opacity:1,duration:.38*D,ease:'power3.out',clearProps:'transform,opacity',onComplete(){if(opened)ph.hidden=true}})};
function openP(id,push=true){const w=W(id);if(!w)return;opened=id;idx.hidden=true;frame(panes(w),w.c);enter();home.to(at(id),true);stopLoop();playLoop(inner.P[0]);if(push)history.pushState(null,'','#'+id);$('h2',pp).focus({preventScroll:true})}
function openA(push=true){opened='about';idx.hidden=true;stopLoop();frame(aboutPanes(),'#5b6cff');enter();if(push)history.pushState(null,'','#about')}
function shut(push=true){if(!opened)return;opened=null;stopLab();stopLab=()=>{};stopLoop();ph.hidden=false;if(push)history.pushState(null,'',location.pathname+location.search);gsap.to(pp,{y:innerHeight*.2,opacity:0,duration:.28*D,ease:'power2.in',onComplete(){if(!opened){pp.hidden=true;pp.innerHTML='';inner=null}gsap.set(pp,{clearProps:'transform,opacity'})}});playLoop(home.P[home.cur])}
const sync=()=>{const h=location.hash.slice(1);if(h==(opened||''))return;if(h=='about')openA(false);else if(W(h))openP(h,false);else shut(false)};addEventListener('popstate',sync);

/* ---------- about ---------- */
const aboutPanes=()=>`<section class="pn ab0"><div class="full">${img(H('cv-hero'))}</div><div class="tx"><h2 tabindex="-1">${t('Zaher Ahmed Al-Obaid')}</h2><p>${tf('A film graduate in Riyadh who produces, shoots, edits and designs.','خريج سينما من الرياض، أنتج وأصوّر وأمنتج وأصمّم.')}</p></div></section>`+
 CV.map((c,i)=>`<section class="pn cv" data-i="${i}"><div class="full">${img(H(c.pics[0].f.replace('.jpg',''))).replace('<img',`<img style="object-position:${c.pics[0].p}"`)}</div>${c.pics[0].fan?`<div class="sc3 up"><div class="a3"><div class="sw">${ring(['r3','g5','asia','r1'].map(X))}</div></div></div>`:''}<div class="tx"><small>${c.d}</small><h2>${c.t}</h2><p class="wr">${c.w}</p><p>${c.x}</p>${c.u?`<a class="go" href="${c.u}" target="_blank" rel="noopener">${t('Watch the episode')}</a>`:''}${c.pics.length>1?`<div class="pk">${c.pics.map((o,k)=>`<button data-k="${k}" class="${k?'':'h'}" aria-label="${tf('Photo','صورة')} ${k+1}">${img(H(o.f.replace('.jpg','')))}</button>`).join('')}</div>`:''}<a class="cred" dir="ltr" target="_blank" rel="noopener" ${c.pics[0].cr?`href="${c.pics[0].cr[1]}">${c.pics[0].cr[0]}`:'hidden>'}</a></div></section>`).join('')+
 `<section class="pn ais" style="--c:#8a4dff"><div class="tx"><h2>${t('I direct, AI assists')}</h2><p>${t('Claude helps me build tools. Firefly and other generators make test footage. I bring the idea, direct it and fix it until it holds up. The Nadina artwork is my own work in Photoshop.')}</p><div class="ail">${AIW.map(([id,q])=>`<button data-open="${id}"><span>${img(id=='stream'?H('app-stream-home'):id=='money'?H('app-maali-n4'):id=='tv'?H('tv-night'):H('imagined-loop'))}</span><b>${W(id).title}</b><em>${t(q)}</em></button>`).join('')}</div></div></section>
 <section class="pn end" style="--c:#1ad6cf"><div class="full dim">${img(H('cv-rig'))}</div><div class="tx c"><h2>${t('Have a project in mind?')}</h2><a class="em" dir="ltr" href="mailto:${CONTACT.mail}">${CONTACT.mail}</a><a class="em s" dir="ltr" href="tel:${CONTACT.tel.replace(/ /g,'')}">${CONTACT.tel}</a><a class="go" href="${CONTACT.cv}" download>${t('Download my CV')}</a></div></section>`;

/* ---------- taps ---------- */
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;
 if(b=q('.ar'))return home.step(+b.dataset.d);
 if(b=q('[data-x]'))return idx.hidden?shut():idx.hidden=true;
 if(b=q('[data-open]'))return openP(b.dataset.open);
 if(q('[data-about]'))return openA();
 if(q('[data-index]')){idx.hidden=false;gsap.from(idx,{y:60,opacity:0,duration:.3*D,ease:'power3.out',clearProps:'all'});return}
 if(b=q('[data-to]'))return home.to(at(b.dataset.to));
 if(b=q('.pl')){const h=b.parentElement,v=document.createElement('video');Object.assign(v,{src:h.dataset.film,controls:true,playsInline:true});v.setAttribute('playsinline','');h.append(v);b.remove();v.play().catch(()=>{});return}
 if(b=q('.pk button')){const s=b.closest('.cv'),o=CV[s.dataset.i].pics[b.dataset.k],f=$('.full',s),i=new Image,c=$('.cred',s);$$('.pk button',s).forEach(x=>x.classList.toggle('h',x==b));c.hidden=!o.cr;if(o.cr){c.textContent=o.cr[0];c.href=o.cr[1]}i.src=H(o.f.replace('.jpg',''));i.alt='';i.style.objectPosition=o.p;i.decode().catch(()=>{}).then(()=>{f.append(i);gsap.from(i,{opacity:0,duration:.35*D,onComplete(){while(f.children.length>1)f.firstChild.remove()}})});return}
 if((b=q('#ph .pj'))&&!q('a,button'))openP(b.dataset.id)});
addEventListener('keydown',e=>{if(e.key=='Escape')return idx.hidden?shut():idx.hidden=true;const d={ArrowRight:S,ArrowLeft:-S,ArrowDown:1,ArrowUp:-1}[e.key];if(d&&idx.hidden){e.preventDefault();(opened?inner:home).step(d)}});
addEventListener('resize',()=>{if(inner)crop(inner.P[inner.cur])});document.addEventListener('visibilitychange',()=>{if(document.hidden)stopLoop();else playLoop(opened?inner.P[inner.cur]:home.P[home.cur])});
home.to(Math.max(0,(()=>{try{return document.referrer&&location.hash?at(sessionStorage.at):0}catch{return 0}})()),true);sync();
