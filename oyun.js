{
anahtarla(ULKE);
const byK=Object.fromEntries(ULKE.map((u,i)=>(u.i=i+1,[u.k,u]))),byId=Object.fromEntries(SORU.map(q=>[q.id,q]));
const yerNo=p=>YER.findLastIndex(y=>p>=y.min);
const DERECE=[[950,'Ay efsanesi','Dünya sana küçük geliyor.'],[700,'Astronot','Atlas senden kopya çeker.'],[480,'Pilot','Haritayı ezbere uçuyorsun.'],[280,'Baloncu','Yükseliyorsun, ipi bırakma.'],[110,'Çatı atıcısı','Manzara güzel, biraz daha yukarı.'],[0,'Bar müdavimi','Bir tur daha, bu sefer uzaktan.']];
const MODLAR=[['gun','Günün turu','Herkese aynı 7 soru'],['hizli','Hızlı tur','Rastgele 7 atış'],['sonsuz','Sınırsız','Bırakana kadar']];
const KONULAR=[['hepsi','Hepsi'],['cografya','Coğrafya'],['komsu','Komşular'],['baskent','Başkentler'],['tarih','Tarih'],['kultur','Kültür'],['spor','Spor'],['sinema','Sinema'],['bilim','Bilim'],['bayrak','Bayraklar']];
const KEY='pixoknow1',SURE=15,$=i=>document.getElementById(i);
let S={mod:'gun',konu:'hepsi',mute:false,done:{},streak:0,last:null,n:0,sum:0,best:0,seen:{},vur:{}};
try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
if(!MODLAR.some(m=>m[0]===S.mod))S.mod='gun';if(!KONULAR.some(m=>m[0]===S.konu))S.konu='hepsi';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const boya=()=>Dunya.vurulan(new Set(Object.keys(S.vur).map(k=>byK[k]?.i)));
const dayN=()=>{const d=new Date();return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,26))/864e5)};
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuf(a,r=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}

