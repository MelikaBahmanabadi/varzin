package com.varzin.app.ui.screens

import com.varzin.app.ui.i18n.lt

import androidx.activity.compose.BackHandler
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.varzin.app.data.local.CustomRecipeEntity
import com.varzin.app.data.local.FoodLogEntity
import com.varzin.app.data.local.SupplementEntity
import com.varzin.app.data.model.CustomFoodItemRecord
import com.varzin.app.data.repository.GymRepository
import com.varzin.app.domain.nutrition.CookingState
import com.varzin.app.domain.nutrition.FoodAndRecipeEngine
import com.varzin.app.domain.nutrition.RecipeIngredientSpec
import com.varzin.app.domain.nutrition.RichFoodItem
import java.util.UUID
import com.varzin.app.domain.science.MicroCategory
import com.varzin.app.domain.science.MicroStatus
import com.varzin.app.ui.components.*
import com.varzin.app.ui.theme.*
import com.varzin.app.ui.viewmodel.GymUiState
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale
import kotlin.math.roundToInt

@Composable
fun NutritionScreen(
    state: GymUiState,
    onBack: () -> Unit,
    onLogFood: (String, Int, Float, Float, Float, Float, String, String) -> Unit,
    onLogRichFood: (RichFoodItem, Double, CookingState, String, String) -> Unit,
    onSaveRecipe: (String, Int, List<RecipeIngredientSpec>, String?, String) -> Unit,
    onLogSavedRecipe: (CustomRecipeEntity, Double, String, String) -> Unit,
    onDeleteRecipe: (Long) -> Unit,
    onDeleteFood: (Long) -> Unit,
    onLogWater: (Int, String) -> Unit,
    onToggleSupplement: (SupplementEntity) -> Unit,
    onAddSupplement: (String, String, Int) -> Unit,
    onDeleteSupplement: (Long) -> Unit,
    onSetCalorieGoal: (Int) -> Unit,
    onSetProteinGoal: (Int) -> Unit,
    onSaveCustomFood: (CustomFoodItemRecord) -> Unit = {},
    onDeleteCustomFood: (String) -> Unit = {}
) {
    BackHandler(onBack = onBack)

    val lang = state.prefs.appLanguage
    val fa = lang == com.varzin.app.domain.science.AppLanguage.FA
    val isRtl = lang == com.varzin.app.domain.science.AppLanguage.FA || lang == com.varzin.app.domain.science.AppLanguage.AR
    var selectedDayOffset by remember { mutableIntStateOf(0) }
    var showFoodDialog by remember { mutableStateOf(false) }
    var showRecipeDialog by remember { mutableStateOf(false) }
    var showCustomFoodDialog by remember { mutableStateOf(false) }
    var showSuppDialog by remember { mutableStateOf(false) }
    var showTargetsDialog by remember { mutableStateOf(false) }
    var inspectFood by remember { mutableStateOf<FoodLogEntity?>(null) }
    var activeMealSlot by remember { mutableStateOf("Lunch") }
    var microScopeSlot by remember { mutableStateOf<String?>(null) } // null = Full Day
    var microCategoryFilter by remember { mutableStateOf<MicroCategory?>(null) }

    val weekDays = remember(lang) {
        val cal = Calendar.getInstance()
        val loc = when (lang) {
            com.varzin.app.domain.science.AppLanguage.FA -> Locale("fa", "IR")
            com.varzin.app.domain.science.AppLanguage.AR -> Locale("ar")
            com.varzin.app.domain.science.AppLanguage.DE -> Locale.GERMAN
            else -> Locale.ENGLISH
        }
        val dowFmt = SimpleDateFormat("EEEEE", loc)
        val numFmt = SimpleDateFormat("d", Locale.ENGLISH)
        List(7) { offset ->
            val c = (cal.clone() as Calendar).apply { add(Calendar.DAY_OF_YEAR, offset) }
            val dayLabel = if (offset == 0) {
                when (lang) {
                    com.varzin.app.domain.science.AppLanguage.FA -> "امروز"
                    com.varzin.app.domain.science.AppLanguage.AR -> "اليوم"
                    com.varzin.app.domain.science.AppLanguage.DE -> "Heute"
                    else -> "Today"
                }
            } else {
                when (lang) {
                    com.varzin.app.domain.science.AppLanguage.FA -> localizedDayLetters(lang)[(c.get(Calendar.DAY_OF_WEEK) + 5) % 7]
                    com.varzin.app.domain.science.AppLanguage.AR -> localizedDayLetters(lang)[(c.get(Calendar.DAY_OF_WEEK) + 5) % 7]
                    else -> dowFmt.format(c.time)
                }
            }
            val dayNum = if (lang == com.varzin.app.domain.science.AppLanguage.FA) {
                android.icu.text.SimpleDateFormat("d", android.icu.util.ULocale("fa_IR@calendar=persian")).format(c.time)
            } else {
                numFmt.format(c.time)
            }
            Triple(
                dayLabel,
                dayNum,
                GymRepository.todayStamp(c.timeInMillis)
            )
        }
    }
    val selectedDayStamp = weekDays[selectedDayOffset].third

    val dayFoods = remember(state.allFood, selectedDayStamp) {
        state.allFood.filter { it.dayStamp == selectedDayStamp }
    }
    val dayWater = remember(state.allWater, selectedDayStamp) {
        state.allWater.filter { it.dayStamp == selectedDayStamp }.sumOf { it.amountMl }
    }

    val totalKcal = dayFoods.sumOf { it.calories }
    val totalP = dayFoods.sumOf { it.proteinG.toDouble() }.toInt()
    val totalC = dayFoods.sumOf { it.carbsG.toDouble() }.toInt()
    val totalF = dayFoods.sumOf { it.fatG.toDouble() }.toInt()
    val remainingKcal = (state.prefs.calorieGoal - totalKcal).coerceAtLeast(0)
    val isDark = MaterialTheme.colorScheme.background.luminance() < 0.5f

    val quickChips = listOf("Creatine", "Vitamin D", "Omega-3", "Magnesium", "Multivitamin", "Caffeine")

    BilingualScope(language = state.prefs.appLanguage) {
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 48.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            // Header
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        CircleBackBtn(onClick = onBack)
                        Column {
                            Text(tr4("Nutrition", "تغذیه و ریزمغذی‌ها", "التغذية والمغذيات", "Ernährung"), style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.ExtraBold)
                            Text(
                                if (selectedDayOffset == 0) formatLocalizedTodayDate(System.currentTimeMillis(), lang)
                                else formatLocalizedShortDate(Calendar.getInstance().apply { add(Calendar.DAY_OF_YEAR, selectedDayOffset) }.timeInMillis, lang),
                                style = MaterialTheme.typography.labelMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        CircleIconBtn(icon = Icons.Rounded.MenuBook, contentDescription = tr4("Recipe lab", "آزمایشگاه دستور غذا", "مختبر الوصفات", "Rezeptlabor"), onClick = { showRecipeDialog = true })
                        CircleIconBtn(icon = Icons.Rounded.Tune, contentDescription = tr4("Macro targets", "اهداف درشت‌مغذی‌ها", "أهداف المغذيات", "Makroziele"), onClick = { showTargetsDialog = true })
                    }
                }
            }

            // 7-Day Date Selector
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    weekDays.forEachIndexed { idx, (dow, dayNum, _) ->
                        val selected = idx == selectedDayOffset
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(6.dp),
                            modifier = Modifier.clickable { selectedDayOffset = idx }
                        ) {
                            Text(
                                text = dow,
                                style = MaterialTheme.typography.labelSmall,
                                color = if (selected) MaterialTheme.colorScheme.onSurface else MaterialTheme.colorScheme.onSurfaceVariant,
                                fontWeight = if (selected) FontWeight.Bold else FontWeight.Normal
                            )
                            Box(
                                modifier = Modifier
                                    .size(38.dp)
                                    .clip(CircleShape)
                                    .background(if (selected) (if (isDark) Color.White else EspressoInk) else Color.Transparent),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = dayNum,
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold,
                                    color = if (selected) (if (isDark) Color(0xFF0E0E0E) else Color.White) else MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }

            // Calorie Ring & Macros Card
            item {
                GymCard(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(18.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.weight(1f)) {
                                Icon(Icons.Rounded.Restaurant, contentDescription = null, tint = PeachAccent, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.height(4.dp))
                                Text("$totalKcal", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.ExtraBold)
                                Text(tr4("Eaten", "مصرفی", "المستهلك", "Gegessen"), style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }

                            Box(modifier = Modifier.size(148.dp), contentAlignment = Alignment.Center) {
                                val track = MaterialTheme.colorScheme.surfaceContainerHigh
                                val prog = (totalKcal.toFloat() / state.prefs.calorieGoal.coerceAtLeast(1)).coerceIn(0f, 1f)
                                Canvas(modifier = Modifier.fillMaxSize()) {
                                    drawArc(track, 0f, 360f, false, style = Stroke(12.dp.toPx(), cap = StrokeCap.Round))
                                    if (prog > 0f) {
                                        drawArc(PeachAccent, -90f, 360f * prog, false, style = Stroke(12.dp.toPx(), cap = StrokeCap.Round))
                                    }
                                }
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    Text(tr4("Remaining", "باقیمانده", "المتبقي", "Übrig"), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    Text("$remainingKcal", style = MaterialTheme.typography.displaySmall, fontWeight = FontWeight.ExtraBold)
                                    Text(
                                        tr4("of ${state.prefs.calorieGoal} kcal", "از ${state.prefs.calorieGoal} کالری", "من ${state.prefs.calorieGoal} سعرة", "von ${state.prefs.calorieGoal} kcal"),
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }

                            Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.weight(1f)) {
                                Icon(Icons.Rounded.LocalFireDepartment, contentDescription = null, tint = AmberWarm, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.height(4.dp))
                                Text("${state.coach.energyResult.loggedExerciseAvgKcal}", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.ExtraBold)
                                Text(tr4("Exercise", "تمرین", "التمرين", "Training"), style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }

                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                            MacroProgressCol(tr4("Carbs", "کربوهیدرات", "كربوهيدرات", "Kohlenhyd."), totalC, state.prefs.carbsGoalG, AmberWarm, Modifier.weight(1f))
                            MacroProgressCol(tr4("Protein", "پروتئین", "بروتين", "Protein"), totalP, state.prefs.proteinGoalG, PeachAccent, Modifier.weight(1f))
                            MacroProgressCol(tr4("Fat", "چربی", "دهون", "Fett"), totalF, state.prefs.fatGoalG, SageFresh, Modifier.weight(1f))
                        }

                        // Fiber & Saturated/Unsaturated Fat quality line
                        val dailyNut = state.coach.todayDailyNutrients
                        val macroTarget = state.coach.macroTargets
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(
                                tr4(
                                    "Fiber ${dailyNut.fiberG.roundToInt()}/${macroTarget.fiberG}g",
                                    "فیبر ${dailyNut.fiberG.roundToInt()}/${macroTarget.fiberG} گرم",
                                    "ألياف ${dailyNut.fiberG.roundToInt()}/${macroTarget.fiberG} جم",
                                    "Ballastst. ${dailyNut.fiberG.roundToInt()}/${macroTarget.fiberG}g"
                                ),
                                style = MaterialTheme.typography.labelSmall,
                                color = WaterBlue
                            )
                            Text(
                                tr4(
                                    "Sat ${dailyNut.saturatedFatG.roundToInt()}≤${macroTarget.maxSaturatedFatG}g · Unsat ${dailyNut.unsaturatedFatG.roundToInt()}g",
                                    "اشباع ${dailyNut.saturatedFatG.roundToInt()}≤${macroTarget.maxSaturatedFatG}گ · غیراشباع ${dailyNut.unsaturatedFatG.roundToInt()}گ",
                                    "مشبعة ${dailyNut.saturatedFatG.roundToInt()}≤${macroTarget.maxSaturatedFatG}جم · غير مشبعة ${dailyNut.unsaturatedFatG.roundToInt()}جم",
                                    "Gesätt. ${dailyNut.saturatedFatG.roundToInt()}≤${macroTarget.maxSaturatedFatG}g · Unges. ${dailyNut.unsaturatedFatG.roundToInt()}g"
                                ),
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }

            // Protocol Meal Distribution Guide
            if (state.coach.mealDistribution.isNotEmpty()) {
                item {
                    GymCard(modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            val activeName = state.coach.activeProtocolEval?.spec?.id?.let { if (isRtl) it.titleFa else it.titleEn } ?: ""
                            Text(
                                tr4("MEAL DISTRIBUTION · $activeName", "تقسیم وعده‌ها · $activeName", "توزيع الوجبات · $activeName", "MAHLZEITEN · $activeName"),
                                style = MaterialTheme.typography.labelSmall,
                                color = PeachAccent
                            )
                            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                items(state.coach.mealDistribution, key = { it.slotName }) { slot ->
                                    val selected = activeMealSlot == slot.slotName
                                    Surface(
                                        color = if (selected) PeachAccent.copy(alpha = 0.2f) else MaterialTheme.colorScheme.surfaceContainerHigh,
                                        shape = RoundedCornerShape(14.dp),
                                        modifier = Modifier
                                            .border(1.dp, if (selected) PeachAccent else MaterialTheme.colorScheme.outline, RoundedCornerShape(14.dp))
                                            .clickable { activeMealSlot = slot.slotName }
                                    ) {
                                        Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                            Text(localizedMealSlot(slot.slotName, lang), style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
                                            Text(
                                                tr4(
                                                    "${slot.targetKcal} kcal · P${slot.targetProteinG} C${slot.targetCarbsG} F${slot.targetFatG}",
                                                    "${slot.targetKcal} کالری · پ${slot.targetProteinG} ک${slot.targetCarbsG} چ${slot.targetFatG}",
                                                    "${slot.targetKcal} سعرة · ب${slot.targetProteinG} ك${slot.targetCarbsG} د${slot.targetFatG}",
                                                    "${slot.targetKcal} kcal · P${slot.targetProteinG} KH${slot.targetCarbsG} F${slot.targetFatG}"
                                                ),
                                                style = MaterialTheme.typography.labelSmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // Search / Log Iranian & International Foods + Recipe Lab
            item {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                    Surface(
                        color = MaterialTheme.colorScheme.surfaceContainer,
                        shape = CircleShape,
                        modifier = Modifier
                            .weight(1f)
                            .border(1.dp, MaterialTheme.colorScheme.outline, CircleShape)
                            .clickable { showFoodDialog = true }
                    ) {
                        Row(modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            Icon(Icons.Rounded.Search, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text(
                                tr4(
                                    "Search Iranian, global, raw/cooked...",
                                    "جستجوی غذای ایرانی، بین‌المللی، خام/پخته...",
                                    "ابحث عن أطعمة إيرانية وعالمية...",
                                    "Lebensmittel suchen (roh/gekocht)..."
                                ),
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                    CircleIconBtn(
                        icon = Icons.Rounded.Add,
                        contentDescription = tr4("Log food", "ثبت غذا", "تسجيل طعام", "Essen eintragen"),
                        onClick = { showFoodDialog = true },
                        modifier = Modifier.size(50.dp).testTag("add_food_button")
                    )
                }
            }

            // Quick Action Card + Recipe Lab CTA
            item {
                GymCard(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                if (dayFoods.isEmpty()) tr4("Nothing logged yet.", "هنوز غذایی ثبت نشده.", "لم يُسجل شيء بعد.", "Noch nichts eingetragen.")
                                else tr4("${dayFoods.size} items logged", "${dayFoods.size} مورد ثبت‌شده", "${dayFoods.size} عناصر مسجلة", "${dayFoods.size} Einträge"),
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                MacroPill(tr4("P", "پ", "ب", "P"), "${totalP}g", PeachAccent)
                                MacroPill(tr4("C", "ک", "ك", "K"), "${totalC}g", AmberWarm)
                                MacroPill(tr4("F", "چ", "د", "F"), "${totalF}g", SageFresh)
                            }
                        }

                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                            GymPillButton(
                                text = tr4(
                                    "Add to ${localizedMealSlot(activeMealSlot, lang)}",
                                    "افزودن به ${localizedMealSlot(activeMealSlot, lang)}",
                                    "إضافة إلى ${localizedMealSlot(activeMealSlot, lang)}",
                                    "Zu ${localizedMealSlot(activeMealSlot, lang)}"
                                ),
                                onClick = { showFoodDialog = true },
                                modifier = Modifier.weight(1f)
                            )
                            OutlinedButton(onClick = { showRecipeDialog = true }, modifier = Modifier.testTag("open_recipe_lab_button")) {
                                Icon(Icons.Rounded.MenuBook, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(4.dp))
                                Text(tr4("Recipe", "دستور غذا", "وصفة", "Rezept"))
                            }
                        }
                    }
                }
            }

            // Saved Custom Recipes Shelf
            if (state.coach.customRecipes.isNotEmpty()) {
                item {
                    GymCard(modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(tr4("SAVED RECIPES", "دستورهای غذای ذخیره‌شده", "الوصفات المحفوظة", "GESPEICHERTE REZEPTE"), style = MaterialTheme.typography.labelSmall, color = PeachAccent)
                            state.coach.customRecipes.forEach { recipe ->
                                val per = GymRepository.decodeNutrients(recipe.perServingNutrientsJson)
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(recipe.name, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                                        Text(
                                            tr4(
                                                "${per?.calories?.roundToInt() ?: 0} kcal/srv · ${recipe.ingredientsSummary}",
                                                "${per?.calories?.roundToInt() ?: 0} کالری/پرس · ${recipe.ingredientsSummary}",
                                                "${per?.calories?.roundToInt() ?: 0} سعرة/حصة · ${recipe.ingredientsSummary}",
                                                "${per?.calories?.roundToInt() ?: 0} kcal/Port. · ${recipe.ingredientsSummary}"
                                            ),
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                    Row {
                                        TextButton(onClick = { onLogSavedRecipe(recipe, 1.0, activeMealSlot, selectedDayStamp) }) {
                                            Text(tr4("+1 Srv", "+۱ پرس", "+1 حصة", "+1 Port."))
                                        }
                                        IconButton(onClick = { onDeleteRecipe(recipe.id) }) {
                                            Icon(Icons.Rounded.DeleteOutline, contentDescription = tr4("Delete", "حذف", "حذف", "Löschen"))
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // Curated Persian & Mediterranean Recipes (Barzin Feature)
            item {
                GymCard(modifier = Modifier.fillMaxWidth().testTag("curated_recipes_card")) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text(
                            tr4(
                                "CURATED PERSIAN & MEDITERRANEAN RECIPES",
                                "دستورهای آماده ایرانی و مدیترانه‌ای",
                                "وصفات فارسية ومتوسطية مختارة",
                                "PERSISCHE & MEDITERRANE REZEPTE"
                            ),
                            style = MaterialTheme.typography.labelSmall,
                            color = PeachAccent,
                            fontWeight = FontWeight.Bold
                        )
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            items(FoodAndRecipeEngine.curatedRecipes, key = { it.id }) { rec ->
                                Surface(
                                    color = MaterialTheme.colorScheme.surfaceContainerHigh,
                                    shape = RoundedCornerShape(16.dp),
                                    modifier = Modifier.width(210.dp)
                                ) {
                                    Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                        Text(
                                            if (isRtl) rec.nameFa else rec.nameEn,
                                            style = MaterialTheme.typography.titleSmall,
                                            fontWeight = FontWeight.Bold,
                                            maxLines = 2
                                        )
                                        Text(
                                            tr4(
                                                "${rec.calories} kcal · P${rec.proteinG.toInt()} C${rec.carbsG.toInt()} F${rec.fatG.toInt()}",
                                                "${rec.calories} کالری · پ${rec.proteinG.toInt()} ک${rec.carbsG.toInt()} چ${rec.fatG.toInt()}",
                                                "${rec.calories} سعرة · ب${rec.proteinG.toInt()} ك${rec.carbsG.toInt()} د${rec.fatG.toInt()}",
                                                "${rec.calories} kcal · P${rec.proteinG.toInt()} KH${rec.carbsG.toInt()} F${rec.fatG.toInt()}"
                                            ),
                                            style = MaterialTheme.typography.labelSmall,
                                            color = PeachAccent
                                        )
                                        Text(
                                            rec.ingredientsSummary,
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                                            maxLines = 2
                                        )
                                        FilledTonalButton(
                                            onClick = {
                                                onLogFood(
                                                    if (fa) rec.nameFa else rec.nameEn,
                                                    rec.calories,
                                                    rec.proteinG,
                                                    rec.carbsG,
                                                    rec.fatG,
                                                    1f,
                                                    activeMealSlot,
                                                    selectedDayStamp
                                                )
                                            },
                                            modifier = Modifier.fillMaxWidth().defaultMinSize(minHeight = 48.dp).testTag("log_curated_${rec.id}")
                                        ) {
                                            Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                                            Spacer(Modifier.width(4.dp))
                                            Text(tr4("Quick Log", "ثبت سریع", "تسجيل سريع", "Eintragen"))
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // Custom Foods Library (Barzin Feature)
            item {
                GymCard(modifier = Modifier.fillMaxWidth().testTag("custom_foods_card")) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                tr4("MY CUSTOM FOODS", "غذاهای اختصاصی من", "أطعمتي المخصصة", "EIGENE LEBENSMITTEL"),
                                style = MaterialTheme.typography.labelSmall,
                                color = SageFresh,
                                fontWeight = FontWeight.Bold
                            )
                            TextButton(
                                onClick = { showCustomFoodDialog = true },
                                modifier = Modifier.defaultMinSize(minHeight = 48.dp).testTag("add_custom_food_btn")
                            ) {
                                Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(4.dp))
                                Text(tr4("New Food", "غذای جدید", "طعام جديد", "Neu"))
                            }
                        }
                        if (state.customFoods.isEmpty()) {
                            Text(
                                tr4(
                                    "Save your favorite homemade meals or packaged products for instant logging.",
                                    "غذاهای خانگی یا محصولات دلخواه خود را برای ثبت سریع اینجا ذخیره کنید.",
                                    "احفظ أطعمتك المفضلة لتسجيلها بسرعة.",
                                    "Speichere eigene Mahlzeiten für schnelles Eintragen."
                                ),
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        } else {
                            state.customFoods.forEach { cf ->
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            if (fa && cf.nameFa.isNotBlank()) cf.nameFa else cf.nameEn,
                                            style = MaterialTheme.typography.titleSmall,
                                            fontWeight = FontWeight.Bold
                                        )
                                        Text(
                                            "${cf.calories} kcal (${cf.servingGrams.roundToInt()}g) · P${cf.proteinG.toInt()} C${cf.carbsG.toInt()} F${cf.fatG.toInt()}",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        TextButton(
                                            onClick = {
                                                onLogFood(
                                                    if (fa && cf.nameFa.isNotBlank()) cf.nameFa else cf.nameEn,
                                                    cf.calories,
                                                    cf.proteinG,
                                                    cf.carbsG,
                                                    cf.fatG,
                                                    1f,
                                                    activeMealSlot,
                                                    selectedDayStamp
                                                )
                                            },
                                            modifier = Modifier.defaultMinSize(minHeight = 48.dp)
                                        ) { Text(tr4("Log", "ثبت", "سجّل", "Log")) }
                                        IconButton(onClick = { onDeleteCustomFood(cf.id) }) {
                                            Icon(Icons.Rounded.DeleteOutline, contentDescription = tr4("Delete custom food", "حذف غذای اختصاصی", "حذف الطعام المخصص", "Löschen"))
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // Side-by-Side WATER Bottle & PROTEIN Shaker Cards
            item {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    GymCard(
                        modifier = Modifier.weight(1f),
                        onClick = { onLogWater(250, selectedDayStamp) }
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth().padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text(tr4("WATER", "آب", "الماء", "WASSER"), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Icon(Icons.Rounded.MoreHoriz, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.size(18.dp))
                            }
                            Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                                WaterBottleGraphic(fillFraction = dayWater.toFloat() / state.prefs.waterGoalMl.coerceAtLeast(1))
                            }
                            Row(verticalAlignment = Alignment.Bottom) {
                                Text(
                                    text = if (dayWater == 0) "0" else String.format(Locale.ROOT, "%.2f", dayWater / 1000f),
                                    style = MaterialTheme.typography.headlineMedium,
                                    fontWeight = FontWeight.ExtraBold
                                )
                                Text(
                                    text = tr4(
                                        " / ${String.format(Locale.ROOT, "%.2f", state.prefs.waterGoalMl / 1000f)} L",
                                        " / ${String.format(Locale.ROOT, "%.2f", state.prefs.waterGoalMl / 1000f)} لیتر",
                                        " / ${String.format(Locale.ROOT, "%.2f", state.prefs.waterGoalMl / 1000f)} لتر",
                                        " / ${String.format(Locale.ROOT, "%.2f", state.prefs.waterGoalMl / 1000f)} L"
                                    ),
                                    style = MaterialTheme.typography.labelMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            Text(tr4("Tap the glass: + 250 ml", "ضربه بزنید: +۲۵۰ میلی‌لیتر", "اضغط: +250 مل", "Tippen: +250 ml"), style = MaterialTheme.typography.labelMedium, color = WaterBlue)
                        }
                    }

                    val wheyShakeFallback = tr4("Whey Protein Shake", "شیک پروتئین وی", "مخفوق بروتين واي", "Whey-Proteinshake")
                    GymCard(
                        modifier = Modifier.weight(1f),
                        onClick = {
                            val whey = FoodAndRecipeEngine.findById("whey_isolate")
                            if (whey != null) onLogRichFood(whey, 30.0, CookingState.READY, "Snack", selectedDayStamp)
                            else onLogFood(wheyShakeFallback, 120, 24f, 2.5f, 1.5f, 1f, "Snack", selectedDayStamp)
                        }
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth().padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text(tr4("PROTEIN", "پروتئین", "البروتين", "PROTEIN"), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Icon(Icons.Rounded.MoreHoriz, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.size(18.dp))
                            }
                            Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                                ProteinShakerGraphic(fillFraction = totalP.toFloat() / state.prefs.proteinGoalG.coerceAtLeast(1))
                            }
                            Row(verticalAlignment = Alignment.Bottom) {
                                Text("$totalP", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.ExtraBold)
                                Text(
                                    tr4(" / ${state.prefs.proteinGoalG} g", " / ${state.prefs.proteinGoalG} گرم", " / ${state.prefs.proteinGoalG} جم", " / ${state.prefs.proteinGoalG} g"),
                                    style = MaterialTheme.typography.labelMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            Text(tr4("Tap to log whey scoop", "ضربه برای ثبت ۱ اسکوپ وی", "اضغط لتسجيل سكوب واي", "Tippen: 1 Scoop Whey"), style = MaterialTheme.typography.labelMedium, color = PeachAccent)
                        }
                    }
                }
            }

            // 21-Micronutrient Breakdown (Daily & Per-Meal Level)
            item {
                val activeMicros = remember(microScopeSlot, state.coach.todayDailyMicros, state.coach.todayMealMicros, microCategoryFilter) {
                    val base = if (microScopeSlot == null) state.coach.todayDailyMicros
                    else state.coach.todayMealMicros[microScopeSlot]?.second.orEmpty()
                    if (microCategoryFilter == null) base else base.filter { it.category == microCategoryFilter }
                }

                GymCard(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text(
                            tr4("MICRONUTRIENTS (DAILY & PER-MEAL)", "ریزمغذی‌ها (سطح روزانه و هر وعده)", "المغذيات الدقيقة (يوميًا ولكل وجبة)", "MIKRONÄHRSTOFFE (TAG & MAHLZEIT)"),
                            style = MaterialTheme.typography.labelSmall,
                            color = PeachAccent
                        )
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            item {
                                FilterChip(
                                    selected = microScopeSlot == null,
                                    onClick = { microScopeSlot = null },
                                    label = { Text(tr4("Full Day", "کل روز", "اليوم كامل", "Ganzer Tag")) }
                                )
                            }
                            items(listOf("Breakfast", "Lunch", "Dinner", "Snack")) { slot ->
                                FilterChip(
                                    selected = microScopeSlot == slot,
                                    onClick = { microScopeSlot = slot },
                                    label = { Text(localizedMealSlot(slot, lang)) }
                                )
                            }
                        }
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            item {
                                FilterChip(selected = microCategoryFilter == null, onClick = { microCategoryFilter = null }, label = { Text(tr4("All (21)", "همه (۲۱)", "الكل (21)", "Alle (21)")) })
                            }
                            items(MicroCategory.entries) { cat ->
                                FilterChip(selected = microCategoryFilter == cat, onClick = { microCategoryFilter = cat }, label = { Text(localizedMicroCategory(cat, lang)) })
                            }
                        }

                        if (activeMicros.isEmpty()) {
                            Text(
                                tr4("No foods logged in this slot yet.", "در این بخش غذایی ثبت نشده است.", "لم يُسجل طعام في هذه الوجبة بعد.", "Noch nichts in dieser Mahlzeit."),
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        } else {
                            activeMicros.forEach { m ->
                                val color = when (m.status) {
                                    MicroStatus.ADEQUATE -> SageFresh
                                    MicroStatus.LOW_RISK -> AmberWarm
                                    MicroStatus.HIGH_NEAR_UL -> AmberWarm
                                    MicroStatus.EXCEEDS_UL -> CoralFatigued
                                }
                                Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                        Text(if (isRtl) m.nameFa else m.nameEn, style = MaterialTheme.typography.labelMedium)
                                        Text(
                                            "${String.format(Locale.ROOT, "%.1f", m.intake)}/${String.format(Locale.ROOT, "%.0f", m.targetRdaOrAi)} ${m.unit} (${m.percentOfTarget}%)",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = color
                                        )
                                    }
                                    LinearProgressIndicator(
                                        progress = { (m.percentOfTarget / 100f).coerceIn(0f, 1f) },
                                        color = color,
                                        trackColor = MaterialTheme.colorScheme.surfaceContainerHigh,
                                        modifier = Modifier.fillMaxWidth().height(4.dp).clip(CircleShape)
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // SUPPLEMENTS Quick Chip Card
            item {
                GymCard(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(Icons.Rounded.Medication, contentDescription = null, tint = PeachAccent, modifier = Modifier.size(18.dp))
                            Text(tr4("SUPPLEMENTS", "مکمل‌ها", "المكملات", "SUPPLEMENTS"), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, letterSpacing = if (isRtl) 0.sp else 1.sp)
                        }

                        state.supplements.forEach { supp ->
                            val taken = supp.lastTakenDayStamp == selectedDayStamp
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(MaterialTheme.colorScheme.surfaceContainerHigh)
                                    .clickable { onToggleSupplement(supp) }
                                    .padding(horizontal = 12.dp, vertical = 6.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.weight(1f)) {
                                    Icon(
                                        if (taken) Icons.Rounded.CheckCircle else Icons.Rounded.Add,
                                        contentDescription = null,
                                        tint = if (taken) SageFresh else MaterialTheme.colorScheme.onSurface,
                                        modifier = Modifier.size(18.dp)
                                    )
                                    Text(localizedSupplementName(supp.name, lang), style = MaterialTheme.typography.labelLarge)
                                    Text(supp.dose, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                                IconButton(onClick = { onDeleteSupplement(supp.id) }) {
                                    Icon(Icons.Rounded.Close, contentDescription = tr4("Remove", "حذف", "إزالة", "Entfernen"), modifier = Modifier.size(18.dp))
                                }
                            }
                        }

                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            quickChips.chunked(2).forEach { pair ->
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    pair.forEach { chipName ->
                                        val defaultDose = tr4("1 serving", "۱ وعده", "حصة واحدة", "1 Portion")
                                        Surface(
                                            color = MaterialTheme.colorScheme.surfaceContainerHigh,
                                            shape = CircleShape,
                                            modifier = Modifier
                                                .border(1.dp, MaterialTheme.colorScheme.outline, CircleShape)
                                                .clickable {
                                                    onAddSupplement(
                                                        chipName,
                                                        defaultDose,
                                                        30
                                                    )
                                                }
                                        ) {
                                            Text(
                                                "+ ${localizedSupplementName(chipName, lang)}",
                                                style = MaterialTheme.typography.labelLarge,
                                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp)
                                            )
                                        }
                                    }
                                }
                            }
                        }

                        Text(
                            text = tr4("+ New supplement", "+ افزودن مکمل جدید", "+ إضافة مكمل جديد", "+ Neues Supplement"),
                            style = MaterialTheme.typography.labelLarge,
                            color = PeachAccent,
                            modifier = Modifier.clickable { showSuppDialog = true }.padding(vertical = 4.dp)
                        )
                    }
                }
            }

            // Logged Foods List (tap any food to inspect Food-level micronutrients)
            if (dayFoods.isNotEmpty()) {
                item { Text(tr4("LOGGED TODAY (TAP FOR MICRONUTRIENTS)", "غذاهای ثبت‌شده (لمس برای مشاهده ریزمغذی‌ها)", "المسجل اليوم (اضغط للمغذيات)", "HEUTE EINGETRAGEN (TIPPEN FÜR MIKROS)"), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }
                items(dayFoods, key = { it.id }) { food ->
                    GymCard(modifier = Modifier.fillMaxWidth(), onClick = { inspectFood = food }) {
                        Row(modifier = Modifier.padding(14.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(food.name, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                Text(
                                    tr4(
                                        "${localizedMealSlot(food.mealSlot, lang)} · ${food.calories} kcal · P ${food.proteinG.toInt()}g · C ${food.carbsG.toInt()}g · F ${food.fatG.toInt()}g",
                                        "${localizedMealSlot(food.mealSlot, lang)} · ${food.calories} کالری · پ ${food.proteinG.toInt()}گ · ک ${food.carbsG.toInt()}گ · چ ${food.fatG.toInt()}گ",
                                        "${localizedMealSlot(food.mealSlot, lang)} · ${food.calories} سعرة · ب ${food.proteinG.toInt()}جم · ك ${food.carbsG.toInt()}جم · د ${food.fatG.toInt()}جم",
                                        "${localizedMealSlot(food.mealSlot, lang)} · ${food.calories} kcal · P ${food.proteinG.toInt()}g · KH ${food.carbsG.toInt()}g · F ${food.fatG.toInt()}g"
                                    ),
                                    style = MaterialTheme.typography.labelMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            IconButton(onClick = { onDeleteFood(food.id) }) {
                                Icon(Icons.Rounded.DeleteOutline, contentDescription = tr4("Delete", "حذف", "حذف", "Löschen"))
                            }
                        }
                    }
                }
            }
        }

        if (showFoodDialog) {
            RichFoodPickerDialog(
                initialSlot = activeMealSlot,
                onDismiss = { showFoodDialog = false },
                onLogRichFood = { food, grams, cookState, slot ->
                    activeMealSlot = slot
                    onLogRichFood(food, grams, cookState, slot, selectedDayStamp)
                    showFoodDialog = false
                },
                onLogCustomFood = { name, kcal, p, c, f, slot ->
                    activeMealSlot = slot
                    onLogFood(name, kcal, p, c, f, 1f, slot, selectedDayStamp)
                    showFoodDialog = false
                }
            )
        }

        if (showRecipeDialog) {
            RecipeLabDialog(
                activeMealSlot = activeMealSlot,
                onDismiss = { showRecipeDialog = false },
                onSaveRecipe = { name, srv, ings, logSlot ->
                    onSaveRecipe(name, srv, ings, logSlot, selectedDayStamp)
                }
            )
        }

        if (showCustomFoodDialog) {
            var nameEn by remember { mutableStateOf("") }
            var nameFa by remember { mutableStateOf("") }
            var gramsStr by remember { mutableStateOf("100") }
            var kcalStr by remember { mutableStateOf("") }
            var pStr by remember { mutableStateOf("") }
            var cStr by remember { mutableStateOf("") }
            var fStr by remember { mutableStateOf("") }
            AlertDialog(
                onDismissRequest = { showCustomFoodDialog = false },
                title = { Text(tr4("Add Custom Food", "افزودن غذای اختصاصی", "إضافة طعام مخصص", "Eigenes Lebensmittel")) },
                text = {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(value = nameEn, onValueChange = { nameEn = it }, label = { Text(tr4("Name", "نام (انگلیسی)", "الاسم (إنجليزي)", "Name (EN)")) }, singleLine = true, modifier = Modifier.fillMaxWidth().testTag("custom_food_name_input"))
                        OutlinedTextField(value = nameFa, onValueChange = { nameFa = it }, label = { Text(tr4("Persian name (optional)", "نام فارسی (اختیاری)", "الاسم الفارسي (اختياري)", "Persischer Name (optional)")) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            OutlinedTextField(value = gramsStr, onValueChange = { gramsStr = it }, label = { Text(tr4("Serving g", "گرم هر پرس", "جرام/حصة", "Portion g")) }, singleLine = true, modifier = Modifier.weight(1f))
                            OutlinedTextField(value = kcalStr, onValueChange = { kcalStr = it }, label = { Text(tr4("kcal", "کالری", "سعرة", "kcal")) }, singleLine = true, modifier = Modifier.weight(1f))
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            OutlinedTextField(value = pStr, onValueChange = { pStr = it }, label = { Text(tr4("P (g)", "پروتئین", "ب (جم)", "P (g)")) }, singleLine = true, modifier = Modifier.weight(1f))
                            OutlinedTextField(value = cStr, onValueChange = { cStr = it }, label = { Text(tr4("C (g)", "کربو", "ك (جم)", "KH (g)")) }, singleLine = true, modifier = Modifier.weight(1f))
                            OutlinedTextField(value = fStr, onValueChange = { fStr = it }, label = { Text(tr4("F (g)", "چربی", "د (جم)", "F (g)")) }, singleLine = true, modifier = Modifier.weight(1f))
                        }
                    }
                },
                confirmButton = {
                    Button(
                        enabled = nameEn.isNotBlank() && (kcalStr.toIntOrNull() ?: 0) > 0,
                        onClick = {
                            onSaveCustomFood(
                                CustomFoodItemRecord(
                                    id = "cf_${UUID.randomUUID().toString().take(8)}",
                                    ownerAccountId = state.currentAccount?.id.orEmpty(),
                                    nameEn = nameEn.trim(),
                                    nameFa = nameFa.trim(),
                                    servingGrams = (gramsStr.toDoubleOrNull() ?: 100.0).coerceAtLeast(1.0),
                                    calories = kcalStr.toIntOrNull() ?: 0,
                                    proteinG = pStr.toFloatOrNull() ?: 0f,
                                    carbsG = cStr.toFloatOrNull() ?: 0f,
                                    fatG = fStr.toFloatOrNull() ?: 0f
                                )
                            )
                            showCustomFoodDialog = false
                        },
                        modifier = Modifier.testTag("custom_food_save_btn")
                    ) { Text(tr4("Save", "ذخیره", "حفظ", "Speichern")) }
                },
                dismissButton = {
                    TextButton(onClick = { showCustomFoodDialog = false }) { Text(tr4("Cancel", "انصراف", "إلغاء", "Abbrechen")) }
                }
            )
        }

        inspectFood?.let { item ->
            FoodMicronutrientInspectDialog(
                food = item,
                sex = state.coach.athleteProfile.sex,
                ageYears = state.coach.athleteProfile.ageYears,
                onDismiss = { inspectFood = null }
            )
        }

        if (showSuppDialog) {
            var name by remember { mutableStateOf("") }
            var dose by remember { mutableStateOf("") }
            AlertDialog(
                onDismissRequest = { showSuppDialog = false },
                title = { Text(tr4("New supplement", "مکمل جدید", "مكمل جديد", "Neues Supplement")) },
                text = {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text(tr4("Name", "نام", "الاسم", "Name")) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        OutlinedTextField(value = dose, onValueChange = { dose = it }, label = { Text(tr4("Dose (e.g. 5g)", "دوز (مثلاً ۵ گرم)", "الجرعة (مثل 5 جم)", "Dosis (z.B. 5g)")) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    }
                },
                confirmButton = {
                    val defaultDose = tr4("1 serving", "۱ وعده", "حصة واحدة", "1 Portion")
                    Button(enabled = name.isNotBlank(), onClick = {
                        onAddSupplement(name.trim(), dose.ifBlank { defaultDose }, 30)
                        showSuppDialog = false
                    }) { Text(tr4("Save", "ذخیره", "حفظ", "Speichern")) }
                },
                dismissButton = { TextButton(onClick = { showSuppDialog = false }) { Text(tr4("Cancel", "انصراف", "إلغاء", "Abbrechen")) } }
            )
        }

        if (showTargetsDialog) {
            var kcal by remember { mutableIntStateOf(state.prefs.calorieGoal) }
            var prot by remember { mutableIntStateOf(state.prefs.proteinGoalG) }
            AlertDialog(
                onDismissRequest = { showTargetsDialog = false },
                title = { Text(tr4("Daily nutrition goals", "اهداف روزانه تغذیه", "أهداف التغذية اليومية", "Tägliche Ernährungsziele")) },
                text = {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text(tr4("Calories: $kcal kcal", "کالری: $kcal کیلوکالری", "السعرات: $kcal سعرة", "Kalorien: $kcal kcal"), style = MaterialTheme.typography.titleMedium)
                        Slider(value = kcal.toFloat(), onValueChange = { kcal = (it.toInt() / 50) * 50 }, valueRange = 1200f..4500f)
                        Text(tr4("Protein: $prot g", "پروتئین: $prot گرم", "البروتين: $prot جم", "Protein: $prot g"), style = MaterialTheme.typography.titleMedium)
                        Slider(value = prot.toFloat(), onValueChange = { prot = (it.toInt() / 5) * 5 }, valueRange = 60f..300f)
                    }
                },
                confirmButton = {
                    Button(onClick = {
                        onSetCalorieGoal(kcal)
                        onSetProteinGoal(prot)
                        showTargetsDialog = false
                    }) { Text(tr4("Save", "ذخیره", "حفظ", "Speichern")) }
                },
                dismissButton = { TextButton(onClick = { showTargetsDialog = false }) { Text(tr4("Cancel", "انصراف", "إلغاء", "Abbrechen")) } }
            )
        }
    }
}

internal fun localizedMealSlot(slot: String, lang: com.varzin.app.domain.science.AppLanguage): String = when (slot) {
    "Breakfast" -> when (lang) {
        com.varzin.app.domain.science.AppLanguage.FA -> "صبحانه"
        com.varzin.app.domain.science.AppLanguage.AR -> "الإفطار"
        com.varzin.app.domain.science.AppLanguage.DE -> "Frühstück"
        else -> "Breakfast"
    }
    "Lunch" -> when (lang) {
        com.varzin.app.domain.science.AppLanguage.FA -> "ناهار"
        com.varzin.app.domain.science.AppLanguage.AR -> "الغداء"
        com.varzin.app.domain.science.AppLanguage.DE -> "Mittagessen"
        else -> "Lunch"
    }
    "Dinner" -> when (lang) {
        com.varzin.app.domain.science.AppLanguage.FA -> "شام"
        com.varzin.app.domain.science.AppLanguage.AR -> "العشاء"
        com.varzin.app.domain.science.AppLanguage.DE -> "Abendessen"
        else -> "Dinner"
    }
    "Snack" -> when (lang) {
        com.varzin.app.domain.science.AppLanguage.FA -> "میان‌وعده"
        com.varzin.app.domain.science.AppLanguage.AR -> "وجبة خفيفة"
        com.varzin.app.domain.science.AppLanguage.DE -> "Snack"
        else -> "Snack"
    }
    else -> slot
}

internal fun localizedSupplementName(name: String, lang: com.varzin.app.domain.science.AppLanguage): String = when (name) {
    "Creatine" -> when (lang) {
        com.varzin.app.domain.science.AppLanguage.FA -> "کراتین"
        com.varzin.app.domain.science.AppLanguage.AR -> "كرياتين"
        com.varzin.app.domain.science.AppLanguage.DE -> "Kreatin"
        else -> "Creatine"
    }
    "Vitamin D" -> when (lang) {
        com.varzin.app.domain.science.AppLanguage.FA -> "ویتامین D"
        com.varzin.app.domain.science.AppLanguage.AR -> "فيتامين د"
        com.varzin.app.domain.science.AppLanguage.DE -> "Vitamin D"
        else -> "Vitamin D"
    }
    "Omega-3" -> when (lang) {
        com.varzin.app.domain.science.AppLanguage.FA -> "امگا ۳"
        com.varzin.app.domain.science.AppLanguage.AR -> "أوميغا 3"
        com.varzin.app.domain.science.AppLanguage.DE -> "Omega-3"
        else -> "Omega-3"
    }
    "Magnesium" -> when (lang) {
        com.varzin.app.domain.science.AppLanguage.FA -> "منیزیم"
        com.varzin.app.domain.science.AppLanguage.AR -> "مغنيسيوم"
        com.varzin.app.domain.science.AppLanguage.DE -> "Magnesium"
        else -> "Magnesium"
    }
    "Multivitamin" -> when (lang) {
        com.varzin.app.domain.science.AppLanguage.FA -> "مولتی‌ویتامین"
        com.varzin.app.domain.science.AppLanguage.AR -> "فيتامينات متعددة"
        com.varzin.app.domain.science.AppLanguage.DE -> "Multivitamin"
        else -> "Multivitamin"
    }
    "Caffeine" -> when (lang) {
        com.varzin.app.domain.science.AppLanguage.FA -> "کافئین"
        com.varzin.app.domain.science.AppLanguage.AR -> "كافيين"
        com.varzin.app.domain.science.AppLanguage.DE -> "Koffein"
        else -> "Caffeine"
    }
    else -> name
}

internal fun localizedMicroCategory(cat: MicroCategory, lang: com.varzin.app.domain.science.AppLanguage): String = when (cat) {
    MicroCategory.VITAMIN -> when (lang) {
        com.varzin.app.domain.science.AppLanguage.FA -> "ویتامین‌ها"
        com.varzin.app.domain.science.AppLanguage.AR -> "الفيتامينات"
        com.varzin.app.domain.science.AppLanguage.DE -> "Vitamine"
        else -> cat.labelEn
    }
    MicroCategory.MACROMINERAL -> when (lang) {
        com.varzin.app.domain.science.AppLanguage.FA -> "مواد معدنی اصلی"
        com.varzin.app.domain.science.AppLanguage.AR -> "معادن رئيسية"
        com.varzin.app.domain.science.AppLanguage.DE -> "Mengenelemente"
        else -> cat.labelEn
    }
    MicroCategory.TRACE_MINERAL -> when (lang) {
        com.varzin.app.domain.science.AppLanguage.FA -> "مواد معدنی کمیاب"
        com.varzin.app.domain.science.AppLanguage.AR -> "معادن نادرة"
        com.varzin.app.domain.science.AppLanguage.DE -> "Spurenelemente"
        else -> cat.labelEn
    }
}

@Composable
private fun MacroProgressCol(label: String, current: Int, goal: Int, color: Color, modifier: Modifier = Modifier) {
    Column(modifier = modifier, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text("$current/${goal}g", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
        LinearProgressIndicator(
            progress = { (current.toFloat() / goal.coerceAtLeast(1)).coerceIn(0f, 1f) },
            color = color,
            trackColor = MaterialTheme.colorScheme.surfaceContainerHigh,
            modifier = Modifier.fillMaxWidth().height(5.dp).clip(CircleShape)
        )
        Text(label, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun MacroPill(letter: String, value: String, color: Color) {
    Surface(color = MaterialTheme.colorScheme.surfaceContainerHigh, shape = CircleShape) {
        Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            Box(Modifier.size(16.dp).clip(CircleShape).background(color.copy(alpha = 0.25f)), contentAlignment = Alignment.Center) {
                Text(letter, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = color)
            }
            Text(value, style = MaterialTheme.typography.labelSmall)
        }
    }
}
