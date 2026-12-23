package com.varzin.app.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.varzin.app.data.catalog.ExerciseCatalogue
import com.varzin.app.domain.nutrition.DietaryProtocolId
import com.varzin.app.domain.science.*
import com.varzin.app.domain.training.OverloadAction
import com.varzin.app.domain.training.PlannedWorkoutDay
import com.varzin.app.domain.training.FitnessTestType
import com.varzin.app.ui.components.*
import com.varzin.app.ui.theme.*
import com.varzin.app.ui.viewmodel.GymUiState
import java.util.Locale
import kotlin.math.roundToInt

@Composable
fun SmartCoachScreen(
    state: GymUiState,
    onBack: () -> Unit,
    onSetLanguage: (AppLanguage) -> Unit,
    onApplyTargets: () -> Unit,
    onStartPlannedDay: (PlannedWorkoutDay) -> Unit,
    onLogAssessment: (FitnessTestType, Double, Double?, String) -> Unit,
    onDeleteAssessment: (Long) -> Unit,
    onActivateProtocol: (DietaryProtocolId) -> Unit,
    onSaveProfile: (
        BiologicalSex, Int, Int, Int, Double?, ActivityTier, TrainingExperience,
        FitnessGoal, BmrFormulaMode, Set<MedicalFlag>, Int, Float?
    ) -> Unit,
    onSetWeeklyDayStatus: (String, String) -> Unit = { _, _ -> },
    onSaveProtocolTuning: (Int, Int, Int, Int, Int, Int, Boolean, Double) -> Unit = { _, _, _, _, _, _, _, _ -> }
) {
    BackHandler(onBack = onBack)

    val fa = state.prefs.appLanguage == AppLanguage.FA
    val coach = state.coach
    var activeTab by remember { mutableIntStateOf(0) }

    BilingualScope(language = state.prefs.appLanguage) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Header
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 12.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    CircleBackBtn(onClick = onBack)
                    Column {
                        Text(
                            tr4("Smart Coach", "مربی هوشمند علمی", "المدرب العلمي الذكي", "Smarter Coach"),
                            style = MaterialTheme.typography.headlineMedium,
                            fontWeight = FontWeight.ExtraBold
                        )
                        Text(
                            tr4("Evidence-based training & nutrition", "سیستم علمی تمرین و تغذیه فردی", "تدريب وتغذية مبنية على الأدلة", "Evidenzbasiertes Training & Ernährung"),
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
                LanguageMenuButton(
                    currentLanguage = state.prefs.appLanguage,
                    onSelectLanguage = onSetLanguage,
                    testTag = "coach_language_toggle"
                )
            }

            // 4-Tab Segmented Row
            val tabs = listOf(
                tr4("Plan & Why", "برنامه و منطق", "الخطة والسبب", "Plan & Logik"),
                tr4("Assessments", "ارزیابی بدنی", "التقييمات", "Tests"),
                tr4("Diets", "رژیم‌ها", "الأنظمة", "Diäten"),
                tr4("Profile", "پروفایل", "الملف", "Profil")
            )
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 4.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                tabs.forEachIndexed { idx, label ->
                    val sel = activeTab == idx
                    Surface(
                        color = if (sel) PeachAccent else MaterialTheme.colorScheme.surfaceContainer,
                        shape = CircleShape,
                        modifier = Modifier
                            .weight(1f)
                            .border(1.dp, if (sel) PeachAccent else MaterialTheme.colorScheme.outline, CircleShape)
                            .clickable { activeTab = idx }
                            .testTag("coach_tab_$idx")
                    ) {
                        Box(modifier = Modifier.padding(vertical = 10.dp), contentAlignment = Alignment.Center) {
                            Text(
                                text = label,
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.Bold,
                                color = if (sel) ObsidianBg else MaterialTheme.colorScheme.onSurface,
                                maxLines = 1
                            )
                        }
                    }
                }
            }

            Spacer(Modifier.height(6.dp))

            when (activeTab) {
                0 -> CoachPlanAndTraceTab(
                    state = state,
                    onApplyTargets = onApplyTargets,
                    onStartPlannedDay = onStartPlannedDay,
                    onJumpToAssessments = { activeTab = 1 },
                    onSetWeeklyDayStatus = onSetWeeklyDayStatus
                )
                1 -> CoachAssessmentsTab(
                    coach = coach,
                    onLogAssessment = onLogAssessment,
                    onDeleteAssessment = onDeleteAssessment
                )
                2 -> CoachProtocolsTab(
                    coach = coach,
                    prefs = state.prefs,
                    onActivateProtocol = onActivateProtocol,
                    onSaveProtocolTuning = onSaveProtocolTuning
                )
                else -> CoachProfileScreeningTab(
                    coach = coach,
                    onSaveProfile = onSaveProfile
                )
            }
        }
    }
}

