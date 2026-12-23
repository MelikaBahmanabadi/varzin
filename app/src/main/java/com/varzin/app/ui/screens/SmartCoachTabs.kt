package com.varzin.app.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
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
import com.varzin.app.data.preferences.UserPreferences
import com.varzin.app.domain.nutrition.*
import com.varzin.app.domain.science.*
import com.varzin.app.domain.training.*
import com.varzin.app.ui.components.*
import com.varzin.app.ui.theme.*
import com.varzin.app.ui.viewmodel.SmartCoachState
import java.util.Locale
import kotlin.math.roundToInt

@Composable
fun CoachAssessmentsTab(
    coach: SmartCoachState,
    onLogAssessment: (FitnessTestType, Double, Double?, String) -> Unit,
    onDeleteAssessment: (Long) -> Unit
) {
    val fa = isPersian()
    var selectedCategory by remember { mutableStateOf<AssessmentCategory?>(null) }
    var selectedTest by remember { mutableStateOf(FitnessTestType.PUSH_UPS_MAX) }
    var primaryInput by remember { mutableStateOf("") }
    var secondaryInput by remember { mutableStateOf("") }
    var notesInput by remember { mutableStateOf("") }

    val tests = remember(selectedCategory) {
        if (selectedCategory == null) FitnessTestType.entries
        else FitnessTestType.entries.filter { it.category == selectedCategory }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 48.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                item {
                    FilterChip(
                        selected = selectedCategory == null,
                        onClick = { selectedCategory = null },
                        label = { Text(tr4("All Tests", "همه آزمون‌ها", "جميع الاختبارات", "Alle Tests")) }
                    )
                }
                items(AssessmentCategory.entries) { cat ->
                    FilterChip(
                        selected = selectedCategory == cat,
                        onClick = {
                            selectedCategory = cat
                            val firstInCat = FitnessTestType.entries.firstOrNull { it.category == cat }
                            if (firstInCat != null) selectedTest = firstInCat
                        },
                        label = { Text(if (fa) cat.labelFa else cat.labelEn) }
                    )
                }
            }
        }

        // Test Selector Strip
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(tests, key = { it.name }) { t ->
                    val sel = t == selectedTest
                    Surface(
                        color = if (sel) PeachAccent.copy(alpha = 0.22f) else MaterialTheme.colorScheme.surfaceContainer,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .border(
                                1.dp,
                                if (sel) PeachAccent else MaterialTheme.colorScheme.outline,
                                RoundedCornerShape(14.dp)
                            )
                            .clickable {
                                selectedTest = t
                                primaryInput = ""
                                secondaryInput = ""
                            }
                    ) {
                        Column(modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp)) {
                            Text(
                                if (fa) t.titleFa else t.titleEn,
                                style = MaterialTheme.typography.labelLarge,
                                color = if (sel) PeachAccent else MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                if (fa) t.category.labelFa else t.category.labelEn,
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }
        }

        // Active Test Logger Card
        item {
            GymCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        if (fa) selectedTest.titleFa else selectedTest.titleEn,
                        style = MaterialTheme.typography.titleLarge,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        if (fa) selectedTest.protocolFa else selectedTest.protocolEn,
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    OutlinedTextField(
                        value = primaryInput,
                        onValueChange = { primaryInput = it },
                        label = {
                            val u = if (fa) selectedTest.unitFa else selectedTest.unitEn
                            Text(tr4("Result ($u)", "نتیجه ($u)", "النتيجة ($u)", "Ergebnis ($u)"))
                        },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth().testTag("assessment_primary_input")
                    )
                    if (selectedTest == FitnessTestType.ROCKPORT_1MILE_VO2) {
                        OutlinedTextField(
                            value = secondaryInput,
                            onValueChange = { secondaryInput = it },
                            label = { Text(tr4("Post-Walk Heart Rate (bpm)", "ضربان قلب پایان تست (bpm)", "معدل النبض بعد المشي (bpm)", "Puls nach Gehen (bpm)")) },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                    OutlinedTextField(
                        value = notesInput,
                        onValueChange = { notesInput = it },
                        label = { Text(tr4("Optional form / pain notes", "یادداشت فرم یا محدودیت (اختیاری)", "ملاحظات الأداء أو الألم (اختياري)", "Optionale Technik-/Schmerznotizen")) },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    val parsedPrimary = primaryInput.toDoubleOrNull()
                    Button(
                        enabled = parsedPrimary != null && parsedPrimary > 0,
                        shape = CircleShape,
                        colors = ButtonDefaults.buttonColors(
                            containerColor = PeachAccent,
                            contentColor = ObsidianBg
                        ),
                        onClick = {
                            if (parsedPrimary != null) {
                                onLogAssessment(selectedTest, parsedPrimary, secondaryInput.toDoubleOrNull(), notesInput.trim())
                                primaryInput = ""
                                secondaryInput = ""
                                notesInput = ""
                            }
                        },
                        modifier = Modifier.fillMaxWidth().height(50.dp).testTag("save_assessment_button")
                    ) {
                        Icon(Icons.Rounded.FactCheck, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(8.dp))
                        Text(tr4("Score & Save Assessment", "محاسبه و ثبت آزمون", "تقييم وحفظ الاختبار", "Test bewerten & speichern"), fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // Latest Evaluated Results
        if (coach.latestAssessments.isNotEmpty()) {
            item {
                Text(
                    tr4("ACTIVE BASELINE SCORES", "امتیازهای پایه فعال", "النتائج الأساسية النشطة", "AKTIVE BASISWERTE"),
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            items(coach.latestAssessments, key = { it.testType.name }) { res ->
                val tierColor = when (res.tier) {
                    FitnessTier.SUPERIOR, FitnessTier.EXCELLENT -> SageFresh
                    FitnessTier.GOOD -> PeachAccent
                    FitnessTier.FAIR -> AmberWarm
                    FitnessTier.NEEDS_WORK -> CoralFatigued
                }
                GymCard(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(if (fa) res.testType.titleFa else res.testType.titleEn, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                Text(if (fa) res.derivedLabelFa else res.derivedLabelEn, style = MaterialTheme.typography.labelLarge, color = PeachAccent)
                            }
                            Surface(color = tierColor.copy(alpha = 0.18f), shape = CircleShape) {
                                Text(
                                    text = "${if (fa) res.tier.labelFa else res.tier.labelEn} (~P${res.percentileApprox})",
                                    color = tierColor,
                                    style = MaterialTheme.typography.labelSmall,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                                )
                            }
                        }
                        Text(if (fa) res.implicationFa else res.implicationEn, style = MaterialTheme.typography.bodyMedium)
                        Text(res.citation, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }

        if (coach.assessmentHistory.isNotEmpty()) {
            item {
                Text(
                    tr4("LOGGED HISTORY", "تاریخچه ثبت‌شده", "السجل المحفوظ", "VERLAUF"),
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            items(coach.assessmentHistory.take(12), key = { it.id }) { item ->
                val t = runCatching { FitnessTestType.valueOf(item.testTypeName) }.getOrNull()
                val tierLbl = runCatching { FitnessTier.valueOf(item.tierName) }.getOrNull()?.let { if (fa) it.labelFa else it.labelEn } ?: item.tierName
                GymCard(modifier = Modifier.fillMaxWidth()) {
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(12.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                t?.let { if (fa) it.titleFa else it.titleEn } ?: item.testTypeName,
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.SemiBold
                            )
                            Text(
                                "${item.primaryValue} ($tierLbl)",
                                style = MaterialTheme.typography.labelMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        IconButton(onClick = { onDeleteAssessment(item.id) }) {
                            Icon(Icons.Rounded.DeleteOutline, contentDescription = tr4("Delete", "حذف", "حذف", "Löschen"))
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun CoachProtocolsTab(
    coach: SmartCoachState,
    prefs: UserPreferences = UserPreferences(),
    onActivateProtocol: (DietaryProtocolId) -> Unit,
    onSaveProtocolTuning: (Int, Int, Int, Int, Int, Int, Boolean, Double) -> Unit = { _, _, _, _, _, _, _, _ -> }
) {
    val fa = isPersian()
    var expandedId by remember { mutableStateOf<DietaryProtocolId?>(coach.activeProtocolEval?.spec?.id) }
    var ifStart by remember(prefs) { mutableIntStateOf(prefs.fastingWindowStartHour) }
    var ifEnd by remember(prefs) { mutableIntStateOf(prefs.fastingWindowEndHour) }
    var ketoMax by remember(prefs) { mutableIntStateOf(prefs.ketoMaxCarbsG) }
    var atkinsCap by remember(prefs) { mutableIntStateOf(prefs.atkinsPhaseNetCarbCapG) }
    var ccHigh by remember(prefs) { mutableIntStateOf(prefs.carbCycleHighCarbsG) }
    var ccLow by remember(prefs) { mutableIntStateOf(prefs.carbCycleLowCarbsG) }
    var ccAlign by remember(prefs) { mutableStateOf(prefs.alignCarbCycleWithTrainingDays) }
    var proteinPerKg by remember(prefs) { mutableFloatStateOf(prefs.proteinPerKgTarget.toFloat()) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 48.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        if (coach.weightCyclingDetected) {
            item {
                GymCard(containerColor = CoralFatigued.copy(alpha = 0.16f), modifier = Modifier.fillMaxWidth()) {
                    Row(modifier = Modifier.padding(14.dp), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Rounded.WarningAmber, contentDescription = null, tint = CoralFatigued)
                        Text(
                            tr4(
                                "Rapid weight cycling detected in recent logs. A 2-week maintenance stabilization phase and Mediterranean/Balanced transition are recommended.",
                                "نوسان سریع وزن در ماه‌های اخیر مشاهده شد. پیشنهاد می‌شود پیش از ادامه رژیم کاهش وزن، ۲ هفته در کالری تثبیت و الگوی مدیترانه‌ای بمانید.",
                                "تم رصد تقلبات سريعة في الوزن. يُوصى بمرحلة تثبيت لمدة أسبوعين ونظام متوسطي متوازن.",
                                "Schnelle Gewichtsschwankungen erkannt. 2 Wochen Erhaltungsphase und mediterrane Ernährung empfohlen."
                            ),
                            style = MaterialTheme.typography.bodyMedium
                        )
                    }
                }
            }
        }

        // Nutrition Protocol Tuning Controls (Barzin Feature)
        item {
            GymCard(modifier = Modifier.fillMaxWidth().testTag("protocol_tuning_card")) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        tr4(
                            "PROTOCOL TUNING CONTROLS",
                            "تنظیمات دقیق پروتکل تغذیه",
                            "إعدادات ضبط النظام الغذائي",
                            "PROTOKOLL-FEINEINSTELLUNG"
                        ),
                        style = MaterialTheme.typography.labelSmall,
                        color = PeachAccent,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        tr4(
                            "IF Eating Window: ${ifStart}:00 – ${ifEnd}:00",
                            "پنجره تغذیه فستینگ: ${ifStart}:00 تا ${ifEnd}:00",
                            "نافذة الصيام: ${ifStart}:00 – ${ifEnd}:00",
                            "Essensfenster: ${ifStart}:00 – ${ifEnd}:00"
                        ),
                        style = MaterialTheme.typography.labelMedium
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Slider(value = ifStart.toFloat(), onValueChange = { ifStart = it.roundToInt() }, valueRange = 6f..16f, modifier = Modifier.weight(1f))
                        Slider(value = ifEnd.toFloat(), onValueChange = { ifEnd = it.roundToInt() }, valueRange = 14f..23f, modifier = Modifier.weight(1f))
                    }
                    Text(
                        tr4(
                            "Keto Max Carbs: ${ketoMax} g · Atkins Net Cap: ${atkinsCap} g",
                            "سقف کربوهیدرات کتو: ${ketoMax} g · اتکینز: ${atkinsCap} g",
                            "حد الكيتو: ${ketoMax} g · أتكينز: ${atkinsCap} g",
                            "Keto Max: ${ketoMax} g · Atkins: ${atkinsCap} g"
                        ),
                        style = MaterialTheme.typography.labelMedium
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Slider(value = ketoMax.toFloat(), onValueChange = { ketoMax = it.roundToInt() }, valueRange = 15f..60f, modifier = Modifier.weight(1f))
                        Slider(value = atkinsCap.toFloat(), onValueChange = { atkinsCap = it.roundToInt() }, valueRange = 15f..80f, modifier = Modifier.weight(1f))
                    }
                    Text(
                        tr4(
                            "Carb Cycling: High ${ccHigh} g / Low ${ccLow} g",
                            "سایکل کربوهیدرات: بالا ${ccHigh} g / پایین ${ccLow} g",
                            "تدوير الكارب: عالي ${ccHigh} g / منخفض ${ccLow} g",
                            "Carb Cycling: Hoch ${ccHigh} g / Niedrig ${ccLow} g"
                        ),
                        style = MaterialTheme.typography.labelMedium
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Slider(value = ccHigh.toFloat(), onValueChange = { ccHigh = (it.toInt() / 10) * 10 }, valueRange = 140f..450f, modifier = Modifier.weight(1f))
                        Slider(value = ccLow.toFloat(), onValueChange = { ccLow = (it.toInt() / 10) * 10 }, valueRange = 40f..180f, modifier = Modifier.weight(1f))
                    }
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            tr4(
                                "Align high carbs with training days",
                                "هماهنگی کربو بالا با روزهای تمرین",
                                "مواءمة الكارب العالي مع أيام التمرين",
                                "Hohe Carbs an Trainingstagen"
                            ),
                            style = MaterialTheme.typography.bodySmall,
                            modifier = Modifier.weight(1f)
                        )
                        Switch(checked = ccAlign, onCheckedChange = { ccAlign = it })
                    }
                    Text(
                        tr4(
                            "Protein Target: ${String.format(Locale.ROOT, "%.1f", proteinPerKg)} g/kg",
                            "هدف پروتئین: ${String.format(Locale.ROOT, "%.1f", proteinPerKg)} g/kg",
                            "هدف البروتين: ${String.format(Locale.ROOT, "%.1f", proteinPerKg)} g/kg",
                            "Proteinziel: ${String.format(Locale.ROOT, "%.1f", proteinPerKg)} g/kg"
                        ),
                        style = MaterialTheme.typography.labelMedium
                    )
                    Slider(value = proteinPerKg, onValueChange = { proteinPerKg = (it * 10).roundToInt() / 10f }, valueRange = 1.0f..2.6f)
                    GymPillButton(
                        text = tr4("Save Tuning", "ذخیره تنظیمات", "حفظ الإعدادات", "Speichern"),
                        icon = Icons.Rounded.Tune,
                        onClick = {
                            onSaveProtocolTuning(ifStart, ifEnd, ketoMax, atkinsCap, ccHigh, ccLow, ccAlign, proteinPerKg.toDouble())
                        },
                        height = 48.dp,
                        modifier = Modifier.fillMaxWidth().testTag("save_protocol_tuning_btn")
                    )
                }
            }
        }

        items(coach.protocolEvaluations, key = { it.spec.id.name }) { eval ->
            val spec = eval.spec
            val isActive = coach.activeProtocolEval?.spec?.id == spec.id
            val expanded = expandedId == spec.id
            val statusColor = when (eval.status) {
                EligibilityStatus.RECOMMENDED -> SageFresh
                EligibilityStatus.ELIGIBLE_WITH_CAUTION -> AmberWarm
                EligibilityStatus.CONTRAINDICATED, EligibilityStatus.EDUCATIONAL_WARNING -> CoralFatigued
            }

            GymCard(
                modifier = Modifier
                    .fillMaxWidth()
                    .then(if (isActive) Modifier.border(1.5.dp, PeachAccent, RoundedCornerShape(22.dp)) else Modifier),
                onClick = { expandedId = if (expanded) null else spec.id }
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text(if (fa) spec.id.titleFa else spec.id.titleEn, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                if (isActive) {
                                    Surface(color = PeachAccent.copy(alpha = 0.22f), shape = CircleShape) {
                                        Text(tr4("ACTIVE", "فعال", "نشط", "AKTIV"), color = PeachAccent, style = MaterialTheme.typography.labelSmall, modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp))
                                    }
                                }
                            }
                            Text(
                                "${if (fa) eval.status.labelFa else eval.status.labelEn}" +
                                    if (spec.id.isSelectableProtocol) " · ${eval.fitScore}/100" else "",
                                style = MaterialTheme.typography.labelMedium,
                                color = statusColor
                            )
                        }
                        Icon(if (expanded) Icons.Rounded.ExpandLess else Icons.Rounded.ExpandMore, contentDescription = null)
                    }

                    Text(
                        (if (fa) eval.reasonsFa else eval.reasonsEn).joinToString(" "),
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )

                    AnimatedVisibility(visible = expanded) {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                            ProtocolLine(tr4("Objective", "هدف اصلی", "الهدف الرئيسي", "Ziel"), if (fa) spec.objectiveFa else spec.objectiveEn)
                            ProtocolLine(tr4("Target Population", "جمعیت هدف", "الفئة المستهدفة", "Zielgruppe"), if (fa) spec.targetPopulationFa else spec.targetPopulationEn)
                            ProtocolLine(tr4("Calorie Distribution", "قانون کالری", "توزيع السعرات", "Kalorienregel"), if (fa) spec.calorieRuleFa else spec.calorieRuleEn)
                            ProtocolLine(tr4("Macro Structure", "ساختار درشت‌مغذی", "هيكل المغذيات", "Makrostruktur"), if (fa) spec.macroRuleFa else spec.macroRuleEn)
                            ProtocolLine(tr4("Meal Timing", "زمان‌بندی وعده‌ها", "توقيت الوجبات", "Mahlzeitentiming"), if (fa) spec.mealTimingFa else spec.mealTimingEn)
                            ProtocolLine(tr4("Expected Outcomes", "نتایج مورد انتظار", "النتائج المتوقعة", "Erwartete Ergebnisse"), if (fa) spec.expectedOutcomesFa else spec.expectedOutcomesEn)
                            ProtocolLine(tr4("Monitoring", "معیار پایش", "معايير المتابعة", "Überwachung"), if (fa) spec.monitoringCriteriaFa else spec.monitoringCriteriaEn)
                            ProtocolLine(
                                tr4("Contraindications & Safety", "موارد منع مصرف و ایمنی", "موانع الاستخدام والسلامة", "Gegenanzeigen & Sicherheit"),
                                (if (fa) spec.contraindicationsFa else spec.contraindicationsEn).joinToString(" • ")
                            )
                            if (spec.id.isSelectableProtocol) {
                                Surface(
                                    color = MaterialTheme.colorScheme.surfaceContainerHigh,
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Text(
                                        tr4(
                                            "Preview at ${coach.energyResult.targetDailyKcal} kcal: P ${eval.macroPreview.proteinG} g · C ${eval.macroPreview.carbsG} g · F ${eval.macroPreview.totalFatG} g",
                                            "پیش‌نمایش در ${coach.energyResult.targetDailyKcal} kcal: پروتئین ${eval.macroPreview.proteinG} g · کربو ${eval.macroPreview.carbsG} g · چربی ${eval.macroPreview.totalFatG} g",
                                            "معاينة عند ${coach.energyResult.targetDailyKcal} kcal: P ${eval.macroPreview.proteinG} g · C ${eval.macroPreview.carbsG} g · F ${eval.macroPreview.totalFatG} g",
                                            "Vorschau bei ${coach.energyResult.targetDailyKcal} kcal: P ${eval.macroPreview.proteinG} g · C ${eval.macroPreview.carbsG} g · F ${eval.macroPreview.totalFatG} g"
                                        ),
                                        style = MaterialTheme.typography.labelMedium,
                                        color = PeachAccent,
                                        modifier = Modifier.padding(10.dp)
                                    )
                                }
                                if (eval.status != EligibilityStatus.CONTRAINDICATED && !isActive) {
                                    GymPillButton(
                                        text = tr4("Activate Protocol", "فعال‌سازی این پروتکل", "تفعيل البروتوكول", "Protokoll aktivieren"),
                                        onClick = { onActivateProtocol(spec.id) },
                                        modifier = Modifier.fillMaxWidth().testTag("activate_protocol_${spec.id.name}"),
                                        height = 44.dp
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

@Composable
private fun ProtocolLine(label: String, body: String) {
    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Text(label, style = MaterialTheme.typography.labelSmall, color = PeachAccent)
        Text(body, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurface)
    }
}

@Composable
fun CoachProfileScreeningTab(
    coach: SmartCoachState,
    onSaveProfile: (
        BiologicalSex, Int, Int, Int, Double?, ActivityTier, TrainingExperience,
        FitnessGoal, BmrFormulaMode, Set<MedicalFlag>, Int, Float?
    ) -> Unit
) {
    val fa = isPersian()
    val current = coach.athleteProfile

    var sex by remember(current) { mutableStateOf(current.sex) }
    var ageStr by remember(current) { mutableStateOf(current.ageYears.toString()) }
    var weightStr by remember(current) { mutableStateOf(current.weightKg.roundToInt().toString()) }
    var heightStr by remember(current) { mutableStateOf(current.heightCm.roundToInt().toString()) }
    var bfStr by remember(current) { mutableStateOf(current.bodyFatPct?.toString().orEmpty()) }
    var activity by remember(current) { mutableStateOf(current.activityTier) }
    var experience by remember(current) { mutableStateOf(current.experience) }
    var goal by remember(current) { mutableStateOf(current.goal) }
    var formula by remember(current) { mutableStateOf(current.preferredFormula) }
    var daysPerWeek by remember(current) { mutableIntStateOf(current.targetDaysPerWeek) }
    var customRateEnabled by remember(current) { mutableStateOf(current.targetWeeklyChangePct != null) }
    var customRatePct by remember(current) { mutableFloatStateOf((current.targetWeeklyChangePct ?: -0.5).toFloat()) }
    var flags by remember(current) { mutableStateOf(current.medicalFlags) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 48.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            GymCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(tr4("Biological & Body Metrics", "مشخصات زیستی و بدنی", "القياسات الحيوية والجسدية", "Biologische & Körperdaten"), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth()) {
                        BiologicalSex.entries.forEachIndexed { idx, s ->
                            SegmentedButton(
                                selected = sex == s,
                                onClick = { sex = s },
                                shape = SegmentedButtonDefaults.itemShape(idx, BiologicalSex.entries.size)
                            ) { Text(if (fa) s.labelFa else s.labelEn) }
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(value = ageStr, onValueChange = { ageStr = it }, label = { Text(tr4("Age", "سن", "العمر", "Alter")) }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), singleLine = true, modifier = Modifier.weight(1f))
                        OutlinedTextField(value = weightStr, onValueChange = { weightStr = it }, label = { Text(tr4("Weight (kg)", "وزن (kg)", "الوزن (kg)", "Gewicht (kg)")) }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), singleLine = true, modifier = Modifier.weight(1f))
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(value = heightStr, onValueChange = { heightStr = it }, label = { Text(tr4("Height (cm)", "قد (cm)", "الطول (cm)", "Größe (cm)")) }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), singleLine = true, modifier = Modifier.weight(1f))
                        OutlinedTextField(value = bfStr, onValueChange = { bfStr = it }, label = { Text(tr4("Body Fat % (opt)", "درصد چربی (اختیاری)", "نسبة الدهون (اختياري)", "KFA % (opt.)")) }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal), singleLine = true, modifier = Modifier.weight(1f))
                    }
                }
            }
        }

        item {
            GymCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(tr4("Goal, Experience & Formula", "هدف، سابقه تمرین و معادله", "الهدف والخبرة والمعادلة", "Ziel, Erfahrung & Formel"), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    Text(tr4("Goal", "هدف", "الهدف", "Ziel"), style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(FitnessGoal.entries) { g ->
                            FilterChip(selected = goal == g, onClick = { goal = g }, label = { Text(if (fa) g.labelFa else g.labelEn) })
                        }
                    }
                    Text(tr4("Training Experience", "سابقه تمرین", "الخبرة التدريبية", "Trainingserfahrung"), style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(TrainingExperience.entries) { exp ->
                            FilterChip(selected = experience == exp, onClick = { experience = exp }, label = { Text(if (fa) exp.labelFa else exp.labelEn) })
                        }
                    }
                    Text(tr4("Activity Level (PAL)", "سطح فعالیت روزانه", "مستوى النشاط (PAL)", "Aktivitätslevel (PAL)"), style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(ActivityTier.entries) { act ->
                            FilterChip(selected = activity == act, onClick = { activity = act }, label = { Text("${if (fa) act.labelFa else act.labelEn} (${act.pal})") })
                        }
                    }
                    Text(tr4("Weekly Training Days: $daysPerWeek", "تعداد جلسات هفتگی: $daysPerWeek", "أيام التدريب أسبوعياً: $daysPerWeek", "Trainingstage/Woche: $daysPerWeek"), style = MaterialTheme.typography.labelLarge)
                    Slider(value = daysPerWeek.toFloat(), onValueChange = { daysPerWeek = it.roundToInt() }, valueRange = 2f..6f, steps = 3)

                    Text(tr4("BMR Equation", "معادله متابولیسم پایه", "معادلة الأيض الأساسي", "BMR-Formel"), style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(BmrFormulaMode.entries) { m ->
                            FilterChip(selected = formula == m, onClick = { formula = m }, label = { Text(if (fa) m.labelFa else m.labelEn) })
                        }
                    }

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text(tr4("Custom weekly weight-change rate", "تنظیم دستی نرخ تغییر وزن هفتگی", "معدل تغير الوزن الأسبوعي المخصص", "Eigene wöchentliche Gewichtsrate"), style = MaterialTheme.typography.bodyMedium)
                        Switch(checked = customRateEnabled, onCheckedChange = { customRateEnabled = it })
                    }
                    if (customRateEnabled) {
                        Text(
                            tr4(
                                "Rate: ${String.format(Locale.ROOT, "%+.2f", customRatePct)}% body weight / week",
                                "نرخ هدف: ${String.format(Locale.ROOT, "%+.2f", customRatePct)}% وزن بدن در هفته",
                                "المعدل: ${String.format(Locale.ROOT, "%+.2f", customRatePct)}% من وزن الجسم/أسبوع",
                                "Rate: ${String.format(Locale.ROOT, "%+.2f", customRatePct)}% Körpergewicht / Woche"
                            ),
                            style = MaterialTheme.typography.labelLarge,
                            color = PeachAccent
                        )
                        Slider(value = customRatePct, onValueChange = { customRatePct = (it * 20).roundToInt() / 20f }, valueRange = -1.0f..0.5f)
                    }
                }
            }
        }

        item {
            GymCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(tr4("PAR-Q+ & Clinical Safety Screening", "غربالگری ایمنی پزشکی (PAR-Q+)", "فحص السلامة الطبية (PAR-Q+)", "PAR-Q+ & Gesundheitscheck"), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    Text(
                        tr4(
                            "Any checked conditions automatically protect calorie floors and block unsafe diets.",
                            "تیک زدن هر مورد به‌صورت خودکار رژیم‌های پرخطر را مسدود و کف ایمنی انرژی را اعمال می‌کند.",
                            "تفعيل أي خيار يحمي الحد الأدنى للسعرات ويحظر الأنظمة غير الآمنة تلقائياً.",
                            "Markierte Punkte schützen Kalorienuntergrenzen und sperren unsichere Diäten."
                        ),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    MedicalFlag.entries.forEach { flag ->
                        val checked = flags.contains(flag)
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .clickable { flags = if (checked) flags - flag else flags + flag }
                                .padding(vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Checkbox(checked = checked, onCheckedChange = { c -> flags = if (c) flags + flag else flags - flag })
                            Text(if (fa) flag.labelFa else flag.labelEn, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.weight(1f))
                        }
                    }
                }
            }
        }

        item {
            GymPillButton(
                text = tr4("Recalculate & Save Science Profile", "ذخیره و بازمحاسبه علمی برنامه", "حفظ وإعادة حساب الملف العلمي", "Wissenschaftsprofil speichern"),
                icon = Icons.Rounded.Science,
                onClick = {
                    onSaveProfile(
                        sex,
                        ageStr.toIntOrNull() ?: current.ageYears,
                        weightStr.toIntOrNull() ?: current.weightKg.roundToInt(),
                        heightStr.toIntOrNull() ?: current.heightCm.roundToInt(),
                        bfStr.toDoubleOrNull(),
                        activity,
                        experience,
                        goal,
                        formula,
                        flags,
                        daysPerWeek,
                        if (customRateEnabled) customRatePct else null
                    )
                },
                modifier = Modifier.fillMaxWidth().testTag("save_science_profile_button")
            )
        }
    }
}
