package com.varzin.app.ui.screens

import com.varzin.app.ui.i18n.AppStrings
import com.varzin.app.ui.i18n.localizedLabel
import com.varzin.app.ui.i18n.lt

import android.content.Intent
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.varzin.app.data.local.WorkoutSessionFull
import com.varzin.app.data.model.MuscleGroup
import com.varzin.app.data.model.MuscleMapMode
import com.varzin.app.data.model.WeightUnit
import com.varzin.app.data.repository.GymRepository
import com.varzin.app.ui.components.*
import com.varzin.app.ui.theme.*
import com.varzin.app.ui.viewmodel.GymUiState
import java.util.Calendar
import java.util.Locale
import kotlin.math.roundToInt

@Composable
fun ProgressScreen(
    state: GymUiState,
    onStartWorkoutSheet: () -> Unit,
    onRepeatSession: (WorkoutSessionFull) -> Unit,
    onDeleteSession: (Long) -> Unit,
    onLogBodyMetric: (Double?, Double?, Double?, Double?, Int?, Double?, Int?, String) -> Unit,
    onDeleteBodyMetric: (Long) -> Unit,
    onAddProgressPhoto: (String) -> Unit,
    onSetWeeklyGoal: (Int) -> Unit
) {
    val context = LocalContext.current
    val lang = LocalAppLanguage.current
    val isRtl = isRtlLanguage()
    val shareTitle = lt("Share progress")
    val repeatDesc = lt("Repeat workout")
    val deleteDesc = lt("Delete session")
    var mapMode by remember { mutableStateOf(MuscleMapMode.WEEK) }
    var inspectedMuscle by remember { mutableStateOf<MuscleGroup?>(null) }
    var showWeightDialog by remember { mutableStateOf(false) }
    var showMeasureDialog by remember { mutableStateOf(false) }
    var showGoalDialog by remember { mutableStateOf(false) }
    var showHistoryList by remember { mutableStateOf(false) }

    val photoPicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri: Uri? ->
        uri?.let { onAddProgressPhoto(it.toString()) }
    }

    val unit = state.prefs.weightUnit
    val completed = remember(state.sessions) { state.sessions.filter { it.session.finishedAt != null } }
    val catalogMap = remember(state.exercises) { state.exercises.associateBy { it.slug } }

    val now = System.currentTimeMillis()
    val thirtyDaysAgo = now - 30L * 24 * 3600 * 1000L
    val weekStart = remember {
        Calendar.getInstance().apply {
            firstDayOfWeek = Calendar.MONDAY
            set(Calendar.DAY_OF_WEEK, Calendar.MONDAY)
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
        }.timeInMillis
    }

    val volume30dTonnes = remember(completed) {
        completed.filter { it.session.startedAt >= thirtyDaysAgo }
            .sumOf { s -> s.exercises.sumOf { ex -> ex.sets.filter { it.isCompleted }.sumOf { it.weightKg * it.reps } } } / 1000.0
    }
    val totalSets = remember(completed) {
        completed.sumOf { s -> s.exercises.sumOf { ex -> ex.sets.count { it.isCompleted } } }
    }
    val totalMin = remember(completed) {
        (completed.sumOf { it.session.durationSeconds } / 60L)
    }
    val totalLiftedKg = remember(completed) {
        completed.sumOf { s -> s.exercises.sumOf { ex -> ex.sets.filter { it.isCompleted }.sumOf { it.weightKg * it.reps } } }
    }
    val latestWeightKg = state.bodyMetrics.firstOrNull { it.weightKg != null }?.weightKg

    // Compute Muscle Map Values across the 4 modes
    val muscleMapValues = remember(completed, mapMode, catalogMap) {
        val values = mutableMapOf<MuscleGroup, Float>()
        when (mapMode) {
            MuscleMapMode.WEEK, MuscleMapMode.THIRTY_DAYS -> {
                val cutoff = if (mapMode == MuscleMapMode.WEEK) weekStart else thirtyDaysAgo
                val counts = mutableMapOf<MuscleGroup, Int>()
                completed.filter { it.session.startedAt >= cutoff }.forEach { s ->
                    s.exercises.forEach { ex ->
                        val m = catalogMap[ex.exercise.exerciseSlug]?.primaryMuscle ?: MuscleGroup.CHEST
                        val c = ex.sets.count { it.isCompleted }
                        if (c > 0) counts[m] = (counts[m] ?: 0) + c
                    }
                }
                val maxSets = (counts.values.maxOrNull() ?: 12).coerceAtLeast(10)
                MuscleGroup.entries.forEach { m ->
                    values[m] = ((counts[m] ?: 0).toFloat() / maxSets.toFloat()).coerceIn(0f, 1f)
                }
            }
            MuscleMapMode.RECOVERY -> {
                // Recent sessions (last 72h) create fatigue; older = 1.0 (fresh)
                val fatigue = mutableMapOf<MuscleGroup, Float>()
                completed.filter { now - it.session.startedAt <= 72L * 3600 * 1000L }.forEach { s ->
                    val hoursAgo = ((now - s.session.startedAt) / 3600000f).coerceAtLeast(0f)
                    val recencyWeight = (1f - hoursAgo / 72f).coerceIn(0f, 1f)
                    s.exercises.forEach { ex ->
                        val m = catalogMap[ex.exercise.exerciseSlug]?.primaryMuscle ?: MuscleGroup.CHEST
                        val sets = ex.sets.count { it.isCompleted }
                        fatigue[m] = (fatigue[m] ?: 0f) + sets * 0.09f * recencyWeight
                    }
                }
                MuscleGroup.entries.forEach { m ->
                    values[m] = (1f - (fatigue[m] ?: 0f)).coerceIn(0f, 1f)
                }
            }
            MuscleMapMode.UNTRAINED -> {
                val lastTrained = mutableMapOf<MuscleGroup, Long>()
                completed.forEach { s ->
                    s.exercises.forEach { ex ->
                        if (ex.sets.any { it.isCompleted }) {
                            val m = catalogMap[ex.exercise.exerciseSlug]?.primaryMuscle ?: MuscleGroup.CHEST
                            val prev = lastTrained[m] ?: 0L
                            if (s.session.startedAt > prev) lastTrained[m] = s.session.startedAt
                        }
                    }
                }
                MuscleGroup.entries.forEach { m ->
                    val ts = lastTrained[m]
                    values[m] = if (ts == null) 1f else {
                        val days = ((now - ts) / (24f * 3600 * 1000f)).coerceAtLeast(0f)
                        (days / 14f).coerceIn(0f, 1f)
                    }
                }
            }
        }
        values
    }

    val overallRecoveryPct = remember(muscleMapValues, mapMode) {
        val recVals = muscleMapValues.filterKeys { it != MuscleGroup.CARDIO }.values
        if (recVals.isEmpty()) 100 else (recVals.average() * 100.0).roundToInt().coerceIn(0, 100)
    }

    val hasWorkoutDone = completed.isNotEmpty()
    val hasWeightDone = latestWeightKg != null
    val hasMeasureDone = state.bodyMetrics.any { it.waistCm != null || it.armCm != null || it.bodyFatPct != null }
    val hasPhotoDone = state.progressPhotos.isNotEmpty()
    val showChecklist = !(hasWorkoutDone && hasWeightDone && hasMeasureDone && hasPhotoDone)

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 108.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Header: Progress + Share pill (Photo 4)
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(lt("Progress"), style = MaterialTheme.typography.displaySmall)
                SmallPillButton(
                    text = lt("Share"),
                    icon = Icons.Rounded.IosShare,
                    onClick = {
                        val volStr = formatVolume(totalLiftedKg, unit)
                        val summaryText = when (lang) {
                            com.varzin.app.domain.science.AppLanguage.FA -> "پیشرفت ورزین: ${completed.size} تمرین، $totalSets ست، $volStr حجم کل."
                            com.varzin.app.domain.science.AppLanguage.AR -> "تقدم ورزين: ${completed.size} تمارين، $totalSets مجموعة، $volStr إجمالي الرفع."
                            com.varzin.app.domain.science.AppLanguage.DE -> "Varzin Fortschritt: ${completed.size} Workouts, $totalSets Sätze, $volStr Gesamtvolumen."
                            com.varzin.app.domain.science.AppLanguage.EN -> "Varzin Progress: ${completed.size} workouts, $totalSets sets, $volStr total lifted."
                        }
                        val sendIntent = Intent(Intent.ACTION_SEND).apply {
                            type = "text/plain"
                            putExtra(Intent.EXTRA_TEXT, summaryText)
                        }
                        context.startActivity(Intent.createChooser(sendIntent, shareTitle))
                    }
                )
            }
        }

        // Onboarding Checklist Card (Photo 4)
        if (showChecklist) {
            item {
                GymCard(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Text(
                            text = lt("Fill these in and the rest of the page fills itself"),
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = lt("Every number here comes from what you log. Nothing is sent anywhere."),
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        ChecklistRow(lt("Log your first workout"), hasWorkoutDone, onStartWorkoutSheet)
                        ChecklistRow(lt("Write down your body weight"), hasWeightDone) { showWeightDialog = true }
                        ChecklistRow(lt("Take your measurements"), hasMeasureDone) { showMeasureDialog = true }
                        ChecklistRow(lt("Take your first progress photo"), hasPhotoDone) {
                            photoPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
                        }
                    }
                }
            }
        }

        // 2-Column KPI: VOLUME · 30D | WEIGHT (Photo 4)
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                GymCard(modifier = Modifier.weight(1f)) {
                    Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text(lt("VOLUME · 30D"), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Row(verticalAlignment = Alignment.Bottom) {
                            Text(
                                text = if (volume30dTonnes == 0.0) "0" else String.format(Locale.ROOT, "%.1f", volume30dTonnes),
                                style = MaterialTheme.typography.displaySmall
                            )
                            Text(
                                text = tr4(" t", " تُن", " طن", " t"),
                                style = MaterialTheme.typography.titleMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
                GymCard(modifier = Modifier.weight(1f), onClick = { showWeightDialog = true }) {
                    Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(lt("WEIGHT"), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text(
                            text = latestWeightKg?.let { formatWeight(it, unit) } ?: "—",
                            style = MaterialTheme.typography.displaySmall
                        )
                        Text(
                            text = if (latestWeightKg == null) lt("Add yours") else lt("Tap to update"),
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }

        // CONSISTENCY Heatmap Card (Photo 4)
        item {
            GymCard(modifier = Modifier.fillMaxWidth(), onClick = { showHistoryList = !showHistoryList }) {
                Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(lt("CONSISTENCY"), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, letterSpacing = if (isRtl) 0.sp else 1.sp)
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            Box(Modifier.size(9.dp).clip(CircleShape).background(Color(0xFFB06635)))
                            Box(Modifier.size(9.dp).clip(CircleShape).background(Color(0xFFDE8E35)))
                            Box(Modifier.size(9.dp).clip(CircleShape).background(Color(0xFFF0BE59)))
                            Icon(Icons.Rounded.KeyboardArrowDown, contentDescription = null, modifier = Modifier.size(16.dp), tint = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                    ActivityHeatmapGrid(sessions = completed)
                }
            }
        }

        // 2x2 Summary Grid: SESSIONS | SETS | TIME | LIFTED (Photo 5)
        item {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    MetricBox(lt("SESSIONS"), "${completed.size}", null, Modifier.weight(1f))
                    MetricBox(lt("SETS"), "$totalSets", null, Modifier.weight(1f))
                }
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    MetricBox(lt("TIME"), "$totalMin", lt("min"), Modifier.weight(1f))
                    MetricBox(
                        lt("LIFTED"),
                        "${kgToDisplay(totalLiftedKg, unit).roundToInt()}",
                        unit.label,
                        Modifier.weight(1f)
                    )
                }
            }
        }

        // Big-3 Strength 1RM Tracker Card (Squat / Bench / Deadlift — Barzin Feature)
        item {
            val bestBig3 = remember(completed) {
                var squat = 0.0
                var bench = 0.0
                var deadlift = 0.0
                completed.forEach { s ->
                    s.exercises.forEach { ex ->
                        val slug = ex.exercise.exerciseSlug.lowercase()
                        val name = ex.exercise.exerciseName.lowercase()
                        val best = ex.sets.filter { it.isCompleted }
                            .maxOfOrNull { GymRepository.epley1Rm(it.weightKg, it.reps) } ?: 0.0
                        if (best > 0.0) {
                            when {
                                (slug.contains("squat") || name.contains("squat")) && !slug.contains("split") && !slug.contains("goblet") ->
                                    squat = maxOf(squat, best)
                                (slug.contains("bench-press") || name.contains("bench press")) && !slug.contains("incline") && !slug.contains("dumbbell") ->
                                    bench = maxOf(bench, best)
                                (slug.contains("deadlift") || name.contains("deadlift")) && !slug.contains("romanian") && !slug.contains("stiff") ->
                                    deadlift = maxOf(deadlift, best)
                            }
                        }
                    }
                }
                Triple(squat, bench, deadlift)
            }
            val totalBig3 = bestBig3.first + bestBig3.second + bestBig3.third
            GymCard(modifier = Modifier.fillMaxWidth().testTag("progress_big3_card")) {
                Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(Icons.Rounded.EmojiEvents, contentDescription = null, tint = PeachAccent, modifier = Modifier.size(18.dp))
                            Text(
                                tr4("BIG-3 EST. 1RM", "رکورد سه‌گانه (1RM)", "أفضل 1RM للتمارين الثلاثة", "BIG-3 EST. 1RM"),
                                style = MaterialTheme.typography.labelSmall,
                                color = PeachAccent,
                                letterSpacing = if (com.varzin.app.ui.components.isRtlLanguage()) 0.sp else 1.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                        Surface(color = PeachAccent.copy(alpha = 0.18f), shape = CircleShape) {
                            Text(
                                text = tr4(
                                    "Total: ${if (totalBig3 > 0) formatWeight(totalBig3, unit) else "—"}",
                                    "مجموع: ${if (totalBig3 > 0) formatWeight(totalBig3, unit) else "—"}",
                                    "المجموع: ${if (totalBig3 > 0) formatWeight(totalBig3, unit) else "—"}",
                                    "Gesamt: ${if (totalBig3 > 0) formatWeight(totalBig3, unit) else "—"}"
                                ),
                                color = PeachAccent,
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                            )
                        }
                    }
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        listOf(
                            tr4("Squat", "اسکوات", "سكوات", "Kniebeuge") to bestBig3.first,
                            tr4("Bench", "پرس سینه", "بنش برس", "Bankdrücken") to bestBig3.second,
                            tr4("Deadlift", "ددلیفت", "ديدليفت", "Kreuzheben") to bestBig3.third
                        ).forEach { (label, valKg) ->
                            Surface(
                                color = MaterialTheme.colorScheme.surfaceContainerHigh,
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Column(
                                    modifier = Modifier.padding(vertical = 12.dp, horizontal = 8.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.spacedBy(2.dp)
                                ) {
                                    Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    Text(
                                        text = if (valKg > 0) formatWeight(valKg, unit) else "—",
                                        style = MaterialTheme.typography.titleMedium,
                                        fontWeight = FontWeight.ExtraBold
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        // MUSCLE MAP Card (Photos 5, 13, 14, 15)
        item {
            GymCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(lt("MUSCLE MAP"), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, letterSpacing = if (isRtl) 0.sp else 1.sp)
                        SmallPillButton(
                            text = if (mapMode == MuscleMapMode.RECOVERY) lt("Adjust") else lt("Goals"),
                            icon = if (mapMode == MuscleMapMode.RECOVERY) Icons.Rounded.Tune else Icons.Rounded.TrackChanges,
                            onClick = { showGoalDialog = true }
                        )
                    }

                    // 4-Segment Mode Pill Switcher
                    val isDark = MaterialTheme.colorScheme.background.luminance() < 0.5f
                    Surface(
                        color = MaterialTheme.colorScheme.surfaceContainerHigh,
                        shape = CircleShape,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(modifier = Modifier.padding(4.dp)) {
                            MuscleMapMode.entries.forEach { m ->
                                val selected = mapMode == m
                                val pillBg = if (selected) (if (isDark) Color.White else EspressoInk) else Color.Transparent
                                val pillInk = if (selected) (if (isDark) Color(0xFF0E0E0E) else Color.White) else MaterialTheme.colorScheme.onSurfaceVariant
                                Box(
                                    modifier = Modifier
                                        .weight(1f)
                                        .clip(CircleShape)
                                        .background(pillBg)
                                        .clickable { mapMode = m }
                                        .padding(vertical = 8.dp),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(m.localizedLabel(lang), style = MaterialTheme.typography.labelMedium, color = pillInk, maxLines = 1)
                                }
                            }
                        }
                    }

                    // Recovery Header Ring (Photo 13)
                    if (mapMode == MuscleMapMode.RECOVERY) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(14.dp)
                        ) {
                            Box(modifier = Modifier.size(56.dp), contentAlignment = Alignment.Center) {
                                val track = MaterialTheme.colorScheme.surfaceContainerHigh
                                Canvas(modifier = Modifier.fillMaxSize()) {
                                    drawArc(track, 0f, 360f, false, style = Stroke(5.dp.toPx(), cap = StrokeCap.Round))
                                    drawArc(SageFresh, -90f, 360f * (overallRecoveryPct / 100f), false, style = Stroke(5.dp.toPx(), cap = StrokeCap.Round))
                                }
                                Text("$overallRecoveryPct", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.ExtraBold)
                            }
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    tr4(
                                        "Body $overallRecoveryPct% recovered",
                                        "ریکاوری بدن: $overallRecoveryPct٪",
                                        "استشفاء الجسم: $overallRecoveryPct%",
                                        "Körper zu $overallRecoveryPct% erholt"
                                    ),
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold
                                )
                                Text(
                                    text = if (overallRecoveryPct >= 90) lt("Everything is recovered. Good day to train anything.")
                                    else lt("Focus on fresh muscles and let fatigued ones recover."),
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }

                    // Side-by-Side Front + Back Anatomical Muscle Map
                    DualAnatomicalBodyMap(
                        mode = mapMode,
                        muscleValues = muscleMapValues,
                        selectedMuscles = inspectedMuscle?.let { setOf(it) } ?: emptySet(),
                        onMuscleTap = { m -> inspectedMuscle = if (inspectedMuscle == m) null else m }
                    )

                    // Color Legend Bar (matches Photos 13, 14, 15)
                    when (mapMode) {
                        MuscleMapMode.WEEK, MuscleMapMode.THIRTY_DAYS -> {
                            MuscleLegendBar(
                                leftLabel = lt("Untouched"),
                                rightLabel = lt("Full volume"),
                                colors = listOf(Color(0xFF474747), Color(0xFF7B4B34), Color(0xFFB06635), Color(0xFFDE8E35), Color(0xFFF0BE59)),
                                caption = if (completed.isEmpty()) lt("Log a session and your body starts lighting up here.")
                                else lt("Tap any muscle to see weekly volume and sets.")
                            )
                        }
                        MuscleMapMode.RECOVERY -> {
                            MuscleLegendBar(
                                leftLabel = lt("Fatigued"),
                                rightLabel = lt("Fresh"),
                                colors = listOf(Color(0xFFD95C4A), Color(0xFFDE8B4C), Color(0xFFDFB95A), Color(0xFFABA968), SageFresh),
                                caption = lt("Tap a muscle to see how recovered it is. Recent sets weigh more, and harder ones (by RPE) more still.")
                            )
                        }
                        MuscleMapMode.UNTRAINED -> {
                            MuscleLegendBar(
                                leftLabel = lt("Recent"),
                                rightLabel = lt("Long ago"),
                                colors = listOf(Color(0xFF7D9468), Color(0xFFB69A58), Color(0xFFDE8E3E), Color(0xFFD45A38)),
                                caption = if (completed.isEmpty()) lt("Log a session and your body starts lighting up here.")
                                else lt("Orange highlights show muscles waiting longest for attention.")
                            )
                        }
                    }

                    // Tapped muscle callout
                    inspectedMuscle?.let { m ->
                        val valPct = ((muscleMapValues[m] ?: 0f) * 100f).roundToInt()
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceContainerHigh,
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(m.localizedLabel(lang), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                Text(
                                    text = when (mapMode) {
                                        MuscleMapMode.RECOVERY -> tr4("$valPct% fresh", "$valPct٪ آماده", "$valPct% جاهزة", "$valPct% frisch")
                                        MuscleMapMode.UNTRAINED -> if (valPct >= 95) lt("Needs training") else lt("Recently hit")
                                        else -> tr4("$valPct% of volume target", "$valPct٪ از هدف حجم", "$valPct% من هدف الحجم", "$valPct% vom Volumenziel")
                                    },
                                    style = MaterialTheme.typography.labelLarge,
                                    color = PeachAccent
                                )
                            }
                        }
                    }
                }
            }
        }

        // Logged Sessions / History Section
        if (completed.isNotEmpty() || showHistoryList) {
            item {
                Text(lt("RECENT SESSIONS"), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, letterSpacing = if (isRtl) 0.sp else 1.sp)
            }
            if (completed.isEmpty()) {
                item {
                    GymCard(modifier = Modifier.fillMaxWidth()) {
                        Text(
                            lt("No workouts logged yet. Tap the play button below to start."),
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(16.dp)
                        )
                    }
                }
            } else {
                items(completed.take(10), key = { it.session.id }) { item ->
                    val vol = item.exercises.sumOf { ex -> ex.sets.filter { it.isCompleted }.sumOf { it.weightKg * it.reps } }
                    GymCard(modifier = Modifier.fillMaxWidth()) {
                        Row(
                            modifier = Modifier.padding(16.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(localizedRoutineName(item.session.title, lang), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                Text(
                                    "${formatLocalizedShortDate(item.session.startedAt, lang)} · ${formatClock(item.session.durationSeconds)} · ${formatVolume(vol, unit)}",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            IconButton(onClick = { onRepeatSession(item) }) {
                                Icon(Icons.Rounded.Replay, contentDescription = repeatDesc)
                            }
                            IconButton(onClick = { onDeleteSession(item.session.id) }) {
                                Icon(Icons.Rounded.DeleteOutline, contentDescription = deleteDesc)
                            }
                        }
                    }
                }
            }
        }
    }

    if (showWeightDialog) {
        var wt by remember { mutableStateOf("") }
        AlertDialog(
            onDismissRequest = { showWeightDialog = false },
            title = { Text(tr4("Bodyweight (${unit.label})", "وزن بدن (${unit.label})", "وزن الجسم (${unit.label})", "Körpergewicht (${unit.label})")) },
            text = {
                OutlinedTextField(value = wt, onValueChange = { wt = it }, label = { Text(tr4("Weight (${unit.label})", "وزن (${unit.label})", "الوزن (${unit.label})", "Gewicht (${unit.label})")) }, singleLine = true)
            },
            confirmButton = {
                Button(onClick = {
                    val v = wt.toDoubleOrNull()
                    if (v != null && v > 0) {
                        onLogBodyMetric(displayToKg(v, unit), null, null, null, null, null, null, "")
                        showWeightDialog = false
                    }
                }) { Text(lt("Save")) }
            },
            dismissButton = { TextButton(onClick = { showWeightDialog = false }) { Text(lt("Cancel")) } }
        )
    }

    if (showMeasureDialog) {
        var bf by remember { mutableStateOf("") }
        var waist by remember { mutableStateOf("") }
        var arm by remember { mutableStateOf("") }
        AlertDialog(
            onDismissRequest = { showMeasureDialog = false },
            title = { Text(lt("Body Measurements")) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = bf, onValueChange = { bf = it }, label = { Text(lt("Body Fat %")) }, singleLine = true)
                    OutlinedTextField(value = waist, onValueChange = { waist = it }, label = { Text(lt("Waist (cm)")) }, singleLine = true)
                    OutlinedTextField(value = arm, onValueChange = { arm = it }, label = { Text(lt("Arm (cm)")) }, singleLine = true)
                }
            },
            confirmButton = {
                Button(onClick = {
                    onLogBodyMetric(null, bf.toDoubleOrNull(), waist.toDoubleOrNull(), arm.toDoubleOrNull(), null, null, null, "Measurements")
                    showMeasureDialog = false
                }) { Text(lt("Save")) }
            },
            dismissButton = { TextButton(onClick = { showMeasureDialog = false }) { Text(lt("Cancel")) } }
        )
    }

    if (showGoalDialog) {
        var goal by remember { mutableIntStateOf(state.prefs.weeklyGoal) }
        AlertDialog(
            onDismissRequest = { showGoalDialog = false },
            title = { Text(lt("Weekly Training Goal")) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        tr4("$goal workouts per week", "$goal تمرین در هفته", "$goal تمارين في الأسبوع", "$goal Workouts pro Woche"),
                        style = MaterialTheme.typography.titleMedium
                    )
                    Slider(value = goal.toFloat(), onValueChange = { goal = it.roundToInt() }, valueRange = 1f..7f, steps = 5)
                }
            },
            confirmButton = {
                Button(onClick = { onSetWeeklyGoal(goal); showGoalDialog = false }) { Text(lt("Save")) }
            },
            dismissButton = { TextButton(onClick = { showGoalDialog = false }) { Text(lt("Cancel")) } }
        )
    }
}

@Composable
private fun ChecklistRow(title: String, done: Boolean, onClick: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() }
            .padding(vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Icon(
            imageVector = if (done) Icons.Rounded.CheckCircle else Icons.Rounded.RadioButtonUnchecked,
            contentDescription = null,
            tint = if (done) SageFresh else MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.size(20.dp)
        )
        Text(
            text = title,
            style = MaterialTheme.typography.bodyLarge,
            modifier = Modifier.weight(1f),
            color = if (done) MaterialTheme.colorScheme.onSurfaceVariant else MaterialTheme.colorScheme.onSurface
        )
        Icon(Icons.Rounded.ChevronRight, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.size(18.dp))
    }
}

@Composable
private fun MetricBox(label: String, value: String, unitSuffix: String?, modifier: Modifier = Modifier) {
    GymCard(modifier = modifier) {
        Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, letterSpacing = 0.8.sp)
            Row(verticalAlignment = Alignment.Bottom) {
                Text(value, style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.ExtraBold)
                if (unitSuffix != null) {
                    Text(" $unitSuffix", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        }
    }
}

@Composable
private fun MuscleLegendBar(
    leftLabel: String,
    rightLabel: String,
    colors: List<Color>,
    caption: String
) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Text(leftLabel, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Row(modifier = Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                colors.forEach { c ->
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .height(7.dp)
                            .clip(CircleShape)
                            .background(c)
                    )
                }
            }
            Text(rightLabel, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        Text(caption, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}
