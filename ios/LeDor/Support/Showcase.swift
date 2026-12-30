#if DEBUG
import AppCore
import Domain
import Foundation

/// Витрина для снимков App Store — только в отладочной сборке (как `seedData` в `ScreensSmokeTest` на Android).
/// Запуск с `-LeDorShot <снимок>`: данные — примерные, в памяти (файл пользователя не трогается), заставки нет,
/// сразу открывается нужный экран. Снимает `.github/workflows/ios.yml` (`screens = true`).
enum Showcase {
    /// Имя снимка — как у Android: `10_lists`, `14_list_share`, `03_calendar`, `15_holidays`, `05_events`, `08_editor`, `07_converter`.
    static var shot: String? { UserDefaults.standard.string(forKey: "LeDorShot") }

    /// Настройки витрины: без вопроса об импорте и плашки «напоминания могут не прийти», праздники включены.
    /// Для списка праздников — Иерусалим и Шабат: видно время зажигания свечей.
    static func settings(_ base: AppSettings, shot: String) -> AppSettings {
        var s = base
        s.onboardingImportShown = true
        s.healthWarningsEnabled = false
        s.gridMode = .hebrew
        s.themeMode = .system
        s.holidays.enabled = true
        if shot == "15_holidays" {
            s.cityId = "il-jerusalem"
            s.holidays.shabbat = true
        }
        return s
    }

    /// Вкладка и экраны внутри неё.
    static func route(_ shot: String, today: CivilDate) -> (tab: Int, path: [Route]) {
        switch shot {
        case "05_events": (1, [])
        case "07_converter": (2, [])
        case "08_editor": (2, [.editor(EditorSeed(calendar: .gregorian, year: today.year, month: today.month, day: today.day))])
        case "10_lists": (3, [.lists])
        case "14_list_share": (3, [.lists, .listDetail("fam")])
        case "15_holidays": (3, [.holidays])
        default: (0, [])
        }
    }

    /// Имена — на языке интерфейса. 0–4 события, 5 — название праздника, 6–8 — общие списки, 9 — бар-мицва, 10 — день рождения в общине.
    private static var names: [String] {
        switch L.langTag {
        case "en": ["Sarah Cohen", "Grandpa Aaron", "David", "Michael & Leah", "Hanukkah party", "Celebration",
                    "Cohen family", "Chabad of New York", "Beth Shalom community", "Yossi Levin", "Rabbi Shlomo"]
        case "he": ["שרה כהן", "סבא אהרן", "דוד", "מיכאל ולאה", "מסיבת חנוכה", "חגיגה",
                    "משפחת כהן", "חב״ד ניו יורק", "קהילת בית שלום", "יוסי לוין", "הרב שלמה"]
        case "yi": ["שׂרה כּהן", "זיידע אַהרן", "דוד", "מיכאל און לאה", "חנוכּה־מסיבה", "שׂימחה",
                    "משפּחה כּהן", "חב״ד ניו־יאָרק", "קהילה בית שלום", "יאָסי לעווין", "הרבֿ שלמה"]
        case "fr": ["Sarah Cohen", "Grand-père Aaron", "David", "Michel et Léa", "Fête de Hanoukka", "Fête",
                    "Famille Cohen", "Habad de New York", "Communauté Beth Shalom", "Yossi Lévine", "Rav Chlomo"]
        case "es": ["Sara Cohen", "Abuelo Aarón", "David", "Miguel y Lea", "Fiesta de Janucá", "Fiesta",
                    "Familia Cohen", "Jabad de Nueva York", "Comunidad Bet Shalom", "Yosi Levin", "Rabino Shlomó"]
        default: ["Сара Коэн", "Дедушка Аарон", "Давид", "Миша и Лея", "Ханукальный вечер", "Праздник",
                  "Семья Коэн", "Община Хабад Нью-Йорк", "Община «Бейт Шалом»", "Йоси Левин", "Рав Шломо"]
        }
    }

    /// Те же события и общие списки, что в снимках Android. Списки уже «синхронизированы» — витрина не ходит в сеть.
    static func state(today: CivilDate) -> DatabaseState {
        let n = names
        // День рождения через три дня — чтобы строка была в начале списка событий при любой дате съёмки.
        let soon = HebrewCalendarMath.fromGregorian(today.adding(days: 3))
        let born = stride(from: soon.year - 37, through: soon.year - 41, by: -1)
            .first { HebrewCalendarMath.isValid($0, soon.month, soon.day) } ?? soon.year - 37
        let events = [
            Event(id: "1", listId: localListId, title: n[0], type: .birthday, customLabel: nil, recurring: true, observeBy: .hebrew,
                  date: .fromHebrew(HebrewParts(year: born, month: soon.month, day: soon.day)), note: nil),
            Event(id: "2", listId: "fam", title: n[1], type: .yahrzeit, customLabel: nil, recurring: true, observeBy: .hebrew,
                  date: .fromHebrew(HebrewParts(year: 5770, month: .kislev, day: 20)), note: nil),
            Event(id: "3", listId: "fam", title: n[2], type: .birthday, customLabel: nil, recurring: true, observeBy: .gregorian,
                  date: .fromGregorian(GregorianParts(year: 2015, month: 6, day: 2), afterSunset: false), note: nil, observeBoth: true),
            Event(id: "4", listId: "fam", title: n[3], type: .wedding, customLabel: nil, recurring: true, observeBy: .hebrew,
                  date: .fromGregorian(GregorianParts(year: 2012, month: 12, day: 6), afterSunset: true), note: nil),
            Event(id: "5", listId: "chabad", title: n[4], type: .other, customLabel: n[5], recurring: true, observeBy: .hebrew,
                  date: .fromHebrew(HebrewParts(year: nil, month: .kislev, day: 25)), note: nil),
            Event(id: "6", listId: "chabad", title: n[9], type: .barMitzvah, customLabel: nil, recurring: false, observeBy: .hebrew,
                  date: .fromHebrew(HebrewParts(year: 5787, month: .tevet, day: 2)), note: nil),
            Event(id: "7", listId: "shalom", title: n[10], type: .birthday, customLabel: nil, recurring: true, observeBy: .hebrew,
                  date: .fromHebrew(HebrewParts(year: 5730, month: .kislev, day: 17)), note: nil),
        ]
        // Поэлементный init у ListRecord из другого модуля недоступен — меняем поля копии.
        func cloud(_ id: String, _ name: String, _ role: ListRole, color: Int, order: Int) -> ListRecord {
            var l = ListRecord.personal
            l.id = id; l.kind = .cloud; l.name = name; l.role = role
            l.readPin = "4821"; l.masterPin = role == .editor ? "73920461" : nil; l.accessToken = "showcase"
            l.lastSyncedRev = 1; l.lastSyncAt = Date(); l.colorIndex = color; l.sortOrder = order; l.createdAt = Date()
            return l
        }
        var s = DatabaseState()
        s.lists += [cloud("fam", n[6], .editor, color: 1, order: 1), cloud("chabad", n[7], .reader, color: 2, order: 2),
                    cloud("shalom", n[8], .reader, color: 4, order: 3)]
        s.events = events.map { EventRecord($0, syncState: .synced, rev: 1) }
        s.lastSyncAttempt = Date()
        return s
    }
}
#endif
