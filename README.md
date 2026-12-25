# Aile Listesi

Aile bireylerinin ortak kullandığı alışveriş listesi. Bir kişi liste açar, 6 haneli kodu veya bağlantıyı aileye gönderir. Herkes aynı listeye madde ekler, miktar yazar ve alınanı işaretler.

## Çalıştırma

Node.js gerekir. Ek paket gerekmez.

```bash
node server.js
```

Uygulama `http://localhost:3000` adresinde açılır. Port değiştirmek için `PORT` değişkenini kullan:

```bash
PORT=8080 node server.js
```

## Yayınlama

Uygulama tek bir Node sunucusudur. Render, Railway veya Fly.io gibi bir yerde şu ayarlarla çalışır:

- Başlatma komutu: `node server.js`
- Ortam değişkeni: `PORT` (çoğu platform kendisi verir)
- Kalıcı disk: `data/` klasörü. Bu klasör disk olmadan kaydedilmez; sunucu yeniden başlayınca listeler silinir.

## Veri

Listeler `data/lists.json` dosyasında tutulur. Bu dosya git'e eklenmez.

## Notlar

- Giriş yoktur. Kodu bilen herkes listeyi değiştirebilir.
- Sayfa her 1,5 saniyede bir listeyi tazeler. Başka cihazdaki değişiklik kendiliğinden görünür.

## Dosyalar

- `server.js`: HTTP sunucusu, API ve dosya sunumu
- `public/index.html`, `public/styles.css`, `public/app.js`: arayüz