/* ---- ses ---- */
let AC;
const au=()=>{try{AC??=new(window.AudioContext||webkitAudioContext)();AC.resume()}catch{}};
function beep(f,d=.08,type='square',v=.05,at=0,to){if(S.mute||!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}

/* ---- atış sahnesi ---- */
const GEL=.7,REL=.85; // kamera yerine oturur, dart elden çıkar
let M=null,phase='home',left=SURE,tickS=SURE,shot=null;
const cam=Dunya.cam,ucus=s=>.7+s.yer*.13,land=s=>REL+ucus(s),bitis=s=>land(s)+1.35;
function kamera(dt){
  const s=shot,W=Dunya.W,H=Dunya.H,genis=innerWidth>820;
  if(s){const h=s.h,k=YER[s.yer].k,q=smooth(cl(s.t/GEL)),z=smooth(cl((s.t-land(s)-.3)/.9)),kenar=180-W/2/k,yh=Dunya.yuk(h.la),
      lo=kenar<=0?0:Math.max(-kenar,Math.min(kenar,h.lo)),y=Math.min(Dunya.ORTA,yh+H*.1/k); // hedef atıcının arkasında kalmasın
    const kz=Math.max(1.2,Math.min(14,Math.max(W,300)*.11/h.r));
    // yakınlaşırken hedef ekranda düz bir çizgide ortaya kaysın
    const k1=lerp(s.from.k,k,q),lo1=lerp(s.from.lo,lo,q),y1=lerp(s.from.y,y,q),cy1=lerp(s.from.cy,.4,q);
    cam.k=k1*(kz/k1)**z;cam.cx=lerp(lerp(s.from.cx,.5,q),.5,z);cam.cy=cy1;
    if(!z){cam.lo=lo1;cam.y=y1}else{const sx=(h.lo-lo1)*k1*(1-z),sy=lerp((yh-y1)*k1,-H*.08,z);cam.lo=h.lo-sx/cam.k;cam.y=yh-sy/cam.k}
    return}
  const w=phase==='home'?(genis?[.72,.46,W*.5/360]:[.5,.285,W*.94/360]):phase==='end'?[.5,.5,W*.9/360]:[.5,genis?.78:.74,Math.min(W*.94,330)/360],k=calm?1:1-Math.exp(-dt*5);
  cam.lo=lerp(cam.lo,0,k);cam.y=lerp(cam.y,Dunya.ORTA,k);cam.cx=lerp(cam.cx,w[0],k);cam.cy=lerp(cam.cy,w[1],k);cam.k=lerp(cam.k,w[2],k)}
function once(n,f){if(!shot.ev[n]){shot.ev[n]=1;f()}}
function sahne(t,dt){
  kamera(dt);const s=shot,vurdu=s&&s.t>land(s);
  Dunya.hedef(vurdu?s.h.i:0);Dunya.begin(vurdu&&(calm||s.t>land(s)+.7||(s.t*10|0)&1),t,s?s.yer:0,s&&(phase==='shot'||phase==='res')?smooth(cl(s.t/GEL)):0);
  if(!s||phase==='end'||phase==='home'){Dunya.end(dt);return}
  const L=land(s),q=smooth(cl(s.t/GEL)),z=smooth(cl((s.t-L-.3)/.9)),W=Dunya.W,H=Dunya.H,off=(1-q)*110+z*130,p=Dunya.P(s.h.la,s.h.lo);
  if(off<125){const [g,on]=Dunya.SAHNE[s.yer](off,t),arm=s.t<.4?0:s.t<REL-.12?smooth((s.t-.4)/(REL-.52)):1+cl((s.t-REL+.12)/.2);const h=Dunya.atici(W/2-4,g,arm,s.yer>=4,t);if(s.t<REL+.03)s.el=h;on?.()}
  if(s.t>REL-.12)once('at',()=>beep(900,.18,'triangle',.07,0,240));
  if(s.t>=REL&&s.t<L){const at=k=>[lerp(s.el[0],p[0],k),lerp(s.el[1]-9,p[1],k)-Math.sin(k*Math.PI)*H*.1],k=(s.t-REL)/ucus(s),a=at(k),b=at(Math.max(0,k-.05));
    Dunya.dart(a[0],a[1],Math.atan2(b[1]-a[1]||1,b[0]-a[0]),lerp(34,s.yer>3?7:12,Math.sqrt(k)));
    if(s.yer>=5&&!calm)Dunya.patla(b[0],b[1],1,['#f97316','#ffd0a6'],8)}
  if(s.t>=L){if(s.h.r<3&&z>.9)Dunya.halka(p[0],p[1],calm?16:12+(s.t*8%8|0),'#f97316');
    Dunya.dart(p[0],p[1],-.95,lerp(s.yer>3?8:13,34,z));
    once('vur',()=>{beep(150,.12,'square',.12,0,60);
      if(s.u){[523,659,784,988,1175,1319,1568].slice(0,s.yer+1).forEach((f,i)=>beep(f,.13,'square',.045,.12+i*.08));Dunya.patla(p[0],p[1],10+s.yer*9,['#f97316','#ffd0a6','#fff'],40+s.yer*9)}
      else[330,294,247].forEach((f,i)=>beep(f,.18,'square',.04,.2+i*.17))})}
  Dunya.end(dt)}

/* ---- soru seçimi: konular sırayla gelir, az görülen önce ---- */
const havuz=k=>SORU.filter(q=>k==='hepsi'||q.c===k);
function sirala(l,r,gor){const g={};for(const q of shuf(l,r))(g[q.c]??=[]).push(q);for(const k in g)g[k].sort((a,b)=>gor(a)-gor(b));const o=[];while(o.length<l.length)for(const k of shuf(Object.keys(g),r))if(g[k].length)o.push(g[k].shift());return o}
const gunun=()=>sirala(SORU,rng(dayN()*7919+66),()=>0).slice(0,7),rastgele=()=>sirala(havuz(S.konu),Math.random,q=>S.seen[q.id]||0);

/* ---- ekranlar ---- */
const show=i=>{for(const x of['home','game','end'])$(x).hidden=x!==i;$(i).scrollTop=0};
const total=()=>M.log.reduce((a,l)=>a+l.pts,0);
const radios=(id,l,cur,sub)=>{$(id).innerHTML=l.map(o=>`<button role="radio" data-v="${o[0]}" aria-checked="${o[0]===cur}"><b>${o[1]}</b>${sub(o)}</button>`).join('')};
function setup(){const g=S.mod==='gun';
  radios('modes',MODLAR,S.mod,o=>o[2]);radios('topics',KONULAR,g?'hepsi':S.konu,o=>havuz(o[0]).length+' soru');
  $('note').textContent=g?'Günün turunda 7 farklı konudan birer soru var. Konu seçersen hızlı tura geçersin.':'';
  $('play').textContent=g&&S.done[dayN()]?'Bugünün sonucu':'Dartı al';
  const live=S.last!==null&&S.last>=dayN()-1;
  $('stats').innerHTML=[[`${Object.keys(S.vur).length}/${ULKE.length}`,'ülke'],[live?S.streak:0,'gün seri'],[S.n?Math.round(S.sum/S.n):0,'ortalama'],[S.best,'en iyi']].map(a=>`<div><b>${a[0]}</b><span>${a[1]}</span></div>`).join('')}
function home(){phase='home';shot=null;M=null;Dunya.temizle();show('home');setup()}
const choose=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;au();beep(520,.05);f(b.dataset.v);save();setup();$(id).querySelector(`[data-v="${b.dataset.v}"]`)?.focus()};
choose('modes',v=>S.mod=v);choose('topics',v=>{S.konu=v;if(S.mod==='gun'&&v!=='hepsi')S.mod='hizli'});

