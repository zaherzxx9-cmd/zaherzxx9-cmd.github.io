/* محرك «صواع»: حسابات فقط، بدون واجهة ولا تخزين. كل دالة تاخذ البيانات D وتاريخ اليوم.
   القاعدة: الرصيد ما ينحفظ كرقم، ينحسب كل مرة من آخر رصيد مؤكد (anchor) + الحركات اللي بعده بالترتيب. */
var E=(function(){
  function N(x){x=Number(x);return isFinite(x)?x:0}
  function r2(x){return Math.round((N(x)+Number.EPSILON)*100)/100}
  function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function pd(s){if(s instanceof Date)return new Date(s.getFullYear(),s.getMonth(),s.getDate());var p=String(s).slice(0,10).split('-');return new Date(+p[0],+p[1]-1,+p[2])}
  function addDays(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)}
  function days(a,b){return Math.round((pd(b)-pd(a))/864e5)}
  function sum(a,f){return r2(a.reduce(function(s,x){return s+N(f(x))},0))}
  function fmt(x){return r2(x).toLocaleString('en-US')}

  function blank(){return {v:3,name:'',salary:0,payday:27,shift:'sa',split:{mode:'smart',me:33.34,ob:33.33,sv:33.33},theme:'n1',start:'',seq:0,
    fixed:[],debts:[],tx:[],owed:[],goals:[],events:[],closes:[],anchor:null}}

  /* ---------- الدورة: من راتب إلى راتب ---------- */
  function keyOf(i){return Math.floor(i/12)+'-'+String(i%12+1).padStart(2,'0')}
  function idx(k){var p=k.split('-');return +p[0]*12+ +p[1]-1}
  function payday(D,i){var y=Math.floor(i/12),m=i%12,last=new Date(y,m+1,0).getDate();
    var d=new Date(y,m,Math.min(N(D.payday)||27,last));
    if(D.shift==='sa'){if(d.getDay()===5)d=addDays(d,-1);else if(d.getDay()===6)d=addDays(d,1)}
    return d}
  /* الشهر يبدأ من يوم نزول الراتب فعلاً، ويبقى مفتوح لين ينزل الراتب اللي بعده (بكّر أو تأخر) */
  function sals(D){return D.tx.filter(function(t){return t.type==='salary'}).sort(function(a,b){return idx(a.key)-idx(b.key)})}
  function cyc(D,i){var a=salaryTx(D,keyOf(i)),b=salaryTx(D,keyOf(i+1));return {i:i,key:keyOf(i),start:a?pd(a.date):payday(D,i),end:b?pd(b.date):payday(D,i+1)}}
  function nomAt(D,date){var d=pd(date),i=d.getFullYear()*12+d.getMonth()+1;while(payday(D,i)>d)i--;return i}
  function cycleAt(D,date){var l=sals(D),d=ymd(pd(date)),n=nomAt(D,date);if(!l.length)return cyc(D,n);
    for(var j=l.length-1;j>=0;j--)if(l[j].date<=d)return cyc(D,idx(l[j].key));
    return cyc(D,Math.min(n,idx(l[0].key)-1))}
  function cycleNow(D,today){var l=sals(D),n=nomAt(D,today);return cyc(D,l.length?Math.max(n,idx(l[l.length-1].key)):n)}

  /* خوارزمية التقسيم: كل ريال زيادة في الراتب ينقسم على الثلاثة، فما ينقص نصيب أحد إذا زاد الراتب.
     [من، شخصي، التزامات، ادخار] */
  var STEPS=[[0,2/3,1/3,0],[3000,.25,.25,.5],[5000,.125,.375,.5],[9000,.3,.3,.4]];
  function smart(a){var me=0,ob=0;STEPS.forEach(function(s,i){var top=i<STEPS.length-1?STEPS[i+1][0]:Infinity,x=Math.max(0,Math.min(a,top)-s[0]);me+=x*s[1];ob+=x*s[2]});me=r2(me);ob=r2(ob);return {me:me,ob:ob,sv:Math.max(0,r2(a-me-ob))}}
  function split(D,amount){var a=N(amount);if(D.split.mode==='smart')return smart(a);var me=r2(a*D.split.me/100),ob=r2(a*D.split.ob/100);return {me:me,ob:ob,sv:r2(a-me-ob)}}
  function salaryTx(D,key){return D.tx.filter(function(t){return t.type==='salary'&&t.key===key})[0]||null}
  function closeOf(D,key){return D.closes.filter(function(c){return c.key===key})[0]||null}

  /* ---------- الديون والالتزامات ---------- */
  function amt(t){return t.amount}
  function debtRem(D,d){return Math.max(0,r2(N(d.rem0)-sum(D.tx.filter(function(t){return t.type==='debt'&&t.ref===d.id&&t.n>N(d.n0)}),amt)))}
  function items(D,key){
    var out=D.fixed.map(function(f){var t=D.tx.filter(function(t){return t.type==='bill'&&t.ref===f.id&&t.key===key})[0];
      return {kind:'bill',id:f.id,name:f.name,day:f.day,plan:r2(f.amount),paid:!!t,paidAmt:t?r2(t.amount):0,need:t?r2(t.amount):r2(f.amount),left:t?0:r2(f.amount),tx:t||null}});
    D.debts.forEach(function(d){
      var mine=D.tx.filter(function(t){return t.type==='debt'&&t.ref===d.id&&t.key===key}),p=sum(mine,amt),rem=debtRem(D,d);
      var counted=sum(mine.filter(function(t){return t.n>N(d.n0)}),amt);
      var plan=Math.max(0,Math.min(N(d.monthly),r2(rem+counted)));
      if(plan<=0&&p<=0)return;
      var left=Math.max(0,Math.min(rem,r2(plan-p)));
      out.push({kind:'debt',id:d.id,name:d.name,plan:r2(plan),paid:left<=0.009,paidAmt:p,need:r2(p+left),left:left})});
    /* بند انحذف بعد ما تسدد: الفلوس طلعت فعلاً، فيبقى محسوب */
    D.tx.forEach(function(t){if(t.key!==key)return;
      var gone=(t.type==='bill'&&!D.fixed.some(function(f){return f.id===t.ref}))||(t.type==='debt'&&!D.debts.some(function(d){return d.id===t.ref}));
      if(gone)out.push({kind:t.type,id:t.ref,name:t.name||'بند محذوف',plan:0,paid:true,paidAmt:r2(t.amount),need:r2(t.amount),left:0,gone:true})});
    return out}
  function need(D,key){return sum(items(D,key),function(x){return x.need})}
  /* السحب التلقائي = اللي زاد من الالتزامات عن حصتها. الشهر المقفل قيمته مجمّدة */
  function auto(D,key){var c=closeOf(D,key);if(c)return N(c.auto);var s=salaryTx(D,key);return s?Math.max(0,r2(need(D,key)-N(s.ob))):0}

  /* دخل زيادة على الراتب: بونص، أوفرتايم، إيداع، أو زيادة طلعت عند الإقفال */
  function isBonus(t){return t.type==='in'&&(t.src==='bonus'||t.src==='extra'||t.src==='unrec')}
  /* ---------- إعادة تشغيل الحركات = الرصيد ---------- */
  function pools(D){
    var a=D.anchor||{month:0,prior:0,n:0,date:'',key:'',auto:0};
    var p={month:N(a.month),prior:N(a.prior),short:0,eat:{}};
    function take(x,from,key,due){x=r2(x);if(x<=0)return;
      (from==='total'?['prior','month']:['month','prior']).forEach(function(k){var t=Math.min(p[k],x);p[k]=r2(p[k]-t);x=r2(x-t)});
      if(x>0){p.short=r2(p.short+x);var c=key?x:Math.min(x,Math.max(0,r2(auto(D,due)-N(p.eat[due]))));if(c>0){key=key||due;p.eat[key]=r2(N(p.eat[key])+c)}}}
    if(a.key)take(Math.max(0,auto(D,a.key)-N(a.auto)),'month',a.key);
    D.tx.slice().sort(function(x,y){return x.n-y.n}).forEach(function(t){
      if(t.n<=a.n||t.date<a.date)return;
      if(t.type==='salary'){p.prior=r2(p.prior+p.month);p.month=r2(t.sv);take(auto(D,t.key),'month',t.key)}
      else if(t.type==='in'){var k=isBonus(t)?'month':'prior';p[k]=r2(p[k]+N(t.amount))}
      else if(t.type==='out')take(t.amount,t.from,'',t.key)});
    p.total=r2(p.month+p.prior);return p}

  /* ---------- درجة الالتزام ---------- */
  var GRADES=[[99.995,'ممتاز','ما لمست ادخارك'],[80,'جيد جداً','قريب من الكمال'],[60,'جيد','وضعك طيب'],[40,'متوسط','انتبه شوي'],[0,'ضعيف','أغلب ادخار الشهر انسحب']];
  function grade(pct){for(var i=0;i<4;i++)if(pct>=GRADES[i][0])break;return {name:GRADES[i][1],hint:GRADES[i][2],lvl:i}}
  var SUPER={name:'خارق',hint:'ادخارك فوق المطلوب',lvl:0,sup:true};
  function outs(D,key){
    var l=D.tx.filter(function(t){return t.type==='out'&&t.key===key}).map(function(t){return {id:t.id,date:t.date,amount:r2(t.amount),why:t.note||'سحب',kind:t.why||'manual',from:t.from}});
    var a=auto(D,key),s=salaryTx(D,key);
    if(a>0)l.push({id:'',date:s?s.date:ymd(payday(D,idx(key))),amount:a,why:'بسبب الالتزامات',kind:'auto',from:'month'});
    return l.sort(function(x,y){return x.date<y.date?1:x.date>y.date?-1:0})}
  function month(D,key){
    var s=salaryTx(D,key),c=closeOf(D,key),o=outs(D,key),base=s?r2(s.sv):0;
    function f(k){return sum(o.filter(function(x){return x.kind===k}),amt)}
    var m={key:key,base:base,outs:o,auto:f('auto'),manual:f('manual'),unrec:f('unrec'),goal:f('goal'),close:c,salary:s};
    m.out=r2(m.auto+m.manual+m.unrec);m.bonus=sum(D.tx.filter(function(t){return t.key===key&&isBonus(t)}),amt);
    rate(m,paidPct(D,key));if(c&&!c.skipped&&base<=0){m.pct=N(c.pct);m.sup=!!c.sup}
    m.graded=!!s&&!s.partial&&!(c&&c.skipped);m.byBills=base<=0;
    m.grade=!m.graded||(m.byBills&&!c&&m.pct<99.995)?null:m.sup?SUPER:grade(m.pct);return m}
  /* الصافي = الأساسي + الزيادة - السحب. فوق الأساسي = خارق. بدون حصة ادخار: الدرجة على سداد الالتزامات */
  function rate(m,pp){m.net=r2(m.base+m.bonus-m.out);if(m.base>0){m.pct=Math.max(0,Math.min(100,m.net/m.base*100));m.sup=m.net>m.base+0.005}else{m.pct=pp;m.sup=pp>99.995&&m.net>0.005}
    m.free=m.sup?r2(m.net-m.base):0;return m}
  function paidPct(D,key){var l=items(D,key),n=sum(l,function(x){return x.need});return n>0?Math.max(0,(n-sum(l,function(x){return x.left}))/n*100):100}

  /* ---------- خطر الالتزامات: more = التزام جديد يفكر فيه ---------- */
  function monthly(D){return r2(sum(D.fixed,amt)+sum(D.debts,function(d){return Math.min(N(d.monthly),debtRem(D,d))}))}
  function risk(D,more){var s=split(D,D.salary),nd=Math.max(0,r2(monthly(D)+N(more))),over=r2(nd-s.ob),eat=Math.max(0,r2(over-s.sv));
    return {need:nd,share:s.ob,lvl:over<=0.005?0:eat<=0.005?1:2,room:Math.max(0,r2(-over)),fromSave:Math.max(0,Math.min(over,s.sv)),save:Math.max(0,Math.min(s.sv,r2(s.sv-over))),eat:eat,me:r2(s.me-eat)}}

  /* ---------- لقب الشخص: خط يكتمل بالشهور الزينة. كل ما ارتفع اللقب صار الطلوع والنزول أبطأ ---------- */
  var RANKS=[{name:'بداية الطريق',up:1,down:0},{name:'ماشي صح',up:3,down:1},{name:'شخص مسؤول',up:6,down:2},{name:'قدوة',up:12,down:3},{name:'أسطورة',up:0,down:4}];
  function judge(c,lv){if(c.skipped||!c.graded)return 0;if(!c.paid||c.pct<60)return -1;return c.sup||c.pct>=(lv?80:60)-0.005?1:0}
  function rank(D){var lv=0,bar=0,bad=0,last=0;D.closes.slice().sort(function(a,b){return idx(a.key)-idx(b.key)}).forEach(function(c){var j=judge(c,lv);last=0;
      if(j>0){bad=0;if(lv<4&&++bar>=RANKS[lv].up){lv++;bar=0;last=1}}
      else if(j<0){bar=Math.max(0,bar-1);if(lv&&++bad>=RANKS[lv].down){lv--;bad=0;bar=Math.floor(RANKS[lv].up/2);last=-1}}});
    var r=RANKS[lv];return {lv:lv,name:r.name,bar:bar,up:r.up,bad:bad,down:r.down,left:lv<4?r.up-bar:0,risk:lv?r.down-bad:0,pct:lv<4?bar/r.up*100:(r.down-bad)/r.down*100,next:lv<4?RANKS[lv+1].name:null,moved:last}}
  /* وصف أسلوبه من آخر 6 شهور */
  function traits(D){var l=D.closes.filter(function(c){return c.graded}).slice(-6),o=[];
    if(l.length>=2){var b=sum(l,function(c){return c.base}),m=b>0?sum(l,function(c){return c.man})/b:0;
      if(l.every(function(c){return c.paid&&c.need>0}))o.push({k:'pay',name:'سدّاد',hint:'تسدد التزاماتك كلها'});
      if(b>0&&m<=0.05)o.push({k:'save',name:'مدّخر ثقيل',hint:'نادر تسحب من ادخارك'});
      if(m>=0.4)o.push({k:'give',name:'يدك سخية',hint:'حاول تأجل سحبة وحدة الشهر الجاي، وبتشوف الفرق'})}
    if(D.goals.some(function(g){return g.done}))o.push({k:'goal',name:'صاحب أهداف',hint:'تحط الهدف وتوصله'});
    return o}

  /* ---------- العمليات: كلها ترجع نسخة جديدة وما تلمس الأصل ---------- */
  function cp(D){return JSON.parse(JSON.stringify(D))}
  function rid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
  function find(a,id){return a.filter(function(x){return x.id===id})[0]}
  function push(D,t){t.n=++D.seq;t.id=t.id||rid();if(!t.key)t.key=cycleAt(D,t.date).key;D.tx.push(t);return t}
  function fail(m){throw new Error(m)}
  function pos(x,m){if(!money(x))fail("تحقق من المبلغ والمنزلتين العشريتين");x=r2(x);if(!(x>0))fail(m||'اكتب المبلغ');return x}
  function today_(t){return ymd(pd(t))}
  function dateOf(today,o,D){var d=o.date||today_(today);if(d>today_(today))fail('هالتاريخ ما جا للحين');if(o.date&&D&&D.anchor&&d<D.anchor.date&&!closeOf(D,cycleAt(D,d).key))fail('هالتاريخ قبل آخر ترتيب لأوراقك، ورصيدك محسوب من بعده. اختر '+D.anchor.date.split('-').reverse().join('/')+' أو بعده');return d}
  function closedGuard(D,date){if(closeOf(D,cycleAt(D,date).key))fail('هالشهر مقفل')}

  function setAnchor(D,today,m,prior){var c=cycleNow(D,today);D.anchor={month:r2(m),prior:r2(prior),date:today_(today),key:c.key,auto:auto(D,c.key),n:++D.seq}}
  function startSalary(D,c){var s=split(D,D.salary);return push(D,{type:'salary',date:ymd(c.start),key:c.key,amount:r2(D.salary),me:s.me,ob:s.ob,sv:s.sv,partial:true})}
  /* البداية: الشهر الحالي ما له درجة لأنه مو كامل عندنا */
  function begin(D,today,savings){D=cp(D);var c=cycleNow(D,today);D.start=today_(today);
    var s=salaryTx(D,c.key)||startSalary(D,c),t=Math.max(0,r2(savings)),m=Math.min(t,s.sv);setAnchor(D,today,m,r2(t-m));return D}

  /* وش ناقص: راتب ما انسجل؟ شهر ما تقفل؟ شهور فايتة؟ */
  function openCycles(D,today){var l=sals(D),n=nomAt(D,today),last=l.length?idx(l[l.length-1].key):n,k=keyOf(last),open=!closeOf(D,k);
    return {cur:cycleAt(D,today),nom:n,last:last,open:open,needSalary:n>last,needClose:n>last&&open?k:null,missed:Math.max(0,n-last-1),early:n===last}}

  /* الراتب ينزل بأي يوم. الزيادة عن الراتب المعتاد بونص للادخار، والأقل نعيد تقسيمه. perm = هذا راتبه الجديد */
  function paySalary(D,today,amount,perm){D=cp(D);var o=openCycles(D,today),prev=salaryTx(D,keyOf(o.last)),d=today_(today);amount=pos(amount,'اكتب راتبك');
    if(o.missed)fail('فيه شهور ما انسجلت، رتّب أوراقك أول');if(o.nom<o.last||(prev&&prev.date>=d))fail('راتب هالشهر مسجل');if(o.open)fail('أقفل الشهر اللي قبله أول');
    if(perm)D.salary=amount;var key=keyOf(o.last+1),b=Math.min(amount,r2(D.salary)),x=r2(amount-b),s=split(D,b);
    push(D,{type:'salary',date:d,key:key,amount:amount,me:s.me,ob:s.ob,sv:s.sv,extra:x});
    if(x>0)push(D,{type:'in',src:'bonus',sal:true,date:d,key:key,amount:x,note:'زيادة عن الراتب'});return D}

  function withdraw(D,today,o){D=cp(D);var a=pos(o.amount),date=dateOf(today,o,D),key=cycleAt(D,date).key;
    if(closeOf(D,key)){ /* شهر مقفل: نوضّح سبب سحب غير مسجّل، والرصيد ما يتغير */
      var u=D.tx.filter(function(t){return t.type==='out'&&t.why==='unrec'&&t.key===key})[0];
      if(!u)fail('هالشهر مقفل. سجّل راتبك الجديد أول');if(N(u.amount)+0.005<a)fail('السحب غير المسجّل بهالشهر '+fmt(u.amount)+' بس');
      if(D.anchor&&u.n>D.anchor.n&&date<D.anchor.date)fail('هالتاريخ قبل بدايتك، اختر '+D.anchor.date.split('-').reverse().join('/')+' أو بعده');
      u.amount=r2(u.amount-a);D.tx.push({id:rid(),n:u.n,type:'out',date:date,key:key,amount:a,from:u.from,note:o.note||'سحب',why:''});
      if(u.amount<=0)D.tx=D.tx.filter(function(t){return t!==u});
      return D}
    var total=pools(D).total;
    if(!(D.anchor&&date<D.anchor.date)&&a>total+0.005)fail('كل ادخارك '+fmt(total));
    push(D,{type:'out',date:date,amount:a,from:o.from==='total'?'total':'month',note:o.note||'',why:o.why||''});return D}
  function deposit(D,today,o){D=cp(D);var date=dateOf(today,o,D);closedGuard(D,date);
    push(D,{type:'in',date:date,amount:pos(o.amount),src:o.src||'extra',note:o.note||''});if(!money(pools(D).total))fail('الرصيد يتجاوز الحد الآمن');return D}
  function payBill(D,today,id,amount){D=cp(D);var f=find(D.fixed,id),k=cycleAt(D,today).key;closedGuard(D,today);
    if(D.tx.some(function(t){return t.type==='bill'&&t.ref===id&&t.key===k}))fail('مسدد هالشهر');
    push(D,{type:'bill',ref:id,name:f.name,date:today_(today),key:k,amount:pos(amount)});return D}
  function payDebt(D,today,id,amount){D=cp(D);var d=find(D.debts,id),rem=debtRem(D,d);closedGuard(D,today);amount=pos(amount);
    if(amount>rem+0.005)fail('الباقي عليك '+fmt(rem)+' بس');
    push(D,{type:'debt',ref:id,name:d.name,date:today_(today),amount:amount});return D}
  function repaid(D,today,id,amount){D=cp(D);var o=find(D.owed,id),left=r2(N(o.amount)-N(o.received));amount=pos(amount);
    if(amount>left+0.005)fail('الباقي عنده '+fmt(left));closedGuard(D,today);
    o.received=r2(N(o.received)+amount);push(D,{type:'in',src:'owed',ref:id,date:today_(today),amount:amount,note:'رجّعها '+o.name});return D}
  function removeTx(D,id){D=cp(D);var t=find(D.tx,id);if(!t)return D;
    if(closeOf(D,t.key))fail('هالشهر مقفل');if(t.type==='salary'||t.sal)fail('الراتب ما ينحذف');
    if(D.anchor&&t.n<=D.anchor.n)fail('هالحركة قبل آخر ترتيب لأوراقك');
    if(t.src==='owed'){var o=find(D.owed,t.ref);if(o)o.received=Math.max(0,r2(N(o.received)-N(t.amount)))}
    var gap=lost(D);D.tx=D.tx.filter(function(x){return x.id!==id});if(lost(D)>gap+0.005)fail('سحبت من هالمبلغ. احذف السحب أول');return D}
  /* فلوس انسحبت وما لها رصيد، غير اللي أكلته الالتزامات من المصروف */
  function lost(D){var p=pools(D),e=0;Object.keys(p.eat).forEach(function(k){e+=p.eat[k]});return r2(p.short-e)}

  /* ---------- إقفال الشهر ---------- */
  /* v = {savings: فاضي = نعتمد حسابنا، me, other, payAll: سدد الباقي ونسي يعلّم} */
  function payLeft(D,key,date){items(D,key).forEach(function(i){if(i.left>0)push(D,{type:i.kind,ref:i.id,name:i.name,date:date,key:key,amount:i.left})})}
  function closePreview(D,key,v){if(v.payAll){D=cp(D);payLeft(D,key,D.start)}
    var p=pools(D),act=v.savings==null||v.savings===''?p.total:r2(v.savings),me=r2(v.me),ot=r2(v.other);if(act<0||me<0||ot<0)fail('الأرقام ما تصير سالبة');
    var diff=r2(p.total-act),m=month(D,key),un=Math.max(0,diff),ex=Math.max(0,r2(-diff)),q={base:m.base,bonus:r2(m.bonus+ex),out:r2(m.out+un)};rate(q,paidPct(D,key));
    return {expected:p.total,actual:act,unrec:un,extra:ex,move:r2(me+ot),total:r2(act+me+ot),out:q.out,bonus:q.bonus,pct:q.pct,sup:q.sup,free:q.free,graded:m.graded,grade:!m.graded?null:q.sup?SUPER:grade(q.pct),auto:m.auto,manual:m.manual,base:m.base,paid:items(D,key).every(function(x){return x.left<=0.009})}}
  function closeMonth(D,today,key,v){D=cp(D);if(closeOf(D,key))fail('الشهر مقفل');var s=salaryTx(D,key);if(!s)fail('ما فيه راتب لهالشهر');
    var date=today_(today),q=closePreview(D,key,v);if(v.payAll)payLeft(D,key,date);var au=auto(D,key),nd=need(D,key);
    function add(a,t){if(a>0){t.date=date;t.key=key;t.amount=r2(a);push(D,t)}}
    add(q.unrec,{type:'out',why:'unrec',from:'month',note:'سحب غير مسجّل'});
    add(q.extra,{type:'in',src:'unrec',note:'زيادة ما انسجلت'});
    add(v.me,{type:'in',src:'left',note:'باقي مصروفي'});
    add(v.other,{type:'in',src:'left',note:'باقي الحسابات الثانية'});
    D.closes.push({key:key,date:date,auto:au,need:nd,salary:r2(s.amount),me:r2(s.me),base:r2(s.sv),out:q.out,man:r2(q.manual+q.unrec),bonus:q.bonus,pct:r2(q.pct),sup:q.sup,paid:q.paid,graded:q.graded,move:q.move,total:q.total,debt:sum(D.debts,function(d){return debtRem(D,d)})});
    return D}

  /* ---------- رتّب أوراقي: v = {cash, paid:{id:true}, debts:{id:الباقي}} ---------- */
  function setRem(D,v){D.debts.forEach(function(d){if(v.debts&&v.debts[d.id]!=null){var x=Math.max(0,r2(v.debts[d.id]));if(Math.abs(x-debtRem(D,d))>0.005){d.rem0=x;d.n0=D.seq;d.total=Math.max(N(d.total),x)}}})}
  function arrange(D,today,v){
    var T=cp(D),c=cycleNow(T,today),s=salaryTx(T,c.key)||split(T,T.salary),cash=r2(v.cash);if(cash<0)fail('اكتب كم معك');setRem(T,v);
    var left=cash,list=items(T,c.key).map(function(i){var due=v.paid&&v.paid[i.id]?0:i.left,g=Math.min(left,due);left=r2(left-g);return {id:i.id,kind:i.kind,name:i.name,due:due,give:g,miss:r2(due-g)}});
    var dl=Math.max(0,days(today,c.end)),want=r2(N(s.me)*Math.min(1,dl/days(c.start,c.end))),me=Math.min(left,want);left=r2(left-me);
    return {key:c.key,days:dl,cash:cash,items:list,ob:sum(list,function(x){return x.give}),me:me,meWant:want,sv:left,miss:r2(sum(list,function(x){return x.miss})+want-me)}}
  function applyArrange(D,today,v){var q=arrange(D,today,v);D=cp(D);var o=openCycles(D,today),c=cycleNow(D,today);
    for(var i=o.last;i<c.i;i++){var k=keyOf(i);if(!closeOf(D,k))D.closes.push({key:k,date:today_(today),skipped:true,auto:auto(D,k),out:0,move:0,total:null,debt:null})}
    var st=salaryTx(D,c.key)||startSalary(D,c);st.partial=true;
    items(D,c.key).forEach(function(i){if(v.paid&&v.paid[i.id]&&i.left>0)push(D,{type:i.kind,ref:i.id,name:i.name,date:today_(today),key:c.key,amount:i.left})});
    setRem(D,v);var m=Math.min(q.sv,N(st.sv));setAnchor(D,today,m,r2(q.sv-m));return D}

  /* ---------- توقع 10 سنوات ---------- */
  function project(D,today,n){n=n||120;var c=cycleAt(D,today),bal=pools(D).total,sal=salaryTx(D,c.key),its=items(D,c.key),out=[],rem={};
    D.debts.forEach(function(d){var i=its.filter(function(x){return x.kind==='debt'&&x.id===d.id})[0];rem[d.id]=r2(debtRem(D,d)-(sal&&i?i.left:0))});
    var start=sal?c.i+1:c.i;if(sal&&!sal.partial&&!closeOf(D,c.key))bal=r2(bal+Math.max(0,N(sal.ob)-need(D,c.key)));
    var sp=split(D,D.salary),fx=sum(D.fixed,amt);
    for(var k=0;k<n;k++){var pay=0;D.debts.forEach(function(d){var a=Math.max(0,Math.min(N(d.monthly),rem[d.id]));rem[d.id]=r2(rem[d.id]-a);pay=r2(pay+a)});
      var nd=r2(fx+pay),over=Math.max(0,r2(nd-sp.ob)),left=Math.max(0,r2(sp.ob-nd)),add=r2(sp.sv-over+left),sh=0;bal=r2(bal+add);if(bal<0){sh=r2(-bal);bal=0}var eat=Math.min(sh,sp.me);sh=r2(sh-eat)
      out.push({i:start+k,key:keyOf(start+k),salary:r2(D.salary),me:r2(sp.me-eat),need:nd,out:over,left:left,save:add,total:bal,debt:sum(D.debts,function(d){return rem[d.id]}),short:r2(sh)})}
    return out}
  /* صفوف سنة: real فعلي / now الحين / plan متوقع / skip ما انسجل / none قبل البداية */
  function year(D,today,y,pr){pr=pr||project(D,today,132);var c=cycleAt(D,today),rows=[];
    for(var m=0;m<12;m++){var i=y*12+m,k=keyOf(i),cl=closeOf(D,k),s=salaryTx(D,k),f=pr.filter(function(x){return x.i===i})[0],r={i:i,key:k,m:m,y:y};
      if(cl){r.kind=cl.skipped?'skip':'real';if(!cl.skipped){r.salary=cl.salary;r.me=cl.me;r.need=cl.need;r.out=cl.out;r.save=r2(Math.max(0,cl.base+N(cl.bonus)-cl.out)+N(cl.move));r.total=cl.total;r.debt=cl.debt;r.pct=cl.pct;r.graded=cl.graded}}
      else if(i===c.i&&s){var po=pools(D);r.kind='now';r.salary=s.amount;r.me=s.me;r.need=need(D,k);r.out=month(D,k).out;r.save=po.month;r.total=po.total;r.debt=sum(D.debts,function(d){return debtRem(D,d)})}
      else if(f){r.kind='plan';['salary','me','need','out','save','total','debt','short'].forEach(function(q){r[q]=f[q]})}
      else r.kind='none';
      rows.push(r)}
    return rows}
  function debtFree(D,today){if(!D.debts.some(function(d){return debtRem(D,d)>0}))return null;var f=project(D,today,600).filter(function(x){return x.debt<=0.009})[0];return f?f.key:'never'}
  function waiting(D){return sum(D.owed,function(o){return Math.max(0,N(o.amount)-N(o.received))})}
  function goals(D,today){var t=pools(D).total,pr=project(D,today,240),cum=0;return D.goals.filter(function(g){return !g.done}).map(function(g){cum=r2(cum+N(g.target));
    var f=pr.filter(function(x){return x.total>=cum})[0];return {g:g,when:t>=cum?'now':f?f.key:null,pct:Math.max(0,Math.min(100,(t-(cum-N(g.target)))/N(g.target)*100))}})}
  /* ملف مستورد لازم يكون سليم قبل ما يستبدل البيانات */

  // Keep version 3 amounts in riyals. Reject unsafe precision before mutation.
  function money(x){return Number.isFinite(x)&&x>=0&&x<=999999999999&&r2(x)===x}
  function valid(D){
    try{
      const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
      const str=x=>typeof x==='string';
      const id=x=>str(x)&&/^[a-zA-Z0-9_-]{1,100}$/.test(x);
      const day=x=>str(x)&&/^\d{4}-\d\d-\d\d$/.test(x)&&ymd(pd(x))===x;
      const key=x=>str(x)&&/^\d{4}-(0[1-9]|1[012])$/.test(x);
      const seq=x=>Number.isSafeInteger(x)&&x>=0&&x<=D.seq;
      const funds=(x,fields)=>fields.split(' ').every(k=>money(x[k]));
      const records=(k,check,field='id')=>{
        const seen=new Set();
        return Array.isArray(D[k])&&D[k].every(x=>{
          if(!obj(x)||!id(x[field])||seen.has(x[field])||!check(x))return false;
          seen.add(x[field]);return true;
        })
      };
      if(!obj(D)||D.v!==3||!str(D.name)||!money(D.salary)||!seq(D.seq)||!Number.isInteger(D.payday)||D.payday<1||D.payday>31||
         !['none','sa'].includes(D.shift)||!str(D.theme)||!/^n[1-7]$/.test(D.theme)||!(D.start===''||day(D.start)))return false;
      const s=D.split;
      if(!obj(s)||![undefined,'smart','custom'].includes(s.mode)||![s.me,s.ob,s.sv].every(x=>Number.isFinite(x)&&x>=0&&x<=100)||Math.abs(s.me+s.ob+s.sv-100)>0.020001)return false;
      const a=D.anchor;
      if(a===null?!!D.start:!obj(a)||!day(a.date)||!key(a.key)||!seq(a.n)||!funds(a,'month prior auto'))return false;
      if(!records('fixed',x=>str(x.name)&&money(x.amount)&&(!x.day||Number.isInteger(x.day)&&x.day>=1&&x.day<=31))||
         !records('debts',x=>str(x.name)&&funds(x,'total rem0 monthly')&&seq(x.n0)&&x.rem0<=x.total)||
         !records('owed',x=>str(x.name)&&funds(x,'amount received')&&x.received<=x.amount)||
         !records('goals',x=>str(x.name)&&money(x.target)&&x.target>0&&(x.emoji===undefined||str(x.emoji)))||
         !records('events',x=>str(x.title)&&day(x.date)&&money(x.amount)&&typeof x.monthly==='boolean')||
         !records('tx',x=>day(x.date)&&seq(x.n)&&key(x.key)&&money(x.amount)&&x.amount>0&&
           ['salary','in','out','bill','debt'].includes(x.type)&&(x.type!=='salary'||funds(x,'me ob sv'))&&
           (x.type!=='out'||['month','total'].includes(x.from))&&(!['bill','debt'].includes(x.type)||id(x.ref)))||
         !records('closes',x=>key(x.key)&&day(x.date)&&funds(x,'auto out move')&&(x.skipped===true||
           funds(x,'need salary me base man bonus total debt')&&Number.isFinite(x.pct)),'key'))return false;
      if(D.start&&(!D.tx.some(t=>t.type==='salary')||D.salary<=0))return false;
      if(!D.tx.every(t=>(t.note===undefined||str(t.note))&&(t.name===undefined||str(t.name))&&(t.ref===undefined||id(t.ref))))return false;
      const p=pools(D);
      return money(p.total)&&money(p.month)&&money(p.prior)&&money(waiting(D));
    }catch(e){return false}
  }

  return {N:N,r2:r2,fmt:fmt,ymd:ymd,pd:pd,addDays:addDays,days:days,sum:sum,blank:blank,keyOf:keyOf,idx:idx,payday:payday,cyc:cyc,cycleAt:cycleAt,cycleNow:cycleNow,nomAt:nomAt,split:split,smart:smart,STEPS:STEPS,isBonus:isBonus,risk:risk,monthly:monthly,RANKS:RANKS,rank:rank,traits:traits,salaryTx:salaryTx,closeOf:closeOf,debtRem:debtRem,items:items,need:need,auto:auto,pools:pools,grade:grade,GRADES:GRADES,outs:outs,month:month,rid:rid,cp:cp,begin:begin,openCycles:openCycles,paySalary:paySalary,withdraw:withdraw,deposit:deposit,payBill:payBill,payDebt:payDebt,repaid:repaid,removeTx:removeTx,closePreview:closePreview,closeMonth:closeMonth,arrange:arrange,applyArrange:applyArrange,project:project,year:year,debtFree:debtFree,waiting:waiting,goals:goals,valid:valid}
})();
if(typeof module!=='undefined')module.exports=E;
