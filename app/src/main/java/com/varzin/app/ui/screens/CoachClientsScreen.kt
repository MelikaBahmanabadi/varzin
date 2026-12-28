package com.varzin.app.ui.screens

import com.varzin.app.ui.i18n.lt

import android.net.Uri
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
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
import com.varzin.app.data.model.*
import com.varzin.app.domain.science.AppLanguage
import com.varzin.app.ui.components.CircleBackBtn
import com.varzin.app.ui.components.CoachHeaderBar
import com.varzin.app.ui.components.GymCard
import com.varzin.app.ui.components.LocalMediaImage
import com.varzin.app.ui.components.tr4
import com.varzin.app.ui.i18n.localizedGoalLabel
import com.varzin.app.ui.i18n.localizedLabel
import com.varzin.app.ui.theme.PeachAccent
import com.varzin.app.ui.theme.SageFresh
import com.varzin.app.ui.theme.WaterBlue
import com.varzin.app.ui.viewmodel.GymUiState
import com.varzin.app.util.PlanExportScope
import java.io.File

/**
 * Primary Coach home screen: clean client roster centered around
 * Workout Plans, Diet Plans, and 1-tap PDF sharing via WhatsApp / Telegram.
 */
@Composable
fun CoachClientsScreen(
    state: GymUiState,
    isDarkTheme: Boolean = true,
    onSelectLanguage: (AppLanguage) -> Unit = {},
    onToggleTheme: (ThemeMode) -> Unit = {},
    onLogout: () -> Unit = {},
    resolveMedia: (MediaFolder, String?) -> File?,
    onOpenClientDetail: (String) -> Unit,
    onSaveClient: (ClientRecord) -> Unit,
    onDeleteClient: (String) -> Unit,
    onSaveProgram: (WorkoutProgram) -> Unit = {},
    onAssignProgram: (programId: String, clientId: String, notes: String) -> Unit = { _, _, _ -> },
    onSaveDietPlan: (DietPlan) -> Unit = {},
    onShareClientPdf: (client: ClientRecord, workout: WorkoutProgram?, diet: DietPlan?, scope: PlanExportScope) -> Unit = { _, _, _, _ -> }
) {
    val lang = state.prefs.appLanguage
    val coach = state.currentCoachProfile
    var query by remember { mutableStateOf("") }
    var editingClient by remember { mutableStateOf<ClientRecord?>(null) }
    var showCreate by remember { mutableStateOf(false) }

    // Quick inline builders from client card
    var workoutTargetClient by remember { mutableStateOf<ClientRecord?>(null) }
    var dietTargetClient by remember { mutableStateOf<ClientRecord?>(null) }

    val filtered = remember(state.clients, query, lang) {
        state.clients.filter { cli ->
            query.isBlank() ||
                cli.displayName.contains(query, ignoreCase = true) ||
                cli.phone.contains(query, ignoreCase = true) ||
                cli.goal.contains(query, ignoreCase = true) ||
                localizedGoalLabel(cli.goal, lang).contains(query, ignoreCase = true)
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 108.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            CoachHeaderBar(
                eyebrow = tr4("COACH WORKSPACE", "پنل مربی", "لوحة المدرب", "TRAINER-BEREICH"),
                title = tr4("Clients", "شاگردان", "المتدربون", "Klienten"),
                subtitle = coach?.displayName ?: state.currentAccount?.displayName,
                language = lang,
                isDarkTheme = isDarkTheme,
                onSelectLanguage = onSelectLanguage,
                onToggleTheme = onToggleTheme,
                onLogout = onLogout
            )
        }

        // Compact Search + Add Client
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                OutlinedTextField(
                    value = query,
                    onValueChange = { query = it },
                    placeholder = { Text(tr4("Search name or phone...", "جستجوی نام یا شماره...", "ابحث بالاسم أو الهاتف...", "Name oder Telefon...")) },
                    leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
                    singleLine = true,
                    shape = CircleShape,
                    modifier = Modifier.weight(1f).testTag("coach_clients_search")
                )
                Button(
                    onClick = { showCreate = true },
                    colors = ButtonDefaults.buttonColors(containerColor = PeachAccent, contentColor = Color(0xFF0E0E0E)),
                    shape = CircleShape,
                    modifier = Modifier.defaultMinSize(minHeight = 52.dp).testTag("add_client_btn")
                ) {
                    Icon(Icons.Rounded.PersonAdd, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(4.dp))
                    Text(tr4("Add", "جدید", "إضافة", "Neu"), fontWeight = FontWeight.Bold)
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
                        Icon(Icons.Rounded.Groups, contentDescription = null, modifier = Modifier.size(40.dp), tint = PeachAccent)
                        Text(
                            tr4("No clients yet", "هنوز شاگردی ثبت نشده است", "لا يوجد متدربون بعد", "Noch keine Klienten"),
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            tr4(
                                "Add a client with their phone number to assign workouts, diets, and send PDFs.",
                                "شاگرد را با شماره تماس ثبت کنید تا برنامه تمرین و رژیم بسازید و PDF بفرستید.",
                                "أضف متدربًا مع رقم هاتفه لإرسال خطط PDF.",
                                "Klient mit Telefonnummer anlegen, um PDF-Pläne zu senden."
                            ),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Button(
                            onClick = { showCreate = true },
                            colors = ButtonDefaults.buttonColors(containerColor = PeachAccent, contentColor = Color(0xFF0E0E0E)),
                            modifier = Modifier.defaultMinSize(minHeight = 48.dp)
                        ) {
                            Icon(Icons.Rounded.PersonAdd, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(6.dp))
                            Text(tr4("Add First Client", "افزودن اولین شاگرد", "إضافة أول متدرب", "Ersten Klienten anlegen"))
                        }
                    }
                }
            }
        } else {
            items(filtered, key = { it.id }) { client ->
                val activeAssignment = state.assignments.firstOrNull { it.clientId == client.id && it.status == AssignmentStatus.ACTIVE }
                val activeWorkout = activeAssignment?.let { a -> state.programs.firstOrNull { it.id == a.programId } }
                val activeDiet = state.dietPlans.firstOrNull { it.clientId == client.id }

                GymCard(modifier = Modifier.fillMaxWidth(), onClick = { onOpenClientDetail(client.id) }) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            LocalMediaImage(
                                file = resolveMedia(MediaFolder.CLIENTS, client.avatarMediaId),
                                contentDescription = client.displayName,
                                modifier = Modifier
                                    .size(50.dp)
                                    .clip(CircleShape)
                                    .border(1.dp, MaterialTheme.colorScheme.outline, CircleShape)
                            )
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                Text(client.displayName, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                Text(
                                    buildString {
                                        append(localizedGoalLabel(client.goal, lang))
                                        append(" · ${client.weightKg.toInt()} kg")
                                        if (client.phone.isNotBlank()) append(" · ${client.phone}")
                                    },
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                            IconButton(
                                onClick = { editingClient = client },
                                modifier = Modifier.testTag("edit_client_btn_${client.id}")
                            ) {
                                Icon(Icons.Rounded.Edit, contentDescription = tr4("Edit client", "ویرایش شاگرد", "تعديل المتدرب", "Bearbeiten"))
                            }
                            IconButton(
                                onClick = { onDeleteClient(client.id) },
                                modifier = Modifier.testTag("delete_client_btn_${client.id}")
                            ) {
                                Icon(Icons.Rounded.DeleteOutline, contentDescription = tr4("Delete client", "حذف شاگرد", "حذف المتدرب", "Löschen"))
                            }
                        }

                        // Status pills: Workout & Diet
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Surface(
                                color = if (activeWorkout != null) PeachAccent.copy(alpha = 0.14f) else MaterialTheme.colorScheme.surfaceContainerHigh,
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Icon(
                                        Icons.Rounded.FitnessCenter,
                                        contentDescription = null,
                                        tint = if (activeWorkout != null) PeachAccent else MaterialTheme.colorScheme.onSurfaceVariant,
                                        modifier = Modifier.size(15.dp)
                                    )
                                    Text(
                                        activeWorkout?.name ?: tr4("No workout", "بدون برنامه تمرین", "لا يوجد تمرين", "Kein Training"),
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = if (activeWorkout != null) FontWeight.Bold else FontWeight.Normal,
                                        color = if (activeWorkout != null) PeachAccent else MaterialTheme.colorScheme.onSurfaceVariant,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                            }
                            Surface(
                                color = if (activeDiet != null) SageFresh.copy(alpha = 0.14f) else MaterialTheme.colorScheme.surfaceContainerHigh,
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Icon(
                                        Icons.Rounded.Restaurant,
                                        contentDescription = null,
                                        tint = if (activeDiet != null) SageFresh else MaterialTheme.colorScheme.onSurfaceVariant,
                                        modifier = Modifier.size(15.dp)
                                    )
                                    Text(
                                        activeDiet?.let { "${it.targetCalories} kcal" }
                                            ?: tr4("No diet", "بدون رژیم", "لا توجد حمية", "Keine Diät"),
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = if (activeDiet != null) FontWeight.Bold else FontWeight.Normal,
                                        color = if (activeDiet != null) SageFresh else MaterialTheme.colorScheme.onSurfaceVariant,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                            }
                        }

                        // 3 crisp one-tap action buttons: Workout | Diet | Send PDF
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            OutlinedButton(
                                onClick = { workoutTargetClient = client },
                                shape = CircleShape,
                                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 0.dp),
                                modifier = Modifier.weight(1f).defaultMinSize(minHeight = 48.dp)
                            ) {
                                Icon(Icons.Rounded.FitnessCenter, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(4.dp))
                                Text(tr4("Workout", "تمرین", "تمرين", "Training"), maxLines = 1, overflow = TextOverflow.Ellipsis, style = MaterialTheme.typography.labelMedium)
                            }
                            OutlinedButton(
                                onClick = { dietTargetClient = client },
                                shape = CircleShape,
                                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 0.dp),
                                modifier = Modifier.weight(1f).defaultMinSize(minHeight = 48.dp)
                            ) {
                                Icon(Icons.Rounded.Restaurant, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(4.dp))
                                Text(tr4("Diet", "رژیم", "حمية", "Diät"), maxLines = 1, overflow = TextOverflow.Ellipsis, style = MaterialTheme.typography.labelMedium)
                            }
                            Button(
                                onClick = {
                                    val scope = when {
                                        activeWorkout != null && activeDiet != null -> PlanExportScope.BOTH
                                        activeWorkout != null -> PlanExportScope.WORKOUT
                                        else -> PlanExportScope.DIET
                                    }
                                    onShareClientPdf(client, activeWorkout, activeDiet, scope)
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = PeachAccent, contentColor = Color(0xFF0E0E0E)),
                                shape = CircleShape,
                                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 0.dp),
                                modifier = Modifier.weight(1f).defaultMinSize(minHeight = 48.dp).testTag("client_send_pdf_${client.id}")
                            ) {
                                Icon(Icons.Rounded.PictureAsPdf, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(4.dp))
                                Text(tr4("PDF", "ارسال PDF", "PDF", "PDF"), maxLines = 1, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.labelMedium)
                            }
                        }
                    }
                }
            }
        }
    }

    if (showCreate || editingClient != null) {
        ClientEditorDialog(
            initial = editingClient,
            coachId = coach?.id ?: "",
            onDismiss = { showCreate = false; editingClient = null },
            onSave = {
                onSaveClient(it)
                showCreate = false
                editingClient = null
            }
        )
    }

    workoutTargetClient?.let { target ->
        val existingAssignment = state.assignments.firstOrNull { it.clientId == target.id && it.status == AssignmentStatus.ACTIVE }
        val existingProg = existingAssignment?.let { a -> state.programs.firstOrNull { it.id == a.programId } }
        CoachWorkoutBuilderDialog(
            coachId = coach?.id ?: "",
            initialProgram = existingProg,
            initialClientId = target.id,
            clients = state.clients,
            allExercises = state.exercises,
            onDismiss = { workoutTargetClient = null },
            onSave = { saved, clientId ->
                onSaveProgram(saved)
                val assignTo = clientId ?: target.id
                onAssignProgram(saved.id, assignTo, "")
                workoutTargetClient = null
            }
        )
    }

    dietTargetClient?.let { target ->
        val existingDiet = state.dietPlans.firstOrNull { it.clientId == target.id }
        DietPlanBuilderDialog(
            coachId = coach?.id ?: "",
            initialPlan = existingDiet,
            initialClientId = target.id,
            clients = state.clients,
            onDismiss = { dietTargetClient = null },
            onSave = { saved ->
                onSaveDietPlan(saved)
                dietTargetClient = null
            }
        )
    }
}

