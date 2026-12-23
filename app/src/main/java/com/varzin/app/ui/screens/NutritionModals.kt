package com.varzin.app.ui.screens

import androidx.compose.foundation.Image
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
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.varzin.app.R
import com.varzin.app.data.local.FoodLogEntity
import com.varzin.app.data.repository.GymRepository
import com.varzin.app.domain.nutrition.*
import com.varzin.app.domain.science.*
import com.varzin.app.ui.components.*
import com.varzin.app.ui.theme.*
import java.util.Locale
import kotlin.math.roundToInt

private fun foodDrawableRes(imageKey: String): Int = when (imageKey) {
    "breakfast" -> R.drawable.img_food_breakfast
    "dinner" -> R.drawable.img_food_dinner
    "snack" -> R.drawable.img_food_snack
    else -> R.drawable.img_food_lunch
}

@Composable
fun RichFoodPickerDialog(
    initialSlot: String,
    onDismiss: () -> Unit,
    onLogRichFood: (RichFoodItem, Double, CookingState, String) -> Unit,
    onLogCustomFood: (String, Int, Float, Float, Float, String) -> Unit
) {
    val lang = LocalAppLanguage.current
    val fa = isPersian()
    var search by remember { mutableStateOf("") }
    var cuisineFilter by remember { mutableStateOf<FoodCuisine?>(null) }
    var slot by remember { mutableStateOf(initialSlot) }
    var filterBySlot by remember { mutableStateOf(true) }
    var selectedFood by remember { mutableStateOf<RichFoodItem?>(null) }
    var cookingState by remember { mutableStateOf(CookingState.COOKED) }
    var gramsText by remember { mutableStateOf("100") }
    var showSubsFor by remember { mutableStateOf<RichFoodItem?>(null) }

    var customMode by remember { mutableStateOf(false) }
    var customName by remember { mutableStateOf("") }
    var customKcal by remember { mutableStateOf("") }
    var customP by remember { mutableStateOf("") }
    var customC by remember { mutableStateOf("") }
    var customF by remember { mutableStateOf("") }

    val filteredFoods = remember(search, cuisineFilter, slot, filterBySlot) {
        val slotKey = slot.lowercase(Locale.ROOT)
        FoodAndRecipeEngine.richFoods.filter { item ->
            val matchesSlot = !filterBySlot || item.mealSlots.contains(slot)
            val matchesCuisine = cuisineFilter == null || item.cuisine == cuisineFilter
            val matchesQuery = search.isBlank() ||
                item.nameEn.contains(search, ignoreCase = true) ||
                item.nameFa.contains(search, ignoreCase = true) ||
                item.category.contains(search, ignoreCase = true)
            matchesSlot && matchesCuisine && matchesQuery
        }.sortedWith(
            compareByDescending<RichFoodItem> { it.imageKey == slotKey }
                .thenByDescending { it.cuisine == FoodCuisine.IRANIAN }
        )
    }

    AlertDialog(
        onDismissRequest = onDismiss,
                title = {
            Text(
                when {
                    customMode -> tr4("Custom Food Entry", "ثبت غذای دلخواه", "إدخال طعام مخصص", "Eigenes Essen")
                    selectedFood != null -> if (fa) selectedFood!!.nameFa else selectedFood!!.nameEn
                    else -> tr4("Food Database (Iranian & Global)", "بانک غذا (ایرانی و بین‌المللی)", "قاعدة بيانات الطعام", "Lebensmitteldatenbank")
                }
            )
        },
        text = {
            Column(modifier = Modifier.heightIn(max = 460.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(listOf("Breakfast", "Lunch", "Dinner", "Snack")) { slotName ->
                        FilterChip(
                            selected = filterBySlot && slot == slotName,
                            onClick = {
                                slot = slotName
                                filterBySlot = true
                                selectedFood = null
                                showSubsFor = null
                            },
                            label = { Text(localizedMealSlot(slotName, lang), maxLines = 1, softWrap = false) }
                        )
                    }
                    item {
                        FilterChip(
                            selected = !filterBySlot,
                            onClick = { filterBySlot = false },
                            label = { Text(tr4("All Meals", "همه وعده‌ها", "كل الوجبات", "Alle"), maxLines = 1, softWrap = false) }
                        )
                    }
                }

                when {
                    customMode -> {
                        OutlinedTextField(value = customName, onValueChange = { customName = it }, label = { Text(tr4("Food name", "نام غذا", "اسم الطعام", "Name")) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        OutlinedTextField(value = customKcal, onValueChange = { customKcal = it }, label = { Text("kcal") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), singleLine = true, modifier = Modifier.fillMaxWidth())
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            OutlinedTextField(value = customP, onValueChange = { customP = it }, label = { Text("P (g)") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal), singleLine = true, modifier = Modifier.weight(1f))
                            OutlinedTextField(value = customC, onValueChange = { customC = it }, label = { Text("C (g)") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal), singleLine = true, modifier = Modifier.weight(1f))
                            OutlinedTextField(value = customF, onValueChange = { customF = it }, label = { Text("F (g)") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal), singleLine = true, modifier = Modifier.weight(1f))
                        }
                    }

                    selectedFood != null -> {
                        val food = selectedFood!!
                        val grams = gramsText.toDoubleOrNull()?.coerceIn(1.0, 2000.0) ?: 100.0
                        val preview = food.nutrientsFor(grams, cookingState)

                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Image(
                                painter = painterResource(id = foodDrawableRes(food.imageKey)),
                                contentDescription = if (fa) food.nameFa else food.nameEn,
                                contentScale = ContentScale.Crop,
                                modifier = Modifier
                                    .size(54.dp)
                                    .clip(RoundedCornerShape(12.dp))
                                    .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(12.dp))
                            )
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    if (fa) food.nameFa else food.nameEn,
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Text(
                                    tr4(
                                        food.cuisine.labelEn,
                                        food.cuisine.labelFa,
                                        food.cuisine.labelEn,
                                        food.cuisine.labelEn
                                    ),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        Text(tr4("State (Raw / Cooked conversion)", "وضعیت (تبدیل خودکار خام و پخته)", "الحالة (تحويل تلقائي)", "Zustand (Roh / Gekocht)"), style = MaterialTheme.typography.labelMedium)
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            listOf(CookingState.RAW, CookingState.COOKED, CookingState.READY).forEach { st ->
                                if (st == food.defaultState || food.rawToCookedYieldFactor != 1.0) {
                                    FilterChip(
                                        selected = cookingState == st,
                                        onClick = { cookingState = st },
                                        label = { Text(if (fa) st.labelFa else st.labelEn) }
                                    )
                                }
                            }
                        }

                        if (food.servings.isNotEmpty()) {
                            LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                items(food.servings) { srv ->
                                    AssistChip(
                                        onClick = {
                                            gramsText = srv.grams.roundToInt().toString()
                                            cookingState = food.defaultState
                                        },
                                        label = { Text(if (fa) srv.labelFa else srv.labelEn) }
                                    )
                                }
                            }
                        }

                        OutlinedTextField(
                            value = gramsText,
                            onValueChange = { gramsText = it },
                            label = { Text(tr4("Amount (g)", "مقدار (g)", "الكمية (g)", "Menge (g)")) },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )

                        Surface(color = MaterialTheme.colorScheme.surfaceContainerHigh, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth()) {
                            Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Text("${preview.calories.roundToInt()} kcal", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = PeachAccent)
                                Text(
                                    "P ${String.format(Locale.ROOT, "%.1f", preview.proteinG)}g · C ${String.format(Locale.ROOT, "%.1f", preview.carbsG)}g · F ${String.format(Locale.ROOT, "%.1f", preview.totalFatG)}g (Sat ${String.format(Locale.ROOT, "%.1f", preview.saturatedFatG)}g) · Fiber ${String.format(Locale.ROOT, "%.1f", preview.fiberG)}g",
                                    style = MaterialTheme.typography.labelMedium
                                )
                                Text(
                                    "Fe ${String.format(Locale.ROOT, "%.1f", preview.ironMg)}mg · Ca ${preview.calciumMg.roundToInt()}mg · K ${preview.potassiumMg.roundToInt()}mg · Na ${preview.sodiumMg.roundToInt()}mg",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        TextButton(onClick = { showSubsFor = food }) {
                            Icon(Icons.Rounded.SwapHoriz, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(6.dp))
                            Text(tr("Smart Substitutes", "مشاهده جایگزین‌های هوشمند"))
                        }

                        showSubsFor?.let { src ->
                            val subs = FoodAndRecipeEngine.findSubstitutions(src, grams)
                            if (subs.isNotEmpty()) {
                                Text(tr("Swaps matching calories/protein:", "جایگزین‌های هم‌تراز:"), style = MaterialTheme.typography.labelSmall, color = SageFresh)
                                subs.forEach { opt ->
                                    Surface(
                                        color = MaterialTheme.colorScheme.surfaceContainer,
                                        shape = RoundedCornerShape(10.dp),
                                        modifier = Modifier.fillMaxWidth().clickable {
                                            selectedFood = opt.food
                                            cookingState = opt.food.defaultState
                                            gramsText = opt.matchedGrams.roundToInt().toString()
                                            showSubsFor = null
                                        }
                                    ) {
                                        Column(modifier = Modifier.padding(8.dp)) {
                                            Text(
                                                "${if (fa) opt.food.nameFa else opt.food.nameEn} (${opt.matchedGrams.roundToInt()}g)",
                                                style = MaterialTheme.typography.labelLarge
                                            )
                                            Text(if (fa) opt.reasonFa else opt.reasonEn, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        }
                                    }
                                }
                            }
                        }
                    }

                    else -> {
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            item {
                                FilterChip(selected = cuisineFilter == null, onClick = { cuisineFilter = null }, label = { Text(tr4("All", "همه", "الكل", "Alle"), maxLines = 1, softWrap = false) })
                            }
                            items(FoodCuisine.entries) { c ->
                                FilterChip(selected = cuisineFilter == c, onClick = { cuisineFilter = c }, label = { Text(if (fa) c.labelFa else c.labelEn, maxLines = 1, softWrap = false) })
                            }
                        }
                        OutlinedTextField(
                            value = search,
                            onValueChange = { search = it },
                            label = { Text(tr4("Search Iranian or global foods", "جستجو (مثلاً عدسی، کباب، املت، پسته)", "ابحث عن طعام...", "Lebensmittel suchen")) },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                        Text(
                            tr4(
                                "${filteredFoods.size} meals in ${if (filterBySlot) localizedMealSlot(slot, lang) else "All"}",
                                "${filteredFoods.size} غذا در ${if (filterBySlot) localizedMealSlot(slot, lang) else "همه وعده‌ها"}",
                                "${filteredFoods.size} وجبة",
                                "${filteredFoods.size} Gerichte"
                            ),
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        LazyColumn(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            items(filteredFoods, key = { it.id }) { item ->
                                val preset = item.servings.firstOrNull()
                                val refGrams = preset?.grams ?: 100.0
                                val refNut = item.nutrientsFor(refGrams, item.defaultState)
                                Surface(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clickable {
                                            selectedFood = item
                                            cookingState = item.defaultState
                                            gramsText = refGrams.roundToInt().toString()
                                        },
                                    color = MaterialTheme.colorScheme.surfaceContainerHigh,
                                    shape = RoundedCornerShape(12.dp)
                                ) {
                                    Row(
                                        modifier = Modifier.padding(8.dp),
                                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Image(
                                            painter = painterResource(id = foodDrawableRes(item.imageKey)),
                                            contentDescription = if (fa) item.nameFa else item.nameEn,
                                            contentScale = ContentScale.Crop,
                                            modifier = Modifier
                                                .size(44.dp)
                                                .clip(RoundedCornerShape(10.dp))
                                                .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(10.dp))
                                        )
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(
                                                if (fa) item.nameFa else item.nameEn,
                                                style = MaterialTheme.typography.titleSmall,
                                                fontWeight = FontWeight.SemiBold,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                            Text(
                                                "${refGrams.roundToInt()}g · P ${refNut.proteinG.roundToInt()}g C ${refNut.carbsG.roundToInt()}g F ${refNut.totalFatG.roundToInt()}g",
                                                style = MaterialTheme.typography.labelSmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                        }
                                        Text(
                                            "${refNut.calories.roundToInt()} kcal",
                                            style = MaterialTheme.typography.labelMedium,
                                            fontWeight = FontWeight.Bold,
                                            color = PeachAccent
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        confirmButton = {
            when {
                customMode -> Button(enabled = customName.isNotBlank(), onClick = {
                    onLogCustomFood(customName.trim(), customKcal.toIntOrNull() ?: 0, customP.toFloatOrNull() ?: 0f, customC.toFloatOrNull() ?: 0f, customF.toFloatOrNull() ?: 0f, slot)
                }) { Text(tr4("Add", "ثبت", "إضافة", "Hinzufügen")) }

                selectedFood != null -> Button(onClick = {
                    val g = gramsText.toDoubleOrNull()?.coerceIn(1.0, 2000.0) ?: 100.0
                    onLogRichFood(selectedFood!!, g, cookingState, slot)
                }, modifier = Modifier.testTag("confirm_rich_food_button")) { Text(tr4("Log Food", "ثبت غذا", "تسجيل الطعام", "Eintragen")) }

                else -> TextButton(onClick = { customMode = true }) { Text(tr4("Custom Entry", "ورود دستی", "إدخال يدوي", "Eigener Eintrag")) }
            }
        },
        dismissButton = {
            if (selectedFood != null || customMode) {
                TextButton(onClick = {
                    selectedFood = null
                    customMode = false
                    showSubsFor = null
                }) { Text(tr4("Back", "بازگشت", "رجوع", "Zurück")) }
            } else {
                TextButton(onClick = onDismiss) { Text(tr4("Close", "بستن", "إغلاق", "Schließen")) }
            }
        }
    )
}

@Composable
fun RecipeLabDialog(
    activeMealSlot: String,
    onDismiss: () -> Unit,
    onSaveRecipe: (String, Int, List<RecipeIngredientSpec>, String?) -> Unit
) {
    val lang = LocalAppLanguage.current
    val fa = isPersian()
    var recipeName by remember { mutableStateOf("") }
    var servingsStr by remember { mutableStateOf("2") }
    var ingredients by remember { mutableStateOf<List<RecipeIngredientSpec>>(emptyList()) }
    var alsoLog by remember { mutableStateOf(true) }
    var search by remember { mutableStateOf("") }
    var pendingGrams by remember { mutableStateOf("150") }

    val safeServings = (servingsStr.toIntOrNull() ?: 2).coerceIn(1, 20)
    val summary = remember(ingredients, safeServings) {
        FoodAndRecipeEngine.calculateRecipeNutrition(ingredients, safeServings)
    }
    val matches = remember(search) {
        FoodAndRecipeEngine.richFoods.filter {
            search.isBlank() || it.nameEn.contains(search, true) || it.nameFa.contains(search, true)
        }.take(10)
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(tr4("Recipe Lab & Analyzer", "ساخت و آنالیز دستور غذا", "مختبر الوصفات", "Rezeptlabor & Analyse")) },
        text = {
            Column(modifier = Modifier.heightIn(max = 470.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = recipeName, onValueChange = { recipeName = it }, label = { Text(tr4("Recipe Name", "نام غذا", "اسم الوصفة", "Rezeptname")) }, singleLine = true, modifier = Modifier.weight(2f))
                    OutlinedTextField(value = servingsStr, onValueChange = { servingsStr = it }, label = { Text(tr4("Servings", "پرس", "الحصص", "Port.")) }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), singleLine = true, modifier = Modifier.weight(1f))
                }

                if (ingredients.isNotEmpty()) {
                    Surface(color = PeachAccent.copy(alpha = 0.14f), shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth()) {
                        val per = summary.perServingNutrients
                        Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(
                                tr4(
                                    "Per Serving (1/$safeServings): ${per.calories.roundToInt()} kcal",
                                    "ارزش هر پرس (1/$safeServings): ${per.calories.roundToInt()} kcal",
                                    "لكل حصة (1/$safeServings): ${per.calories.roundToInt()} kcal",
                                    "Pro Portion (1/$safeServings): ${per.calories.roundToInt()} kcal"
                                ),
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.Bold,
                                color = PeachAccent
                            )
                            Text(
                                "P ${per.proteinG.roundToInt()}g · C ${per.carbsG.roundToInt()}g · F ${per.totalFatG.roundToInt()}g · Fiber ${per.fiberG.roundToInt()}g · Fe ${String.format(Locale.ROOT, "%.1f", per.ironMg)}mg · Ca ${per.calciumMg.roundToInt()}mg",
                                style = MaterialTheme.typography.labelSmall
                            )
                        }
                    }
                    ingredients.forEachIndexed { idx, ing ->
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text("${if (fa) ing.food.nameFa else ing.food.nameEn} (${ing.grams.roundToInt()}g)", style = MaterialTheme.typography.bodySmall, modifier = Modifier.weight(1f))
                            IconButton(onClick = { ingredients = ingredients.toMutableList().also { it.removeAt(idx) } }) {
                                Icon(Icons.Rounded.Close, contentDescription = tr4("Remove", "حذف", "إزالة", "Entfernen"), modifier = Modifier.size(18.dp))
                            }
                        }
                    }
                }

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = search, onValueChange = { search = it }, label = { Text(tr("Add ingredient", "افزودن ماده غذایی")) }, singleLine = true, modifier = Modifier.weight(2f))
                    OutlinedTextField(value = pendingGrams, onValueChange = { pendingGrams = it }, label = { Text("g") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), singleLine = true, modifier = Modifier.weight(1f))
                }

                LazyColumn(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    items(matches, key = { it.id }) { food ->
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceContainerHigh,
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.fillMaxWidth().clickable {
                                val g = pendingGrams.toDoubleOrNull()?.coerceIn(1.0, 2000.0) ?: 100.0
                                ingredients = ingredients + RecipeIngredientSpec(food, g, food.defaultState)
                            }
                        ) {
                            Row(modifier = Modifier.padding(8.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text("+ ${if (fa) food.nameFa else food.nameEn}", style = MaterialTheme.typography.labelMedium)
                                Text("${food.per100g.calories.roundToInt()} kcal/100g", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                    }
                }

                Row(verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(checked = alsoLog, onCheckedChange = { alsoLog = it })
                    Text(
                        tr4(
                            "Also log 1 serving to ${localizedMealSlot(activeMealSlot, lang)}",
                            "ثبت همزمان ۱ پرس در وعده ${localizedMealSlot(activeMealSlot, lang)}",
                            "تسجيل حصة واحدة أيضًا في ${localizedMealSlot(activeMealSlot, lang)}",
                            "Auch 1 Portion zu ${localizedMealSlot(activeMealSlot, lang)} eintragen"
                        ),
                        style = MaterialTheme.typography.bodySmall
                    )
                }
            }
        },
        confirmButton = {
            Button(
                enabled = recipeName.isNotBlank() && ingredients.isNotEmpty(),
                onClick = {
                    onSaveRecipe(recipeName, safeServings, ingredients, if (alsoLog) activeMealSlot else null)
                    onDismiss()
                },
                modifier = Modifier.testTag("save_recipe_button")
            ) { Text(tr4("Save Recipe", "ذخیره دستور", "حفظ الوصفة", "Rezept speichern")) }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text(tr4("Cancel", "انصراف", "إلغاء", "Abbrechen")) } }
    )
}

@Composable
fun FoodMicronutrientInspectDialog(
    food: FoodLogEntity,
    sex: BiologicalSex,
    ageYears: Int,
    onDismiss: () -> Unit
) {
    val fa = isPersian()
    val profile = remember(food) {
        GymRepository.decodeNutrients(food.nutrientsJson) ?: NutrientProfile(
            calories = food.calories.toDouble(),
            proteinG = food.proteinG.toDouble(),
            carbsG = food.carbsG.toDouble(),
            totalFatG = food.fatG.toDouble()
        )
    }
    val micros = remember(profile, sex, ageYears) {
        NutritionScienceEngine.evaluateMicronutrients(profile, sex, ageYears, scaleFactor = 1.0)
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(food.name) },
        text = {
            LazyColumn(modifier = Modifier.heightIn(max = 420.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                item {
                    Text(
                        tr4(
                            "${food.calories} kcal · Fiber ${String.format(Locale.ROOT, "%.1f", profile.fiberG)}g · Sat Fat ${String.format(Locale.ROOT, "%.1f", profile.saturatedFatG)}g · Unsat ${String.format(Locale.ROOT, "%.1f", profile.unsaturatedFatG)}g",
                            "${food.calories} kcal · فیبر ${String.format(Locale.ROOT, "%.1f", profile.fiberG)}g · چربی اشباع ${String.format(Locale.ROOT, "%.1f", profile.saturatedFatG)}g · غیراشباع ${String.format(Locale.ROOT, "%.1f", profile.unsaturatedFatG)}g",
                            "${food.calories} kcal · ألياف ${String.format(Locale.ROOT, "%.1f", profile.fiberG)}g · مشبعة ${String.format(Locale.ROOT, "%.1f", profile.saturatedFatG)}g",
                            "${food.calories} kcal · Ballast. ${String.format(Locale.ROOT, "%.1f", profile.fiberG)}g · Ges. Fett ${String.format(Locale.ROOT, "%.1f", profile.saturatedFatG)}g"
                        ),
                        style = MaterialTheme.typography.labelLarge,
                        color = PeachAccent
                    )
                    HorizontalDivider(modifier = Modifier.padding(vertical = 4.dp))
                }
                items(micros, key = { it.key }) { m ->
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(if (fa) m.nameFa else m.nameEn, style = MaterialTheme.typography.bodySmall)
                        Text(
                            "${String.format(Locale.ROOT, "%.1f", m.intake)} / ${String.format(Locale.ROOT, "%.0f", m.targetRdaOrAi)} ${m.unit} (${m.percentOfTarget}%)",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        },
        confirmButton = { TextButton(onClick = onDismiss) { Text(tr4("Close", "بستن", "إغلاق", "Schließen")) } }
    )
}
