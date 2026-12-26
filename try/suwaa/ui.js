/* واجهة «صواع»: كل الضغطات تمر من data-a، وكل حساب يجي من المحرك E */
var MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
var DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
var THEMES=[['n1','رمل وطين',['#f3ebdf','#b5532d','#4f7a3a']],['n2','طين الدرعية',['#d9b994','#8b4a2b','#f6ead8']],['n3','سدو ليلي',['#160d0b','#d8342a','#efe2c6']],['n4','العُلا',['#f7d9b5','#eeb184','#b8481b']],['n5','قهوة وهيل',['#24170f','#c8a45c','#a7c080']],['n6','أخضر ملكي',['#f6f3ea','#00563b','#c8a45c']]];
var SPLITS=[['أثلاث',33.34,33.33,33.33],['50 / 30 / 20',50,30,20],['40 / 40 / 20',40,40,20]];
var KEY='suwaa-demo',BAD=null,D=null,DEMO=false,V='home',SV=0,CM=0,CS=null,MODE='month',YR=null,COL=-1,OB=null;

/* ---------- أدوات ---------- */
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function f0(x){x=E.r2(x);return (x===0?0:x).toLocaleString('en-US',{maximumFractionDigits:2})}
/* يقبل ١٢٣٤ و 1,234 و 1234.5 */
function num(s){s=String(s==null?'':s).replace(/[٠-٩]/g,function(c){return '٠١٢٣٤٥٦٧٨٩'.indexOf(c)}).replace(/[۰-۹]/g,function(c){return '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)}).replace(/٫/g,'.').trim();
  if(!/^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,3}(?:٬\d{3})+)(?:\.\d{1,2})?$|^\.\d{1,2}$/.test(s))return NaN;
  const parts=s.replace(/[,٬]/g,'').split('.');
  const cents=Number(parts[0])*100+Number((parts[1]||'').padEnd(2,'0'));
  return Number.isSafeInteger(cents)&&cents<=99999999999900?cents/100:NaN}
function val(id,must){var v=num($(id).value);if($(id).value.trim()===''&&!must)return 0;if(isNaN(v)){$(id).focus();if($(id).value.replace(/[^0-9٠-٩۰-۹]/g,'').length>14)throw new Error('المبلغ أكبر من الحد المسموح');throw new Error('تحقّق من الرقم. مثال صحيح ١٢٫٥٠، بحد أقصى منزلتين')}return v}
function txt(id,m){var v=$(id).value.trim();if(!v&&m){$(id).focus();throw new Error(m)}return v.slice(0,60)}
function now(){return E.pd(new Date())}
function mName(k){var i=E.idx(k);return MONTHS[i%12]+' '+Math.floor(i/12)}
function dShort(s){var d=E.pd(s);return DAYS[d.getDay()]+' '+d.getDate()+' '+MONTHS[d.getMonth()]}
function hijri(d,o){try{return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn',o).format(d)}catch(e){return ''}}
function cur(){return '<span class="cur">ر.س</span>'}
function by(a,id){return a.filter(function(x){return x.id===id})[0]}
function toast(m){var t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove('on')},2600)}

/* ---------- الحفظ داخل الجهاز ---------- */
function load(){var r=null;try{r=localStorage.getItem(KEY)}catch(e){}
  if(r){try{var x=JSON.parse(r);if(E.valid(x)){D=x;return}}catch(e){}BAD=r;try{localStorage.setItem(KEY+'-bad',r)}catch(e){}}
  D=E.blank()}
function commit(n,msg){if(!E.valid(n))throw new Error('راجع القيم، تعذّر اعتماد البيانات بأمان');if(!DEMO){try{localStorage.setItem(KEY,JSON.stringify(n))}catch(e){throw new Error('ما قدرت أحفظ، الجوال ممتلي')}}D=n;close_();render();if(msg)toast(msg)}

