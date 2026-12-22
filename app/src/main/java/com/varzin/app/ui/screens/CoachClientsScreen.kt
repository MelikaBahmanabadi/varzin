package com.varzin.app.ui.screens

import com.varzin.app.ui.i18n.lt

import android.net.Uri
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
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
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.varzin.app.data.model.*
import com.varzin.app.domain.science.AppLanguage
import com.varzin.app.ui.components.CircleBackBtn
import com.varzin.app.ui.components.GymCard
import com.varzin.app.ui.components.LocalMediaImage
import com.varzin.app.ui.theme.PeachAccent
import com.varzin.app.ui.theme.SageFresh
import com.varzin.app.ui.theme.WaterBlue
import com.varzin.app.ui.viewmodel.GymUiState
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun CoachClientsScreen(
    state: GymUiState,
    resolveMedia: (MediaFolder, String?) -> File?,
    onOpenClientDetail: (String) -> Unit,
    onSaveClient: (ClientRecord) -> Unit,
    onDeleteClient: (String) -> Unit
) {
    val fa = state.prefs.appLanguage == AppLanguage.FA
    val coach = state.currentCoachProfile
    var query by remember { mutableStateOf("") }
    var statusFilter by remember { mutableStateOf<ClientStatus?>(null) }
    var editingClient by remember { mutableStateOf<ClientRecord?>(null) }
    var showCreate by remember { mutableStateOf(false) }

    val filtered = remember(state.clients, query, statusFilter) {
        state.clients.filter { cli ->
            (statusFilter == null || cli.status == statusFilter) &&
                (query.isBlank() || cli.displayName.contains(query, ignoreCase = true) || cli.goal.contains(query, ignoreCase = true))
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 108.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Column {
                    Text(if (fa) "مدیریت شاگردان" else "COACH ROSTER", style = MaterialTheme.typography.labelSmall, color = PeachAccent, letterSpacing = if (fa) 0.sp else 1.2.sp)
                    Text(if (fa) "شاگردان" else "Clients", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
                }
                Button(
                    onClick = { showCreate = true },
                    colors = ButtonDefaults.buttonColors(containerColor = PeachAccent, contentColor = Color(0xFF0E0E0E)),
                    modifier = Modifier.defaultMinSize(minHeight = 48.dp).testTag("add_client_btn")
                ) {
                    Icon(Icons.Rounded.PersonAdd, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(6.dp))
                    Text(if (fa) "افزودن" else "Add")
                }
            }
        }

        item {
            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                placeholder = { Text(if (fa) "جستجوی نام یا هدف..." else "Search clients...") },
                leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
                singleLine = true,
                shape = CircleShape,
                modifier = Modifier.fillMaxWidth()
            )
        }

        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                item {
                    FilterChip(selected = statusFilter == null, onClick = { statusFilter = null }, label = { Text("All (${state.clients.size})") })
                }
                items(ClientStatus.entries) { st ->
                    FilterChip(
                        selected = statusFilter == st,
                        onClick = { statusFilter = if (statusFilter == st) null else st },
                        label = { Text(st.name) }
                    )
                }
            }
        }

        items(filtered, key = { it.id }) { client ->
            val asgnCount = state.assignments.count { it.clientId == client.id && it.status == AssignmentStatus.ACTIVE }
            val notesCount = state.coachNotes.count { it.clientId == client.id }
            GymCard(modifier = Modifier.fillMaxWidth(), onClick = { onOpenClientDetail(client.id) }) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    LocalMediaImage(
                        file = resolveMedia(MediaFolder.CLIENTS, client.avatarMediaId),
                        contentDescription = client.displayName,
                        modifier = Modifier.size(52.dp).clip(CircleShape).border(1.dp, MaterialTheme.colorScheme.outline, CircleShape)
                    )
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(client.displayName, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        Text(
                            "${client.goal} · ${client.weightKg}kg · $asgnCount plan(s) · $notesCount notes",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    IconButton(onClick = { editingClient = client }) {
                        Icon(Icons.Rounded.Edit, contentDescription = "Edit client")
                    }
                    IconButton(onClick = { onDeleteClient(client.id) }) {
                        Icon(Icons.Rounded.DeleteOutline, contentDescription = "Delete client")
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
    onAssignProgram: (programId: String, clientId: String, notes: String) -> Unit,
    onDeleteAssignment: (String) -> Unit,
    onScheduleSession: (clientId: String, title: String, slugs: List<String>, scheduledForMs: Long) -> Unit,
    onLogMeasurement: (clientId: String, weightKg: Double?, bodyFatPct: Double?, waistCm: Double?, notes: String) -> Unit,
    onAddClientPhoto: (uri: String, note: String, clientId: String) -> Unit,
    onDeletePhoto: (Long) -> Unit,
    onSaveNote: (CoachNote) -> Unit,
    onDeleteNote: (String) -> Unit
) {
    BackHandler(onBack = onBack)
    val client = state.clients.firstOrNull { it.id == clientId } ?: return
    val coachId = state.currentCoachProfile?.id ?: ""
    val clientAssignments = state.assignments.filter { it.clientId == clientId }
    val clientNotes = state.coachNotes.filter { it.clientId == clientId }
    val clientMetrics = state.bodyMetrics.filter { it.clientId == clientId }
    val clientPhotos = state.progressPhotos.filter { it.clientId == clientId }
    val clientSessions = state.sessions.filter { it.session.clientId == clientId }

    var showEditClient by remember { mutableStateOf(false) }
    var showNoteDialog by remember { mutableStateOf(false) }
    var showAssignDialog by remember { mutableStateOf(false) }
    var showMeasureDialog by remember { mutableStateOf(false) }
    var showScheduleDialog by remember { mutableStateOf(false) }

    val avatarPicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri: Uri? ->
        uri?.let { onUpdateAvatar(clientId, it.toString()) }
    }
    val progressPhotoPicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri: Uri? ->
        uri?.let { onAddClientPhoto(it.toString(), "Client check-in", clientId) }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 64.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                CircleBackBtn(onClick = onBack)
                FilledTonalButton(onClick = { showEditClient = true }, modifier = Modifier.defaultMinSize(minHeight = 48.dp)) {
                    Icon(Icons.Rounded.Edit, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(6.dp))
                    Text(lt("Edit Profile"))
                }
            }
        }

        // Client Header + Local Avatar Media Management
        item {
            GymCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(horizontalArrangement = Arrangement.spacedBy(14.dp), verticalAlignment = Alignment.CenterVertically) {
                        LocalMediaImage(
                            file = resolveMedia(MediaFolder.CLIENTS, client.avatarMediaId),
                            contentDescription = client.displayName,
                            modifier = Modifier.size(68.dp).clip(CircleShape).border(2.dp, PeachAccent, CircleShape)
                        )
                        Column(modifier = Modifier.weight(1f)) {
                            Text(client.displayName, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                            Text("${client.goal} · ${client.experienceLevel}", style = MaterialTheme.typography.bodySmall, color = PeachAccent)
                            Text("${client.weightKg} kg · ${client.heightCm.toInt()} cm · ${client.status.name}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(
                            onClick = { avatarPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
                            modifier = Modifier.weight(1f).defaultMinSize(minHeight = 48.dp)
                        ) {
                            Icon(Icons.Rounded.PhotoCamera, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(6.dp))
                            Text(if (client.avatarMediaId == null) "Set Photo" else "Replace Photo")
                        }
                        if (client.avatarMediaId != null) {
                            OutlinedButton(
                                onClick = { onDeleteAvatar(clientId) },
                                modifier = Modifier.defaultMinSize(minHeight = 48.dp)
                            ) {
                                Text(lt("Remove"))
                            }
                        }
                    }
                }
            }
        }

        // Assigned Programs + Schedule Session
        item {
            GymCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text("Assigned Programs (${clientAssignments.size})", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            TextButton(onClick = { showAssignDialog = true }) { Text(lt("+ Assign")) }
                            TextButton(onClick = { showScheduleDialog = true }) { Text(lt("+ Schedule")) }
                        }
                    }
                    if (clientAssignments.isEmpty()) {
                        Text(lt("No programs assigned yet."), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    } else {
                        clientAssignments.forEach { asgn ->
                            val prog = state.programs.firstOrNull { it.id == asgn.programId }
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(prog?.name ?: asgn.programId, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Bold)
                                    Text("${asgn.status.name}${if (asgn.notes.isNotBlank()) " · ${asgn.notes}" else ""}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                                IconButton(onClick = { onDeleteAssignment(asgn.id) }) {
                                    Icon(Icons.Rounded.Close, contentDescription = "Unassign")
                                }
                            }
                        }
                    }
                    if (clientSessions.isNotEmpty()) {
                        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                        Text("Sessions (${clientSessions.size})", style = MaterialTheme.typography.labelLarge, color = WaterBlue)
                        clientSessions.take(4).forEach { s ->
                            Text("• ${s.session.title} (${s.session.status.name})", style = MaterialTheme.typography.bodySmall)
                        }
                    }
                }
            }
        }

        // Measurements & Progress Photos
        item {
            GymCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text(lt("Measurements & Progress"), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        Row {
                            TextButton(onClick = { showMeasureDialog = true }) { Text(lt("+ Metric")) }
                            TextButton(onClick = { progressPhotoPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) }) { Text(lt("+ Photo")) }
                        }
                    }
                    clientMetrics.take(5).forEach { m ->
                        val date = SimpleDateFormat("MMM d", Locale.ENGLISH).format(Date(m.timestamp))
                        Text(
                            "$date · Weight: ${m.weightKg ?: "-"}kg · BF: ${m.bodyFatPct ?: "-"}% · Waist: ${m.waistCm ?: "-"}cm",
                            style = MaterialTheme.typography.bodySmall
                        )
                    }
                    if (clientPhotos.isNotEmpty()) {
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            items(clientPhotos, key = { it.id }) { ph ->
                                Box(modifier = Modifier.size(92.dp)) {
                                    LocalMediaImage(
                                        file = resolveMediaAny(ph.uriString),
                                        contentDescription = ph.note,
                                        fallbackIcon = Icons.Rounded.Photo,
                                        modifier = Modifier.fillMaxSize().clip(RoundedCornerShape(14.dp))
                                    )
                                    IconButton(
                                        onClick = { onDeletePhoto(ph.id) },
                                        modifier = Modifier.align(Alignment.TopEnd)
                                    ) {
                                        Icon(Icons.Rounded.Close, contentDescription = "Delete photo", tint = Color.White)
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
                        Text("Coach Notes (${clientNotes.size})", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        TextButton(onClick = { showNoteDialog = true }) { Text(lt("+ Add Note")) }
                    }
                    if (clientNotes.isEmpty()) {
                        Text(lt("Record technique cues, feedback, or check-in notes offline."), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    } else {
                        clientNotes.forEach { n ->
                            Surface(color = MaterialTheme.colorScheme.surfaceContainerHigh, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth()) {
                                Row(modifier = Modifier.padding(12.dp), verticalAlignment = Alignment.Top) {
                                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                            if (n.pinned) Icon(Icons.Rounded.PushPin, contentDescription = null, tint = PeachAccent, modifier = Modifier.size(14.dp))
                                            Text(n.title.ifBlank { "Coaching Note" }, style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
                                        }
                                        Text(n.content, style = MaterialTheme.typography.bodySmall)
                                    }
                                    IconButton(onClick = { onDeleteNote(n.id) }) {
                                        Icon(Icons.Rounded.DeleteOutline, contentDescription = "Delete note")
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

    if (showNoteDialog) {
        var title by remember { mutableStateOf("") }
        var content by remember { mutableStateOf("") }
        var pinned by remember { mutableStateOf(false) }
        AlertDialog(
            onDismissRequest = { showNoteDialog = false },
            title = { Text(lt("Add Coach Note")) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text(lt("Title")) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = content, onValueChange = { content = it }, label = { Text(lt("Note Content")) }, minLines = 3, modifier = Modifier.fillMaxWidth())
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Checkbox(checked = pinned, onCheckedChange = { pinned = it })
                        Text(lt("Pin for athlete dashboard"))
                    }
                }
            },
            confirmButton = {
                Button(enabled = content.isNotBlank(), onClick = {
                    onSaveNote(CoachNote(id = "", coachId = coachId, clientId = clientId, title = title.trim(), content = content.trim(), pinned = pinned))
                    showNoteDialog = false
                }) { Text(lt("Save")) }
            },
            dismissButton = { TextButton(onClick = { showNoteDialog = false }) { Text(lt("Cancel")) } }
        )
    }

    if (showAssignDialog) {
        var selectedProgId by remember { mutableStateOf(state.programs.firstOrNull()?.id ?: "") }
        var notes by remember { mutableStateOf("") }
        AlertDialog(
            onDismissRequest = { showAssignDialog = false },
            title = { Text(lt("Assign Program")) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    state.programs.forEach { p ->
                        Row(modifier = Modifier.fillMaxWidth().clickable { selectedProgId = p.id }, verticalAlignment = Alignment.CenterVertically) {
                            RadioButton(selected = selectedProgId == p.id, onClick = { selectedProgId = p.id })
                            Text(p.name)
                        }
                    }
                    OutlinedTextField(value = notes, onValueChange = { notes = it }, label = { Text(lt("Notes")) }, modifier = Modifier.fillMaxWidth())
                }
            },
            confirmButton = {
                Button(enabled = selectedProgId.isNotBlank(), onClick = {
                    onAssignProgram(selectedProgId, clientId, notes)
                    showAssignDialog = false
                }) { Text(lt("Assign")) }
            },
            dismissButton = { TextButton(onClick = { showAssignDialog = false }) { Text(lt("Cancel")) } }
        )
    }

    if (showMeasureDialog) {
        var weight by remember { mutableStateOf("") }
        var bf by remember { mutableStateOf("") }
        var waist by remember { mutableStateOf("") }
        var notes by remember { mutableStateOf("") }
        AlertDialog(
            onDismissRequest = { showMeasureDialog = false },
            title = { Text(lt("Log Client Measurement")) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = weight, onValueChange = { weight = it }, label = { Text(lt("Weight (kg)")) }, singleLine = true)
                    OutlinedTextField(value = bf, onValueChange = { bf = it }, label = { Text(lt("Body Fat (%)")) }, singleLine = true)
                    OutlinedTextField(value = waist, onValueChange = { waist = it }, label = { Text(lt("Waist (cm)")) }, singleLine = true)
                    OutlinedTextField(value = notes, onValueChange = { notes = it }, label = { Text(lt("Notes")) })
                }
            },
            confirmButton = {
                Button(onClick = {
                    onLogMeasurement(clientId, weight.toDoubleOrNull(), bf.toDoubleOrNull(), waist.toDoubleOrNull(), notes)
                    showMeasureDialog = false
                }) { Text(lt("Save")) }
            },
            dismissButton = { TextButton(onClick = { showMeasureDialog = false }) { Text(lt("Cancel")) } }
        )
    }

    if (showScheduleDialog) {
        var title by remember { mutableStateOf("${client.displayName} Check-In Session") }
        AlertDialog(
            onDismissRequest = { showScheduleDialog = false },
            title = { Text(lt("Schedule Session")) },
            text = {
                OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text(lt("Session Title")) }, singleLine = true, modifier = Modifier.fillMaxWidth())
            },
            confirmButton = {
                Button(enabled = title.isNotBlank(), onClick = {
                    onScheduleSession(clientId, title.trim(), listOf("squat", "barbell-bench-press", "barbell-bent-over-row"), System.currentTimeMillis() + 86400000L)
                    showScheduleDialog = false
                }) { Text(lt("Schedule Tomorrow")) }
            },
            dismissButton = { TextButton(onClick = { showScheduleDialog = false }) { Text(lt("Cancel")) } }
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
    var name by remember { mutableStateOf(initial?.displayName ?: "") }
    var email by remember { mutableStateOf(initial?.email ?: "") }
    var goal by remember { mutableStateOf(initial?.goal ?: "RECOMPOSITION") }
    var weight by remember { mutableStateOf(initial?.weightKg?.toString() ?: "70.0") }
    var height by remember { mutableStateOf(initial?.heightCm?.toString() ?: "175.0") }
    var status by remember { mutableStateOf(initial?.status ?: ClientStatus.ACTIVE) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(if (initial == null) "Add Client" else "Edit Client") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text(lt("Full Name")) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(value = email, onValueChange = { email = it }, label = { Text(lt("Email / Contact")) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(value = goal, onValueChange = { goal = it }, label = { Text(lt("Goal")) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = weight, onValueChange = { weight = it }, label = { Text(lt("Weight kg")) }, singleLine = true, modifier = Modifier.weight(1f))
                    OutlinedTextField(value = height, onValueChange = { height = it }, label = { Text(lt("Height cm")) }, singleLine = true, modifier = Modifier.weight(1f))
                }
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    ClientStatus.entries.forEach { st ->
                        FilterChip(selected = status == st, onClick = { status = st }, label = { Text(st.name) })
                    }
                }
            }
        },
        confirmButton = {
            Button(enabled = name.isNotBlank(), onClick = {
                onSave(
                    (initial ?: ClientRecord(id = "", coachId = coachId, displayName = name.trim())).copy(
                        displayName = name.trim(),
                        email = email.trim(),
                        goal = goal.trim().uppercase().ifBlank { "RECOMPOSITION" },
                        weightKg = weight.toDoubleOrNull() ?: 70.0,
                        heightCm = height.toDoubleOrNull() ?: 175.0,
                        status = status
                    )
                )
            }) { Text(lt("Save")) }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text(lt("Cancel")) } }
    )
}
