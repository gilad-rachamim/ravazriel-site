(function(){
var L=window.AZL,d=document,$=function(i){return d.getElementById(i)},tab='azkara',demo=true,events=[],lines=[];
function el(t,c,x){var n=d.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
function radio(n){var x=d.querySelector('input[name="'+n+'"]:checked');return x?x.value:''}
var NOW=new Date(),TODAY=L.civilToFixed(NOW.getFullYear(),NOW.getMonth()+1,NOW.getDate()),HY=L.fromFixed(TODAY)[0];
/* Hebrew date selects */
function fill(sel,list,val){sel.textContent='';list.forEach(function(o){var x=el('option',null,o[1]);x.value=o[0];sel.appendChild(x)});if(val!=null){sel.value=val;if(sel.selectedIndex<0)sel.selectedIndex=sel.options.length-1}}
function months(y){var a=[7,8,9,10,11,12];if(L.isLeap(y))a.push(13);return a.concat([1,2,3,4,5,6]).map(function(m){return[m,L.monthName(m,y)]})}
function days(n){var a=[];for(var i=1;i<=n;i++)a.push([i,L.gematria(i)]);return a}
function hebSync(p){var y=+$(p+'-y').value,m=+$(p+'-m').value;fill($(p+'-m'),months(y),m);m=+$(p+'-m').value;fill($(p+'-d'),days(L.len(m,y)),+$(p+'-d').value||1)}
function hebInit(p){var ys=[],h=L.fromFixed(TODAY),y;for(y=HY;y>=HY-100;y--)ys.push([y,L.gematria(y%1000)]);fill($(p+'-y'),ys,h[0]);fill($(p+'-m'),months(h[0]),h[1]);fill($(p+'-d'),days(L.len(h[1],h[0])),h[2])}
/* returns {f: fixed day of the Hebrew date, g: fixed civil day or null, time} | {unsure:true} | null */
function read(p){if(radio(p+'-mode')==='heb'){var h=[+$(p+'-y').value,+$(p+'-m').value,+$(p+'-d').value];return{f:L.toFixed(h),g:null}}
 var v=$(p+'-greg').value.split('-');if(v.length<3||+v[0]<1900||+v[0]>2100)return null;var g=L.civilToFixed(+v[0],+v[1],+v[2]),s=radio(p+'-sun');
 if(s==='unsure')return{unsure:true};var t=$(p+'-time');return{f:g+(s==='after'?1:0),g:g,after:s==='after',time:t?t.value:''}}
/* quotes are cloned from the sections of the page */
function why(keys){var x=el('details');x.appendChild(el('summary',null,'לפי מה? תשובות הרב'));keys.forEach(function(k){var q=d.querySelector('.lu-src-all [data-q="'+k+'"]');if(q)x.appendChild(q.cloneNode(true))});return x}
function ask(box,text){var w=el('div','lu-row');w.appendChild(el('p','lu-warn',text));var a=el('a','btn','שאלו את הרב');a.href='shaal.html';w.appendChild(a);box.appendChild(w);return w}
function long(f){return L.dayName(f)+' '+L.cstr(f)}
function row(box,title,f,opt){opt=opt||{};var r=el('article','lu-row');r.appendChild(el('h3',null,title));
 if(f!=null){var h=L.hstr(L.fromFixed(f));r.appendChild(el('p','lu-date',h));r.appendChild(el('p','lu-civil',long(f)+(opt.eveNote===false?'':' (היום העברי מתחיל בערב שלפניו)')));lines.push(title+': '+h+' – '+long(f));events.push([f,title+' – '+h])}
 (opt.text||[]).forEach(function(t){r.appendChild(el('p','lu-do',t))});(opt.warn||[]).forEach(function(t){r.appendChild(el('p','lu-warn',t))});
 if(opt.why)r.appendChild(why(opt.why));box.appendChild(r);return r}
/* seudah evening + grave visit for a date */
function azk(f,opt){var a=L.azkaraDay(f),t=[],w=[],k=[];
 if(a.flag==='rosh'){w.push('התאריך חל בראש השנה: מקדימים או מאחרים. לא נקבע כאן יום.');k.push(31182)}
 else if(a.flag==='cholHamoed'){w.push('התאריך חל בחול המועד. התשובה החדשה: אפשר בחול המועד או לפני החג.');k.push(44146)}
 else if(a.flag==='yomTov'){w.push('התאריך חל ביום טוב. אין לנו כלל אחד לזה – שאלו את הרב.');k.push(44146)}
 else{t.push('האזכרה: ב'+L.dayName(a.eve)+' בערב, '+L.cstr(a.eve));t.push('עלייה לבית העלמין: '+long(a.visit)+' בבוקר');
  if(a.moved){w.push('התאריך יוצא בשבת או בראשון, ולכן מקדימים.'+(a.moved==='purim'?' יום חמישי הוא פורים, ולכן ביום שלישי.':''));k=k.concat([31183,41840]);if(a.moved==='purim')k.push(9104)}else k.push(20826)}
 if(a.flag==='erevKippur'){w.push('התאריך בערב יום הכיפורים.');k.push('erev-kippur')}
 opt=opt||{};opt.text=(opt.text||[]).concat(t);opt.warn=(opt.warn||[]).concat(w);opt.why=(opt.why||[]).concat(k);return opt}
var RULE={heshvan30:['באותה שנה אין ל׳ בחשוון: היום האחרון של חשוון.',['heshvan']],kislev30:['באותה שנה אין ל׳ בכסלו: א׳ בטבת.',[20818]],
 adar30:['נפטר בל׳ באדר א׳ והשנה פשוטה: היום האחרון של אדר.',['adar30']],adarPlain:['נפטר באדר של שנה פשוטה והשנה מעוברת: אדר ב׳.',[27165]],
 adarSame:['נפטר בשנה מעוברת: באדר שבו נפטר.',[27165,27169]],adarMerged:['בשנה הזו יש אדר אחד בלבד.',[27165]]};
function azkara(box){var de=read('lu-death'),bu=$('lu-same').checked?de:read('lu-burial');
 if(!de||!bu){box.appendChild(el('p','lu-warn','הזינו תאריך פטירה ותאריך קבורה.'));return}
 if(de.unsure||bu.unsure){ask(box,'בבין השמשות, או כשהשעה לא ידועה, לא קובעים כאן תאריך.').appendChild(why([46700]));return}
 var dh=L.fromFixed(de.f),bh=L.fromFixed(bu.f);if(bu.f<de.f){box.appendChild(el('p','lu-warn','תאריך הקבורה מוקדם מתאריך הפטירה. בדקו את התאריכים (גם את הבחירה לפני או אחרי השקיעה).'));return}
 var m=L.mourning(dh,bh);
 if(m.shivaFestival)row(box,'שבעה',null,{warn:['חג או חול המועד נופלים בתוך השבעה, והחשבון משתנה. לא נקבע כאן תאריך – שאלו את הרב.'],why:[44111]});
 else row(box,'סוף השבעה (היום השביעי)',m.shiva,azk(m.shiva,{why:[33184,15252]}));
 if(m.festival){var o={warn:['חג נופל בתוך השלושים. לאבלים על הורים השלושים נמשכים עד הסוף; לשאר הקרובים החג משנה את החשבון.'],why:[40800,32940]};
  row(box,'שלושים – לאבלים על אב או אם',m.shloshim,azk(m.shloshim,o));
  if(m.pesachEve)row(box,'שלושים לשאר הקרובים (קבורה בי״ד בניסן)',m.pesachEve,azk(m.pesachEve,{why:[32940]}));
  else row(box,'שלושים לשאר הקרובים',null,{warn:['לא נקבע כאן תאריך – שאלו את הרב.'],why:[40800]})}
 else row(box,'שלושים',m.shloshim,azk(m.shloshim,{why:[25803,3060]}));
 var f11=L.toFixed(m.eleven.d),o11={why:[42404,28001],text:[],warn:[]};
 var fb=L.toFixed(m.elevenBurial.d);if(fb!==f11)o11.warn.push('החשבון כאן מיום הפטירה. מי שנהגו במשפחתו לספור מהקבורה: '+L.hstr(m.elevenBurial.d)+', '+long(fb)+'.');
 if(m.eleven.short){o11.warn.push('בחודש הזה אין ל׳: חושב היום האחרון של החודש.');o11.why.push(41601)}
 row(box,'אזכרת השנה (11 חודש)',f11,azk(f11,o11));
 var y1=m.year1,fy=L.toFixed(y1.d),kr=L.kaddishResume(fy);
 row(box,'חוזרים לומר קדיש',kr.d,{eveNote:false,text:[kr.week?'יום הפטירה בשבת: מתחילים מתחילת אותו שבוע.':'בשבת שלפני יום הפטירה.'],why:kr.week?[44786]:[46270]});
 var o12={why:[28079,46270]};if(m.twelveEnd.short)o12.warn=['בחודש הזה אין ל׳: חושב היום האחרון של החודש.'];
 row(box,'סוף י״ב חודשי אבלות (על הורים, מהקבורה)',L.toFixed(m.twelveEnd.d),o12);
 var oy={why:[42907,30087],warn:[]};if(RULE[y1.rule]){oy.warn.push(RULE[y1.rule][0]);oy.why=oy.why.concat(RULE[y1.rule][1])}
 if(L.isLeap(y1.d[0])&&y1.d[1]!==12){oy.text=['שנה מעוברת: זו אזכרת 13 חודש, ואין אזכרת 12 חודש.'];oy.why.push(31182)}
 row(box,'יום הפטירה – שנה ראשונה',fy,azk(fy,oy));
 var r=el('article','lu-row');r.appendChild(el('h3',null,'יום השנה בשנים הבאות'));var ol=el('ol','years'),used={},y,from=Math.max(dh[0]+2,HY);
 for(y=from;y<from+10;y++){var z=L.yahrzeit(dh,y),f=L.toFixed(z.d),a=L.azkaraDay(f);
  var li=el('li',null,L.hstr(z.d)+' – '+long(f)+(a.moved?' (אזכרה ב'+L.dayName(a.eve)+' בערב, '+L.cstr(a.eve)+')':a.flag&&a.flag!=='erevKippur'?' (חל בחג או בראש השנה)':''));ol.appendChild(li);events.push([f,'יום השנה – '+L.hstr(z.d)]);if(RULE[z.rule])used[z.rule]=1}
 r.appendChild(ol);Object.keys(used).forEach(function(k){r.appendChild(el('p','lu-warn',RULE[k][0]));r.appendChild(why(RULE[k][1]))});box.appendChild(r)}
function barm(box){var b=read('lu-birth');if(!b){box.appendChild(el('p','lu-warn','הזינו תאריך לידה.'));return}
 if(b.unsure){ask(box,'נולד בבין השמשות, או שהשעה לא ידועה: לא קובעים כאן תאריך.');return}
 var h=L.fromFixed(b.f),m=L.barMitzvah(h);
 if(m.rule==='adarAsk'){ask(box,'נולד באדר א׳ ושנת המצוות מעוברת: בדקו עם הרב באיזה אדר.').appendChild(why(['bm-adar1',22482]));return}
 var R={adarPlain:['נולד באדר של שנה פשוטה ושנת המצוות מעוברת: אדר ב׳.',[26919,17607]],adarFirst:['נולד באדר א׳: לפי התאריך באדר.',['bm-adar1']],
  adarSecond:['נולד באדר ב׳ ושנת המצוות פשוטה: אדר.',[22482]],adarSame:['נולד באדר ב׳: באדר ב׳.',[22482]],kislev30:['אין ל׳ בכסלו בשנה זו: בן מצוות כשנגמר החודש, בא׳ בטבת.',['bm-30',3553]],
  missing30:['אין ל׳ בחודש בשנה זו: בן מצוות כשנגמר החודש.',['bm-30']],adar30:['אין ל׳ באדר בשנה זו: בן מצוות כשנגמר החודש.',['bm-30','bm-adar1']]}[m.rule];
 var f=L.toFixed(m.d);row(box,'בן מצוות (שלוש עשרה שנה)',f,{warn:R?[R[0]]:[],why:(R?R[1]:[]).concat([12652,14482])});
 row(box,'החגיגה לפי מנהג מרוקו',null,{text:['לפי תשובת הרב, החגיגה במרוקו לא נקבעה לפי תאריך זה:'],why:[6846,14482]})}
function pidyon(box){var b=read('lu-baby');if(!b){box.appendChild(el('p','lu-warn','הזינו תאריך לידה.'));return}
 if(b.unsure){ask(box,'נולד בבין השמשות, או שהשעה לא ידועה: לא קובעים כאן תאריך.').appendChild(why([46700]));return}
 if(b.time){var th=+b.time.slice(0,2);if((!b.after&&th>=20)||(b.after&&th>=4&&th<16))box.appendChild(el('p','lu-warn','שעת הלידה לא מתאימה לבחירה "לפני השקיעה" או "אחרי השקיעה". בדקו את הבחירה, כי היא משנה את התאריך.'))}
 var f31=b.f+30;row(box,'יום 31 ללידה',f31,{why:[7109]});
 var eve,text=[],warn=[];
 if(b.g!=null&&b.time){eve=b.g+30;var hr=+b.time.slice(0,2);row(box,'מלאים 30 יום מעת לעת',null,{text:[long(eve)+' בשעה '+b.time],why:['pidyon-30','pidyon-eve',11127]});
  if(hr>=19)text.push('באותו לילה אחרי השעה '+b.time+', או בערב שאחריו (בתוך 24 השעות).');else if(hr>=16)text.push('אחרי השעה '+b.time+'.')}
 else{eve=f31;warn.push('בלי תאריך לועזי ושעת לידה מוצג הערב שבסוף יום 31. להוספת חשבון 30 יום מעת לעת הזינו תאריך לועזי ושעה.')}
 var w=L.weekdayEvening(eve),why2=['pidyon-eve'];
 if(w.moved==='shabbat'){warn.push('הערב חל בשבת: פודים במוצאי שבת.');why2.push(40454)}
 if(w.moved==='yomTov'){warn.push('הערב חל ביום טוב: פודים במוצאי יום טוב.');why2.push('pidyon-yt')}
 if(w.moved)text=[];
 var r=el('article','lu-row');r.appendChild(el('h3',null,'הפדיון'));var head='ב'+L.dayName(w.eve)+' בערב, '+L.cstr(w.eve);r.appendChild(el('p','lu-date',head));
 text.forEach(function(t){r.appendChild(el('p','lu-do',t))});warn.forEach(function(t){r.appendChild(el('p','lu-warn',t))});r.appendChild(why(why2.concat([14041])));box.appendChild(r);
 lines.push('פדיון הבן: '+head);events.push([w.eve,'פדיון הבן (בערב)']);
 box.appendChild(el('p','lu-warn','המחשבון לא בודק אם יש בכלל חיוב פדיון. בספק – שאלו את הרב.'))}
function render(){var box=$('lu-res');box.textContent='';events=[];lines=[];
 if(demo)box.appendChild(el('p','lu-demo','זו דוגמה. הזינו את התאריכים שלכם למעלה.'));
 ({azkara:azkara,bar:barm,pidyon:pidyon})[tab](box);
 if(!events.length)return;var a=el('div','lu-actions');
 [['ics','הוספה ליומן'],['share','שיתוף בוואטסאפ'],['print','הדפסה']].forEach(function(x){var b=el('button','btn',x[1]);b.type='button';b.onclick=function(){act(x[0])};a.appendChild(b)});box.appendChild(a)}
function ga(n){if(window.gtag)gtag('event',n,{tool:'luach',kind:tab})}
function ymd(f){var c=L.fixedToCivil(f);return ''+c[0]+('0'+c[1]).slice(-2)+('0'+c[2]).slice(-2)}
function act(k){ga('luach_'+k);
 if(k==='print'){print();return}
 if(k==='share'){window.open('https://wa.me/?text='+encodeURIComponent(lines.join('\n')+'\n\nמחשבון התאריכים: https://ravazriel.co.il/kli-luach.html'),'_blank','noopener');return}
 var s=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ravazriel.co.il//luach//HE'];events.forEach(function(v,i){s.push('BEGIN:VEVENT','UID:'+ymd(v[0])+'-'+i+'@ravazriel.co.il','DTSTAMP:'+ymd(TODAY)+'T000000Z','DTSTART;VALUE=DATE:'+ymd(v[0]),'DTEND;VALUE=DATE:'+ymd(v[0]+1),'SUMMARY:'+v[1],'END:VEVENT')});
 s.push('END:VCALENDAR');var a=el('a');a.href=URL.createObjectURL(new Blob([s.join('\r\n')],{type:'text/calendar;charset=utf-8'}));a.download='taarichim.ics';d.body.appendChild(a);a.click();a.remove()}
function show(t){tab=t;[].forEach.call(d.querySelectorAll('[data-tab]'),function(b){b.setAttribute('aria-selected',b.getAttribute('data-tab')===t)});
 [].forEach.call(d.querySelectorAll('[data-panel]'),function(p){p.hidden=p.getAttribute('data-panel')!==t})}
var ex={'lu-death':[30,'before'],'lu-burial':[30,'before'],'lu-birth':[4748,'before'],'lu-baby':[10,'before']};
function setExample(){Object.keys(ex).forEach(function(p){var c=L.fixedToCivil(TODAY-ex[p][0]);$(p+'-greg').value=c[0]+'-'+('0'+c[1]).slice(-2)+'-'+('0'+c[2]).slice(-2);hebInit(p)});$('lu-baby-time').value='10:30'}
function changed(ev){var t=ev.target,f=t.closest('fieldset');
 if(demo){demo=false;Object.keys(ex).forEach(function(p){if(!f||p!==f.id){if(p!==(f&&f.id))$(p+'-greg').value=''}});if(!f||f.id!=='lu-baby')$('lu-baby-time').value=''}
 if(f){var heb=radio(f.id+'-mode')==='heb';[].forEach.call(f.querySelectorAll('.lu-greg'),function(x){x.hidden=heb});f.querySelector('.lu-heb').hidden=!heb;if(t.tagName==='SELECT')hebSync(f.id)}
 $('lu-burial').hidden=$('lu-same').checked;render()}
setExample();$('lu-form').addEventListener('change',changed);
[].forEach.call(d.querySelectorAll('[data-tab]'),function(b){b.addEventListener('click',function(){show(b.getAttribute('data-tab'));history.replaceState(null,'','#'+tab);render();ga('luach_tab')})});
var h=location.hash.slice(1);show(h==='bar'||h==='pidyon'?h:'azkara');render();
})();