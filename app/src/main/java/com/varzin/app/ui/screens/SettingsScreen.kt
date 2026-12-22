package com.varzin.app.ui.screens

import com.varzin.app.ui.i18n.lt

import android.net.Uri
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedVisibility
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.varzin.app.data.model.AccountRole
import com.varzin.app.data.model.BackupManifest
import com.varzin.app.data.model.Equipment
import com.varzin.app.data.model.ThemeMode
import com.varzin.app.data.model.WeightUnit
import com.varzin.app.data.storage.ZipInspectionResult
import com.varzin.app.domain.science.AppLanguage
import com.varzin.app.ui.components.CircleBackBtn
import com.varzin.app.ui.components.GymCard
import com.varzin.app.ui.components.LanguageMenuButton
import com.varzin.app.ui.components.formatStorageSize
import com.varzin.app.ui.theme.PeachAccent
import com.varzin.app.ui.theme.SageFresh
import com.varzin.app.ui.viewmodel.GymUiState
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun SettingsScreen(
    state: GymUiState,
    onBack: () -> Unit,
    onSetTheme: (ThemeMode) -> Unit,
    onSetUnit: (WeightUnit) -> Unit,
    onSetWeeklyGoal: (Int) -> Unit,
    onSetDefaultRest: (Int) -> Unit,
    onSetSound: (Boolean) -> Unit,
    onSetVibration: (Boolean) -> Unit,
    onSetNutritionEnabled: (Boolean) -> Unit,
    onSetCalorieGoal: (Int) -> Unit,
    onSetProteinGoal: (Int) -> Unit,
    onSetChristmasMode: (Boolean) -> Unit,
    onSelectPlace: (Long) -> Unit,
    onCreatePlace: (String, Set<Equipment>) -> Unit,
    onDeletePlace: (Long) -> Unit,
    onGenerateJsonBackup: suspend () -> String,
    onGenerateCsvExport: suspend () -> String,
    onImportJsonBackup: (String) -> Unit,
    onWipeAllData: () -> Unit,
    onSetLanguage: (AppLanguage) -> Unit,
    onLogout: () -> Unit = {},
    onUpdateCoachProfile: (String, String, String, String) -> Unit = { _, _, _, _ -> },
    onExportZipBackup: suspend (Uri?) -> Result<BackupManifest> = { Result.failure(IllegalStateException()) },
    onInspectZipBackup: (Uri) -> ZipInspectionResult = { ZipInspectionResult(false) },
    onApplyZipBackup: (ZipInspectionResult) -> Unit = {},
    onRemoveDemoData: () -> Unit = {}
) {
    BackHandler(onBack = onBack)

    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var search by remember { mutableStateOf("") }
    var expandedSection by remember { mutableStateOf<String?>(null) }
    var showCreatePlace by remember { mutableStateOf(false) }
    var showWipeConfirm by remember { mutableStateOf(false) }
    var pendingZipInspection by remember { mutableStateOf<ZipInspectionResult?>(null) }
    var showCoachProfileDialog by remember { mutableStateOf(false) }
    var exportMessage by remember { mutableStateOf<String?>(null) }

    val zipExportLauncher = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("application/zip")) { uri: Uri? ->
        if (uri != null) {
            scope.launch {
                val res = onExportZipBackup(uri)
                res.onSuccess { m -> exportMessage = "ZIP backup exported (${m.mediaCount} media files)" }
                    .onFailure { err -> exportMessage = "ZIP backup failed: ${err.message}" }
            }
        }
    }
    val zipImportLauncher = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri: Uri? ->
        if (uri != null) {
            val inspected = onInspectZipBackup(uri)
            if (inspected.isValid) {
                pendingZipInspection = inspected
            } else {
                exportMessage = inspected.errorMessage ?: "Invalid backup archive"
            }
        }
    }
    val jsonExportLauncher = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("application/json")) { uri: Uri? ->
        if (uri != null) {
            scope.launch {
                val data = onGenerateJsonBackup()
                context.contentResolver.openOutputStream(uri)?.use { it.write(data.toByteArray()) }
                exportMessage = "JSON backup saved"
            }
        }
    }
    val csvExportLauncher = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("text/csv")) { uri: Uri? ->
        if (uri != null) {
            scope.launch {
                val data = onGenerateCsvExport()
                context.contentResolver.openOutputStream(uri)?.use { it.write(data.toByteArray()) }
                exportMessage = "CSV workout log exported"
            }
        }
    }
    val jsonImportLauncher = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri: Uri? ->
        if (uri != null) {
            val text = context.contentResolver.openInputStream(uri)?.bufferedReader()?.readText()
            if (text != null) onImportJsonBackup(text)
        }
    }

    fun matches(vararg terms: String): Boolean =
        search.isBlank() || terms.any { it.contains(search, ignoreCase = true) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 40.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                CircleBackBtn(onClick = onBack)
                Text(lt("Settings"), style = MaterialTheme.typography.displaySmall)
            }
        }

        // Search pill (Photo 12)
        item {
            Surface(
                color = MaterialTheme.colorScheme.surfaceContainer,
                shape = CircleShape,
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, MaterialTheme.colorScheme.outline, CircleShape)
            ) {
                TextField(
                    value = search,
                    onValueChange = { search = it },
                    placeholder = { Text(lt("Search settings or ask"), color = MaterialTheme.colorScheme.onSurfaceVariant) },
                    leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant) },
                    singleLine = true,
                    colors = TextFieldDefaults.colors(
                        focusedContainerColor = Color.Transparent,
                        unfocusedContainerColor = Color.Transparent,
                        focusedIndicatorColor = Color.Transparent,
                        unfocusedIndicatorColor = Color.Transparent
                    ),
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }

        exportMessage?.let { msg ->
            item {
                GymCard(modifier = Modifier.fillMaxWidth()) {
                    Text(msg, modifier = Modifier.padding(14.dp), style = MaterialTheme.typography.labelLarge, color = PeachAccent)
                }
            }
        }

        // Active Local Account & Role Card
        state.currentAccount?.let { acc ->
            item {
                GymCard(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text("LOCAL ACCOUNT (${acc.role.name})", style = MaterialTheme.typography.labelSmall, color = PeachAccent, letterSpacing = 1.sp)
                                Text("${acc.displayName} (@${acc.username})", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                            }
                            Surface(color = SageFresh.copy(alpha = 0.2f), shape = CircleShape) {
                                Text(lt("Offline"), color = SageFresh, style = MaterialTheme.typography.labelSmall, modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp))
                            }
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            if (acc.role == AccountRole.COACH) {
                                OutlinedButton(onClick = { showCoachProfileDialog = true }, modifier = Modifier.weight(1f).defaultMinSize(minHeight = 48.dp)) {
                                    Text(lt("Edit Coach Profile"))
                                }
                            }
                            Button(
                                onClick = onLogout,
                                modifier = Modifier.weight(1f).defaultMinSize(minHeight = 48.dp).testTag("settings_logout_btn")
                            ) {
                                Icon(Icons.Rounded.SwitchAccount, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(6.dp))
                                Text(lt("Switch / Logout"))
                            }
                        }
                    }
                }
            }
        }

        // Christmas Seasonal Card (Photo 12)
        if (matches("christmas", "snow", "hat", "lights")) {
            item {
                GymCard(modifier = Modifier.fillMaxWidth()) {
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(16.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp), modifier = Modifier.weight(1f)) {
                            Surface(color = MaterialTheme.colorScheme.surfaceContainerHigh, shape = CircleShape, modifier = Modifier.size(44.dp)) {
                                Box(contentAlignment = Alignment.Center) { Icon(Icons.Rounded.AcUnit, contentDescription = null) }
                            }
                            Column {
                                Text(lt("Christmas"), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                Text(lt("Snow, a hat and lights on profile"), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                        Switch(checked = state.prefs.christmasMode, onCheckedChange = onSetChristmasMode)
                    }
                }
            }
        }

        item { Text(lt("YOUR APP"), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, letterSpacing = 1.sp) }

        if (matches("general", "theme", "unit", "kg", "lb", "dark", "light", "language", "persian", "english", "farsi")) {
            item {
                SettingsRowCard(
                    icon = Icons.Rounded.Tune,
                    title = "General",
                    expanded = expandedSection == "general" || search.isNotBlank(),
                    onToggle = { expandedSection = if (expandedSection == "general") null else "general" }
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text(lt("Language"), style = MaterialTheme.typography.labelLarge)
                            Text(
                                "${state.prefs.appLanguage.label} (${state.prefs.appLanguage.code})",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        LanguageMenuButton(
                            currentLanguage = state.prefs.appLanguage,
                            onSelectLanguage = onSetLanguage,
                            testTag = "settings_language_menu"
                        )
                    }
                    Text(lt("Theme"), style = MaterialTheme.typography.labelLarge)
                    SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth()) {
                        ThemeMode.entries.forEachIndexed { idx, mode ->
                            SegmentedButton(
                                selected = state.prefs.themeMode == mode,
                                onClick = { onSetTheme(mode) },
                                shape = SegmentedButtonDefaults.itemShape(idx, ThemeMode.entries.size)
                            ) { Text(mode.label) }
                        }
                    }
                    Text(lt("Weight Unit"), style = MaterialTheme.typography.labelLarge)
                    SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth()) {
                        WeightUnit.entries.forEachIndexed { idx, unit ->
                            SegmentedButton(
                                selected = state.prefs.weightUnit == unit,
                                onClick = { onSetUnit(unit) },
                                shape = SegmentedButtonDefaults.itemShape(idx, WeightUnit.entries.size)
                            ) { Text(unit.label.uppercase()) }
                        }
                    }
                }
            }
        }

        if (matches("training", "goal", "rest", "place", "equipment", "gym")) {
            item {
                SettingsRowCard(
                    icon = Icons.Rounded.FitnessCenter,
                    title = "Training",
                    expanded = expandedSection == "training" || search.isNotBlank(),
                    onToggle = { expandedSection = if (expandedSection == "training") null else "training" }
                ) {
                    Text("Weekly Workout Goal: ${state.prefs.weeklyGoal} days", style = MaterialTheme.typography.labelLarge)
                    Slider(value = state.prefs.weeklyGoal.toFloat(), onValueChange = { onSetWeeklyGoal(it.toInt()) }, valueRange = 1f..7f, steps = 5)
                    Text("Default Rest Timer: ${state.prefs.defaultRestSeconds}s", style = MaterialTheme.typography.labelLarge)
                    Slider(value = state.prefs.defaultRestSeconds.toFloat(), onValueChange = { onSetDefaultRest((it.toInt() / 15) * 15) }, valueRange = 30f..240f)
                    HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                    Text(lt("Places (Equipment Kits)"), style = MaterialTheme.typography.labelLarge)
                    state.places.forEach { place ->
                        Row(
                            modifier = Modifier.fillMaxWidth().clickable { onSelectPlace(place.id) }.padding(vertical = 6.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(place.name, style = MaterialTheme.typography.bodyLarge)
                            if (place.isActive) Icon(Icons.Rounded.CheckCircle, contentDescription = "Active", tint = PeachAccent)
                            else if (state.places.size > 1) IconButton(onClick = { onDeletePlace(place.id) }) {
                                Icon(Icons.Rounded.DeleteOutline, contentDescription = "Delete")
                            }
                        }
                    }
                    OutlinedButton(onClick = { showCreatePlace = true }, modifier = Modifier.fillMaxWidth()) { Text(lt("+ Add Place")) }
                }
            }
        }

        if (matches("reminders", "alarm", "sound", "vibration", "haptic")) {
            item {
                SettingsRowCard(
                    icon = Icons.Rounded.NotificationsNone,
                    title = "Reminders & alarm",
                    expanded = expandedSection == "reminders" || search.isNotBlank(),
                    onToggle = { expandedSection = if (expandedSection == "reminders") null else "reminders" }
                ) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text(lt("Rest timer end sound"), style = MaterialTheme.typography.bodyLarge)
                        Switch(checked = state.prefs.soundEnabled, onCheckedChange = onSetSound)
                    }
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text(lt("Haptic vibration"), style = MaterialTheme.typography.bodyLarge)
                        Switch(checked = state.prefs.vibrationEnabled, onCheckedChange = onSetVibration)
                    }
                }
            }
        }

        item { Text(lt("HOME AND EXTRAS"), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, letterSpacing = 1.sp) }

        if (matches("home", "nutrition", "calories", "protein")) {
            item {
                SettingsRowCard(
                    icon = Icons.Rounded.Home,
                    title = "Home",
                    expanded = expandedSection == "home" || search.isNotBlank(),
                    onToggle = { expandedSection = if (expandedSection == "home") null else "home" }
                ) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text(lt("Show Nutrition card"), style = MaterialTheme.typography.bodyLarge)
                        Switch(checked = state.prefs.nutritionEnabled, onCheckedChange = onSetNutritionEnabled)
                    }
                    if (state.prefs.nutritionEnabled) {
                        Text("Calorie goal: ${state.prefs.calorieGoal} kcal", style = MaterialTheme.typography.labelLarge)
                        Slider(value = state.prefs.calorieGoal.toFloat(), onValueChange = { onSetCalorieGoal((it.toInt() / 50) * 50) }, valueRange = 1200f..4500f)
                        Text("Protein goal: ${state.prefs.proteinGoalG}g", style = MaterialTheme.typography.labelLarge)
                        Slider(value = state.prefs.proteinGoalG.toFloat(), onValueChange = { onSetProteinGoal((it.toInt() / 5) * 5) }, valueRange = 60f..300f)
                    }
                }
            }
        }

        if (matches("beta", "recovery", "routes", "backup", "export", "csv", "json", "zip", "restore", "storage", "demo", "delete")) {
            item {
                SettingsRowCard(
                    icon = Icons.Rounded.FolderZip,
                    title = "ZIP Backup, Restore & Storage",
                    expanded = expandedSection == "beta" || search.isNotBlank(),
                    onToggle = { expandedSection = if (expandedSection == "beta") null else "beta" }
                ) {
                    val lastBackupText = state.appMeta.lastBackupAt?.let {
                        SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.ENGLISH).format(Date(it))
                    } ?: "Never"
                    Text(
                        "Status: ${state.appMeta.lastBackupStatus}\nLast Backup: $lastBackupText\nStorage Used: ${formatStorageSize(state.storageUsage.totalBytes)} (JSON ${formatStorageSize(state.storageUsage.dataBytes)} · Media ${formatStorageSize(state.storageUsage.mediaBytes)} across ${state.storageUsage.mediaFileCount} files)",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Button(
                        onClick = { zipExportLauncher.launch("varzin_backup_${System.currentTimeMillis()}.zip") },
                        colors = ButtonDefaults.buttonColors(containerColor = PeachAccent, contentColor = Color(0xFF0E0E0E)),
                        modifier = Modifier.fillMaxWidth().defaultMinSize(minHeight = 48.dp).testTag("export_zip_button")
                    ) { Text(lt("Export Full ZIP Backup (JSON + Media)")) }
                    OutlinedButton(
                        onClick = { zipImportLauncher.launch(arrayOf("application/zip", "application/octet-stream")) },
                        modifier = Modifier.fillMaxWidth().defaultMinSize(minHeight = 48.dp).testTag("import_zip_button")
                    ) { Text(lt("Restore from ZIP Backup")) }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(onClick = { jsonExportLauncher.launch("varzin_backup.json") }, modifier = Modifier.weight(1f).testTag("export_json_button")) { Text(lt("Export JSON")) }
                        OutlinedButton(onClick = { csvExportLauncher.launch("varzin_workouts.csv") }, modifier = Modifier.weight(1f).testTag("export_csv_button")) { Text(lt("Export CSV")) }
                    }
                    OutlinedButton(onClick = { jsonImportLauncher.launch(arrayOf("application/json")) }, modifier = Modifier.fillMaxWidth()) { Text(lt("Import Legacy JSON")) }
                    if (state.hasDemoData) {
                        OutlinedButton(
                            onClick = onRemoveDemoData,
                            modifier = Modifier.fillMaxWidth().defaultMinSize(minHeight = 48.dp).testTag("remove_demo_button")
                        ) { Text(lt("Remove Seeded Demo Data")) }
                    }
                    Button(
                        onClick = { showWipeConfirm = true },
                        colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error),
                        modifier = Modifier.fillMaxWidth().defaultMinSize(minHeight = 48.dp).testTag("wipe_data_button")
                    ) { Text(lt("Delete all local data")) }
                }
            }
        }
    }

    if (showCreatePlace) {
        var name by remember { mutableStateOf("") }
        var selectedEq by remember { mutableStateOf(setOf(Equipment.DUMBBELL, Equipment.BODYWEIGHT)) }
        AlertDialog(
            onDismissRequest = { showCreatePlace = false },
            title = { Text(lt("New Gym Place")) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text(lt("Place Name")) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(Equipment.entries) { eq ->
                            FilterChip(
                                selected = selectedEq.contains(eq),
                                onClick = { selectedEq = if (selectedEq.contains(eq)) selectedEq - eq else selectedEq + eq },
                                label = { Text(eq.label) }
                            )
                        }
                    }
                }
            },
            confirmButton = {
                Button(enabled = name.isNotBlank() && selectedEq.isNotEmpty(), onClick = {
                    onCreatePlace(name.trim(), selectedEq)
                    showCreatePlace = false
                }) { Text(lt("Save")) }
            },
            dismissButton = { TextButton(onClick = { showCreatePlace = false }) { Text(lt("Cancel")) } }
        )
    }

    if (showWipeConfirm) {
        AlertDialog(
            onDismissRequest = { showWipeConfirm = false },
            title = { Text(lt("Delete Everything?")) },
            text = { Text(lt("All workouts, routines, clients, programs, media, and recovery logs will be permanently erased.")) },
            confirmButton = {
                Button(colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error), onClick = {
                    onWipeAllData()
                    showWipeConfirm = false
                }) { Text(lt("Delete All")) }
            },
            dismissButton = { TextButton(onClick = { showWipeConfirm = false }) { Text(lt("Cancel")) } }
        )
    }

    pendingZipInspection?.let { inspected ->
        val m = inspected.manifest
        AlertDialog(
            onDismissRequest = { pendingZipInspection = null },
            title = { Text(lt("Replace Data with Backup?")) },
            text = {
                Text(
                    "Archive validated (schema v${m?.schemaVersion}, ${inspected.jsonFiles.size} JSON files, ${inspected.mediaFiles.size} media files, created ${m?.createdAt?.let { SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.ENGLISH).format(Date(it)) }}). Restoring will replace all current device data."
                )
            },
            confirmButton = {
                Button(onClick = {
                    onApplyZipBackup(inspected)
                    pendingZipInspection = null
                }) { Text(lt("Restore Backup")) }
            },
            dismissButton = { TextButton(onClick = { pendingZipInspection = null }) { Text(lt("Cancel")) } }
        )
    }

    if (showCoachProfileDialog) {
        val cp = state.currentCoachProfile
        var dName by remember { mutableStateOf(cp?.displayName ?: "") }
        var spec by remember { mutableStateOf(cp?.specialty ?: "") }
        var bio by remember { mutableStateOf(cp?.bio ?: "") }
        var certs by remember { mutableStateOf(cp?.certifications ?: "") }
        AlertDialog(
            onDismissRequest = { showCoachProfileDialog = false },
            title = { Text(lt("Edit Coach Profile")) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = dName, onValueChange = { dName = it }, label = { Text(lt("Display Name")) }, singleLine = true)
                    OutlinedTextField(value = spec, onValueChange = { spec = it }, label = { Text(lt("Specialty")) }, singleLine = true)
                    OutlinedTextField(value = certs, onValueChange = { certs = it }, label = { Text(lt("Certifications")) }, singleLine = true)
                    OutlinedTextField(value = bio, onValueChange = { bio = it }, label = { Text(lt("Bio")) }, minLines = 2)
                }
            },
            confirmButton = {
                Button(onClick = {
                    onUpdateCoachProfile(dName, spec, bio, certs)
                    showCoachProfileDialog = false
                }) { Text(lt("Save")) }
            },
            dismissButton = { TextButton(onClick = { showCoachProfileDialog = false }) { Text(lt("Cancel")) } }
        )
    }
}

@Composable
private fun SettingsRowCard(
    icon: ImageVector,
    title: String,
    expanded: Boolean,
    onToggle: () -> Unit,
    content: @Composable ColumnScope.() -> Unit
) {
    GymCard(modifier = Modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier.fillMaxWidth().clickable { onToggle() }.padding(16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                Surface(color = MaterialTheme.colorScheme.surfaceContainerHigh, shape = CircleShape, modifier = Modifier.size(44.dp)) {
                    Box(contentAlignment = Alignment.Center) { Icon(icon, contentDescription = null, modifier = Modifier.size(20.dp)) }
                }
                Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            }
            Icon(if (expanded) Icons.Rounded.KeyboardArrowDown else Icons.Rounded.ChevronRight, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        AnimatedVisibility(visible = expanded) {
            Column(modifier = Modifier.padding(start = 16.dp, end = 16.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                content()
            }
        }
    }
}
