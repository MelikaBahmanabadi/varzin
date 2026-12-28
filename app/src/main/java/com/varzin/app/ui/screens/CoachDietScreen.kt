package com.varzin.app.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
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
import com.varzin.app.domain.nutrition.FoodAndRecipeEngine
import com.varzin.app.domain.nutrition.FoodCuisine
import com.varzin.app.domain.science.AppLanguage
import com.varzin.app.ui.components.CoachHeaderBar
import com.varzin.app.ui.components.GymCard
import com.varzin.app.ui.components.LocalAppLanguage
import com.varzin.app.ui.components.tr4
import com.varzin.app.ui.i18n.localizedGoalLabel
import com.varzin.app.ui.theme.AmberWarm
import com.varzin.app.ui.theme.PeachAccent
import com.varzin.app.ui.theme.SageFresh
import com.varzin.app.ui.theme.WaterBlue
import com.varzin.app.ui.viewmodel.GymUiState
import java.util.UUID
import kotlin.math.roundToInt

private val DIET_GOALS = listOf("FAT_LOSS", "MUSCLE_GAIN", "RECOMPOSITION", "MAINTENANCE")
private val MEAL_SLOTS = listOf("Breakfast", "Lunch", "Dinner", "Snack")

private fun localizedMealName(slot: String, lang: AppLanguage): String = when (slot) {
    "Breakfast" -> when (lang) {
        AppLanguage.FA -> "صبحانه"
        AppLanguage.AR -> "الإفطار"
        AppLanguage.DE -> "Frühstück"
        AppLanguage.EN -> "Breakfast"
    }
    "Lunch" -> when (lang) {
        AppLanguage.FA -> "ناهار"
        AppLanguage.AR -> "الغداء"
        AppLanguage.DE -> "Mittagessen"
        AppLanguage.EN -> "Lunch"
    }
    "Dinner" -> when (lang) {
        AppLanguage.FA -> "شام"
        AppLanguage.AR -> "العشاء"
        AppLanguage.DE -> "Abendessen"
        AppLanguage.EN -> "Dinner"
    }
    else -> when (lang) {
        AppLanguage.FA -> "میان‌وعده"
        AppLanguage.AR -> "وجبة خفيفة"
        AppLanguage.DE -> "Snack"
        AppLanguage.EN -> "Snack"
    }
}

private fun defaultMealTimeHint(slot: String): String = when (slot) {
    "Breakfast" -> "08:00"
    "Lunch" -> "13:00"
    "Dinner" -> "20:00"
    else -> "16:30"
}

/**
 * Focused Coach Diet Plans tab: manage client nutrition plans, assign them, and share via PDF.
 */
