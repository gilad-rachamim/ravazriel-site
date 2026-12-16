(function(){
var D=window.EZ,q=document.getElementById('ezq'),sg=document.getElementById('ezsg'),res=document.getElementById('res');
function norm(s){return (s||'').replace(/["'׳״()\/,.?!-]/g,' ').replace(/ך/g,'כ').replace(/ם/g,'מ').replace(/ן/g,'נ').replace(/ף/g,'פ').replace(/ץ/g,'צ').replace(/\s+/g,' ').trim()}
var L=D.foods.map(function(f){return{n:f.n,f:f,k:[f.n].concat(f.s).map(norm)}}).concat(D.agreed.map(function(a){return{n:a.n,a:a,k:[norm(a.n)]}}));
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
function find(v){v=norm(v).replace(/^(מה מברכימ על|איזו ברכה על|איזה ברכה על|מה הברכה על|ברכה על)\s*/,'');if(!v)return[];
 var r=look(v);return r.length||!/^ה\S{3}/.test(v)?r:look(v.slice(1))}
function look(v){var a=[],b=[];L.forEach(function(x){var s=0;x.k.forEach(function(k){if(k===v)s=3;else if(s<2&&k.indexOf(v)===0)s=2;else if(s<1&&(' '+k).indexOf(' '+v)>-1)s=1});if(s>1)a.push([s,x]);else if(s)b.push([s,x])});
 return a.concat(b).sort(function(m,n){return n[0]-m[0]||m[1].n.length-n[1].n.length}).map(function(m){return m[1]})}
function rec(i,open){var r=D.r[i],d=el('details');d.open=open;var s=el('summary',null,r.q.replace(/\s+/g,' '));s.appendChild(el('small',null,r.d));d.appendChild(s);
 var b=el('div','body');b.appendChild(el('span','who','תשובת הרב'));b.appendChild(el('p',null,r.a));if(r.k)b.appendChild(el('p','pick',r.k));if(r.h)b.appendChild(el('span','date',r.h));
 if(r.p){var l=el('a',null,'לדף השאלה');l.href=r.p;b.appendChild(el('br'));b.appendChild(l)}d.appendChild(b);return d}
function ga(n,v){if(window.gtag)gtag('event',n,{food:v})}
function show(x,user){res.textContent='';sg.textContent='';var h=el('h2',null,'מה מברכים על '+x.n+'?');res.appendChild(h);
 if(x.a){var c=el('div','agreed');c.appendChild(el('b',null,'ברכה מוסכמת: '+x.a.b));c.appendChild(el('p',null,'ברכה שאין בה מחלוקת. לא נמצאה תשובה כתובה של הרב על המאכל הזה.'));res.appendChild(c)}
 else{var ids=x.f.ids;if(ids.length>1)res.appendChild(el('p','pick','יש '+ids.length+' שאלות על המאכל. לחצו על השאלה הדומה למקרה שלכם – התשובה תלויה בפרטי השאלה. החדשה ראשונה. אם התשובות נראות שונות זו מזו ולא ברור מה מתאים לכם – שאלו את הרב.'));
  ids.forEach(function(i){res.appendChild(rec(i,ids.length===1))})}
 var w=el('a','btn','שיתוף בוואטסאפ');w.href='https://wa.me/?text='+encodeURIComponent('מה מברכים על '+x.n+'?\nhttps://ravazriel.co.il/eizo-bracha.html#f='+encodeURIComponent(x.n));w.target='_blank';w.rel='noopener';w.onclick=function(){ga('bracha_share',x.n)};res.appendChild(w);
 if(user){q.value=x.n;history.replaceState(null,'','#f='+encodeURIComponent(x.n));ga('bracha_show',x.n);res.scrollIntoView({behavior:'smooth',block:'nearest'})}}
function none(v){res.textContent='';var c=el('div','agreed');c.appendChild(el('b',null,'לא נמצאה תשובה של הרב על "'+v+'"'));c.appendChild(el('p',null,'אין לנו תשובה על המאכל הזה. אל תלמדו ממאכל דומה – שאלו את הרב.'));var a=el('a','btn','שאל את הרב');a.href='shaal.html';c.appendChild(a);res.appendChild(c)}
function typing(){var v=q.value.trim();sg.textContent='';if(!v){return}var m=find(v);
 if(!m.length){none(v);return}
 m.slice(0,12).forEach(function(x){var li=el('li'),b=el('button',null,x.n);b.type='button';b.onclick=function(){show(x,true)};li.appendChild(b);sg.appendChild(li)})}
q.addEventListener('input',typing);
q.form.addEventListener('submit',function(ev){ev.preventDefault();var m=find(q.value);if(m.length)show(m[0],true);else if(q.value.trim())none(q.value.trim())});
function byName(n){return L.filter(function(x){return x.n===n})[0]}
[].forEach.call(document.querySelectorAll('[data-f]'),function(b){b.addEventListener('click',function(ev){var x=byName(b.getAttribute('data-f'));if(x){ev.preventDefault();show(x,true)}})});
function fromHash(){var m=location.hash.match(/^#f=(.+)/);if(!m)return false;var x=byName(decodeURIComponent(m[1]));if(x){show(x,false);q.value=x.n;return true}return false}
addEventListener('hashchange',fromHash);
if(!fromHash()){var x=byName('אורז');if(x)show(x,false)}
})();