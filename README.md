# Unitwise — Unit Converter

An offline-ready unit converter with a browser app and a native Android app. The website is installable on supported devices, and both apps perform conversions locally without accounts or a conversion API.

## Live website

**https://mangurajubhukya-cmyk.github.io/Unit-Converter-/**

The site is a progressive web app: open it in a modern browser and use **Install app** (or your browser's install option) to add it to your home screen. After the first visit, conversion features work offline. Conversion history, theme preference and custom units are stored locally in your browser.

### Website features

- Length, mass, temperature, volume, speed, data size, area, time and pressure
- Instant conversion, unit swap, copy result and recent history
- Custom linear units, dark theme and responsive/mobile layout
- Offline support with no account, analytics or third-party conversion service

## Android app

Open this repository in Android Studio, set the Gradle JDK to 11, allow Gradle sync and run the `app` configuration on an emulator or Android device. Requirements: JDK 11 and Android SDK 31. The minimum supported Android version is API 21.

Every push that changes Android project files builds a debug APK in GitHub Actions. Download it from the successful **Android build** workflow run's artifacts as `unit-converter-debug-apk`. A debug APK is intended for testing and is not a Play Store release.

## Development

Run the website conversion tests with Node.js 18 or later:

```bash
node --test website/converter.test.js
```

The website is a static site in `website/`; GitHub Actions tests and deploys it to GitHub Pages whenever those files change on `main`. To deploy it elsewhere, publish the contents of that directory as the site root.

## Privacy

Conversions are calculated on your device. The website stores only custom units, display preference and recent conversions in browser local storage. The Android app keeps custom units and history on-device using SharedPreferences. There is no account, backend, or analytics service.

## License

MIT. See [LICENSE](LICENSE).
