// Cevap eşleştirme: büyük küçük harf, Türkçe karakter ve ufak yazım hatası önemli değil.
const sade=s=>s.toLowerCase().replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'');
function anahtarla(U){for(const u of U)u.key=[...new Set([u.n,...u.al].map(sade))];return U}
function lev(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]}
function ulkeBul(U,ham){const s=sade(ham);if(!s)return null;
  for(const u of U)if(u.key.includes(s))return u;
  let en=null,bd=9,esit=false;
  for(const u of U)for(const k of u.key){const n=Math.min(k.length,s.length),lim=n>=11?2:n>=5?1:0;if(!lim||Math.abs(k.length-s.length)>lim)continue;const d=lev(s,k);if(d<=lim){if(d<bd){bd=d;en=u;esit=false}else if(d===bd&&u!==en)esit=true}}
  return esit?null:en}
if(typeof module!=='undefined')module.exports={anahtarla,ulkeBul};
