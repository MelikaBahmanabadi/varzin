package com.varzin.app.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.varzin.app.data.model.*
import com.varzin.app.domain.science.AppLanguage
import com.varzin.app.ui.components.ExerciseArtView
import com.varzin.app.ui.components.GymCard
import com.varzin.app.ui.components.LocalAppLanguage
import com.varzin.app.ui.components.tr4
import com.varzin.app.ui.i18n.localizedGoalLabel
import com.varzin.app.ui.i18n.localizedLabel
import com.varzin.app.ui.theme.PeachAccent
import com.varzin.app.ui.theme.SageFresh
import com.varzin.app.ui.theme.WaterBlue
import java.util.UUID

private val WORKOUT_GOALS = listOf("HYPERTROPHY", "FAT_LOSS", "STRENGTH", "RECOMPOSITION", "ENDURANCE")

private data class EditableSetGroup(
    val id: String = "wex_${UUID.randomUUID().toString().take(8)}",
    val exerciseSlug: String,
    val exerciseName: String,
    val setsCount: Int = 3,
    val targetReps: Int = 10,
    val targetWeightKg: Double = 20.0,
    val restSeconds: Int = 90,
    val notes: String = ""
)

private data class EditableDay(
    val id: String = "day_${UUID.randomUUID().toString().take(8)}",
    val title: String,
    val exercises: List<EditableSetGroup> = emptyList()
)

/**
 * Full-screen Coach Workout Program Builder featuring the complete 473-exercise library
 * browsable right inside the builder with search, muscle filters, thumbnails, and inline add/edit.
 */
