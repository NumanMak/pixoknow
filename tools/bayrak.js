// bayrak.png'yi üretir (48x36 karolar, ULKE sırasıyla, 14 sütun): node tools/bayrak.js <flag-icons ve world-countries kurulu klasör>. Playwright gerekir.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),geo=path.resolve(process.argv[2]||'.','node_modules'),W=require(geo+'/world-countries'),{ULKE}=require('../veri.js');
(async()=>{const b=await chromium.launch(),p=await b.newPage();
const L=ULKE.map(u=>'data:image/svg+xml;base64,'+fs.readFileSync(`${geo}/flag-icons/flags/4x3/${W.find(x=>x.cca3===u.k).cca2.toLowerCase()}.svg`).toString('base64'));
const url=await p.evaluate(async L=>{const w=48,h=36,s=5,o=document.createElement('canvas');o.width=14*w;o.height=Math.ceil(L.length/14)*h;const ox=o.getContext('2d'),c=document.createElement('canvas');c.width=w*s;c.height=h*s;const x=c.getContext('2d',{willReadFrequently:true});
  for(let n=0;n<L.length;n++){const i=new Image();i.src=L[n];await i.decode();x.clearRect(0,0,w*s,h*s);x.drawImage(i,0,0,w*s,h*s);const d=x.getImageData(0,0,w*s,h*s).data,t=ox.createImageData(w,h);
    for(let y=0;y<h;y++)for(let a=0;a<w;a++){const m={};let en=0,ek; // her pikselde en çok geçen renk: kenarlar bulanmaz
      for(let v=0;v<s;v++)for(let u=0;u<s;u++){const j=((y*s+v)*w*s+a*s+u)*4,k=d[j+3]<128?'0,0,0,0':[d[j]&248,d[j+1]&248,d[j+2]&248,255].join();if((m[k]=(m[k]||0)+1)>en){en=m[k];ek=k}}
      t.data.set(ek.split(',').map(Number),(y*w+a)*4)}
    ox.putImageData(t,n%14*w,(n/14|0)*h)}
  return o.toDataURL('image/png')},L);
fs.writeFileSync(path.join(__dirname,'..','bayrak.png'),Buffer.from(url.split(',')[1],'base64'));await b.close();console.log(L.length+' bayrak')})()
