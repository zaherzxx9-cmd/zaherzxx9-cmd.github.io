/* Slides that explain an app with its real screens (names and figures in the screens are invented).
   Each slide: [image, title, line, part of the screen the camera frames (left, top, right, bottom), same for phones, extra screens]. 0 = whole screen. */
const DECK={
 stream:{kind:'win',bg:'#ff9f0a',ink:'#14110a',ratio:1500/940,s:[
  ['stream-home','One button gets everything ready','It opens OBS, the chat and the recording in order, then checks them before going live.',[.42,.1,.83,.585],[.42,.1,.83,.585]],
  ['stream-live','It watches the stream with me','Sound, frames, recording and all three platforms on one screen.',[.015,.1,.83,.57],[.42,.1,.83,.56]],
  ['stream-chat','Three chats in one place','Messages from every platform arrive together.',[.5,.1,.84,.58],[.5,.1,.84,.58]],
  ['stream-theme','A look for every game','One tap changes every stream screen in two seconds.',[.42,.1,.83,.4],[.418,.1,.63,.37]],
  ['stream-doctor','It fixes problems by itself','It steps in only with proof, has an hourly limit and writes down what it did.',[.22,.1,.83,.585],[.42,.1,.83,.585]],
  ['stream-clips','The best moments get cut','Press F10 or let the chat ask, and the clip is waiting after the stream.',[.28,.12,.83,.63],[.555,.2,.83,.63]]]},
 money:{kind:'pho',bg:'#b5532d',ink:'#fff6ea',ratio:390/800,s:[
  ['maali-home','Payday, already divided','Personal, debts and investing each get their share.',0,0],
  ['maali-cal','Every bill has its day','The calendar shows what is paid and what is coming.',0,0],
  ['maali-debts','When does the debt end?','Each one shows what is left and the month of its last payment.',0,0],
  ['maali-goals','When can I afford it?','Set a goal and the app works out the month.',0,0],
  ['maali-add','A payment takes seconds','Pick the type, write the amount and save.',0,0],
  ['maali-n4','Six themes with a Saudi soul','Sand and clay, Diriyah, Sadu, AlUla, coffee and royal green.',0,0,['maali-n2','maali-n3','maali-n5','maali-n6']]]}};
const A=f=>`media/app/${f}.webp`;
const deckTpl=w=>{const k=DECK[w.id];return `<section class="dk ${k.kind}" style="--dbg:${k.bg};--dink:${k.ink};--n:${k.s.length}"><div class="dki"><div class="dkt" aria-live="polite"></div><div class="dks">${k.s.map((s,i)=>`<div class="dv" data-i="${i}">${(s[5]||[]).map((f,j)=>`<div class="fr ex" style="--j:${j}"><img src="${A(f)}" alt=""></div>`).join('')}<div class="fr"><img src="${A(s[0])}" alt="${t(s[1])}" draggable="false"></div></div>`).join('')}</div><div class="dkn">${k.s.map((s,i)=>`<button data-i="${i}" aria-label="${t(s[1])}"><i></i></button>`).join('')}<small>${t('Names and numbers in these screens are made up.')}</small></div></div></section>`};
function deckInit(w){const k=DECK[w.id],sec=$('.dk',page),dv=$$('.dv',sec),tx=$('.dkt',sec),nav=$$('.dkn button',sec),n=k.s.length,cl=gsap.utils.clamp(0,1),ez=gsap.parseEase('power2.inOut'),mix=(a,b,f)=>a+(b-a)*f;let cur=-1,pos=0;
 const words=s=>s.split(' ').map(x=>`<span class="w"><span>${x}</span></span>`).join(' ');
 const show=i=>{cur=i;const s=k.s[i];tx.innerHTML=`<h2>${words(t(s[1]))}</h2><p>${t(s[2])}</p>`;nav.forEach((b,j)=>b.setAttribute('aria-current',j==i));gsap.from($$('h2 .w>span',tx),{yPercent:120,duration:.8*D,stagger:.045*D,ease:'expo.out'});gsap.from($('p',tx),{y:24,opacity:0,duration:.7*D,delay:.15*D,ease:'expo.out'})};
 const tick=(_,dt)=>{const r=sec.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;const q=cl(-r.top/Math.max(1,r.height-innerHeight))*n;pos=calm?q:pos+(q-pos)*(1-Math.pow(.00002,(dt||16)/1000));
  const i=Math.min(n-1,Math.floor(pos)),f=pos-i,go=i<n-1?ez(cl((f-.62)/.38)):0,p=i+go,c=Math.round(p);if(c!=cur)show(c);
  nav.forEach((b,j)=>b.firstChild.style.setProperty('--p',j<i?1:j==i?cl(f/.9).toFixed(3):0));
  dv.forEach((e,j)=>{const d=j-p,on=d>-1.6&&d<1;e.style.visibility=on?'visible':'hidden';if(!on)return;e.style.zIndex=j;
   e.style.transform=d>0?`translateY(${(d*125).toFixed(2)}%) rotateX(${(calm?0:-28*d).toFixed(2)}deg) rotate(${(calm?0:(j%2?5:-5)*d).toFixed(2)}deg)`:`translateY(${(d*7).toFixed(2)}%) scale(${(1+d*.1).toFixed(4)})`;e.style.opacity=d<-.6?Math.max(0,1.6+d):1;
   const s=k.s[j],z=ez(cl(((j==i?f:j<i?1:0)-.08)/.42)),fr=e.lastElementChild,im=fr.firstChild,W=fr.clientWidth,H=fr.clientHeight,bw=Math.max(W,H*k.ratio),bh=bw/k.ratio,R=s[W<600?4:3],Z1=R?Math.max(1,Math.min(W/(R[2]-R[0])/bw,H/(R[3]-R[1])/bh)):1,Z=calm?Z1:mix(R?1:1.16,Z1,z),X=mix(.6,R?(R[0]+R[2])/2:.5,calm?1:z),Y=mix(R?.4:.2,R?(R[1]+R[3])/2:.5,calm?1:z),lim=(v,m)=>Math.max(m,Math.min(0,v));
   im.style.width=bw+'px';im.style.height=bh+'px';im.style.transform=`translate(${lim(W/2-X*bw*Z,W-bw*Z).toFixed(1)}px,${lim(H/2-Y*bh*Z,H-bh*Z).toFixed(1)}px) scale(${Z.toFixed(4)})`;if(s[5])e.style.setProperty('--f',z.toFixed(3))})};
 nav.forEach(b=>b.onclick=()=>page.scrollTo({top:sec.offsetTop+(sec.offsetHeight-innerHeight)*(+b.dataset.i+.5)/n,behavior:calm?'auto':'smooth'}));
 gsap.ticker.add(tick);labStop=()=>gsap.ticker.remove(tick)}