@Composable
private fun CoachPlanAndTraceTab(
    state: GymUiState,
    onApplyTargets: () -> Unit,
    onStartPlannedDay: (PlannedWorkoutDay) -> Unit,
    onJumpToAssessments: () -> Unit,
    onSetWeeklyDayStatus: (String, String) -> Unit
) {
    val fa = isPersian()
    val coach = state.coach
    val energy = coach.energyResult
    val macros = coach.macroTargets
    val plan = coach.trainingPlan
    var expandedTraceId by remember { mutableStateOf<String?>("audit_energy") }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 48.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // Clinical / Safety warning banner if triggered
        val warn = if (fa) energy.medicalWarningFa else energy.medicalWarningEn
        if (warn != null) {
            item {
                GymCard(containerColor = CoralFatigued.copy(alpha = 0.16f), modifier = Modifier.fillMaxWidth()) {
                    Row(modifier = Modifier.padding(14.dp), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Rounded.HealthAndSafety, contentDescription = null, tint = CoralFatigued)
                        Text(warn, style = MaterialTheme.typography.bodyMedium)
                    }
                }
            }
        }

        // Energy & Macro Prescription Card
        item {
            GymCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(tr4("DAILY ENERGY PRESCRIPTION", "تجویز انرژی روزانه", "توصية الطاقة اليومية", "TÄGLICHER ENERGIEBEDARF"), style = MaterialTheme.typography.labelSmall, color = PeachAccent)
                            Text(
                                "${energy.targetDailyKcal} kcal / ${tr4("day", "روز", "يوم", "Tag")}",
                                style = MaterialTheme.typography.headlineMedium,
                                fontWeight = FontWeight.ExtraBold
                            )
                        }
                        Surface(color = MaterialTheme.colorScheme.surfaceContainerHigh, shape = CircleShape) {
                            Text(
                                text = "BMR ${energy.bmrKcal} · TDEE ${energy.effectiveTdeeKcal}",
                                style = MaterialTheme.typography.labelSmall,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                            )
                        }
                    }

                    Text(
                        if (fa) energy.explanationFa else energy.explanationEn,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        CoachMiniStat(tr4("Protein", "پروتئین", "البروتين", "Protein"), "${macros.proteinG}g", PeachAccent, Modifier.weight(1f))
                        CoachMiniStat(tr4("Carbs", "کربوهیدرات", "الكربوهيدرات", "Carbs"), "${macros.carbsG}g", AmberWarm, Modifier.weight(1f))
                        CoachMiniStat(tr4("Fat", "چربی", "الدهون", "Fett"), "${macros.totalFatG}g", SageFresh, Modifier.weight(1f))
                        CoachMiniStat(tr4("Fiber", "فیبر", "الألياف", "Ballastst."), "${macros.fiberG}g", WaterBlue, Modifier.weight(1f))
                    }
                    Text(
                        tr4(
                            "WHO Sat Fat Cap <= ${macros.maxSaturatedFatG}g · Unsat >= ${macros.minUnsaturatedFatG}g · Water ${macros.waterMl} ml",
                            "سقف چربی اشباع <= ${macros.maxSaturatedFatG} g · غیراشباع >= ${macros.minUnsaturatedFatG} g · آب ${macros.waterMl} ml",
                            "حد الدهون المشبعة <= ${macros.maxSaturatedFatG} g · غير المشبعة >= ${macros.minUnsaturatedFatG} g · ماء ${macros.waterMl} ml",
                            "WHO Ges. Fett <= ${macros.maxSaturatedFatG} g · Unges. >= ${macros.minUnsaturatedFatG} g · Wasser ${macros.waterMl} ml"
                        ),
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )

                    GymPillButton(
                        text = tr4("Apply Targets to Nutrition Log", "اعمال این اهداف در صفحه تغذیه", "تطبيق الأهداف في سجل التغذية", "Ziele auf Ernährung anwenden"),
                        icon = Icons.Rounded.Sync,
                        onClick = onApplyTargets,
                        height = 44.dp,
                        modifier = Modifier.fillMaxWidth().testTag("apply_coach_targets_button")
                    )
                }
            }
        }

        // Personalized Training Plan
        if (plan != null) {
            item {
                GymCard(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(tr4("TRAINING PERIODIZATION", "برنامه دوره‌بندی تمرین", "تخطيط التدريب الدوري", "TRAININGS-PERIODISIERUNG"), style = MaterialTheme.typography.labelSmall, color = PeachAccent)
                                Text(
                                    if (fa) plan.periodization.labelFa else plan.periodization.labelEn,
                                    style = MaterialTheme.typography.titleLarge,
                                    fontWeight = FontWeight.Bold
                                )
                                Text(
                                    tr4(
                                        "${plan.daysPerWeek} days/wk · ${plan.weeklySetsPerMuscle.first}-${plan.weeklySetsPerMuscle.last} sets/muscle · ${plan.cardioMinutesPerWeek} min cardio/wk",
                                        "${plan.daysPerWeek} روز/هفته · ${plan.weeklySetsPerMuscle.first} تا ${plan.weeklySetsPerMuscle.last} ست/عضله · ${plan.cardioMinutesPerWeek} دقیقه هوازی",
                                        "${plan.daysPerWeek} أيام/أسبوع · ${plan.weeklySetsPerMuscle.first}-${plan.weeklySetsPerMuscle.last} مجموعات/عضلة · ${plan.cardioMinutesPerWeek} د كارديو",
                                        "${plan.daysPerWeek} Tage/Wo · ${plan.weeklySetsPerMuscle.first}-${plan.weeklySetsPerMuscle.last} Sätze/Muskel · ${plan.cardioMinutesPerWeek} Min Cardio"
                                    ),
                                    style = MaterialTheme.typography.labelMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        if (plan.reassessmentRecommended) {
                            Surface(
                                color = AmberWarm.copy(alpha = 0.16f),
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.fillMaxWidth().clickable { onJumpToAssessments() }
                            ) {
                                Row(modifier = Modifier.padding(10.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                                    Icon(Icons.Rounded.AssignmentLate, contentDescription = null, tint = AmberWarm)
                                    Text(if (fa) plan.reassessmentReasonFa else plan.reassessmentReasonEn, style = MaterialTheme.typography.labelMedium)
                                }
                            }
                        }

                        val adapts = if (fa) plan.adaptationsAppliedFa else plan.adaptationsAppliedEn
                        if (adapts.isNotEmpty()) {
                            adapts.forEach { note ->
                                Text("• $note", style = MaterialTheme.typography.bodySmall, color = SageFresh)
                            }
                        }

                        plan.schedule.forEach { day ->
                            val dayKey = "day_${day.dayNumber}"
                            val dayStatus = state.weeklyDayStatuses[dayKey] ?: "PLANNED"
                            Surface(
                                color = MaterialTheme.colorScheme.surfaceContainerHigh,
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Column(modifier = Modifier.fillMaxWidth().padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                            Text(
                                                tr4(
                                                    "Day ${day.dayNumber}: ${day.focusNameEn}",
                                                    "روز ${day.dayNumber}: ${day.focusNameFa}",
                                                    "اليوم ${day.dayNumber}: ${day.focusNameEn}",
                                                    "Tag ${day.dayNumber}: ${day.focusNameEn}"
                                                ),
                                                style = MaterialTheme.typography.titleSmall,
                                                fontWeight = FontWeight.Bold
                                            )
                                            Text(
                                                "${day.setsPerExercise}×${day.targetRepRange} · RPE ${day.targetRpe} · ${day.restSeconds}s",
                                                style = MaterialTheme.typography.labelSmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant
                                            )
                                            val names = (day.warmupMobilitySlugs + day.exerciseSlugs).map { slug ->
                                                state.exercises.firstOrNull { it.slug == slug }?.name ?: ExerciseCatalogue.slugToTitle(slug)
                                            }
                                            Text(
                                                names.joinToString(" · "),
                                                style = MaterialTheme.typography.bodySmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant
                                            )
                                        }
                                        IconButton(onClick = { onStartPlannedDay(day) }) {
                                            Icon(Icons.Rounded.PlayCircleFilled, contentDescription = tr4("Start day", "شروع روز تمرینی", "بدء اليوم", "Tag starten"), tint = PeachAccent, modifier = Modifier.size(34.dp))
                                        }
                                    }
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        listOf("PLANNED", "COMPLETED", "SKIPPED", "REST").forEach { st ->
                                            val selected = dayStatus == st
                                            val label = when (st) {
                                                "COMPLETED" -> tr4("Done", "انجام", "تم", "Fertig")
                                                "SKIPPED" -> tr4("Skip", "رد", "تخطي", "Skip")
                                                "REST" -> tr4("Rest", "استراحت", "راحة", "Ruhe")
                                                else -> tr4("Plan", "برنامه", "مخطط", "Plan")
                                            }
                                            FilterChip(
                                                selected = selected,
                                                onClick = { onSetWeeklyDayStatus(dayKey, st) },
                                                label = { Text(label, style = MaterialTheme.typography.labelSmall) },
                                                modifier = Modifier.weight(1f).testTag("day_status_${dayKey}_$st")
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

        // ACSM Progressive Overload & Fatigue Evaluator
        if (coach.overloadDecisions.isNotEmpty()) {
            item {
                GymCard(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(tr4("AUTO-PROGRESSION & DELOAD", "اضافه‌بار خودکار و دیلود", "التدرج التلقائي والتخفيف", "AUTO-PROGRESSION & DELOAD"), style = MaterialTheme.typography.labelSmall, color = PeachAccent)
                        coach.overloadDecisions.forEach { d ->
                            val badgeColor = when (d.action) {
                                OverloadAction.INCREASE_LOAD -> SageFresh
                                OverloadAction.HOLD_AND_CONSOLIDATE -> AmberWarm
                                OverloadAction.DELOAD_FATIGUE -> CoralFatigued
                            }
                            Surface(color = MaterialTheme.colorScheme.surfaceContainerHigh, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth()) {
                                Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                        Text(d.exerciseName, style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                                        Text(
                                            (if (fa) d.action.labelFa else d.action.labelEn) +
                                                (d.suggestedWeightKg?.let { " · ${String.format(Locale.ROOT, "%.1f", it)}kg" } ?: ""),
                                            style = MaterialTheme.typography.labelSmall,
                                            color = badgeColor
                                        )
                                    }
                                    Text(if (fa) d.reasonFa else d.reasonEn, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                            }
                        }
                    }
                }
            }
        }

        // Decision Audit Trail ("Why this recommendation?")
        item {
            Text(
                tr4("DECISION AUDIT TRAIL (TRANSPARENCY)", "شفافیت علمی تصمیم‌گیری (چرا این برنامه؟)", "سجل الشفافية العلمية", "ENTSCHEIDUNGSLOG (TRANSPARENZ)"),
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
        items(coach.auditTrail, key = { it.id }) { trace ->
            val open = expandedTraceId == trace.id
            GymCard(modifier = Modifier.fillMaxWidth(), onClick = { expandedTraceId = if (open) null else trace.id }) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text(if (fa) trace.titleFa else trace.titleEn, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        Icon(if (open) Icons.Rounded.ExpandLess else Icons.Rounded.ExpandMore, contentDescription = null)
                    }
                    Text(if (fa) trace.indicatorsFa else trace.indicatorsEn, style = MaterialTheme.typography.labelMedium, color = PeachAccent)
                    AnimatedVisibility(visible = open) {
                        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                            Text("${tr4("Collected Inputs", "داده‌های ورودی", "البيانات المدخلة", "Eingaben")}: ${if (fa) trace.inputsUsedFa else trace.inputsUsedEn}", style = MaterialTheme.typography.bodySmall)
                            Text("${tr4("Scientific Reference", "فرمول و منبع علمی", "المرجع العلمي", "Wiss. Referenz")}: ${trace.formulaAndCitation}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text("${tr4("Auto-Adjustment Trigger", "قاعده تغییر خودکار", "قاعدة التعديل التلقائي", "Anpassungsregel")}: ${if (fa) trace.triggerRuleFa else trace.triggerRuleEn}", style = MaterialTheme.typography.bodySmall, color = SageFresh)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun CoachMiniStat(label: String, value: String, color: Color, modifier: Modifier = Modifier) {
    Surface(color = MaterialTheme.colorScheme.surfaceContainerHigh, shape = RoundedCornerShape(12.dp), modifier = modifier) {
        Column(modifier = Modifier.padding(vertical = 8.dp, horizontal = 6.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Text(value, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.ExtraBold, color = color)
            Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}
