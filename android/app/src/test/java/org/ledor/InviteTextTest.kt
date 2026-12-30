package org.ledor

import androidx.activity.ComponentActivity
import android.content.Context
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.test.core.app.ApplicationProvider
import com.github.takahirom.roborazzi.captureRoboImage
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.ledor.ui.lists.buildShareText
import org.ledor.ui.lists.shareTo
import org.ledor.update.StoreLinks
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * LIST-SHARE, D-70: приглашение в список — две ссылки на магазины (каждая на своей строке, без знаков после неё),
 * пустые строки между частями, название и ПИН отдельными строками и без знаков направления текста (ПИН копируется как
 * есть). Снимки сообщения в «пузыре» — как его покажет мессенджер на Android: направление каждой строки — по первой
 * букве (StaticLayout), так что видно, не переворачиваются ли ссылки, название и ПИН в иврите и идише.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class InviteTextTest {
    @get:Rule val rule = createComposeRule()
    private val ctx = ApplicationProvider.getApplicationContext<Context>()
    private val bidiMarks = Regex("[‎‏؜‪-‮⁦-⁩]")

    private fun local(lang: String): Context {
        val conf = android.content.res.Configuration(ctx.resources.configuration).apply { setLocale(java.util.Locale.forLanguageTag(lang)) }
        return ctx.createConfigurationContext(conf)
    }

    @Test fun structureInEveryLanguage() {
        for (lang in listOf("en", "ru", "iw", "ji", "fr", "es")) {
            val text = buildShareText(local(lang), "Семья Коэн", "4817")
            val lines = text.split('\n')
            assertTrue("$lang: первая строка — с эмодзи\n$text", lines[0].startsWith("📅 ") && lines[0].contains("Семья Коэн"))
            for (url in listOf(StoreLinks.APP_STORE_URL, StoreLinks.PLAY_URL)) {
                val i = lines.indexOf(url)
                assertTrue("$lang: ссылка $url — отдельной строкой\n$text", i > 0)
                assertTrue("$lang: после ссылки — пустая строка\n$text", lines[i + 1].isEmpty())
            }
            assertTrue("$lang: из Android первым — Google Play", lines.indexOf(StoreLinks.PLAY_URL) < lines.indexOf(StoreLinks.APP_STORE_URL))
            val one = lines.indexOfFirst { it.startsWith("1️⃣ ") }
            val two = lines.indexOfFirst { it.startsWith("2️⃣ ") }
            assertTrue("$lang: шаги 1 и 2\n$text", one in 3 until two)
            assertTrue("$lang: пустые строки вокруг шагов\n$text", lines[one - 1].isEmpty() && lines[one + 1].isEmpty() && lines[two - 1].isEmpty() && lines[two + 1].isEmpty())
            assertTrue("$lang: предпоследняя строка — название\n$text", lines[lines.size - 2].endsWith(" Семья Коэн"))
            assertTrue("$lang: последняя строка — ПИН\n$text", lines.last().endsWith(" 4817"))
            assertFalse("$lang: без знаков направления текста", bidiMarks.containsMatchIn(text))
            assertFalse("$lang: без ссылки на сайт", text.contains("kalendar.bothub.chat"))
        }
    }

    /** Тот же шаблон в порядке iPhone (первым App Store) — так его собирает iOS (`InviteText` в AppCore). */
    @Test fun iphoneOrderFromSameTemplate() {
        for (lang in listOf("en", "ru", "iw", "ji", "fr", "es")) {
            val c = local(lang)
            val text = c.getString(R.string.share_message, "Cohen", c.getString(R.string.share_store_iphone, StoreLinks.APP_STORE_URL),
                c.getString(R.string.share_store_android, StoreLinks.PLAY_URL), "Cohen", "4817")
            val lines = text.split('\n')
            val a = lines.indexOf(StoreLinks.APP_STORE_URL); val p = lines.indexOf(StoreLinks.PLAY_URL)
            assertTrue("$lang: первым App Store\n$text", a in 1 until p)
            assertTrue("$lang: пустые строки после ссылок\n$text", lines[a + 1].isEmpty() && lines[p + 1].isEmpty() && lines[a - 2].isEmpty())
        }
    }

    /** Telegram: весь текст — в url, сайт отдельной ссылкой не добавляется. */
    @Test fun telegramGetsExactlyTheText() {
        val text = buildShareText(local("ru"), "Семья Коэн", "4817")
        val activity = Robolectric.buildActivity(ComponentActivity::class.java).setup().get()
        shareTo(activity, "telegram", text)
        val started = shadowOf(activity).nextStartedActivity
        val uri = started.data!!
        assertEquals("t.me", uri.host)
        assertEquals(text, uri.getQueryParameter("url"))
        assertEquals(null, uri.getQueryParameter("text"))
    }

    @Test fun whatsappGetsExactlyTheText() {
        val text = buildShareText(local("he"), "משפחת כהן", "4817")
        val activity = Robolectric.buildActivity(ComponentActivity::class.java).setup().get()
        shareTo(activity, "whatsapp", text)
        val uri: Uri = shadowOf(activity).nextStartedActivity.data!!
        assertEquals(text, uri.getQueryParameter("text"))
    }

    private fun bubble(lang: String, listName: String) {
        val text = buildShareText(local(lang), listName, "4817")
        val styled = buildAnnotatedString {
            text.split('\n').forEachIndexed { i, line ->
                if (i > 0) append('\n')
                if (line.startsWith("https://")) withStyle(SpanStyle(color = Color(0xFF027EB5), textDecoration = TextDecoration.Underline)) { append(line) }
                else append(line)
            }
        }
        rule.setContent {
            Box(Modifier.fillMaxSize().background(Color(0xFFECE5DD)).padding(12.dp), contentAlignment = Alignment.TopStart) {
                Surface(color = Color(0xFFDCF8C6), shape = RoundedCornerShape(12.dp), modifier = Modifier.widthIn(max = 330.dp)) {
                    Text(styled, color = Color(0xFF111B21), fontSize = 15.sp, lineHeight = 20.sp, modifier = Modifier.padding(10.dp))
                }
            }
        }
        rule.onRoot().captureRoboImage("build/screens/invite/$lang.png")
    }

    @Config(qualifiers = "en-w380dp-h560dp-xxhdpi") @Test fun bubbleEn() = bubble("en", "Cohen family")
    @Config(qualifiers = "ru-w380dp-h560dp-xxhdpi") @Test fun bubbleRu() = bubble("ru", "Семья Коэн")
    @Config(qualifiers = "iw-w380dp-h560dp-xxhdpi") @Test fun bubbleHe() = bubble("iw", "משפחת כהן")
    @Config(qualifiers = "ji-w380dp-h560dp-xxhdpi") @Test fun bubbleYi() = bubble("ji", "Cohen family")
    @Config(qualifiers = "fr-w380dp-h560dp-xxhdpi") @Test fun bubbleFr() = bubble("fr", "Famille Cohen")
    @Config(qualifiers = "es-w380dp-h560dp-xxhdpi") @Test fun bubbleEs() = bubble("es", "Familia Cohen")
}
