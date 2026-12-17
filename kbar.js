(function(){var T=[["mafteach.html", "מפתח לפי סימנים", "תשובות הרב לפי סימני השולחן ערוך"], ["eizo-bracha.html", "איזו ברכה?", "שואלים על מאכל ומקבלים את הברכה"], ["kli-hachana.html", "הכנה לחג", "רשימה לסימון עם תשובות הרב"], ["kli-hidon.html", "חידון הלכה", "בודקים את עצמכם בתשובות הרב"], ["kli-luach.html", "לוח תאריכים", "אזכרה, בר מצווה ופדיון הבן"]],K='az-kbar',here=location.pathname.split('/').pop()||'index.html',st;
try{st=+localStorage.getItem(K)||0;if(Date.now()-st<6048e5||sessionStorage.getItem(K))return}catch(e){}
T=T.filter(function(t){return t[0]!==here});if(!T.length)return;
function on(){if(scrollY<(document.documentElement.scrollHeight-innerHeight)*.4||scrollY<300)return;removeEventListener('scroll',on);
var t=T[Math.floor(Date.now()/36e5)%T.length],d=document.createElement('div');d.className='kbar';d.setAttribute('role','region');d.setAttribute('aria-label','כלי שימושי באתר');
var a=document.createElement('a');a.href=t[0];var b=document.createElement('b');b.textContent=t[1];var s=document.createElement('span');s.textContent=t[2]+' ←';a.appendChild(b);a.appendChild(s);
var x=document.createElement('button');x.type='button';x.textContent='✕';x.setAttribute('aria-label','סגירה');x.onclick=function(){d.remove();try{localStorage.setItem(K,Date.now())}catch(e){}};
d.appendChild(a);d.appendChild(x);document.body.appendChild(d);try{sessionStorage.setItem(K,1)}catch(e){}}
addEventListener('scroll',on,{passive:true})})();