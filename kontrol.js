// Soru bankası kontrolü: node kontrol.js
const {ULKE,SORU}=require('./veri'),{anahtarla,ulkeBul}=require('./esles');anahtarla(ULKE);
let hata=0,cevap=0;const err=(...m)=>{hata++;console.log('HATA',...m)},id=new Set(),metin=new Set(),kod=new Set(ULKE.map(u=>u.k)),konu={};
for(const u of ULKE)for(const x of[u.n,...u.al]){const m=ulkeBul(ULKE,x);if(m!==u)err('yazılış başka ülkeye gidiyor:',x,'->',m&&m.n)}
for(const q of SORU){if(id.has(q.id))err('aynı id',q.id);id.add(q.id);if(q.y===undefined){if(metin.has(q.q))err('aynı soru',q.q);metin.add(q.q)}else if(ULKE[q.y]?.k!==q.a[0][0])err('bayrak başka ülkenin',q.id);(konu[q.c]??={liste:0,tek:0})[q.t?'tek':'liste']++;
  if(!q.t&&q.y===undefined&&q.a.length<3)err('az cevap',q.id);if(new Set(q.a.map(a=>a[0])).size!==q.a.length)err('tekrar eden cevap',q.id);
  for(const [k,p] of q.a){cevap++;if(!kod.has(k))err('ülke yok',k);if(!(p>=1&&p<=100))err('puan',q.id,k,p)}}
console.table(konu);console.log(`${SORU.length} soru, ${cevap} cevap, ${ULKE.length} ülke, ${hata} hata`);process.exit(hata?1:0);
