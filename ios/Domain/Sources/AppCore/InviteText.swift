import Foundation

/// Приглашение в список и «Поделиться приложением» (D-70), как `buildShareText` и `shareAppText` на Android.
/// Ссылки на магазины — каждая на своей строке; первым идёт свой магазин (на iPhone — App Store): по первой ссылке
/// мессенджер строит карточку. Шаблоны — из каталога строк: `share_message`, `share_app_text`, `share_store_iphone`,
/// `share_store_android` (их пишет `ios/tools/strings.py` из `strings.xml` Android).
/// Форматируется **без языка**: `String(format:locale:)` с ивритом или идишем обрамляет каждую подстановку знаками
/// направления текста (U+2068…U+2069) — ПИН, название и ссылки копировались бы с ними. Здесь подставляются только строки,
/// язык для них не нужен.
public enum InviteText {
    public static let appStore = "https://apps.apple.com/app/id6852056569"
    public static let googlePlay = "https://play.google.com/store/apps/details?id=org.ledor"

    /// «iPhone: ссылка» и «Android: ссылка» — в этом порядке.
    static func blocks(iphone: String, android: String) -> (String, String) {
        (String(format: iphone, appStore), String(format: android, googlePlay))
    }

    public static func message(template: String, iphone: String, android: String, listName: String, pin: String) -> String {
        let (first, second) = blocks(iphone: iphone, android: android)
        return String(format: template, listName, first, second, listName, pin)
    }

    public static func shareApp(template: String, iphone: String, android: String) -> String {
        let (first, second) = blocks(iphone: iphone, android: android)
        return String(format: template, first, second)
    }
}
