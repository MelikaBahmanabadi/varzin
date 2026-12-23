package com.varzin.app.ui.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Language
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import com.varzin.app.domain.science.AppLanguage
import com.varzin.app.ui.theme.PeachAccent

import android.icu.text.SimpleDateFormat as IcuSimpleDateFormat
import android.icu.util.ULocale
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

val LocalAppLanguage = compositionLocalOf { AppLanguage.FA }

fun formatLocalizedTodayDate(ms: Long, lang: AppLanguage): String = runCatching {
    when (lang) {
        AppLanguage.FA -> IcuSimpleDateFormat("EEEE، d MMMM", ULocale("fa_IR@calendar=persian")).format(Date(ms))
        AppLanguage.AR -> SimpleDateFormat("EEEE، d MMMM", Locale("ar")).format(Date(ms))
        AppLanguage.DE -> SimpleDateFormat("EEEE, d. MMM", Locale.GERMAN).format(Date(ms))
        AppLanguage.EN -> SimpleDateFormat("EEEE, MMM d", Locale.ENGLISH).format(Date(ms))
    }
}.getOrElse {
    SimpleDateFormat("EEEE, MMM d", Locale.ENGLISH).format(Date(ms))
}

fun formatLocalizedShortDate(ms: Long, lang: AppLanguage): String = runCatching {
    when (lang) {
        AppLanguage.FA -> IcuSimpleDateFormat("d MMMM، HH:mm", ULocale("fa_IR@calendar=persian")).format(Date(ms))
        AppLanguage.AR -> SimpleDateFormat("d MMMM، HH:mm", Locale("ar")).format(Date(ms))
        AppLanguage.DE -> SimpleDateFormat("d. MMM, HH:mm", Locale.GERMAN).format(Date(ms))
        AppLanguage.EN -> SimpleDateFormat("MMM d, HH:mm", Locale.ENGLISH).format(Date(ms))
    }
}.getOrElse {
    SimpleDateFormat("MMM d, HH:mm", Locale.ENGLISH).format(Date(ms))
}

fun formatLocalizedMonthShort(date: Date, lang: AppLanguage): String = runCatching {
    when (lang) {
        AppLanguage.FA -> IcuSimpleDateFormat("MMM", ULocale("fa_IR@calendar=persian")).format(date)
        AppLanguage.AR -> SimpleDateFormat("MMM", Locale("ar")).format(date)
        AppLanguage.DE -> SimpleDateFormat("MMM", Locale.GERMAN).format(date)
        AppLanguage.EN -> SimpleDateFormat("MMM", Locale.ENGLISH).format(date)
    }
}.getOrElse {
    SimpleDateFormat("MMM", Locale.ENGLISH).format(date)
}

fun localizedDayLetters(lang: AppLanguage): List<String> = when (lang) {
    // Mon..Sun order matching Calendar.MONDAY..Calendar.SUNDAY used in week strips & heatmaps
    AppLanguage.FA -> listOf("د", "س", "چ", "پ", "ج", "ش", "ی")
    AppLanguage.AR -> listOf("ن", "ث", "ر", "خ", "ج", "س", "ح")
    AppLanguage.DE -> listOf("M", "D", "M", "D", "F", "S", "S")
    AppLanguage.EN -> listOf("M", "T", "W", "T", "F", "S", "S")
}

