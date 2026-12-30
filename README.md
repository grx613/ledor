# LeDor — Jewish family calendar

**English** · [Русский](#ledor--еврейский-семейный-календарь)

LeDor reminds the whole family of birthdays, yahrzeits and other family dates by the Hebrew and Gregorian calendars.
A shared list lets everyone in the family or community see the same dates and get reminders on their own phone — no
sign-up, a list is opened by its name and PIN. Jewish holidays with candle-lighting times, a date converter that
respects sunset, six languages (English, עברית, Русский, ייִדיש, Français, Español). No ads, no analytics.

- Android: [Google Play](https://play.google.com/store/apps/details?id=org.ledor) (APK also on the website)
- iPhone: [App Store](https://apps.apple.com/app/id6852056569)
- Website: <https://kalendar.bothub.chat>

## What is here

| Folder | What |
|---|---|
| `android/` | Android app — Kotlin, Jetpack Compose; `domain/` — calendar logic without Android (KosherJava 3.1) |
| `ios/` | iPhone app — Swift, SwiftUI; `Domain/` — calendar logic as a Swift package |
| `website/` | the website: generated pages, styles, images, the online date converter |
| `tools/site/` | the website generator: texts in six languages (`i18n/*.mjs`) → `website/<lang>/` |
| `spec/golden/` | reference data for tests: date conversions, anniversaries, holidays, candle lighting |

The server (PostgreSQL with RPC functions) is not part of this repository. Without a server address and key the apps
build and work; only shared lists are unavailable.

Code comments are in Russian and sometimes refer to internal design notes (`D-…`, `B-…`, `docs/…`); those notes are not
published.

## Building

**Android** — JDK 21 and the Android SDK.

```bash
cp android/local.properties.example android/local.properties   # set sdk.dir; supabase.url/key — optional
cd android
./gradlew :domain:test :app:testDebugUnitTest                   # tests (calendar logic is checked against spec/golden)
./gradlew :app:assembleDebug                                    # app/build/outputs/apk/debug/app-debug.apk
```

A release build is signed with `android/keystore.properties` (not in the repository); without it, release is signed
with the debug key.

**iPhone** — a Mac with Xcode 26.

```bash
cp ios/Config.example.xcconfig ios/Config.xcconfig              # server key — optional
cd ios/Domain && swift test                                     # tests of the calendar logic
cd .. && xcodebuild -project LeDor.xcodeproj -scheme LeDor -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build
python3 tools/strings.py                                        # iOS texts from the Android strings.xml
```

**Website** — Node.js 20 or later.

```bash
node tools/site/build.mjs                                       # pages for six languages → website/
node --test website/tests/*.test.mjs                            # converter tests on spec/golden
```

## License

LeDor is free software under the [GNU General Public License v3.0](LICENSE). Third-party components, fonts and
trademarks — [THIRD-PARTY.md](THIRD-PARTY.md).

---

# LeDor — еврейский семейный календарь

[English](#ledor--jewish-family-calendar) · **Русский**

LeDor напоминает всей семье о днях рождения, йорцайтах и других семейных датах по еврейскому и григорианскому
календарям. Общий список видят все, кому вы дали его название и ПИН-код: у каждого на телефоне те же даты и свои
напоминания, без регистрации. Еврейские праздники со временем зажигания свечей, конвертер дат с учётом захода солнца,
шесть языков. Без рекламы и аналитики.

- Android: [Google Play](https://play.google.com/store/apps/details?id=org.ledor) (APK — на сайте)
- iPhone: [App Store](https://apps.apple.com/app/id6852056569)
- Сайт: <https://kalendar.bothub.chat>

## Что здесь

| Папка | Что |
|---|---|
| `android/` | приложение для Android — Kotlin, Jetpack Compose; `domain/` — логика календаря без Android (KosherJava 3.1) |
| `ios/` | приложение для iPhone — Swift, SwiftUI; `Domain/` — логика календаря, пакет Swift |
| `website/` | сайт: готовые страницы, стили, картинки, онлайн-конвертер дат |
| `tools/site/` | генератор сайта: тексты на шести языках (`i18n/*.mjs`) → `website/<язык>/` |
| `spec/golden/` | эталонные данные для тестов: переводы дат, годовщины, праздники, зажигание свечей |

Сервера (PostgreSQL с RPC-функциями) здесь нет. Без адреса и ключа сервера приложения собираются и работают, недоступны
только общие списки.

Комментарии в коде — на русском; иногда в них есть ссылки на внутренние заметки (`D-…`, `B-…`, `docs/…`), они не
публикуются.

## Сборка

**Android** — JDK 21 и Android SDK.

```bash
cp android/local.properties.example android/local.properties   # sdk.dir; supabase.url/key — по желанию
cd android
./gradlew :domain:test :app:testDebugUnitTest                   # тесты (календарь проверяется по spec/golden)
./gradlew :app:assembleDebug                                    # app/build/outputs/apk/debug/app-debug.apk
```

Release подписывается ключом из `android/keystore.properties` (в репозитории его нет); без него — отладочным ключом.

**iPhone** — Mac с Xcode 26.

```bash
cp ios/Config.example.xcconfig ios/Config.xcconfig              # ключ сервера — по желанию
cd ios/Domain && swift test                                     # тесты логики календаря
cd .. && xcodebuild -project LeDor.xcodeproj -scheme LeDor -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build
python3 tools/strings.py                                        # тексты iOS из strings.xml Android
```

**Сайт** — Node.js 20 или новее.

```bash
node tools/site/build.mjs                                       # страницы на шести языках → website/
node --test website/tests/*.test.mjs                            # тесты конвертера по spec/golden
```

## Лицензия

LeDor — свободная программа под лицензией [GNU GPL v3.0](LICENSE). Сторонние компоненты, шрифты и товарные знаки —
[THIRD-PARTY.md](THIRD-PARTY.md).