/* ---------- قوالب ---------- */
function head(t,sub){return '<div class="top"><div class="t h">'+t+'</div><span class="mut">'+(sub||'')+'</span></div>'}
function btn(t,a,c){return '<button class="btn '+(c||'')+'" data-a="'+a+'">'+t+'</button>'}
function inp(id,l,v,ph,x){return '<label class="f" for="'+id+'">'+l+'</label><input id="'+id+'" value="'+esc(v==null?'':v)+'" placeholder="'+esc(ph||'')+'" autocomplete="off" '+(x||'')+'>'}
function money(id,l,v,ph){return inp(id,l,v===0||v==null?'':v,ph||'0','inputmode="decimal"')}
function amtIn(id,l,v){return '<label class="f" for="'+id+'">'+l+'</label><input id="'+id+'" class="amt" inputmode="decimal" autocomplete="off" placeholder="0" value="'+(v||'')+'">'}
function ttl(t,s){return '<div class="h st">'+t+'</div>'+(s?'<div class="note ce">'+s+'</div>':'')}
function sheet(h){$('toast').classList.remove('on');var s=$('sheet');s.innerHTML='<div class="grab"></div>'+h;s.scrollTop=0;s.classList.add('on');$('dim').classList.add('on')}
function keys(r){[].forEach.call(r.querySelectorAll('[data-a]:not(button):not(input)'),function(e){e.tabIndex=0;e.setAttribute('role','button')})}
var pendingOut=null;
function close_(){pendingOut=null;$('sheet').classList.remove('on');$('dim').classList.remove('on')}
function stat(l,n,c,s){return '<div class="card"><div class="mut">'+l+'</div><div class="n h '+(c||'')+'">'+n+'</div>'+(s?'<div class="note">'+s+'</div>':'')+'</div>'}
function chips(name,list,v){return '<div class="chips" data-n="'+name+'">'+list.map(function(x){return '<button type="button" class="chip'+(x[0]===v?' on':'')+'" data-a="chip" data-v="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>'}
function chipV(name){var e=document.querySelector('[data-n="'+name+'"] .chip.on');return e?e.dataset.v:''}

/* ---------- كلام يتلطّف مع اللقب: [بداية وماشي صح، مسؤول وقدوة، أسطورة] ---------- */
var SAY={
 hi:['هلا {n} 👋','يا هلا {n} ✨','حيّ الأسطورة {n} 👑'],
 out:['انتبه، السحب ينقص درجتك.','فلوسك وأنت أدرى، بس درجتك بتنزل شوي.','تستاهل، وأمورك بالسليم 👑'],
 outOk:['انسجل السحب','انسجل، وأنت قدّها','انسجل، الله يهنيك فيها 👑'],
 paid:['سددته ✓','كفو، سددته ✓','ما قصّرت يا أسطورة ✓'],
 weak:['الشهر الجاي فرصة جديدة. ابدأ بخطوة: خل أول سحب يكون للضروري.','شهر وعدّى، وسجلك أقوى منه.','حتى الأساطير يمر عليهم شهر ثقيل. ترجع أقوى.'],
 good:['شغل حلو، كمّل كذا 👏','هذا اللي متعودين عليه منك 👏','ولا شهر يكسرك 👑'],
 none:['ما سحبت شي 👏','ولا سحبة، انضباطك واضح 👏','ولا سحبة. طبيعي، أسطورة 👑']};
function say(k){var l=E.rank(D).lv;return SAY[k][l<2?0:l<4?1:2]}
/* معيّن «صواع» من معدن اللقب: طين، نحاس، فضة، ذهب، أسود بذهب */
var METAL=[['#b5532d','#8f3f20'],['#e0935f','#8e4a22'],['#f4f4f4','#858d95'],['#ffe9a3','#b07a14'],['#ffe9a3','#b07a14']],GID=0;
function gem(l,z){var m=METAL[l],i='mg'+(++GID),f='url(#'+i+')';return '<svg class="gem" width="'+z+'" height="'+z+'" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="'+i+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+m[0]+'"/><stop offset=".5" stop-color="'+m[1]+'"/><stop offset=".62" stop-color="'+m[0]+'"/><stop offset="1" stop-color="'+m[1]+'"/></linearGradient></defs>'+(l>2?'<path d="M50 2L98 50L50 98L2 50Z" fill="none" stroke="'+f+'" stroke-width="3"/>':'')+'<path d="M50 10L90 50L50 90L10 50Z" fill="'+f+'"/><path d="M50 28L72 50L50 72L28 50Z" fill="'+(l===4?'#17120c':'#fffaf1')+'"/><path d="M50 40L60 50L50 60L40 50Z" fill="'+f+'"/></svg>'}
var GEMZ=[60,66,72,80,86],GIFT=['','بطاقة لقبك صارت نحاس.','بطاقتك صارت فضة، وكلامنا معك صار ألطف.','بطاقتك صارت ذهب ولها لمعة.','انفتح لك شكل «أسود وذهب» الخاص بالأساطير.'];
function levelUp(r,next){sheet('<div class="ce up m'+r.lv+'">'+gem(r.lv,150)+'<div class="mut">مبروك! لقبك الجديد</div><div class="h t1">'+r.name+'</div><div class="note big2">'+GIFT[r.lv]+'</div></div>'+btn(next?'كمّل للراتب ‹':'يا سلام 🎉',next||'x'))}
function look(){return D.start&&E.rank(D).lv===4&&D.legend!==false?'n7':D.theme}
function rankCard(mini){var r=E.rank(D),t=E.traits(D),w=r.lv<4?(r.left===1?'باقي شهر زين واحد':r.left===2?'باقي شهرين زينين':'باقي '+r.left+(r.left>10?' شهر زين':' شهور زينة'))+' وتصير «'+r.next+'»':'وصلت القمة 👑';
  return '<div class="card rank m'+r.lv+'"'+(mini?' data-a="go:rank"':'')+'><div class="flex"><div><div class="mut">لقبك</div><div class="h s22 rname">'+r.name+'</div></div>'+gem(r.lv,GEMZ[r.lv])+'</div><div class="rline"><i style="width:'+Math.max(4,r.pct)+'%"></i></div><div class="note">'+w+(r.bad&&r.lv?' · <b class="rd">'+(r.risk===1?'شهر ضعيف ثاني ينزّل لقبك':'انتبه، تحتاج تعوّض')+'</b>':'')+'</div>'+(t.length?'<div class="tags">'+t.map(function(x){return '<span class="pill">'+x.name+'</span>'}).join('')+'</div>':'')+'</div>'}
function vRank(){var r=E.rank(D),t=E.traits(D);
  return back('لقبك')+rankCard()+(t.length?'<div class="card"><div class="h s18">أسلوبك</div>'+t.map(function(x){return '<div class="pd"><b>'+x.name+'</b><div class="note">'+x.hint+'</div></div>'}).join('')+'</div>':'')+'<div class="card"><div class="h s18">الطريق</div>'+E.RANKS.map(function(x,i){return '<div class="line"><span class="row"><span class="'+(i>r.lv?'off':'')+'">'+gem(i,38)+'</span><span>'+x.name+'</span></span><span class="note">'+(i<r.lv?'وصلته ✓':i===r.lv?'أنت هنا':'بعد '+(E.RANKS[i-1].up===1?'شهر':E.RANKS[i-1].up+(E.RANKS[i-1].up>10?' شهر':' شهور'))+' من اللي قبله')+'</span></div>'}).join('')+'</div><div class="card note big2"><b>كيف ينحسب؟</b><br>• الشهر الزين: درجته جيد جداً أو أعلى والتزاماته مسددة. في أول لقب يكفي جيد.<br>• الشهر الضعيف أو اللي ما تسددت التزاماته ينقّص الخط.<br>• كل ما ارتفع لقبك، صار الطلوع والنزول أبطأ.</div>'}

/* ---------- خطر الالتزامات ---------- */
function riskH(more){var r=E.risk(D,more),t=['🟢 مرتاح','🟡 انتبه','🔴 خطر'][r.lvl];
  return '<div class="risk k'+r.lvl+'"><div class="flex"><b class="h s18">'+t+'</b><span class="note">'+f0(r.need)+' من '+f0(r.share)+' بالشهر</span></div><div class="rsegs"><i class="'+(r.lvl===0?'on':'')+'"></i><i class="'+(r.lvl===1?'on':'')+'"></i><i class="'+(r.lvl===2?'on':'')+'"></i></div><div>'+(r.lvl===0?'مساحتك لالتزام جديد: <b>'+f0(r.room)+'</b> بالشهر':r.lvl===1?'تاكل من ادخارك <b>'+f0(r.fromSave)+'</b> كل شهر، ويبقى منه '+f0(r.save)+'. لا تدخل التزام جديد.':'أكلت ادخار الشهر كله، وزايدة <b>'+f0(r.eat)+'</b>. تنسحب من ادخارك القديم، وإذا خلص '+(r.me>=0?'يصير مصروفك '+f0(r.me)+' بس.':'ما يكفيها راتبك كله.'))+'</div></div>'}

/* ---------- التنبيهات اللي لازم يسويها ---------- */
function todo(){var o=E.openCycles(D,now());
  if(o.missed)return '<div class="card warn"><div class="h s18">👋 طوّلت علينا!</div><div class="note">فيه '+monthsText(o.missed+1)+' ما انسجلت. اكتب كم معك الحين وأنا أرتّب الباقي.</div>'+btn('رتّب أوراقي','arrange')+'</div>';
  if(!o.open)return '<div class="card warn"><div class="h s18">💰 بانتظار راتبك</div><div class="note">شهر '+MONTHS[o.last%12]+' مقفل. أول ما ينزل الراتب سجّله ونبدأ الجديد.</div>'+btn('نزل راتبي ✓','salary')+'</div>';
  if(o.needSalary)return '<div class="card warn"><div class="h s18">💰 نزل راتبك؟</div><div class="note">نقفل شهر '+MONTHS[o.last%12]+' ونبدأ الجديد. وإذا تأخر خذ راحتك، الشهر يبقى مفتوح.</div>'+btn('نزل راتبي ✓','closeM:'+o.needClose)+'</div>';
  return ''}
function early(){var o=E.openCycles(D,now());return o.early&&o.open&&E.days(o.cur.start,now())>0?'<button class="lnk" data-a="closeM:'+E.keyOf(o.last)+'">نزل راتبي بدري؟</button>':''}

/* ---------- الرئيسية ---------- */
function monthsText(n){return n===1?'شهر واحد':n===2?'شهرين':n+(n%100>=3&&n%100<=10?' شهور':' شهر')}
function daysText(n){return n===1?'يوم واحد':n===2?'يومين':n+(n>=3&&n<=10?' أيام':' يومًا')}
function vHome(){
  var t=now(),o=E.openCycles(D,t),c=o.cur,p=E.pools(D),m=E.month(D,c.key),w=E.waiting(D),left=Math.max(0,E.days(t,c.end)),it=E.items(D,c.key),done=it.filter(function(x){return x.paid}).length;
  var h=head(say('hi').replace('{n}',esc(D.name)),t.getDate()+' '+MONTHS[t.getMonth()]);h+=todo();
  h+='<div class="card hero" data-a="go:save"><div class="mut">كل ادخاري</div><div class="big h">'+f0(p.total)+cur()+'</div>'+(w?'<div class="mut">وتنتظر '+f0(w)+' من الناس، ويصير <b>'+f0(p.total+w)+'</b></div>':'')+'</div>';
  if(o.open)h+='<div class="row2 qa">'+btn('سجّل سحب','out:month','ghost')+btn('+ دخل إضافي','in','ghost')+'</div>';
  h+='<div class="three">'+stat('درجتك',m.grade?m.grade.name:'—',m.grade?['gr','gr','ac','ac','rd'][m.grade.lvl]:'',m.grade?m.sup?'+'+f0(m.free):Math.round(m.pct)+'%':m.graded?'سدد التزاماتك':'تبدأ مع الراتب الجاي')+stat('الراتب الجاي',left===0?'اليوم':left===1?'بكرة':left===2?'يومين':left,'ac',left<3?'':left<=10?'أيام':'يومًا')+stat('التزاماتي',done+'/'+it.length,done===it.length?'gr':'','مسددة')+'</div>';
  h+=rankCard(1);if(it.length)h+=billsCard(it,!o.open);
  var g=E.goals(D,t)[0];if(g)h+='<div class="card" data-a="go:goals"><div class="flex"><div class="h s18">'+esc(g.g.emoji||'🎯')+' '+esc(g.g.name)+'</div><div class="h gr">'+whenT(g.when)+'</div></div><div class="bar"><i style="width:'+g.pct+'%"></i></div></div>';
  var y=E.project(D,t,12)[11];h+='<div class="card" data-a="year"><div class="flex"><div><div class="mut">بعد سنة بيكون ادخارك</div><div class="h s22 gr">'+f0(y.total)+cur()+'</div></div><span class="pill">شوف 10 سنوات ‹</span></div></div>';
  return h+early()}
function whenT(w){return !w?'بعيد شوي':w==='now'?'تقدر الحين ✓':mName(w)}
function billsCard(it,lock){return '<div class="card"><div class="flex"><div class="h s18">📋 التزامات الشهر</div><span class="pill">'+f0(E.sum(it,function(x){return x.left}))+' باقي</span></div>'+it.map(function(b){
    return '<div class="line tap"'+(lock||b.gone?'':' data-a="bill:'+b.kind+':'+b.id+'"')+'><span class="row"><span class="ck'+(b.paid?' on':'')+'">'+(b.paid?'✓':'')+'</span><span class="'+(b.paid?'dn':'')+'">'+esc(b.name)+(b.kind==='debt'?' <span class="note">قسط</span>':'')+'</span></span><b>'+f0(b.paid?b.paidAmt:b.left)+'</b></div>'}).join('')+(lock?'':'<div class="note">اضغط على الالتزام إذا سددته</div>')+'</div>'}

/* ---------- الادخار ---------- */
function vSave(){
  var t=now(),c=E.cycleAt(D,t),p=E.pools(D),w=E.waiting(D),k=E.keyOf(c.i+SV),m=E.month(D,k),open=SV===0,live=open&&!m.close,h=head('الادخار 🏺');h+=todo();
  h+='<div class="card sum3"><div data-a="go:owed"><div class="mut">تنتظره من الناس</div><div class="h s22 ac">'+f0(w)+'</div></div><span class="op">+</span><div><div class="mut">كل ادخاري</div><div class="h s22">'+f0(p.total)+'</div></div><span class="op">=</span><div><div class="mut">بيصير</div><div class="h s22 gr">'+f0(p.total+w)+'</div></div></div>';
  h+='<div class="card"><div class="flex"><button class="calnav" data-a="sv:-1" aria-label="الشهر اللي فات">›</button><div class="h s18">'+(open?'هالشهر':mName(k))+'</div><button class="calnav" data-a="sv:1" aria-label="الشهر الجاي"'+(open?' disabled':'')+'>‹</button></div>';
  if(!m.salary)h+='<div class="empty">'+(m.close&&m.close.skipped?'هالشهر ما انسجل':open?'ينزل الراتب ونبدأ نحسب':'ما فيه بيانات لهالشهر')+'</div></div>';
  else{
    h+='<div class="ce"><div class="mut mt">المبلغ الأساسي</div><div class="big h">'+f0(m.base)+cur()+'</div></div>';
    if(m.grade)h+='<div class="grade g'+m.grade.lvl+(m.sup?' sup':'')+'"><div class="flex"><b class="h">'+m.grade.name+'</b><b>'+(m.sup?'فوق الأساسي بـ'+f0(m.free):Math.round(m.pct)+'%')+'</b></div><div class="segs">'+[4,3,2,1,0].map(function(i){return '<i class="'+(i>=m.grade.lvl?'on':'')+'"></i>'}).join('')+'</div><div class="note">'+m.grade.hint+(m.auto?' · نقصت '+f0(m.auto)+' بسبب الالتزامات':'')+'</div></div>';
    else h+='<div class="grade"><div class="note ce">'+(m.close&&m.close.skipped?'هالشهر بدون درجة لأنه ما انسجل كامل':m.graded?'راتبك ما يتحمل ادخار الحين، فدرجتك على سداد التزاماتك: '+Math.round(m.pct)+'%':'هذا شهر البداية، ودرجتك تبدأ مع الراتب الجاي')+'</div></div>';
    if(live&&m.free>0)h+='<div class="free"><div><div class="note">تقدر تسحب وتبقى «ممتاز»</div><b class="h s22">'+f0(Math.min(m.free,p.total))+'</b></div><button class="btn sm" data-a="out:month:'+Math.min(m.free,p.total)+'">اسحب</button></div>';
    if(live)h+='<div class="three mt"><div class="card in"><div class="mut">باقي من هالشهر</div><div class="n h gr">'+f0(p.month)+'</div><button class="lnk" data-a="out:month">اسحب منه</button></div><div class="card in"><div class="mut">من شهور قبل</div><div class="n h gr">'+f0(p.prior)+'</div><button class="lnk" data-a="out:total">اسحب منه</button></div></div>';
    h+='</div><div class="card"><div class="flex"><div class="h s18">السحوبات</div><span class="pill">'+f0(E.sum(m.outs,function(x){return x.amount}))+'</span></div>';
    h+=m.outs.length?'<table class="ot"><thead><tr><th>التاريخ</th><th>السبب</th><th>المبلغ</th></tr></thead><tbody>'+m.outs.map(function(x){var d=E.pd(x.date);return '<tr'+(x.id?' data-a="tx:'+x.id+'"':'')+'><td><b>'+d.getDate()+'</b> '+MONTHS[d.getMonth()]+'</td><td>'+esc(x.why)+(x.kind==='unrec'?'<small>اضغط ووضّح وين راحت</small>':x.kind==='auto'?'<small>تلقائي</small>':x.kind==='goal'?'<small>هدف، ما ينقص الدرجة</small>':'<small>'+(x.from==='total'?'من شهور قبل':'من هالشهر')+'</small>')+'</td><td class="rd">'+f0(x.amount)+'</td></tr>'}).join('')+'</tbody></table>':'<div class="empty">'+say('none')+'</div>';
    var ins=D.tx.filter(function(x){return x.type==='in'&&x.key===k});if(ins.length)h+='<div class="h s16 mt">دخل الادخار</div>'+ins.map(function(x){return '<div class="line tap" data-a="tx:'+x.id+'"><span>'+esc(x.note||'إيداع')+'<br><span class="note">'+dShort(x.date)+'</span></span><b class="gr">+'+f0(x.amount)+'</b></div>'}).join('')}
  h+='</div>';
  if(live&&m.salary)h+='<div class="row2">'+btn('+ دخل إضافي','in','ghost')+btn('نزل راتبي','closeM:'+c.key,'ghost')+'</div>';
  return h}

/* ---------- الالتزامات ---------- */
function vBills(){
  var t=now(),o=E.openCycles(D,t),c=o.cur,it=E.items(D,c.key),s=E.salaryTx(D,c.key)||E.split(D,D.salary),nd=E.need(D,c.key),ov=E.r2(nd-s.ob),eat=E.N(E.pools(D).eat[c.key]),h=head('الالتزامات 🧾');h+=todo()+'<div class="card">'+riskH(0)+'</div>';
  h+='<div class="card hero"><div class="flex"><div><div class="mut">عليك هالشهر</div><div class="big h">'+f0(nd)+'</div></div><div class="le"><div class="mut">حصتها من الراتب</div><div class="h s22">'+f0(s.ob)+'</div></div></div><div class="bar"><i style="width:'+Math.min(100,s.ob?nd/s.ob*100:100)+'%"></i></div><div class="mut">'+(ov>0?'زايدة '+f0(ov)+(eat?'، منها '+f0(ov-eat)+' من ادخارك و<b class="rd">'+f0(eat)+' من مصروفك</b>':'، وتنسحب من الادخار تلقائي'):'باقي من حصتها '+f0(-ov)+'، وتروح للادخار آخر الشهر')+'</div></div>';
  if(it.length)h+=billsCard(it,!o.open);
  h+='<div class="card"><div class="flex"><div class="h s18">الثابت كل شهر</div><button class="btn sm" data-a="eFixed:">+ أضف</button></div>'+(D.fixed.length?D.fixed.map(function(f){return '<div class="line tap" data-a="eFixed:'+f.id+'"><span>'+esc(f.name)+(f.day?' <span class="note">يوم '+f.day+'</span>':'')+'</span><b>'+f0(f.amount)+'</b></div>'}).join(''):'<div class="empty">مثل النت والإيجار والنادي</div>')+'</div>';
  var df=E.debtFree(D,t);
  h+='<div class="card"><div class="flex"><div class="h s18">الديون</div><button class="btn sm" data-a="eDebt:">+ أضف</button></div>'+(D.debts.length?D.debts.map(function(d){var r=E.debtRem(D,d),pc=d.total?Math.min(100,(d.total-r)/d.total*100):100;return '<div class="tap pd" data-a="eDebt:'+d.id+'"><div class="flex"><b>'+esc(d.name)+'</b><span class="h '+(r?'rd':'gr')+'">'+(r?'باقي '+f0(r):'خالص ✓')+'</span></div><div class="bar"><i style="width:'+pc+'%"></i></div>'+(r?'<div class="note">'+(d.monthly?'قسط '+f0(d.monthly)+'، باقي '+monthsText(Math.ceil(E.r2(r/d.monthly))):'بدون قسط شهري')+'</div>':'')+'</div>'}).join(''):'<div class="empty">ما عليك ديون 🎉</div>')+(df?'<div class="note">'+(df==='never'?'فيه دين بدون قسط، حط له قسط عشان أحسب متى يخلص':'تخلص ديونك: <b class="gr">'+mName(df)+'</b>')+'</div>':'')+'</div>';
  return h}

/* ---------- التقويم ---------- */
function seg(){return '<div class="seg"><button class="'+(MODE==='month'?'on':'')+'" data-a="mode:month">شهري</button><button class="'+(MODE==='year'?'on':'')+'" data-a="mode:year">سنوي</button></div>'}
function dayItems(y,m){
  var out=[],t=now(),a=new Date(y,m,1),b=new Date(y,m+1,0);function inM(d){return d>=a&&d<=b}
  for(var i=y*12+m-1;i<=y*12+m+1;i++){var c=E.cyc(D,i),s=E.salaryTx(D,c.key);if(inM(c.start))out.push({d:c.start,k:'pay',t:'الراتب',a:s?s.amount:D.salary});
    if(E.closeOf(D,c.key)||(c.end<=t&&c.key!==E.cycleAt(D,t).key))continue;
    (c.start<=t?E.items(D,c.key):D.fixed.map(function(f){return {kind:'bill',id:f.id,name:f.name,day:f.day,left:f.amount}})).forEach(function(x){
      var d=c.start;if(x.day){d=new Date(c.start.getFullYear(),c.start.getMonth(),x.day);if(d<c.start)d=new Date(c.start.getFullYear(),c.start.getMonth()+1,x.day);if(d>=c.end)d=c.start}
      if(inM(d)&&!x.gone)out.push({d:d,k:'bill',t:x.name,a:x.paid?x.paidAmt:x.left,ok:x.paid})})}
  var E0=E.project(D,t,125);D.debts.forEach(function(d){for(var i=y*12+m-1;i<=y*12+m+1;i++){var c=E.cyc(D,i),j=E0.findIndex(function(x){return x.i===i});if(j<0||!inM(c.start)||c.start<=t)continue;var r=E.debtRem(D,d)-d.monthly*j;if(d.monthly&&r>0)out.push({d:c.start,k:'bill',t:'قسط '+d.name,a:Math.min(d.monthly,r)})}});
  [y*12+m-1,y*12+m].forEach(function(i){E.outs(D,E.keyOf(i)).forEach(function(x){var d=E.pd(x.date);if(inM(d))out.push({d:d,k:'out',t:x.why,a:x.amount})})});
  D.tx.forEach(function(x){var d=E.pd(x.date);if(x.type==='in'&&inM(d))out.push({d:d,k:'in',t:x.note||'إيداع',a:x.amount})});
  D.events.forEach(function(e){var d=E.pd(e.date);if(e.monthly){var n=new Date(y,m,Math.min(d.getDate(),b.getDate()));if(n>=d)out.push({d:n,k:'ev',t:e.title,a:e.amount,id:e.id})}else if(inM(d))out.push({d:d,k:'ev',t:e.title,a:e.amount,id:e.id})});
  return out.sort(function(x,z){return x.d-z.d})}
var ICO={pay:'💰',bill:'🧾',out:'🔻',in:'🟢',ev:'🔔'};
function dayLine(x){return '<div class="line'+(x.id?' tap" data-a="eEvent:'+x.id:'')+'"><span class="row"><span>'+(x.ok?'✅':ICO[x.k])+'</span><span>'+esc(x.t)+'</span></span><b class="'+(x.k==='out'?'rd':x.k==='pay'||x.k==='in'?'gr':'')+'">'+(x.a?f0(x.a):'')+'</b></div>'}
function same(a,b){return a&&b&&a.getTime()===b.getTime()}
function vCal(){
  if(MODE==='year')return vYear();
  var t=now(),b=new Date(t.getFullYear(),t.getMonth()+CM,1),y=b.getFullYear(),m=b.getMonth(),it=dayItems(y,m),n=new Date(y,m+1,0).getDate(),h=head('التقويم 📅',hijri(new Date(y,m,15),{month:'long',year:'numeric'}))+seg();
  h+='<div class="card"><div class="flex"><button class="calnav" data-a="cm:-1" aria-label="الشهر اللي فات">›</button><div class="h s20" data-a="cm:0">'+MONTHS[m]+' '+y+'</div><button class="calnav" data-a="cm:1" aria-label="الشهر الجاي"'+(CM>=120?' disabled':'')+'>‹</button></div><div class="cgrid">'+['أحد','اثن','ثلا','أرب','خمي','جمع','سبت'].map(function(d){return '<div class="cw">'+d+'</div>'}).join('');
  for(var i=0;i<b.getDay();i++)h+='<div></div>';
  for(var d=1;d<=n;d++){var dt=new Date(y,m,d),x=it.filter(function(q){return same(q.d,dt)}),ks={};x.forEach(function(q){ks[q.k==='bill'&&q.ok?'in':q.k]=1});
    h+='<button class="cd'+(ks.pay?' pay':'')+(same(dt,t)?' now':'')+(same(dt,CS)?' sel':'')+'" data-a="day:'+d+'">'+d+'<span class="dots">'+['bill','out','in','ev'].filter(function(k){return ks[k]}).map(function(k){return '<i class="d-'+k+'"></i>'}).join('')+'</span></button>'}
  h+='</div><div class="legend"><span><i class="d-pay"></i>راتب</span><span><i class="d-bill"></i>التزام</span><span><i class="d-out"></i>سحب</span><span><i class="d-in"></i>دخل أو مسدد</span><span><i class="d-ev"></i>موعدك</span></div></div>';
  if(CS){var s=it.filter(function(q){return same(q.d,CS)});h+='<div class="card" id="dayc"><div class="flex"><div class="h s18">'+dShort(CS)+'</div><span class="mut">'+hijri(CS,{day:'numeric',month:'long'})+'</span></div>'+(s.length?s.map(dayLine).join(''):'<div class="empty">ما فيه شي هاليوم</div>')+btn('+ موعد في هاليوم','eEvent::'+E.ymd(CS),'ghost')+'</div>'}
  else{var up=it.filter(function(q){return (CM!==0||q.d>=t)&&!q.ok});h+='<div class="card"><div class="h s18">'+(CM===0?'الجاي هالشهر':'وش في هالشهر')+'</div>'+(up.length?up.map(function(q){return '<div class="dh">'+DAYS[q.d.getDay()]+' '+q.d.getDate()+'</div>'+dayLine(q)}).join(''):'<div class="empty">ما فيه شي</div>')+'</div>'}
  return h}

/* ---------- السنوي: عناوين ثابتة، ضغطة = أخضر، ضغطة مطوّلة = شرح ---------- */
var COLS=[
 ['الراتب','salary','الراتب اللي نزل، أو اللي نتوقع ينزل.',function(r){return 'راتبك المسجل: '+f0(r.salary)}],
 ['مصروفي','me','حصتك لك. اصرفها بكيفك، وما نسجل وش شريت.',function(r){var m=E.split(D,r.salary).me;return 'حصتك من '+f0(r.salary)+' هي '+f0(m)+(r.me<m?' ناقص '+f0(m-r.me)+' راحت للالتزامات = '+f0(r.me):'')}],
 ['التزاماتي','need','كل شي لازم تدفعه: الثابت مثل النت، وأقساط الديون.',function(r){return 'الثابت '+f0(E.sum(D.fixed,function(x){return x.amount}))+' + الأقساط '+f0(r.need-E.sum(D.fixed,function(x){return x.amount}))+' = '+f0(r.need)}],
 ['انسحب','out','اللي طلع من ادخارك. ويطلع تلقائي إذا زادت التزاماتك عن حصتها.',function(r){var s=E.split(D,r.salary);return r.out?'التزامات '+f0(r.need)+' ناقص حصتها '+f0(s.ob)+' = '+f0(r.out):'التزاماتك ما زادت عن حصتها، فما ينسحب شي'}],
 ['ادخار الشهر','save','اللي يدخل ادخارك من هالشهر بعد السحب، ومعه الباقي من الالتزامات.',function(r){var s=E.split(D,r.salary);return 'حصة الادخار '+f0(s.sv)+(r.out?' ناقص انسحب '+f0(r.out):'')+(r.need<s.ob?' + باقي الالتزامات '+f0(s.ob-r.need):'')+' = '+f0(r.save)}],
 ['كل ادخاري','total','مجموع ادخارك كله نهاية هالشهر. هذا أهم رقم.',function(r){return 'اللي قبله '+f0(r.total-r.save)+' + ادخار الشهر '+f0(r.save)+' = '+f0(r.total)}],
 ['باقي الدين','debt','كم يبقى عليك من كل ديونك.',function(r){return r.debt?'يبقى عليك '+f0(r.debt):'خلصت ديونك 🎉'}]];
function vYear(){
  var t=now(),y0=t.getFullYear(),pr=E.project(D,t,140),h='<div class="yhead">'+seg()+'<div class="years">';
  if(YR===null)YR=y0;
  var first=Math.min(y0,D.start?E.pd(D.start).getFullYear():y0);
  h+='<button class="yb'+(YR==='all'?' on':'')+'" data-a="yr:all">10 سنوات</button>';for(var y=first;y<=y0+10;y++)h+='<button class="yb'+(YR===y?' on':'')+'" data-a="yr:'+y+'">'+y+'</button>';h+='</div></div>';
  if(YR==='all'){
    h+='<div class="ywrap"><table class="ytab sel'+COL+'"><thead><tr><th>السنة</th>'+COLS.slice(4).map(function(c,i){return '<th data-c="'+(i+4)+'">'+(i===0?'ادخار السنة':c[0])+'</th>'}).join('')+'</tr></thead><tbody>';
    for(y=y0;y<=y0+10;y++){var r=E.year(D,t,y,pr).filter(function(x){return x.total!=null}),l=r[r.length-1];if(!l)continue;h+='<tr><td data-a="yr:'+y+'">'+y+'</td><td data-c="4">'+f0(E.sum(r,function(x){return x.save}))+'</td><td data-c="5" class="b">'+f0(l.total)+'</td><td data-c="6">'+(l.debt?f0(l.debt):'✓')+'</td></tr>'}
  }else{
    h+='<div class="ywrap"><table class="ytab sel'+COL+'"><thead><tr><th>الشهر</th>'+COLS.map(function(c,i){return '<th data-c="'+i+'">'+c[0]+'</th>'}).join('')+'</tr></thead><tbody>';
    E.year(D,t,YR,pr).forEach(function(r){var L={real:'فعلي',now:'الحين',plan:'متوقع',skip:'ما انسجل',none:'قبل البداية'}[r.kind];
      h+='<tr class="k-'+r.kind+'"><td>'+MONTHS[r.m]+'<small>'+L+'</small></td>'+COLS.map(function(c,i){var v=r[c[1]];return '<td data-c="'+i+'" class="'+(i===5?'b':'')+(i===3&&v?' rd':'')+(i===5&&r.short?' rd':'')+'">'+(v==null?'—':i===6&&!v?'✓':i===5&&r.short?'ناقص '+f0(r.short):f0(v))+'</td>'}).join('')+'</tr>'})}
  return h+'</tbody></table></div><div class="note ce hint">اضغط العنوان يصير أخضر · علّق عليه يطلع لك الشرح</div>'}
function explain(i){var c=COLS[i],t=now(),r=E.project(D,t,1)[0];sheet(ttl(c[0],c[2])+'<div class="card in"><div class="mut">مثال من أرقامك ('+mName(r.key)+')</div><div class="h s18 mt">'+(YR==='all'&&i===4?'مجموع ادخار شهور السنة كلها':c[3](r))+'</div></div><div class="note ce">'+(i===5||i===4?'«متوقع» يعني لو مشيت على نفس الراتب والالتزامات وما سحبت شي. مو وعد، ويتعدّل مع كل إقفال.':'')+'</div>'+btn('فهمت','x'))}
function paintCol(i){COL=COL===i?-1:i;var t=document.querySelector('.ytab');if(t)t.className='ytab sel'+COL}

/* ---------- المزيد وصفحاته ---------- */
function vMore(){var l=[['go:owed','🤝','فلوسي عند الناس',f0(E.waiting(D))],['go:rank','🏅','لقبك',E.rank(D).name],['go:goals','🎯','أهدافي',D.goals.filter(function(g){return !g.done}).length||''],['arrange','🗂️','رتّب أوراقي',''],['go:set','⚙️','الإعدادات',''],['go:backup','💾','نسخة احتياطية',''],['go:help','💡','كيف يشتغل؟',''],['go:priv','🔒','الخصوصية','']];
  return head('المزيد')+'<div class="card">'+l.map(function(x){return '<div class="line tap big1" data-a="'+x[0]+'"><span class="row"><span class="s22">'+x[1]+'</span><span>'+x[2]+'</span></span><span class="mut">'+x[3]+' ‹</span></div>'}).join('')+'</div>'+(DEMO?btn('ابدأ التجربة من جديد','demoOff'):'')+'<div class="note ce">صواع، إصدار 3.2</div>'}
function back(t){return '<div class="top"><div class="t h">'+t+'</div><button class="gear" data-a="go:more" aria-label="رجوع">‹</button></div>'}
function vOwed(){var a=D.owed,op=a.filter(function(o){return E.r2(o.amount-o.received)>0}),dn=a.filter(function(o){return E.r2(o.amount-o.received)<=0});
  return back('فلوسي عند الناس')+'<div class="card hero ce"><div class="mut">تنتظر</div><div class="big h">'+f0(E.waiting(D))+cur()+'</div><div class="mut">اللي يرجع يدخل الادخار على طول</div></div>'+(op.length?'<div class="card">'+op.map(function(o){return '<div class="line"><span class="tap" data-a="eOwed:'+o.id+'"><b>'+esc(o.name)+'</b><br><span class="note">'+esc(o.reason||'')+(o.received?' · رجّع '+f0(o.received)+' من '+f0(o.amount):'')+'</span></span><span class="row"><b>'+f0(o.amount-o.received)+'</b><button class="btn sm" data-a="repay:'+o.id+'">رجّع؟</button></span></div>'}).join('')+'</div>':'<div class="empty">ما تطلب أحد شي</div>')+btn('+ أطلب أحد فلوس','eOwed:')+(dn.length?'<div class="sec">رجّعوها كلها</div><div class="card">'+dn.map(function(o){return '<div class="line"><span>'+esc(o.name)+'</span><span class="gr">'+f0(o.amount)+' ✓</span></div>'}).join('')+'</div>':'')}
function vGoals(){var g=E.goals(D,now()),dn=D.goals.filter(function(x){return x.done});
  return back('أهدافي')+(g.length?g.map(function(x){return '<div class="card"><div class="flex tap" data-a="eGoal:'+x.g.id+'"><div class="row"><span class="s22">'+esc(x.g.emoji)+'</span><div><b class="h s18">'+esc(x.g.name)+'</b><div class="mut">'+f0(x.g.target)+' ر.س</div></div></div><b class="h gr">'+whenT(x.when)+'</b></div><div class="bar"><i style="width:'+x.pct+'%"></i></div>'+(x.when==='now'?btn('حققته 🎉','goalDone:'+x.g.id):'')+'</div>'}).join(''):'<div class="empty">حط هدف وأقول لك متى توصله</div>')+btn('+ هدف جديد','eGoal:')+(dn.length?'<div class="sec">تحققت</div><div class="card">'+dn.map(function(x){return '<div class="line"><span>'+esc(x.emoji)+' '+esc(x.name)+'</span><span class="gr">✓</span></div>'}).join('')+'</div>':'')}
function themesH(){var k=look();return '<div class="themes">'+(D.start&&E.rank(D).lv===4?[['n7','أسود وذهب 👑',['#14100b','#c8982f','#ffe9a3']]]:[]).concat(THEMES).map(function(t){return '<div class="th'+(k===t[0]?' on':'')+'" data-a="theme:'+t[0]+'"><div class="sw">'+t[2].map(function(c){return '<i style="background:'+c+'"></i>'}).join('')+'</div>'+t[1]+'</div>'}).join('')+'</div>'}
function splitNums(s,sal){var x=E.split({split:s},sal),p=function(v){return sal?Math.round(v/sal*1000)/10+'%':''};return '<div class="three" id="spv">'+stat('مصروفي',f0(x.me),'',p(x.me))+stat('التزامات',f0(x.ob),'rd',p(x.ob))+stat('ادخار',f0(x.sv),'gr',p(x.sv))+'</div>'}
function splitH(s,sal){var sm=s.mode==='smart';function f(id,l,v){return '<div>'+inp(id,l,v,'','inputmode="decimal" data-live="split"')+'</div>'}
  return '<div class="pick'+(sm?' on':'')+'" data-a="spm:smart"><b class="h s18">نوصي به ⭐</b><div class="note">يمشي مع راتبك: إذا قلّ الراتب نحمي مصروفك، وكل ما زاد كبر ادخارك بهدوء.</div></div><div class="pick'+(sm?'':' on')+'" data-a="spm:custom"><b class="h s18">كوستمايز</b><div class="note">أنت تحط النسب، وكل المميزات الباقية نفسها.</div></div>'+(sm?'':'<div class="chips3">'+SPLITS.map(function(x,i){return '<button type="button" class="chip'+(Math.abs(x[1]-s.me)<.05&&Math.abs(x[2]-s.ob)<.05?' on':'')+'" data-a="spl:'+i+'">'+x[0]+'</button>'}).join('')+'</div><div class="row2">'+f('s_me','مصروفي %',s.me)+f('s_ob','التزامات %',s.ob)+f('s_sv','ادخار %',s.sv)+'</div>')+splitNums(s,sal)+(sm&&sal&&!E.smart(sal).sv?'<div class="note ce">راتبك ما يتحمل ادخار الحين، فدرجتك تكون على سداد التزاماتك.</div>':'')}
var SPD=null;
function readSplit(){if(!$('s_me'))return {mode:'smart',me:33.34,ob:33.33,sv:33.33};var s={mode:'custom',me:val('s_me'),ob:val('s_ob'),sv:val('s_sv')};if(Math.abs(s.me+s.ob+s.sv-100)>0.000001)throw new Error('لازم يكون المجموع 100، والحين '+E.r2(s.me+s.ob+s.sv));return s}
function reSplit(s){if(OB){OB.d.split=s;render()}else{SPD=s;$('spx').innerHTML=splitH(s,num($('s_s').value)||D.salary)}}
function shiftH(v){return '<label class="f">لو وافق ويكند</label>'+chips('shift',[['sa','الجمعة يتقدم، السبت يتأخر'],['none','ينزل بنفس اليوم']],v)}
function vSet(){return back('الإعدادات')+'<div class="card"><div class="h s18">راتبي</div>'+inp('s_n','اسمك',D.name,'اختياري','maxlength="30"')+'<div class="row2"><div>'+money('s_s','الراتب',D.salary)+'</div><div>'+inp('s_p','يوم نزوله',D.payday,'27','inputmode="numeric"')+'</div></div>'+shiftH(D.shift)+'<div class="h s18 mt">كيف أقسمه؟</div>'+'<div id="spx">'+splitH(D.split,D.salary)+'</div>'+btn('حفظ','saveSet')+'<div class="note">التغيير يبدأ من الراتب الجاي، والشهور المقفلة ما تتغير.</div></div><div class="card"><div class="h s18" style="margin-bottom:10px">الشكل</div>'+themesH()+'</div><div class="card"><div class="h s18 rd">منطقة الخطر</div><div class="note">يمسح كل أرقامك من هالجوال، وما ترجع إلا من نسخة احتياطية.</div>'+btn('امسح كل بياناتي','wipe','ghost danger')+'</div>'}
function hasPrevious(){try{return !!localStorage.getItem(KEY+'-previous')}catch(e){return false}}
function vBackup(){return back('نسخة احتياطية')+'<div class="card"><div class="note">أرقامك محفوظة في جوالك بس. لو ضاع الجوال أو حذفت التطبيق تروح، فاحفظ نسخة كل شهر في مكان آمن.</div>'+btn('💾 احفظ نسخة','exp')+btn('📂 رجّع نسخة','imp','ghost')+(!DEMO&&hasPrevious()?btn('الرجوع لما قبل الاستيراد','undoImport','ghost'):'')+'<input type="file" id="file" accept=".json,application/json" hidden><div class="note mt">الملف فيه أرقامك وهو غير مشفّر، لا ترسله لأحد.</div></div>'}
function vHelp(){var q=[['وش يعني صواع؟','مكيال الملك في قصة يوسف عليه السلام. والفكرة بسيطة: خزّن من الرخاء، ترتاح وقت الشدة.'],['كيف ينقسم راتبي؟','<b>مصروفي</b> لك بكيفك. <b>الالتزامات</b> للثابت والأقساط. <b>الادخار</b> ما ينلمس. «نوصي به» يقسمها حسب راتبك: الراتب القليل نصيب المصروف فيه أكبر، ومع الزيادة يكبر الادخار بهدوء.'],['نزل راتبي بدري أو متأخر','اضغط «نزل راتبي» يوم ينزل فعلاً. يتقفل الشهر القديم ويبدأ الجديد. وإذا تأخر، الشهر يبقى مفتوح.'],['جاني بونص أو أوفرتايم','يدخل ادخارك كله، ويعوّض سحوبات الشهر أول. وإذا زاد عن الأساسي تصير درجتك <b>خارق</b>، ونقول لك كم تقدر تسحب وتبقى ممتاز.'],['متى ينسحب من ادخاري تلقائي؟','إذا زادت التزاماتك عن حصتها. وإذا خلص الادخار تبدأ تنسحب من مصروفك، ونوضح لك الخطر في صفحة الالتزامات.'],['درجة الشهر','خارق فوق المطلوب، 100% ممتاز، من 80% جيد جداً، من 60% جيد، من 40% متوسط، وأقل ضعيف.'],['وش اللقب؟','الدرجة للشهر، واللقب لك أنت. خط يكتمل بالشهور الزينة، من «بداية الطريق» إلى «أسطورة».'],['سحبت ونسيت أسجل؟','عند الإقفال اكتب كم باقي في ادخارك. الفرق ينكتب «سحب غير مسجّل»، وتقدر توضحه بعدين. ولو تركتها فاضية نعتمد حسابنا.'],['غبت شهور؟','من المزيد، اضغط «رتّب أوراقي». تكتب كم معك وأنا أقسمها.'],['هل التوقعات أكيدة؟','لا. هي حساب على راتبك والتزاماتك الحالية. والتطبيق للتنظيم، مو نصيحة مالية.']];
  return back('كيف يشتغل؟')+q.map(function(x){return '<div class="card"><b class="h s18">'+x[0]+'</b><div class="note big2">'+x[1]+'</div></div>'}).join('')}
function vPriv(){return back('الخصوصية')+'<div class="card note big2"><b>الخلاصة: أرقامك لك.</b><br>• كل اللي تكتبه ينحفظ في جوالك بس.<br>• ما فيه حساب ولا تسجيل دخول.<br>• ما نجمع بيانات، وما فيه إعلانات ولا تتبّع.<br>• ما نطلب بطاقة ولا كلمة سر بنكك، ولا تكتبها هنا.<br>• تقدر تمسح كل شي من الإعدادات.<br><br>لو حفظت نسخة احتياطية، يطلع ملف فيه أرقامك وأنت المسؤول عن مكانه.</div>'}

/* ---------- البداية ---------- */
function vStart(){var s=OB.s,d=OB.d,n=['','راتبك','كيف نقسمه؟','الثابت كل شهر','ديونك','ادخارك'],h='';
  if(s===0)return (BAD?'<div class="card warn"><div class="h s18">بياناتك القديمة ما انفتحت</div><div class="note">الملف فيه خلل، وما حذفناه. احفظه عندك قبل ما تبدأ من جديد.</div>'+btn('احفظ الملف القديم','badExp','ghost')+'</div>':'')+'<div class="hi"><img src="icon-192.png" alt="" width="104" height="104"><div class="nme">صواع</div><div class="card wrd"><div class="mut">وش يعني صواع؟</div><b>مكيال الملك</b><div>في قصة يوسف عليه السلام.<br>خزّن من الرخاء، ترتاح وقت الشدة.</div></div><div class="mut s16">نقسم لك راتبك، ونكبّر ادخارك بهدوء.<br>🔒 أرقامك في جوالك بس، وبدون ربط بالبنك.</div>'+btn('ابدأ','ob:1')+btn('جرّب بأرقام وهمية','demo','ghost')+'<button class="lnk" data-a="imp">عندي نسخة محفوظة</button><input type="file" id="file" accept=".json,application/json" hidden></div>';
  h+='<div class="prog">'+[1,2,3,4,5].map(function(i){return '<i class="'+(i<=s?'on':'')+'"></i>'}).join('')+'</div>'+head(n[s],s+' من 5');
  if(s===1)h+='<div class="card">'+inp('s_n','وش اسمك؟ (اختياري)',d.name,'','maxlength="30"')+amtIn('s_s','راتبك الشهري',d.salary)+inp('s_p','ينزل يوم كم؟',d.payday,'27','inputmode="numeric"')+shiftH(d.shift)+'</div>';
  if(s===2)h+='<div class="card">'+splitH(d.split,d.salary)+'</div>';
  if(s===3)h+='<div class="card"><div class="note">النت، الإيجار، النادي، أي شي تدفعه كل شهر.</div>'+d.fixed.map(function(f){return '<div class="line"><span>'+esc(f.name)+'</span><span class="row"><b>'+f0(f.amount)+'</b><button class="x" data-a="obDel:fixed:'+f.id+'" aria-label="حذف">✕</button></span></div>'}).join('')+'<div class="row2"><div>'+inp('o_n','البند','','مثلاً: النت')+'</div><div>'+money('o_a','المبلغ')+'</div></div>'+btn('+ أضف','obFixed','ghost')+'</div>';
  if(s===4)h+='<div class="card"><div class="note">ما عليك شي؟ اضغط التالي.</div>'+d.debts.map(function(f){return '<div class="line"><span>'+esc(f.name)+'<br><span class="note">قسط '+f0(f.monthly)+'</span></span><span class="row"><b>'+f0(f.rem0)+'</b><button class="x" data-a="obDel:debts:'+f.id+'" aria-label="حذف">✕</button></span></div>'}).join('')+inp('o_n','الدين','','مثلاً: قسط السيارة')+'<div class="row2"><div>'+money('o_a','الباقي عليك')+'</div><div>'+money('o_m','القسط الشهري')+'</div></div>'+btn('+ أضف','obDebt','ghost')+'</div>';
  if(s===5)h+='<div class="card">'+amtIn('o_s','كم في ادخارك الحين؟')+'<div class="note ce">اكتب الموجود فعلاً، حتى لو صفر. ومنه نبدأ.</div></div>';
  return h+btn(s===5?'يلا نبدأ 🎉':'التالي','ob:'+(s+1))+'<button class="lnk" data-a="ob:-'+(s-1)+'">رجوع</button>'}
function obRead(){var s=OB.s,d=OB.d;
  if(s===1){d.name=txt('s_n');d.salary=val('s_s',1);if(!(d.salary>0))throw new Error('اكتب راتبك');var p=val('s_p',1);if(p<1||p>31||p%1)throw new Error('اليوم من 1 إلى 31');d.payday=p;d.shift=chipV('shift')}
  if(s===2)d.split=readSplit();
  if(s===3&&$('o_n').value.trim())A.obFixed(1);if(s===4&&$('o_n').value.trim())A.obDebt(1)}

/* ---------- الأوامر ---------- */
var A={
 x:close_,
 go:function(v){V=v;SV=0;SPD=null;CS=null;render();scrollTo(0,0)},
 chip:function(_,e){[].forEach.call(e.parentNode.children,function(c){c.classList.remove('on')});e.classList.add('on')},
 ob:function(n){n=+n;if(n<=0&&OB.s){OB.s=-n;return render()}if(OB.s)obRead();if(n>5){var sv=val('o_s',1);OB.d.theme=D.theme;var d=E.begin(OB.d,now(),sv);OB=null;V='home';commit(d,'هلا والله 🎉');if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();return}OB.s=n;render();scrollTo(0,0)},
 obFixed:function(q){OB.d.fixed.push({id:E.rid(),name:txt('o_n','اكتب اسم البند'),amount:posv('o_a')});if(q!==1)render()},
 obDebt:function(q){var n=txt('o_n','اكتب اسم الدين'),r=posv('o_a'),m=val('o_m');OB.d.debts.push({id:E.rid(),name:n,total:r,rem0:r,n0:0,monthly:m});if(q!==1)render()},
 obDel:function(k,id){OB.d[k]=OB.d[k].filter(function(x){return x.id!==id});render()},
 spl:function(i){var s=SPLITS[i];reSplit({mode:'custom',me:s[1],ob:s[2],sv:s[3]})},
 spm:function(m){var s=OB?OB.d.split:SPD||D.split;if(s.mode!==m)reSplit({mode:m,me:s.me,ob:s.ob,sv:s.sv})},
 demo:function(){DEMO=true;OB=null;D=demoData();V='home';render()},
 demoOff:function(){DEMO=true;D=demoData();V='home';render()},
 salary:function(){sheet(ttl('نزل راتبك 💰')+amtIn('a','كم نزل فعلاً؟',D.salary).replace('<input','<input data-live="pay"')+'<div id="lv">'+payH(D.salary)+'</div>'+btn('قسّمه ✓','salaryOk'))},
 salaryOk:function(){var p=$('perm');commit(E.paySalary(D,now(),val('a',1),!!(p&&p.checked)),'انقسم راتبك ✓')},
 bill:function(k,id){var c=E.cycleAt(D,now()).key,b=E.items(D,c).filter(function(x){return x.id===id})[0];
   if(b.paid&&k==='bill')return ask('تشيل علامة السداد؟',esc(b.name),'شيلها','txDel:'+b.tx.id);
   if(b.paid&&!E.debtRem(D,by(D.debts,id)))return toast('هالدين خالص 🎉');
   sheet(ttl('سددت '+esc(b.name)+'؟')+amtIn('a','كم دفعت؟',b.left)+'<div class="note ce">لو دفعت أكثر من المعتاد، الزايد عن حصة الالتزامات ينسحب من ادخارك.</div>'+btn('سددته ✓','billOk:'+k+':'+id))},
 billOk:function(k,id){commit(E[k==='bill'?'payBill':'payDebt'](D,now(),id,val('a',1)),say('paid'))},
 out:function(from,a){var p=E.pools(D);sheet(ttl('سحب من الادخار',a?'هذا الزايد عن الأساسي، وسحبه ما ينزلك عن «ممتاز».':say('out'))+amtIn('a','كم سحبت؟',a)+'<label class="f">من وين؟</label>'+chips('from',[['month','هالشهر ('+f0(p.month)+')'],['total','شهور قبل ('+f0(p.prior)+')']],from||'month')+inp('n','ليش؟','','مثلاً: تصليح السيارة','maxlength="60"')+inp('d','متى؟',E.ymd(now()),'','type="date" max="'+E.ymd(now())+'"')+btn('سجّل السحب','outOk'))},
 outOk:function(){
   const o={amount:val('a',1),from:chipV('from'),note:txt('n','اكتب السبب'),date:$('d').value};
   const n=E.withdraw(D,now(),o),before=E.pools(D),after=E.pools(n);
   const m=E.r2(before.month-after.month),p=E.r2(before.prior-after.prior);
   if((o.from==='total'?m:p)>0){
     pendingOut={before:D,next:n};
     return ask('السحب يتجاوز المصدر المختار','من هالشهر '+f0(m)+' ر.س، ومن الشهور السابقة '+f0(p)+' ر.س. المتبقي '+f0(after.total)+' ر.س.','تأكيد السحب','outConfirm')
   }
   commit(n,say('outOk'))
 },
 outConfirm:function(){if(pendingOut&&pendingOut.before===D)commit(pendingOut.next,say('outOk'))},
 in:function(){sheet(ttl('دخل إضافي 🔥','كله يروح للادخار، ويرفع درجتك.')+amtIn('a','كم؟')+'<label class="f">وش هو؟</label>'+chips('src',[['بونص','بونص'],['أوفرتايم','أوفرتايم'],['','غيره']],'بونص')+inp('n','ملاحظة','','اختياري','maxlength="60"')+inp('d','متى؟',E.ymd(now()),'','type="date" max="'+E.ymd(now())+'"')+btn('أضفه ✓','inOk'))},
 inOk:function(){var k=chipV('src'),n=txt('n');commit(E.deposit(D,now(),{amount:val('a',1),src:k?'bonus':'extra',note:k&&n?k+': '+n:k||n||'دخل إضافي',date:$('d').value}),'زاد ادخارك 🔥')},
 tx:function(id){var t=by(D.tx,id),cl=E.closeOf(D,t.key);
   if(t.why==='unrec')return sheet(ttl('وين راحت '+f0(t.amount)+'؟','وضّح السبب، والرصيد ما يتغير.')+amtIn('a','المبلغ',t.amount)+inp('n','السبب','','مثلاً: سفرة','maxlength="60"')+inp('d','متى؟',E.ymd(E.addDays(E.cycleAt(D,t.date).key===t.key?E.pd(t.date):E.cyc(D,E.idx(t.key)).end,E.cycleAt(D,t.date).key===t.key?0:-1)),'','type="date"')+btn('وضّحته ✓','outWhy:'+t.key));
   if(cl)return toast('هالشهر مقفل');ask('تحذف هالحركة؟',esc(t.note||'')+' · '+f0(t.amount),'احذف','txDel:'+id)},
 outWhy:function(k){var d=$('d').value;if(E.cycleAt(D,d).key!==k)throw new Error('التاريخ لازم يكون في نفس الشهر');commit(E.withdraw(D,now(),{amount:val('a',1),note:txt('n','اكتب السبب'),date:d}),'وضحت الصورة ✓')},
 txDel:function(id){commit(E.removeTx(D,id),'انحذفت')},
 sv:function(d){if(SV+ +d<=0){SV+= +d;render()}},
 closeM:function(k){var p=E.pools(D),c=E.cyc(D,E.idx(k)),dl=E.days(now(),c.end),s=E.salaryTx(D,k),left=Math.max(0,E.r2(s.ob-E.need(D,k))),un=E.items(D,k).filter(function(x){return x.left>0});
   sheet(ttl('نقفل '+MONTHS[c.i%12]+' ونبدأ الجديد 🌙',dl>5?'<b class="rd">باقي '+dl+(dl<=10?' أيام':' يومًا')+' على موعد الراتب.</b> كمّل بس إذا نزل فعلاً، لأن الشهر ما ينفتح بعد الإقفال.':'اكتب الموجود قبل الراتب الجديد.')+(un.length?'<label class="line card in"><span>سددت الباقي ونسيت أعلّم<br><span class="note">'+un.map(function(x){return esc(x.name)+' '+f0(x.left)}).join('، ')+'</span></span><input type="checkbox" id="c4"></label>':'')+money('c2','الباقي في حسابك الشخصي')+money('c3','الباقي في حساباتك الثانية',s.partial?0:left)+money('c1','كم باقي في ادخارك؟ (اختياري للتأكيد)','',f0(p.total))+'<div class="note">لو تركتها فاضية نعتمد حسابنا: '+f0(p.total)+'</div>'+btn('شوف النتيجة','closeP:'+k))},
 closeP:function(k){var v={savings:$('c1').value.trim()===''?null:val('c1'),me:val('c2'),other:val('c3'),payAll:!!($('c4')&&$('c4').checked)},q=E.closePreview(D,k,v);OBC={k:k,v:v};
   sheet(ttl('نتيجة الشهر')+(q.grade?'<div class="grade g'+q.grade.lvl+(q.sup?' sup':'')+' ce"><div class="h t1">'+q.grade.name+(q.sup?' 🔥':'')+'</div><b>'+(q.sup?'فوق الأساسي بـ'+f0(q.free):Math.round(q.pct)+'%')+'</b><div class="note">'+say(q.paid&&q.pct>=60?'good':'weak')+'</div></div>':'')+(q.paid?'':'<div class="card in note">⚠️ فيه التزامات ما تسددت، وهذا ينقّص خط لقبك.</div>')+'<div class="line"><span>في الادخار</span><b>'+f0(q.actual)+'</b></div>'+(q.unrec?'<div class="line"><span>سحب غير مسجّل</span><b class="rd">'+f0(q.unrec)+'</b></div>':'')+(q.extra?'<div class="line"><span>زيادة ما انسجلت</span><b class="gr">+'+f0(q.extra)+'</b></div>':'')+'<div class="line"><span>يترحّل للادخار</span><b class="gr">+'+f0(q.move)+'</b></div><div class="line"><b>كل ادخارك يصير</b><b class="h s22 gr">'+f0(q.total)+'</b></div>'+btn('أقفل الشهر ✓','closeOk')+btn('رجوع','closeM:'+k,'ghost'))},
 closeOk:function(){var a=E.rank(D),n=E.closeMonth(D,now(),OBC.k,OBC.v),b=E.rank(n);if(b.lv>a.lv&&b.lv===4)n.legend=true;commit(n,'تقفّل الشهر ✓');var go=E.openCycles(D,now()).missed===0;if(b.lv>a.lv)levelUp(b,go?'salary':'');else if(go)A.salary()},
 arrange:function(){var c=E.cycleNow(D,now()),it=E.items(D,c.key).filter(function(x){return x.left>0});
   sheet(ttl('رتّب أوراقي 🗂️','اكتب كل اللي معك الحين، وأنا أقسمه.')+amtIn('g_c','كم معك في كل حساباتك؟')+(it.length?'<label class="f">علّم على اللي سددته هالشهر</label>'+it.map(function(x){return '<label class="line"><span>'+esc(x.name)+' <span class="note">'+f0(x.left)+'</span></span><input type="checkbox" class="pd1" value="'+x.id+'"></label>'}).join(''):'')+D.debts.filter(function(d){return E.debtRem(D,d)>0}).map(function(d){return '<div data-debt="'+d.id+'">'+money('db_'+d.id,'كم باقي من '+esc(d.name)+' الحين؟',E.debtRem(D,d))+'</div>'}).join('')+btn('قسّمها لي','arrangeP'))},
 arrangeP:function(){var v={cash:val('g_c',1),paid:{},debts:{}};[].forEach.call(document.querySelectorAll('.pd1:checked'),function(e){v.paid[e.value]=true});[].forEach.call(document.querySelectorAll('[data-debt]'),function(e){v.debts[e.dataset.debt]=val('db_'+e.dataset.debt)});
   var q=E.arrange(D,now(),v);OBC=v;
   sheet(ttl('هذا التقسيم','ما يتغير شي إلا إذا وافقت.')+(q.miss>0?'<div class="card warn"><b class="rd">ناقصك '+f0(q.miss)+'</b><div class="note">'+(q.items.some(function(x){return x.miss>0})?'على: '+q.items.filter(function(x){return x.miss>0}).map(function(x){return esc(x.name)+' '+f0(x.miss)}).join('، '):'من مصروفك لين الراتب')+'</div></div>':'')+q.items.filter(function(x){return x.due>0}).map(function(x){return '<div class="line"><span>🧾 '+esc(x.name)+'</span><b>'+f0(x.give)+'</b></div>'}).join('')+'<div class="line"><span>👛 مصروفك لمدة '+daysText(q.days)+'</span><b>'+f0(q.me)+'</b></div><div class="line"><b>🏺 ادخارك</b><b class="h s22 gr">'+f0(q.sv)+'</b></div>'+btn('وافقت، رتّبها ✓','arrangeOk')+btn('رجوع','arrange','ghost'))},
 arrangeOk:function(){commit(E.applyArrange(D,now(),OBC),'ترتبت أوراقك ✓')},
 cm:function(n){n=+n;CM=n?CM+n:0;CS=null;render()},
 day:function(d){var t=now(),x=new Date(t.getFullYear(),t.getMonth()+CM,+d);CS=same(CS,x)?null:x;render();if(CS&&$('dayc'))$('dayc').scrollIntoView({behavior:'smooth',block:'nearest'})},
 mode:function(m){MODE=m;render();scrollTo(0,0)},year:function(){MODE='year';YR='all';A.go('cal')},
 yr:function(y){YR=y==='all'?y:+y;COL=-1;render()},
 eFixed:function(id){var f=by(D.fixed,id)||{};sheet(ttl(id?'تعديل الالتزام':'التزام ثابت جديد')+inp('n','وش هو؟',f.name,'مثلاً: النت','maxlength="60"')+money('a','كم كل شهر؟',f.amount).replace('<input','<input data-live="risk"')+inp('y','يوم الدفع',f.day,'فاضي = يوم الراتب','inputmode="numeric"')+liveRisk(f.amount)+btn('حفظ','fixedOk:'+(id||''))+(id?btn('حذف','del:fixed:'+id,'ghost danger'):''))},
 fixedOk:function(id){var y=val('y');if(y&&(y<1||y>31||y%1))throw new Error('اليوم من 1 إلى 31');up('fixed',id,{name:txt('n','اكتب الاسم'),amount:posv('a'),day:y||''})},
 eDebt:function(id){var d=by(D.debts,id)||{},r=id?E.debtRem(D,d):'';sheet(ttl(id?'تعديل الدين':'دين جديد')+inp('n','وش هو؟',d.name,'مثلاً: قسط السيارة','maxlength="60"')+money('a','الباقي عليك الحين',r).replace('<input','<input data-live="risk"')+money('m','القسط الشهري',d.monthly).replace('<input','<input data-live="risk"')+liveRisk(Math.min(E.N(d.monthly),E.N(r)))+btn('حفظ','debtOk:'+(id||''))+(id?btn('حذف','del:debts:'+id,'ghost danger'):''))},
 debtOk:function(id){var r=val('a',1),o={name:txt('n','اكتب الاسم'),monthly:val('m')},d=by(D.debts,id);if(!id&&!(r>0))throw new Error('اكتب الباقي عليك');if(!d||Math.abs(r-E.debtRem(D,d))>0.005){o.rem0=r;o.n0=D.seq;o.total=Math.max(r,d?d.total:0)}up('debts',id,o)},
 eOwed:function(id){var o=by(D.owed,id)||{};sheet(ttl(id?'تعديل':'مين تطلبه فلوس؟')+inp('n','الاسم',o.name,'','maxlength="60"')+money('a','كم؟',o.amount)+inp('r','السبب',o.reason,'اختياري','maxlength="60"')+btn('حفظ','owedOk:'+(id||''))+(id?btn('حذف','del:owed:'+id,'ghost danger'):''))},
 owedOk:function(id){var a=posv('a'),o=by(D.owed,id);if(o&&a<o.received)throw new Error('رجّع منها '+f0(o.received)+'، ما يصير أقل');up('owed',id,{name:txt('n','اكتب الاسم'),amount:a,reason:txt('r'),received:o?o.received:0})},
 repay:function(id){var o=by(D.owed,id);sheet(ttl(esc(o.name)+' رجّع فلوسك؟','تدخل الادخار مباشرة.')+amtIn('a','كم رجّع؟',E.r2(o.amount-o.received))+btn('دخّلها الادخار ✓','repayOk:'+id))},
 repayOk:function(id){commit(E.repaid(D,now(),id,val('a',1)),'دخلت ادخارك ✓')},
 eGoal:function(id){var g=by(D.goals,id)||{};sheet(ttl(id?'تعديل الهدف':'هدف جديد')+inp('n','وش تبي؟',g.name,'مثلاً: سفرة','maxlength="60"')+money('a','كم يكلف؟',g.target)+inp('e','رمز',g.emoji||'🎯','','maxlength="4"')+btn('حفظ','goalOk:'+(id||''))+(id?btn('حذف','del:goals:'+id,'ghost danger'):''))},
 goalOk:function(id){up('goals',id,{name:txt('n','اكتب الهدف'),target:posv('a'),emoji:txt('e')||'🎯'})},
 goalDone:function(id){var g=by(D.goals,id);var p=E.pools(D);ask('مبروك! 🎉','ينسحب '+f0(g.target)+' من ادخارك، وما ينقص درجتك.'+(g.target>p.prior?' من الشهور السابقة '+f0(p.prior)+' ومن هالشهر '+f0(g.target-p.prior)+'.':''),'حققته','goalYes:'+id)},
 goalYes:function(id){var g=by(D.goals,id),n=E.withdraw(D,now(),{amount:g.target,from:'total',note:'هدف: '+g.name,why:'goal'});by(n.goals,id).done=true;commit(n,'تستاهل! 🎉')},
 eEvent:function(id,date){var e=by(D.events,id)||{};sheet(ttl(id?'تعديل الموعد':'موعد جديد 🔔')+inp('n','وش الموعد؟',e.title,'','maxlength="60"')+inp('d','متى؟',e.date||date,'','type="date"')+money('a','المبلغ (اختياري)',e.amount)+'<label class="line"><span>يتكرر كل شهر</span><input type="checkbox" id="r"'+(e.monthly?' checked':'')+'></label>'+btn('حفظ','eventOk:'+(id||''))+(id?btn('حذف','del:events:'+id,'ghost danger'):''))},
 eventOk:function(id){if(!$('d').value)throw new Error('اختر التاريخ');up('events',id,{title:txt('n','اكتب الموعد'),date:$('d').value,amount:val('a'),monthly:$('r').checked})},
 del:function(k,id){ask('متأكد من الحذف؟',k==='debts'||k==='fixed'?'الشهور المقفلة ما تتأثر.':'','احذف','delOk:'+k+':'+id)},
 delOk:function(k,id){var n=E.cp(D);n[k]=n[k].filter(function(x){return x.id!==id});commit(n,'انحذف')},
 theme:function(t){var n=E.cp(D);if(t==='n7')n.legend=true;else{n.theme=t;n.legend=false}commit(n)},
 saveSet:function(){var n=E.cp(D);n.name=txt('s_n');n.salary=posv('s_s');var p=val('s_p',1);if(p<1||p>31||p%1)throw new Error('اليوم من 1 إلى 31');n.payday=p;n.shift=chipV('shift');n.split=readSplit();SPD=null;
   if((n.payday!==D.payday||n.shift!==D.shift)&&E.nomAt(n,now())!==E.nomAt(D,now()))throw new Error('غيّر يوم الراتب بعد ما ينزل راتبك الجاي');commit(n,'انحفظ ✓')},
 wipe:function(){ask('تمسح كل شي؟','كل أرقامك بتروح من هالجوال، وما ترجع بدون نسخة احتياطية.','امسح كل شي','wipeOk')},
 wipeOk:function(){if(!DEMO){localStorage.removeItem(KEY);localStorage.removeItem(KEY+'-bad');localStorage.removeItem(KEY+'-previous')}DEMO=true;D=demoData();OB=null;V='home';close_();render();toast('انمسح كل شي')},
 exp:function(){var n='suwaa-'+E.ymd(now())+'.json',b=new Blob([JSON.stringify(D)],{type:'application/json'}),f=window.File?new File([b],n,{type:'application/json'}):null;
   if(f&&navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f]}).catch(function(){});
   var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},5000)},
 badExp:function(){var b=new Blob([BAD],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='suwaa-old.json';a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},5000)},
 imp:function(){$('file').onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var x=JSON.parse(r.result);if(!E.valid(x)||!x.start||!x.tx.some(t=>t.type==='salary'))throw 0;E.project(x,now(),2);OBC=x;ask('ترجّع هالنسخة؟','فيها ادخار '+f0(E.pools(x).total)+'. وبتحل مكان الموجود الحين.','رجّعها','impOk')}catch(e){toast('هالملف مو نسخة من صواع')}};r.readAsText(f);this.value=''};$('file').click()},
 impOk:function(){
   if(!E.valid(OBC))throw new Error('النسخة غير سليمة');
   const old=localStorage.getItem(KEY);
   if(old)localStorage.setItem(KEY+'-previous',old);
   const prev=[DEMO,OB,V,D];
   try{OB=null;V='home';commit(OBC,'رجعت بياناتك ✓')}
   catch(e){[DEMO,OB,V,D]=prev;if(old===null)localStorage.removeItem(KEY);else localStorage.setItem(KEY,old);throw e}
 },
 undoImport:function(){const x=JSON.parse(localStorage.getItem(KEY+'-previous'));if(!E.valid(x))throw new Error('ما فيه نسخة سابقة سليمة');OBC=x;ask('استرجاع النسخة السابقة؟','بتحل محل البيانات الحالية.','استرجاع','impOk')}
};
var OBC=null;
/* حسابات تتحدث وهو يكتب */
function payH(v){v=E.N(v);if(!(v>0))return '';var x=E.r2(v-D.salary),s=E.split(D,Math.min(v,D.salary));return '<div class="line"><span>مصروفي</span><b>'+f0(s.me)+'</b></div><div class="line"><span>التزامات</span><b>'+f0(s.ob)+'</b></div><div class="line"><span>ادخار</span><b class="gr">'+f0(s.sv)+'</b></div>'+(x>0?'<div class="line"><span>زيادة، كلها للادخار 🔥</span><b class="gr">+'+f0(x)+'</b></div>':x<0?'<div class="note ce">أقل من المعتاد بـ'+f0(-x)+'، فعدّلنا التقسيم لهالشهر بس.</div>':'')+(x?'<label class="line"><span>هذا راتبي الجديد كل شهر</span><input type="checkbox" id="perm"></label>':'')}
var LIVE={pay:function(){var k=$('perm')&&$('perm').checked;$('lv').innerHTML=payH(num($('a').value));if(k&&$('perm'))$('perm').checked=true},
 split:function(){var s={mode:'custom',me:num($('s_me').value)||0,ob:num($('s_ob').value)||0,sv:num($('s_sv').value)||0};$('spv').outerHTML=splitNums(s,OB?OB.d.salary:num($('s_s').value)||D.salary)},
 risk:function(e){var o=E.N($('lv').dataset.old),v=$('m')?Math.min(num($('m').value)||0,num($('a').value)||0):num($('a').value)||0;$('lv').innerHTML=riskH(v-o)}};
