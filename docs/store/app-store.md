# Публикация в App Store пошагово

Аккаунт Apple Developer — Ескендира (D-63). Требования магазина — `08-store-compliance.md` §5, отличия iOS —
`09-ios-notes.md` §11. Google Play — `google-play.md`.

## 0. Кто что делает (D-65)

Ескендир на сайте App Store Connect делает только то, чего нет в App Store Connect API:

| Что | Почему руками |
|---|---|
| ключ App Store Connect API (§1) | ключ создаёт только Account Holder или Admin |
| карточка приложения «New App» (§3) | API не создаёт приложения: `POST /v1/apps` отвечает 403 при любой роли ключа |
| анкета «App Privacy» (§4) | в API её нет |
| соглашения и статус продавца в ЕС (DSA) — только если App Store Connect попросит | это делает Account Holder на сайте |

Всё остальное — сессии по API: регистрация Bundle ID (§2), подпись и загрузка сборки на Mac (`xcodebuild` с ключом,
§5), TestFlight (группы, тестировщики, проверка бета-версии), тексты страницы, снимки, возрастной рейтинг, цена и страны,
отправка на проверку (§6).

**Где ключи.** На farm1 — `~/.config/ledor/appstore/AuthKey_<KEY_ID>.p8` и `~/.config/ledor/appstore/appstore.env`
(`ASC_ISSUER_ID`, `ASC_KEY_ID`, `APPLE_TEAM_ID`); на Mac — тот же путь. Для сборки на GitHub те же значения лежат в секретах репозитория: `ASC_KEY_P8`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `APPLE_TEAM_ID`, а также `LEDOR_API_KEY` — публичный ключ сервера (D-66). Записывает их сессия на сервере через GitHub API, токеном заказчика из `~/.config/bothub-github/token`. Ключ Google Play (сервисный аккаунт) —
`~/.config/ledor/play-service-account.json`, только на farm1. Права на файлы — `600`. В Git не класть, в чат и в
документы не печатать (правило 9). Запросы — `node tools/store/api/asc.mjs <метод> <путь> [тело]` и `node tools/store/api/play.mjs check`. Ключи приходят файлами в Telegram заказчика; после того как сессия их сохранила,
Ескендир удаляет сообщения у обоих.

## 1. Ключ App Store Connect API (Ескендир)

`appstoreconnect.apple.com` → Users and Access → Integrations → App Store Connect API → Team Keys. Если API ещё не
включён — Request Access. «+» → Name `LeDor`, Access **Admin** → Download (файл скачивается один раз). Прислать:
файл `.p8`, Issuer ID, Key ID, Team ID (`developer.apple.com/account` → Membership details).

**Сделано 2026-12-25:** ключ получен (роль Admin), лежит в `~/.config/ledor/appstore/` и в секретах GitHub; `asc.mjs GET /v1/apps` отвечает 200.
Сообщение с файлом Ескендир удалил.

Почему Admin: подписать сборку для App Store без участия человека (облачный сертификат) может только ключ с ролью
Admin; с App Manager сертификат и профили пришлось бы делать Ескендиру. Ключ даёт доступ ко всему аккаунту Ескендира;
отзывается там же кнопкой Revoke.

## 2. Bundle ID (сессия, API)

`POST /v1/bundleIds`: `org.ledor`, платформа iOS, название `LeDor`. Если идентификатор занят — спросить заказчика
(`09-ios-notes.md` §13). Возможности (capabilities) не нужны: уведомления локальные, push нет.

**Сделано 2026-12-25:** `org.ledor` зарегистрирован (201). Team ID совпадает с префиксом (seedId) остальных Bundle ID аккаунта.

## 3. Карточка приложения (Ескендир)

Apps → «+» → New App:

| Поле | Значение |
|---|---|
| Platforms | iOS |
| Name | `LeDor: Jewish Family Calendar` (как в Google Play, ≤ 30 знаков); если имя занято — спросить заказчика |
| Primary Language | English (U.S.) |
| Bundle ID | `org.ledor` |
| SKU | `ledor` |
| User Access | Full Access |

