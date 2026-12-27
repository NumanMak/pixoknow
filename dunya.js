/* Düz pixel dünya haritası (Miller izdüşümü), yedi atış noktası, atıcı ve dart. */
const YER=[ // k: haritanın ölçeği (derece başına piksel), x: puan çarpanı, min: bu yerden atmak için gereken zorluk
 {n:'Bar',den:'Bardan',k:1.4,x:1,min:0},{n:'Çatı',den:'Çatıdan',k:1.15,x:1.2,min:15},{n:'Balon',den:'Balondan',k:.95,x:1.5,min:30},
 {n:'Uçak',den:'Uçaktan',k:.76,x:1.8,min:48},{n:'Strato',den:'Stratosferden',k:.6,x:2.2,min:64},
 {n:'Uzay',den:'Uzaydan',k:.46,x:2.6,min:80},{n:'Ay',den:"Ay'dan",k:.32,x:3,min:92}];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const lerp=(a,b,t)=>a+(b-a)*t,cl=t=>Math.max(0,Math.min(1,t)),smooth=t=>t*t*(3-2*t);

const Dunya=(()=>{
const cv=document.getElementById('world'),cx=cv.getContext('2d'),TW=HARITA.w,TH=HARITA.h,RAD=Math.PI/180;
const map=(()=>{const s=atob(HARITA.d),m=new Uint8Array(TW*TH);let o=0,i=0;while(i<s.length){const v=s.charCodeAt(i++);let n=0,k=0,b;do{b=s.charCodeAt(i++);n|=(b&127)<<k;k+=7}while(b&128);m.fill(v,o,o+n);o+=n}return m})();
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const LAND=['#4c7a49','#5d8a4e','#7c8f52','#3f6b50','#8a8450'].map(hex),SEA=hex('#1d4a73'),GRID=hex('#28577f'),ICE=hex('#dfe8ea'),FREE=hex('#6d7466'),GOT=hex('#b4602a'),HIT=hex('#f97316');
const shade=[...Array(256).keys()].map(i=>LAND[(i*7+(i>>3))%5]);
let W=320,H=256,img,px,dirty=true,last='',got=new Set(),hit=0,stars=[],parts=[];
const kat=document.createElement('canvas'),gx=kat.getContext('2d');
// enlem <-> harita yüksekliği. Harita 84 kuzeyden 60 güneye kadar
const yuk=la=>1.25*Math.log(Math.tan(Math.PI/4+.4*la*RAD))/RAD,enlem=y=>2.5*(Math.atan(Math.exp(.8*y*RAD))-Math.PI/4)/RAD;
const UST=yuk(84),ALT=yuk(-60),ORTA=(UST+ALT)/2;
const cam={lo:0,y:ORTA,k:.7,cx:.5,cy:.44}; // haritanın (lo,y) noktası ekranın (cx,cy) noktasına gelir
function layout(){const p=Math.max(1,Math.min(innerHeight/256,innerWidth/200));W=cv.width=kat.width=Math.ceil(innerWidth/p);H=cv.height=kat.height=Math.ceil(innerHeight/p);img=gx.createImageData(W,H);px=new Uint32Array(img.data.buffer);dirty=true;
  stars=[...Array(W*H/420|0)].map(()=>[Math.random()*W|0,Math.random()*H|0,Math.random()])}
const rgb=(c,l)=>0xff000000|c[2]*l<<16|c[1]*l<<8|c[0]*l;
function harita(on){
  const key=[cam.lo,cam.y,cam.k,cam.cx,cam.cy,hit,on].join();if(!dirty&&key===last)return;last=key;dirty=false;
  const k=cam.k,ox=W*cam.cx,oy=H*cam.cy,b=Math.max(2,Math.min(5,k*3|0)),U=[],G=[];
  for(let x=0;x<W;x++){const lo=cam.lo+(x+.5-ox)/k;U[x]=lo<-180||lo>=180?(lo>-180-b/k&&lo<180+b/k?-1:-2):Math.floor((lo+180)/360*TW);G[x]=Math.floor(lo/30)!==Math.floor((lo-1/k)/30)}
  for(let y=0;y<H;y++){const Y=cam.y-(y+.5-oy)/k,ic=Y<UST&&Y>ALT,cer=Y<UST+b/k&&Y>ALT-b/k,la=ic?enlem(Y):0,v=Math.min(TH-1,Math.floor((90-la)/180*TH)),g=ic&&Math.floor(la/30)!==Math.floor(enlem(Y+1/k)/30);
    for(let x=0;x<W;x++){const u=U[x],i=y*W+x;
      if(u===-2||!cer){px[i]=0;continue}if(u===-1||!ic){px[i]=0xff274872;continue} // çerçeve
      const m=map[v*TW+u];let c,l=1;
      if(!m)c=g||G[x]?GRID:SEA;else{c=m===hit&&on?HIT:got.has(m)?GOT:m===255?(la>59?ICE:FREE):shade[m];
        const r=map[v*TW+(u+1)%TW],d=map[Math.min(TH-1,v+1)*TW+u];if((r&&r!==m)||(d&&d!==m))l=.55;else if(!r||!d)l=.8}
      px[i]=rgb(c,l)}}
  gx.putImageData(img,0,0)}
const P=(la,lo)=>[W*cam.cx+(lo-cam.lo)*cam.k,H*cam.cy-(yuk(la)-cam.y)*cam.k];

/* ---- pixel araçları ---- */
const R=(x,y,w,h,f)=>{cx.fillStyle=f;cx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
function line(c,a,b,x,y,w,f){const n=Math.ceil(Math.max(1,Math.abs(x-a),Math.abs(y-b)));c.fillStyle=f;for(let i=0;i<=n;i++)c.fillRect(Math.round(a+(x-a)*i/n-w/2),Math.round(b+(y-b)*i/n-w/2),w,w)}
/* ---- dart: uç (x,y), kuyruk yönü a, boy s ---- */
function dart(x,y,a,s){const dx=Math.cos(a),dy=Math.sin(a),w=Math.max(1,Math.round(s/11)),f=Math.max(2,Math.round(s*.3));
  const seg=(p,q,k,c)=>line(cx,x+dx*s*p,y+dy*s*p,x+dx*s*q,y+dy*s*q,k,c);
  seg(0,1,w+2,'#0c0a0d');seg(.7,1,f+2,'#0c0a0d');seg(0,.25,w,'#dfe5ea');seg(.22,.55,w+1,'#c9a24a');seg(.5,.8,w,'#3a3540');seg(.7,1,f,'#f97316');seg(.7,1,1,'#ffd0a6')}

/* ---- atıcı, arkadan. arm: 0 bekliyor, 1 gergin, 2 bıraktı. Ayaklar (X,Y) ---- */
const mk=()=>{const c=document.createElement('canvas');c.width=c.height=90;return c.getContext('2d')},fx=mk(),ox=mk();
function atici(X,Y,arm,suit){
  const q=(x,y,w,h,f)=>{fx.fillStyle=f;fx.fillRect(45+x,80+y,w,h)},L=(a,b,c,d,w,f)=>line(fx,45+a,80+b,45+c,80+d,w,f);fx.clearRect(0,0,90,90);
  const sk=suit?'#e9ebee':'#c98d5c',sh=suit?'#e9ebee':'#f97316',pn=suit?'#cfd4da':'#2d4468',bk=arm<=1,k=bk?arm:arm-1;
  L(-4,-18,-5,-3,7,pn);L(4,-18,6,-3,7,pn);q(-10,-3,9,3,suit?'#8a9098':'#efe9df');q(2,-3,9,3,suit?'#8a9098':'#efe9df');
  L(-9,-35,-14,-27,5,sh);L(-14,-27,-13,-19,4,sk);
  q(-9,-39,18,23,sh);q(-9,-39,2,23,'rgba(0,0,0,.18)');
  if(suit){q(-7,-38,14,15,'#aeb5bd');q(-5,-35,4,4,'#f97316');q(1,-35,4,2,'#5c636b');q(-9,-19,18,2,'#5c636b')}else{q(-3,-34,6,2,'#ffe3cc');q(1,-34,2,8,'#ffe3cc');q(-9,-18,18,2,'#1b2a42')}
  const el=bk?[lerp(14,18,k),lerp(-28,-41,k)]:[lerp(18,13,k),lerp(-41,-46,k)],ha=bk?[lerp(17,21,k),lerp(-37,-53,k)]:[lerp(21,8,k),lerp(-53,-60,k)];
  L(9,-36,...el,5,sh);L(...el,...ha,4,sk);
  if(suit){q(-9,-55,18,17,'#f4f6f8');q(-10,-52,20,11,'#f4f6f8');q(-9,-42,18,2,'#aeb5bd')}else{q(-3,-42,6,4,sk);q(-7,-53,14,12,sk);q(-8,-55,16,11,'#2b1a12');q(-9,-49,1,4,sk);q(8,-49,1,4,sk)}
  ox.globalCompositeOperation='source-over';ox.clearRect(0,0,90,90);ox.drawImage(fx.canvas,0,0);ox.globalCompositeOperation='source-in';ox.fillStyle='#0c0a0d';ox.fillRect(0,0,90,90);
  X=Math.round(X);Y=Math.round(Y);for(const [a,b] of[[-1,0],[1,0],[0,-1],[0,1]])cx.drawImage(ox.canvas,X-45+a,Y-80+b);cx.drawImage(fx.canvas,X-45,Y-80);
  const h=[X+ha[0],Y+ha[1]];if(bk)dart(h[0]-1,h[1]-9,Math.PI/2-.25,15);return h}

/* ---- atış noktaları. y: aşağı kayma. Ayak yüksekliğini ve varsa atıcının önüne çizilecek katmanı döndürür ---- */
const bulut=(x,y,s,f)=>{R(x,y,s*5,s,f);R(x+s,y-s,s*3,s,f);R(x+s*1.6,y-s*1.6,s*1.4,s,f)};
const SAHNE=[
 y=>{const g=H-26+y,x=W/2;R(0,-y,W,8,'#3a2014');R(0,8-y,W,2,'#1c0e08');for(const a of[0,W-10]){R(a,0,10,H,'#4a2a19');R(a?a:9,0,1,H,'#1c0e08')}
  R(0,g,W,130,'#6d4126');for(let a=6;a<W;a+=26)R(a,g+3,1,130,'#4a2a19');R(0,g,W,2,'#93603a');
  const b=x-84;R(b,g-14,36,18,'#4a2a19');R(b-2,g-17,40,4,'#93603a');[['#4f8f5a',4],['#f0b64a',14],['#8f3d2e',24]].forEach(([f,o])=>{R(b+o,g-29,6,12,f);R(b+o+2,g-33,2,4,f);R(b+o+1,g-25,4,4,'#efe9df')});
  const s=x+54;R(s,g-15,18,3,'#93603a');R(s+2,g-12,2,16,'#4a2a19');R(s+14,g-12,2,16,'#4a2a19');R(s+2,g-4,14,1,'#4a2a19');return[g+9]},
 y=>{const g=H-22+y;for(let i=0,x=-6;x<W;i++){const w=20+(i*37%17),h=26+(i*53%38);if(Math.abs(x+w/2-W/2)>44){R(x,g-h,w,h,i&1?'#1d2233':'#252b40');for(let a=x+4;a<x+w-4;a+=6)for(let b=5;b<h-6;b+=8)if((i*5+(a-x)*7+b*3)%5<2)R(a,g-h+b,2,3,'#f0b64a')}x+=w}
  R(0,g,W,130,'#7a3f2d');for(let r=0;r<5;r++){for(let x=(r&1)*6;x<W;x+=12)R(x,g+4+r*5,1,5,'#4e261b');R(0,g+4+r*5,W,1,'#4e261b')}R(0,g-2,W,5,'#a9a29a');R(0,g+3,W,1,'#5f5a55');
  const a=W/2+46;R(a,g-46,2,44,'#8b8f98');for(const [h,w] of[[44,20],[37,15],[30,10]])R(a+1-w/2,g-h,w,1,'#8b8f98');return[g]},
 (y,t)=>{const s=calm?0:Math.sin(t*1.4)*2,g=H-14+y+s,x=W/2;bulut((t*5)%(W+90)-60,H*.72+y,9,'#c9d3de');bulut(W-((t*3+40)%(W+90)),H*.84+y,12,'#e4eaf0');
  for(const k of[-1,1]){line(cx,x+k*36,g-14,x+k*56,-y,1,'#c9a878');line(cx,x+k*22,g-14,x+k*30,-y,1,'#8a6b45')}
  for(let i=0;i<8;i++){const w=140-i*9;R(x-w/2,i*2-y,w,2,'#a9470d');for(let k=-3;k<4;k+=2)R(x+(k-.5)*w/8,i*2-y,w/8,2,'#ffe3cc')}
  return[g+4,()=>{R(x-38,g-12,76,130,'#8a5a30');for(let r=0;r<7;r++)for(let c=(r&1)*4;c<72;c+=8)R(x-36+c,g-9+r*4,4,2,'#b98147');R(x-40,g-15,80,5,'#5d3a1d');R(x-40,g-15,80,1,'#93603a')}]},
 (y,t)=>{if(!calm)for(let i=0;i<4;i++)bulut(W-((t*(60+i*25)+i*90)%(W+120)),H*(.66+i*.09)+y,6+i*2,i&1?'#c9d3de':'#e4eaf0');const g=H-22+y;
  R(W/2+48,g-24,8,25,'#f97316');R(W/2+54,g-24,2,25,'#a9470d');for(let i=0;i<30;i++)R(0,g+i,W/2+60-i*1.4,1,i<2?'#f4f6f8':i<9?'#d3d9df':'#aeb7c0');for(let x=14;x<W/2+40;x+=30)R(x,g+3,1,12,'#8f98a2');
  const e=W/2-86;R(e,g+8,34,18,'#8f98a2');R(e+30,g+8,6,18,'#4b525b');R(e,g+10,30,2,'#d3d9df');return[g+3]},
 y=>{const g=H-18+y,x=W/2;for(const k of[-1,1]){R(x+k*44-2,-y,4,H+y*2,'#8b929c');R(x+k*44+(k>0?1:-2),-y,1,H+y*2,'#565d68');R(x+k*44-6,g-34,12,4,'#c6ccd3')}
  R(x-46,g,92,130,'#3b414b');R(x-46,g,92,3,'#c6ccd3');for(let i=x-40;i<x+38;i+=12)R(i,g+5,6,3,'#f0b64a');R(x-46,-y,92,7,'#565d68');R(x-46,7-y,92,2,'#2a2f37');R(x-30,g+12,60,5,'#f97316');return[g+1]},
 (y,t)=>{const g=H-20+y,x=W/2;for(const k of[-1,1])for(let j=0;j<2;j++){const a=k<0?x-128:x+46,b=g-52+j*27;R(a,b,82,24,'#c6ccd3');for(let i=0;i<9;i++)for(let r=0;r<2;r++)R(a+3+i*8.6,b+2+r*11,7,9,(i+r)&1?'#24406e':'#2d5089')}
  R(x-88,g-52,2,58,'#8b929c');R(x+86,g-52,2,58,'#8b929c');R(0,g+6,W,2,'#c6ccd3');for(let i=0;i<W;i+=14){line(cx,i,g+7,i+7,g+19,1,'#7b838d');line(cx,i+7,g+19,i+14,g+7,1,'#7b838d')}R(0,g+18,W,3,'#8b929c');
  R(x-32,g,64,8,'#e9ebee');R(x-32,g+7,64,1,'#8b929c');R(x-26,g+3,8,3,'#f97316');if(calm||(t*2|0)&1)R(x+24,g+3,3,3,'#ff4b3a');return[g+2]},
 y=>{const g=H-30+y;for(let x=0;x<W;x++){const h=Math.round(Math.sin(x*.03+1)*3+Math.sin(x*.011)*4);R(x,g+h,1,150,'#a7a9ad');R(x,g+h,1,2,'#dcdee1')}
  [[.12,14,16],[.3,24,9],[.72,20,12],[.9,12,20],[.55,26,7]].forEach(([a,b,r])=>{R(W*a-r,g+b,r*2,4,'#7d8087');R(W*a-r+2,g+b+4,r*2-4,1,'#c9cbcf')});
  const f=W/2+44;R(f,g-34,1,44,'#e9ebee');R(f+1,g-34,20,13,'#f97316');R(f+5,g-29,12,3,'#ffe3cc');R(f+5,g-31,3,7,'#ffe3cc');
  const l=W/2-84;R(l+4,g-22,26,14,'#c9a24a');R(l+8,g-31,18,10,'#d3d9df');R(l+13,g-28,7,5,'#24406e');line(cx,l+5,g-9,l-3,g+8,2,'#8b929c');line(cx,l+28,g-9,l+37,g+8,2,'#8b929c');R(l-6,g+8,8,2,'#8b929c');R(l+33,g+8,8,2,'#8b929c');return[g+13]}];

/* ---- parçacıklar ---- */
function patla(x,y,n,cols,v=60){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=Math.random()*v;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-v*.4,l:.5+Math.random(),c:cols[Math.random()*cols.length|0],s:1+Math.random()*2|0})}}
function begin(on,t,duvar){R(0,0,W,H,'#0b0c16');for(const [x,y,b] of stars)R(x,y,1,1,b>.93&&(calm||(t*2+b*50|0)%3)?'#fff':b>.6?'#8b90a8':'#474b61');if(duvar>0){cx.globalAlpha=duvar;R(0,0,W,H,'#2a1810');for(let y=9;y<H;y+=18)R(0,y,W,1,'#1c0e08');cx.globalAlpha=1}harita(on);cx.drawImage(kat,0,0)}
function end(dt){parts=parts.filter(p=>(p.l-=dt)>0);for(const p of parts){p.vy+=80*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;R(p.x,p.y,p.s,p.s,p.c)}}
const halka=(x,y,r,f)=>{R(x-r,y-r,r*2,1,f);R(x-r,y+r,r*2+1,1,f);R(x-r,y-r,1,r*2,f);R(x+r,y-r,1,r*2,f)};
return{layout,cam,P,halka,yuk,ORTA,begin,end,dart,atici,SAHNE,patla,temizle(){parts=[]},hedef(v){if(hit!==v){hit=v;dirty=true}},vurulan(s){got=s;dirty=true},get W(){return W},get H(){return H}}
})();
