package com.varzin.app.ui.components

import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import com.varzin.app.domain.science.AppLanguage

val LocalAppLanguage = compositionLocalOf { AppLanguage.EN }

@Composable
fun tr(en: String, fa: String): String =
    if (LocalAppLanguage.current == AppLanguage.FA) fa else en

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
