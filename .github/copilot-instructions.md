# ProccesModuleUi - Angular v19 Projesi

Bu proje Angular CLI v20.3.7 ile Angular v19 kullanılarak oluşturulmuştur.

## Proje Özellikleri

- **Framework**: Angular v19 (Son sürüm)
- **TypeScript**: v5.6.2
- **Standalone Components**: Modern Angular mimari
- **Routing**: Aktif
- **CSS Styling**: Standart CSS
- **Build Tool**: Angular CLI & esbuild

## Klasör Yapısı

```
ProccesModuleUi/
├── .github/
│   └── copilot-instructions.md
├── .vscode/
│   └── tasks.json
├── public/
│   └── favicon.ico
├── src/
│   ├── app/
│   │   ├── app.component.ts
│   │   ├── app.component.html
│   │   ├── app.component.css
│   │   ├── app.component.spec.ts
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── index.html
│   ├── main.ts
│   └── styles.css
├── angular.json
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.spec.json
└── README.md
```

## Komutlar

- **Geliştirme Sunucusu**: `npm start` veya `ng serve`
- **Build**: `npm run build` veya `ng build`
- **Test**: `npm test` veya `ng test`
- **Watch Mode**: `npm run watch`

## Başlatma

Proje zaten VS Code'da açık ve hazır. Geliştirme sunucusunu başlatmak için:
1. Terminal'de `npm start` komutunu çalıştırın
2. Tarayıcınızda `http://localhost:4200` adresine gidin

## VS Code Task

Projenin `.vscode/tasks.json` dosyası ile "ng serve" task'ı hazır. VS Code'da `Ctrl+Shift+B` ile çalıştırabilirsiniz.