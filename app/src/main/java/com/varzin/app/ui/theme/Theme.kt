package com.varzin.app.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.varzin.app.R

// Varzin Official Palette (openGym Electric Lime & Obsidian Black)
val PeachAccent = Color(0xFFA8EE2D)   // Electric Lime primary accent (dark mode)
val PeachDeep = Color(0xFF3B7A00)     // Rich Athletic Green primary (light mode)
val SageFresh = Color(0xFF8BE02E)     // Fresh Lime secondary accent
val SageLight = Color(0xFF2E6B1E)     // Deep Forest Green (light mode secondary)
val AmberWarm = Color(0xFFF59E0B)     // Challenge Amber accent
val CoralFatigued = Color(0xFFEF4444) // Crisp Alert Red
val BetaPurpleBg = Color(0xFF1F1C2E)
val BetaPurpleText = Color(0xFFB79CFF)
val WaterBlue = Color(0xFF38BDF8)

// Dark Obsidian Black Tokens (inspired by openGym)
val ObsidianBg = Color(0xFF050505)
val ObsidianDot = Color(0xFF171A16)
val CardDark = Color(0xFF141514)
val CardDarkElevated = Color(0xFF1D1F1D)
val CardDarkBorder = Color(0xFF2A2D2A)
val InkWhite = Color(0xFFF5F7F5)
val InkMuted = Color(0xFF9AA39A)

// Light Crisp Neutral Tokens
val IvoryBg = Color(0xFFF4F6F3)
val IvoryDot = Color(0xFFDCE1DA)
val CardLight = Color(0xFFFFFFFF)
val CardLightElevated = Color(0xFFEDF0EC)
val CardLightBorder = Color(0xFFD4DAD2)
val EspressoInk = Color(0xFF101410)
val EspressoMuted = Color(0xFF566056)

val LightColors = lightColorScheme(
    primary = PeachDeep,
    onPrimary = Color.White,
    primaryContainer = Color(0xFFE0F7B5),
    onPrimaryContainer = Color(0xFF173600),
    secondary = SageLight,
    onSecondary = Color.White,
    secondaryContainer = Color(0xFFD7F2C8),
    onSecondaryContainer = Color(0xFF12360A),
    tertiary = Color(0xFFB45309),
    onTertiary = Color.White,
    tertiaryContainer = Color(0xFFFEF0C7),
    onTertiaryContainer = Color(0xFF3D2200),
    background = IvoryBg,
    onBackground = EspressoInk,
    surface = IvoryBg,
    onSurface = EspressoInk,
    surfaceVariant = CardLight,
    onSurfaceVariant = EspressoMuted,
    surfaceContainerLow = Color(0xFFF0F3EF),
    surfaceContainer = CardLight,
    surfaceContainerHigh = CardLightElevated,
    outline = CardLightBorder,
    outlineVariant = Color(0xFFE0E5DE),
    error = Color(0xFFDC2626),
    onError = Color.White
)

val DarkColors = darkColorScheme(
    primary = PeachAccent,
    onPrimary = Color(0xFF090D04),
    primaryContainer = Color(0xFF1D2B0E),
    onPrimaryContainer = Color(0xFFD9FB9A),
    secondary = SageFresh,
    onSecondary = Color(0xFF090D04),
    secondaryContainer = Color(0xFF18260E),
    onSecondaryContainer = Color(0xFFC9F27E),
    tertiary = AmberWarm,
    onTertiary = Color(0xFF090D04),
    tertiaryContainer = Color(0xFF2E220D),
    onTertiaryContainer = Color(0xFFFDE3A1),
    background = ObsidianBg,
    onBackground = InkWhite,
    surface = ObsidianBg,
    onSurface = InkWhite,
    surfaceVariant = CardDark,
    onSurfaceVariant = InkMuted,
    surfaceContainerLow = Color(0xFF0E0F0E),
    surfaceContainer = CardDark,
    surfaceContainerHigh = CardDarkElevated,
    outline = CardDarkBorder,
    outlineVariant = Color(0xFF222522),
    error = CoralFatigued,
    onError = Color(0xFF2B0704)
)

val NunitoFontFamily = FontFamily(
    Font(R.font.nunito, FontWeight.Normal),
    Font(R.font.nunito, FontWeight.Medium),
    Font(R.font.nunito, FontWeight.SemiBold),
    Font(R.font.nunito_extrabold, FontWeight.Bold),
    Font(R.font.nunito_extrabold, FontWeight.ExtraBold)
)

