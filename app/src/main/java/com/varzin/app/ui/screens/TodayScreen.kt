package com.varzin.app.ui.screens

import com.varzin.app.ui.i18n.lt

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.varzin.app.data.local.RoutineEntity
import com.varzin.app.data.model.AssignmentStatus
import com.varzin.app.data.model.ExerciseDefinition
import com.varzin.app.data.model.SessionStatus
import com.varzin.app.data.model.WorkoutDay
import com.varzin.app.data.model.WorkoutProgram
import com.varzin.app.data.repository.GymRepository
import com.varzin.app.ui.components.*
import com.varzin.app.ui.theme.*
import com.varzin.app.ui.viewmodel.GymUiState
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import kotlin.math.roundToInt

@Composable
fun TodayScreen(
    state: GymUiState,
    elapsedSeconds: Long,
    onStartWorkoutSheet: () -> Unit,
    onStartRoutine: (RoutineEntity) -> Unit,
    onResumeActive: () -> Unit,
    onOpenProgress: () -> Unit,
    onOpenExercises: () -> Unit,
    onOpenExerciseDetail: (ExerciseDefinition) -> Unit,
    onOpenRoutines: () -> Unit,
    onOpenTools: () -> Unit,
    onOpenJournal: () -> Unit,
    onOpenNutrition: () -> Unit,
    onOpenRecovery: () -> Unit,
    onOpenRoutes: () -> Unit,
    onOpenCoach: () -> Unit,
    onOpenGymHub: () -> Unit = {},
    onLinkCoachByCode: (String) -> Unit = {},
    onUnlinkCoach: () -> Unit = {},
    onStartProgramDay: (WorkoutProgram, WorkoutDay) -> Unit = { _, _ -> },
    onStartScheduledSession: (Long) -> Unit = {}
) {
    val activeLang = state.prefs.appLanguage
    val todayLabel = remember(activeLang) {
        formatLocalizedTodayDate(System.currentTimeMillis(), activeLang)
    }
    val todayDow = ((Calendar.getInstance().get(Calendar.DAY_OF_WEEK) + 5) % 7) + 1 // 1=Mon..7=Sun
    val plannedRoutine = state.routines.firstOrNull { r ->
        r.scheduledDaysCsv.split(",").mapNotNull { it.trim().toIntOrNull() }.contains(todayDow)
    } ?: state.routines.firstOrNull()

    val completedSessions = remember(state.sessions) {
        state.sessions.filter { it.session.finishedAt != null }
    }

    val weekStart = remember {
        Calendar.getInstance().apply {
            firstDayOfWeek = Calendar.MONDAY
            set(Calendar.DAY_OF_WEEK, Calendar.MONDAY)
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }.timeInMillis
    }
    val weekSessions = remember(completedSessions, weekStart) {
        completedSessions.filter { it.session.startedAt >= weekStart }
    }
    val weekVolumeTonnes = remember(weekSessions) {
        weekSessions.sumOf { s ->
            s.exercises.sumOf { ex -> ex.sets.filter { it.isCompleted }.sumOf { it.weightKg * it.reps } }
        } / 1000.0
    }
    val weekSets = remember(weekSessions) {
        weekSessions.sumOf { s -> s.exercises.sumOf { ex -> ex.sets.count { it.isCompleted } } }
    }
    val weekPrs = remember(weekSessions) {
        if (weekSessions.isEmpty()) 0 else weekSessions.flatMap { it.exercises }.map { it.exercise.exerciseSlug }.distinct().size
    }

    val trainedStamps = remember(completedSessions) {
        completedSessions.map { GymRepository.todayStamp(it.session.startedAt) }.toSet()
    }

    val recommended = remember(state.exercises) {
        val preferredSlugs = listOf("barbell-bent-over-row", "barbell-curl", "dumbbell-bench-press", "squat", "pull-up", "lateral-raise")
        val bySlug = state.exercises.associateBy { it.slug }
        val picks = preferredSlugs.mapNotNull { bySlug[it] }
        if (picks.size >= 4) picks else state.exercises.take(6)
    }

    val weeklyRecoveryMin = remember(state.recoveryLogs, weekStart) {
        state.recoveryLogs.filter { it.timestamp >= weekStart }.sumOf { it.durationSeconds } / 60
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 108.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Top Header: TODAY / Monday, Dec 14 + Flame Streak Pill
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = lt("TODAY"),
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        letterSpacing = 1.2.sp
                    )
                    Text(
                        text = todayLabel,
                        style = MaterialTheme.typography.headlineMedium,
                        color = MaterialTheme.colorScheme.onBackground
                    )
                }

                Surface(
                    shape = CircleShape,
                    color = MaterialTheme.colorScheme.surfaceContainer,
                    modifier = Modifier
                        .border(1.dp, MaterialTheme.colorScheme.outline, CircleShape)
                        .clickable { onOpenProgress() }
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 9.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.LocalFireDepartment,
                            contentDescription = lt("Streak"),
                            tint = PeachAccent,
                            modifier = Modifier.size(18.dp)
                        )
                        Text(
                            text = "${state.streakDays}",
                            style = MaterialTheme.typography.labelLarge,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }
                }
            }
        }

        // Active Workout Resume Banner (if running)
        if (state.activeSession != null) {
            item {
                GymCard(
                    containerColor = PeachAccent.copy(alpha = 0.16f),
                    onClick = onResumeActive,
                    modifier = Modifier.fillMaxWidth().testTag("resume_session_banner")
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(16.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(lt("WORKOUT IN PROGRESS"), style = MaterialTheme.typography.labelSmall, color = PeachAccent)
                            Text(state.activeSession.session.title, style = MaterialTheme.typography.titleLarge)
                            val doneSets = state.activeSession.exercises.sumOf { ex -> ex.sets.count { it.isCompleted } }
                            Text(
                                "${formatClock(elapsedSeconds)} · ${tr4("$doneSets sets done", "$doneSets ست انجام شده", "$doneSets مجموعات مكتملة", "$doneSets Sätze erledigt")}",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        GymPillButton(text = lt("Resume"), icon = Icons.Rounded.PlayArrow, onClick = onResumeActive, height = 42.dp)
                    }
                }
            }
        }

        // Coach Assigned Programs, Scheduled Sessions & Pinned Coach Notes for Athlete
        val linkedClient = state.currentClientRecord
        val athleteAssignments = linkedClient?.let { cli ->
            state.assignments.filter { it.clientId == cli.id && it.status == AssignmentStatus.ACTIVE }
        }.orEmpty()
        val athleteNotes = linkedClient?.let { cli ->
            state.coachNotes.filter { it.clientId == cli.id }
        }.orEmpty()
        val scheduledForAthlete = linkedClient?.let { cli ->
            state.sessions.filter { it.session.clientId == cli.id && it.session.status == SessionStatus.SCHEDULED }
        }.orEmpty()

        if (athleteAssignments.isNotEmpty() || athleteNotes.isNotEmpty() || scheduledForAthlete.isNotEmpty()) {
            item {
                GymCard(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(Icons.Rounded.AssignmentInd, contentDescription = null, tint = PeachAccent)
                            Text(lt("COACH PLAN & NOTES"), style = MaterialTheme.typography.labelSmall, color = PeachAccent, letterSpacing = 1.sp)
                        }
                        athleteAssignments.forEach { asgn ->
                            val prog = state.programs.firstOrNull { it.id == asgn.programId }
                            if (prog != null) {
                                Text(prog.name, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                if (asgn.notes.isNotBlank()) {
                                    Text(asgn.notes, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    items(prog.days) { day ->
                                        FilledTonalButton(
                                            onClick = { onStartProgramDay(prog, day) },
                                            modifier = Modifier.defaultMinSize(minHeight = 48.dp)
                                        ) {
                                            Icon(Icons.Rounded.PlayArrow, contentDescription = null, modifier = Modifier.size(16.dp))
                                            Spacer(Modifier.width(4.dp))
                                            Text("D${day.dayNumber}: ${day.title}")
                                        }
                                    }
                                }
                            }
                        }
                        scheduledForAthlete.take(2).forEach { sess ->
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text("${tr4("Scheduled:", "زمان‌بندی‌شده:", "مجدول:", "Geplant:")} ${sess.session.title}", style = MaterialTheme.typography.bodySmall, modifier = Modifier.weight(1f))
                                TextButton(onClick = { onStartScheduledSession(sess.session.id) }) { Text(lt("Start")) }
                            }
                        }
                        athleteNotes.filter { it.pinned }.take(2).forEach { note ->
                            Surface(color = MaterialTheme.colorScheme.surfaceContainerHigh, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth()) {
                                Column(modifier = Modifier.padding(10.dp)) {
                                    Text(note.title.ifBlank { tr4("Coach Cue", "نکته مربی", "توجيه المدرب", "Trainer-Hinweis") }, style = MaterialTheme.typography.labelLarge, color = PeachAccent)
                                    Text(note.content, style = MaterialTheme.typography.bodySmall)
                                }
                            }
                        }
                    }
                }
            }
        }

        // Coach Invite Link Card + Gym Hub Shortcut (Barzin features)
        item {
            var inviteInput by remember { mutableStateOf("") }
            val linkedCoach = state.linkedCoachProfile
            GymCard(modifier = Modifier.fillMaxWidth().testTag("today_coach_link_card")) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(Icons.Rounded.VerifiedUser, contentDescription = null, tint = SageFresh, modifier = Modifier.size(20.dp))
                            Text(
                                text = tr4("COACH CONNECTION", "اتصال به مربی", "الربط بالمدرب", "TRAINERVERBINDUNG"),
                                style = MaterialTheme.typography.labelSmall,
                                color = SageFresh,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 1.sp
                            )
                        }
                        if (linkedCoach != null) {
                            TextButton(
                                onClick = onUnlinkCoach,
                                modifier = Modifier.defaultMinSize(minHeight = 48.dp).testTag("unlink_coach_btn")
                            ) {
                                Text(tr4("Unlink", "قطع اتصال", "فصل", "Trennen"), color = CoralFatigued)
                            }
                        }
                    }
                    if (linkedCoach != null) {
                        Text(
                            text = tr4(
                                "Linked to ${linkedCoach.displayName} (${linkedCoach.inviteCode})",
                                "متصل به مربی ${linkedCoach.displayName} (${linkedCoach.inviteCode})",
                                "مرتبط بالمدرب ${linkedCoach.displayName} (${linkedCoach.inviteCode})",
                                "Verbunden mit ${linkedCoach.displayName} (${linkedCoach.inviteCode})"
                            ),
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = linkedCoach.specialty,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    } else {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            OutlinedTextField(
                                value = inviteInput,
                                onValueChange = { inviteInput = it.uppercase() },
                                placeholder = { Text("VRZ-4821") },
                                label = { Text(tr4("Invite Code", "کد دعوت مربی", "رمز المدرب", "Einladungscode")) },
                                singleLine = true,
                                modifier = Modifier.weight(1f).testTag("coach_invite_input")
                            )
                            Button(
                                enabled = inviteInput.trim().length >= 4,
                                onClick = {
                                    onLinkCoachByCode(inviteInput.trim())
                                    inviteInput = ""
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = PeachAccent, contentColor = Color(0xFF0E0E0E)),
                                modifier = Modifier.defaultMinSize(minHeight = 48.dp).testTag("link_coach_submit_btn")
                            ) {
                                Text(tr4("Link", "اتصال", "ربط", "Link"))
                            }
                        }
                    }
                }
            }
        }

        // Hero TODAY'S FOCUS Card (Photo 2)
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(24.dp))
                    .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(24.dp))
                    .background(MaterialTheme.colorScheme.surfaceContainer)
            ) {
                // Warm radial glow background blobs + subtle runner line silhouette
                Canvas(modifier = Modifier.matchParentSize()) {
                    drawCircle(
                        brush = Brush.radialGradient(
                            colors = listOf(Color(0xFF243B12).copy(alpha = 0.78f), Color.Transparent),
                            center = Offset(size.width * 0.20f, size.height * 0.55f),
                            radius = size.width * 0.52f
                        ),
                        center = Offset(size.width * 0.20f, size.height * 0.55f),
                        radius = size.width * 0.52f
                    )
                    drawCircle(
                        brush = Brush.radialGradient(
                            colors = listOf(Color(0xFF2D3338).copy(alpha = 0.65f), Color.Transparent),
                            center = Offset(size.width * 0.65f, size.height * 0.12f),
                            radius = size.width * 0.34f
                        ),
                        center = Offset(size.width * 0.65f, size.height * 0.12f),
                        radius = size.width * 0.34f
                    )
                }

                Icon(
                    imageVector = Icons.Rounded.DirectionsRun,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.12f),
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .padding(top = 12.dp, end = 14.dp)
                        .size(110.dp)
                )

                if (LocalChristmasMode.current) {
                    SnowCapTopDecoration(modifier = Modifier.align(Alignment.TopCenter))
                }

                Column(
                    modifier = Modifier.padding(20.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(
                        text = lt("TODAY'S FOCUS"),
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        letterSpacing = 1.sp
                    )
                    val rawFocusName = plannedRoutine?.name ?: "Pull Day"
                    val focusName = localizedRoutineName(rawFocusName, activeLang).let {
                        if (activeLang == com.varzin.app.domain.science.AppLanguage.EN || activeLang == com.varzin.app.domain.science.AppLanguage.DE) it.uppercase() else it
                    }
                    Text(
                        text = focusName,
                        style = MaterialTheme.typography.headlineMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Text(
                        text = if (completedSessions.isEmpty()) {
                            tr4(
                                "Pick your muscles and log your first session",
                                "عضلات هدف را انتخاب کنید و اولین تمرین را ثبت کنید",
                                "اختر عضلاتك وسجّل أول جلسة تدريب",
                                "Wähle deine Muskeln und starte deine erste Einheit"
                            )
                        } else {
                            plannedRoutine?.description?.ifBlank {
                                tr4(
                                    "Scheduled split ready to train",
                                    "برنامه امروز آماده شروع تمرین است",
                                    "خطة اليوم جاهزة للتدريب",
                                    "Dein geplanter Split ist startklar"
                                )
                            } ?: tr4(
                                "Tap to start today's session",
                                "برای شروع تمرین امروز ضربه بزنید",
                                "اضغط لبدء جلسة اليوم",
                                "Tippe, um das heutige Training zu starten"
                            )
                        },
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Spacer(Modifier.height(6.dp))
                    GymPillButton(
                        text = lt("Start workout"),
                        icon = Icons.Rounded.PlayArrow,
                        onClick = onStartWorkoutSheet,
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("start_today_workout_button")
                    )
                }
            }
        }

        // 7-Day M T W T F S S Week Strip (Photo 2)
        item {
            val dayLetters = localizedDayLetters(activeLang)
            val weekStamps = remember {
                val cal = Calendar.getInstance().apply {
                    firstDayOfWeek = Calendar.MONDAY
                    set(Calendar.DAY_OF_WEEK, Calendar.MONDAY)
                }
                List(7) { idx ->
                    val s = GymRepository.todayStamp(cal.timeInMillis)
                    cal.add(Calendar.DAY_OF_YEAR, 1)
                    s
                }
            }
            GymCard(modifier = Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    dayLetters.forEachIndexed { idx, letter ->
                        val isToday = (idx + 1) == todayDow
                        val trained = trainedStamps.contains(weekStamps[idx])
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Text(
                                text = letter,
                                style = MaterialTheme.typography.labelSmall,
                                color = if (isToday) MaterialTheme.colorScheme.onSurface else MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Box(
                                modifier = Modifier
                                    .size(34.dp)
                                    .clip(CircleShape)
                                    .background(
                                        when {
                                            trained -> SageFresh
                                            else -> MaterialTheme.colorScheme.surfaceContainerHigh
                                        }
                                    )
                                    .then(
                                        if (isToday) Modifier.border(2.dp, MaterialTheme.colorScheme.onSurface, CircleShape)
                                        else Modifier
                                    ),
                                contentAlignment = Alignment.Center
                            ) {
                                if (trained) {
                                    Icon(Icons.Rounded.Check, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                                }
                            }
                        }
                    }
                }
            }
        }

        // "This week" Card (Photo 2)
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(lt("This week"), style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                GymCard(modifier = Modifier.fillMaxWidth(), onClick = onOpenProgress) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 18.dp, vertical = 18.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text(lt("VOLUME"), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Spacer(Modifier.height(4.dp))
                            Row(verticalAlignment = Alignment.Bottom) {
                                Text(
                                    text = if (weekVolumeTonnes == 0.0) "0" else String.format(Locale.ROOT, "%.1f", weekVolumeTonnes),
                                    style = MaterialTheme.typography.headlineMedium,
                                    fontWeight = FontWeight.ExtraBold
                                )
                                Text(" t", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                        Column {
                            Text(lt("SETS"), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Spacer(Modifier.height(4.dp))
                            Text("$weekSets", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.ExtraBold)
                        }
                        Column {
                            Text(lt("PRS"), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Spacer(Modifier.height(4.dp))
                            Text("$weekPrs", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.ExtraBold)
                        }
                        Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            val ringProg = (state.weeklyWorkoutsCompleted.toFloat() / state.prefs.weeklyGoal.coerceAtLeast(1)).coerceIn(0f, 1f)
                            val ringTrack = MaterialTheme.colorScheme.surfaceContainerHigh
                            Canvas(modifier = Modifier.size(46.dp)) {
                                drawArc(
                                    color = ringTrack,
                                    startAngle = 0f,
                                    sweepAngle = 360f,
                                    useCenter = false,
                                    style = Stroke(width = 6.dp.toPx(), cap = StrokeCap.Round)
                                )
                                if (ringProg > 0f) {
                                    drawArc(
                                        color = PeachAccent,
                                        startAngle = -90f,
                                        sweepAngle = 360f * ringProg,
                                        useCenter = false,
                                        style = Stroke(width = 6.dp.toPx(), cap = StrokeCap.Round)
                                    )
                                }
                            }
                            Text(
                                text = tr4(
                                    "${state.weeklyWorkoutsCompleted}/${state.prefs.weeklyGoal} days",
                                    "${state.weeklyWorkoutsCompleted}/${state.prefs.weeklyGoal} روز",
                                    "${state.weeklyWorkoutsCompleted}/${state.prefs.weeklyGoal} أيام",
                                    "${state.weeklyWorkoutsCompleted}/${state.prefs.weeklyGoal} Tage"
                                ),
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }
        }

        // "Activity" Heatmap Section (Photo 1)
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(lt("Activity"), style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    SmallPillButton(text = lt("See all"), onClick = onOpenProgress)
                }
                GymCard(modifier = Modifier.fillMaxWidth(), onClick = onOpenProgress) {
                    Box(modifier = Modifier.padding(16.dp)) {
                        ActivityHeatmapGrid(sessions = completedSessions)
                    }
                }
            }
        }

        // "Recommended" Horizontal Carousel (Photo 1)
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(lt("Recommended"), style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    SmallPillButton(text = lt("See all"), onClick = onOpenExercises)
                }
                LazyRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    items(recommended, key = { it.slug }) { ex ->
                        GymCard(
                            modifier = Modifier.width(152.dp),
                            cornerRadius = 20.dp,
                            onClick = { onOpenExerciseDetail(ex) }
                        ) {
                            Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                ExerciseArtView(
                                    slug = ex.slug,
                                    animate = true,
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(112.dp)
                                        .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(14.dp))
                                )
                                Text(
                                    text = ex.name,
                                    style = MaterialTheme.typography.bodyMedium,
                                    fontWeight = FontWeight.SemiBold,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                    modifier = Modifier.heightIn(min = 38.dp)
                                )
                            }
                        }
                    }
                }
            }
        }

        // Bento Row 1: Routines | Tools | Journal (Photo 3)
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                BentoFolderCard(
                    title = lt("Routines"),
                    subtitle = tr4(
                        "${state.routines.size} routines",
                        "${state.routines.size} روتین",
                        "${state.routines.size} روتين",
                        "${state.routines.size} Routinen"
                    ),
                    onClick = onOpenRoutines,
                    header = { BentoFolderHeaderRoutines() },
                    modifier = Modifier.weight(1f).testTag("bento_routines")
                )
                BentoFolderCard(
                    title = lt("Tools"),
                    subtitle = lt("12 calculators"),
                    onClick = onOpenTools,
                    header = { BentoFolderHeaderTools() },
                    modifier = Modifier.weight(1f).testTag("bento_tools")
                )
                BentoFolderCard(
                    title = lt("Journal"),
                    subtitle = if (state.journalEntries.isEmpty()) lt("No notes") else tr4(
                        "${state.journalEntries.size} notes",
                        "${state.journalEntries.size} یادداشت",
                        "${state.journalEntries.size} ملاحظات",
                        "${state.journalEntries.size} Notizen"
                    ),
                    onClick = onOpenJournal,
                    header = { BentoFolderHeaderJournal() },
                    modifier = Modifier.weight(1f).testTag("bento_journal")
                )
            }
        }

        // Smart Coach Bento Card (Science Engine Hub)
        item {
            val coach = state.coach
            val protoName = coach.activeProtocolEval?.spec?.id?.let {
                when (activeLang) {
                    com.varzin.app.domain.science.AppLanguage.FA -> it.titleFa
                    com.varzin.app.domain.science.AppLanguage.AR -> it.titleEn
                    com.varzin.app.domain.science.AppLanguage.DE -> it.titleEn
                    com.varzin.app.domain.science.AppLanguage.EN -> it.titleEn
                }
            } ?: tr4("Balanced Athletic", "تغذیه متعادل", "متوازن رياضي", "Ausgewogen")
            GymCard(
                modifier = Modifier.fillMaxWidth().testTag("bento_smart_coach"),
                cornerRadius = 22.dp,
                onClick = onOpenCoach
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 18.dp, vertical = 16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        Surface(
                            color = PeachAccent.copy(alpha = 0.18f),
                            shape = CircleShape,
                            modifier = Modifier.size(44.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(Icons.Rounded.Psychology, contentDescription = null, tint = PeachAccent)
                            }
                        }
                        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text(
                                    tr4("Smart Science Coach", "مربی هوشمند علمی", "المدرب الذكي العلمي", "Smarter Wissenschafts-Coach"),
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold
                                )
                                if (coach.trainingPlan?.reassessmentRecommended == true) {
                                    Surface(color = AmberWarm.copy(alpha = 0.20f), shape = CircleShape) {
                                        Text(
                                            tr4("TEST DUE", "ارزیابی", "اختبار مستحق", "TEST FÄLLIG"),
                                            color = AmberWarm,
                                            style = MaterialTheme.typography.labelSmall,
                                            modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp)
                                        )
                                    }
                                }
                            }
                            Text(
                                "${coach.energyResult.targetDailyKcal} ${lt("kcal")} · ${tr4("P", "پ", "ب", "P")}${coach.macroTargets.proteinG}g · $protoName",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }
                    Icon(Icons.Rounded.ChevronRight, contentDescription = lt("Smart Coach"), tint = PeachAccent)
                }
            }
        }

        // Gym Hub Group Classes Bento Card (Barzin feature)
        item {
            GymCard(
                modifier = Modifier.fillMaxWidth().testTag("bento_gym_hub"),
                cornerRadius = 22.dp,
                onClick = onOpenGymHub
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 18.dp, vertical = 16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        Surface(
                            color = SageFresh.copy(alpha = 0.18f),
                            shape = CircleShape,
                            modifier = Modifier.size(44.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(Icons.Rounded.Groups, contentDescription = null, tint = SageFresh)
                            }
                        }
                        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(
                                tr4("Gym Hub · Group Classes", "باشگاه · کلاس‌های گروهی", "النادي · الحصص الجماعية", "Studio · Gruppenkurse"),
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                tr4(
                                    "${state.gymClasses.size} local studio sessions available",
                                    "${state.gymClasses.size} کلاس گروهی آماده ثبت‌نام",
                                    "${state.gymClasses.size} حصص متاحة محلياً",
                                    "${state.gymClasses.size} lokale Kurse verfügbar"
                                ),
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                    Icon(Icons.Rounded.ChevronRight, contentDescription = "Open Gym Hub", tint = SageFresh)
                }
            }
        }

        // Nutrition Full-Width Bento Card
        if (state.prefs.nutritionEnabled) {
            item {
                GymCard(
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("today_nutrition_card"),
                    cornerRadius = 22.dp,
                    onClick = onOpenNutrition
                ) {
                    Column(
                        modifier = Modifier.padding(18.dp),
                        verticalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(
                                modifier = Modifier.weight(1f),
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Text(
                                    tr4("Nutrition", "تغذیه و ریزمغذی‌ها", "التغذية والمغذيات", "Ernährung"),
                                    style = MaterialTheme.typography.titleLarge,
                                    fontWeight = FontWeight.Bold
                                )
                                Text(
                                    tr4(
                                        "Water, protein and calories",
                                        "آب، پروتئین و کالری روزانه",
                                        "الماء والبروتين والسعرات",
                                        "Wasser, Protein und Kalorien"
                                    ),
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            Icon(
                                imageVector = if (isRtlLanguage()) Icons.Rounded.ChevronLeft else Icons.Rounded.ChevronRight,
                                contentDescription = tr4("Open Nutrition", "باز کردن تغذیه", "فتح التغذية", "Ernährung öffnen"),
                                tint = PeachAccent
                            )
                        }
                        NutritionBannerArt()
                    }
                }
            }
        }

        // Bento Row 2: Recovery (BETA) | Routes (BETA) (Photo 3)
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                GymCard(
                    modifier = Modifier.weight(1f).testTag("bento_recovery"),
                    cornerRadius = 22.dp,
                    onClick = onOpenRecovery
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceEvenly,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            RecoveryCardArtwork(com.varzin.app.data.model.RecoveryKind.SAUNA, modifier = Modifier.size(30.dp))
                            RecoveryCardArtwork(com.varzin.app.data.model.RecoveryKind.COLD_PLUNGE, modifier = Modifier.size(30.dp))
                        }
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(lt("Recovery"), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                            BetaBadge()
                        }
                        Text(
                            tr4(
                                "$weeklyRecoveryMin min this week",
                                "$weeklyRecoveryMin دقیقه این هفته",
                                "$weeklyRecoveryMin دقيقة هذا الأسبوع",
                                "$weeklyRecoveryMin Min. diese Woche"
                            ),
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }

                GymCard(
                    modifier = Modifier.weight(1f).testTag("bento_routes"),
                    cornerRadius = 22.dp,
                    onClick = onOpenRoutes
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceEvenly,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Surface(
                                color = MaterialTheme.colorScheme.surfaceContainerHigh,
                                shape = RoundedCornerShape(8.dp)
                            ) {
                                Text("5.2", style = MaterialTheme.typography.labelLarge, modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp))
                            }
                            Icon(Icons.Rounded.Route, contentDescription = null, tint = MaterialTheme.colorScheme.onSurface, modifier = Modifier.size(26.dp))
                        }
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(lt("Routes"), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                            BetaBadge()
                        }
                        Text(
                            if (state.routes.isEmpty()) tr4(
                                "GPX or FIT · Strava, Garmin",
                                "مسیرهای GPX/FIT فضای باز",
                                "مسارات GPX/FIT خارجية",
                                "GPX/FIT Outdoor-Routen"
                            ) else tr4(
                                "${state.routes.size} saved routes",
                                "${state.routes.size} مسیر ذخیره شده",
                                "${state.routes.size} مسارات محفوظة",
                                "${state.routes.size} gespeicherte Routen"
                            ),
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun BentoFolderCard(
    title: String,
    subtitle: String,
    onClick: () -> Unit,
    header: @Composable () -> Unit,
    modifier: Modifier = Modifier
) {
    Box(modifier = modifier.clickable { onClick() }) {
        Column {
            header()
            GymCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 20.dp) {
                Column(modifier = Modifier.padding(horizontal = 12.dp, vertical = 14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, maxLines = 1)
                    Text(subtitle, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1)
                }
            }
        }
    }
}
