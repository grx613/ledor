package org.ledor.update

import android.content.Context
import android.content.Intent
import androidx.core.net.toUri
import org.ledor.R

/**
 * Ссылки наружу без библиотек Google (правило 2): страница LeDor в Google Play — для «Обновить» (ABT-5) и «Оценить
 * приложение» (MORE-2, B-42), и системное окно «Поделиться» (MORE-1).
 */
object StoreLinks {
    const val PLAY_STORE = "com.android.vending"

    /** Страницы LeDor в магазинах — для приглашения в список и «Поделиться приложением» (D-70). */
    const val APP_STORE_URL = "https://apps.apple.com/app/id6852056569"
    const val PLAY_URL = "https://play.google.com/store/apps/details?id=org.ledor"

    /** «Android: ссылка» и «iPhone: ссылка» — в этом порядке: из Android первым идёт Google Play (D-70). */
    fun blocks(context: Context): Pair<String, String> =
        context.getString(R.string.share_store_android, PLAY_URL) to context.getString(R.string.share_store_iphone, APP_STORE_URL)

    /** Страница в Google Play: сначала в приложении Google Play, если его нет — в браузере. */
    fun playIntents(packageName: String): List<Intent> = listOf(
        Intent(Intent.ACTION_VIEW, "market://details?id=$packageName".toUri()).setPackage(PLAY_STORE),
        Intent(Intent.ACTION_VIEW, "https://play.google.com/store/apps/details?id=$packageName".toUri()),
    ).onEach { it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK) }

    /** Системное окно «Поделиться» с готовым текстом. */
    fun shareIntent(text: String): Intent =
        Intent.createChooser(Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text), null)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)

    /** Открывает первое, что откроется. false — не открылось ничего. */
    fun openFirst(context: Context, intents: List<Intent>): Boolean =
        intents.any { runCatching { context.startActivity(it) }.isSuccess }
}