function start(){au();const m=S.mod,qs=m==='gun'?gunun():rastgele();M={mod:m,qs,n:m==='sonsuz'?Infinity:Math.min(7,qs.length),i:0,log:[],day:dayN()};show('game');$('quit').textContent=m==='sonsuz'?'Bitir':'Çık';beep(330,.1);beep(440,.12,'square',.05,.1);ask()}
function hud(){$('made').textContent=M.log.filter(l=>l.k).length;$('score').textContent=total();$('pn').textContent=`Atış ${M.i+1}`+(M.n===Infinity?'':`/${M.n}`);
  const was=new Set(M.log.filter(l=>l.k).map(l=>yerNo(l.p))),on=shot?.u?shot.yer:-1;$('spots').innerHTML=YER.map((y,i)=>`<i class="${i===on?'on':was.has(i)?'was':''}">${y.n}</i>`).join('');$('spots').setAttribute('aria-label',on<0?'Atış noktaları':'Atış yeri: '+YER[on].n)}
function ask(){shot=null;Dunya.temizle();phase='ask';left=tickS=SURE;const q=M.q=M.qs[M.i%M.qs.length];if(M.mod!=='gun'){S.seen[q.id]=(S.seen[q.id]||0)+1;save()}
  $('q').textContent=q.q;$('flag').hidden=q.y===undefined;if(q.y!==undefined)$('flag').style.cssText=yeri(q.y);$('sub').textContent=q.t?'Tek doğru cevap':q.y!==undefined?q.s:[q.s,'nadir cevap daha uzaktan'].filter(Boolean).join(' · ');$('msg').textContent='';$('ans').value='';$('ans').className='';$('res').hidden=true;$('ask').hidden=false;hud();clock();$('ans').focus({preventScroll:true})}
function clock(){const n=Math.max(0,Math.ceil(left));$('clock').textContent=n;$('clock').parentNode.classList.toggle('low',n<=5)}
function at(u,why){const p=u?M.q.a.find(a=>a[0]===u.k)[1]:0,yer=yerNo(p),pts=Math.round(p*YER[yer].x);phase='shot';M.log.push({id:M.q.id,k:u?u.k:null,p,pts});
  $('ask').hidden=true;$('ans').blur();shot={t:0,ev:{},u,why,p,yer,pts,h:u||byK[M.q.a[0][0]],from:{...cam},yeni:u&&!S.vur[u.k]};hud()}
function reveal(){phase='res';const s=shot,A=M.q.a,son=M.log.length>=M.n,ad=a=>byK[a[0]].n;
  if(s.u){S.vur[s.u.k]=1;save();boya()}
  $('rt').textContent=s.u?YER[s.yer].den+'!':s.why;$('rp').textContent='+'+s.pts;$('ra').textContent=s.u?s.u.n:(M.q.t?'Doğru cevap: ':'Örnek cevap: ')+s.h.n;
  const nadir=A.filter(a=>a[1]<s.p).length;
  $('rd').textContent=s.u?`Zorluk ${s.p}, çarpan x${String(YER[s.yer].x).replace('.',',')}.`+(M.q.t?'':nadir===A.length-1?' Listedeki en nadir cevap!':` En nadiri: ${ad(A.at(-1))}.`)+(s.yeni?' Yeni ülke!':''):M.q.t?`Bilsen ${YER[yerNo(A[0][1])].den.toLocaleLowerCase('tr')} atacaktın.`:`En nadiri ${ad(A.at(-1))} olurdu.`;
  $('res').hidden=false;$('next').textContent=son?'Sonuç':'Sıradaki soru';$('next').focus({preventScroll:true})}
function next(){if(phase!=='res')return;beep(660,.06);if(M.log.length>=M.n)return finish();M.i++;ask()}
function finish(){const tot=total();
  if(M.mod==='gun'&&!S.done[M.day]){S.done[M.day]=M.log;S.streak=S.last===M.day-1?S.streak+1:1;S.last=M.day;for(const k in S.done)if(+k<M.day-7)delete S.done[k]}
  if(M.mod!=='sonsuz'){S.n++;S.sum+=tot;S.best=Math.max(S.best,tot)}save();report()}