val VazirmatnFontFamily = FontFamily(
    Font(R.font.vazirmatn, FontWeight.Normal),
    Font(R.font.vazirmatn_medium, FontWeight.Medium),
    Font(R.font.vazirmatn_semibold, FontWeight.SemiBold),
    Font(R.font.vazirmatn_bold, FontWeight.Bold),
    Font(R.font.vazirmatn_extrabold, FontWeight.ExtraBold)
)

val GymTypography = Typography(
    displayLarge = TextStyle(
        fontFamily = NunitoFontFamily,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 44.sp,
        lineHeight = 50.sp
    ),
    displayMedium = TextStyle(
        fontFamily = NunitoFontFamily,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 36.sp,
        lineHeight = 42.sp
    ),
    displaySmall = TextStyle(
        fontFamily = NunitoFontFamily,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 31.sp,
        lineHeight = 36.sp
    ),
    headlineLarge = TextStyle(
        fontFamily = NunitoFontFamily,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 28.sp,
        lineHeight = 34.sp
    ),
    headlineMedium = TextStyle(
        fontFamily = NunitoFontFamily,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 25.sp,
        lineHeight = 30.sp
    ),
    headlineSmall = TextStyle(
        fontFamily = NunitoFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 21.sp,
        lineHeight = 26.sp
    ),
    titleLarge = TextStyle(
        fontFamily = NunitoFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 18.sp,
        lineHeight = 24.sp
    ),
    titleMedium = TextStyle(
        fontFamily = NunitoFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 16.sp,
        lineHeight = 22.sp
    ),
    titleSmall = TextStyle(
        fontFamily = NunitoFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    bodyLarge = TextStyle(
        fontFamily = NunitoFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 15.sp,
        lineHeight = 22.sp
    ),
    bodyMedium = TextStyle(
        fontFamily = NunitoFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    bodySmall = TextStyle(
        fontFamily = NunitoFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 12.sp,
        lineHeight = 16.sp
    ),
    labelLarge = TextStyle(
        fontFamily = NunitoFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 14.sp,
        lineHeight = 18.sp
    ),
    labelMedium = TextStyle(
        fontFamily = NunitoFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 12.sp,
        lineHeight = 16.sp
    ),
    labelSmall = TextStyle(
        fontFamily = NunitoFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 11.sp,
        lineHeight = 14.sp
    )
)

// Airier line heights and zero letter-spacing preserve cursive Persian/Arabic ligatures
val PersianGymTypography = Typography(
    displayLarge = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 40.sp,
        lineHeight = 56.sp,
        letterSpacing = 0.sp
    ),
    displayMedium = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 34.sp,
        lineHeight = 48.sp,
        letterSpacing = 0.sp
    ),
    displaySmall = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 30.sp,
        lineHeight = 42.sp,
        letterSpacing = 0.sp
    ),
    headlineLarge = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 26.sp,
        lineHeight = 38.sp,
        letterSpacing = 0.sp
    ),
    headlineMedium = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 24.sp,
        lineHeight = 35.sp,
        letterSpacing = 0.sp
    ),
    headlineSmall = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 20.sp,
        lineHeight = 30.sp,
        letterSpacing = 0.sp
    ),
    titleLarge = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 18.sp,
        lineHeight = 28.sp,
        letterSpacing = 0.sp
    ),
    titleMedium = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 16.sp,
        lineHeight = 25.sp,
        letterSpacing = 0.sp
    ),
    titleSmall = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 14.sp,
        lineHeight = 22.sp,
        letterSpacing = 0.sp
    ),
    bodyLarge = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 15.sp,
        lineHeight = 25.sp,
        letterSpacing = 0.sp
    ),
    bodyMedium = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 23.sp,
        letterSpacing = 0.sp
    ),
    bodySmall = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 12.sp,
        lineHeight = 20.sp,
        letterSpacing = 0.sp
    ),
    labelLarge = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 14.sp,
        lineHeight = 21.sp,
        letterSpacing = 0.sp
    ),
    labelMedium = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 12.sp,
        lineHeight = 19.sp,
        letterSpacing = 0.sp
    ),
    labelSmall = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 11.sp,
        lineHeight = 17.sp,
        letterSpacing = 0.sp
    )
)

val GymShapes = Shapes(
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(18.dp),
    large = RoundedCornerShape(22.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

@Composable
fun VarzinTheme(
    darkTheme: Boolean,
    usePersianFont: Boolean = false,
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        typography = if (usePersianFont) PersianGymTypography else GymTypography,
        shapes = GymShapes,
        content = content
    )
}
