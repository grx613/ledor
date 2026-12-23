# Заявка на рабочую версию Google Play — ответы

Подготовлены 2026-12-23 по отчёту Testers Community, журналу `PLAN.md` и `BACKLOG.md` (B-28…B-42); факты подтвердил
заказчик. Подаёт заказчик: у Ескендира кнопка «Apply for production» неактивна (права только на приложение, D-63).
Ответы на английском. Если Google откажет — к ним добавится вопрос «What did you do differently this time?».

## Q1 How did you recruit users for your closed test?

We started with people we know: the developer and three Jewish families from our circle used the app on their own phones in their daily life. A niche app for Jewish family dates is hard to bring to 12 testers through friends alone, so we also used a paid testing provider (Testers Community) to reach the required number of testers and to check the app on many different devices and Android versions.

## Q2 How easy was it to recruit testers?

Difficult

## Q3 Describe the engagement you received from testers

The families used LeDor the way it is meant to be used: they entered birthdays and yahrzeits by Hebrew dates, received reminders the evening before and on the day, created a shared family list and connected other phones to it with the list name and PIN, and turned on the Jewish holidays list. The testers from the provider went through all screens on different devices and reported no crashes or bugs. The main difference from expected production use: real users add their dates once and then mostly just get reminders a few times a year, while testers explored the app much more intensively in short sessions.

## Q4 Summary of feedback and how you collected it

Feedback from the families came in person and by phone; the app also has a "Send feedback" form that delivers messages to the developer, and the provider sent a written report. Main points: dates celebrated by both calendars should show both dates; the date that stays the same every year should be shown large; on Samsung phones it was hard to find the battery setting that reminders depend on; holidays should be off by default; it was unclear how a husband and wife can see one calendar; shared lists should sync automatically; communities want a simple PIN they can choose and change; a monthly reminder (e.g. rent) was requested. The provider's report found no crashes and suggested "Share app" and "Rate app" options, better onboarding and more keywords in the store description.

## Q5 Who is the intended audience?

Jewish families and communities in Israel and abroad who mark birthdays, yahrzeits and other family dates by the Hebrew calendar: parents and grandparents who keep the family's dates, people who observe yahrzeits for their relatives, and community volunteers who keep a shared yahrzeit or birthday list for a synagogue. Adults. The app is in English, Hebrew, Russian, Yiddish, French and Spanish.

## Q6 How does your app provide value?

Hebrew dates move every year in the regular calendar, and the Hebrew day starts at sunset, so families often miss a yahrzeit or a Hebrew birthday. LeDor calculates the next date automatically and reminds the evening before (before sunset in the user's city) and on the day. Its main feature is a shared family calendar: one person creates a list, others connect with the list name and PIN, and a date added by anyone is seen by everyone, without accounts. It also shows Jewish holidays and candle lighting times, mourning dates after a death (shloshim, 11 and 12 months, first yahrzeit) and has a Hebrew date converter. Free, no ads, no tracking, works offline.

## Q7 Installs in first year

1,000 – 10,000

## Q8 What changes did you make based on the closed test?

During the closed test we released eight updates (0.6.1 to 0.7.0), each based on tester feedback: two dates for events celebrated by both calendars; the date that stays the same each year shown large; a one-tap request and a direct link to the battery setting so reminders are not lost on Samsung phones; holidays off by default; new events go to the shared list by default; a first-launch window explaining how a family shares one calendar; automatic sync of shared lists when the app is opened; editors can set and change PIN codes, including a simple PIN for a community; a monthly reminder for events like rent. Version 0.7.1, now in review, adds "Share the app" and "Rate the app" options suggested in the provider's report.

## Q9 How did you decide the app is ready for production?

The core of the app, the Hebrew date calculations for birthdays, yahrzeits, holidays and candle lighting, is checked by automated tests against reference data. Testers reported no crashes, and every point of their feedback was either implemented in the updates above or recorded for later. The latest updates brought no new problem reports from testers. The store listing, privacy policy, data safety form and content rating are complete, and the app has no ads, no accounts and no tracking.
