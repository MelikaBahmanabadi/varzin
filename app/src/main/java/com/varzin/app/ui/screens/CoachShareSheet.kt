package com.varzin.app.ui.screens

import androidx.compose.foundation.BorderStroke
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.varzin.app.data.model.ClientRecord
import com.varzin.app.data.model.CoachProfile
import com.varzin.app.data.model.DietPlan
import com.varzin.app.data.model.WorkoutProgram
import com.varzin.app.domain.science.AppLanguage
import com.varzin.app.ui.components.tr4
import com.varzin.app.ui.theme.PeachAccent
import com.varzin.app.ui.theme.SageFresh
import com.varzin.app.ui.theme.WaterBlue
import com.varzin.app.util.PlanExportScope
import com.varzin.app.util.PlanPdfExporter

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CoachSharePlanSheet(
    client: ClientRecord,
    coach: CoachProfile?,
    coachFallbackName: String,
    workout: WorkoutProgram?,
    diet: DietPlan?,
    language: AppLanguage,
    initialScope: PlanExportScope = when {
        workout != null && diet != null -> PlanExportScope.BOTH
        workout != null -> PlanExportScope.WORKOUT
        else -> PlanExportScope.DIET
    },
    onSaveClientPhone: (ClientRecord) -> Unit,
    onStatusMessage: (String) -> Unit,
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    var phone by remember(client.id) { mutableStateOf(client.phone) }
    var scope by remember(initialScope) { mutableStateOf(initialScope) }
    val coachName = coach?.displayName?.ifBlank { coachFallbackName } ?: coachFallbackName

    fun persistPhoneIfChanged(): ClientRecord {
        val clean = phone.trim()
        return if (clean != client.phone) {
            val updated = client.copy(phone = clean)
            onSaveClientPhone(updated)
            updated
        } else client
    }

    val noPlanMsg = tr4("No plan attached to export yet", "برنامه‌ای برای ارسال انتخاب نشده است", "لا توجد خطة للإرسال", "Kein Plan zum Exportieren")
    val copiedMsg = tr4("Plan summary copied", "متن برنامه کپی شد", "تم نسخ ملخص الخطة", "Plan-Text kopiert")
    val sendPdfTitle = tr4("Send Plan PDF", "ارسال فایل PDF برنامه", "إرسال ملف PDF للخطة", "Plan-PDF senden")
    val readyMsg = tr4("PDF ready to send", "فایل PDF آماده ارسال شد", "ملف PDF جاهز للإرسال", "PDF bereit zum Senden")
    val errorMsg = tr4("Could not generate PDF", "خطا در ساخت فایل PDF", "تعذر إنشاء ملف PDF", "PDF konnte nicht erstellt werden")

    fun export(mode: String) {
        val targetClient = persistPhoneIfChanged()
        val chosenWorkout = if (scope == PlanExportScope.DIET) null else workout
        val chosenDiet = if (scope == PlanExportScope.WORKOUT) null else diet
        if (chosenWorkout == null && chosenDiet == null) {
            onStatusMessage(noPlanMsg)
            return
        }
        val summary = PlanPdfExporter.buildShareSummary(language, coachName, targetClient, chosenWorkout, chosenDiet, scope)
        if (mode == "copy") {
            PlanPdfExporter.copySummary(context, summary)
            onStatusMessage(copiedMsg)
            onDismiss()
            return
        }
        runCatching {
            val pdf = PlanPdfExporter.generatePdf(context, language, coach, coachFallbackName, targetClient, chosenWorkout, chosenDiet, scope)
            when (mode) {
                "whatsapp" -> PlanPdfExporter.shareToWhatsApp(context, pdf, targetClient.phone, summary)
                "telegram" -> PlanPdfExporter.shareToTelegram(context, pdf, summary)
                else -> PlanPdfExporter.sharePdfSystem(context, pdf, summary, sendPdfTitle)
            }
            onStatusMessage(readyMsg)
            onDismiss()
        }.onFailure {
            onStatusMessage(errorMsg)
        }
    }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        containerColor = MaterialTheme.colorScheme.surfaceContainerLow
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 8.dp)
                .padding(bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        tr4("SEND PLAN AS PDF", "ارسال برنامه به صورت PDF", "إرسال الخطة كـ PDF", "PLAN ALS PDF SENDEN"),
                        style = MaterialTheme.typography.labelSmall,
                        color = PeachAccent,
                        fontWeight = FontWeight.Bold
                    )
                    Text(client.displayName, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                }
                IconButton(onClick = onDismiss) {
                    Icon(Icons.Rounded.Close, contentDescription = tr4("Close", "بستن", "إغلاق", "Schließen"))
                }
            }

            // Scope chips: Both / Workout / Diet
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                val hasW = workout != null
                val hasD = diet != null
                FilterChip(
                    selected = scope == PlanExportScope.BOTH,
                    onClick = { scope = PlanExportScope.BOTH },
                    enabled = hasW && hasD,
                    label = { Text(tr4("Both", "هر دو", "كلاهما", "Beide")) },
                    modifier = Modifier.weight(1f)
                )
                FilterChip(
                    selected = scope == PlanExportScope.WORKOUT,
                    onClick = { scope = PlanExportScope.WORKOUT },
                    enabled = hasW,
                    label = { Text(tr4("Workout", "تمرین", "تمرين", "Training")) },
                    modifier = Modifier.weight(1f)
                )
                FilterChip(
                    selected = scope == PlanExportScope.DIET,
                    onClick = { scope = PlanExportScope.DIET },
                    enabled = hasD,
                    label = { Text(tr4("Diet", "رژیم", "تغذية", "Diät")) },
                    modifier = Modifier.weight(1f)
                )
            }

            // Preview card
            Surface(
                color = MaterialTheme.colorScheme.surfaceContainerHigh,
                shape = RoundedCornerShape(14.dp),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    if (scope != PlanExportScope.DIET) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(Icons.Rounded.FitnessCenter, contentDescription = null, tint = PeachAccent, modifier = Modifier.size(18.dp))
                            Text(
                                workout?.let { "${it.name} (${it.days.size} ${tr4("days", "روز", "أيام", "Tage")})" }
                                    ?: tr4("No workout assigned", "برنامه تمرینی ندارد", "لا يوجد برنامج تمرين", "Kein Trainingsplan"),
                                style = MaterialTheme.typography.bodyMedium,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                    }
                    if (scope != PlanExportScope.WORKOUT) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(Icons.Rounded.Restaurant, contentDescription = null, tint = SageFresh, modifier = Modifier.size(18.dp))
                            Text(
                                diet?.let { "${it.title} (${it.targetCalories} kcal)" }
                                    ?: tr4("No diet plan assigned", "رژیم غذایی ندارد", "لا يوجد نظام غذائي", "Kein Ernährungsplan"),
                                style = MaterialTheme.typography.bodyMedium,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                    }
                }
            }

            // Client Phone Number Input
            OutlinedTextField(
                value = phone,
                onValueChange = { phone = it },
                label = {
                    Text(
                        tr4(
                            "Client Phone Number (for WhatsApp)",
                            "شماره تلفن شاگرد (برای ارسال در واتس‌اپ)",
                            "رقم هاتف المتدرب (لواتساب)",
                            "Telefonnummer des Klienten"
                        )
                    )
                },
                placeholder = { Text("+98 912 000 0000") },
                leadingIcon = { Icon(Icons.Rounded.Phone, contentDescription = null) },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth().testTag("share_phone_input")
            )

            // Share Actions
            Button(
                onClick = { export("whatsapp") },
                enabled = (scope == PlanExportScope.DIET && diet != null) || (scope == PlanExportScope.WORKOUT && workout != null) || (scope == PlanExportScope.BOTH && (workout != null || diet != null)),
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF25D366), contentColor = Color(0xFF062010)),
                shape = CircleShape,
                modifier = Modifier.fillMaxWidth().defaultMinSize(minHeight = 52.dp).testTag("share_whatsapp_btn")
            ) {
                Icon(Icons.Rounded.Chat, contentDescription = null, modifier = Modifier.size(20.dp))
                Spacer(Modifier.width(8.dp))
                Text(tr4("Send PDF on WhatsApp", "ارسال PDF در واتس‌اپ", "إرسال PDF عبر واتساب", "PDF per WhatsApp senden"), fontWeight = FontWeight.Bold)
            }

            Button(
                onClick = { export("telegram") },
                enabled = (scope == PlanExportScope.DIET && diet != null) || (scope == PlanExportScope.WORKOUT && workout != null) || (scope == PlanExportScope.BOTH && (workout != null || diet != null)),
                colors = ButtonDefaults.buttonColors(containerColor = WaterBlue, contentColor = Color(0xFF04141F)),
                shape = CircleShape,
                modifier = Modifier.fillMaxWidth().defaultMinSize(minHeight = 52.dp).testTag("share_telegram_btn")
            ) {
                Icon(Icons.Rounded.Send, contentDescription = null, modifier = Modifier.size(20.dp))
                Spacer(Modifier.width(8.dp))
                Text(tr4("Send PDF on Telegram", "ارسال PDF در تلگرام", "إرسال PDF عبر تيليجرام", "PDF per Telegram senden"), fontWeight = FontWeight.Bold)
            }

            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                FilledTonalButton(
                    onClick = { export("system") },
                    enabled = workout != null || diet != null,
                    shape = CircleShape,
                    modifier = Modifier.weight(1f).defaultMinSize(minHeight = 48.dp).testTag("share_pdf_system_btn")
                ) {
                    Icon(Icons.Rounded.PictureAsPdf, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(6.dp))
                    Text(tr4("Other Apps", "سایر برنامه‌ها", "تطبيقات أخرى", "Teilen"))
                }
                OutlinedButton(
                    onClick = { export("copy") },
                    enabled = workout != null || diet != null,
                    shape = CircleShape,
                    modifier = Modifier.weight(1f).defaultMinSize(minHeight = 48.dp).testTag("share_copy_text_btn")
                ) {
                    Icon(Icons.Rounded.ContentCopy, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(6.dp))
                    Text(tr4("Copy Text", "کپی متن", "نسخ النص", "Kopieren"))
                }
            }
        }
    }
}
