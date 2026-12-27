// Haritayı ve soru bankasını üretir: node tools/build.js <world-atlas, world-countries ve topojson-client kurulu klasör>
const fs=require('fs'),path=require('path'),geo=path.resolve(process.argv[2]||'.','node_modules'),here=__dirname;
const topo=require(geo+'/topojson-client'),atlas=require(geo+'/world-atlas/countries-50m.json'),info=require(geo+'/world-countries');
const lines=f=>fs.readFileSync(path.join(here,f),'utf8').split('\n').filter(l=>l.trim()&&l[0]!=='#').map(l=>l.split('|').map(s=>s.trim()));
const C=lines('ulkeler.txt').map(([k,n,b,al],i,a)=>({k,n,b,al:al?al.split(',').map(s=>s.trim()):[],f:Math.round(i/(a.length-1)*100),i:i+1}));
const by=Object.fromEntries(C.map(c=>[c.k,c])),raw=Object.fromEntries(info.map(x=>[x.cca3,x]));
for(const c of C)if(!raw[c.k])throw Error('kod yok '+c.k);
/* harita: 0 deniz, 1..n ülke, 255 sahipsiz ya da bağımlı kara */
const W=1440,H=720,map=new Uint8Array(W*H);
const num={};C.forEach(c=>num[raw[c.k].ccn3]=c.i);
const parent={'Puerto Rico':'USA','New Caledonia':'FRA','Fr. Polynesia':'FRA','Falkland Is.':'GBR','Faeroe Is.':'DNK','Hong Kong':'CHN',Macao:'CHN','Åland':'FIN',Somaliland:'SOM'};
for(const f of topo.feature(atlas,atlas.objects.countries).features){
  const id=f.properties.name==='Kosovo'?by.UNK.i:parent[f.properties.name]?by[parent[f.properties.name]].i:num[f.id]||255;if(id>255)throw Error('id');
  const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
  for(const rings of polys){const R=rings.map(r=>{ // 180. meridyeni geçen kıyıları aç, kutbu saran halkayı (Antarktika) kutuptan kapat
      let o=0;const p=r.map(([x,y],i)=>{if(i){const d=x-r[i-1][0];if(d>180)o-=360;else if(d<-180)o+=360}return[(x+o+180)*W/360,(90-y)*H/180]});
      if(o){const a=p[0],b=p.at(-1);p.push([b[0],H],[a[0],H],a)}return p});let a=1e9,b=-1e9;for(const p of R[0]){a=Math.min(a,p[1]);b=Math.max(b,p[1])}
    for(let y=Math.max(0,Math.floor(a));y<=Math.min(H-1,Math.ceil(b));y++){const xs=[],yy=y+.5;
      for(const r of R)for(let i=0;i<r.length-1;i++){const m=r[i],n=r[i+1];if((m[1]<=yy)!==(n[1]<=yy))xs.push(m[0]+(yy-m[1])/(n[1]-m[1])*(n[0]-m[0]))}
      xs.sort((m,n)=>m-n);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.ceil(xs[i]-.5);x<xs[i+1]-.5;x++)map[y*W+(x%W+W)%W]=id}}}
// her ülkenin hedef noktası: ülkenin en içindeki piksel; minikler haritaya elle basılır
for(const c of C){let px=[];for(let i=0;i<map.length;i++)if(map[i]===c.i)px.push(i);
  const [la,lo]=raw[c.k].latlng;
  if(px.length<4){let x,y;if(px.length){x=px[0]%W;y=px[0]/W|0}else{const ov={VAT:[41.9,12.45],MCO:[43.74,7.42],TUV:[-8.5,179.2]}[c.k]||[la,lo];x=Math.floor((ov[1]+180)*W/360);y=Math.floor((90-ov[0])*H/180)}
    for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]]){const j=(y+b)*W+(x+a)%W;if(!map[j]||(!a&&!b)||map[j]===c.i)map[j]=c.i}px=[y*W+x]}
  let d=new Map(px.map(i=>[i,0])),cur=new Set(px),last=px,n=0;
  while(cur.size){last=[...cur];const nx=new Set();for(const i of cur)if([1,-1,W,-W].every(o=>cur.has(i+o)))nx.add(i);cur=nx;n++}
  const cx=last.reduce((s,i)=>s+i%W,0)/last.length,best=last.sort((p,q)=>Math.abs(p%W-cx)-Math.abs(q%W-cx))[0];
  c.lo=+(((best%W)+.5)*360/W-180).toFixed(2);c.la=+(90-((best/W|0)+.5)*180/H).toFixed(2);c.r=+Math.min(20,Math.sqrt(px.length/12)).toFixed(1)}
let run=[];for(let i=0;i<map.length;){let j=i;while(j<map.length&&map[j]===map[i])j++;let n=j-i;run.push(map[i]);while(n>127){run.push(n&127|128);n>>=7}run.push(n);i=j}
/* puanlar */
const Q=[],cl=(v,a,b)=>Math.max(a,Math.min(b,Math.round(v)));
function list(c,q,s,ks,id){ks=[...new Set(ks)].map(k=>{if(!by[k])throw Error(k+' '+q);return by[k]}).sort((a,b)=>a.i-b.i);if(ks.length<3)throw Error('az cevap '+q);const n=ks.length;
  Q.push({id,c,q,s,a:ks.map((x,i)=>{let p=.3*x.f+.7*i/(n-1)*100;if(i===n-1)p=Math.max(p,82);return[x.k,cl(p,1,100)]})})}
