package org.ledor

import android.app.Application
import android.content.Context
import android.content.Intent
import androidx.test.core.app.ApplicationProvider
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.ledor.ui.more.rateApp
import org.ledor.ui.more.shareApp
import org.ledor.ui.more.shareAppText
import org.ledor.update.StoreLinks
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

/** MORE-1, MORE-2 (B-42, B-37): «Поделиться приложением» и «Оценить приложение» в «Ещё». */
@RunWith(RobolectricTestRunner::class)
@Config(qualifiers = "ru")
class ShareRateTest {
    private val ctx = ApplicationProvider.getApplicationContext<Context>()
    private fun started(): Intent = shadowOf(ctx as Application).nextStartedActivity

    /** D-70: ссылки на магазины, каждая на своей строке, из Android первым — Google Play; сайта в тексте нет. */
    @Test fun shareSendsTextWithStoreLinks() {
        assertTrue(shareApp(ctx))
        val chooser = started()
        assertEquals(Intent.ACTION_CHOOSER, chooser.action)
        @Suppress("DEPRECATION") val send = chooser.getParcelableExtra<Intent>(Intent.EXTRA_INTENT)!!
        assertEquals(Intent.ACTION_SEND, send.action)
        assertEquals("text/plain", send.type)
        val text = send.getStringExtra(Intent.EXTRA_TEXT)!!
        assertEquals(shareAppText(ctx), text)
        assertTrue(text, text.contains("\n\nAndroid:\n${StoreLinks.PLAY_URL}\n\niPhone:\n${StoreLinks.APP_STORE_URL}"))
        assertTrue(text, text.endsWith(StoreLinks.APP_STORE_URL))
        assertTrue(text, !text.contains("kalendar.bothub.chat"))
        assertTrue(text, text.startsWith("📅 LeDor — семейный календарь"))
    }

    /** Оценка — страница LeDor в приложении Google Play, без библиотеки In-App Review (Play Services запрещены). */
    @Test fun rateOpensGooglePlayPage() {
        assertTrue(rateApp(ctx))
        val play = started()
        assertEquals(Intent.ACTION_VIEW, play.action)
        assertEquals("market://details?id=org.ledor", play.dataString)
        assertEquals("com.android.vending", play.`package`)
        assertTrue(play.flags and Intent.FLAG_ACTIVITY_NEW_TASK != 0)
    }

    @Test fun shareTextHasLinkInEveryLanguage() {
        for (lang in listOf("en", "ru", "iw", "ji", "fr", "es")) {
            val conf = android.content.res.Configuration(ctx.resources.configuration).apply { setLocale(java.util.Locale.forLanguageTag(lang)) }
            val local = ctx.createConfigurationContext(conf)
            val text = shareAppText(local)
            val lines = text.split('\n')
            assertTrue("$lang: $text", StoreLinks.APP_STORE_URL in lines && StoreLinks.PLAY_URL in lines)
            assertTrue("$lang: $text", !text.contains("kalendar.bothub.chat"))
            assertTrue("$lang: $text", text.contains("LeDor"))
        }
    }
}
