/* Pixel çizimler: atıcı ve yedi mekân. dunya.js bunu kendi fırçalarıyla (R: dikdörtgen, line: çizgi) çağırır. */
function cizimler({cx,line,dart,boy}){
const R=(x,y,w,h,f)=>{cx.fillStyle=f;cx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
const K='#0c0a0d',kutu=(x,y,w,h,f,ust,alt)=>{R(x-1,y-1,w+2,h+2,K);R(x,y,w,h,f);if(ust)R(x,y,w,1,ust);if(alt)R(x,y+h-1,w,1,alt)};
const rnd=n=>{let h=Math.imul(n|0,374761393)+668265263|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};

/* ---- atıcı, arkadan. arm: 0 bekliyor, 1 gergin, 2 bıraktı. Ayaklar (X,Y) ---- */
const mk=()=>{const c=document.createElement('canvas');c.width=c.height=90;return c.getContext('2d')},fx=mk(),ox=mk();
function atici(X,Y,arm,suit,t=0){
  const bk=arm<=1,k=bk?arm:arm-1,g=bk?k:1-k,nefes=calm||arm?0:Math.round(Math.sin(t*3)*.6),lean=Math.round(bk?k*2:2-k*4),dy=nefes+(bk?Math.round(k):0);
  const q=(x,y,w,h,f)=>{fx.fillStyle=f;fx.fillRect(45+x,80+y,w,h)},L=(a,b,c,d,w,f)=>line(fx,45+a,80+b,45+c,80+d,w,f);
  const U=(x,y,w,h,f)=>q(x+lean,y+dy,w,h,f),A=(a,b,c,d,w,f)=>L(a+lean,b+dy,c+lean,d+dy,w,f);fx.clearRect(0,0,90,90);
  const C=suit?{s:'#e4e8ec',sd:'#aab2bb',sl:'#ffffff',p:'#cdd3da',pd:'#98a1ab',b:'#6d7680',h:'#e4e8ec',hd:'#aab2bb'}:{s:'#f97316',sd:'#b84c0b',sl:'#ffa35c',p:'#34507a',pd:'#223757',b:'#f3ede3',h:'#d09566',hd:'#a16a42'};
  // bacaklar: sol ayak önde, sağ ayak itiyor
  const sol=bk?-7:-9,sag=bk?8:10;
  L(4,-18,sag-1,-10,8,C.pd);L(sag-1,-10,sag,-4,7,C.pd);L(-4,-18,sol,-10,8,C.p);L(sol,-10,sol,-4,7,C.p);L(-6,-17,sol-2,-5,2,C.pd);
  q(sol-5,-4,10,4,C.b);q(sol-5,-1,10,1,suit?'#454c55':'#c9bfae');q(sag-4,-4,10,4,C.b);q(sag-4,-1,10,1,suit?'#454c55':'#c9bfae');if(!suit){q(sol-2,-4,4,1,'#f97316');q(sag-1,-4,4,1,'#f97316')}
  // sol kol: gerilirken denge için öne uzanır
  A(-9,-35,-15-g*3,-28-g*3,6,C.sd);A(-15-g*3,-28-g*3,-14-g*7,-20-g*13,4,C.hd);if(suit)A(-14-g*7,-20-g*13,-14-g*7,-20-g*13,6,'#6d7680');
  // gövde
  for(let i=0;i<22;i++){const w=i<3?17+i:i<13?20:18;U(-(w>>1),-39+i,w,1,C.s);U(-(w>>1),-39+i,3,1,C.sd);U((w>>1)-2,-39+i,2,1,C.sl)}
  U(-9,-19,18,2,C.sd);
  if(suit){U(-7,-38,14,18,'#8b949e');U(-7,-38,14,1,'#c6ccd3');U(-7,-38,2,18,'#6d7680');U(-4,-35,8,5,'#454c55');U(-3,-34,2,2,'#f97316');U(1,-34,2,2,'#7be08c');U(-4,-27,3,5,'#c6ccd3');U(1,-27,3,5,'#c6ccd3')}
  else{U(-4,-34,8,2,'#fff3df');U(2,-32,2,3,'#fff3df');U(0,-29,2,5,'#fff3df');U(-5,-24,3,1,C.sd);U(3,-22,3,1,C.sd);U(-8,-18,16,2,'#182740');U(-1,-18,2,2,'#c9a24a')}
  // sağ kol: bekle, geriye ger, savur
  const el=bk?[lerp(14,18,k),lerp(-28,-41,k)]:[lerp(18,13,k),lerp(-41,-47,k)],ha=bk?[lerp(17,21,k),lerp(-37,-54,k)]:[lerp(21,8,k),lerp(-54,-61,k)];
  A(8,-36,el[0],el[1],7,C.s);A(9,-34,el[0]+1,el[1]+2,2,C.sd);A(...el,...ha,5,C.h);A(el[0]+2,el[1],ha[0]+2,ha[1],1,C.hd);A(...ha,...ha,6,suit?'#6d7680':C.h);if(suit)A(lerp(el[0],ha[0],.5),lerp(el[1],ha[1],.5),lerp(el[0],ha[0],.5),lerp(el[1],ha[1],.5),6,'#f97316');
  // baş
  if(suit){U(-9,-57,18,18,'#f4f6f8');U(-11,-54,22,12,'#f4f6f8');U(-11,-54,3,12,'#c6ccd3');U(-9,-42,18,2,'#8b949e');U(-7,-56,12,1,'#fff');U(5,-55,3,8,'#fff');U(-12,-51,2,6,'#f97316');U(10,-51,2,6,'#f97316')}
  else{U(-3,-42,6,4,C.hd);U(-7,-52,14,11,C.h);U(-9,-49,2,4,C.h);U(7,-49,2,4,C.hd);U(-7,-56,13,3,'#3b2417');U(-8,-54,16,10,'#2b1a12');U(-6,-44,12,2,'#2b1a12');U(-5,-55,7,1,'#5c3a24');U(-7,-52,2,4,'#3b2417');U(1,-52,4,1,'#3b2417');U(5,-57,3,2,'#2b1a12')}
  ox.globalCompositeOperation='source-over';ox.clearRect(0,0,90,90);ox.drawImage(fx.canvas,0,0);ox.globalCompositeOperation='source-in';ox.fillStyle=K;ox.fillRect(0,0,90,90);
  X=Math.round(X);Y=Math.round(Y);R(X-15,Y-1,32,2,'rgba(8,6,10,.45)');for(const [a,b] of[[-1,0],[1,0],[0,-1],[0,1]])cx.drawImage(ox.canvas,X-45+a,Y-80+b);cx.drawImage(fx.canvas,X-45,Y-80);
  const h=[X+ha[0]+lean,Y+ha[1]+dy];if(bk)dart(h[0]-1,h[1]-9,Math.PI/2-.25,15);return h}

/* ---- gökyüzü ve arka plan, haritanın arkasında ---- */
const bant=(H,l)=>{let y=0;for(const [k,f] of l){const e=Math.round(H*k);R(0,y,boy().W,e-y,f);y=e}for(let i=0,p=0;i<l.length-1;i++){p=Math.round(H*l[i][0]);for(let x=0;x<boy().W;x+=2){R(x,p,1,1,l[i][1]);R(x+1,p-1,1,1,l[i+1][1])}}};
const yay=(y0,b,l)=>{const {W,H}=boy();for(let x=0;x<W;x++){const y=y0+(x-W/2)**2/b;l.forEach(([d,f])=>R(x,y+d,1,H,f))}};
const ARKA=[
 ()=>{const {W,H}=boy();R(0,0,W,H,'#2c1911');for(let y=0;y<H;y+=16){R(0,y,W,1,'#1c0e08');R(0,y+1,W,1,'#38211a');for(let x=(y/16&1)*37;x<W;x+=74)R(x,y,1,16,'#1c0e08')}R(0,H-58,W,60,'#3d2114');R(0,H-58,W,3,'#6d4126');for(let x=8;x<W;x+=30){R(x,H-50,22,30,'#33190e');R(x,H-50,22,1,'#20100a')}},
 ()=>{const {W,H}=boy();bant(H,[[.3,'#141a33'],[.48,'#24284a'],[.62,'#4a3a55'],[.73,'#8a4d4a'],[.82,'#c96a3a'],[1,'#e8964a']])},
 (t)=>{const {W,H}=boy();bant(H,[[.3,'#2f6ea3'],[.52,'#3f84b8'],[.72,'#5fa0cb'],[.88,'#8cc0dc'],[1,'#b7d9e6']]);tepe(W,H,.93,'#5d8f7a',9,.021);tepe(W,H,.965,'#3f6f55',7,.034)},
 (t)=>{const {W,H}=boy();bant(H,[[.35,'#1d4a80'],[.6,'#2b629b'],[.8,'#4482b5'],[1,'#7db0d0']])},
 ()=>{const {W,H}=boy();bant(H,[[.4,'#0b0f22'],[.62,'#101a38'],[.76,'#182a56'],[1,'#23417a']]);yay(H*.86,W*3.2,[[-4,'#5f9fd0'],[-2,'#a9d4ea'],[0,'#2f6ea3'],[14,'#285d8c']]);for(let i=0;i<14;i++)bulut(rnd(i)*W,H*.93+rnd(i+50)*H*.07,2+rnd(i+9)*3,'#dbe7ee')},
 ()=>{const {W,H}=boy();yay(H*.83,W*2,[[-3,'#2c5a8a'],[-1,'#7fb8dc'],[1,'#1d4a73'],[12,'#19405f']]);for(let i=0;i<16;i++)bulut(rnd(i+3)*W,H*.92+rnd(i+70)*H*.08,2+rnd(i+20)*3,'#a9c3d2')},
 ()=>{}];
const tepe=(W,H,k,f,a,s)=>{for(let x=0;x<W;x++)R(x,H*k-Math.sin(x*s)*a-Math.sin(x*s*2.7+1)*a*.4,1,H,f)};
const bulut=(x,y,s,f)=>{s=Math.max(1,Math.round(s));R(x,y,s*6,s,f);R(x+s,y-s,s*4,s,f);R(x+s*2,y-s*2,s*2,s,f)};
const bulut2=(x,y,s)=>{for(const [a,b,w,h,f] of[[0,0,9,2,'#c3d2dd'],[1,-2,7,2,'#e4edf2'],[2,-4,3,2,'#ffffff'],[5,-3,2,1,'#ffffff'],[1,1,7,1,'#a5b9c8']])R(x+a*s,y+b*s,w*s,h*s,f)};

/* ---- ön plan. y: aşağı kayma. Ayak yüksekliğini ve varsa atıcının önündeki katmanı döndürür ---- */
const sise=(x,y,f,d)=>{kutu(x,y-12,6,12,f);R(x,y-12,1,12,d);R(x+4,y-11,1,6,'rgba(255,255,255,.4)');kutu(x+2,y-17,2,5,f);R(x+2,y-17,2,1,'#e8d9a8');R(x,y-8,6,4,'#efe4c8');R(x+1,y-7,4,1,d)};
const SAHNE=[
 (y,t)=>{const {W,H}=boy(),g=H-26+y,x=W/2;R(0,-y,W,8,'#4a2a19');R(0,8-y,W,2,K);R(0,2-y,W,1,'#6d4126');
  for(const k of[-1,1]){const a=x+k*78;R(a,8-y,1,16,K);R(a-3,24-y,7,2,'#b84c0b');R(a-6,26-y,13,3,'#f97316');R(a-8,29-y,17,1,K);R(a-3,30-y,7,3,'#ffe3a6')}
  R(0,g,W,130,'#6d4126');R(0,g,W,1,'#a8703f');R(0,g+1,W,1,'#8a5830');for(let i=-14;i<15;i++)line(cx,x+i*22,g+2,x+i*34,g+34,1,'#4a2a19');R(0,g+12,W,1,'#5c3520');
  // tezgâh
  const b=x-92;kutu(b,g-20,48,24,'#5a3220','#6d4126');for(let i=3;i<46;i+=11){R(b+i,g-15,8,15,'#45241a');R(b+i,g-15,8,1,'#2d160e')}kutu(b-3,g-25,54,5,'#a8703f','#c98d52','#7a4c2a');
  sise(b+2,g-25,'#4f8f5a','#356a40');sise(b+11,g-25,'#d99a35','#a86f1c');sise(b+20,g-25,'#8f3d2e','#66271c');kutu(b+33,g-34,8,9,'#e8a93c','#fff6e0');R(b+33,g-35,8,3,'#fff6e0');R(b+42,g-32,2,5,'#cfd8df');R(b+34,g-31,1,5,'#ffd98a');
  // tabure ve dart tahtası
  const s=x+44;kutu(s,g-17,18,4,'#c2412d','#e0664f');for(const k of[2,14])kutu(s+k,g-12,2,17,'#6d4126');R(s+4,g-4,10,2,'#8a5830');
  const p=x+72;kutu(p,g-34,24,38,'#7a2f22','#a8483a');kutu(p+3,g-30,18,12,'#ffcf6b');for(let i=0;i<4;i++)R(p+5+i*4,g-28,2,8,(calm?i:(t*3|0)+i)%4<2?'#f97316':'#c98d2a');R(p+4,g-13,16,1,'#45160f');R(p+4,g-10,16,1,'#45160f');R(p+4,g-7,16,1,'#45160f');return[g+9]},
 (y,t)=>{const {W,H}=boy(),g=H-22+y,x=W/2;
  for(let i=0,a=-9;a<W;i++){const w=17+rnd(i)*14|0,h=40+rnd(i+30)*26|0;R(a,g-h,w,h,'#2a2740');a+=w}
  for(let i=0,a=-6;a<W;i++){const w=20+(i*37%17),h=24+(i*53%30);if(Math.abs(a+w/2-x)>40){kutu(a,g-h,w-1,h,i&1?'#1b2036':'#232a45',i&1?'#2d3555':'#38426a');for(let c=a+3;c<a+w-5;c+=6)for(let b=5;b<h-6;b+=8){const on=rnd(i*97+(c-a)*13+b)<.45;R(c,g-h+b,3,4,on?'#f0b64a':'#12162a');if(on)R(c,g-h+b,3,1,'#ffe3a6')}if(i%3===1){R(a+w/2,g-h-8,1,8,K);if(calm||(t|0)&1)R(a+w/2-1,g-h-9,3,2,'#ff4b3a')}}a+=w}
  R(0,g,W,130,'#8a4632');for(let r=0;r<6;r++){R(0,g+4+r*5,W,1,'#55291e');for(let a=(r&1)*6;a<W;a+=12){R(a,g+4+r*5,1,5,'#55291e');if(rnd(a+r*31)<.25)R(a+1,g+5+r*5,11,4,'#a35a42')}}R(0,g-3,W,6,'#b7b0a6');R(0,g-3,W,1,'#ded8cd');R(0,g+3,W,1,K);R(0,g-4,W,1,K);
  // su deposu
  const d=x-84;for(const k of[2,18])kutu(d+k,g-22,2,18,'#4a2a19');line(cx,d+3,g-20,d+19,g-6,1,'#4a2a19');kutu(d,g-42,22,20,'#8a5830','#a8703f');for(let i=4;i<22;i+=5)R(d+i,g-42,1,20,'#6d4126');R(d,g-36,22,1,'#3a3540');R(d,g-28,22,1,'#3a3540');for(let i=0;i<6;i++)R(d-1+i*2,g-43-i,24-i*4,1,i?'#5a3220':K);
  // klima ve anten
  const k=x+42;kutu(k,g-17,24,13,'#9aa3ad','#c6ccd3');R(k+3,g-14,10,8,'#3a424c');for(let i=0;i<4;i++)R(k+3,g-13+i*2,10,1,'#6d7680');R(k+16,g-13,5,2,'#6d7680');const n=x+80;R(n,g-50,2,46,'#8b8f98');for(const [h,w] of[[48,20],[41,16],[34,11]]){R(n+1-w/2,g-h,w,1,'#c6ccd3');R(n+1-w/2,g-h-2,1,5,'#c6ccd3');R(n+w/2,g-h-2,1,5,'#c6ccd3')}return[g]},
 (y,t)=>{const {W,H}=boy(),s=calm?0:Math.sin(t*1.4)*2,g=H-14+y+s,x=W/2;const z=calm?20:t;bulut2((z*5)%(W+90)-60,H*.7+y,3);bulut2(W-((z*3+40)%(W+90)),H*.84+y,4);bulut2((z*2+W*.6)%(W+90)-60,H*.9+y,3);
  for(const k of[-1,1]){line(cx,x+k*38,g-14,x+k*60,-y,2,K);line(cx,x+k*38,g-14,x+k*60,-y,1,'#d9b98a');line(cx,x+k*25,g-14,x+k*34,-y,1,'#8a6b45')}
  for(let i=0;i<10;i++){const w=164-i*10;for(let k=0;k<9;k++){const a=x-w/2+w*k/9;R(a,i*2-y,w/9+1,2,k&1?(i>6?'#d8c3a4':'#fff0da'):(i>6?'#a3440c':'#f97316'))}}R(x-37,20-y,74,1,K);R(x-6,20-y,12,5,'#6d7680');R(x-6,20-y,12,1,'#aab2bb');if(calm||(t*6|0)%5<3){R(x-3,16-y,6,4,'#ffcf6b');R(x-1,14-y,2,4,'#fff6e0')}
  return[g+4,()=>{kutu(x-39,g-13,78,130,'#9a6536');for(let r=0;r<8;r++)for(let c=0;c<13;c++){const o=(r+c)&1;R(x-39+c*6,g-9+r*4,6,3,o?'#c08a50':'#855427');R(x-39+c*6,g-9+r*4,6,1,o?'#d9a868':'#9a6536')}kutu(x-42,g-17,84,6,'#6d3f1c','#a8703f','#4a2a12');for(const k of[-30,24]){kutu(x+k,g-8,7,11,'#d8c3a4','#fff0da');R(x+k+2,g-10,3,2,'#6d3f1c')}}]},
 (y,t)=>{const {W,H}=boy(),x=W/2,z=calm?1.2:t;for(let i=0;i<4;i++)bulut2(W-((z*(55+i*25)+i*110)%(W+140)),H*(.64+i*.09)+y,2+i);const g=H-22+y;
  // kanatçık
  for(let i=0;i<26;i++)R(x+50+i*.35-(i<4?4-i:0),g-26+i,14-i*.1,1,i<8?'#ffa35c':'#f97316');R(x+48,g-27,12,1,K);R(x+62,g-24,2,24,'#b84c0b');
  for(let i=0;i<32;i++){const w=x+66-i*1.5;R(0,g+i,w,1,i===0?'#ffffff':i<3?'#eef2f5':i<11?'#d3dae1':'#aeb7c0');R(w,g+i,1,1,K)}R(0,g-1,x+66,1,K);
  for(let a=10;a<x+40;a+=34){R(a,g+3,1,14,'#98a3ae');for(let i=0;i<3;i++)R(a+3,g+4+i*4,1,1,'#8b949e')}R(0,g+11,x+46,1,'#8b949e');R(x-60,g+4,70,2,'#f97316');
  // motor
  const e=x-96;kutu(e,g+9,44,24,'#98a3ae','#d3dae1');R(e,g+12,44,2,'#eef2f5');R(e+8,g+9,2,24,'#7a848f');R(e+30,g+9,2,24,'#7a848f');kutu(e+44,g+10,8,22,'#454c55','#6d7680');for(let i=0;i<4;i++)R(e+45,g+13+i*5,6,1,(calm?i:(t*14|0)+i)&1?'#aab2bb':'#22272e');return[g+2]},
 (y,t)=>{const {W,H}=boy(),g=H-18+y,x=W/2;
  for(const k of[-1,1]){kutu(x+k*50-3,-y,6,H+y*2,'#98a3ae');R(x+k*50-3,-y,1,H+y*2,'#d3dae1');for(let a=20;a<H;a+=26)kutu(x+k*50-5,a-y,10,3,'#6d7680','#aab2bb');line(cx,x+k*46,g-34,x+k*22,g-34,1,'#f97316')}
  kutu(x-54,-y,108,9,'#565d68','#8b949e');for(let i=0;i<9;i++)R(x-50+i*12,3-y,6,3,i&1?'#22272e':'#f0b64a');R(x-46,g-44,8,6,K);R(x-45,g-43,6,4,'#1f5a3a');if(calm||(t*3|0)&1)R(x-44,g-42,2,1,'#7be08c');
  kutu(x-52,g,104,130,'#3b434d','#dfe5ea');R(x-52,g+1,104,2,'#98a3ae');for(let i=0;i<9;i++){R(x-50+i*12,g+5,6,4,'#f0b64a');R(x-44+i*12,g+5,6,4,'#22272e')}for(let i=0;i<13;i++)R(x-48+i*8,g+12,2,2,'#6d7680');kutu(x-36,g+15,72,30,'#f97316');return[g+1]},
 (y,t)=>{const {W,H}=boy(),g=H-20+y,x=W/2;
  for(const k of[-1,1]){const m=k<0?x-92:x+90;kutu(m,g-58,3,64,'#98a3ae','#dfe5ea');for(let n=0;n<2;n++)for(const u of W>300?[0,1]:[0]){const a=k<0?x-136-u*90:x+48+u*90,b=g-56+n*28;kutu(a,b,84,24,'#c9a24a');for(let i=0;i<9;i++)for(let r=0;r<2;r++){const c=(i+r)&1;R(a+2+i*9,b+2+r*11,8,9,c?'#1f3a68':'#2a4f8c');R(a+2+i*9,b+2+r*11,8,1,c?'#35589a':'#4a78bd')}}}
  R(0,g+5,W,17,'#141a26');R(0,g+4,W,1,K);R(0,g+5,W,3,'#c6ccd3');R(0,g+7,W,1,'#7b848e');for(let i=-7;i<W;i+=14){line(cx,i,g+8,i+7,g+18,2,'#8b949e');line(cx,i+7,g+18,i+14,g+8,1,'#c6ccd3')}R(0,g+18,W,3,'#aab2bb');
  kutu(x-36,g,72,10,'#e4e8ec','#fff','#aab2bb');R(x-30,g+3,12,3,'#f97316');for(let i=0;i<4;i++)R(x-10+i*5,g+4,3,2,'#8b949e');if(calm||(t*2|0)&1)R(x+26,g+3,4,3,'#ff4b3a');
  kutu(x+42,g-9,16,9,'#e4e8ec','#fff');R(x+45,g-7,4,4,'#24406e');line(cx,x+50,g-10,x+56,g-22,1,'#c6ccd3');kutu(x+51,g-26,11,4,'#dfe5ea','#fff');return[g+2]},
 (y,t)=>{const {W,H}=boy(),g=H-30+y,x=W/2;for(let a=0;a<W;a++){const h=Math.round(Math.sin(a*.045+2)*5+Math.sin(a*.017)*8);R(a,g-14-h,1,60,'#6b6e76');R(a,g-14-h,1,1,'#8f929a')}
  for(let a=0;a<W;a++){const h=Math.round(Math.sin(a*.03+1)*3+Math.sin(a*.011)*4);R(a,g+h,1,150,'#a9abb1');R(a,g+h,1,2,'#e2e4e8');if(a&1)R(a,g+h+2,1,1,'#e2e4e8')}
  for(let i=0;i<W/7;i++)R(rnd(i)*W,g+8+rnd(i+200)*26,1+rnd(i+90)*2,1,rnd(i+7)<.5?'#8b8e95':'#c9cbd0');
  for(const [a,b,r] of[[-150,16,16],[-62,24,10],[72,19,14],[165,12,20],[16,27,8]]){R(x+a-r,g+b,r*2,4,'#7a7d85');R(x+a-r+2,g+b-1,r*2-4,1,'#8f929a');R(x+a-r+3,g+b+1,r*2-6,2,'#5f626a');R(x+a-r+1,g+b+4,r*2-2,1,'#dcdee3')}
  for(let i=0;i<5;i++)R(x-52+i*9,g+15+(i&1)*2,4,2,'#7a7d85'); // ayak izleri
  const f=x+44,w=calm?0:Math.sin(t*2.4)>0?1:0;kutu(f,g-38,1,50,'#e4e8ec');kutu(f+2,g-38,22,14,'#f97316','#ffa35c','#b84c0b');R(f+9,g-35,8,8,'#fff3df');R(f+11,g-33,4,4,'#f97316');R(f+16,g-38+w,1,14,'#b84c0b');
  const l=x-90;line(cx,l+7,g-8,l-3,g+10,3,K);line(cx,l+29,g-8,l+39,g+10,3,K);line(cx,l+7,g-8,l-3,g+10,1,'#c6ccd3');line(cx,l+29,g-8,l+39,g+10,1,'#c6ccd3');kutu(l+3,g-22,30,15,'#c9a24a','#f0d07a','#94732a');for(let i=0;i<5;i++)R(l+5+i*6,g-20,1,11,'#94732a');kutu(l+8,g-37,20,14,'#c6ccd3','#fff','#8b949e');kutu(l+12,g-33,7,5,'#24406e','#4a78bd');R(l+22,g-33,3,8,'#8b949e');line(cx,l+18,g-38,l+22,g-45,1,'#c6ccd3');R(l+20,g-47,6,2,'#e4e8ec');kutu(l-8,g+10,10,2,'#8b949e');kutu(l+34,g+10,10,2,'#8b949e');kutu(l+15,g-7,6,4,'#454c55');return[g+13]}];
return{atici,ARKA,SAHNE}}