document.addEventListener('input',function(e){var k=e.target.dataset&&e.target.dataset.live;if(k)LIVE[k](e)});
function liveRisk(old){return '<div id="lv" data-old="'+E.N(old)+'">'+riskH(0)+'</div>'}
function posv(id){var v=val(id,1);if(!(v>0)){$(id).focus();throw new Error('اكتب المبلغ')}return v}
function up(k,id,o){var n=E.cp(D),x=by(n[k],id);if(x)Object.assign(x,o);else{o.id=E.rid();n[k].push(o)}commit(n,'انحفظ ✓')}
function ask(t,s,y,a){sheet(ttl(t,s)+btn(y,a,'danger2')+btn('لا','x','ghost'))}

/* ---------- الرسم ---------- */
var VIEWS={home:vHome,save:vSave,cal:vCal,bills:vBills,more:vMore,owed:vOwed,goals:vGoals,set:vSet,backup:vBackup,help:vHelp,priv:vPriv,rank:vRank};
var TABS=[['home','◉','الرئيسية'],['save','▲','الادخار'],['cal','▦','التقويم'],['bills','☰','الالتزامات'],['more','⋯','المزيد']];
function render(){
  document.body.className=look()+(D.start?' lv'+E.rank(D).lv:'')+(V==='cal'&&MODE==='year'?' wide':'');
  if(!D.start){if(!OB)OB={s:0,d:E.blank()};$('tab').hidden=true;$('app').innerHTML='<div class="view">'+vStart()+'</div>';return}
  var on=TABS.some(function(t){return t[0]===V})?V:'more';$('tab').hidden=false;
  $('tab').innerHTML=TABS.map(function(t){return '<button class="'+(on===t[0]?'on':'')+'" data-a="go:'+t[0]+'"><span class="ic">'+t[1]+'</span>'+t[2]+'</button>'}).join('');
  $('app').innerHTML='<div class="view">'+(DEMO?'<div class="demo">تجربة بأرقام وهمية، وما ينحفظ شي <button class="lnk" data-a="demoOff">من جديد</button></div>':'')+VIEWS[V]()+'</div>';
  /* لون شريط الجوال مع الشكل، والسطور تنفتح من لوحة المفاتيح وقارئ الشاشة */
  var mt=document.querySelector('meta[name=theme-color]');if(mt)mt.content=getComputedStyle(document.body).backgroundColor;keys($('app'));
  var y=document.querySelector('.yb.on');if(y)y.scrollIntoView({block:'nearest',inline:'center'})}

