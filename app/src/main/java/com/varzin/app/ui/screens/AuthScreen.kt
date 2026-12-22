package com.varzin.app.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.varzin.app.data.model.AccountRole
import com.varzin.app.data.model.LocalAccount
import com.varzin.app.data.model.ThemeMode
import com.varzin.app.domain.science.AppLanguage
import com.varzin.app.ui.components.GymCard
import com.varzin.app.ui.components.LanguageMenuButton
import com.varzin.app.ui.components.isRtlLanguage
import com.varzin.app.ui.components.tr4

private data class TrainingGoalOption(
    val id: String,
    val en: String,
    val fa: String,
    val ar: String,
    val de: String
) {
    fun label(lang: AppLanguage): String = when (lang) {
        AppLanguage.FA -> fa
        AppLanguage.AR -> ar
        AppLanguage.DE -> de
        AppLanguage.EN -> en
    }
}

private val TRAINING_GOAL_OPTIONS = listOf(
    TrainingGoalOption("fat_loss", "Fat Loss", "چربی‌سوزی", "حرق الدهون", "Fettabbau"),
    TrainingGoalOption("hypertrophy", "Muscle Gain", "عضله‌سازی و حجم", "بناء العضلات", "Muskelaufbau"),
    TrainingGoalOption("strength", "Strength", "افزایش قدرت", "زيادة القوة", "Kraftaufbau"),
    TrainingGoalOption("endurance", "Endurance & Cardio", "استقامت و هوازی", "التحمل والكارديو", "Ausdauer & Cardio"),
    TrainingGoalOption("mobility", "Mobility & Flexibility", "انعطاف و موبیلیتی", "المرونة والحركة", "Beweglichkeit"),
    TrainingGoalOption("recomp", "Body Recomposition", "فرم‌دهی و ریکامپ", "إعادة تشكيل الجسم", "Körperrekomposition"),
    TrainingGoalOption("fitness", "General Fitness", "تناسب اندام عمومی", "اللياقة العامة", "Allgemeine Fitness"),
    TrainingGoalOption("rehab", "Rehab & Recovery", "بازتوانی و ریکاوری", "التأهيل والاستشفاء", "Reha & Erholung")
)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun AuthScreen(
    accounts: List<LocalAccount>,
    language: AppLanguage,
    themeMode: ThemeMode,
    isDarkTheme: Boolean,
    onToggleLanguage: (AppLanguage) -> Unit,
    onToggleTheme: (ThemeMode) -> Unit,
    onLogin: (username: String, password: String, onError: (String) -> Unit) -> Unit,
    onRegister: (
        displayName: String,
        username: String,
        password: String,
        role: AccountRole,
        specialtyOrGoal: String,
        onError: (String) -> Unit
    ) -> Unit,
    onQuickLogin: (accountId: String) -> Unit
) {
    val isRtl = isRtlLanguage()
    var isRegisterMode by remember { mutableStateOf(false) }
    var selectedRole by remember { mutableStateOf(AccountRole.USER) }
    var displayName by remember { mutableStateOf("") }
    var username by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var passwordVisible by remember { mutableStateOf(false) }
    var coachSpecialty by remember { mutableStateOf("") }
    var selectedGoalIds by remember { mutableStateOf(setOf<String>()) }
    var goalsExpanded by remember { mutableStateOf(false) }
    var errorMsg by remember { mutableStateOf<String?>(null) }

    val primary = MaterialTheme.colorScheme.primary
    val onPrimary = MaterialTheme.colorScheme.onPrimary

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 18.dp)
            .widthIn(max = 560.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Top utility bar: Offline badge + Language + Theme icon
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Surface(
                color = MaterialTheme.colorScheme.surfaceContainer,
                shape = CircleShape,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.VerifiedUser,
                        contentDescription = null,
                        tint = primary,
                        modifier = Modifier.size(16.dp)
                    )
                    Text(
                        text = tr4(
                            en = "100% On-Device Storage",
                            fa = "ذخیره‌سازی کاملاً آفلاین روی دستگاه",
                            ar = "تخزين محلي بالكامل على الجهاز",
                            de = "100% Lokale Speicherung"
                        ),
                        style = MaterialTheme.typography.labelMedium,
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
                    onSelectLanguage = onToggleLanguage,
                    testTag = "auth_lang_toggle"
                )
                Surface(
                    color = MaterialTheme.colorScheme.surfaceContainerHigh,
                    shape = CircleShape,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                ) {
                    IconButton(
                        onClick = { onToggleTheme(if (isDarkTheme) ThemeMode.LIGHT else ThemeMode.DARK) },
                        modifier = Modifier.testTag("auth_theme_toggle")
                    ) {
                        Icon(
                            imageVector = if (isDarkTheme) Icons.Rounded.LightMode else Icons.Rounded.DarkMode,
                            contentDescription = tr4(
                                en = if (isDarkTheme) "Switch to light mode" else "Switch to dark mode",
                                fa = if (isDarkTheme) "تغییر به تم روشن" else "تغییر به تم تیره",
                                ar = if (isDarkTheme) "التبديل إلى الوضع الفاتح" else "التبديل إلى الوضع الداكن",
                                de = if (isDarkTheme) "Zum hellen Design wechseln" else "Zum dunklen Design wechseln"
                            ),
                            tint = primary,
                            modifier = Modifier.size(22.dp)
                        )
                    }
                }
            }
        }

        // Branded Hero Banner (clean — no subtitle description below logo)
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(24.dp))
                .background(
                    Brush.linearGradient(
                        listOf(
                            primary.copy(alpha = if (isDarkTheme) 0.18f else 0.12f),
                            MaterialTheme.colorScheme.surfaceContainerHigh,
                            MaterialTheme.colorScheme.surfaceContainer
                        )
                    )
                )
                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(24.dp))
                .padding(20.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = "VARZIN",
                    style = MaterialTheme.typography.labelSmall,
                    color = primary,
                    letterSpacing = if (isRtl) 0.sp else 2.sp,
                    fontWeight = FontWeight.ExtraBold
                )
                Text(
                    text = tr4(
                        en = "Training & Coaching Studio",
                        fa = "همراه تمرین، مربیگری و علم ورزش",
                        ar = "استوديو التدريب واللياقة",
                        de = "Training & Coaching Studio"
                    ),
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface
                )
            }
        }

        // Oval Pill Mode Tabs: Login vs Register
        Surface(
            color = MaterialTheme.colorScheme.surfaceContainerHigh,
            shape = CircleShape,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(4.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                ModePillTab(
                    label = tr4("Sign In", "ورود", "تسجيل الدخول", "Anmelden"),
                    selected = !isRegisterMode,
                    onClick = { isRegisterMode = false; errorMsg = null },
                    modifier = Modifier.weight(1f).testTag("auth_tab_login")
                )
                ModePillTab(
                    label = tr4("Register", "ثبت‌نام", "إنشاء حساب", "Registrieren"),
                    selected = isRegisterMode,
                    onClick = { isRegisterMode = true; errorMsg = null },
                    modifier = Modifier.weight(1f).testTag("auth_tab_register")
                )
            }
        }

        GymCard(modifier = Modifier.fillMaxWidth()) {
            Column(
                modifier = Modifier.padding(18.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                AnimatedVisibility(visible = isRegisterMode) {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text(
                            text = tr4(
                                en = "Select Your Role",
                                fa = "انتخاب نقش کاربری",
                                ar = "اختر دورك",
                                de = "Wähle deine Rolle"
                            ),
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold
                        )
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            RoleOptionCard(
                                title = tr4("Athlete", "ورزشکار", "رياضي", "Athlet"),
                                subtitle = tr4(
                                    en = "Workouts, plans, nutrition & PRs",
                                    fa = "تمرین، برنامه مربی، تغذیه و پیشرفت",
                                    ar = "التمارين، الخطط، التغذية والتقدم",
                                    de = "Workouts, Pläne, Ernährung & PRs"
                                ),
                                icon = Icons.Rounded.DirectionsRun,
                                selected = selectedRole == AccountRole.USER,
                                onClick = { selectedRole = AccountRole.USER },
                                modifier = Modifier.weight(1f).testTag("role_user_card")
                            )
                            RoleOptionCard(
                                title = tr4("Coach", "مربی", "مدرب", "Trainer"),
                                subtitle = tr4(
                                    en = "Manage clients, programs & notes",
                                    fa = "مدیریت شاگردان، برنامه‌سازی و یادداشت",
                                    ar = "إدارة المتدربين والبرامج والملاحظات",
                                    de = "Klienten, Pläne & Notizen verwalten"
                                ),
                                icon = Icons.Rounded.AssignmentInd,
                                selected = selectedRole == AccountRole.COACH,
                                onClick = { selectedRole = AccountRole.COACH; goalsExpanded = false },
                                modifier = Modifier.weight(1f).testTag("role_coach_card")
                            )
                        }
                        OutlinedTextField(
                            value = displayName,
                            onValueChange = { displayName = it; errorMsg = null },
                            label = {
                                Text(tr4("Full Name", "نام و نام خانوادگی", "الاسم الكامل", "Vollständiger Name"))
                            },
                            leadingIcon = { Icon(Icons.Rounded.Badge, contentDescription = null) },
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier.fillMaxWidth().testTag("register_name_input")
                        )
                    }
                }

                OutlinedTextField(
                    value = username,
                    onValueChange = { username = it; errorMsg = null },
                    label = { Text(tr4("Username", "نام کاربری", "اسم المستخدم", "Benutzername")) },
                    leadingIcon = { Icon(Icons.Rounded.Person, contentDescription = null) },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next),
                    modifier = Modifier.fillMaxWidth().testTag("auth_username_input")
                )

                OutlinedTextField(
                    value = password,
                    onValueChange = { password = it; errorMsg = null },
                    label = { Text(tr4("Password", "رمز عبور", "كلمة المرور", "Passwort")) },
                    leadingIcon = { Icon(Icons.Rounded.Lock, contentDescription = null) },
                    trailingIcon = {
                        IconButton(onClick = { passwordVisible = !passwordVisible }) {
                            Icon(
                                imageVector = if (passwordVisible) Icons.Rounded.VisibilityOff else Icons.Rounded.Visibility,
                                contentDescription = tr4(
                                    en = "Toggle password",
                                    fa = "نمایش رمز عبور",
                                    ar = "إظهار كلمة المرور",
                                    de = "Passwort anzeigen"
                                )
                            )
                        }
                    },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    visualTransformation = if (passwordVisible) VisualTransformation.None else PasswordVisualTransformation(),
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password, imeAction = ImeAction.Done),
                    modifier = Modifier.fillMaxWidth().testTag("auth_password_input")
                )

                AnimatedVisibility(visible = isRegisterMode) {
                    if (selectedRole == AccountRole.COACH) {
                        OutlinedTextField(
                            value = coachSpecialty,
                            onValueChange = { coachSpecialty = it },
                            label = {
                                Text(
                                    tr4(
                                        en = "Coaching Specialty (optional)",
                                        fa = "تخصص مربیگری (اختیاری)",
                                        ar = "تخصص التدريب (اختياري)",
                                        de = "Spezialgebiet (optional)"
                                    )
                                )
                            },
                            leadingIcon = { Icon(Icons.Rounded.Flag, contentDescription = null) },
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier.fillMaxWidth()
                        )
                    } else {
                        // Multi-select Training Goal Combobox
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(
                                text = tr4("Training Goal", "هدف تمرینی", "هدف التدريب", "Trainingsziel"),
                                style = MaterialTheme.typography.labelLarge,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            val selectedLabels = TRAINING_GOAL_OPTIONS
                                .filter { it.id in selectedGoalIds }
                                .map { it.label(language) }

                            Surface(
                                color = MaterialTheme.colorScheme.surfaceContainerHigh,
                                shape = RoundedCornerShape(14.dp),
                                border = BorderStroke(
                                    width = if (goalsExpanded) 1.5.dp else 1.dp,
                                    color = if (goalsExpanded) primary else MaterialTheme.colorScheme.outline
                                ),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(14.dp))
                                    .clickable { goalsExpanded = !goalsExpanded }
                                    .testTag("goal_combobox_trigger")
                            ) {
                                Row(
                                    modifier = Modifier
                                        .defaultMinSize(minHeight = 52.dp)
                                        .padding(horizontal = 14.dp, vertical = 10.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                                        modifier = Modifier.weight(1f)
                                    ) {
                                        Icon(
                                            imageVector = Icons.Rounded.Flag,
                                            contentDescription = null,
                                            tint = primary,
                                            modifier = Modifier.size(20.dp)
                                        )
                                        Text(
                                            text = if (selectedLabels.isEmpty()) {
                                                tr4(
                                                    en = "Select one or more goals",
                                                    fa = "یک یا چند هدف انتخاب کنید",
                                                    ar = "اختر هدفًا أو أكثر",
                                                    de = "Ein oder mehrere Ziele wählen"
                                                )
                                            } else {
                                                selectedLabels.joinToString("، ")
                                            },
                                            style = MaterialTheme.typography.bodyMedium,
                                            color = if (selectedLabels.isEmpty()) {
                                                MaterialTheme.colorScheme.onSurfaceVariant
                                            } else {
                                                MaterialTheme.colorScheme.onSurface
                                            },
                                            maxLines = 2,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    }
                                    Icon(
                                        imageVector = if (goalsExpanded) Icons.Rounded.ExpandLess else Icons.Rounded.ExpandMore,
                                        contentDescription = null,
                                        tint = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }

                            if (selectedLabels.isNotEmpty()) {
                                FlowRow(
                                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                                    verticalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    TRAINING_GOAL_OPTIONS.filter { it.id in selectedGoalIds }.forEach { opt ->
                                        Surface(
                                            color = primary.copy(alpha = if (isDarkTheme) 0.16f else 0.14f),
                                            shape = CircleShape,
                                            border = BorderStroke(1.dp, primary.copy(alpha = 0.5f)),
                                            modifier = Modifier
                                                .clip(CircleShape)
                                                .clickable { selectedGoalIds = selectedGoalIds - opt.id }
                                        ) {
                                            Row(
                                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                                verticalAlignment = Alignment.CenterVertically,
                                                horizontalArrangement = Arrangement.spacedBy(4.dp)
                                            ) {
                                                Text(
                                                    text = opt.label(language),
                                                    style = MaterialTheme.typography.labelMedium,
                                                    color = MaterialTheme.colorScheme.onSurface,
                                                    fontWeight = FontWeight.Bold
                                                )
                                                Icon(
                                                    imageVector = Icons.Rounded.Close,
                                                    contentDescription = opt.label(language),
                                                    tint = primary,
                                                    modifier = Modifier.size(14.dp)
                                                )
                                            }
                                        }
                                    }
                                }
                            }

                            AnimatedVisibility(visible = goalsExpanded) {
                                Surface(
                                    color = MaterialTheme.colorScheme.surfaceContainerHigh,
                                    shape = RoundedCornerShape(16.dp),
                                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Column(
                                        modifier = Modifier.padding(6.dp),
                                        verticalArrangement = Arrangement.spacedBy(4.dp)
                                    ) {
                                        TRAINING_GOAL_OPTIONS.forEach { opt ->
                                            val checked = opt.id in selectedGoalIds
                                            Surface(
                                                color = if (checked) primary.copy(alpha = if (isDarkTheme) 0.16f else 0.12f) else MaterialTheme.colorScheme.surfaceContainerHigh,
                                                shape = RoundedCornerShape(12.dp),
                                                border = if (checked) BorderStroke(1.dp, primary.copy(alpha = 0.45f)) else null,
                                                modifier = Modifier
                                                    .fillMaxWidth()
                                                    .clip(RoundedCornerShape(12.dp))
                                                    .clickable {
                                                        selectedGoalIds = if (checked) {
                                                            selectedGoalIds - opt.id
                                                        } else {
                                                            selectedGoalIds + opt.id
                                                        }
                                                    }
                                                    .testTag("goal_option_${opt.id}")
                                            ) {
                                                Row(
                                                    modifier = Modifier
                                                        .defaultMinSize(minHeight = 48.dp)
                                                        .padding(horizontal = 12.dp, vertical = 6.dp),
                                                    verticalAlignment = Alignment.CenterVertically,
                                                    horizontalArrangement = Arrangement.SpaceBetween
                                                ) {
                                                    Text(
                                                        text = opt.label(language),
                                                        style = MaterialTheme.typography.bodyMedium,
                                                        fontWeight = if (checked) FontWeight.Bold else FontWeight.Medium,
                                                        color = MaterialTheme.colorScheme.onSurface
                                                    )
                                                    Checkbox(
                                                        checked = checked,
                                                        onCheckedChange = null,
                                                        colors = CheckboxDefaults.colors(
                                                            checkedColor = primary,
                                                            checkmarkColor = onPrimary,
                                                            uncheckedColor = MaterialTheme.colorScheme.outline
                                                        )
                                                    )
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                errorMsg?.let { err ->
                    Surface(
                        color = MaterialTheme.colorScheme.errorContainer,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = err,
                            color = MaterialTheme.colorScheme.onErrorContainer,
                            style = MaterialTheme.typography.bodyMedium,
                            modifier = Modifier.padding(12.dp)
                        )
                    }
                }

                Button(
                    onClick = {
                        if (isRegisterMode) {
                            val extra = if (selectedRole == AccountRole.COACH) {
                                coachSpecialty
                            } else {
                                TRAINING_GOAL_OPTIONS
                                    .filter { it.id in selectedGoalIds }
                                    .joinToString(", ") { it.label(language) }
                            }
                            onRegister(displayName, username, password, selectedRole, extra) { msg ->
                                errorMsg = msg
                            }
                        } else {
                            onLogin(username, password) { msg ->
                                errorMsg = msg
                            }
                        }
                    },
                    shape = CircleShape,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = primary,
                        contentColor = onPrimary
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .defaultMinSize(minHeight = 52.dp)
                        .testTag("auth_submit_button")
                ) {
                    Icon(
                        imageVector = if (isRegisterMode) Icons.Rounded.PersonAdd else Icons.Rounded.Login,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp)
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = if (isRegisterMode) {
                            tr4(
                                en = "Create Account",
                                fa = "ساخت حساب محلی",
                                ar = "إنشاء حساب محلي",
                                de = "Konto erstellen"
                            )
                        } else {
                            tr4(
                                en = "Sign In",
                                fa = "ورود به برنامه",
                                ar = "تسجيل الدخول",
                                de = "Anmelden"
                            )
                        },
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }

        // Local Accounts / Quick Switch Section
        if (accounts.isNotEmpty()) {
            GymCard(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(
                        text = tr4(
                            en = "Saved Local Accounts",
                            fa = "ورود سریع به حساب‌های ذخیره شده روی دستگاه",
                            ar = "الحسابات المحلية المحفوظة",
                            de = "Gespeicherte lokale Konten"
                        ),
                        style = MaterialTheme.typography.labelLarge,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    accounts.forEach { acc ->
                        val roleLabel = if (acc.role == AccountRole.COACH) {
                            tr4("Coach", "مربی", "مدرب", "Trainer")
                        } else {
                            tr4("Athlete", "ورزشکار", "رياضي", "Athlet")
                        }
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceContainerHigh,
                            shape = RoundedCornerShape(14.dp),
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(14.dp))
                                .clickable { onQuickLogin(acc.id) }
                                .testTag("quick_login_${acc.username}")
                        ) {
                            Row(
                                modifier = Modifier
                                    .defaultMinSize(minHeight = 56.dp)
                                    .padding(horizontal = 14.dp, vertical = 10.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Surface(
                                        color = primary.copy(alpha = 0.16f),
                                        shape = CircleShape,
                                        modifier = Modifier.size(38.dp)
                                    ) {
                                        Box(contentAlignment = Alignment.Center) {
                                            Icon(
                                                imageVector = if (acc.role == AccountRole.COACH) Icons.Rounded.AssignmentInd else Icons.Rounded.Person,
                                                contentDescription = null,
                                                tint = primary,
                                                modifier = Modifier.size(20.dp)
                                            )
                                        }
                                    }
                                    Column {
                                        Text(acc.displayName, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                                        Text(
                                            "@${acc.username} · $roleLabel${if (acc.isDemo) " · Demo" else ""}",
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                                Icon(Icons.Rounded.ChevronRight, contentDescription = roleLabel, tint = primary)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun ModePillTab(
    label: String,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        color = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceContainerHigh,
        contentColor = if (selected) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurfaceVariant,
        shape = CircleShape,
        modifier = modifier
            .clip(CircleShape)
            .clickable(onClick = onClick)
    ) {
        Box(
            modifier = Modifier
                .defaultMinSize(minHeight = 46.dp)
                .padding(horizontal = 16.dp, vertical = 10.dp),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = label,
                style = MaterialTheme.typography.labelLarge,
                fontWeight = FontWeight.Bold,
                maxLines = 1
            )
        }
    }
}

@Composable
private fun RoleOptionCard(
    title: String,
    subtitle: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val primary = MaterialTheme.colorScheme.primary
    Surface(
        color = if (selected) primary.copy(alpha = 0.14f) else MaterialTheme.colorScheme.surfaceContainerHigh,
        shape = RoundedCornerShape(16.dp),
        modifier = modifier
            .clip(RoundedCornerShape(16.dp))
            .border(
                width = if (selected) 2.dp else 1.dp,
                color = if (selected) primary else MaterialTheme.colorScheme.outline,
                shape = RoundedCornerShape(16.dp)
            )
            .clickable(onClick = onClick)
    ) {
        Column(
            modifier = Modifier.defaultMinSize(minHeight = 96.dp).padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Icon(
                imageVector = icon,
                contentDescription = title,
                tint = if (selected) primary else MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.size(22.dp)
            )
            Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
            Text(subtitle, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}