const yeri=i=>`--x:${i%14};--y:${i/14|0}`;
const row=l=>{const q=byId[l.id];if(!q)return'';return`<div class="row"><div><p>${q.y===undefined?'':`<i class="flag" style="${yeri(q.y)}"></i>`}${q.q}</p><p>${l.k?`${byK[l.k].n}, ${YER[yerNo(l.p)].den.toLocaleLowerCase('tr')}`:q.t?`Bilemedin: ${byK[q.a[0][0]].n}`:'Bilemedin'}</p></div><div class="pt">${l.pts}</div>${q.t?'':`<details><summary>${q.a.length} cevabın hepsi</summary><div class="all">${q.a.map(a=>`<span${a[0]===l.k?' class="me"':''}>${byK[a[0]].n} ${a[1]}</span>`).join('')}</div></details>`}</div>`};
const baslik=()=>M.mod==='sonsuz'?`Sınırsız, ${M.log.length} atış`:M.mod==='gun'?`Günün turu #${M.day}`:'Hızlı tur';
function report(){phase='end';shot=null;Dunya.temizle();show('end');const tot=total(),v=DERECE.find(x=>(M.mod==='sonsuz'?tot/M.log.length*7:tot)>=x[0]);
  $('et').textContent=baslik();$('total').textContent=tot;$('verdict').textContent=v[1];$('vt').textContent=v[2];$('log').innerHTML=M.log.map(row).join('');$('share').textContent='Sonucu kopyala';$('again').textContent=M.mod==='gun'?'Hızlı tur oyna':'Tekrar oyna'}
$('f').onsubmit=e=>{e.preventDefault();if(phase!=='ask')return;au();const v=$('ans').value;if(!v.trim())return;const adlar=M.q.a.map(a=>byK[a[0]]),u=ulkeBul(ULKE,v);
  if(u&&adlar.includes(u))return at(u);
  beep(140,.18,'sawtooth',.06);$('msg').textContent=u?`${u.n} değil, tekrar dene.`:'Böyle bir ülke bulamadım.';$('ans').className='';void $('ans').offsetWidth;$('ans').className='bad';$('ans').select()};
$('ans').oninput=()=>{$('ans').className='';$('msg').textContent=''};
$('skip').onclick=()=>phase==='ask'&&at(null,'Pas geçtin');
$('next').onclick=next;$('menu').onclick=home;
$('play').onclick=()=>{const d=S.mod==='gun'&&S.done[dayN()];if(d){M={mod:'gun',log:d,day:dayN(),n:7};report()}else start()};
$('again').onclick=()=>{if(M.mod==='gun'){S.mod='hizli';save()}start()};
let sure=0;
$('quit').onclick=()=>{if(M.mod==='sonsuz')return M.log.length?finish():home();if(sure){clearTimeout(sure);sure=0;return home()}$('quit').textContent='Emin misin?';sure=setTimeout(()=>{sure=0;$('quit').textContent='Çık'},3000)};
function sndT(){$('snd').textContent=S.mute?'Ses kapalı':'Ses açık'}$('snd').onclick=()=>{S.mute=!S.mute;save();sndT();au();beep(660)};
$('share').onclick=async()=>{const E=['🍺','🏠','🎈','✈️','🪂','🛰️','🌙'],x=`PIXOKNOW ${baslik()} · ${total()} puan\n${M.log.map(l=>l.k?E[yerNo(l.p)]:'⬛').join('')}\n${$('verdict').textContent}`;try{await navigator.clipboard.writeText(x);$('share').textContent='Kopyalandı'}catch{$('share').textContent='Kopyalanamadı'}};
// Enter ya da dokunma animasyonu geçer
const gec=()=>{if(phase==='shot'&&shot.t>REL+.1)shot.t=Math.max(shot.t,bitis(shot))};
addEventListener('keydown',e=>{if(e.key==='Enter'&&phase==='shot'&&!e.repeat){e.preventDefault();gec()}});
$('game').addEventListener('pointerdown',e=>{if(!e.target.closest('button'))gec()});
addEventListener('resize',Dunya.layout);

let prev=performance.now();
function loop(now){const real=Math.max(0,(now-prev)/1000),dt=Math.min(.05,real);prev=now;
  if(phase==='ask'){left-=Math.min(1,real);const n=Math.ceil(left);if(n!==tickS){tickS=n;clock();if(n<=5&&n>0)beep(n%2?520:440,.06)}if(left<=0)at(null,'Süre bitti')}
  if(shot){shot.t+=Math.min(.1,real);if(phase==='shot'&&shot.t>=bitis(shot))reveal()}
  sahne(now/1000,dt);requestAnimationFrame(loop)}
new Image().src='bayrak.png'; // ilk bayrak sorusunda kutu boş kalmasın
Dunya.layout();boya();sndT();home();requestAnimationFrame(loop);
}