/* ---------- اللمس ---------- */
var LP=null,LPD=false;
document.addEventListener('click',function(e){if(LPD){LPD=false;return}
  var th=e.target.closest('th[data-c]');if(th)return paintCol(+th.dataset.c);
  var el=e.target.closest('[data-a]');if(!el||el.disabled)return;var p=el.dataset.a.split(':');try{A[p[0]].apply(null,p[0]==='chip'?[0,el]:p.slice(1))}catch(x){toast(x.message||'صار خطأ')}});
document.addEventListener('pointerdown',function(e){LPD=false;var th=e.target.closest('th[data-c]');if(!th)return;LP={x:e.clientX,y:e.clientY,t:setTimeout(function(){LP=null;LPD=true;if(navigator.vibrate)navigator.vibrate(12);explain(+th.dataset.c)},450)}});
document.addEventListener('pointermove',function(e){if(LP&&Math.abs(e.clientX-LP.x)+Math.abs(e.clientY-LP.y)>10){clearTimeout(LP.t);LP=null}});
['pointerup','pointercancel'].forEach(function(n){document.addEventListener(n,function(){if(LP){clearTimeout(LP.t);LP=null}})});
document.addEventListener('contextmenu',function(e){if(e.target.closest('th[data-c]'))e.preventDefault()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')close_();else if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role=button][data-a]')){e.preventDefault();e.target.click()}});
document.addEventListener('visibilitychange',function(){if(!document.hidden&&D&&D.start&&!$('sheet').classList.contains('on'))render()});

