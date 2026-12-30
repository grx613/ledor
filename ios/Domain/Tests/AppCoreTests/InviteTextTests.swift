import Foundation
import Testing
@testable import AppCore

/// D-70: приглашение в список на iPhone — на настоящих строках приложения (`Localizable.xcstrings`), как
/// `InviteTextTest` на Android: первым App Store, каждая ссылка на своей строке, пустые строки, название и ПИН —
/// последними строками, без знаков направления текста и без сайта.
struct InviteTextTests {
    /// Нужные строки каталога: ключ → язык → текст (тип Sendable — Swift 6 не пускает статическое `[String: Any]`).
    static let strings: [String: [String: String]] = {
        let url = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
            .appendingPathComponent("../../../LeDor/Resources/Localizable.xcstrings").standardized
        let json = try! JSONSerialization.jsonObject(with: try! Data(contentsOf: url)) as! [String: Any]
        let all = json["strings"] as! [String: Any]
        var out: [String: [String: String]] = [:]
        for key in ["share_message", "share_app_text", "share_store_iphone", "share_store_android"] {
            let locs = (all[key] as! [String: Any])["localizations"] as! [String: Any]
            out[key] = locs.mapValues { (($0 as! [String: Any])["stringUnit"] as! [String: Any])["value"] as! String }
        }
        return out
    }()

    static func value(_ key: String, _ lang: String) -> String { strings[key]![lang]! }

    @Test(arguments: ["en", "ru", "he", "yi", "fr", "es"])
    func inviteIphoneFirst(lang: String) {
        let text = InviteText.message(template: Self.value("share_message", lang), iphone: Self.value("share_store_iphone", lang),
                                      android: Self.value("share_store_android", lang), listName: "Cohen", pin: "4817")
        let lines = text.components(separatedBy: "\n")
        let a = lines.firstIndex(of: InviteText.appStore) ?? -1
        let p = lines.firstIndex(of: InviteText.googlePlay) ?? -1
        #expect(a > 0 && a < p, "\(lang): первым App Store\n\(text)")
        #expect(lines[a + 1].isEmpty && lines[p + 1].isEmpty, "\(lang): пустая строка после каждой ссылки")
        #expect(lines[0].hasPrefix("📅 ") && lines[0].contains("Cohen"))
        #expect(lines[lines.count - 2].hasSuffix(" Cohen") && lines.last!.hasSuffix(" 4817"), "\(lang): название и ПИН\n\(text)")
        #expect(text.range(of: "[\u{200E}\u{200F}\u{061C}\u{202A}-\u{202E}\u{2066}-\u{2069}]", options: .regularExpression) == nil)
        #expect(!text.contains("kalendar.bothub.chat"))
    }

    /// Без языка подстановка остаётся как есть: с ивритом (`locale: he`) Foundation обрамляет её знаками U+2068…U+2069.
    @Test func plainFormattingKeepsPinAsIs() {
        #expect(String(format: "קוד PIN: %1$@", "4817") == "קוד PIN: 4817")
    }

    @Test(arguments: ["en", "ru", "he", "yi", "fr", "es"])
    func shareAppIphoneFirst(lang: String) {
        let text = InviteText.shareApp(template: Self.value("share_app_text", lang), iphone: Self.value("share_store_iphone", lang),
                                       android: Self.value("share_store_android", lang))
        let lines = text.components(separatedBy: "\n")
        #expect(lines.last == InviteText.googlePlay, "\(lang)\n\(text)")
        #expect((lines.firstIndex(of: InviteText.appStore) ?? -1) > 0)
        #expect(!text.contains("kalendar.bothub.chat"))
    }
}
