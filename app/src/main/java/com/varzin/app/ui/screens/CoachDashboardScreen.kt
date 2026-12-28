package com.varzin.app.ui.screens

import com.varzin.app.ui.i18n.lt

import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.varzin.app.data.model.*
import com.varzin.app.domain.science.AppLanguage
import com.varzin.app.ui.components.tr4
import com.varzin.app.ui.components.isRtlLanguage
import com.varzin.app.ui.i18n.localizedDateLocale
import com.varzin.app.ui.i18n.localizedGoalLabel
import com.varzin.app.ui.i18n.localizedLabel
import com.varzin.app.ui.components.CoachHeaderBar
import com.varzin.app.ui.components.ExerciseArtView
import com.varzin.app.ui.components.GymCard
import com.varzin.app.ui.components.LocalMediaImage
import com.varzin.app.ui.components.formatStorageSize
import com.varzin.app.ui.theme.PeachAccent
import com.varzin.app.ui.theme.SageFresh
import com.varzin.app.ui.theme.WaterBlue
import com.varzin.app.ui.viewmodel.GymUiState
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.UUID

@Composable
fun CoachDashboardScreen(
    state: GymUiState,
    resolveMedia: (MediaFolder, String?) -> File?,
    onOpenClients: () -> Unit,
    onOpenClientDetail: (String) -> Unit,
    onOpenPrograms: () -> Unit,
    onOpenSmartCoach: () -> Unit,
    onOpenGymHub: () -> Unit = {},
    onOpenSettings: () -> Unit,
    onLogout: () -> Unit,
    onSaveClient: (ClientRecord) -> Unit,
    onSaveProgram: (WorkoutProgram) -> Unit,
    onExportZip: () -> Unit
) {
    val lang = state.prefs.appLanguage
    val rtl = isRtlLanguage()
    val dateLocale = localizedDateLocale(lang)
    val clipboard = LocalClipboardManager.current
    var codeCopied by remember { mutableStateOf(false) }
    val coach = state.currentCoachProfile
    val activeClients = state.clients.filter { it.status == ClientStatus.ACTIVE }
    val activeAssignments = state.assignments.filter { it.status == AssignmentStatus.ACTIVE }
    val scheduledSessions = state.sessions.filter { it.session.status == SessionStatus.SCHEDULED }
    var showAddClient by remember { mutableStateOf(false) }
    var showNewProgram by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 108.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = tr4("COACH WORKSPACE", "داشبورد مربی", "لوحة المدرب", "TRAINER-BEREICH"),
                        style = MaterialTheme.typography.labelSmall,
                        color = PeachAccent,
                        letterSpacing = if (rtl) 0.sp else 1.4.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = coach?.displayName ?: state.currentAccount?.displayName ?: tr4("Coach", "مربی", "مدرب", "Trainer"),
                        style = MaterialTheme.typography.headlineMedium,
                        fontWeight = FontWeight.Bold
                    )
                    coach?.specialty?.takeIf { it.isNotBlank() }?.let {
                        Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    IconButton(onClick = onOpenSettings, modifier = Modifier.testTag("coach_settings_btn")) {
                        Icon(Icons.Rounded.Settings, contentDescription = lt("Settings"))
                    }
                    IconButton(onClick = onLogout, modifier = Modifier.testTag("coach_logout_btn")) {
                        Icon(Icons.Rounded.Logout, contentDescription = tr4("Logout", "خروج", "تسجيل الخروج", "Abmelden"))
                    }
                }
            }
        }

        // KPI Stats Grid
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                CoachStatTile(
                    value = "${activeClients.size}",
                    label = tr4("Active Clients", "شاگرد فعال", "متدرب نشط", "Aktive Klienten"),
                    tint = PeachAccent,
                    modifier = Modifier.weight(1f).clickable { onOpenClients() }
                )
                CoachStatTile(
                    value = "${state.programs.size}",
                    label = tr4("Programs", "برنامه تمرینی", "البرامج", "Programme"),
                    tint = SageFresh,
                    modifier = Modifier.weight(1f).clickable { onOpenPrograms() }
                )
                CoachStatTile(
                    value = "${activeAssignments.size}",
                    label = tr4("Assigned", "انتساب فعال", "مُعيّن", "Zugewiesen"),
                    tint = WaterBlue,
                    modifier = Modifier.weight(1f)
                )
            }
        }

        // Quick Actions Bar
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                item {
                    FilledTonalButton(
                        onClick = { showAddClient = true },
                        modifier = Modifier.defaultMinSize(minHeight = 48.dp).testTag("coach_quick_add_client")
                    ) {
                        Icon(Icons.Rounded.PersonAdd, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(tr4("Add Client", "شاگرد جدید", "إضافة متدرب", "Klient hinzufügen"))
                    }
                }
                item {
                    FilledTonalButton(
                        onClick = { showNewProgram = true },
                        modifier = Modifier.defaultMinSize(minHeight = 48.dp).testTag("coach_quick_new_program")
                    ) {
                        Icon(Icons.Rounded.PlaylistAdd, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(tr4("New Program", "برنامه جدید", "برنامج جديد", "Neues Programm"))
                    }
                }
                item {
                    FilledTonalButton(
                        onClick = onOpenSmartCoach,
                        modifier = Modifier.defaultMinSize(minHeight = 48.dp)
                    ) {
                        Icon(Icons.Rounded.Psychology, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(tr4("Science Lab", "مربی علمی", "المختبر العلمي", "Wissenschaft"))
                    }
                }
                item {
                    FilledTonalButton(
                        onClick = onOpenGymHub,
                        modifier = Modifier.defaultMinSize(minHeight = 48.dp).testTag("coach_open_gym_hub_btn")
                    ) {
                        Icon(Icons.Rounded.Groups, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(tr4("Gym Hub (${state.gymClasses.size})", "باشگاه (${state.gymClasses.size})", "النادي (${state.gymClasses.size})", "Studio (${state.gymClasses.size})"))
                    }
                }
            }
        }

        // Coach Invite Code Card (Local Linking — Barzin Feature)
        coach?.inviteCode?.takeIf { it.isNotBlank() }?.let { code ->
            item {
                GymCard(modifier = Modifier.fillMaxWidth().testTag("coach_invite_code_card")) {
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(16.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(
                                text = tr4("COACH INVITE CODE", "کد دعوت مربی", "رمز دعوة المدرب", "TRAINER-EINLADUNGSCODE"),
                                style = MaterialTheme.typography.labelSmall,
                                color = PeachAccent,
                                letterSpacing = if (rtl) 0.sp else 1.sp,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = code,
                                style = MaterialTheme.typography.headlineSmall,
                                fontWeight = FontWeight.ExtraBold,
                                letterSpacing = 1.5.sp
                            )
                            Text(
                                text = tr4(
                                    "Share this code so athletes on this device can link to you",
                                    "این کد را به ورزشکار بدهید تا به پروفایل شما متصل شود",
                                    "شارك هذا الرمز لربط المتدربين بحسابك محلياً",
                                    "Teile diesen Code, damit Sportler sich lokal verbinden können"
                                ),
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        FilledTonalButton(
                            onClick = {
                                clipboard.setText(AnnotatedString(code))
                                codeCopied = true
                            },
                            modifier = Modifier.defaultMinSize(minHeight = 48.dp).testTag("coach_copy_invite_btn")
                        ) {
                            Icon(
                                if (codeCopied) Icons.Rounded.Check else Icons.Rounded.ContentCopy,
                                contentDescription = tr4("Copy invite code", "کپی کد دعوت", "نسخ الرمز", "Code kopieren"),
                                modifier = Modifier.size(18.dp)
                            )
                            Spacer(Modifier.width(6.dp))
                            Text(if (codeCopied) tr4("Copied", "کپی شد", "تم النسخ", "Kopiert") else tr4("Copy", "کپی", "نسخ", "Kopieren"))
                        }
                    }
                }
            }
        }

        // Offline Storage & ZIP Backup Status Card
        item {
            GymCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(Icons.Rounded.FolderZip, contentDescription = null, tint = PeachAccent)
                            Text(tr4("Local Vault & Backup Status", "وضعیت ذخیره محلی و بکاپ", "حالة التخزين والنسخ الاحتياطي", "Lokaler Speicher & Backup"), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        }
                        Text(
                            formatStorageSize(state.storageUsage.totalBytes),
                            style = MaterialTheme.typography.labelLarge,
                            color = PeachAccent
                        )
                    }
                    val localizedStatus = when (state.appMeta.lastBackupStatus.trim()) {
                        "Not backed up yet", "Never", "" -> tr4("Not backed up yet", "هنوز بکاپ گرفته نشده است", "لم يتم النسخ الاحتياطي بعد", "Noch kein Backup")
                        else -> lt(state.appMeta.lastBackupStatus)
                    }
                    val lastText = state.appMeta.lastBackupAt?.let {
                        val fmt = SimpleDateFormat("MMM d, HH:mm", dateLocale).format(Date(it))
                        "$localizedStatus · $fmt"
                    } ?: localizedStatus
                    Text(
                        text = lastText,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Text(
                        text = tr4(
                            "JSON Data: ${formatStorageSize(state.storageUsage.dataBytes)} · Media: ${formatStorageSize(state.storageUsage.mediaBytes)} (${state.storageUsage.mediaFileCount} files)",
                            "داده‌ها: ${formatStorageSize(state.storageUsage.dataBytes)} · رسانه‌ها: ${formatStorageSize(state.storageUsage.mediaBytes)} (${state.storageUsage.mediaFileCount} فایل)",
                            "البيانات: ${formatStorageSize(state.storageUsage.dataBytes)} · الوسائط: ${formatStorageSize(state.storageUsage.mediaBytes)} (${state.storageUsage.mediaFileCount} ملف)",
                            "Daten: ${formatStorageSize(state.storageUsage.dataBytes)} · Medien: ${formatStorageSize(state.storageUsage.mediaBytes)} (${state.storageUsage.mediaFileCount} Dateien)"
                        ),
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = onExportZip,
                            colors = ButtonDefaults.buttonColors(containerColor = PeachAccent, contentColor = Color(0xFF0E0E0E)),
                            modifier = Modifier.weight(1f).defaultMinSize(minHeight = 48.dp).testTag("coach_dash_zip_backup")
                        ) {
                            Icon(Icons.Rounded.SaveAlt, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(6.dp))
                            Text(tr4("Backup ZIP", "بکاپ ZIP", "نسخ ZIP", "ZIP-Backup"))
                        }
                        OutlinedButton(
                            onClick = onOpenSettings,
                            modifier = Modifier.weight(1f).defaultMinSize(minHeight = 48.dp)
                        ) {
                            Text(tr4("Restore / Manage", "مدیریت و بازیابی", "إدارة واستعادة", "Verwalten"))
                        }
                    }
                }
            }
        }

        // Scheduled Client Sessions
        if (scheduledSessions.isNotEmpty()) {
            item {
                Text(
                    text = tr4("Scheduled Sessions", "جلسات زمان‌بندی‌شده", "الجلسات المجدولة", "Geplante Einheiten"),
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold
                )
            }
            items(scheduledSessions.take(4)) { full ->
                val clientName = state.clients.firstOrNull { it.id == full.session.clientId }?.displayName ?: tr4("Client", "شاگرد", "متدرب", "Klient")
                val dateTxt = full.session.scheduledFor?.let {
                    SimpleDateFormat("EEE, MMM d · HH:mm", dateLocale).format(Date(it))
                } ?: ""
                GymCard(modifier = Modifier.fillMaxWidth()) {
                    Row(
                        modifier = Modifier.padding(14.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(full.session.title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                            Text("$clientName · $dateTxt", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        Surface(color = WaterBlue.copy(alpha = 0.18f), shape = CircleShape) {
                            Text(
                                tr4("${full.exercises.size} ex", "${full.exercises.size} حرکت", "${full.exercises.size} تم.", "${full.exercises.size} Üb."),
                                color = WaterBlue,
                                style = MaterialTheme.typography.labelSmall,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                            )
                        }
                    }
                }
            }
        }

        // Clients Preview
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text(tr4("Recent Clients", "شاگردان", "أحدث المتدربين", "Aktuelle Klienten"), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                TextButton(onClick = onOpenClients) { Text(tr4("See all", "مشاهده همه", "عرض الكل", "Alle")) }
            }
        }

        if (state.clients.isEmpty()) {
            item {
                GymCard(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(20.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Icon(Icons.Rounded.Groups, contentDescription = null, modifier = Modifier.size(36.dp), tint = PeachAccent)
                        Text(tr4("No clients yet", "هنوز شاگردی ثبت نشده است", "لا يوجد متدربون بعد", "Noch keine Klienten"), fontWeight = FontWeight.Bold)
                        Button(onClick = { showAddClient = true }) { Text(tr4("Add First Client", "افزودن اولین شاگرد", "إضافة أول متدرب", "Ersten Klienten anlegen")) }
                    }
                }
            }
        } else {
            items(state.clients.take(4)) { client ->
                val activeProgCount = state.assignments.count { it.clientId == client.id && it.status == AssignmentStatus.ACTIVE }
                GymCard(
                    modifier = Modifier.fillMaxWidth(),
                    onClick = { onOpenClientDetail(client.id) }
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp),
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        LocalMediaImage(
                            file = resolveMedia(MediaFolder.CLIENTS, client.avatarMediaId),
                            contentDescription = client.displayName,
                            modifier = Modifier.size(48.dp).clip(CircleShape).border(1.dp, MaterialTheme.colorScheme.outline, CircleShape)
                        )
                        Column(modifier = Modifier.weight(1f)) {
                            Text(client.displayName, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                            Text(
                                "${localizedGoalLabel(client.goal, lang)} · " + tr4(
                                    "$activeProgCount active plan(s)",
                                    "$activeProgCount برنامه فعال",
                                    "$activeProgCount خطة نشطة",
                                    "$activeProgCount aktive Pläne"
                                ),
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        Icon(Icons.Rounded.ChevronRight, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }
    }

    if (showAddClient) {
        ClientEditorDialog(
            initial = null,
            coachId = coach?.id ?: "",
            onDismiss = { showAddClient = false },
            onSave = {
                onSaveClient(it)
                showAddClient = false
            }
        )
    }

    if (showNewProgram) {
        ProgramBuilderDialog(
            coachId = coach?.id ?: "",
            allExercises = state.exercises,
            onDismiss = { showNewProgram = false },
            onSave = {
                onSaveProgram(it)
                showNewProgram = false
            }
        )
    }
}

@Composable
fun CoachProgramsScreen(
    state: GymUiState,
    isDarkTheme: Boolean = true,
    onSelectLanguage: (AppLanguage) -> Unit = {},
    onToggleTheme: (ThemeMode) -> Unit = {},
    onLogout: () -> Unit = {},
    onSaveProgram: (WorkoutProgram) -> Unit,
    onDeleteProgram: (String) -> Unit,
    onAssignProgram: (programId: String, clientId: String, notes: String) -> Unit,
    onShareProgramPdf: (program: WorkoutProgram, client: ClientRecord?) -> Unit = { _, _ -> }
) {
    val lang = state.prefs.appLanguage
    val coach = state.currentCoachProfile
    var showBuilder by remember { mutableStateOf(false) }
    var editingProgram by remember { mutableStateOf<WorkoutProgram?>(null) }
    var assignTargetProgram by remember { mutableStateOf<WorkoutProgram?>(null) }
    var query by remember { mutableStateOf("") }

    val filtered = remember(state.programs, query, lang) {
        state.programs.filter { p ->
            query.isBlank() ||
                p.name.contains(query, ignoreCase = true) ||
                p.goal.contains(query, ignoreCase = true) ||
                localizedGoalLabel(p.goal, lang).contains(query, ignoreCase = true)
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 108.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            CoachHeaderBar(
                eyebrow = tr4("WORKOUT PLANS", "برنامه‌های تمرینی", "برامج التمرين", "TRAININGSPLÄNE"),
                title = tr4("Workouts", "برنامه تمرین", "التمارين", "Training"),
                language = lang,
                isDarkTheme = isDarkTheme,
                onSelectLanguage = onSelectLanguage,
                onToggleTheme = onToggleTheme,
                onLogout = onLogout
            )
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                OutlinedTextField(
                    value = query,
                    onValueChange = { query = it },
                    placeholder = { Text(tr4("Search workout plans...", "جستجوی برنامه تمرینی...", "ابحث عن برنامج...", "Programme suchen...")) },
                    leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
                    singleLine = true,
                    shape = CircleShape,
                    modifier = Modifier.weight(1f)
                )
                Button(
                    onClick = { editingProgram = null; showBuilder = true },
                    colors = ButtonDefaults.buttonColors(containerColor = PeachAccent, contentColor = Color(0xFF0E0E0E)),
                    shape = CircleShape,
                    modifier = Modifier.defaultMinSize(minHeight = 52.dp).testTag("create_program_btn")
                ) {
                    Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(4.dp))
                    Text(tr4("New", "جدید", "جديد", "Neu"), fontWeight = FontWeight.Bold)
                }
            }
        }

        if (filtered.isEmpty()) {
            item {
                GymCard(modifier = Modifier.fillMaxWidth()) {
                    Column(
                        modifier = Modifier.fillMaxWidth().padding(28.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Icon(Icons.Rounded.FitnessCenter, contentDescription = null, modifier = Modifier.size(40.dp), tint = PeachAccent)
                        Text(tr4("No workout programs yet", "هنوز برنامه تمرینی نساخته‌اید", "لم يتم إنشاء برامج بعد", "Noch keine Programme"), fontWeight = FontWeight.Bold)
                        Text(
                            tr4(
                                "Build a multi-day workout plan while browsing all 473 exercises.",
                                "برنامه چندروزه را با دسترسی مستقیم به بانک ۴۷۳ حرکت طراحی کنید.",
                                "أنشئ برنامجًا مع تصفح 473 تمرينًا.",
                                "Erstelle einen Plan mit allen 473 Übungen."
                            ),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Button(
                            onClick = { editingProgram = null; showBuilder = true },
                            colors = ButtonDefaults.buttonColors(containerColor = PeachAccent, contentColor = Color(0xFF0E0E0E)),
                            modifier = Modifier.defaultMinSize(minHeight = 48.dp)
                        ) {
                            Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(6.dp))
                            Text(tr4("Build First Program", "ساخت اولین برنامه", "إنشاء أول برنامج", "Erstes Programm"))
                        }
                    }
                }
            }
        } else {
            items(filtered, key = { it.id }) { prog ->
                val activeAssignments = state.assignments.filter { it.programId == prog.id && it.status == AssignmentStatus.ACTIVE }
                val primaryClient = activeAssignments.firstOrNull()?.let { a -> state.clients.firstOrNull { it.id == a.clientId } }
                val totalExercises = prog.days.sumOf { it.exercises.size }

                GymCard(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.Top) {
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Text(prog.name, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                    Surface(color = PeachAccent.copy(alpha = 0.16f), shape = CircleShape) {
                                        Text(
                                            localizedGoalLabel(prog.goal, lang),
                                            color = PeachAccent,
                                            style = MaterialTheme.typography.labelSmall,
                                            fontWeight = FontWeight.Bold,
                                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                        )
                                    }
                                    if (primaryClient != null) {
                                        Surface(color = WaterBlue.copy(alpha = 0.16f), shape = CircleShape) {
                                            Text(
                                                if (activeAssignments.size > 1) "${primaryClient.displayName} +${activeAssignments.size - 1}" else primaryClient.displayName,
                                                color = WaterBlue,
                                                style = MaterialTheme.typography.labelSmall,
                                                fontWeight = FontWeight.Bold,
                                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                            )
                                        }
                                    }
                                }
                                Text(
                                    tr4(
                                        "${prog.weeksCount}w · ${prog.days.size} day(s) · $totalExercises exercise(s)",
                                        "${prog.weeksCount} هفته · ${prog.days.size} روز · $totalExercises حرکت",
                                        "${prog.weeksCount} أ · ${prog.days.size} أيام · $totalExercises تمرين",
                                        "${prog.weeksCount}W · ${prog.days.size} Tage · $totalExercises Üb."
                                    ),
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            Row {
                                IconButton(
                                    onClick = { editingProgram = prog; showBuilder = true },
                                    modifier = Modifier.testTag("edit_program_btn_${prog.id}")
                                ) {
                                    Icon(Icons.Rounded.Edit, contentDescription = tr4("Edit program", "ویرایش برنامه", "تعديل البرنامج", "Bearbeiten"))
                                }
                                IconButton(
                                    onClick = { onDeleteProgram(prog.id) },
                                    modifier = Modifier.testTag("delete_program_btn_${prog.id}")
                                ) {
                                    Icon(Icons.Rounded.DeleteOutline, contentDescription = tr4("Delete program", "حذف برنامه", "حذف البرنامج", "Löschen"), tint = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                            }
                        }

                        prog.days.forEach { day ->
                            Surface(
                                color = MaterialTheme.colorScheme.surfaceContainerHigh,
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                                    Text(
                                        tr4("Day ${day.dayNumber}: ${day.title}", "روز ${day.dayNumber}: ${day.title}", "اليوم ${day.dayNumber}: ${day.title}", "Tag ${day.dayNumber}: ${day.title}"),
                                        style = MaterialTheme.typography.labelLarge,
                                        fontWeight = FontWeight.Bold
                                    )
                                    day.exercises.take(4).forEach { ex ->
                                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                            ExerciseArtView(slug = ex.exerciseSlug, animate = false, modifier = Modifier.size(28.dp))
                                            Text(
                                                "${ex.exerciseName} · ${ex.sets.size}×${ex.sets.firstOrNull()?.targetReps ?: 10}",
                                                style = MaterialTheme.typography.bodySmall,
                                                modifier = Modifier.weight(1f)
                                            )
                                        }
                                    }
                                    if (day.exercises.size > 4) {
                                        Text(
                                            tr4("+${day.exercises.size - 4} more exercises", "+${day.exercises.size - 4} حرکت دیگر", "+${day.exercises.size - 4} تمارين", "+${day.exercises.size - 4} weitere"),
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                            }
                        }

                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            OutlinedButton(
                                onClick = { assignTargetProgram = prog },
                                shape = CircleShape,
                                modifier = Modifier.weight(1f).defaultMinSize(minHeight = 48.dp)
                            ) {
                                Icon(Icons.Rounded.PersonAddAlt, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(6.dp))
                                Text(tr4("Assign", "انتساب", "تعيين", "Zuweisen"))
                            }
                            Button(
                                onClick = { onShareProgramPdf(prog, primaryClient) },
                                colors = ButtonDefaults.buttonColors(containerColor = PeachAccent, contentColor = Color(0xFF0E0E0E)),
                                shape = CircleShape,
                                modifier = Modifier.weight(1f).defaultMinSize(minHeight = 48.dp).testTag("share_program_pdf_btn_${prog.id}")
                            ) {
                                Icon(Icons.Rounded.PictureAsPdf, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(6.dp))
                                Text(tr4("Send PDF", "ارسال PDF", "إرسال PDF", "PDF senden"), fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }
        }
    }

    if (showBuilder) {
        CoachWorkoutBuilderDialog(
            coachId = coach?.id ?: "",
            initialProgram = editingProgram,
            clients = state.clients,
            allExercises = state.exercises,
            onDismiss = { showBuilder = false; editingProgram = null },
            onSave = { saved, clientId ->
                onSaveProgram(saved)
                if (!clientId.isNullOrBlank()) {
                    onAssignProgram(saved.id, clientId, "")
                }
                showBuilder = false
                editingProgram = null
            }
        )
    }

    assignTargetProgram?.let { prog ->
        var selectedClientId by remember { mutableStateOf(state.clients.firstOrNull()?.id ?: "") }
        var notes by remember { mutableStateOf("") }
        AlertDialog(
            onDismissRequest = { assignTargetProgram = null },
            title = { Text(tr4("Assign ${prog.name}", "انتساب ${prog.name}", "تعيين ${prog.name}", "${prog.name} zuweisen")) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    if (state.clients.isEmpty()) {
                        Text(tr4("Create a client first in the Clients tab.", "ابتدا یک شاگرد در بخش شاگردان ثبت کنید.", "أضف متدربًا أولًا.", "Zuerst einen Klienten anlegen."))
                    } else {
                        Text(tr4("Select Client", "انتخاب شاگرد", "اختر المتدرب", "Klient wählen"), style = MaterialTheme.typography.labelLarge)
                        state.clients.forEach { cli ->
                            Row(
                                modifier = Modifier.fillMaxWidth().clickable { selectedClientId = cli.id }.padding(vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                RadioButton(selected = selectedClientId == cli.id, onClick = { selectedClientId = cli.id })
                                Text("${cli.displayName} (${localizedGoalLabel(cli.goal, lang)})")
                            }
                        }
                        OutlinedTextField(
                            value = notes,
                            onValueChange = { notes = it },
                            label = { Text(tr4("Coaching Notes (optional)", "یادداشت مربی (اختیاری)", "ملاحظات (اختياري)", "Hinweise")) },
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
            },
            confirmButton = {
                Button(
                    enabled = selectedClientId.isNotBlank(),
                    onClick = {
                        onAssignProgram(prog.id, selectedClientId, notes)
                        assignTargetProgram = null
                    }
                ) { Text(tr4("Assign", "انتساب", "تعيين", "Zuweisen")) }
            },
            dismissButton = {
                TextButton(onClick = { assignTargetProgram = null }) { Text(tr4("Cancel", "انصراف", "إلغاء", "Abbrechen")) }
            }
        )
    }
}

@Composable
private fun CoachStatTile(value: String, label: String, tint: Color, modifier: Modifier = Modifier) {
    GymCard(modifier = modifier) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(value, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.ExtraBold, color = tint)
            Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
fun ProgramBuilderDialog(
    coachId: String,
    allExercises: List<ExerciseDefinition>,
    onDismiss: () -> Unit,
    onSave: (WorkoutProgram) -> Unit
) {
    val lang = com.varzin.app.ui.components.LocalAppLanguage.current
    val defaultDayTitle = tr4("Day 1 — Full Body", "روز ۱ — تمام بدن", "اليوم 1 — كامل الجسم", "Tag 1 — Ganzkörper")
    var name by remember { mutableStateOf("") }
    var desc by remember { mutableStateOf("") }
    var goal by remember { mutableStateOf("HYPERTROPHY") }
    var weeks by remember { mutableStateOf("4") }
    var dayTitle by remember { mutableStateOf(defaultDayTitle) }
    var query by remember { mutableStateOf("") }
    val pickedSlugs = remember { mutableStateListOf<String>() }

    val filtered = remember(allExercises, query, lang) {
        allExercises.filter {
            query.isBlank() ||
                it.name.contains(query, ignoreCase = true) ||
                it.primaryMuscle.label.contains(query, ignoreCase = true) ||
                it.primaryMuscle.localizedLabel(lang).contains(query, ignoreCase = true)
        }.take(25)
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(lt("New Workout Program")) },
        text = {
            Column(modifier = Modifier.heightIn(max = 460.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text(lt("Program Name")) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(value = desc, onValueChange = { desc = it }, label = { Text(lt("Description")) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = goal, onValueChange = { goal = it }, label = { Text(lt("Goal")) }, singleLine = true, modifier = Modifier.weight(1f))
                    OutlinedTextField(value = weeks, onValueChange = { weeks = it.filter(Char::isDigit) }, label = { Text(lt("Weeks")) }, singleLine = true, modifier = Modifier.width(90.dp))
                }
                OutlinedTextField(value = dayTitle, onValueChange = { dayTitle = it }, label = { Text(lt("Day 1 Title")) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(
                    value = query,
                    onValueChange = { query = it },
                    label = {
                        Text(
                            tr4(
                                "Pick Exercises (${pickedSlugs.size} selected)",
                                "انتخاب حرکات (${pickedSlugs.size} انتخاب شده)",
                                "اختر التمارين (${pickedSlugs.size} مختار)",
                                "Übungen wählen (${pickedSlugs.size} ausgewählt)"
                            )
                        )
                    },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                LazyColumn(modifier = Modifier.height(160.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    items(filtered, key = { it.slug }) { ex ->
                        val selected = pickedSlugs.contains(ex.slug)
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .clickable {
                                    if (selected) pickedSlugs.remove(ex.slug) else pickedSlugs.add(ex.slug)
                                }
                                .padding(horizontal = 8.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(ex.name, style = MaterialTheme.typography.bodySmall, modifier = Modifier.weight(1f))
                            Checkbox(checked = selected, onCheckedChange = {
                                if (selected) pickedSlugs.remove(ex.slug) else pickedSlugs.add(ex.slug)
                            })
                        }
                    }
                }
            }
        },
        confirmButton = {
            Button(
                enabled = name.isNotBlank() && pickedSlugs.isNotEmpty(),
                onClick = {
                    val now = System.currentTimeMillis()
                    val progId = "prog_${UUID.randomUUID().toString().take(10)}"
                    val dayId = "day_${UUID.randomUUID().toString().take(10)}"
                    val bySlug = allExercises.associateBy { it.slug }
                    val items = pickedSlugs.mapIndexed { idx, slug ->
                        val exId = "wex_${UUID.randomUUID().toString().take(8)}"
                        WorkoutExerciseItem(
                            id = exId,
                            dayId = dayId,
                            exerciseSlug = slug,
                            exerciseName = bySlug[slug]?.name ?: slug,
                            orderIndex = idx,
                            restSeconds = 90,
                            sets = (1..3).map { s ->
                                ExerciseSetTarget("set_${UUID.randomUUID().toString().take(8)}", exId, s, "NORMAL", 10, 20.0, null, now, now)
                            },
                            createdAt = now,
                            updatedAt = now
                        )
                    }
                    onSave(
                        WorkoutProgram(
                            id = progId,
                            coachId = coachId,
                            name = name.trim(),
                            description = desc.trim(),
                            goal = goal.trim().uppercase().ifBlank { "HYPERTROPHY" },
                            weeksCount = weeks.toIntOrNull()?.coerceIn(1, 52) ?: 4,
                            days = listOf(
                                WorkoutDay(
                                    id = dayId,
                                    programId = progId,
                                    dayNumber = 1,
                                    title = dayTitle.trim().ifBlank { "Day 1" },
                                    exercises = items,
                                    createdAt = now,
                                    updatedAt = now
                                )
                            ),
                            createdAt = now,
                            updatedAt = now
                        )
                    )
                }
            ) { Text(lt("Save Program")) }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text(lt("Cancel")) } }
    )
}