@Composable
fun CoachWorkoutBuilderDialog(
    coachId: String,
    initialProgram: WorkoutProgram? = null,
    initialClientId: String? = null,
    clients: List<ClientRecord>,
    allExercises: List<ExerciseDefinition>,
    onDismiss: () -> Unit,
    onSave: (program: WorkoutProgram, assignClientId: String?) -> Unit
) {
    val lang = LocalAppLanguage.current
    val isRtl = lang == AppLanguage.FA || lang == AppLanguage.AR

    var name by remember(initialProgram) { mutableStateOf(initialProgram?.name ?: "") }
    var description by remember(initialProgram) { mutableStateOf(initialProgram?.description ?: "") }
    var goal by remember(initialProgram) { mutableStateOf(initialProgram?.goal ?: "HYPERTROPHY") }
    var weeks by remember(initialProgram) { mutableStateOf((initialProgram?.weeksCount ?: 4).toString()) }
    var selectedClientId by remember(initialClientId) { mutableStateOf(initialClientId) }

    val defaultDayTitle = tr4("Day 1", "روز ۱", "اليوم 1", "Tag 1")
    val days = remember(initialProgram) {
        val loaded = initialProgram?.days?.sortedBy { it.dayNumber }?.map { d ->
            EditableDay(
                id = d.id,
                title = d.title,
                exercises = d.exercises.sortedBy { it.orderIndex }.map { ex ->
                    EditableSetGroup(
                        id = ex.id,
                        exerciseSlug = ex.exerciseSlug,
                        exerciseName = ex.exerciseName,
                        setsCount = ex.sets.size.coerceAtLeast(1),
                        targetReps = ex.sets.firstOrNull()?.targetReps ?: 10,
                        targetWeightKg = ex.sets.firstOrNull()?.targetWeightKg ?: 0.0,
                        restSeconds = ex.restSeconds,
                        notes = ex.notes
                    )
                }
            )
        }.orEmpty()
        mutableStateListOf<EditableDay>().apply {
            if (loaded.isNotEmpty()) addAll(loaded) else add(EditableDay(title = defaultDayTitle))
        }
    }

    var activeDayIdx by remember { mutableIntStateOf(0) }
    val safeDayIdx = activeDayIdx.coerceIn(0, (days.size - 1).coerceAtLeast(0))
    val activeDay = days.getOrNull(safeDayIdx)

    // Inline full exercise library browser state
    var showLibraryPanel by remember { mutableStateOf(true) }
    var libQuery by remember { mutableStateOf("") }
    var libMuscle by remember { mutableStateOf<MuscleGroup?>(null) }

    val filteredLibrary = remember(allExercises, libQuery, libMuscle, lang) {
        allExercises.filter { ex ->
            (libMuscle == null || ex.primaryMuscle == libMuscle) &&
                (libQuery.isBlank() ||
                    ex.name.contains(libQuery, ignoreCase = true) ||
                    ex.primaryMuscle.label.contains(libQuery, ignoreCase = true) ||
                    ex.primaryMuscle.localizedLabel(lang).contains(libQuery, ignoreCase = true) ||
                    ex.equipment.label.contains(libQuery, ignoreCase = true) ||
                    ex.equipment.localizedLabel(lang).contains(libQuery, ignoreCase = true))
        }
    }

    val totalExercisesCount = days.sumOf { it.exercises.size }
    val canSave = name.isNotBlank() && totalExercisesCount > 0

    val saveAndClose: () -> Unit = {
        val now = System.currentTimeMillis()
        val progId = initialProgram?.id ?: "prog_${UUID.randomUUID().toString().take(10)}"
        val builtDays = days.mapIndexed { dIdx, d ->
            val dayId = d.id.ifBlank { "day_${UUID.randomUUID().toString().take(8)}" }
            val builtEx = d.exercises.mapIndexed { eIdx, e ->
                val exId = e.id.ifBlank { "wex_${UUID.randomUUID().toString().take(8)}" }
                WorkoutExerciseItem(
                    id = exId,
                    dayId = dayId,
                    exerciseSlug = e.exerciseSlug,
                    exerciseName = e.exerciseName,
                    orderIndex = eIdx,
                    restSeconds = e.restSeconds.coerceIn(15, 300),
                    notes = e.notes.trim(),
                    sets = (1..e.setsCount.coerceIn(1, 12)).map { sNum ->
                        ExerciseSetTarget(
                            id = "set_${UUID.randomUUID().toString().take(8)}",
                            workoutExerciseId = exId,
                            setNumber = sNum,
                            setType = "NORMAL",
                            targetReps = e.targetReps.coerceIn(1, 100),
                            targetWeightKg = e.targetWeightKg.coerceAtLeast(0.0),
                            rpe = null,
                            createdAt = now,
                            updatedAt = now
                        )
                    },
                    createdAt = now,
                    updatedAt = now
                )
            }
            val dayLabel = when (lang) {
                AppLanguage.FA -> "روز ${dIdx + 1}"
                AppLanguage.AR -> "اليوم ${dIdx + 1}"
                AppLanguage.DE -> "Tag ${dIdx + 1}"
                AppLanguage.EN -> "Day ${dIdx + 1}"
            }
            WorkoutDay(
                id = dayId,
                programId = progId,
                dayNumber = dIdx + 1,
                title = d.title.trim().ifBlank { dayLabel },
                exercises = builtEx,
                createdAt = now,
                updatedAt = now
            )
        }
        val program = WorkoutProgram(
            id = progId,
            coachId = initialProgram?.coachId?.ifBlank { coachId } ?: coachId,
            name = name.trim(),
            description = description.trim(),
            goal = goal,
            weeksCount = weeks.toIntOrNull()?.coerceIn(1, 52) ?: 4,
            days = builtDays,
            isDemo = initialProgram?.isDemo ?: false,
            createdAt = initialProgram?.createdAt ?: now,
            updatedAt = now
        )
        onSave(program, selectedClientId)
    }

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false, decorFitsSystemWindows = false)
    ) {
        BackHandler(onBack = onDismiss)
        Surface(
            modifier = Modifier.fillMaxSize(),
            color = MaterialTheme.colorScheme.background
        ) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .windowInsetsPadding(WindowInsets.safeDrawing)
            ) {
                // Top Bar
                Surface(
                    color = MaterialTheme.colorScheme.surfaceContainerLow,
                    tonalElevation = 2.dp
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            modifier = Modifier.weight(1f)
                        ) {
                            IconButton(onClick = onDismiss) {
                                Icon(
                                    Icons.Rounded.Close,
                                    contentDescription = tr4("Close", "بستن", "إغلاق", "Schließen")
                                )
                            }
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = if (initialProgram == null)
                                        tr4("New Workout Plan", "برنامه تمرین جدید", "برنامج تمرين جديد", "Neuer Trainingsplan")
                                    else
                                        tr4("Edit Workout Plan", "ویرایش برنامه تمرین", "تعديل برنامج التمرين", "Trainingsplan bearbeiten"),
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Text(
                                    text = tr4(
                                        "${days.size} day(s) · $totalExercisesCount exercise(s)",
                                        "${days.size} روز · $totalExercisesCount حرکت",
                                        "${days.size} أيام · $totalExercisesCount تمارين",
                                        "${days.size} Tag(e) · $totalExercisesCount Üb."
                                    ),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = PeachAccent
                                )
                            }
                        }
                        Button(
                            onClick = saveAndClose,
                            enabled = canSave,
                            colors = ButtonDefaults.buttonColors(
                                containerColor = PeachAccent,
                                contentColor = Color(0xFF0E0E0E)
                            ),
                            shape = CircleShape,
                            modifier = Modifier.defaultMinSize(minHeight = 48.dp).testTag("workout_builder_save_btn")
                        ) {
                            Icon(Icons.Rounded.Check, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(4.dp))
                            Text(tr4("Save", "ذخیره", "حفظ", "Speichern"), fontWeight = FontWeight.Bold)
                        }
                    }
                }

                LazyColumn(
                    modifier = Modifier.weight(1f).fillMaxWidth(),
                    contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 36.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    // Program Metadata
                    item {
                        GymCard(modifier = Modifier.fillMaxWidth()) {
                            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                OutlinedTextField(
                                    value = name,
                                    onValueChange = { name = it },
                                    label = { Text(tr4("Program Name *", "نام برنامه تمرینی *", "اسم البرنامج *", "Programmname *")) },
                                    placeholder = { Text(tr4("e.g. Hypertrophy 4-Day Split", "مثلاً: برنامه ۴ روزه عضله‌سازی", "مثال: برنامج 4 أيام", "z.B. 4-Tage-Split")) },
                                    singleLine = true,
                                    shape = RoundedCornerShape(14.dp),
                                    modifier = Modifier.fillMaxWidth().testTag("workout_builder_name_input")
                                )
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    OutlinedTextField(
                                        value = description,
                                        onValueChange = { description = it },
                                        label = { Text(tr4("Coach Notes", "توضیحات مربی", "ملاحظات المدرب", "Hinweise")) },
                                        singleLine = true,
                                        shape = RoundedCornerShape(14.dp),
                                        modifier = Modifier.weight(1f)
                                    )
                                    OutlinedTextField(
                                        value = weeks,
                                        onValueChange = { weeks = it.filter(Char::isDigit).take(2) },
                                        label = { Text(tr4("Weeks", "هفته", "أسابيع", "Wochen")) },
                                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                        singleLine = true,
                                        shape = RoundedCornerShape(14.dp),
                                        modifier = Modifier.width(86.dp)
                                    )
                                }

                                Text(
                                    tr4("Goal", "هدف برنامه", "الهدف", "Ziel"),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    items(WORKOUT_GOALS) { g ->
                                        FilterChip(
                                            selected = goal == g,
                                            onClick = { goal = g },
                                            label = { Text(localizedGoalLabel(g, lang)) }
                                        )
                                    }
                                }

                                if (clients.isNotEmpty()) {
                                    Text(
                                        tr4("Assign to Client (Optional)", "انتساب به شاگرد (اختیاری)", "تعيين لمتدرب (اختياري)", "Klient zuweisen (optional)"),
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        item {
                                            FilterChip(
                                                selected = selectedClientId == null,
                                                onClick = { selectedClientId = null },
                                                label = { Text(tr4("Template only", "فقط قالب", "قالب فقط", "Nur Vorlage")) }
                                            )
                                        }
                                        items(clients, key = { it.id }) { cli ->
                                            FilterChip(
                                                selected = selectedClientId == cli.id,
                                                onClick = { selectedClientId = cli.id },
                                                label = { Text(cli.displayName) }
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }

                    // Day Tabs Selector
                    item {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                                items(days.size) { idx ->
                                    val d = days[idx]
                                    val selected = idx == safeDayIdx
                                    FilterChip(
                                        selected = selected,
                                        onClick = { activeDayIdx = idx },
                                        label = {
                                            Text(
                                                "${tr4("Day", "روز", "يوم", "Tag")} ${idx + 1} (${d.exercises.size})",
                                                fontWeight = if (selected) FontWeight.Bold else FontWeight.Normal
                                            )
                                        }
                                    )
                                }
                                item {
                                    AssistChip(
                                        onClick = {
                                            val nextNum = days.size + 1
                                            val nextTitle = when (lang) {
                                                AppLanguage.FA -> "روز $nextNum"
                                                AppLanguage.AR -> "اليوم $nextNum"
                                                AppLanguage.DE -> "Tag $nextNum"
                                                AppLanguage.EN -> "Day $nextNum"
                                            }
                                            days.add(EditableDay(title = nextTitle))
                                            activeDayIdx = days.lastIndex
                                        },
                                        leadingIcon = { Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(18.dp)) },
                                        label = { Text(tr4("Add Day", "روز جدید", "إضافة يوم", "Tag +")) },
                                        modifier = Modifier.testTag("workout_builder_add_day_btn")
                                    )
                                }
                            }

                            if (activeDay != null) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    OutlinedTextField(
                                        value = activeDay.title,
                                        onValueChange = { newTitle ->
                                            days[safeDayIdx] = activeDay.copy(title = newTitle)
                                        },
                                        label = { Text(tr4("Day ${safeDayIdx + 1} Title", "عنوان روز ${safeDayIdx + 1}", "عنوان اليوم ${safeDayIdx + 1}", "Titel Tag ${safeDayIdx + 1}")) },
                                        singleLine = true,
                                        shape = RoundedCornerShape(14.dp),
                                        modifier = Modifier.weight(1f)
                                    )
                                    if (days.size > 1) {
                                        IconButton(
                                            onClick = {
                                                days.removeAt(safeDayIdx)
                                                activeDayIdx = (safeDayIdx - 1).coerceAtLeast(0)
                                            }
                                        ) {
                                            Icon(
                                                Icons.Rounded.DeleteOutline,
                                                contentDescription = tr4("Remove day", "حذف روز", "حذف اليوم", "Tag löschen"),
                                                tint = MaterialTheme.colorScheme.error
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }

                    // Selected Exercises in Active Day
                    if (activeDay != null && activeDay.exercises.isNotEmpty()) {
                        item {
                            Text(
                                tr4(
                                    "EXERCISES IN THIS DAY (${activeDay.exercises.size})",
                                    "حرکات این روز (${activeDay.exercises.size})",
                                    "تمارين هذا اليوم (${activeDay.exercises.size})",
                                    "ÜBUNGEN AN DIESEM TAG (${activeDay.exercises.size})"
                                ),
                                style = MaterialTheme.typography.labelSmall,
                                color = SageFresh,
                                fontWeight = FontWeight.Bold
                            )
                        }
                        items(activeDay.exercises.size, key = { "${activeDay.id}_${activeDay.exercises[it].id}" }) { exIdx ->
                            val item = activeDay.exercises[exIdx]
                            GymCard(modifier = Modifier.fillMaxWidth()) {
                                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                                    ) {
                                        ExerciseArtView(
                                            slug = item.exerciseSlug,
                                            animate = false,
                                            modifier = Modifier
                                                .size(48.dp)
                                                .clip(RoundedCornerShape(12.dp))
                                                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(12.dp))
                                        )
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(
                                                text = item.exerciseName,
                                                style = MaterialTheme.typography.titleSmall,
                                                fontWeight = FontWeight.Bold,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                            Text(
                                                text = "${item.setsCount} × ${item.targetReps} · ${if (item.targetWeightKg > 0) "${item.targetWeightKg.toInt()} kg · " else ""}${item.restSeconds}s",
                                                style = MaterialTheme.typography.labelSmall,
                                                color = PeachAccent
                                            )
                                        }
                                        IconButton(
                                            onClick = {
                                                val updated = activeDay.exercises.toMutableList().apply { removeAt(exIdx) }
                                                days[safeDayIdx] = activeDay.copy(exercises = updated)
                                            }
                                        ) {
                                            Icon(
                                                Icons.Rounded.Close,
                                                contentDescription = tr4("Remove exercise", "حذف حرکت", "إزالة التمرين", "Übung entfernen")
                                            )
                                        }
                                    }

                                    // Compact Sets / Reps / Weight / Rest Row
                                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        CompactNumField(
                                            label = tr4("Sets", "ست", "جولات", "Sätze"),
                                            value = item.setsCount.toString(),
                                            onChange = { v ->
                                                val parsed = v.filter(Char::isDigit).toIntOrNull()?.coerceIn(1, 12) ?: item.setsCount
                                                val updated = activeDay.exercises.toMutableList()
                                                updated[exIdx] = item.copy(setsCount = parsed)
                                                days[safeDayIdx] = activeDay.copy(exercises = updated)
                                            },
                                            modifier = Modifier.weight(1f)
                                        )
                                        CompactNumField(
                                            label = tr4("Reps", "تکرار", "تكرار", "Wdh."),
                                            value = item.targetReps.toString(),
                                            onChange = { v ->
                                                val parsed = v.filter(Char::isDigit).toIntOrNull()?.coerceIn(1, 100) ?: item.targetReps
                                                val updated = activeDay.exercises.toMutableList()
                                                updated[exIdx] = item.copy(targetReps = parsed)
                                                days[safeDayIdx] = activeDay.copy(exercises = updated)
                                            },
                                            modifier = Modifier.weight(1f)
                                        )
                                        CompactNumField(
                                            label = tr4("kg", "kg", "kg", "kg"),
                                            value = if (item.targetWeightKg == 0.0) "" else item.targetWeightKg.toInt().toString(),
                                            onChange = { v ->
                                                val parsed = v.toDoubleOrNull() ?: 0.0
                                                val updated = activeDay.exercises.toMutableList()
                                                updated[exIdx] = item.copy(targetWeightKg = parsed)
                                                days[safeDayIdx] = activeDay.copy(exercises = updated)
                                            },
                                            modifier = Modifier.weight(1f)
                                        )
                                        CompactNumField(
                                            label = tr4("Rest(s)", "استراحت", "راحة", "Pause"),
                                            value = item.restSeconds.toString(),
                                            onChange = { v ->
                                                val parsed = v.filter(Char::isDigit).toIntOrNull()?.coerceIn(15, 300) ?: item.restSeconds
                                                val updated = activeDay.exercises.toMutableList()
                                                updated[exIdx] = item.copy(restSeconds = parsed)
                                                days[safeDayIdx] = activeDay.copy(exercises = updated)
                                            },
                                            modifier = Modifier.weight(1f)
                                        )
                                    }

                                    OutlinedTextField(
                                        value = item.notes,
                                        onValueChange = { note ->
                                            val updated = activeDay.exercises.toMutableList()
                                            updated[exIdx] = item.copy(notes = note)
                                            days[safeDayIdx] = activeDay.copy(exercises = updated)
                                        },
                                        placeholder = { Text(tr4("Coaching cue / tempo (optional)", "نکته فنی یا تمپو (اختیاری)", "ملاحظة فنية (اختياري)", "Hinweis (optional)")) },
                                        singleLine = true,
                                        textStyle = MaterialTheme.typography.bodySmall,
                                        shape = RoundedCornerShape(10.dp),
                                        modifier = Modifier.fillMaxWidth()
                                    )
                                }
                            }
                        }
                    }

                    // Inline Full Exercise Library Header
                    item {
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceContainerHigh,
                            shape = RoundedCornerShape(16.dp),
                            border = BorderStroke(1.dp, PeachAccent.copy(alpha = 0.45f)),
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { showLibraryPanel = !showLibraryPanel }
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                    Icon(Icons.Rounded.FitnessCenter, contentDescription = null, tint = PeachAccent)
                                    Column {
                                        Text(
                                            tr4(
                                                "Exercise Library (${allExercises.size})",
                                                "بانک کامل حرکات (${allExercises.size} حرکت)",
                                                "مكتبة التمارين (${allExercises.size})",
                                                "Übungsbibliothek (${allExercises.size})"
                                            ),
                                            style = MaterialTheme.typography.titleSmall,
                                            fontWeight = FontWeight.Bold
                                        )
                                        Text(
                                            tr4(
                                                "Browse and tap + to add straight to ${activeDay?.title ?: "day"}",
                                                "جستجو کنید و با + مستقیم به ${activeDay?.title ?: "روز"} اضافه کنید",
                                                "تصفح واضغط + للإضافة مباشرة",
                                                "Suchen und mit + direkt hinzufügen"
                                            ),
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                                Icon(
                                    if (showLibraryPanel) Icons.Rounded.ExpandLess else Icons.Rounded.ExpandMore,
                                    contentDescription = null,
                                    tint = PeachAccent
                                )
                            }
                        }
                    }

                    if (showLibraryPanel) {
                        item {
                            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                OutlinedTextField(
                                    value = libQuery,
                                    onValueChange = { libQuery = it },
                                    placeholder = {
                                        Text(
                                            tr4(
                                                "Search 473 exercises by name, muscle, equipment...",
                                                "جستجو بین ۴۷۳ حرکت (نام، عضله، وسیله)...",
                                                "ابحث بين 473 تمرينًا...",
                                                "473 Übungen suchen..."
                                            )
                                        )
                                    },
                                    leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
                                    trailingIcon = {
                                        if (libQuery.isNotEmpty()) {
                                            IconButton(onClick = { libQuery = "" }) {
                                                Icon(Icons.Rounded.Close, contentDescription = tr4("Clear", "پاک کردن", "مسح", "Leeren"))
                                            }
                                        }
                                    },
                                    singleLine = true,
                                    shape = CircleShape,
                                    modifier = Modifier.fillMaxWidth().testTag("workout_builder_lib_search")
                                )
                                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    item {
                                        FilterChip(
                                            selected = libMuscle == null,
                                            onClick = { libMuscle = null },
                                            label = { Text(tr4("All (${allExercises.size})", "همه (${allExercises.size})", "الكل", "Alle")) }
                                        )
                                    }
                                    items(MuscleGroup.entries) { m ->
                                        FilterChip(
                                            selected = libMuscle == m,
                                            onClick = { libMuscle = if (libMuscle == m) null else m },
                                            label = { Text(m.localizedLabel(lang)) }
                                        )
                                    }
                                }
                            }
                        }

                        items(filteredLibrary.take(80), key = { "lib_${it.slug}" }) { ex ->
                            val countInDay = activeDay?.exercises?.count { it.exerciseSlug == ex.slug } ?: 0
                            Surface(
                                color = if (countInDay > 0) PeachAccent.copy(alpha = 0.08f) else MaterialTheme.colorScheme.surfaceContainer,
                                shape = RoundedCornerShape(14.dp),
                                border = BorderStroke(
                                    1.dp,
                                    if (countInDay > 0) PeachAccent.copy(alpha = 0.55f) else MaterialTheme.colorScheme.outline
                                ),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(14.dp))
                                    .clickable {
                                        if (activeDay != null) {
                                            val next = EditableSetGroup(
                                                exerciseSlug = ex.slug,
                                                exerciseName = ex.name,
                                                setsCount = 3,
                                                targetReps = 10,
                                                targetWeightKg = 0.0,
                                                restSeconds = 90
                                            )
                                            days[safeDayIdx] = activeDay.copy(exercises = activeDay.exercises + next)
                                        }
                                    }
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    ExerciseArtView(
                                        slug = ex.slug,
                                        animate = false,
                                        modifier = Modifier
                                            .size(48.dp)
                                            .clip(RoundedCornerShape(12.dp))
                                            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(12.dp))
                                    )
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = ex.name,
                                            style = MaterialTheme.typography.bodyMedium,
                                            fontWeight = FontWeight.Bold,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                        Text(
                                            text = "${ex.primaryMuscle.localizedLabel(lang)} · ${ex.equipment.localizedLabel(lang)}",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    }
                                    if (countInDay > 0) {
                                        Surface(color = SageFresh.copy(alpha = 0.2f), shape = CircleShape) {
                                            Text(
                                                text = "×$countInDay",
                                                color = SageFresh,
                                                style = MaterialTheme.typography.labelSmall,
                                                fontWeight = FontWeight.Bold,
                                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                            )
                                        }
                                    }
                                    Surface(
                                        color = if (countInDay > 0) SageFresh else PeachAccent,
                                        shape = CircleShape,
                                        modifier = Modifier.size(36.dp)
                                    ) {
                                        Box(contentAlignment = Alignment.Center) {
                                            Icon(
                                                imageVector = Icons.Rounded.Add,
                                                contentDescription = tr4("Add exercise", "افزودن حرکت", "إضافة التمرين", "Übung hinzufügen"),
                                                tint = Color(0xFF0E0E0E),
                                                modifier = Modifier.size(20.dp)
                                            )
                                        }
                                    }
                                }
                            }
                        }

                        if (filteredLibrary.size > 80) {
                            item {
                                Text(
                                    text = tr4(
                                        "Showing first 80 of ${filteredLibrary.size} exercises — use search or muscle filter to narrow down.",
                                        "نمایش ۸۰ حرکت اول از ${filteredLibrary.size} حرکت — برای نتایج دقیق‌تر جستجو یا فیلتر عضله را بزنید.",
                                        "عرض أول 80 من ${filteredLibrary.size} تمرينًا — استخدم البحث للتضييق.",
                                        "Zeige 80 von ${filteredLibrary.size} Übungen — nutze die Suche."
                                    ),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.padding(vertical = 4.dp)
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun CompactNumField(
    label: String,
    value: String,
    onChange: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    OutlinedTextField(
        value = value,
        onValueChange = onChange,
        label = { Text(label, maxLines = 1, overflow = TextOverflow.Ellipsis) },
        singleLine = true,
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
        textStyle = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Bold),
        shape = RoundedCornerShape(10.dp),
        modifier = modifier
    )
}