@Composable
fun CoachClientDetailScreen(
    clientId: String,
    state: GymUiState,
    resolveMedia: (MediaFolder, String?) -> File?,
    resolveMediaAny: (String?) -> File?,
    onBack: () -> Unit,
    onSaveClient: (ClientRecord) -> Unit,
    onUpdateAvatar: (String, String) -> Unit,
    onDeleteAvatar: (String) -> Unit,
    onSaveProgram: (WorkoutProgram) -> Unit = {},
    onAssignProgram: (programId: String, clientId: String, notes: String) -> Unit,
    onDeleteAssignment: (String) -> Unit,
    onSaveDietPlan: (DietPlan) -> Unit = {},
    onAssignDietPlan: (planId: String, clientId: String) -> Unit = { _, _ -> },
    onDeleteDietPlan: (String) -> Unit = {},
    onSaveNote: (CoachNote) -> Unit,
    onDeleteNote: (String) -> Unit,
    onShareClientPdf: (client: ClientRecord, workout: WorkoutProgram?, diet: DietPlan?, scope: PlanExportScope) -> Unit = { _, _, _, _ -> }
) {
    BackHandler(onBack = onBack)
    val lang = state.prefs.appLanguage
    val client = state.clients.firstOrNull { it.id == clientId } ?: return
    val coachId = state.currentCoachProfile?.id ?: ""
    val clientAssignments = state.assignments.filter { it.clientId == clientId }
    val primaryWorkout = clientAssignments.firstOrNull { it.status == AssignmentStatus.ACTIVE }
        ?.let { a -> state.programs.firstOrNull { it.id == a.programId } }
    val clientDiets = state.dietPlans.filter { it.clientId == clientId }
    val primaryDiet = clientDiets.firstOrNull()
    val clientNotes = state.coachNotes.filter { it.clientId == clientId }

    var showEditClient by remember { mutableStateOf(false) }
    var showNoteDialog by remember { mutableStateOf(false) }
    var showAssignWorkoutDialog by remember { mutableStateOf(false) }
    var showWorkoutBuilder by remember { mutableStateOf<WorkoutProgram?>(null) }
    var openNewWorkoutBuilder by remember { mutableStateOf(false) }
    var showDietBuilder by remember { mutableStateOf<DietPlan?>(null) }
    var openNewDietBuilder by remember { mutableStateOf(false) }

    val avatarPicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri: Uri? ->
        uri?.let { onUpdateAvatar(clientId, it.toString()) }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 64.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                CircleBackBtn(onClick = onBack)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    FilledTonalButton(
                        onClick = { showEditClient = true },
                        modifier = Modifier.defaultMinSize(minHeight = 48.dp)
                    ) {
                        Icon(Icons.Rounded.Edit, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(tr4("Edit", "ویرایش", "تعديل", "Bearbeiten"))
                    }
                    Button(
                        onClick = {
                            val scope = when {
                                primaryWorkout != null && primaryDiet != null -> PlanExportScope.BOTH
                                primaryWorkout != null -> PlanExportScope.WORKOUT
                                else -> PlanExportScope.DIET
                            }
                            onShareClientPdf(client, primaryWorkout, primaryDiet, scope)
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = PeachAccent, contentColor = Color(0xFF0E0E0E)),
                        shape = CircleShape,
                        modifier = Modifier.defaultMinSize(minHeight = 48.dp).testTag("client_detail_send_pdf_btn")
                    ) {
                        Icon(Icons.Rounded.PictureAsPdf, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(tr4("Send PDF", "ارسال PDF", "إرسال PDF", "PDF senden"), fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // Client Info & Phone
        item {
            GymCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(horizontalArrangement = Arrangement.spacedBy(14.dp), verticalAlignment = Alignment.CenterVertically) {
                        LocalMediaImage(
                            file = resolveMedia(MediaFolder.CLIENTS, client.avatarMediaId),
                            contentDescription = client.displayName,
                            modifier = Modifier
                                .size(64.dp)
                                .clip(CircleShape)
                                .border(2.dp, PeachAccent, CircleShape)
                                .clickable { avatarPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) }
                        )
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(client.displayName, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                            Text("${localizedGoalLabel(client.goal, lang)} · ${client.weightKg.toInt()} kg · ${client.heightCm.toInt()} cm", style = MaterialTheme.typography.bodySmall, color = PeachAccent)
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                Icon(Icons.Rounded.Phone, contentDescription = null, modifier = Modifier.size(14.dp), tint = MaterialTheme.colorScheme.onSurfaceVariant)
                                Text(
                                    client.phone.ifBlank { tr4("No phone saved — tap Edit", "شماره ثبت نشده — ویرایش را بزنید", "لا يوجد رقم", "Keine Nummer") },
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }
        }

        // 1. WORKOUT PLAN CARD
        item {
            GymCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(Icons.Rounded.FitnessCenter, contentDescription = null, tint = PeachAccent)
                            Text(
                                tr4("Workout Plan", "برنامه تمرینی", "برنامج التمرين", "Trainingsplan"),
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold
                            )
                        }
                        Row {
                            TextButton(onClick = { showAssignWorkoutDialog = true }) {
                                Text(tr4("Assign", "انتساب", "تعيين", "Zuweisen"))
                            }
                            TextButton(onClick = { openNewWorkoutBuilder = true }) {
                                Text(tr4("+ Build", "+ طراحی", "+ إنشاء", "+ Neu"))
                            }
                        }
                    }

                    if (clientAssignments.isEmpty()) {
                        Text(
                            tr4("No workout plan assigned yet.", "هنوز برنامه تمرینی منتسب نشده است.", "لا يوجد برنامج تمرين معين.", "Kein Trainingsplan zugewiesen."),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    } else {
                        clientAssignments.forEach { asgn ->
                            val prog = state.programs.firstOrNull { it.id == asgn.programId }
                            Surface(
                                color = MaterialTheme.colorScheme.surfaceContainerHigh,
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Row(
                                    modifier = Modifier.padding(12.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(prog?.name ?: asgn.programId, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Bold)
                                        if (prog != null) {
                                            Text(
                                                "${prog.days.size} ${tr4("days", "روز", "أيام", "Tage")} · ${prog.days.sumOf { it.exercises.size }} ${tr4("exercises", "حرکت", "تمارين", "Übungen")}",
                                                style = MaterialTheme.typography.labelSmall,
                                                color = PeachAccent
                                            )
                                        }
                                    }
                                    if (prog != null) {
                                        IconButton(onClick = { showWorkoutBuilder = prog }) {
                                            Icon(Icons.Rounded.Edit, contentDescription = tr4("Edit workout", "ویرایش برنامه", "تعديل", "Bearbeiten"))
                                        }
                                    }
                                    IconButton(onClick = { onDeleteAssignment(asgn.id) }) {
                                        Icon(Icons.Rounded.Close, contentDescription = tr4("Unassign", "لغو انتساب", "إلغاء", "Entfernen"))
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // 2. DIET PLAN CARD
        item {
            GymCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(Icons.Rounded.Restaurant, contentDescription = null, tint = SageFresh)
                            Text(
                                tr4("Diet Plan", "رژیم غذایی", "النظام الغذائي", "Ernährungsplan"),
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold
                            )
                        }
                        TextButton(onClick = { openNewDietBuilder = true }) {
                            Text(tr4("+ Build", "+ طراحی", "+ إنشاء", "+ Neu"))
                        }
                    }

                    if (clientDiets.isEmpty()) {
                        Text(
                            tr4("No diet plan assigned yet.", "هنوز رژیم غذایی ثبت نشده است.", "لا يوجد نظام غذائي بعد.", "Kein Ernährungsplan."),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    } else {
                        clientDiets.forEach { diet ->
                            Surface(
                                color = MaterialTheme.colorScheme.surfaceContainerHigh,
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Row(
                                    modifier = Modifier.padding(12.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(diet.title, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Bold)
                                        Text(
                                            "${diet.targetCalories} kcal · P ${diet.targetProteinG}g · C ${diet.targetCarbsG}g · F ${diet.targetFatG}g",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = SageFresh
                                        )
                                    }
                                    IconButton(onClick = { showDietBuilder = diet }) {
                                        Icon(Icons.Rounded.Edit, contentDescription = tr4("Edit diet", "ویرایش رژیم", "تعديل", "Bearbeiten"))
                                    }
                                    IconButton(onClick = { onDeleteDietPlan(diet.id) }) {
                                        Icon(Icons.Rounded.DeleteOutline, contentDescription = tr4("Delete diet", "حذف رژیم", "حذف", "Löschen"))
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Coach Notes
        item {
            GymCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            tr4("Coach Notes (${clientNotes.size})", "یادداشت‌های مربی (${clientNotes.size})", "ملاحظات المدرب (${clientNotes.size})", "Notizen (${clientNotes.size})"),
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        TextButton(onClick = { showNoteDialog = true }) {
                            Text(tr4("+ Add Note", "+ یادداشت", "+ ملاحظة", "+ Notiz"))
                        }
                    }
                    if (clientNotes.isEmpty()) {
                        Text(
                            tr4("Add quick reminders or injury notes for this client.", "نکات مهم یا محدودیت‌های شاگرد را ثبت کنید.", "أضف ملاحظات سريعة للمتدرب.", "Schnelle Hinweise speichern."),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    } else {
                        clientNotes.forEach { n ->
                            Surface(color = MaterialTheme.colorScheme.surfaceContainerHigh, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth()) {
                                Row(modifier = Modifier.padding(12.dp), verticalAlignment = Alignment.Top) {
                                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                        Text(n.title.ifBlank { tr4("Note", "یادداشت", "ملاحظة", "Notiz") }, style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
                                        Text(n.content, style = MaterialTheme.typography.bodySmall)
                                    }
                                    IconButton(onClick = { onDeleteNote(n.id) }) {
                                        Icon(Icons.Rounded.DeleteOutline, contentDescription = tr4("Delete note", "حذف", "حذف", "Löschen"))
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    if (showEditClient) {
        ClientEditorDialog(
            initial = client,
            coachId = coachId,
            onDismiss = { showEditClient = false },
            onSave = {
                onSaveClient(it)
                showEditClient = false
            }
        )
    }

    if (openNewWorkoutBuilder || showWorkoutBuilder != null) {
        CoachWorkoutBuilderDialog(
            coachId = coachId,
            initialProgram = showWorkoutBuilder,
            initialClientId = clientId,
            clients = state.clients,
            allExercises = state.exercises,
            onDismiss = { openNewWorkoutBuilder = false; showWorkoutBuilder = null },
            onSave = { saved, targetId ->
                onSaveProgram(saved)
                onAssignProgram(saved.id, targetId ?: clientId, "")
                openNewWorkoutBuilder = false
                showWorkoutBuilder = null
            }
        )
    }

    if (openNewDietBuilder || showDietBuilder != null) {
        DietPlanBuilderDialog(
            coachId = coachId,
            initialPlan = showDietBuilder,
            initialClientId = clientId,
            clients = state.clients,
            onDismiss = { openNewDietBuilder = false; showDietBuilder = null },
            onSave = { saved ->
                onSaveDietPlan(saved)
                openNewDietBuilder = false
                showDietBuilder = null
            }
        )
    }

    if (showNoteDialog) {
        var title by remember { mutableStateOf("") }
        var content by remember { mutableStateOf("") }
        AlertDialog(
            onDismissRequest = { showNoteDialog = false },
            title = { Text(tr4("Add Coach Note", "یادداشت جدید", "ملاحظة جديدة", "Neue Notiz")) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text(tr4("Title", "عنوان", "العنوان", "Titel")) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = content, onValueChange = { content = it }, label = { Text(tr4("Note", "متن یادداشت", "الملاحظة", "Notiz")) }, minLines = 3, modifier = Modifier.fillMaxWidth())
                }
            },
            confirmButton = {
                Button(enabled = content.isNotBlank(), onClick = {
                    onSaveNote(CoachNote(id = "", coachId = coachId, clientId = clientId, title = title.trim(), content = content.trim(), pinned = false))
                    showNoteDialog = false
                }) { Text(tr4("Save", "ذخیره", "حفظ", "Speichern")) }
            },
            dismissButton = { TextButton(onClick = { showNoteDialog = false }) { Text(tr4("Cancel", "انصراف", "إلغاء", "Abbrechen")) } }
        )
    }

    if (showAssignWorkoutDialog) {
        var selectedProgId by remember { mutableStateOf(state.programs.firstOrNull()?.id ?: "") }
        var notes by remember { mutableStateOf("") }
        AlertDialog(
            onDismissRequest = { showAssignWorkoutDialog = false },
            title = { Text(tr4("Assign Workout Plan", "انتساب برنامه تمرینی", "تعيين برنامج تمرين", "Programm zuweisen")) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    if (state.programs.isEmpty()) {
                        Text(tr4("No programs yet — tap + Build.", "هنوز برنامه‌ای نیست — دکمه طراحی را بزنید.", "لا توجد برامج بعد.", "Noch keine Programme."))
                    } else {
                        state.programs.forEach { p ->
                            Row(modifier = Modifier.fillMaxWidth().clickable { selectedProgId = p.id }, verticalAlignment = Alignment.CenterVertically) {
                                RadioButton(selected = selectedProgId == p.id, onClick = { selectedProgId = p.id })
                                Text(p.name)
                            }
                        }
                        OutlinedTextField(value = notes, onValueChange = { notes = it }, label = { Text(tr4("Notes (optional)", "یادداشت", "ملاحظات", "Hinweise")) }, modifier = Modifier.fillMaxWidth())
                    }
                }
            },
            confirmButton = {
                Button(enabled = selectedProgId.isNotBlank(), onClick = {
                    onAssignProgram(selectedProgId, clientId, notes)
                    showAssignWorkoutDialog = false
                }) { Text(tr4("Assign", "انتساب", "تعيين", "Zuweisen")) }
            },
            dismissButton = { TextButton(onClick = { showAssignWorkoutDialog = false }) { Text(tr4("Cancel", "انصراف", "إلغاء", "Abbrechen")) } }
        )
    }
}

@Composable
fun ClientEditorDialog(
    initial: ClientRecord?,
    coachId: String,
    onDismiss: () -> Unit,
    onSave: (ClientRecord) -> Unit
) {
    val lang = com.varzin.app.ui.components.LocalAppLanguage.current
    var name by remember { mutableStateOf(initial?.displayName ?: "") }
    var phone by remember { mutableStateOf(initial?.phone ?: "") }
    var goal by remember { mutableStateOf(initial?.goal ?: "RECOMPOSITION") }
    var weight by remember { mutableStateOf(initial?.weightKg?.toInt()?.toString() ?: "70") }
    var height by remember { mutableStateOf(initial?.heightCm?.toInt()?.toString() ?: "175") }

    val goals = listOf("FAT_LOSS", "MUSCLE_GAIN", "RECOMPOSITION", "STRENGTH")

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                if (initial == null)
                    tr4("Add Client", "افزودن شاگرد", "إضافة متدرب", "Klient hinzufügen")
                else
                    tr4("Edit Client", "ویرایش شاگرد", "تعديل المتدرب", "Klient bearbeiten")
            )
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it },
                    label = { Text(tr4("Full Name *", "نام و نام خانوادگی *", "الاسم الكامل *", "Vollständiger Name *")) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth().testTag("client_editor_name")
                )
                OutlinedTextField(
                    value = phone,
                    onValueChange = { phone = it },
                    label = { Text(tr4("Phone Number (WhatsApp / Telegram)", "شماره تماس (واتس‌اپ / تلگرام)", "رقم الهاتف (واتساب / تيليجرام)", "Telefonnummer")) },
                    placeholder = { Text("+98 912 000 0000") },
                    leadingIcon = { Icon(Icons.Rounded.Phone, contentDescription = null) },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth().testTag("client_editor_phone")
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = weight,
                        onValueChange = { weight = it.filter { c -> c.isDigit() || c == '.' } },
                        label = { Text(tr4("Weight (kg)", "وزن (kg)", "الوزن (kg)", "Gewicht (kg)")) },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = height,
                        onValueChange = { height = it.filter { c -> c.isDigit() || c == '.' } },
                        label = { Text(tr4("Height (cm)", "قد (cm)", "الطول (cm)", "Größe (cm)")) },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                }
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(goals) { g ->
                        FilterChip(
                            selected = goal == g,
                            onClick = { goal = g },
                            label = { Text(localizedGoalLabel(g, lang)) }
                        )
                    }
                }
            }
        },
        confirmButton = {
            Button(
                enabled = name.isNotBlank(),
                onClick = {
                    onSave(
                        (initial ?: ClientRecord(id = "", coachId = coachId, displayName = name.trim())).copy(
                            displayName = name.trim(),
                            phone = phone.trim(),
                            goal = goal,
                            weightKg = weight.toDoubleOrNull() ?: 70.0,
                            heightCm = height.toDoubleOrNull() ?: 175.0,
                            status = initial?.status ?: ClientStatus.ACTIVE
                        )
                    )
                },
                modifier = Modifier.testTag("client_editor_save")
            ) { Text(tr4("Save", "ذخیره", "حفظ", "Speichern")) }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text(tr4("Cancel", "انصراف", "إلغاء", "Abbrechen")) }
        }
    )
}