После создания прислать Apple ID приложения (число в App Information). Оно нужно для «Оценить приложение» на iOS (S-19).

**Сделано 2026-12-25:** карточка создана, Apple ID приложения — `6852056569` (ссылка `https://apps.apple.com/app/id6852056569`).

## 4. App Privacy (Ескендир)

Privacy Policy URL: `https://kalendar.bothub.chat/en/privacy/`. «Do you or your third-party partners collect data
from this app?» — **Yes**. Трекинга нет ни в одной строке. Ответы — те же данные, что в Google Play (`google-play.md` §2.1):

| Тип данных | Цель | Linked to user | Tracking |
|---|---|---|---|
| Contact Info → Email Address (контакт в отзыве, если указан) | App Functionality | Yes | No |
| User Content → Customer Support (текст отзыва) | App Functionality | Yes | No |
| User Content → Other User Content (события общих списков: имена, даты, заметки) | App Functionality | No | No |
| Diagnostics → Other Diagnostic Data (модель, версия iOS и приложения, язык — только с галочкой в отзыве) | App Functionality | Yes | No |

«Linked» у отзыва — Yes: контакт в нём указывает на человека. События общих списков не связаны с человеком: учётных
записей нет, список открывается названием и ПИН-кодом. Имена людей в событиях — это содержимое пользователя, а не имя
самого пользователя, поэтому «Contact Info → Name» не отмечается. Остальные типы не собираются.

**Сделано 2026-12-25:** Ескендир заполнил и опубликовал анкету по этой таблице (по его словам; в API анкеты нет — проверится при отправке на проверку).

## 5. Сборка и TestFlight (сессия на сервере, GitHub)

Своего Mac для сборки не нужно: `.github/workflows/ios.yml` работает на Mac-машине GitHub (`macos-26-intel`; для открытого
репозитория — бесплатно, D-66). Свежий Xcode выбирается сам. Машины Apple Silicon (`runner = macos-26`) 2026-12-23 были заняты — GitHub снял задание после 15 минут очереди, а Intel взялась сразу; поэтому по умолчанию Intel. Самый свежий Xcode там — 26.6 (Swift 6.3): он падал на `Binding(set: <функция>)`, нужна запись замыканием `set: { f($0) }`.

- **При каждом изменении `ios/`** — тесты `ios/Domain` и сборка для симулятора без подписи. Так проверяется Swift-код,
  когда Mac недоступен.
- **Вручную, `upload = true`** — архив, подпись ключом App Store Connect API (облачный сертификат, автоматические
  профили) и загрузка в TestFlight. Номер сборки — номер запуска (`github.run_number`), версия — `MARKETING_VERSION`.
  Запуск: `POST /repos/grx613/ledor/actions/workflows/ios.yml/dispatches` с `{"ref":"main","inputs":{"upload":"true"}}`.

Для своих тестировщиков — внешняя группа TestFlight с публичной ссылкой; первая сборка версии проходит проверку
бета-версии Apple.

**Первая загрузка 2026-12-25:** 0.7.1 (7) подписана облачным сертификатом и загружена с GitHub; через 3 минуты — `VALID`,
вопроса о шифровании нет (`ITSAppUsesNonExemptEncryption = NO`), сборка годна до 2027-03-25. Предупреждение Apple: собрано
с iOS SDK 26.5, с апреля 2027 нужен более новый SDK — тогда поднять Xcode в `ios.yml`. В TestFlight-группы ещё не добавлена:
контакт для проверки бета-версии (`betaAppReviewDetail`) не заполнен ни у одного приложения аккаунта (у BotHub — заглушка).

## 6. Перед отправкой на проверку

- Политика конфиденциальности: дописать про iOS и iCloud (`tools/site/i18n/*.mjs`, сессия на сервере; выкладка сайта —
  со слова заказчика). Решить с заказчиком строку о том, кто публикует iOS-версию (`09-ios-notes.md` §11).
- В заметках для проверяющих Apple — название и ПИН тестового общего списка на рабочем сервере.
- Возрастной рейтинг, цена (бесплатно), страны, тексты и снимки — по API.