fun localizedRoutineName(name: String, lang: AppLanguage): String {
    if (lang == AppLanguage.EN) return name
    return when (name.trim().lowercase(Locale.ROOT)) {
        "pull day", "pull" -> when (lang) {
            AppLanguage.FA -> "روز کششی (پشت و جلو بازو)"
            AppLanguage.AR -> "يوم السحب"
            AppLanguage.DE -> "Pull-Tag"
            else -> name
        }
        "push day", "push" -> when (lang) {
            AppLanguage.FA -> "روز فشاری (سینه، سرشانه و پشت بازو)"
            AppLanguage.AR -> "يوم الدفع"
            AppLanguage.DE -> "Push-Tag"
            else -> name
        }
        "leg day", "legs", "legs day" -> when (lang) {
            AppLanguage.FA -> "روز پا"
            AppLanguage.AR -> "يوم الأرجل"
            AppLanguage.DE -> "Beintag"
            else -> name
        }
        "upper body", "upper" -> when (lang) {
            AppLanguage.FA -> "بالاتنه"
            AppLanguage.AR -> "الجزء العلوي"
            AppLanguage.DE -> "Oberkörper"
            else -> name
        }
        "lower body", "lower" -> when (lang) {
            AppLanguage.FA -> "پایین‌تنه"
            AppLanguage.AR -> "الجزء السفلي"
            AppLanguage.DE -> "Unterkörper"
            else -> name
        }
        "full body", "full body split" -> when (lang) {
            AppLanguage.FA -> "فول‌بادی (کل بدن)"
            AppLanguage.AR -> "كامل الجسم"
            AppLanguage.DE -> "Ganzkörper"
            else -> name
        }
        "chest & triceps", "chest and triceps" -> when (lang) {
            AppLanguage.FA -> "سینه و پشت بازو"
            AppLanguage.AR -> "الصدر والترايسبس"
            AppLanguage.DE -> "Brust & Trizeps"
            else -> name
        }
        "back & biceps", "back and biceps" -> when (lang) {
            AppLanguage.FA -> "پشت و جلو بازو"
            AppLanguage.AR -> "الظهر والبايسبس"
            AppLanguage.DE -> "Rücken & Bizeps"
            else -> name
        }
        "arms & shoulders", "shoulders & arms" -> when (lang) {
            AppLanguage.FA -> "سرشانه و بازو"
            AppLanguage.AR -> "الأكتاف والذراعين"
            AppLanguage.DE -> "Schultern & Arme"
            else -> name
        }
        else -> name
    }
}

@Composable
fun tr(en: String, fa: String): String = when (val lang = LocalAppLanguage.current) {
    AppLanguage.FA -> fa
    AppLanguage.EN -> en
    AppLanguage.AR, AppLanguage.DE -> com.varzin.app.ui.i18n.AppStrings.translate(en, lang)
}

@Composable
fun isPersian(): Boolean = LocalAppLanguage.current == AppLanguage.FA

@Composable
fun isRtlLanguage(): Boolean =
    LocalAppLanguage.current == AppLanguage.FA || LocalAppLanguage.current == AppLanguage.AR

@Composable
fun tr4(en: String, fa: String, ar: String = en, de: String = en): String = when (LocalAppLanguage.current) {
    AppLanguage.FA -> fa
    AppLanguage.AR -> ar
    AppLanguage.DE -> de
    AppLanguage.EN -> en
}

@Composable
fun LanguageMenuButton(
    currentLanguage: AppLanguage,
    onSelectLanguage: (AppLanguage) -> Unit,
    modifier: Modifier = Modifier,
    testTag: String = "language_menu_button"
) {
    var expanded by remember { mutableStateOf(false) }

    Box(modifier = modifier) {
        IconButton(
            onClick = { expanded = true },
            modifier = Modifier.testTag(testTag)
        ) {
            Icon(
                imageVector = Icons.Rounded.Language,
                contentDescription = tr4("Select language", "انتخاب زبان", "اختر اللغة", "Sprache wählen"),
                tint = MaterialTheme.colorScheme.primary,
                modifier = Modifier.size(24.dp)
            )
        }
        DropdownMenu(
            expanded = expanded,
            onDismissRequest = { expanded = false }
        ) {
            AppLanguage.entries.forEach { lang ->
                val selected = lang == currentLanguage
                DropdownMenuItem(
                    text = {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Text(
                                text = lang.label,
                                fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                                color = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                text = lang.code,
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    },
                    trailingIcon = if (selected) {
                        {
                            Icon(
                                imageVector = Icons.Rounded.Check,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    } else null,
                    onClick = {
                        expanded = false
                        onSelectLanguage(lang)
                    },
                    modifier = Modifier.testTag("lang_option_${lang.code}")
                )
            }
        }
    }
}

@Composable
fun BilingualScope(
    language: AppLanguage,
    content: @Composable () -> Unit
) {
    val direction = if (language == AppLanguage.FA || language == AppLanguage.AR) LayoutDirection.Rtl else LayoutDirection.Ltr
    CompositionLocalProvider(
        LocalAppLanguage provides language,
        LocalLayoutDirection provides direction,
        content = content
    )
}
