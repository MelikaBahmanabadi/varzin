package com.varzin.app.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material.icons.rounded.Logout
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.varzin.app.data.model.ThemeMode
import com.varzin.app.domain.science.AppLanguage
import com.varzin.app.ui.theme.PeachAccent

/**
 * Shared compact Coach header with always-visible Theme toggle, Language selector, and Logout button.
 */
@Composable
fun CoachHeaderBar(
    eyebrow: String,
    title: String,
    language: AppLanguage,
    isDarkTheme: Boolean,
    onSelectLanguage: (AppLanguage) -> Unit,
    onToggleTheme: (ThemeMode) -> Unit,
    onLogout: () -> Unit,
    subtitle: String? = null,
    modifier: Modifier = Modifier
) {
    val rtl = isRtlLanguage()
    Row(
        modifier = modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f).padding(end = 8.dp)) {
            Text(
                text = eyebrow,
                style = MaterialTheme.typography.labelSmall,
                color = PeachAccent,
                letterSpacing = if (rtl) 0.sp else 1.3.sp,
                fontWeight = FontWeight.Bold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Text(
                text = title,
                style = MaterialTheme.typography.headlineMedium,
                fontWeight = FontWeight.Bold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            if (!subtitle.isNullOrBlank()) {
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }

        Row(
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            LanguageMenuButton(
                currentLanguage = language,
                onSelectLanguage = onSelectLanguage,
                testTag = "coach_header_lang_btn"
            )
            Surface(
                color = MaterialTheme.colorScheme.surfaceContainerHigh,
                shape = CircleShape,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                IconButton(
                    onClick = { onToggleTheme(if (isDarkTheme) ThemeMode.LIGHT else ThemeMode.DARK) },
                    modifier = Modifier.testTag("coach_header_theme_btn")
                ) {
                    Icon(
                        imageVector = if (isDarkTheme) Icons.Rounded.LightMode else Icons.Rounded.DarkMode,
                        contentDescription = tr4(
                            if (isDarkTheme) "Light mode" else "Dark mode",
                            if (isDarkTheme) "تم روشن" else "تم تیره",
                            if (isDarkTheme) "الوضع الفاتح" else "الوضع الداكن",
                            if (isDarkTheme) "Helles Design" else "Dunkles Design"
                        ),
                        tint = PeachAccent,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }
            Surface(
                color = MaterialTheme.colorScheme.surfaceContainerHigh,
                shape = CircleShape,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                IconButton(
                    onClick = onLogout,
                    modifier = Modifier.testTag("coach_header_logout_btn")
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Logout,
                        contentDescription = tr4("Logout", "خروج از حساب", "تسجيل الخروج", "Abmelden"),
                        tint = MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }
        }
    }
}
