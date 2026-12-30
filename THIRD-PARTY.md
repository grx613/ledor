# Third-party components, data and trademarks

LeDor's own code, texts and images are under the [GNU GPL v3.0](LICENSE), except as listed below.

## Inside this repository

| What | Where | License / terms |
|---|---|---|
| Rubik font (The Rubik Project Authors) | `android/app/src/main/res/font/rubik.ttf`, `ios/LeDor/Resources/Rubik.ttf`, `website/assets/fonts/rubik.ttf` | SIL Open Font License 1.1 — [LICENSES/Rubik-OFL.txt](LICENSES/Rubik-OFL.txt) |
| Gradle Wrapper | `android/gradlew`, `android/gradlew.bat`, `android/gradle/wrapper/gradle-wrapper.jar` | Apache License 2.0 |
| Reference holiday data | `spec/golden/holidays.json`, `spec/golden/candles.json` | generated from the [Hebcal](https://www.hebcal.com/) REST API, data © Hebcal.com, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Reference date data | `spec/golden/conversions.json`, `anniversaries.json`, `years.json` | calendar facts calculated with [@hebcal/hdate](https://github.com/hebcal/hdate) 0.23.1 (GPL-2.0-or-later); the library itself is not included |
| “Get it on Google Play” badges | `website/assets/img/badges/google-play-*.png` | trademark of Google LLC, used per Google's badge guidelines; not covered by the GPL |
| “Download on the App Store” badges | `website/assets/img/badges/app-store-*.svg` | trademark of Apple Inc., used per Apple's marketing guidelines; not covered by the GPL |
| BotHub and FiRe logos | `website/assets/img/eco/` | trademarks of BotHub; not covered by the GPL |
| The author's photo | `website/assets/img/author-lulav.jpg` | © the author, all rights reserved; not covered by the GPL |

City coordinates and time zones (`cities.json`) are compiled by the project from public geographic facts.

## Libraries the apps use (downloaded at build time, not stored here)

**Android** (`android/gradle/libs.versions.toml`):

| Library | Version | License |
|---|---|---|
| KosherJava Zmanim (`com.kosherjava:zmanim`) | 3.1.0 | LGPL 2.1 |
| AndroidX: Compose (BOM 2026.11.01), Activity, Navigation, Lifecycle, Room, DataStore, WorkManager, Core, SplashScreen | see `libs.versions.toml` | Apache License 2.0 |
| Material icons core | from the Compose BOM | Apache License 2.0 |
| Kotlin, kotlinx.coroutines, kotlinx.serialization | 2.4.21 / 1.11.0 / 1.13.0 | Apache License 2.0 |
| OkHttp | 5.5.1 | Apache License 2.0 |
| Tests only: JUnit 4 | 4.13.2 | Eclipse Public License 1.0 |
| Tests only: Robolectric | 4.18.1 | MIT |
| Tests only: Roborazzi, AndroidX Test | 1.79.0 / 1.7.0 | Apache License 2.0 |

**iPhone**: no third-party libraries — only Apple's system frameworks.

**Website**: no third-party scripts; the date converter (`website/assets/js/`) is the project's own code.
