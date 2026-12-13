/* Opens a Photoshop file in 3D. mode 'open': scroll pulls the layers apart. mode 'daily': the same file moves from match to match. */
const P=(f,k)=>`media/psd/${f}${k?'-'+k:''}.webp`,T=(f,k)=>`media/psd/${f}-${k}.t.webp`,isAr=s=>/[\u0600-\u06ff]/.test(s);
const eye='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="2.800"/></svg>',chev='<svg class="cv" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',fold='<svg class="fo" viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M3 6.500A2.500 2.500 0 0 1 5.500 4h4l2.500 3h6.500A2.500 2.500 0 0 1 21 9.500v8a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 17.500z"/></svg>';
Object.values(FILES).forEach(f=>{f.tab=t(f.tab);if(!f.layers._t){f.layers._t=1;f.layers.forEach(l=>l[2]=t(l[2]))}});
const CARDS={g4:['03','02','04','05'],g5:['01','02','03','04','05']};
/* the tree of one file, with the two guest layouts sharing a PSD */
const treeOf=f=>{if(!CARDS[f])return TREE[f];const n=f[1];let top='';return TREE.guests.map(r=>{r=[...r];if(!r[0]){top=r[1];const m=/^(\d) guests$/.exec(top);if(m)r[3]=+(m[1]==n)}
  if(r[10]&&/^\d/.test(r[10]))r[10]=r[10][0]==n?r[10].slice(1):'';if(top==n+' guests'&&r[0]==2&&r[2]=='g'){const i=CARDS[f].indexOf(r[1]);if(i>=0)r[10]='card'+(i+1)}return r})};
const spr=(f,i)=>{const n=CARDS[f]?'guests':f;return `background-image:url(media/psd/${n}.sprite.webp);background-position:calc(var(--s)*${-(i%20)}) calc(var(--s)*${-Math.floor(i/20)})`};
const thumb=(f,r)=>r[2]=='g'?fold:`<i class="th ${r[2]=='a'?'adj':''}" ${r[4]>=0?`style="${spr(f,r[4])}"`:''}></i>`+(r[5]>=0?`<i class="th mk" style="${spr(f,r[5])}"></i>`:'');
const lname=r=>`<span class="ln ${isAr(r[1])?'ar':''}" ${isAr(r[1])?'lang="ar"':''}><bdi>${r[1]}</bdi></span>${r[6]?'<em>fx</em>':''}`;
const treeHTML=f=>{const t=treeOf(f);let h='',d=0;t.forEach((r,i)=>{while(d>r[0]){h+='</div></div>';d--}const k=r[10],g=r[2]=='g';
  h+=`<div class="tr ${r[3]?'':'off'} ${g?'g':''} ${r[7]?'clip':''}" data-i="${i}" ${k?`data-k="${k}"`:''} style="--d:${r[0]}">${k?`<button class="ey" aria-pressed="true" aria-label="Show or hide ${r[1]}">${eye}</button>`:`<span class="ey">${eye}</span>`}${g?`<button class="gr" aria-expanded="false">${chev}${fold}${lname(r)}</button>`:thumb(f,r)+lname(r)}</div>`;
  if(g){const has=t[i+1]&&t[i+1][0]>r[0];h+='<div class="kids"><div>';d++;if(!has){h+='</div></div>';d--}}});while(d-->0)h+='</div></div>';return h};
const wallHTML=f=>treeOf(f).map(r=>`<div class="tr ${r[3]?'':'off'} ${r[2]=='g'?'g':''}" style="--d:${r[0]}">${thumb(f,r)}${lname(r)}</div>`).join('');
const labTpl=w=>`<section class="lab ${w.lab.mode}" style="--lc:${w.color}"><div class="labin"><div class="lh"><h2>${w.lab.title}</h2><p>${w.lab.text}</p></div>
 <div class="stage"><div class="stack"></div></div>
 <div class="panel"><div class="ph"><span>Layers</span><span class="cnt"></span></div><div class="pi"><p></p><span class="bl"></span><span class="op"></span></div><div class="rows"><div class="tree"></div></div></div>
 <div class="tabs" role="group" aria-label="Choose a file">${w.lab.files.map(f=>`<button data-f="${f}">${FILES[f].tab}</button>`).join('')}</div></div></section>
 ${w.lab.mode=='open'?`<section class="wall"><h2></h2><p>${tf(`Dim rows are switched off. They wait in the file for the next ${w.id=='guests'?'episode':'match'}.`,`الصفوف الباهتة مطفّية، تنتظر في الملف ${w.id=='guests'?'الحلقة':'المباراة'} الجاية.`)}</p><div class="wl"></div></section>`:''}`;
