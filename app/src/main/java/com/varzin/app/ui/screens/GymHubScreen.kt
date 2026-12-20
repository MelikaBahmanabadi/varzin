package com.varzin.app.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.varzin.app.data.model.AccountRole
import com.varzin.app.data.model.GymClassRecord
import com.varzin.app.data.model.GymClassStatus
import com.varzin.app.ui.components.BilingualScope
import com.varzin.app.ui.components.CircleBackBtn
import com.varzin.app.ui.components.GymCard
import com.varzin.app.ui.components.tr4
import com.varzin.app.ui.theme.AmberWarm
import com.varzin.app.ui.theme.CoralFatigued
import com.varzin.app.ui.theme.PeachAccent
import com.varzin.app.ui.theme.SageFresh
import com.varzin.app.ui.theme.WaterBlue
import com.varzin.app.ui.viewmodel.GymUiState
import java.util.UUID

@Composable
fun GymHubScreen(
    state: GymUiState,
    onBack: () -> Unit,
    onSaveClass: (GymClassRecord) -> Unit,
    onToggleEnroll: (String) -> Unit,
    onUpdateStatus: (String, GymClassStatus) -> Unit,
    onDeleteClass: (String) -> Unit
) {
    BackHandler(onBack = onBack)

    val isCoach = state.currentAccount?.role == AccountRole.COACH
    val myAccountId = state.currentAccount?.id.orEmpty()
    var showCreateDialog by remember { mutableStateOf(false) }

    BilingualScope(language = state.prefs.appLanguage) {
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 48.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        CircleBackBtn(onClick = onBack)
                        Column {
                            Text(
                                text = tr4("GYM HUB", "باشگاه گروهی", "مركز النادي", "STUDIO-HUB"),
                                style = MaterialTheme.typography.labelSmall,
                                color = PeachAccent,
                                letterSpacing = if (com.varzin.app.ui.components.isRtlLanguage()) 0.sp else 1.2.sp,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = tr4("Group Classes", "کلاس‌های گروهی", "الحصص الجماعية", "Gruppenkurse"),
                                style = MaterialTheme.typography.headlineMedium,
                                fontWeight = FontWeight.ExtraBold
                            )
                        }
                    }
                    if (isCoach) {
                        Button(
                            onClick = { showCreateDialog = true },
                            colors = ButtonDefaults.buttonColors(containerColor = PeachAccent, contentColor = Color(0xFF0E0E0E)),
                            modifier = Modifier
                                .defaultMinSize(minHeight = 48.dp)
                                .testTag("gym_hub_create_class_btn")
                        ) {
                            Icon(Icons.Rounded.Add, contentDescription = tr4("Create class", "ساخت کلاس", "إنشاء حصة", "Kurs erstellen"), modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(4.dp))
                            Text(tr4("New", "جدید", "جديد", "Neu"))
                        }
                    }
                }
            }

            item {
                val activeCount = state.gymClasses.count { it.status == GymClassStatus.IN_PROGRESS }
                val enrolledCount = state.gymClasses.count { myAccountId in it.enrolledAccountIds }
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    GymCard(modifier = Modifier.weight(1f)) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text("${state.gymClasses.size}", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.ExtraBold, color = PeachAccent)
                            Text(tr4("Total Classes", "کل کلاس‌ها", "إجمالي الحصص", "Kurse gesamt"), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                    GymCard(modifier = Modifier.weight(1f)) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text("$activeCount", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.ExtraBold, color = SageFresh)
                            Text(tr4("Live Now", "در حال برگزاری", "مباشر الآن", "Läuft gerade"), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                    GymCard(modifier = Modifier.weight(1f)) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text("$enrolledCount", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.ExtraBold, color = WaterBlue)
                            Text(tr4("My Spots", "ثبت‌نام من", "حجوزاتي", "Meine Plätze"), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }
            }

            if (state.gymClasses.isEmpty()) {
                item {
                    GymCard(modifier = Modifier.fillMaxWidth()) {
                        Column(
                            modifier = Modifier.fillMaxWidth().padding(24.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Icon(Icons.Rounded.Groups, contentDescription = null, tint = PeachAccent, modifier = Modifier.size(40.dp))
                            Text(
                                tr4("No studio classes yet", "هنوز کلاسی تعریف نشده است", "لا توجد حصص بعد", "Noch keine Kurse vorhanden"),
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                tr4(
                                    "Coaches can create group sessions with capacity limits stored 100% locally.",
                                    "مربیان می‌توانند جلسات گروهی با ظرفیت مشخص را به‌صورت کاملاً آفلاین ایجاد کنند.",
                                    "يمكن للمدربين إنشاء حصص جماعية بسعة محددة محلياً بالكامل.",
                                    "Trainer können Gruppenkurse mit Kapazität lokal anlegen."
                                ),
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            if (isCoach) {
                                Button(
                                    onClick = { showCreateDialog = true },
                                    modifier = Modifier.defaultMinSize(minHeight = 48.dp)
                                ) {
                                    Text(tr4("Create First Class", "ایجاد اولین کلاس", "إنشاء أول حصة", "Ersten Kurs erstellen"))
                                }
                            }
                        }
                    }
                }
            } else {
                items(state.gymClasses, key = { it.id }) { cls ->
                    val isEnrolled = myAccountId in cls.enrolledAccountIds
                    val isFull = cls.enrolledAccountIds.size >= cls.capacity && !isEnrolled
                    val statusTint = when (cls.status) {
                        GymClassStatus.SCHEDULED -> WaterBlue
                        GymClassStatus.IN_PROGRESS -> SageFresh
                        GymClassStatus.COMPLETED -> AmberWarm
                    }
                    val statusLabel = when (cls.status) {
                        GymClassStatus.SCHEDULED -> tr4("SCHEDULED", "زمان‌بندی‌شده", "مجدول", "GEPLANT")
                        GymClassStatus.IN_PROGRESS -> tr4("LIVE", "در حال اجرا", "جاري", "AKTIV")
                        GymClassStatus.COMPLETED -> tr4("COMPLETED", "تکمیل‌شده", "مكتمل", "BEENDET")
                    }
                    val fillFraction = (cls.enrolledAccountIds.size.toFloat() / cls.capacity.coerceAtLeast(1)).coerceIn(0f, 1f)

                    GymCard(modifier = Modifier.fillMaxWidth().testTag("gym_class_card_${cls.id}")) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.Top
                            ) {
                                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                    Text(cls.title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                    Text(
                                        "${cls.zone} · ${cls.scheduleText}",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                    Text(
                                        tr4("Coach: ${cls.coachName}", "مربی: ${cls.coachName}", "المدرب: ${cls.coachName}", "Trainer: ${cls.coachName}"),
                                        style = MaterialTheme.typography.labelSmall,
                                        color = PeachAccent
                                    )
                                }
                                Surface(color = statusTint.copy(alpha = 0.18f), shape = CircleShape) {
                                    Text(
                                        statusLabel,
                                        color = statusTint,
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.Bold,
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                                    )
                                }
                            }

                            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                    Text(
                                        tr4("Capacity", "ظرفیت", "السعة", "Auslastung"),
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                    Text(
                                        "${cls.enrolledAccountIds.size} / ${cls.capacity}",
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.Bold,
                                        color = if (fillFraction >= 1f) CoralFatigued else MaterialTheme.colorScheme.onSurface
                                    )
                                }
                                LinearProgressIndicator(
                                    progress = { fillFraction },
                                    color = if (fillFraction >= 1f) CoralFatigued else statusTint,
                                    trackColor = MaterialTheme.colorScheme.surfaceContainerHigh,
                                    modifier = Modifier.fillMaxWidth().height(6.dp).clip(CircleShape)
                                )
                            }

                            if (isCoach) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    when (cls.status) {
                                        GymClassStatus.SCHEDULED -> {
                                            Button(
                                                onClick = { onUpdateStatus(cls.id, GymClassStatus.IN_PROGRESS) },
                                                colors = ButtonDefaults.buttonColors(containerColor = SageFresh, contentColor = Color(0xFF0E0E0E)),
                                                modifier = Modifier.weight(1f).defaultMinSize(minHeight = 48.dp).testTag("gym_class_start_${cls.id}")
                                            ) {
                                                Icon(Icons.Rounded.PlayArrow, contentDescription = null, modifier = Modifier.size(18.dp))
                                                Spacer(Modifier.width(4.dp))
                                                Text(tr4("Start Class", "شروع کلاس", "بدء الحصة", "Starten"))
                                            }
                                        }
                                        GymClassStatus.IN_PROGRESS -> {
                                            Button(
                                                onClick = { onUpdateStatus(cls.id, GymClassStatus.COMPLETED) },
                                                colors = ButtonDefaults.buttonColors(containerColor = AmberWarm, contentColor = Color(0xFF0E0E0E)),
                                                modifier = Modifier.weight(1f).defaultMinSize(minHeight = 48.dp).testTag("gym_class_complete_${cls.id}")
                                            ) {
                                                Icon(Icons.Rounded.Check, contentDescription = null, modifier = Modifier.size(18.dp))
                                                Spacer(Modifier.width(4.dp))
                                                Text(tr4("Complete", "پایان کلاس", "إنهاء الحصة", "Abschließen"))
                                            }
                                        }
                                        GymClassStatus.COMPLETED -> {
                                            OutlinedButton(
                                                onClick = { onUpdateStatus(cls.id, GymClassStatus.SCHEDULED) },
                                                modifier = Modifier.weight(1f).defaultMinSize(minHeight = 48.dp)
                                            ) {
                                                Text(tr4("Reopen", "بازگشایی", "إعادة فتح", "Neu öffnen"))
                                            }
                                        }
                                    }
                                    IconButton(
                                        onClick = { onDeleteClass(cls.id) },
                                        modifier = Modifier.testTag("gym_class_delete_${cls.id}")
                                    ) {
                                        Icon(
                                            Icons.Rounded.DeleteOutline,
                                            contentDescription = tr4("Delete class", "حذف کلاس", "حذف الحصة", "Kurs löschen"),
                                            tint = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                            } else {
                                if (cls.status != GymClassStatus.COMPLETED) {
                                    if (isEnrolled) {
                                        OutlinedButton(
                                            onClick = { onToggleEnroll(cls.id) },
                                            modifier = Modifier.fillMaxWidth().defaultMinSize(minHeight = 48.dp).testTag("gym_class_leave_${cls.id}")
                                        ) {
                                            Icon(Icons.Rounded.EventBusy, contentDescription = null, modifier = Modifier.size(18.dp))
                                            Spacer(Modifier.width(6.dp))
                                            Text(tr4("Leave Class", "انصراف از کلاس", "إلغاء الحجز", "Abmelden"))
                                        }
                                    } else {
                                        Button(
                                            enabled = !isFull,
                                            onClick = { onToggleEnroll(cls.id) },
                                            colors = ButtonDefaults.buttonColors(containerColor = PeachAccent, contentColor = Color(0xFF0E0E0E)),
                                            modifier = Modifier.fillMaxWidth().defaultMinSize(minHeight = 48.dp).testTag("gym_class_enroll_${cls.id}")
                                        ) {
                                            Icon(Icons.Rounded.EventAvailable, contentDescription = null, modifier = Modifier.size(18.dp))
                                            Spacer(Modifier.width(6.dp))
                                            Text(
                                                if (isFull) tr4("Class Full", "ظرفیت تکمیل است", "الحصة ممتلئة", "Ausgebucht")
                                                else tr4("Enroll Spot", "ثبت‌نام در کلاس", "حجز مقعد", "Anmelden")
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

        if (showCreateDialog) {
            var title by remember { mutableStateOf("") }
            var zone by remember { mutableStateOf("Studio A") }
            var schedule by remember { mutableStateOf("Mon & Wed · 18:00") }
            var capacityStr by remember { mutableStateOf("16") }

            AlertDialog(
                onDismissRequest = { showCreateDialog = false },
                title = { Text(tr4("New Group Class", "ایجاد کلاس گروهی", "حصة جماعية جديدة", "Neuer Gruppenkurs")) },
                text = {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = title,
                            onValueChange = { title = it },
                            label = { Text(tr4("Class Title", "عنوان کلاس", "اسم الحصة", "Kurstitel")) },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth().testTag("gym_class_title_input")
                        )
                        OutlinedTextField(
                            value = zone,
                            onValueChange = { zone = it },
                            label = { Text(tr4("Zone / Room", "سالن / فضا", "القاعة", "Raum / Zone")) },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                        OutlinedTextField(
                            value = schedule,
                            onValueChange = { schedule = it },
                            label = { Text(tr4("Schedule", "زمان‌بندی", "الموعد", "Zeitplan")) },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                        OutlinedTextField(
                            value = capacityStr,
                            onValueChange = { capacityStr = it.filter(Char::isDigit) },
                            label = { Text(tr4("Capacity", "ظرفیت", "السعة", "Kapazität")) },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                },
                confirmButton = {
                    Button(
                        enabled = title.isNotBlank(),
                        onClick = {
                            val now = System.currentTimeMillis()
                            val coach = state.currentCoachProfile
                            onSaveClass(
                                GymClassRecord(
                                    id = "cls_${UUID.randomUUID().toString().take(8)}",
                                    coachId = coach?.id ?: state.currentAccount?.id.orEmpty(),
                                    coachName = coach?.displayName ?: state.currentAccount?.displayName ?: "Coach",
                                    title = title.trim(),
                                    zone = zone.trim().ifBlank { "Main Floor" },
                                    scheduleText = schedule.trim().ifBlank { "TBD" },
                                    capacity = (capacityStr.toIntOrNull() ?: 16).coerceIn(1, 200),
                                    status = GymClassStatus.SCHEDULED,
                                    createdAt = now,
                                    updatedAt = now
                                )
                            )
                            showCreateDialog = false
                        },
                        modifier = Modifier.testTag("gym_class_save_btn")
                    ) {
                        Text(tr4("Save", "ذخیره", "حفظ", "Speichern"))
                    }
                },
                dismissButton = {
                    TextButton(onClick = { showCreateDialog = false }) {
                        Text(tr4("Cancel", "انصراف", "إلغاء", "Abbrechen"))
                    }
                }
            )
        }
    }
}