@Composable
fun CoachDietPlansScreen(
    state: GymUiState,
    isDarkTheme: Boolean,
    onSelectLanguage: (AppLanguage) -> Unit,
    onToggleTheme: (ThemeMode) -> Unit,
    onLogout: () -> Unit,
    onSaveDietPlan: (DietPlan) -> Unit,
    onDeleteDietPlan: (String) -> Unit,
    onAssignDietPlan: (planId: String, clientId: String) -> Unit,
    onShareDietPdf: (plan: DietPlan, client: ClientRecord?) -> Unit
) {
    val lang = state.prefs.appLanguage
    val coachId = state.currentCoachProfile?.id ?: ""
    var editingPlan by remember { mutableStateOf<DietPlan?>(null) }
    var showBuilder by remember { mutableStateOf(false) }
    var assignTarget by remember { mutableStateOf<DietPlan?>(null) }
    var query by remember { mutableStateOf("") }

    val filtered = remember(state.dietPlans, state.clients, query) {
        state.dietPlans.filter { p ->
            if (query.isBlank()) true else {
                val cliName = state.clients.firstOrNull { it.id == p.clientId }?.displayName.orEmpty()
                p.title.contains(query, ignoreCase = true) ||
                    cliName.contains(query, ignoreCase = true) ||
                    p.goal.contains(query, ignoreCase = true)
            }
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 108.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            CoachHeaderBar(
                eyebrow = tr4("DIET & NUTRITION", "رژیم و تغذیه", "النظام الغذائي", "ERNÄHRUNG"),
                title = tr4("Diet Plans", "رژیم‌های غذایی", "الخطط الغذائية", "Ernährungspläne"),
                language = lang,
                isDarkTheme = isDarkTheme,
                onSelectLanguage = onSelectLanguage,
                onToggleTheme = onToggleTheme,
                onLogout = onLogout
            )
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                OutlinedTextField(
                    value = query,
                    onValueChange = { query = it },
                    placeholder = { Text(tr4("Search diet plans...", "جستجوی رژیم یا شاگرد...", "ابحث عن خطة...", "Pläne suchen...")) },
                    leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
                    singleLine = true,
                    shape = CircleShape,
                    modifier = Modifier.weight(1f)
                )
                Button(
                    onClick = { editingPlan = null; showBuilder = true },
                    colors = ButtonDefaults.buttonColors(containerColor = PeachAccent, contentColor = Color(0xFF0E0E0E)),
                    shape = CircleShape,
                    modifier = Modifier.defaultMinSize(minHeight = 52.dp).testTag("create_diet_plan_btn")
                ) {
                    Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(4.dp))
                    Text(tr4("New", "جدید", "جديد", "Neu"), fontWeight = FontWeight.Bold)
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
                        Icon(Icons.Rounded.Restaurant, contentDescription = null, modifier = Modifier.size(40.dp), tint = SageFresh)
                        Text(
                            tr4("No diet plans yet", "هنوز رژیم غذایی ثبت نشده است", "لا توجد خطط غذائية بعد", "Noch keine Ernährungspläne"),
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            tr4(
                                "Build a custom meal plan with Iranian & international foods and send it as PDF.",
                                "با بانک غذای ایرانی و بین‌المللی رژیم بسازید و به صورت PDF ارسال کنید.",
                                "أنشئ نظامًا غذائيًا وأرسله كملف PDF.",
                                "Erstelle einen Plan und sende ihn als PDF."
                            ),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Button(
                            onClick = { editingPlan = null; showBuilder = true },
                            colors = ButtonDefaults.buttonColors(containerColor = PeachAccent, contentColor = Color(0xFF0E0E0E)),
                            modifier = Modifier.defaultMinSize(minHeight = 48.dp)
                        ) {
                            Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(6.dp))
                            Text(tr4("Create Diet Plan", "ساخت رژیم غذایی", "إنشاء خطة غذائية", "Plan erstellen"))
                        }
                    }
                }
            }
        } else {
            items(filtered, key = { it.id }) { plan ->
                val assignedClient = state.clients.firstOrNull { it.id == plan.clientId }
                val totalItems = plan.meals.sumOf { it.items.size }
                val totalPlannedKcal = plan.meals.sumOf { m -> m.items.sumOf { it.calories } }

                GymCard(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.Top
                        ) {
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Text(plan.title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                    Surface(color = SageFresh.copy(alpha = 0.18f), shape = CircleShape) {
                                        Text(
                                            localizedGoalLabel(plan.goal, lang),
                                            color = SageFresh,
                                            style = MaterialTheme.typography.labelSmall,
                                            fontWeight = FontWeight.Bold,
                                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                        )
                                    }
                                    if (assignedClient != null) {
                                        Surface(color = WaterBlue.copy(alpha = 0.18f), shape = CircleShape) {
                                            Text(
                                                assignedClient.displayName,
                                                color = WaterBlue,
                                                style = MaterialTheme.typography.labelSmall,
                                                fontWeight = FontWeight.Bold,
                                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                            )
                                        }
                                    }
                                }
                            }
                            Row {
                                IconButton(
                                    onClick = { editingPlan = plan; showBuilder = true },
                                    modifier = Modifier.testTag("edit_diet_btn_${plan.id}")
                                ) {
                                    Icon(Icons.Rounded.Edit, contentDescription = tr4("Edit diet", "ویرایش رژیم", "تعديل", "Bearbeiten"))
                                }
                                IconButton(
                                    onClick = { onDeleteDietPlan(plan.id) },
                                    modifier = Modifier.testTag("delete_diet_btn_${plan.id}")
                                ) {
                                    Icon(
                                        Icons.Rounded.DeleteOutline,
                                        contentDescription = tr4("Delete diet", "حذف رژیم", "حذف", "Löschen"),
                                        tint = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }
                        }

                        // Macro target pills
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            DietStatChip("${plan.targetCalories}", "kcal", PeachAccent, Modifier.weight(1f))
                            DietStatChip("${plan.targetProteinG} g", tr4("Prot", "پروتئین", "بروتين", "Prot"), SageFresh, Modifier.weight(1f))
                            DietStatChip("${plan.targetCarbsG} g", tr4("Carb", "کربو", "كربو", "KH"), AmberWarm, Modifier.weight(1f))
                            DietStatChip("${plan.targetFatG} g", tr4("Fat", "چربی", "دهون", "Fett"), WaterBlue, Modifier.weight(1f))
                        }

                        Text(
                            text = tr4(
                                "${plan.meals.size} meals · $totalItems items · Planned: $totalPlannedKcal kcal · Water: ${plan.waterLiters} L",
                                "${plan.meals.size} وعده · $totalItems آیتم غذایی · کالری چیده شده: $totalPlannedKcal kcal · آب: ${plan.waterLiters} L",
                                "${plan.meals.size} وجبات · $totalItems عناصر · $totalPlannedKcal kcal · ماء: ${plan.waterLiters} L",
                                "${plan.meals.size} Mahlzeiten · $totalItems Einträge · $totalPlannedKcal kcal · Wasser: ${plan.waterLiters} L"
                            ),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )

                        // Actions: Assign + Send PDF
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            OutlinedButton(
                                onClick = { assignTarget = plan },
                                shape = CircleShape,
                                modifier = Modifier.weight(1f).defaultMinSize(minHeight = 48.dp)
                            ) {
                                Icon(Icons.Rounded.PersonAddAlt, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(6.dp))
                                Text(tr4("Assign", "انتساب", "تعيين", "Zuweisen"))
                            }
                            Button(
                                onClick = { onShareDietPdf(plan, assignedClient) },
                                colors = ButtonDefaults.buttonColors(containerColor = PeachAccent, contentColor = Color(0xFF0E0E0E)),
                                shape = CircleShape,
                                modifier = Modifier.weight(1f).defaultMinSize(minHeight = 48.dp).testTag("share_diet_pdf_btn_${plan.id}")
                            ) {
                                Icon(Icons.Rounded.PictureAsPdf, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(6.dp))
                                Text(tr4("Send PDF", "ارسال PDF", "إرسال PDF", "PDF senden"), fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }
        }
    }

    if (showBuilder) {
        DietPlanBuilderDialog(
            coachId = coachId,
            initialPlan = editingPlan,
            clients = state.clients,
            onDismiss = { showBuilder = false; editingPlan = null },
            onSave = { saved ->
                onSaveDietPlan(saved)
                showBuilder = false
                editingPlan = null
            }
        )
    }

    assignTarget?.let { plan ->
        var selectedId by remember(plan) { mutableStateOf(plan.clientId ?: state.clients.firstOrNull()?.id ?: "") }
        AlertDialog(
            onDismissRequest = { assignTarget = null },
            title = { Text(tr4("Assign Diet Plan", "انتساب رژیم غذایی", "تعيين النظام الغذائي", "Ernährungsplan zuweisen")) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    if (state.clients.isEmpty()) {
                        Text(tr4("Add a client first in the Clients tab.", "ابتدا یک شاگرد در بخش شاگردان ثبت کنید.", "أضف متدربًا أولًا.", "Zuerst einen Klienten anlegen."))
                    } else {
                        state.clients.forEach { cli ->
                            Row(
                                modifier = Modifier.fillMaxWidth().clickable { selectedId = cli.id }.padding(vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                RadioButton(selected = selectedId == cli.id, onClick = { selectedId = cli.id })
                                Text("${cli.displayName} (${localizedGoalLabel(cli.goal, lang)})")
                            }
                        }
                    }
                }
            },
            confirmButton = {
                Button(
                    enabled = selectedId.isNotBlank(),
                    onClick = {
                        onAssignDietPlan(plan.id, selectedId)
                        assignTarget = null
                    }
                ) { Text(tr4("Assign", "انتساب", "تعيين", "Zuweisen")) }
            },
            dismissButton = {
                TextButton(onClick = { assignTarget = null }) { Text(tr4("Cancel", "انصراف", "إلغاء", "Abbrechen")) }
            }
        )
    }
}