let labStop=null;
function labInit(w){labStop&&labStop();labStop=null;if(DECK[w.id])return deckInit(w);if(w.id=='feed')return feedInit();if(!w.lab)return;
 const sec=$('.lab',page),st=$('.stack',sec),stage=$('.stage',sec),rows=$('.rows',sec),daily=w.lab.mode=='daily';let cur=null,slabs=[],hot=-1,pin=-1,p=0,rx=0,ry=0,drx=0,dry=0,timer=null,run=0,breath={v:0},dead=false;const off=new Set();
 const ease=gsap.parseEase('power2.inOut'),cl=gsap.utils.clamp(0,1);
 const tree=$('.tree',sec),info=$('.pi p',sec),wall=$('.wall',page);let ty=0,tt=0,stage0='',lit='',tops=[];
 const rowK=k=>$(`.tr[data-k="${k}"]`,tree),openG=(r,on)=>{if(!r||!r.classList.contains('g'))return;r.classList.toggle('open',on);$('.gr',r).setAttribute('aria-expanded',on)};
 const openTo=(r,on=true)=>{for(let k=r&&r.closest('.kids');k;k=k.parentElement.closest('.kids'))openG(k.previousElementSibling,on)};
 const wallSet=f=>{if(!wall)return;clearTimeout(wall._t);$('h2',wall).textContent=tf(`All ${FILES[f].total} layers at once`,`كل الطبقات مرة وحدة: ${FILES[f].total}`);wall._t=setTimeout(()=>{if(!dead)$('.wl',wall).innerHTML=wallHTML(f)},wall._r?0:350);wall._r=1};
 const panel=f=>{tree.innerHTML=treeHTML(f);tops=$$('.tree>.tr.g',sec);stage0=lit='';off.forEach(k=>eyeOn(k));$('.cnt',sec).textContent=`${FILES[f].total} layers, ${FILES[f].groups} groups`;infoSet(-1);wallSet(f)};
 const eyeOn=k=>$$(`.tr[data-k="${k}"]`,tree).forEach(x=>{x.classList.toggle('off',off.has(k));$('.ey',x).setAttribute('aria-pressed',!off.has(k))});
 const infoSet=i=>{const L=FILES[cur].layers[i],x=L&&rowK(L[0]),t=x&&treeOf(cur)[x.dataset.i],on=treeOf(cur).filter(z=>!z[3]).length;info.textContent=L?L[2]:daily||stage0!='shut'?tf(`${on} layers are switched off, ready for next time`,`الطبقات المطفّية: ${on}، جاهزة للمرة الجاية`):tf('Groups closed, the file reads in seconds','المجموعات مقفلة، والملف يُفهم في ثواني');$('.bl',sec).textContent=t?t[8]:'Pass through';$('.op',sec).textContent=`Opacity ${t?t[9]:100}%`};
 const look=x=>{const R=rows.clientHeight,H=tree.offsetHeight;let y=0;for(let e=x;e&&e!=tree;e=e.offsetParent)y+=e.offsetTop;tt=Math.max(0,Math.min(Math.max(0,H-R),y-R*.4))};
 const make=f=>{st.innerHTML=FILES[f].layers.map(([k])=>`<div class="slab" data-k="${k}"><img src="${P(f,k)}" alt="" draggable="false"></div>`).join('');slabs=$$('.slab',st);sec.classList.toggle('many',slabs.length>8)};
 const swap=(a,b)=>{const L=FILES[b].layers,ch=L.map(x=>x[0]).filter(k=>!['bg','ghost','fx'].includes(k)&&(k!='logo'||FILES[a].lock!=FILES[b].lock)),id=++run;
  gsap.killTweensOf(breath);gsap.to(breath,{v:daily?.62:0,duration:.7*D,ease:'power3.out'});
  panel(b);if(daily){const m=x=>ch.includes(x.dataset.k)||(x.classList.contains('g')&&ch.includes('photo')&&x.nextElementSibling.querySelector('[data-k=photo]'));$$('.tr',tree).forEach(x=>x.classList.toggle('chg',!!m(x)));const c=rowK('clubs');openG(c,true);c.classList.add('peek')}
  L.forEach(([k],i)=>{const s=slabs[i],o=$$('img',s),n=new Image;n.src=P(b,k);n.alt='';n.draggable=false;const go=()=>{if(dead)return;const keep=!ch.includes(k),dl=(daily?.35:0)+(keep?.1:.12*ch.indexOf(k));s.append(n);
    if(keep)gsap.fromTo(n,{opacity:0},{opacity:1,duration:.6*D,delay:dl*D});else if(k=='photo')gsap.fromTo(n,{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:.9*D,delay:dl*D,ease:'expo.inOut'});else gsap.fromTo(n,{yPercent:14,opacity:0},{yPercent:0,opacity:1,duration:.7*D,delay:dl*D,ease:'expo.out'});
    o.forEach(x=>gsap.to(x,{opacity:0,yPercent:k=='photo'||keep?0:-12,duration:.4*D,delay:(dl+(k=='photo'||keep?.5:0))*D,onComplete(){x.remove()}}));};
    n.decode().then(go,go)});
  if(daily)gsap.to(breath,{v:0,duration:.9*D,delay:2.1*D,ease:'power3.inOut',onComplete(){if(dead||id!=run)return;$$('.tr',tree).forEach(x=>x.classList.remove('chg'));openG(rowK('clubs'),false)}});};
 const set=f=>{if(f==cur)return;const a=cur,same=a&&FILES[a].layers===FILES[f].layers;cur=f;$$('.tabs button',sec).forEach(b=>b.setAttribute('aria-pressed',b.dataset.f==f));
  const tb=$(`.tabs [data-f=${f}]`,sec),tp=$('.tabs',sec);const A=tb.getBoundingClientRect(),B=tp.getBoundingClientRect();tp.scrollTo({left:tp.scrollLeft+A.left+A.width/2-B.left-B.width/2,behavior:calm?'auto':'smooth'});
  if(same)swap(a,f);else{off.clear();sec._hov=-1;if(a)gsap.to(st,{opacity:0,duration:.25*D,onComplete(){if(dead)return;make(f);panel(f);gsap.to(st,{opacity:1,duration:.5*D})}});else{make(f);panel(f)}}};
 const prog=()=>{const r=sec.getBoundingClientRect();return cl(-r.top/Math.max(1,r.height-innerHeight))};
 const tick=(t,dt)=>{const r=sec.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;const q=daily?0:prog(),n=slabs.length;let tp=daily?breath.v:calm?1:ease(cl((q-.04)/.34))*(1-ease(cl((q-.9)/.1)));
  const k=calm?1:1-Math.pow(.0005,(dt||16)/1000);p=daily?breath.v:p+(tp-p)*k;rx+=(drx-rx)*k;ry+=(dry-ry)*k;
  hot=sec._hov>=0?sec._hov:!daily&&q>.42&&q<.89?Math.min(n-1,Math.floor((q-.42)/.47*n)):-1;
  const W=st.offsetWidth,gap=W*Math.min(.3,2.25/n),tilt=daily?.14+p*.86:p;
  st.style.transform=`scale(${1-(innerWidth>700?.3:.42)*p}) rotateX(${14*tilt+rx}deg) rotateY(${-50*tilt+ry}deg)`;
  slabs.forEach((s,i)=>{const h=hot==i;s._h=(s._h||0)+((h?1:0)-(s._h||0))*k;const o=off.has(s.dataset.k)?0:hot>=0&&!h?.3:1;s._o=s._o==null?o:s._o+(o-s._o)*k;s.style.transform=`translate3d(${s._h*W*.12*p}px,${-s._h*W*.1*p}px,${(i-(n-1)/2)*gap*p+i*.4}px)`;s.style.opacity=s._o;s.style.setProperty('--e',(p*(.35+.65*s._h)).toFixed(3))});
  if(!daily){const sg=q<.05||q>.9?'shut':q<.4?'o'+Math.ceil((q-.05)/.3*tops.length):'all';if(sg!=stage0){const m=sg=='shut'?0:sg=='all'?1e3:+sg.slice(1);tops.forEach((g,i)=>openG(g,i<m));if(sg=='all')$$('.tr.g',tree).forEach(g=>{if(!CARDS[cur]||g.dataset.k||/^\d/.test(treeOf(cur)[g.dataset.i][1]))openG(g,true)});stage0=sg;infoSet(hot)}}
  const hk=hot>=0?FILES[cur].layers[hot][0]:'';if(lit!=hk){lit=hk;$$('.hot',tree).forEach(x=>x.classList.remove('hot'));if(hk){$$(`.tr[data-k="${hk}"]`,tree).forEach(x=>x.classList.add('hot'));openTo(rowK(hk))}infoSet(hot)}
  if(hk)look(rowK(hk));else if(daily)look(tree.querySelector('.peek.open')||tops[0]);else if(stage0[0]=='o')look(tops[Math.min(tops.length-1,+stage0.slice(1)-1)]);else tt=stage0=='all'?tt:0;
  ty+=(tt-ty)*(calm?1:1-Math.pow(.004,(dt||16)/1000));tree.style.transform=`translate3d(0,${-ty.toFixed(2)}px,0)`};
 gsap.ticker.add(tick);
 rows.onclick=e=>{const g=e.target.closest('.gr'),b=e.target.closest('button.ey');if(g)openG(g.parentElement,!g.parentElement.classList.contains('open'));else if(b){const k=b.parentElement.dataset.k;off.has(k)?off.delete(k):off.add(k);eyeOn(k)}};
 if(matchMedia('(hover:hover)').matches){rows.onpointerover=e=>{if(p<.3)return;const x=e.target.closest('.tr[data-k]');const i=x?FILES[cur].layers.findIndex(l=>l[0]==x.dataset.k):-1;sec._hov=i};rows.onpointerleave=()=>sec._hov=-1}
 let io=null;if(wall&&!calm){io=new IntersectionObserver(es=>{if(es[0].isIntersecting){io.disconnect();gsap.from($$('.wl .tr',wall),{opacity:0,x:-26,duration:.5,stagger:{amount:1.5},ease:'expo.out',clearProps:'all',onStart(){}})}},{root:page,threshold:.12});io.observe(wall)}
 let g=null;stage.onpointerdown=e=>{g={x:e.clientX,y:e.clientY,rx:drx,ry:dry};if(e.pointerType=='mouse')stage.setPointerCapture(e.pointerId)};stage.onpointermove=e=>{if(!g)return;dry=gsap.utils.clamp(-45,95,g.ry+(e.clientX-g.x)*.28);if(e.pointerType=='mouse')drx=gsap.utils.clamp(-35,35,g.rx-(e.clientY-g.y)*.2)};stage.onpointerup=stage.onpointercancel=()=>{g=null;drx=dry=0};
 const auto=()=>{timer=setTimeout(()=>{const r=sec.getBoundingClientRect();if(r.top<innerHeight*.5&&r.bottom>innerHeight*.5){const l=w.lab.files;set(l[(l.indexOf(cur)+1)%l.length])}auto()},3600)};
 $('.tabs',sec).onclick=e=>{const b=e.target.closest('button');if(b){clearTimeout(timer);set(b.dataset.f)}};
 set(w.lab.files[0]);if(daily&&!calm)auto();
 /* fetch the next files quietly so tabs never flash */
 const pre=setTimeout(()=>w.lab.files.slice(1).forEach(f=>FILES[f].layers.forEach(([k])=>{new Image().src=P(f,k)})),1800);
 labStop=()=>{dead=true;gsap.ticker.remove(tick);clearTimeout(timer);clearTimeout(pre);io&&io.disconnect();gsap.killTweensOf(breath)}}