/* ---------- أرقام وهمية للتجربة ---------- */
function demoData(){var t=now(),d=E.blank();d.name='سارة';d.salary=9000;d.payday=25;
  [['النت',250],['النادي',180],['الجوال',150],['الكهرب',320]].forEach(function(x,i){d.fixed.push({id:'f'+i,name:x[0],amount:x[1]})});
  d.debts.push({id:'d0',name:'السيارة',total:42000,rem0:21000,n0:0,monthly:2400});
  var c=E.cycleAt(d,t),s=E.addDays(E.payday(d,c.i-2),8);d=E.begin(d,s,4200);
  d.owed.push({id:'o0',name:'نورة',reason:'تذاكر',amount:600,received:0},{id:'o1',name:'فهد',reason:'سلف',amount:900,received:300});
  d.goals.push({id:'g0',name:'سفرة',emoji:'✈️',target:9000});
  for(var i=c.i-1;i<=c.i;i++){var p=E.payday(d,i),b=E.addDays(p,-1);d=E.closeMonth(d,b,E.keyOf(i-1),{savings:Math.max(0,E.pools(d).total-(i===c.i?180:0)),me:i===c.i?240:0,other:0});d=E.paySalary(d,p,9000);
    if(i<c.i){d=E.withdraw(d,E.addDays(p,9),{amount:200,note:'تصليح السيارة'});d.fixed.forEach(function(f){d=E.payBill(d,p,f.id,f.amount)});d=E.payDebt(d,p,'d0',2400)}}
  var p0=E.payday(d,c.i);d=E.payBill(d,p0,'f0',250);d=E.payDebt(d,p0,'d0',2400);if(E.days(p0,t)>=3)d=E.withdraw(d,E.addDays(p0,3),{amount:350,note:'هدية'});return d}

DEMO=true;D=demoData();render();

addEventListener('unhandledrejection',function(e){var r=e.reason;if(r&&/^(InvalidState|Abort|Timeout)Error$/.test(r.name)&&/transition/i.test(r.message))e.preventDefault()});