const one=(c,d,q,k,id,s='')=>{if(!by[k])throw Error(k+' '+q);Q.push({id,c,q,s,t:1,a:[[k,cl(+d,1,100)]]})};
lines('listeler.txt').forEach(([c,q,s,k])=>list(c,q,s||'',k.split(/\s+/),'l-'+q));
lines('tekler.txt').forEach(([c,d,q,k])=>one(c,d,q,k,'t-'+q));
const bn=k=>raw[k].borders.filter(b=>by[b]);
for(const c of C){const b=bn(c.k);if(b.length>=3)list('komsu',`Karadan komşusu ${c.n} olan bir ülke söyle`,`${b.length} komşusu var`,b,'k-'+c.k)}
const tart=['ISR','PSE','LKA']; // başkenti tartışmalı olanlar başkent sorusuna girmez
C.forEach(c=>{if(c.i<=165&&!tart.includes(c.k)&&c.b.replace(/ .*/,'')!==c.n)one('baskent',c.f*.95+5,`Başkenti ${c.b} olan ülke hangisi?`,c.k,'b-'+c.k)});
// bayrak resmi soruları (y: bayrak.png'deki sıra). Bayrağı neredeyse aynı olan ikililerde iki cevap da doğru
const ayni={ROU:'TCD',IDN:'MCO'};
C.forEach(c=>{if(Object.values(ayni).includes(c.k))return;const p=x=>[x.k,cl(x.f*.95+5,1,100)],es=by[ayni[c.k]];Q.push({id:'y-'+c.k,c:'bayrak',q:'Bu bayrak hangi ülkenin?',s:es?'İki ülkenin bayrağı neredeyse aynı, ikisi de doğru':'',...(es?{}:{t:1}),y:c.i-1,a:es?[p(c),p(es)]:[p(c)]})});
const up=s=>s.toLocaleUpperCase('tr'),group=(f)=>{const g={};C.forEach(c=>(g[f(c)]??=[]).push(c.k));return Object.entries(g).filter(([k,v])=>k!=='null'&&v.length>=4).sort((a,b)=>a[0].localeCompare(b[0],'tr'))};
group(c=>up(c.n[0])).forEach(([l,k])=>list('cografya',`Adı ${l} harfiyle başlayan bir ülke söyle`,'Türkçe adıyla',l==='İ'?[...k,'GBR']:k,'h-'+l));
group(c=>tart.includes(c.k)?null:up(c.b[0])).forEach(([l,k])=>list('baskent',`Başkenti ${l} harfiyle başlayan bir ülke söyle`,'Ülkenin adını yaz, başkentin değil',k,'bh-'+l));
group(c=>c.n.includes(' ')||c.n.length>6?null:c.n.length).forEach(([l,k])=>list('cografya',`Adı ${l} harfli bir ülke söyle`,'Türkçe adıyla',k,'u-'+l));
list('cografya','Adı "-istan" ile biten bir ülke söyle','Türkçe adıyla',C.filter(c=>c.n.endsWith('istan')).map(c=>c.k),'e-istan');
const reg=(r,x=[])=>C.filter(c=>raw[c.k].region===r||x.includes(c.k)).map(c=>c.k),ll=C.filter(c=>raw[c.k].landlocked).map(c=>c.k);
const eu=reg('Europe',['TUR','CYP','GEO','AZE','ARM','KAZ']),as=reg('Asia',['RUS','EGY','CYP']),af=reg('Africa');
list('cografya','Avrupa\'da toprağı olan bir ülke söyle','Sınırda kalanlar da sayılır',eu,'r-eu');list('cografya','Asya\'da toprağı olan bir ülke söyle','',as,'r-as');list('cografya','Afrika\'da bir ülke söyle','54 ülke',af,'r-af');list('cografya','Okyanusya\'da bir ülke söyle','14 ülke',reg('Oceania'),'r-ok');
[['Avrupa',eu],['Asya',as],['Afrika',af]].forEach(([n,g])=>list('cografya',`${n}'da denize kıyısı olmayan bir ülke söyle`,'Hazar göl sayılır',g.filter(k=>ll.includes(k)&&!(n==='Asya'&&k==='RUS')),'ll-'+n));
list('cografya','Yüzölçümü 1 milyon km²\'yi aşan bir ülke söyle','',C.filter(c=>raw[c.k].area>1e6).map(c=>c.k),'a-1m');list('cografya','Yüzölçümü 1.000 km²\'nin altında olan bir ülke söyle','',C.filter(c=>raw[c.k].area<1000).map(c=>c.k),'a-1k');
fs.writeFileSync(path.join(here,'..','veri.js'),`/* tools/build.js üretir, elle düzenleme. Harita: Natural Earth (kamu malı), ülke bilgileri: mledoze/countries (ODbL). */
const HARITA={w:${W},h:${H},d:"${Buffer.from(run).toString('base64')}"};
const ULKE=[
${C.map(c=>JSON.stringify({k:c.k,n:c.n,b:c.b,al:c.al,la:c.la,lo:c.lo,r:c.r})).join(',\n')}];
const SORU=[
${Q.map(q=>JSON.stringify(q)).join(',\n')}];
if(typeof module!=='undefined')module.exports={HARITA,ULKE,SORU};
`);
const t={};Q.forEach(q=>{(t[q.c]??={liste:0,tek:0})[q.t?'tek':'liste']++});console.table(t);console.log(Q.length,'soru',C.length,'ülke');
