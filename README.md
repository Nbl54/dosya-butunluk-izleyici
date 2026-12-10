# Dosya Bütünlüğü İzleyici

SHA-256 referans listesinden eklenen, silinen ve değişen dosyaları tespit eder.

## Deneme

Node.js 22 veya üzeri ile proje klasöründe çalıştırın.

```sh
node arac.mjs kaydet ornek referans.json
node arac.mjs kontrol ornek referans.json
```

Referans dosyasını izlenen klasörün dışında, güvenilen bir konumda saklayın. Sembolik bağlantılar atlanır. Kontrol fark bulursa çıkış kodu 1 döner.