@Composable
private fun DietStatChip(value: String, label: String, color: Color, modifier: Modifier = Modifier) {
    Surface(
        color = color.copy(alpha = 0.12f),
        shape = RoundedCornerShape(12.dp),
        modifier = modifier
    ) {
        Column(
            modifier = Modifier.padding(vertical = 8.dp, horizontal = 6.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(value, style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold, color = color, maxLines = 1)
            Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1)
        }
    }
}

/**
 * Full-screen Diet Plan Builder with built-in Iranian + International food database picker,
 * auto-calculate macro targets, 4 editable meal slots, custom foods, and live macro totals.
 */
@Composable
fun DietPlanBuilderDialog(
    coachId: String,
    initialPlan: DietPlan? = null,
    initialClientId: String? = null,
    clients: List<ClientRecord>,
    onDismiss: () -> Unit,
    onSave: (DietPlan) -> Unit
) {
    val lang = LocalAppLanguage.current
    var title by remember(initialPlan) { mutableStateOf(initialPlan?.title ?: "") }
    var goal by remember(initialPlan) { mutableStateOf(initialPlan?.goal ?: "FAT_LOSS") }
    var selectedClientId by remember(initialPlan, initialClientId) { mutableStateOf(initialPlan?.clientId ?: initialClientId) }
    var targetKcal by remember(initialPlan) { mutableStateOf((initialPlan?.targetCalories ?: 2100).toString()) }
    var targetProtein by remember(initialPlan) { mutableStateOf((initialPlan?.targetProteinG ?: 150).toString()) }
    var targetCarbs by remember(initialPlan) { mutableStateOf((initialPlan?.targetCarbsG ?: 210).toString()) }
    var targetFat by remember(initialPlan) { mutableStateOf((initialPlan?.targetFatG ?: 65).toString()) }
    var waterLiters by remember(initialPlan) { mutableStateOf((initialPlan?.waterLiters ?: 2.5f).toString()) }
    var guidelines by remember(initialPlan) { mutableStateOf(initialPlan?.guidelines ?: "") }

    val meals = remember(initialPlan) {
        val loaded = initialPlan?.meals.orEmpty()
        mutableStateListOf<DietMealSlot>().apply {
            if (loaded.isNotEmpty()) {
                addAll(loaded)
            } else {
                MEAL_SLOTS.forEach { slot ->
                    add(DietMealSlot(id = "meal_${slot.lowercase()}", name = slot, timeHint = defaultMealTimeHint(slot)))
                }
            }
        }
    }

    var activeMealIdx by remember { mutableIntStateOf(0) }
    val safeMealIdx = activeMealIdx.coerceIn(0, (meals.size - 1).coerceAtLeast(0))
    val activeMeal = meals.getOrNull(safeMealIdx)

    // Food picker state
    var showFoodPicker by remember { mutableStateOf(true) }
    var foodQuery by remember { mutableStateOf("") }
    var cuisineFilter by remember { mutableStateOf<FoodCuisine?>(null) }
    var showCustomFoodDialog by remember { mutableStateOf(false) }

    val filteredFoods = remember(foodQuery, cuisineFilter, lang) {
        FoodAndRecipeEngine.richFoods.filter { f ->
            (cuisineFilter == null || f.cuisine == cuisineFilter) &&
                (foodQuery.isBlank() ||
                    f.nameEn.contains(foodQuery, ignoreCase = true) ||
                    f.nameFa.contains(foodQuery, ignoreCase = true) ||
                    f.category.contains(foodQuery, ignoreCase = true))
        }
    }

    val plannedKcal = meals.sumOf { m -> m.items.sumOf { it.calories } }
    val plannedP = meals.sumOf { m -> m.items.sumOf { it.proteinG.toDouble() } }.roundToInt()
    val plannedC = meals.sumOf { m -> m.items.sumOf { it.carbsG.toDouble() } }.roundToInt()
    val plannedF = meals.sumOf { m -> m.items.sumOf { it.fatG.toDouble() } }.roundToInt()
    val goalKcalInt = targetKcal.toIntOrNull()?.coerceAtLeast(800) ?: 2000

    fun autoCalculateTargets() {
        val cli = clients.firstOrNull { it.id == selectedClientId }
        val weight = (cli?.weightKg ?: 75.0).coerceIn(40.0, 180.0)
        val mult = when (goal) {
            "FAT_LOSS" -> 26.0
            "MUSCLE_GAIN" -> 35.0
            "RECOMPOSITION" -> 30.0
            else -> 31.0
        }
        val kcal = (weight * mult).roundToInt()
        val prot = (weight * if (goal == "FAT_LOSS") 2.0 else 1.8).roundToInt()
        val fat = ((kcal * 0.27) / 9.0).roundToInt()
        val carbs = (((kcal - prot * 4 - fat * 9).coerceAtLeast(100)) / 4.0).roundToInt()
        val water = ((weight * 0.035) * 10).roundToInt() / 10f
        targetKcal = kcal.toString()
        targetProtein = prot.toString()
        targetCarbs = carbs.toString()
        targetFat = fat.toString()
        waterLiters = water.toString()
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
                Surface(color = MaterialTheme.colorScheme.surfaceContainerLow, tonalElevation = 2.dp) {
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 10.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            modifier = Modifier.weight(1f)
                        ) {
                            IconButton(onClick = onDismiss) {
                                Icon(Icons.Rounded.Close, contentDescription = tr4("Close", "بستن", "إغلاق", "Schließen"))
                            }
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = if (initialPlan == null)
                                        tr4("New Diet Plan", "رژیم غذایی جدید", "خطة غذائية جديدة", "Neuer Ernährungsplan")
                                    else
                                        tr4("Edit Diet Plan", "ویرایش رژیم غذایی", "تعديل الخطة الغذائية", "Plan bearbeiten"),
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Text(
                                    text = "$plannedKcal / $goalKcalInt kcal · P ${plannedP}g · C ${plannedC}g · F ${plannedF}g",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = SageFresh,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }
                        Button(
                            onClick = {
                                val now = System.currentTimeMillis()
                                onSave(
                                    DietPlan(
                                        id = initialPlan?.id ?: "diet_${UUID.randomUUID().toString().take(10)}",
                                        coachId = initialPlan?.coachId?.ifBlank { coachId } ?: coachId,
                                        clientId = selectedClientId,
                                        title = title.trim(),
                                        goal = goal,
                                        targetCalories = goalKcalInt,
                                        targetProteinG = targetProtein.toIntOrNull() ?: 140,
                                        targetCarbsG = targetCarbs.toIntOrNull() ?: 200,
                                        targetFatG = targetFat.toIntOrNull() ?: 65,
                                        waterLiters = waterLiters.toFloatOrNull()?.coerceIn(0.5f, 8f) ?: 2.5f,
                                        guidelines = guidelines.trim(),
                                        meals = meals.toList(),
                                        isDemo = initialPlan?.isDemo ?: false,
                                        createdAt = initialPlan?.createdAt ?: now,
                                        updatedAt = now
                                    )
                                )
                            },
                            enabled = title.isNotBlank(),
                            colors = ButtonDefaults.buttonColors(containerColor = PeachAccent, contentColor = Color(0xFF0E0E0E)),
                            shape = CircleShape,
                            modifier = Modifier.defaultMinSize(minHeight = 48.dp).testTag("diet_builder_save_btn")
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
                    // Metadata + Macro Targets
                    item {
                        GymCard(modifier = Modifier.fillMaxWidth()) {
                            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                OutlinedTextField(
                                    value = title,
                                    onValueChange = { title = it },
                                    label = { Text(tr4("Diet Plan Title *", "عنوان رژیم غذایی *", "عنوان الخطة *", "Plantitel *")) },
                                    placeholder = { Text(tr4("e.g. Lean Cut 2100 kcal", "مثلاً: رژیم چربی‌سوزی ۲۱۰۰ کالری", "مثال: خطة تنشيف", "z.B. Defi-Plan 2100 kcal")) },
                                    singleLine = true,
                                    shape = RoundedCornerShape(14.dp),
                                    modifier = Modifier.fillMaxWidth().testTag("diet_builder_title_input")
                                )

                                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    items(DIET_GOALS) { g ->
                                        FilterChip(
                                            selected = goal == g,
                                            onClick = { goal = g },
                                            label = { Text(localizedGoalLabel(g, lang)) }
                                        )
                                    }
                                }

                                if (clients.isNotEmpty()) {
                                    Text(
                                        tr4("Assign to Client", "انتساب به شاگرد", "تعيين لمتدرب", "Klient zuweisen"),
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        item {
                                            FilterChip(
                                                selected = selectedClientId == null,
                                                onClick = { selectedClientId = null },
                                                label = { Text(tr4("Unassigned", "بدون انتساب", "غير معيّن", "Ohne Klient")) }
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

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        tr4("Daily Targets", "اهداف روزانه", "الأهداف اليومية", "Tagesziele"),
                                        style = MaterialTheme.typography.labelLarge,
                                        fontWeight = FontWeight.Bold
                                    )
                                    TextButton(onClick = ::autoCalculateTargets) {
                                        Icon(Icons.Rounded.Calculate, contentDescription = null, modifier = Modifier.size(16.dp))
                                        Spacer(Modifier.width(4.dp))
                                        Text(tr4("Auto-Calc", "محاسبه خودکار", "حساب تلقائي", "Auto"))
                                    }
                                }

                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    DietNumField(tr4("kcal", "کالری", "سعرة", "kcal"), targetKcal, { targetKcal = it.filter(Char::isDigit).take(4) }, Modifier.weight(1.1f))
                                    DietNumField(tr4("P (g)", "پروتئین", "بروتين", "P (g)"), targetProtein, { targetProtein = it.filter(Char::isDigit).take(3) }, Modifier.weight(1f))
                                    DietNumField(tr4("C (g)", "کربو", "كربو", "KH (g)"), targetCarbs, { targetCarbs = it.filter(Char::isDigit).take(3) }, Modifier.weight(1f))
                                    DietNumField(tr4("F (g)", "چربی", "دهون", "F (g)"), targetFat, { targetFat = it.filter(Char::isDigit).take(3) }, Modifier.weight(1f))
                                    DietNumField(tr4("H2O L", "آب (L)", "ماء", "L"), waterLiters, { waterLiters = it }, Modifier.weight(0.9f))
                                }

                                // Live Progress Bar
                                val pct = (plannedKcal.toFloat() / goalKcalInt.toFloat()).coerceIn(0f, 1.2f)
                                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    LinearProgressIndicator(
                                        progress = { pct.coerceAtMost(1f) },
                                        color = if (pct > 1.05f) AmberWarm else SageFresh,
                                        trackColor = MaterialTheme.colorScheme.surfaceContainerHigh,
                                        modifier = Modifier.fillMaxWidth().height(8.dp).clip(CircleShape)
                                    )
                                    Text(
                                        text = tr4(
                                            "Planned: $plannedKcal / $goalKcalInt kcal (${(pct * 100).roundToInt()}%)",
                                            "چیده شده: $plannedKcal از $goalKcalInt کالری (${(pct * 100).roundToInt()}%)",
                                            "المخطط: $plannedKcal / $goalKcalInt kcal",
                                            "Geplant: $plannedKcal / $goalKcalInt kcal"
                                        ),
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }
                        }
                    }

                    // Meal Slot Selector
                    item {
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            items(meals.size) { idx ->
                                val m = meals[idx]
                                val mKcal = m.items.sumOf { it.calories }
                                FilterChip(
                                    selected = idx == safeMealIdx,
                                    onClick = { activeMealIdx = idx },
                                    label = { Text("${localizedMealName(m.name, lang)} ($mKcal)") }
                                )
                            }
                        }
                    }

                    // Active Meal Card
                    if (activeMeal != null) {
                        item {
                            GymCard(modifier = Modifier.fillMaxWidth()) {
                                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(
                                            "${localizedMealName(activeMeal.name, lang)} · ${activeMeal.items.sumOf { it.calories }} kcal",
                                            style = MaterialTheme.typography.titleSmall,
                                            fontWeight = FontWeight.Bold,
                                            color = SageFresh
                                        )
                                        TextButton(onClick = { showCustomFoodDialog = true }) {
                                            Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                                            Spacer(Modifier.width(4.dp))
                                            Text(tr4("Custom Food", "غذای دلخواه", "طعام مخصص", "Eigenes"))
                                        }
                                    }

                                    OutlinedTextField(
                                        value = activeMeal.timeHint,
                                        onValueChange = { meals[safeMealIdx] = activeMeal.copy(timeHint = it) },
                                        label = { Text(tr4("Suggested Time", "ساعت پیشنهادی", "الوقت المقترح", "Uhrzeit")) },
                                        singleLine = true,
                                        shape = RoundedCornerShape(12.dp),
                                        modifier = Modifier.fillMaxWidth()
                                    )

                                    if (activeMeal.items.isEmpty()) {
                                        Text(
                                            tr4(
                                                "Tap any food below to add it to this meal.",
                                                "از لیست غذای زیر روی + بزنید تا به این وعده اضافه شود.",
                                                "اضغط + على أي طعام لإضافته.",
                                                "Tippe unten auf +, um Lebensmittel hinzuzufügen."
                                            ),
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    } else {
                                        activeMeal.items.forEachIndexed { idx, fItem ->
                                            Surface(
                                                color = MaterialTheme.colorScheme.surfaceContainerHigh,
                                                shape = RoundedCornerShape(12.dp),
                                                modifier = Modifier.fillMaxWidth()
                                            ) {
                                                Row(
                                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                                                    verticalAlignment = Alignment.CenterVertically,
                                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                                ) {
                                                    Column(modifier = Modifier.weight(1f)) {
                                                        Text(fItem.name, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Bold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                                        Text(
                                                            "${fItem.grams.roundToInt()} g · ${fItem.calories} kcal · P ${fItem.proteinG.roundToInt()}g · C ${fItem.carbsG.roundToInt()}g · F ${fItem.fatG.roundToInt()}g",
                                                            style = MaterialTheme.typography.labelSmall,
                                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                                        )
                                                    }
                                                    // Stepper -50g / +50g
                                                    IconButton(
                                                        onClick = {
                                                            val newGrams = (fItem.grams - 50.0).coerceAtLeast(10.0)
                                                            val ratio = newGrams / fItem.grams.coerceAtLeast(1.0)
                                                            val updated = activeMeal.items.toMutableList()
                                                            updated[idx] = fItem.copy(
                                                                grams = newGrams,
                                                                calories = (fItem.calories * ratio).roundToInt(),
                                                                proteinG = (fItem.proteinG * ratio).toFloat(),
                                                                carbsG = (fItem.carbsG * ratio).toFloat(),
                                                                fatG = (fItem.fatG * ratio).toFloat()
                                                            )
                                                            meals[safeMealIdx] = activeMeal.copy(items = updated)
                                                        }
                                                    ) {
                                                        Icon(Icons.Rounded.Remove, contentDescription = "-50g", modifier = Modifier.size(18.dp))
                                                    }
                                                    IconButton(
                                                        onClick = {
                                                            val newGrams = (fItem.grams + 50.0).coerceAtMost(1500.0)
                                                            val ratio = newGrams / fItem.grams.coerceAtLeast(1.0)
                                                            val updated = activeMeal.items.toMutableList()
                                                            updated[idx] = fItem.copy(
                                                                grams = newGrams,
                                                                calories = (fItem.calories * ratio).roundToInt(),
                                                                proteinG = (fItem.proteinG * ratio).toFloat(),
                                                                carbsG = (fItem.carbsG * ratio).toFloat(),
                                                                fatG = (fItem.fatG * ratio).toFloat()
                                                            )
                                                            meals[safeMealIdx] = activeMeal.copy(items = updated)
                                                        }
                                                    ) {
                                                        Icon(Icons.Rounded.Add, contentDescription = "+50g", modifier = Modifier.size(18.dp))
                                                    }
                                                    IconButton(
                                                        onClick = {
                                                            val updated = activeMeal.items.toMutableList().apply { removeAt(idx) }
                                                            meals[safeMealIdx] = activeMeal.copy(items = updated)
                                                        }
                                                    ) {
                                                        Icon(Icons.Rounded.Close, contentDescription = tr4("Remove", "حذف", "إزالة", "Entfernen"), modifier = Modifier.size(18.dp))
                                                    }
                                                }
                                            }
                                        }
                                    }

                                    OutlinedTextField(
                                        value = activeMeal.notes,
                                        onValueChange = { meals[safeMealIdx] = activeMeal.copy(notes = it) },
                                        label = { Text(tr4("Meal Notes / Alternatives", "نکات یا جایگزین‌های این وعده", "ملاحظات / بدائل", "Hinweise / Alternativen")) },
                                        singleLine = true,
                                        shape = RoundedCornerShape(12.dp),
                                        modifier = Modifier.fillMaxWidth()
                                    )
                                }
                            }
                        }
                    }

                    // Inline Food Database Picker
                    item {
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceContainerHigh,
                            shape = RoundedCornerShape(16.dp),
                            border = BorderStroke(1.dp, SageFresh.copy(alpha = 0.45f)),
                            modifier = Modifier.fillMaxWidth().clickable { showFoodPicker = !showFoodPicker }
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                    Icon(Icons.Rounded.RestaurantMenu, contentDescription = null, tint = SageFresh)
                                    Column {
                                        Text(
                                            tr4(
                                                "Food Database (${FoodAndRecipeEngine.richFoods.size} items)",
                                                "بانک غذای ایرانی و بین‌المللی (${FoodAndRecipeEngine.richFoods.size} غذا)",
                                                "قاعدة الأطعمة (${FoodAndRecipeEngine.richFoods.size})",
                                                "Lebensmittel-Datenbank (${FoodAndRecipeEngine.richFoods.size})"
                                            ),
                                            style = MaterialTheme.typography.titleSmall,
                                            fontWeight = FontWeight.Bold
                                        )
                                        Text(
                                            tr4("Tap + to add directly to active meal", "با + مستقیم به وعده فعال اضافه کنید", "اضغط + للإضافة للوجبة", "Mit + zur Mahlzeit hinzufügen"),
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                                Icon(if (showFoodPicker) Icons.Rounded.ExpandLess else Icons.Rounded.ExpandMore, contentDescription = null, tint = SageFresh)
                            }
                        }
                    }

                    if (showFoodPicker) {
                        item {
                            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                OutlinedTextField(
                                    value = foodQuery,
                                    onValueChange = { foodQuery = it },
                                    placeholder = { Text(tr4("Search Iranian & international foods...", "جستجوی غذا (قورمه‌سبزی، مرغ، برنج...)", "ابحث عن طعام...", "Lebensmittel suchen...")) },
                                    leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
                                    singleLine = true,
                                    shape = CircleShape,
                                    modifier = Modifier.fillMaxWidth().testTag("diet_builder_food_search")
                                )
                                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    item {
                                        FilterChip(
                                            selected = cuisineFilter == null,
                                            onClick = { cuisineFilter = null },
                                            label = { Text(tr4("All", "همه", "الكل", "Alle")) }
                                        )
                                    }
                                    item {
                                        FilterChip(
                                            selected = cuisineFilter == FoodCuisine.IRANIAN,
                                            onClick = { cuisineFilter = FoodCuisine.IRANIAN },
                                            label = { Text(tr4("Iranian", "ایرانی", "إيراني", "Iranisch")) }
                                        )
                                    }
                                    item {
                                        FilterChip(
                                            selected = cuisineFilter == FoodCuisine.INTERNATIONAL,
                                            onClick = { cuisineFilter = FoodCuisine.INTERNATIONAL },
                                            label = { Text(tr4("International", "بین‌المللی", "عالمي", "International")) }
                                        )
                                    }
                                    item {
                                        FilterChip(
                                            selected = cuisineFilter == FoodCuisine.STAPLE,
                                            onClick = { cuisineFilter = FoodCuisine.STAPLE },
                                            label = { Text(tr4("Staples", "مواد پایه", "أساسية", "Basis")) }
                                        )
                                    }
                                }
                            }
                        }

                        items(filteredFoods.take(40), key = { "food_${it.id}" }) { food ->
                            val serving = food.servings.firstOrNull()?.grams ?: 100.0
                            val nut = food.nutrientsFor(serving)
                            val displayName = if (lang == AppLanguage.FA || lang == AppLanguage.AR) food.nameFa else food.nameEn

                            Surface(
                                color = MaterialTheme.colorScheme.surfaceContainer,
                                shape = RoundedCornerShape(14.dp),
                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(14.dp))
                                    .clickable {
                                        if (activeMeal != null) {
                                            val newItem = DietFoodItem(
                                                id = "df_${UUID.randomUUID().toString().take(8)}",
                                                foodId = food.id,
                                                name = displayName,
                                                grams = serving,
                                                calories = nut.calories.roundToInt(),
                                                proteinG = nut.proteinG.toFloat(),
                                                carbsG = nut.carbsG.toFloat(),
                                                fatG = nut.totalFatG.toFloat()
                                            )
                                            meals[safeMealIdx] = activeMeal.copy(items = activeMeal.items + newItem)
                                        }
                                    }
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    Surface(
                                        color = if (food.cuisine == FoodCuisine.IRANIAN) PeachAccent.copy(alpha = 0.16f) else SageFresh.copy(alpha = 0.16f),
                                        shape = RoundedCornerShape(10.dp),
                                        modifier = Modifier.size(40.dp)
                                    ) {
                                        Box(contentAlignment = Alignment.Center) {
                                            Icon(
                                                Icons.Rounded.Restaurant,
                                                contentDescription = null,
                                                tint = if (food.cuisine == FoodCuisine.IRANIAN) PeachAccent else SageFresh,
                                                modifier = Modifier.size(20.dp)
                                            )
                                        }
                                    }
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(displayName, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Bold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                        Text(
                                            "${serving.roundToInt()} g · ${nut.calories.roundToInt()} kcal · P ${nut.proteinG.roundToInt()}g · C ${nut.carbsG.roundToInt()}g · F ${nut.totalFatG.roundToInt()}g",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                    Surface(color = SageFresh, shape = CircleShape, modifier = Modifier.size(34.dp)) {
                                        Box(contentAlignment = Alignment.Center) {
                                            Icon(Icons.Rounded.Add, contentDescription = tr4("Add food", "افزودن غذا", "إضافة طعام", "Hinzufügen"), tint = Color(0xFF0E0E0E), modifier = Modifier.size(18.dp))
                                        }
                                    }
                                }
                            }
                        }
                    }

                    // Coach Guidelines
                    item {
                        OutlinedTextField(
                            value = guidelines,
                            onValueChange = { guidelines = it },
                            label = { Text(tr4("Coach Guidelines & Supplements", "توصیه‌های مربی و مکمل‌ها", "إرشادات المدرب والمكملات", "Hinweise & Supplements")) },
                            minLines = 2,
                            maxLines = 4,
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
            }
        }
    }

    if (showCustomFoodDialog && activeMeal != null) {
        var fName by remember { mutableStateOf("") }
        var fGrams by remember { mutableStateOf("100") }
        var fKcal by remember { mutableStateOf("200") }
        var fP by remember { mutableStateOf("15") }
        var fC by remember { mutableStateOf("20") }
        var fF by remember { mutableStateOf("6") }
        AlertDialog(
            onDismissRequest = { showCustomFoodDialog = false },
            title = { Text(tr4("Add Custom Food", "افزودن غذای دلخواه", "إضافة طعام مخصص", "Eigenes Lebensmittel")) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = fName, onValueChange = { fName = it }, label = { Text(tr4("Food Name", "نام غذا", "اسم الطعام", "Name")) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        DietNumField(tr4("g", "گرم", "g", "g"), fGrams, { fGrams = it.filter(Char::isDigit) }, Modifier.weight(1f))
                        DietNumField("kcal", fKcal, { fKcal = it.filter(Char::isDigit) }, Modifier.weight(1f))
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        DietNumField(tr4("P(g)", "P", "P", "P"), fP, { fP = it }, Modifier.weight(1f))
                        DietNumField(tr4("C(g)", "C", "C", "C"), fC, { fC = it }, Modifier.weight(1f))
                        DietNumField(tr4("F(g)", "F", "F", "F"), fF, { fF = it }, Modifier.weight(1f))
                    }
                }
            },
            confirmButton = {
                Button(
                    enabled = fName.isNotBlank(),
                    onClick = {
                        val added = DietFoodItem(
                            id = "df_${UUID.randomUUID().toString().take(8)}",
                            name = fName.trim(),
                            grams = fGrams.toDoubleOrNull() ?: 100.0,
                            calories = fKcal.toIntOrNull() ?: 0,
                            proteinG = fP.toFloatOrNull() ?: 0f,
                            carbsG = fC.toFloatOrNull() ?: 0f,
                            fatG = fF.toFloatOrNull() ?: 0f
                        )
                        meals[safeMealIdx] = activeMeal.copy(items = activeMeal.items + added)
                        showCustomFoodDialog = false
                    }
                ) { Text(tr4("Add", "افزودن", "إضافة", "Hinzufügen")) }
            },
            dismissButton = {
                TextButton(onClick = { showCustomFoodDialog = false }) { Text(tr4("Cancel", "انصراف", "إلغاء", "Abbrechen")) }
            }
        )
    }
}

@Composable
private fun DietNumField(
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
