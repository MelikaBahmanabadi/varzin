package com.varzin.app.ui.screens

import androidx.compose.animation.AnimatedVisibility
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.varzin.app.data.model.AccountRole
import com.varzin.app.data.model.LocalAccount
import com.varzin.app.data.model.ThemeMode
import com.varzin.app.domain.science.AppLanguage
import com.varzin.app.ui.components.GymCard
import com.varzin.app.ui.theme.PeachAccent
import com.varzin.app.ui.theme.SageFresh

@Composable
fun AuthScreen(
    accounts: List<LocalAccount>,
    language: AppLanguage,
    themeMode: ThemeMode,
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
    val fa = language == AppLanguage.FA
    var isRegisterMode by remember { mutableStateOf(false) }
    var selectedRole by remember { mutableStateOf(AccountRole.USER) }
    var displayName by remember { mutableStateOf("") }
    var username by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var passwordVisible by remember { mutableStateOf(false) }
    var extraField by remember { mutableStateOf("") }
    var errorMsg by remember { mutableStateOf<String?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 18.dp)
            .widthIn(max = 560.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Top utility bar: Language + Theme
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Surface(
                color = MaterialTheme.colorScheme.surfaceContainer,
                shape = CircleShape,
                modifier = Modifier.border(1.dp, MaterialTheme.colorScheme.outline, CircleShape)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(Icons.Rounded.VerifiedUser, contentDescription = null, tint = SageFresh, modifier = Modifier.size(16.dp))
                    Text(
                        text = if (fa) "ذخیره‌سازی کاملاً آفلاین روی دستگاه" else "100% On-Device Local Storage",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                FilledTonalButton(
                    onClick = { onToggleLanguage(if (fa) AppLanguage.EN else AppLanguage.FA) },
                    modifier = Modifier.defaultMinSize(minHeight = 48.dp).testTag("auth_lang_toggle"),
                    contentPadding = PaddingValues(horizontal = 12.dp)
                ) {
                    Text(if (fa) "EN" else "FA")
                }
                IconButton(
                    onClick = { onToggleTheme(if (themeMode == ThemeMode.LIGHT) ThemeMode.DARK else ThemeMode.LIGHT) },
                    modifier = Modifier.testTag("auth_theme_toggle")
                ) {
                    Icon(
                        imageVector = if (themeMode == ThemeMode.LIGHT) Icons.Rounded.DarkMode else Icons.Rounded.LightMode,
                        contentDescription = "Toggle theme"
                    )
                }
            }
        }

        // Branded Hero Banner
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(24.dp))
                .background(
                    Brush.linearGradient(
                        listOf(
                            PeachAccent.copy(alpha = 0.24f),
                            MaterialTheme.colorScheme.surfaceContainerHigh,
                            MaterialTheme.colorScheme.surfaceContainer
                        )
                    )
                )
                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(24.dp))
                .padding(20.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(
                    text = "VARZIN",
                    style = MaterialTheme.typography.labelSmall,
                    color = PeachAccent,
                    letterSpacing = 2.sp,
                    fontWeight = FontWeight.ExtraBold
                )
                Text(
                    text = if (fa) "همراه تمرین، مربیگری و علم ورزش" else "Dual-Role Training & Coaching Studio",
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = if (fa) {
                        "ورود و ثبت‌نام محلی با نقش مربی یا ورزشکار — بدون سرور، بدون دیتابیس ابری، با پشتیبان‌گیری ZIP"
                    } else {
                        "Local-first Login & Register for Coach or User roles — zero cloud dependency, private device media & ZIP backup."
                    },
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        // Mode Tabs: Sign In vs Register
        SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth()) {
            SegmentedButton(
                selected = !isRegisterMode,
                onClick = { isRegisterMode = false; errorMsg = null },
                shape = SegmentedButtonDefaults.itemShape(0, 2),
                modifier = Modifier.defaultMinSize(minHeight = 48.dp).testTag("auth_tab_login")
            ) {
                Text(if (fa) "ورود" else "Sign In")
            }
            SegmentedButton(
                selected = isRegisterMode,
                onClick = { isRegisterMode = true; errorMsg = null },
                shape = SegmentedButtonDefaults.itemShape(1, 2),
                modifier = Modifier.defaultMinSize(minHeight = 48.dp).testTag("auth_tab_register")
            ) {
                Text(if (fa) "ثبت‌نام" else "Register")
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
                            text = if (fa) "انتخاب نقش کاربری" else "Select Your Role",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold
                        )
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            RoleOptionCard(
                                title = if (fa) "ورزشکار / کاربر" else "User / Athlete",
                                subtitle = if (fa) "تمرین، برنامه مربی، تغذیه و پیشرفت" else "Workouts, coach plans, nutrition & PRs",
                                icon = Icons.Rounded.DirectionsRun,
                                selected = selectedRole == AccountRole.USER,
                                onClick = { selectedRole = AccountRole.USER },
                                modifier = Modifier.weight(1f).testTag("role_user_card")
                            )
                            RoleOptionCard(
                                title = if (fa) "مربی" else "Coach",
                                subtitle = if (fa) "مدیریت شاگردان، برنامه‌سازی و یادداشت" else "Manage clients, programs, notes & backups",
                                icon = Icons.Rounded.AssignmentInd,
                                selected = selectedRole == AccountRole.COACH,
                                onClick = { selectedRole = AccountRole.COACH },
                                modifier = Modifier.weight(1f).testTag("role_coach_card")
                            )
                        }
                        OutlinedTextField(
                            value = displayName,
                            onValueChange = { displayName = it; errorMsg = null },
                            label = { Text(if (fa) "نام و نام خانوادگی" else "Full Name") },
                            leadingIcon = { Icon(Icons.Rounded.Badge, contentDescription = null) },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth().testTag("register_name_input")
                        )
                    }
                }

                OutlinedTextField(
                    value = username,
                    onValueChange = { username = it; errorMsg = null },
                    label = { Text(if (fa) "نام کاربری" else "Username") },
                    leadingIcon = { Icon(Icons.Rounded.Person, contentDescription = null) },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next),
                    modifier = Modifier.fillMaxWidth().testTag("auth_username_input")
                )

                OutlinedTextField(
                    value = password,
                    onValueChange = { password = it; errorMsg = null },
                    label = { Text(if (fa) "رمز عبور" else "Password") },
                    leadingIcon = { Icon(Icons.Rounded.Lock, contentDescription = null) },
                    trailingIcon = {
                        IconButton(onClick = { passwordVisible = !passwordVisible }) {
                            Icon(
                                imageVector = if (passwordVisible) Icons.Rounded.VisibilityOff else Icons.Rounded.Visibility,
                                contentDescription = "Toggle password"
                            )
                        }
                    },
                    singleLine = true,
                    visualTransformation = if (passwordVisible) VisualTransformation.None else PasswordVisualTransformation(),
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password, imeAction = ImeAction.Done),
                    modifier = Modifier.fillMaxWidth().testTag("auth_password_input")
                )

                AnimatedVisibility(visible = isRegisterMode) {
                    OutlinedTextField(
                        value = extraField,
                        onValueChange = { extraField = it },
                        label = {
                            Text(
                                if (selectedRole == AccountRole.COACH) {
                                    if (fa) "تخصص مربیگری (اختیاری)" else "Coaching Specialty (optional)"
                                } else {
                                    if (fa) "هدف تمرینی (مثلاً چربی‌سوزی / حجم)" else "Training Goal (e.g. Hypertrophy)"
                                }
                            )
                        },
                        leadingIcon = { Icon(Icons.Rounded.Flag, contentDescription = null) },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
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
                            onRegister(displayName, username, password, selectedRole, extraField) { msg ->
                                errorMsg = msg
                            }
                        } else {
                            onLogin(username, password) { msg ->
                                errorMsg = msg
                            }
                        }
                    },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = PeachAccent,
                        contentColor = Color(0xFF0E0E0E)
                    ),
                    modifier = Modifier.fillMaxWidth().defaultMinSize(minHeight = 52.dp).testTag("auth_submit_button")
                ) {
                    Icon(
                        imageVector = if (isRegisterMode) Icons.Rounded.PersonAdd else Icons.Rounded.Login,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp)
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = if (isRegisterMode) {
                            if (fa) "ساخت حساب محلی" else "Create Local Account"
                        } else {
                            if (fa) "ورود به برنامه" else "Sign In"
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
                        text = if (fa) "ورود سریع به حساب‌های ذخیره شده روی دستگاه" else "Saved Local Accounts on This Device",
                        style = MaterialTheme.typography.labelLarge,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    accounts.forEach { acc ->
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceContainerHigh,
                            shape = RoundedCornerShape(14.dp),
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
                                        color = if (acc.role == AccountRole.COACH) PeachAccent.copy(alpha = 0.2f) else SageFresh.copy(alpha = 0.2f),
                                        shape = CircleShape,
                                        modifier = Modifier.size(38.dp)
                                    ) {
                                        Box(contentAlignment = Alignment.Center) {
                                            Icon(
                                                imageVector = if (acc.role == AccountRole.COACH) Icons.Rounded.AssignmentInd else Icons.Rounded.Person,
                                                contentDescription = null,
                                                tint = if (acc.role == AccountRole.COACH) PeachAccent else SageFresh,
                                                modifier = Modifier.size(20.dp)
                                            )
                                        }
                                    }
                                    Column {
                                        Text(acc.displayName, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                                        Text(
                                            "@${acc.username} · ${acc.role.name}${if (acc.isDemo) " · Demo" else ""}",
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                                Icon(Icons.Rounded.ArrowForward, contentDescription = "Open account", tint = PeachAccent)
                            }
                        }
                    }
                }
            }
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
    Surface(
        color = if (selected) PeachAccent.copy(alpha = 0.16f) else MaterialTheme.colorScheme.surfaceContainerHigh,
        shape = RoundedCornerShape(16.dp),
        modifier = modifier
            .clip(RoundedCornerShape(16.dp))
            .border(
                width = if (selected) 2.dp else 1.dp,
                color = if (selected) PeachAccent else MaterialTheme.colorScheme.outline,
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
                tint = if (selected) PeachAccent else MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.size(22.dp)
            )
            Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
            Text(subtitle, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}
