# Заявка на рабочую версию Google Play — ответы

Заявку подал заказчик 2026-12-23 в 11:42 (МСК), ответы — ниже, как отправлены. Каждое текстовое поле — **не больше
300 знаков** (консоль не принимает длиннее). Факты подтвердил заказчик; источники — отчёт Testers Community, «Журнал»
`PLAN.md`, `BACKLOG.md` (B-28…B-42). Кнопку «Apply for production» нажимает владелец аккаунта: у пользователя с правами
на приложение она неактивна (D-63). Если Google откажет — при повторной заявке добавится вопрос «What did you do
differently this time?».

## Q1 How did you recruit users for your closed test?

The developer and three Jewish families we know used the app on their own phones in daily life. As a niche app, it was hard to reach 12 testers through friends alone, so we also used a paid testing provider (Testers Community) to test on many devices and Android versions.

## Q2 How easy was it to recruit testers?

Сложно (Difficult).

## Q3 Describe the engagement you received from testers

Families used it as intended: added birthdays and yahrzeits by Hebrew dates, got reminders, created a shared family list and connected other phones by name and PIN, turned on holidays. Provider testers checked all screens on many devices, no crashes. Real users will use it less often.

## Q4 Summary of feedback and how you collected it

Collected in person, by phone, via the in-app feedback form and the provider's report. Requests: both dates for events in two calendars, Samsung battery help, holidays off by default, an easier shared family calendar, auto sync, own community PIN, monthly reminders, share and rate buttons.

## Q5 Who is the intended audience?

Jewish families and communities in Israel and abroad who mark birthdays, yahrzeits and family dates by the Hebrew calendar: parents, grandparents, people observing yahrzeits, and synagogue volunteers keeping shared lists. Adults. In English, Hebrew, Russian, Yiddish, French and Spanish.

## Q6 How does your app provide value?

Hebrew dates move every year and start at sunset, so families miss yahrzeits and Hebrew birthdays. LeDor finds the next date and reminds the evening before and on the day. A shared family list shows everyone's dates, no accounts. Also holidays, candle lighting, converter. Free, no ads.

## Q7 Installs in first year

1 000 – 10 000.

## Q8 What changes did you make based on the closed test?

Eight updates during the test (0.6.1–0.7.0): both dates for two-calendar events, main date shown large, Samsung battery setting fix, holidays off by default, first-launch guide to the shared calendar, auto sync, custom PINs, monthly reminders. 0.7.1 (in review) adds Share and Rate.

## Q9 How did you decide the app is ready for production?

Hebrew date calculations are covered by automated tests against reference data. Testers reported no crashes; all feedback was implemented or recorded, and recent updates brought no new problems. Listing, privacy policy, data safety and content rating are complete. No ads, accounts or tracking.

## «Что нового» для первой рабочей версии (0.7.1)

```
<en-US>
First public release of LeDor: birthdays, yahrzeits and family dates by the Hebrew and Gregorian calendars, reminders on time and a shared family calendar. New in 0.7.1: “Share the app” and “Rate the app” in “More”.
</en-US>
<ru-RU>
Первый открытый выпуск LeDor: дни рождения, йорцайты и семейные даты по еврейскому и обычному календарю, напоминания вовремя и общий семейный календарь. Новое в 0.7.1: «Поделиться приложением» и «Оценить приложение» в «Ещё».
</ru-RU>
<iw-IL>
הגרסה הציבורית הראשונה של LeDor: ימי הולדת, יארצייטים ותאריכים משפחתיים לפי הלוח העברי והלועזי, תזכורות בזמן ולוח שנה משפחתי משותף. חדש ב־0.7.1: „שיתוף האפליקציה” ו„דירוג האפליקציה” ב„עוד”.
</iw-IL>
<fr-FR>
Première version publique de LeDor : anniversaires, yahrzeits et dates familiales selon les calendriers hébraïque et grégorien, des rappels à l’heure et un calendrier familial partagé. Nouveau dans 0.7.1 : « Partager l’application » et « Noter l’application » dans « Plus ».
</fr-FR>
<es-ES>
Primera versión pública de LeDor: cumpleaños, yahrzeits y fechas familiares según los calendarios hebreo y gregoriano, recordatorios a tiempo y un calendario familiar compartido. Novedad en 0.7.1: «Compartir la app» y «Valorar la app» en «Más».
</es-ES>
```
