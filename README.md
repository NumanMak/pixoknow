# Pixoknow

Pixel genel kültür oyunu. Her cevap bir ülke; dart dünya haritasında o ülkeye saplanır. Oynamak için `index.html` dosyasını aç, kurulum yok.

- 1098 soru, 197 ülke, 9 konu. Turda 7 atış, soru başına 24 saniye.
- Cevap ne kadar zorsa atış o kadar uzaktan: bar, çatı, balon, uçak, stratosfer, uzay, Ay. Puan x1'den x3'e kadar katlanır.
- Listede olmayan ülke 3 saniye götürür. Vurulan ülkeler haritada turuncu kalır. Bilinmeyen soruda dart doğru ülkeyi gösterir, puan gelmez.

| Dosya | Ne yapar |
| --- | --- |
| `veri.js` | Harita, ülkeler ve sorular. `tools/build.js` üretir |
| `esles.js` | Yazılan cevabı ülkeyle eşleştirir, ufak yazım hatasını kabul eder |
| `dunya.js` | Pixel dünya haritası ve dart |
| `cizim.js` | Atıcı ve yedi mekânın pixel çizimleri |
| `bayrak.png` | 197 pixel bayrak. `tools/bayrak.js` üretir, kaynak: [flag-icons](https://github.com/lipis/flag-icons) (MIT) |
| `oyun.js` | Oyun akışı, puan, ses, ekranlar |
| `tools/*.txt` | Elle düzenlenen ülke ve soru listeleri |

Soru eklemek için `tools/listeler.txt` ya da `tools/tekler.txt` dosyasına satır ekle. Sonra boş bir klasörde `npm i world-atlas@2 world-countries topojson-client`, burada `node tools/build.js <klasör>` ve `node kontrol.js`. Kontrol yalnızca yapıyı denetler, soruların doğruluğunu değil.

Harita Natural Earth (kamu malı), ülke bilgileri [mledoze/countries](https://github.com/mledoze/countries) (ODbL). Sistem `NumanMak/pota` oyunundan geliyor.
