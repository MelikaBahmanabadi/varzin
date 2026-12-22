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

val LocalAppLanguage = compositionLocalOf { AppLanguage.EN }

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
