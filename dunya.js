/* Düz pixel dünya haritası (Miller izdüşümü), atış noktaları ve dart. Atıcı ve mekân çizimleri cizim.js'te. */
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

const {atici,ARKA,SAHNE}=cizimler({cx,line,dart,boy:()=>({W,H})});

/* ---- parçacıklar ---- */
function patla(x,y,n,cols,v=60){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=Math.random()*v;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-v*.4,l:.5+Math.random(),c:cols[Math.random()*cols.length|0],s:1+Math.random()*2|0})}}
function begin(on,t,yer,gor){R(0,0,W,H,'#0b0c16');for(const [x,y,b] of stars)R(x,y,1,1,b>.93&&(calm||(t*2+b*50|0)%3)?'#fff':b>.6?'#8b90a8':'#474b61');if(gor>0){cx.globalAlpha=gor;ARKA[yer](t);cx.globalAlpha=1}harita(on);cx.drawImage(kat,0,0)}
function end(dt){parts=parts.filter(p=>(p.l-=dt)>0);for(const p of parts){p.vy+=80*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;R(p.x,p.y,p.s,p.s,p.c)}}
const halka=(x,y,r,f)=>{R(x-r,y-r,r*2,1,f);R(x-r,y+r,r*2+1,1,f);R(x-r,y-r,1,r*2,f);R(x+r,y-r,1,r*2,f)};
return{layout,cam,P,halka,yuk,ORTA,begin,end,dart,atici,SAHNE,patla,temizle(){parts=[]},hedef(v){if(hit!==v){hit=v;dirty=true}},vurulan(s){got=s;dirty=true},get W(){return W},get H(){return H}}
})();
