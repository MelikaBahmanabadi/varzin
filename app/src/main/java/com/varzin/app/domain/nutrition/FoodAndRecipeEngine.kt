package com.varzin.app.domain.nutrition

import com.varzin.app.domain.science.NutrientProfile
import kotlin.math.abs
import kotlin.math.roundToInt

enum class FoodCuisine(val labelEn: String, val labelFa: String) {
    IRANIAN("Iranian Cuisine", "غذای ایرانی"),
    INTERNATIONAL("International", "بین‌المللی"),
    STAPLE("Raw / Core Staple", "ماده اولیه / پایه")
}

enum class CookingState(val labelEn: String, val labelFa: String) {
    RAW("Raw", "خام"),
    COOKED("Cooked", "پخته"),
    READY("Ready to eat", "آماده مصرف")
}

data class FoodServingPreset(
    val labelEn: String,
    val labelFa: String,
    val grams: Double
)

data class RichFoodItem(
    val id: String,
    val nameEn: String,
    val nameFa: String,
    val cuisine: FoodCuisine,
    val category: String, // Protein, Carbs, Healthy Fat, Traditional Dish, Veg & Fruit, Dairy
    val defaultState: CookingState,
    val rawToCookedYieldFactor: Double = 1.0, // e.g., 100g raw rice -> 280g cooked (2.8x); 100g raw chicken -> 75g cooked (0.75x)
    val per100g: NutrientProfile,
    val servings: List<FoodServingPreset>,
    val substitutionGroup: String,
    val mealSlots: Set<String> = setOf("Lunch", "Dinner"),
    val imageKey: String = "lunch"
) {
    fun nutrientsFor(grams: Double, state: CookingState = defaultState): NutrientProfile {
        if (grams <= 0.0) return NutrientProfile()
        // All per100g values represent the food in its `defaultState`.
        // Converting between RAW and COOKED preserves nutrient mass across water gain/loss.
        val equivalentGramsInDefaultState = when {
            state == defaultState -> grams
            defaultState == CookingState.COOKED && state == CookingState.RAW -> grams * rawToCookedYieldFactor
            defaultState == CookingState.RAW && state == CookingState.COOKED -> grams / rawToCookedYieldFactor.coerceAtLeast(0.1)
            else -> grams
        }
        return per100g * (equivalentGramsInDefaultState / 100.0)
    }
}

data class RecipeIngredientSpec(
    val food: RichFoodItem,
    val grams: Double,
    val state: CookingState
)

data class RecipeNutritionSummary(
    val totalGrams: Double,
    val totalNutrients: NutrientProfile,
    val perServingNutrients: NutrientProfile,
    val servingsCount: Int
)

data class MealDistributionSlot(
    val slotName: String,
    val slotNameFa: String,
    val targetKcal: Int,
    val targetProteinG: Int,
    val targetCarbsG: Int,
    val targetFatG: Int,
    val timingNoteEn: String,
    val timingNoteFa: String
)

data class FoodSubstitutionOption(
    val food: RichFoodItem,
    val matchedGrams: Double,
    val reasonEn: String,
    val reasonFa: String
)

/**
 * Food Database (Iranian & International cuisines, raw/cooked yield conversion, 21+ micronutrients),
 * Recipe Aggregation Engine, Meal Distribution Planner, and Smart Substitution Matcher.
 */
object FoodAndRecipeEngine {

    fun calculateRecipeNutrition(
        ingredients: List<RecipeIngredientSpec>,
        servingsCount: Int
    ): RecipeNutritionSummary {
        val safeServings = servingsCount.coerceAtLeast(1)
        var totalNutrients = NutrientProfile()
        var totalGrams = 0.0
        ingredients.forEach { ing ->
            totalNutrients += ing.food.nutrientsFor(ing.grams, ing.state)
            totalGrams += ing.grams
        }
        return RecipeNutritionSummary(
            totalGrams = totalGrams,
            totalNutrients = totalNutrients,
            perServingNutrients = totalNutrients * (1.0 / safeServings),
            servingsCount = safeServings
        )
    }

    fun planMealDistribution(
        protocolId: DietaryProtocolId,
        targetKcal: Int,
        proteinG: Int,
        carbsG: Int,
        fatG: Int
    ): List<MealDistributionSlot> {
        return when (protocolId) {
            DietaryProtocolId.INTERMITTENT_FASTING -> listOf(
                MealDistributionSlot("Lunch", "ناهار (وعده اول)", (targetKcal * 0.40).roundToInt(), (proteinG * 0.40).roundToInt(), (carbsG * 0.45).roundToInt(), (fatG * 0.35).roundToInt(), "Open eating window with lean protein & fiber.", "شروع پنجره تغذیه با پروتئین باکیفیت و فیبر."),
                MealDistributionSlot("Snack", "میان‌وعده", (targetKcal * 0.20).roundToInt(), (proteinG * 0.20).roundToInt(), (carbsG * 0.25).roundToInt(), (fatG * 0.20).roundToInt(), "Pre- or post-training protein + fruit/dairy.", "پروتئین + میوه/لبنیات پیرامون تمرین."),
                MealDistributionSlot("Dinner", "شام (وعده پایانی)", (targetKcal * 0.40).roundToInt(), (proteinG * 0.40).roundToInt(), (carbsG * 0.30).roundToInt(), (fatG * 0.45).roundToInt(), "Slow-digesting protein & healthy fats before fast.", "پروتئین دیرجذب و چربی سالم پیش از شروع ناشتایی.")
            )
            DietaryProtocolId.KETOGENIC, DietaryProtocolId.ATKINS -> listOf(
                MealDistributionSlot("Breakfast", "صبحانه", (targetKcal * 0.30).roundToInt(), (proteinG * 0.30).roundToInt(), (carbsG * 0.25).roundToInt(), (fatG * 0.32).roundToInt(), "Eggs/greens + olive oil & electrolytes.", "تخم‌مرغ/سبزیجات برگی همراه روغن زیتون و الکترولیت."),
                MealDistributionSlot("Lunch", "ناهار", (targetKcal * 0.38).roundToInt(), (proteinG * 0.38).roundToInt(), (carbsG * 0.40).roundToInt(), (fatG * 0.36).roundToInt(), "Poultry/fish + non-starchy salad + avocado/nuts.", "مرغ یا ماهی + سالاد کم‌کربوهیدرات + مغزها/زیتون."),
                MealDistributionSlot("Dinner", "شام", (targetKcal * 0.32).roundToInt(), (proteinG * 0.32).roundToInt(), (carbsG * 0.35).roundToInt(), (fatG * 0.32).roundToInt(), "Moderate protein + fibrous greens + unsaturated fat.", "پروتئین متعادل + سبزیجات پرفیبر.")
            )
            else -> listOf(
                MealDistributionSlot("Breakfast", "صبحانه", (targetKcal * 0.25).roundToInt(), (proteinG * 0.25).roundToInt(), (carbsG * 0.28).roundToInt(), (fatG * 0.22).roundToInt(), "25-35g protein + whole-grain or fruit carbs.", "۲۵ تا ۳۵ گرم پروتئین + کربوهیدرات کامل."),
                MealDistributionSlot("Lunch", "ناهار", (targetKcal * 0.35).roundToInt(), (proteinG * 0.33).roundToInt(), (carbsG * 0.37).roundToInt(), (fatG * 0.35).roundToInt(), "Main mixed meal with balanced protein, rice/bread & vegetables.", "وعده اصلی متعادل شامل پروتئین، غلات و سبزیجات."),
                MealDistributionSlot("Dinner", "شام", (targetKcal * 0.28).roundToInt(), (proteinG * 0.30).roundToInt(), (carbsG * 0.23).roundToInt(), (fatG * 0.30).roundToInt(), "Lean protein + vegetables + controlled starch.", "پروتئین کم‌چرب + سبزیجات + نشاسته کنترل‌شده."),
                MealDistributionSlot("Snack", "میان‌وعده", (targetKcal * 0.12).roundToInt(), (proteinG * 0.12).roundToInt(), (carbsG * 0.12).roundToInt(), (fatG * 0.13).roundToInt(), "Dairy, nuts, whey, or fruit for protein distribution.", "لبنیات، مغزها، میوه یا وی برای تکمیل پروتئین.")
            )
        }
    }

    /**
     * Suggests smart nutritional substitutions matching the primary energy/protein role
     * while improving saturated fat, fiber, or micronutrient density.
     */
    fun findSubstitutions(source: RichFoodItem, sourceGrams: Double = 100.0): List<FoodSubstitutionOption> {
        val srcNutrients = source.nutrientsFor(sourceGrams, source.defaultState)
        val candidates = richFoods.filter { it.id != source.id && it.substitutionGroup == source.substitutionGroup }
        return candidates.map { alt ->
            val matchedGrams = when (source.substitutionGroup) {
                "lean_protein", "red_protein" -> {
                    val altP = alt.per100g.proteinG.coerceAtLeast(1.0)
                    ((srcNutrients.proteinG / altP) * 100.0).coerceIn(30.0, 400.0)
                }
                else -> {
                    val altK = alt.per100g.calories.coerceAtLeast(10.0)
                    ((srcNutrients.calories / altK) * 100.0).coerceIn(30.0, 400.0)
                }
            }
            val roundedG = (matchedGrams / 5.0).roundToInt() * 5.0
            val altNut = alt.nutrientsFor(roundedG, alt.defaultState)
            val reasonEn = buildString {
                append("Matches ~${srcNutrients.calories.roundToInt()} kcal / ${srcNutrients.proteinG.roundToInt()}g protein")
                if (altNut.saturatedFatG < srcNutrients.saturatedFatG - 1.5) append(" with less saturated fat")
                if (altNut.fiberG > srcNutrients.fiberG + 1.5) append(" and higher fiber")
            }
            val reasonFa = buildString {
                append("معادل تقریبی ${srcNutrients.calories.roundToInt()} کالری / ${srcNutrients.proteinG.roundToInt()} گرم پروتئین")
                if (altNut.saturatedFatG < srcNutrients.saturatedFatG - 1.5) append(" با چربی اشباع کمتر")
                if (altNut.fiberG > srcNutrients.fiberG + 1.5) append(" و فیبر بیشتر")
            }
            FoodSubstitutionOption(alt, roundedG, reasonEn, reasonFa)
        }.sortedBy { abs(it.food.nutrientsFor(it.matchedGrams).calories - srcNutrients.calories) }.take(4)
    }

    /**
     * Curated USDA FoodData Central & Iranian Food Composition Table (NNFTRI / FAO) per-100g reference dataset.
     */
    val richFoods: List<RichFoodItem> = listOf(
        // ==================== IRANIAN CUISINE ====================
        RichFoodItem(
            id = "joojeh_kabab",
            nameEn = "Joojeh Kabab (Grilled Saffron Chicken)",
            nameFa = "جوجه‌کباب زعفرانی",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            rawToCookedYieldFactor = 0.78,
            per100g = NutrientProfile(
                calories = 172.0, proteinG = 26.5, carbsG = 1.2, fiberG = 0.1,
                totalFatG = 6.8, saturatedFatG = 1.5, unsaturatedFatG = 4.9,
                vitaminAUg = 18.0, vitaminCMg = 1.0, vitaminDUg = 0.2, vitaminEMg = 0.7,
                thiaminMg = 0.08, riboflavinMg = 0.14, niacinMg = 10.5, vitaminB6Mg = 0.55,
                folateUg = 8.0, vitaminB12Ug = 0.4, cholineMg = 72.0,
                calciumMg = 16.0, magnesiumMg = 29.0, phosphorusMg = 220.0, potassiumMg = 320.0, sodiumMg = 340.0,
                ironMg = 0.9, zincMg = 1.3, copperUg = 65.0, seleniumUg = 24.0
            ),
            servings = listOf(FoodServingPreset("1 skewer (200g)", "۱ سیخ (۲۰۰ گرم)", 200.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "lean_protein",
            mealSlots = setOf("Lunch", "Dinner"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "kabab_koobideh",
            nameEn = "Kabab Koobideh (Minced Lamb/Beef)",
            nameFa = "کباب کوبیده",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            rawToCookedYieldFactor = 0.72,
            per100g = NutrientProfile(
                calories = 278.0, proteinG = 19.5, carbsG = 2.8, fiberG = 0.3,
                totalFatG = 20.8, saturatedFatG = 9.2, unsaturatedFatG = 10.1,
                vitaminAUg = 4.0, vitaminCMg = 1.5, vitaminDUg = 0.3, vitaminEMg = 0.4,
                thiaminMg = 0.09, riboflavinMg = 0.21, niacinMg = 5.4, vitaminB6Mg = 0.30,
                folateUg = 12.0, vitaminB12Ug = 2.2, cholineMg = 78.0,
                calciumMg = 18.0, magnesiumMg = 21.0, phosphorusMg = 175.0, potassiumMg = 290.0, sodiumMg = 420.0,
                ironMg = 2.3, zincMg = 4.5, copperUg = 110.0, seleniumUg = 18.0
            ),
            servings = listOf(FoodServingPreset("1 skewer (110g)", "۱ سیخ (۱۱۰ گرم)", 110.0), FoodServingPreset("2 skewers (220g)", "۲ سیخ (۲۲۰ گرم)", 220.0)),
            substitutionGroup = "red_protein",
            mealSlots = setOf("Lunch", "Dinner"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "ghormeh_sabzi",
            nameEn = "Ghormeh Sabzi (Herb, Bean & Meat Stew)",
            nameFa = "خورشت قورمه‌سبزی",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 148.0, proteinG = 9.2, carbsG = 8.8, fiberG = 3.1,
                totalFatG = 8.4, saturatedFatG = 2.6, unsaturatedFatG = 5.3,
                vitaminAUg = 145.0, vitaminCMg = 11.0, vitaminEMg = 1.6, vitaminKUg = 95.0,
                thiaminMg = 0.09, riboflavinMg = 0.11, niacinMg = 2.1, vitaminB6Mg = 0.18,
                folateUg = 54.0, vitaminB12Ug = 0.7, cholineMg = 32.0,
                calciumMg = 48.0, magnesiumMg = 34.0, phosphorusMg = 105.0, potassiumMg = 285.0, sodiumMg = 360.0,
                ironMg = 2.2, zincMg = 1.7, copperUg = 140.0, seleniumUg = 7.0
            ),
            servings = listOf(FoodServingPreset("1 bowl (250g)", "۱ کاسه (۲۵۰ گرم)", 250.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "stew",
            mealSlots = setOf("Lunch"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "gheymeh",
            nameEn = "Khoresht Gheymeh (Split Pea & Meat Stew)",
            nameFa = "خورشت قیمه (بدون سیب‌زمینی سرخ‌شده)",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 142.0, proteinG = 10.4, carbsG = 10.2, fiberG = 2.6,
                totalFatG = 6.5, saturatedFatG = 2.1, unsaturatedFatG = 4.0,
                vitaminAUg = 42.0, vitaminCMg = 6.5, vitaminEMg = 1.1, vitaminKUg = 8.0,
                thiaminMg = 0.11, riboflavinMg = 0.10, niacinMg = 2.4, vitaminB6Mg = 0.17,
                folateUg = 44.0, vitaminB12Ug = 0.8, cholineMg = 34.0,
                calciumMg = 22.0, magnesiumMg = 26.0, phosphorusMg = 115.0, potassiumMg = 290.0, sodiumMg = 350.0,
                ironMg = 1.8, zincMg = 1.9, copperUg = 130.0, seleniumUg = 9.0
            ),
            servings = listOf(FoodServingPreset("1 bowl (250g)", "۱ کاسه (۲۵۰ گرم)", 250.0)),
            substitutionGroup = "stew",
            mealSlots = setOf("Lunch"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "fesenjan",
            nameEn = "Khoresht Fesenjan (Walnut & Pomegranate Chicken)",
            nameFa = "خورشت فسنجان (با مرغ)",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 228.0, proteinG = 11.2, carbsG = 9.5, fiberG = 1.9,
                totalFatG = 16.5, saturatedFatG = 2.2, unsaturatedFatG = 13.6,
                vitaminAUg = 12.0, vitaminCMg = 2.0, vitaminEMg = 0.8, vitaminKUg = 4.0,
                thiaminMg = 0.12, riboflavinMg = 0.09, niacinMg = 3.2, vitaminB6Mg = 0.24,
                folateUg = 28.0, vitaminB12Ug = 0.2, cholineMg = 35.0,
                calciumMg = 28.0, magnesiumMg = 44.0, phosphorusMg = 148.0, potassiumMg = 260.0, sodiumMg = 260.0,
                ironMg = 1.3, zincMg = 1.2, copperUg = 320.0, seleniumUg = 10.0
            ),
            servings = listOf(FoodServingPreset("1 bowl (220g)", "۱ کاسه (۲۲۰ گرم)", 220.0)),
            substitutionGroup = "stew",
            mealSlots = setOf("Lunch", "Dinner"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "zereshk_polo_morgh",
            nameEn = "Zereshk Polo ba Morgh (Barberry Rice & Chicken)",
            nameFa = "زرشک‌پلو با مرغ",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 158.0, proteinG = 11.8, carbsG = 18.2, fiberG = 0.7,
                totalFatG = 4.1, saturatedFatG = 0.9, unsaturatedFatG = 2.9,
                vitaminAUg = 15.0, vitaminCMg = 4.2, vitaminEMg = 0.6,
                thiaminMg = 0.07, riboflavinMg = 0.09, niacinMg = 4.6, vitaminB6Mg = 0.28,
                folateUg = 14.0, vitaminB12Ug = 0.2, cholineMg = 36.0,
                calciumMg = 14.0, magnesiumMg = 22.0, phosphorusMg = 122.0, potassiumMg = 215.0, sodiumMg = 270.0,
                ironMg = 0.8, zincMg = 0.9, copperUg = 70.0, seleniumUg = 13.0
            ),
            servings = listOf(FoodServingPreset("1 plate (380g)", "۱ بشقاب (۳۸۰ گرم)", 380.0)),
            substitutionGroup = "mixed_meal",
            mealSlots = setOf("Lunch"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "adas_polo",
            nameEn = "Adas Polo (Lentil Rice)",
            nameFa = "عدس‌پلو",
            cuisine = FoodCuisine.IRANIAN,
            category = "Carbs",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 145.0, proteinG = 5.4, carbsG = 23.5, fiberG = 3.4,
                totalFatG = 3.1, saturatedFatG = 0.5, unsaturatedFatG = 2.4,
                vitaminCMg = 1.2, vitaminEMg = 0.5,
                thiaminMg = 0.11, riboflavinMg = 0.05, niacinMg = 1.2, vitaminB6Mg = 0.12,
                folateUg = 68.0, cholineMg = 16.0,
                calciumMg = 16.0, magnesiumMg = 26.0, phosphorusMg = 95.0, potassiumMg = 195.0, sodiumMg = 220.0,
                ironMg = 1.7, zincMg = 0.9, copperUg = 160.0, seleniumUg = 5.0
            ),
            servings = listOf(FoodServingPreset("1 plate (260g)", "۱ بشقاب (۲۶۰ گرم)", 260.0), FoodServingPreset("1 ladle (120g)", "۱ کفگیر (۱۲۰ گرم)", 120.0)),
            substitutionGroup = "carb_base",
            mealSlots = setOf("Lunch"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "ash_reshteh",
            nameEn = "Ash Reshteh (Herb, Bean & Noodle Soup)",
            nameFa = "آش رشته",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 112.0, proteinG = 5.0, carbsG = 14.5, fiberG = 3.2,
                totalFatG = 3.8, saturatedFatG = 0.9, unsaturatedFatG = 2.7,
                vitaminAUg = 110.0, vitaminCMg = 8.0, vitaminEMg = 0.9, vitaminKUg = 75.0,
                thiaminMg = 0.08, riboflavinMg = 0.08, niacinMg = 0.9, vitaminB6Mg = 0.11,
                folateUg = 52.0, vitaminB12Ug = 0.2,
                calciumMg = 62.0, magnesiumMg = 29.0, phosphorusMg = 84.0, potassiumMg = 240.0, sodiumMg = 380.0,
                ironMg = 1.5, zincMg = 0.8, copperUg = 130.0, seleniumUg = 6.0
            ),
            servings = listOf(FoodServingPreset("1 bowl (300g)", "۱ کاسه (۳۰۰ گرم)", 300.0)),
            substitutionGroup = "stew",
            mealSlots = setOf("Dinner", "Snack"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "mirza_ghasemi",
            nameEn = "Mirza Ghasemi (Smoked Eggplant, Tomato & Egg)",
            nameFa = "میرزاقاسمی",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 118.0, proteinG = 4.2, carbsG = 7.2, fiberG = 2.5,
                totalFatG = 8.2, saturatedFatG = 1.6, unsaturatedFatG = 6.1,
                vitaminAUg = 52.0, vitaminCMg = 9.0, vitaminEMg = 1.4, vitaminKUg = 10.0,
                thiaminMg = 0.05, riboflavinMg = 0.11, niacinMg = 0.7, vitaminB6Mg = 0.12,
                folateUg = 26.0, vitaminB12Ug = 0.25, cholineMg = 54.0,
                calciumMg = 24.0, magnesiumMg = 18.0, phosphorusMg = 68.0, potassiumMg = 245.0, sodiumMg = 280.0,
                ironMg = 0.8, zincMg = 0.5, seleniumUg = 7.0
            ),
            servings = listOf(FoodServingPreset("1 serving (200g)", "۱ پرس (۲۰۰ گرم)", 200.0)),
            substitutionGroup = "veg_dish",
            mealSlots = setOf("Dinner", "Breakfast"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "kashke_bademjan",
            nameEn = "Kashke Bademjan (Eggplant & Whey Dip)",
            nameFa = "کشک بادمجان",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 152.0, proteinG = 6.2, carbsG = 8.4, fiberG = 2.4,
                totalFatG = 10.5, saturatedFatG = 2.2, unsaturatedFatG = 7.8,
                vitaminAUg = 14.0, vitaminCMg = 2.5, vitaminEMg = 1.2,
                riboflavinMg = 0.12, vitaminB6Mg = 0.11, folateUg = 22.0, vitaminB12Ug = 0.35,
                calciumMg = 135.0, magnesiumMg = 24.0, phosphorusMg = 118.0, potassiumMg = 250.0, sodiumMg = 450.0,
                ironMg = 0.7, zincMg = 0.8
            ),
            servings = listOf(FoodServingPreset("1 serving (200g)", "۱ پرس (۲۰۰ گرم)", 200.0)),
            substitutionGroup = "veg_dish",
            mealSlots = setOf("Dinner"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "kookoo_sabzi",
            nameEn = "Kookoo Sabzi (Persian Herb Frittata)",
            nameFa = "کوکو سبزی",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 165.0, proteinG = 8.8, carbsG = 5.4, fiberG = 2.2,
                totalFatG = 12.1, saturatedFatG = 2.7, unsaturatedFatG = 8.6,
                vitaminAUg = 210.0, vitaminCMg = 16.0, vitaminDUg = 1.1, vitaminEMg = 1.9, vitaminKUg = 180.0,
                riboflavinMg = 0.24, vitaminB6Mg = 0.15, folateUg = 64.0, vitaminB12Ug = 0.55, cholineMg = 145.0,
                calciumMg = 68.0, magnesiumMg = 28.0, phosphorusMg = 125.0, potassiumMg = 260.0, sodiumMg = 310.0,
                ironMg = 2.0, zincMg = 1.0, seleniumUg = 16.0
            ),
            servings = listOf(FoodServingPreset("1 slice (120g)", "۱ برش (۱۲۰ گرم)", 120.0)),
            substitutionGroup = "lean_protein",
            mealSlots = setOf("Dinner", "Breakfast"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "sabzi_polo_mahi",
            nameEn = "Sabzi Polo ba Mahi (Herb Rice & Grilled Trout/Fish)",
            nameFa = "سبزی‌پلو با ماهی",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 152.0, proteinG = 11.4, carbsG = 16.5, fiberG = 1.1,
                totalFatG = 4.4, saturatedFatG = 0.8, unsaturatedFatG = 3.3,
                vitaminAUg = 65.0, vitaminCMg = 4.0, vitaminDUg = 5.2, vitaminEMg = 1.0, vitaminKUg = 42.0,
                niacinMg = 3.4, vitaminB6Mg = 0.25, folateUg = 24.0, vitaminB12Ug = 2.1, cholineMg = 45.0,
                calciumMg = 32.0, magnesiumMg = 28.0, phosphorusMg = 145.0, potassiumMg = 265.0, sodiumMg = 250.0,
                ironMg = 0.9, zincMg = 0.7, seleniumUg = 19.0
            ),
            servings = listOf(FoodServingPreset("1 plate (380g)", "۱ بشقاب (۳۸۰ گرم)", 380.0)),
            substitutionGroup = "mixed_meal",
            mealSlots = setOf("Lunch", "Dinner"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "sangak_bread",
            nameEn = "Sangak Whole-Wheat Bread",
            nameFa = "نان سنگک",
            cuisine = FoodCuisine.IRANIAN,
            category = "Carbs",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 252.0, proteinG = 9.0, carbsG = 49.5, fiberG = 5.2,
                totalFatG = 1.6, saturatedFatG = 0.3, unsaturatedFatG = 1.1,
                thiaminMg = 0.28, riboflavinMg = 0.12, niacinMg = 3.8, vitaminB6Mg = 0.18, folateUg = 36.0,
                calciumMg = 32.0, magnesiumMg = 62.0, phosphorusMg = 175.0, potassiumMg = 195.0, sodiumMg = 410.0,
                ironMg = 2.8, zincMg = 1.8, copperUg = 240.0, seleniumUg = 28.0
            ),
            servings = listOf(FoodServingPreset("1 palm (30g)", "۱ کف دست (۳۰ گرم)", 30.0), FoodServingPreset("3 palms (90g)", "۳ کف دست (۹۰ گرم)", 90.0)),
            substitutionGroup = "carb_base",
            mealSlots = setOf("Breakfast", "Dinner", "Snack"),
            imageKey = "breakfast"
        ),
        RichFoodItem(
            id = "barbari_bread",
            nameEn = "Barbari Bread",
            nameFa = "نان بربری",
            cuisine = FoodCuisine.IRANIAN,
            category = "Carbs",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 274.0, proteinG = 8.4, carbsG = 54.0, fiberG = 2.4,
                totalFatG = 1.8, saturatedFatG = 0.3, unsaturatedFatG = 1.2,
                thiaminMg = 0.22, riboflavinMg = 0.10, niacinMg = 2.9, folateUg = 30.0,
                calciumMg = 24.0, magnesiumMg = 28.0, phosphorusMg = 105.0, potassiumMg = 120.0, sodiumMg = 480.0,
                ironMg = 2.1, zincMg = 0.9, seleniumUg = 24.0
            ),
            servings = listOf(FoodServingPreset("1 palm (30g)", "۱ کف دست (۳۰ گرم)", 30.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "carb_base",
            mealSlots = setOf("Breakfast", "Snack"),
            imageKey = "breakfast"
        ),
        RichFoodItem(
            id = "mast_o_khiar",
            nameEn = "Mast-o-Khiar (Yogurt & Cucumber)",
            nameFa = "ماست و خیار",
            cuisine = FoodCuisine.IRANIAN,
            category = "Dairy",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 58.0, proteinG = 3.8, carbsG = 4.6, fiberG = 0.4,
                totalFatG = 2.5, saturatedFatG = 1.5, unsaturatedFatG = 0.8,
                vitaminAUg = 24.0, vitaminCMg = 2.2, vitaminKUg = 7.0,
                riboflavinMg = 0.16, vitaminB12Ug = 0.35, cholineMg = 14.0,
                calciumMg = 118.0, magnesiumMg = 14.0, phosphorusMg = 92.0, potassiumMg = 168.0, sodiumMg = 135.0,
                zincMg = 0.5, seleniumUg = 3.0
            ),
            servings = listOf(FoodServingPreset("1 bowl (150g)", "۱ پیاله (۱۵۰ گرم)", 150.0)),
            substitutionGroup = "dairy",
            mealSlots = setOf("Snack", "Lunch", "Dinner"),
            imageKey = "snack"
        ),
        RichFoodItem(
            id = "doogh",
            nameEn = "Doogh (Traditional Yogurt Drink)",
            nameFa = "دوغ سنتی",
            cuisine = FoodCuisine.IRANIAN,
            category = "Dairy",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 24.0, proteinG = 1.6, carbsG = 2.0,
                totalFatG = 1.0, saturatedFatG = 0.6, unsaturatedFatG = 0.3,
                riboflavinMg = 0.08, vitaminB12Ug = 0.18,
                calciumMg = 58.0, magnesiumMg = 6.0, phosphorusMg = 45.0, potassiumMg = 78.0, sodiumMg = 240.0
            ),
            servings = listOf(FoodServingPreset("1 glass (250g)", "۱ لیوان (۲۵۰ میلی‌لیتر)", 250.0)),
            substitutionGroup = "dairy",
            mealSlots = setOf("Snack", "Lunch"),
            imageKey = "snack"
        ),
        RichFoodItem(
            id = "abgoosht",
            nameEn = "Abgoosht / Dizi (Lamb & Chickpea Broth)",
            nameFa = "آبگوشت (دیزی)",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 138.0, proteinG = 8.4, carbsG = 11.2, fiberG = 2.4,
                totalFatG = 6.5, saturatedFatG = 2.7, unsaturatedFatG = 3.4,
                vitaminAUg = 12.0, vitaminCMg = 4.5,
                thiaminMg = 0.07, riboflavinMg = 0.09, niacinMg = 2.1, vitaminB6Mg = 0.14, folateUg = 34.0, vitaminB12Ug = 0.7,
                calciumMg = 24.0, magnesiumMg = 24.0, phosphorusMg = 95.0, potassiumMg = 275.0, sodiumMg = 380.0,
                ironMg = 1.4, zincMg = 1.8
            ),
            servings = listOf(FoodServingPreset("1 dizi bowl (350g)", "۱ کاسه دیزی (۳۵۰ گرم)", 350.0)),
            substitutionGroup = "stew",
            mealSlots = setOf("Lunch"),
            imageKey = "lunch"
        ),

        // ==================== CORE STAPLES (RAW & COOKED) & INTERNATIONAL ====================
        RichFoodItem(
            id = "rice_cooked",
            nameEn = "Basmati / White Rice",
            nameFa = "برنج پخته (چلو/کته)",
            cuisine = FoodCuisine.STAPLE,
            category = "Carbs",
            defaultState = CookingState.COOKED,
            rawToCookedYieldFactor = 2.8,
            per100g = NutrientProfile(
                calories = 130.0, proteinG = 2.7, carbsG = 28.2, fiberG = 0.4,
                totalFatG = 0.3, saturatedFatG = 0.1, unsaturatedFatG = 0.2,
                thiaminMg = 0.02, niacinMg = 0.4, vitaminB6Mg = 0.05, folateUg = 4.0,
                calciumMg = 10.0, magnesiumMg = 12.0, phosphorusMg = 43.0, potassiumMg = 35.0, sodiumMg = 2.0,
                ironMg = 0.2, zincMg = 0.5, seleniumUg = 7.5
            ),
            servings = listOf(FoodServingPreset("1 ladle (110g cooked)", "۱ کفگیر (۱۱۰ گرم پخته)", 110.0), FoodServingPreset("200g cooked", "۲۰۰ گرم پخته", 200.0)),
            substitutionGroup = "carb_base",
            mealSlots = setOf("Lunch", "Dinner"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "chicken_breast_cooked",
            nameEn = "Chicken Breast",
            nameFa = "سینه مرغ",
            cuisine = FoodCuisine.STAPLE,
            category = "Protein",
            defaultState = CookingState.COOKED,
            rawToCookedYieldFactor = 0.75,
            per100g = NutrientProfile(
                calories = 165.0, proteinG = 31.0, carbsG = 0.0, fiberG = 0.0,
                totalFatG = 3.6, saturatedFatG = 1.0, unsaturatedFatG = 2.2,
                vitaminAUg = 6.0, vitaminEMg = 0.3,
                thiaminMg = 0.09, riboflavinMg = 0.12, niacinMg = 13.7, vitaminB6Mg = 0.60, folateUg = 4.0, vitaminB12Ug = 0.34, cholineMg = 85.0,
                calciumMg = 15.0, magnesiumMg = 29.0, phosphorusMg = 228.0, potassiumMg = 256.0, sodiumMg = 74.0,
                ironMg = 1.0, zincMg = 1.0, copperUg = 49.0, seleniumUg = 27.6
            ),
            servings = listOf(FoodServingPreset("150g cooked", "۱۵۰ گرم پخته", 150.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "lean_protein",
            mealSlots = setOf("Lunch", "Dinner"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "salmon_cooked",
            nameEn = "Atlantic Salmon",
            nameFa = "ماهی سالمون",
            cuisine = FoodCuisine.INTERNATIONAL,
            category = "Protein",
            defaultState = CookingState.COOKED,
            rawToCookedYieldFactor = 0.80,
            per100g = NutrientProfile(
                calories = 206.0, proteinG = 22.1, carbsG = 0.0, fiberG = 0.0,
                totalFatG = 12.4, saturatedFatG = 2.5, unsaturatedFatG = 9.0,
                vitaminAUg = 69.0, vitaminDUg = 13.1, vitaminEMg = 1.1,
                thiaminMg = 0.28, riboflavinMg = 0.16, niacinMg = 8.0, vitaminB6Mg = 0.65, folateUg = 29.0, vitaminB12Ug = 2.8, cholineMg = 90.0,
                calciumMg = 15.0, magnesiumMg = 30.0, phosphorusMg = 252.0, potassiumMg = 384.0, sodiumMg = 61.0,
                ironMg = 0.4, zincMg = 0.4, seleniumUg = 41.4
            ),
            servings = listOf(FoodServingPreset("150g fillet", "۱۵۰ گرم فیله", 150.0)),
            substitutionGroup = "lean_protein",
            mealSlots = setOf("Lunch", "Dinner"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "whole_egg_cooked",
            nameEn = "Whole Egg",
            nameFa = "تخم‌مرغ کامل",
            cuisine = FoodCuisine.STAPLE,
            category = "Protein",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 155.0, proteinG = 12.6, carbsG = 1.1, fiberG = 0.0,
                totalFatG = 10.6, saturatedFatG = 3.3, unsaturatedFatG = 6.0,
                vitaminAUg = 149.0, vitaminDUg = 2.2, vitaminEMg = 1.0,
                thiaminMg = 0.07, riboflavinMg = 0.51, niacinMg = 0.1, vitaminB6Mg = 0.12, folateUg = 44.0, vitaminB12Ug = 1.11, cholineMg = 294.0,
                calciumMg = 50.0, magnesiumMg = 10.0, phosphorusMg = 172.0, potassiumMg = 126.0, sodiumMg = 124.0,
                ironMg = 1.2, zincMg = 1.0, copperUg = 70.0, seleniumUg = 30.8
            ),
            servings = listOf(FoodServingPreset("1 large egg (50g)", "۱ عدد بزرگ (۵۰ گرم)", 50.0), FoodServingPreset("2 large eggs (100g)", "۲ عدد بزرگ (۱۰۰ گرم)", 100.0)),
            substitutionGroup = "lean_protein",
            mealSlots = setOf("Breakfast", "Snack"),
            imageKey = "breakfast"
        ),
        RichFoodItem(
            id = "lean_beef_cooked",
            nameEn = "Lean Beef (93% Lean)",
            nameFa = "گوشت گوساله کم‌چرب",
            cuisine = FoodCuisine.STAPLE,
            category = "Protein",
            defaultState = CookingState.COOKED,
            rawToCookedYieldFactor = 0.74,
            per100g = NutrientProfile(
                calories = 193.0, proteinG = 26.2, carbsG = 0.0, fiberG = 0.0,
                totalFatG = 9.0, saturatedFatG = 3.8, unsaturatedFatG = 4.6,
                thiaminMg = 0.06, riboflavinMg = 0.20, niacinMg = 5.6, vitaminB6Mg = 0.42, folateUg = 8.0, vitaminB12Ug = 2.7, cholineMg = 82.0,
                calciumMg = 12.0, magnesiumMg = 22.0, phosphorusMg = 215.0, potassiumMg = 330.0, sodiumMg = 72.0,
                ironMg = 2.6, zincMg = 6.2, copperUg = 85.0, seleniumUg = 22.0
            ),
            servings = listOf(FoodServingPreset("150g cooked", "۱۵۰ گرم پخته", 150.0)),
            substitutionGroup = "red_protein",
            mealSlots = setOf("Lunch", "Dinner"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "tuna_water",
            nameEn = "Tuna Canned in Water",
            nameFa = "تن ماهی در آب",
            cuisine = FoodCuisine.INTERNATIONAL,
            category = "Protein",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 116.0, proteinG = 25.5, carbsG = 0.0,
                totalFatG = 0.8, saturatedFatG = 0.2, unsaturatedFatG = 0.4,
                vitaminDUg = 1.7, niacinMg = 10.1, vitaminB6Mg = 0.35, vitaminB12Ug = 2.9, cholineMg = 30.0,
                calciumMg = 11.0, magnesiumMg = 27.0, phosphorusMg = 163.0, potassiumMg = 237.0, sodiumMg = 247.0,
                ironMg = 1.5, zincMg = 0.8, seleniumUg = 80.4
            ),
            servings = listOf(FoodServingPreset("1 can drained (140g)", "۱ قوطی آبکش (۱۴۰ گرم)", 140.0)),
            substitutionGroup = "lean_protein",
            mealSlots = setOf("Dinner", "Lunch", "Snack"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "greek_yogurt_0",
            nameEn = "Greek / Strained Yogurt (Low-Fat)",
            nameFa = "ماست یونانی / چکیده کم‌چرب",
            cuisine = FoodCuisine.INTERNATIONAL,
            category = "Dairy",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 59.0, proteinG = 10.2, carbsG = 3.6,
                totalFatG = 0.4, saturatedFatG = 0.2, unsaturatedFatG = 0.1,
                riboflavinMg = 0.28, vitaminB12Ug = 0.75, cholineMg = 15.0,
                calciumMg = 110.0, magnesiumMg = 11.0, phosphorusMg = 135.0, potassiumMg = 141.0, sodiumMg = 36.0,
                zincMg = 0.5, seleniumUg = 9.7
            ),
            servings = listOf(FoodServingPreset("200g cup", "۲۰۰ گرم", 200.0)),
            substitutionGroup = "dairy",
            mealSlots = setOf("Breakfast", "Snack"),
            imageKey = "snack"
        ),
        RichFoodItem(
            id = "whey_isolate",
            nameEn = "Whey Protein Powder",
            nameFa = "پودر پروتئین وی",
            cuisine = FoodCuisine.INTERNATIONAL,
            category = "Protein",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 390.0, proteinG = 80.0, carbsG = 8.0, fiberG = 1.0,
                totalFatG = 4.5, saturatedFatG = 2.0, unsaturatedFatG = 1.8,
                calciumMg = 400.0, magnesiumMg = 55.0, phosphorusMg = 320.0, potassiumMg = 450.0, sodiumMg = 260.0
            ),
            servings = listOf(FoodServingPreset("1 scoop (30g)", "۱ اسکوپ (۳۰ گرم)", 30.0)),
            substitutionGroup = "lean_protein",
            mealSlots = setOf("Snack", "Breakfast"),
            imageKey = "snack"
        ),
        RichFoodItem(
            id = "lentils_cooked",
            nameEn = "Cooked Lentils",
            nameFa = "عدس پخته",
            cuisine = FoodCuisine.STAPLE,
            category = "Carbs",
            defaultState = CookingState.COOKED,
            rawToCookedYieldFactor = 2.5,
            per100g = NutrientProfile(
                calories = 116.0, proteinG = 9.0, carbsG = 20.1, fiberG = 7.9,
                totalFatG = 0.4, saturatedFatG = 0.1, unsaturatedFatG = 0.3,
                thiaminMg = 0.17, riboflavinMg = 0.07, niacinMg = 1.1, vitaminB6Mg = 0.18, folateUg = 181.0, cholineMg = 33.0,
                calciumMg = 19.0, magnesiumMg = 36.0, phosphorusMg = 180.0, potassiumMg = 369.0, sodiumMg = 2.0,
                ironMg = 3.3, zincMg = 1.3, copperUg = 251.0, seleniumUg = 2.8
            ),
            servings = listOf(FoodServingPreset("1 cup cooked (198g)", "۱ پیمانه پخته (۱۹۸ گرم)", 198.0)),
            substitutionGroup = "carb_base",
            mealSlots = setOf("Lunch", "Dinner"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "oats_raw",
            nameEn = "Rolled Oats",
            nameFa = "جو دوسر پرک",
            cuisine = FoodCuisine.STAPLE,
            category = "Carbs",
            defaultState = CookingState.RAW,
            rawToCookedYieldFactor = 2.6,
            per100g = NutrientProfile(
                calories = 389.0, proteinG = 16.9, carbsG = 66.3, fiberG = 10.6,
                totalFatG = 6.9, saturatedFatG = 1.2, unsaturatedFatG = 5.2,
                thiaminMg = 0.76, riboflavinMg = 0.14, niacinMg = 1.0, vitaminB6Mg = 0.12, folateUg = 56.0, cholineMg = 40.0,
                calciumMg = 54.0, magnesiumMg = 177.0, phosphorusMg = 523.0, potassiumMg = 429.0, sodiumMg = 2.0,
                ironMg = 4.7, zincMg = 4.0, copperUg = 626.0, seleniumUg = 28.9
            ),
            servings = listOf(FoodServingPreset("60g dry", "۶۰ گرم خشک", 60.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "carb_base",
            mealSlots = setOf("Breakfast", "Snack"),
            imageKey = "breakfast"
        ),
        RichFoodItem(
            id = "sweet_potato_cooked",
            nameEn = "Baked Sweet Potato",
            nameFa = "سیب‌زمینی شیرین تنوری",
            cuisine = FoodCuisine.INTERNATIONAL,
            category = "Carbs",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 90.0, proteinG = 2.0, carbsG = 20.7, fiberG = 3.3,
                totalFatG = 0.2, saturatedFatG = 0.05, unsaturatedFatG = 0.1,
                vitaminAUg = 961.0, vitaminCMg = 19.6, vitaminEMg = 0.7, vitaminB6Mg = 0.29,
                calciumMg = 38.0, magnesiumMg = 27.0, phosphorusMg = 54.0, potassiumMg = 475.0, sodiumMg = 36.0,
                ironMg = 0.7, copperUg = 160.0
            ),
            servings = listOf(FoodServingPreset("200g medium", "۲۰۰ گرم متوسط", 200.0)),
            substitutionGroup = "carb_base",
            mealSlots = setOf("Lunch", "Dinner", "Snack"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "quinoa_cooked",
            nameEn = "Cooked Quinoa",
            nameFa = "کینوا پخته",
            cuisine = FoodCuisine.INTERNATIONAL,
            category = "Carbs",
            defaultState = CookingState.COOKED,
            rawToCookedYieldFactor = 3.0,
            per100g = NutrientProfile(
                calories = 120.0, proteinG = 4.4, carbsG = 21.3, fiberG = 2.8,
                totalFatG = 1.9, saturatedFatG = 0.2, unsaturatedFatG = 1.5,
                vitaminEMg = 0.6, thiaminMg = 0.11, riboflavinMg = 0.11, vitaminB6Mg = 0.12, folateUg = 42.0,
                calciumMg = 17.0, magnesiumMg = 64.0, phosphorusMg = 152.0, potassiumMg = 172.0, sodiumMg = 7.0,
                ironMg = 1.5, zincMg = 1.1, copperUg = 192.0
            ),
            servings = listOf(FoodServingPreset("1 cup (185g)", "۱ پیمانه (۱۸۵ گرم)", 185.0)),
            substitutionGroup = "carb_base",
            mealSlots = setOf("Lunch", "Dinner"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "olive_oil",
            nameEn = "Extra Virgin Olive Oil",
            nameFa = "روغن زیتون فرابکر",
            cuisine = FoodCuisine.STAPLE,
            category = "Healthy Fat",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 884.0, totalFatG = 100.0, saturatedFatG = 13.8, unsaturatedFatG = 83.5,
                vitaminEMg = 14.4, vitaminKUg = 60.2
            ),
            servings = listOf(FoodServingPreset("1 tbsp (14g)", "۱ قاشق غذاخوری (۱۴ گرم)", 14.0)),
            substitutionGroup = "fat_source",
            mealSlots = setOf("Lunch", "Dinner"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "walnuts",
            nameEn = "Walnuts",
            nameFa = "مغز گردو",
            cuisine = FoodCuisine.STAPLE,
            category = "Healthy Fat",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 654.0, proteinG = 15.2, carbsG = 13.7, fiberG = 6.7,
                totalFatG = 65.2, saturatedFatG = 6.1, unsaturatedFatG = 56.1,
                vitaminEMg = 0.7, thiaminMg = 0.34, vitaminB6Mg = 0.54, folateUg = 98.0, cholineMg = 39.0,
                calciumMg = 98.0, magnesiumMg = 158.0, phosphorusMg = 346.0, potassiumMg = 441.0, sodiumMg = 2.0,
                ironMg = 2.9, zincMg = 3.1, copperUg = 1586.0, seleniumUg = 4.9
            ),
            servings = listOf(FoodServingPreset("30g handful", "۳۰ گرم", 30.0)),
            substitutionGroup = "fat_source",
            mealSlots = setOf("Breakfast", "Snack"),
            imageKey = "snack"
        ),
        RichFoodItem(
            id = "almonds",
            nameEn = "Almonds",
            nameFa = "بادام درختی",
            cuisine = FoodCuisine.STAPLE,
            category = "Healthy Fat",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 579.0, proteinG = 21.2, carbsG = 21.6, fiberG = 12.5,
                totalFatG = 49.9, saturatedFatG = 3.8, unsaturatedFatG = 43.7,
                vitaminEMg = 25.6, riboflavinMg = 1.14, niacinMg = 3.6, folateUg = 44.0, cholineMg = 52.0,
                calciumMg = 269.0, magnesiumMg = 270.0, phosphorusMg = 481.0, potassiumMg = 733.0, sodiumMg = 1.0,
                ironMg = 3.7, zincMg = 3.1, copperUg = 1031.0, seleniumUg = 4.1
            ),
            servings = listOf(FoodServingPreset("28g (23 almonds)", "۲۸ گرم", 28.0)),
            substitutionGroup = "fat_source",
            mealSlots = setOf("Snack", "Breakfast"),
            imageKey = "snack"
        ),
        RichFoodItem(
            id = "broccoli_cooked",
            nameEn = "Steamed Broccoli",
            nameFa = "کلم بروکلی بخارپز",
            cuisine = FoodCuisine.INTERNATIONAL,
            category = "Veg & Fruit",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 35.0, proteinG = 2.4, carbsG = 7.2, fiberG = 3.3,
                totalFatG = 0.4, saturatedFatG = 0.1, unsaturatedFatG = 0.2,
                vitaminAUg = 77.0, vitaminCMg = 64.9, vitaminEMg = 1.5, vitaminKUg = 141.0,
                riboflavinMg = 0.12, vitaminB6Mg = 0.20, folateUg = 108.0, cholineMg = 40.0,
                calciumMg = 40.0, magnesiumMg = 21.0, phosphorusMg = 67.0, potassiumMg = 293.0, sodiumMg = 41.0,
                ironMg = 0.7, zincMg = 0.5, seleniumUg = 1.6
            ),
            servings = listOf(FoodServingPreset("150g side", "۱۵۰ گرم", 150.0)),
            substitutionGroup = "veg_dish",
            mealSlots = setOf("Lunch", "Dinner"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "spinach_raw",
            nameEn = "Fresh Spinach",
            nameFa = "اسفناج تازه",
            cuisine = FoodCuisine.STAPLE,
            category = "Veg & Fruit",
            defaultState = CookingState.RAW,
            rawToCookedYieldFactor = 0.75,
            per100g = NutrientProfile(
                calories = 23.0, proteinG = 2.9, carbsG = 3.6, fiberG = 2.2,
                totalFatG = 0.4, vitaminAUg = 469.0, vitaminCMg = 28.1, vitaminEMg = 2.0, vitaminKUg = 483.0,
                riboflavinMg = 0.19, vitaminB6Mg = 0.20, folateUg = 194.0,
                calciumMg = 99.0, magnesiumMg = 79.0, phosphorusMg = 49.0, potassiumMg = 558.0, sodiumMg = 79.0,
                ironMg = 2.7, zincMg = 0.5, copperUg = 130.0
            ),
            servings = listOf(FoodServingPreset("60g bowl", "۶۰ گرم", 60.0)),
            substitutionGroup = "veg_dish",
            mealSlots = setOf("Breakfast", "Lunch", "Dinner"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "banana",
            nameEn = "Banana",
            nameFa = "موز",
            cuisine = FoodCuisine.STAPLE,
            category = "Veg & Fruit",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 89.0, proteinG = 1.1, carbsG = 22.8, fiberG = 2.6,
                totalFatG = 0.3, vitaminCMg = 8.7, vitaminB6Mg = 0.37, folateUg = 20.0,
                calciumMg = 5.0, magnesiumMg = 27.0, phosphorusMg = 22.0, potassiumMg = 358.0, sodiumMg = 1.0,
                copperUg = 78.0
            ),
            servings = listOf(FoodServingPreset("1 medium (118g)", "۱ عدد متوسط (۱۱۸ گرم)", 118.0)),
            substitutionGroup = "carb_base",
            mealSlots = setOf("Breakfast", "Snack"),
            imageKey = "snack"
        ),
        RichFoodItem(
            id = "avocado",
            nameEn = "Avocado",
            nameFa = "آووکادو",
            cuisine = FoodCuisine.INTERNATIONAL,
            category = "Healthy Fat",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 160.0, proteinG = 2.0, carbsG = 8.5, fiberG = 6.7,
                totalFatG = 14.7, saturatedFatG = 2.1, unsaturatedFatG = 11.6,
                vitaminCMg = 10.0, vitaminEMg = 2.1, vitaminKUg = 21.0,
                riboflavinMg = 0.13, niacinMg = 1.7, vitaminB6Mg = 0.26, folateUg = 81.0,
                calciumMg = 12.0, magnesiumMg = 29.0, phosphorusMg = 52.0, potassiumMg = 485.0, sodiumMg = 7.0,
                ironMg = 0.6, zincMg = 0.6, copperUg = 190.0
            ),
            servings = listOf(FoodServingPreset("1/2 avocado (75g)", "نصف عدد (۷۵ گرم)", 75.0)),
            substitutionGroup = "fat_source",
            mealSlots = setOf("Breakfast", "Dinner", "Snack"),
            imageKey = "breakfast"
        ),
        RichFoodItem(
            id = "tofu_firm",
            nameEn = "Firm Tofu",
            nameFa = "توفو",
            cuisine = FoodCuisine.INTERNATIONAL,
            category = "Protein",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 144.0, proteinG = 17.3, carbsG = 2.8, fiberG = 2.3,
                totalFatG = 8.7, saturatedFatG = 1.3, unsaturatedFatG = 6.9,
                calciumMg = 683.0, magnesiumMg = 58.0, phosphorusMg = 190.0, potassiumMg = 237.0, sodiumMg = 14.0,
                ironMg = 2.7, zincMg = 1.6, copperUg = 378.0, seleniumUg = 17.4
            ),
            servings = listOf(FoodServingPreset("150g block", "۱۵۰ گرم", 150.0)),
            substitutionGroup = "lean_protein",
            mealSlots = setOf("Lunch", "Dinner"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "red_kidney_beans",
            nameEn = "Cooked Red Kidney Beans",
            nameFa = "لوبیا قرمز پخته",
            cuisine = FoodCuisine.IRANIAN,
            category = "Carbs",
            defaultState = CookingState.COOKED,
            rawToCookedYieldFactor = 2.4,
            per100g = NutrientProfile(
                calories = 127.0, proteinG = 8.7, carbsG = 22.8, fiberG = 6.4,
                totalFatG = 0.5, folateUg = 130.0, calciumMg = 28.0, magnesiumMg = 45.0,
                potassiumMg = 403.0, ironMg = 2.9, zincMg = 1.0, seleniumUg = 1.2
            ),
            servings = listOf(FoodServingPreset("1 cup (177g)", "۱ پیمانه (۱۷۷ گرم)", 177.0)),
            substitutionGroup = "carb_base",
            mealSlots = setOf("Lunch", "Dinner"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "kashk_liquid",
            nameEn = "Pasteurized Liquid Kashk",
            nameFa = "کشک پاستوریزه",
            cuisine = FoodCuisine.IRANIAN,
            category = "Dairy",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 110.0, proteinG = 13.5, carbsG = 4.0, fiberG = 0.0,
                totalFatG = 4.2, calciumMg = 380.0, phosphorusMg = 240.0, sodiumMg = 520.0,
                potassiumMg = 140.0, vitaminB12Ug = 0.7
            ),
            servings = listOf(FoodServingPreset("2 tbsp (30g)", "۲ قاشق غذاخوری (۳۰ گرم)", 30.0)),
            substitutionGroup = "dairy_protein",
            mealSlots = setOf("Dinner", "Snack"),
            imageKey = "snack"
        ),
        RichFoodItem(
            id = "dates_mazafati",
            nameEn = "Mazafati Bam Dates",
            nameFa = "خرمای مضافتی بم",
            cuisine = FoodCuisine.IRANIAN,
            category = "Veg & Fruit",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 277.0, proteinG = 1.8, carbsG = 75.0, fiberG = 6.7,
                totalFatG = 0.2, potassiumMg = 696.0, magnesiumMg = 54.0, calciumMg = 64.0,
                ironMg = 0.9, vitaminB6Mg = 0.25
            ),
            servings = listOf(FoodServingPreset("3 dates (30g)", "۳ عدد خرما (۳۰ گرم)", 30.0)),
            substitutionGroup = "carb_base",
            mealSlots = setOf("Breakfast", "Snack"),
            imageKey = "snack"
        ),
        RichFoodItem(
            id = "eggplant_roasted",
            nameEn = "Roasted Eggplant (Aubergine)",
            nameFa = "بادمجان کبابی",
            cuisine = FoodCuisine.IRANIAN,
            category = "Veg & Fruit",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 35.0, proteinG = 0.8, carbsG = 8.7, fiberG = 2.5,
                totalFatG = 0.2, potassiumMg = 123.0, magnesiumMg = 11.0, folateUg = 14.0,
                vitaminCMg = 1.3, vitaminKUg = 2.9
            ),
            servings = listOf(FoodServingPreset("1 cup (100g)", "۱ پیمانه (۱۰۰ گرم)", 100.0)),
            substitutionGroup = "veg_dish",
            mealSlots = setOf("Dinner", "Lunch"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "sabzi_herbs_fresh",
            nameEn = "Fresh Persian Sabzi Herbs",
            nameFa = "سبزیجات معطر تازه (جعفری، گشنیز، تره)",
            cuisine = FoodCuisine.IRANIAN,
            category = "Veg & Fruit",
            defaultState = CookingState.RAW,
            per100g = NutrientProfile(
                calories = 32.0, proteinG = 2.6, carbsG = 5.4, fiberG = 3.0,
                totalFatG = 0.4, vitaminCMg = 85.0, vitaminKUg = 900.0, folateUg = 110.0,
                potassiumMg = 450.0, calciumMg = 110.0, ironMg = 3.5
            ),
            servings = listOf(FoodServingPreset("1 bunch / cup (50g)", "۱ دسته کوچک (۵۰ گرم)", 50.0)),
            substitutionGroup = "veg_dish",
            mealSlots = setOf("Breakfast", "Lunch", "Dinner"),
            imageKey = "breakfast"
        ),
        // ==================== EXPANDED IRANIAN MEALS BY SLOT (v1.2.9) ====================
        RichFoodItem(
            id = "adasi_persian",
            nameEn = "Adasi (Spiced Persian Lentil Breakfast Stew)",
            nameFa = "عدسی سنتی ایرانی",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 108.0, proteinG = 6.9, carbsG = 15.8, fiberG = 5.6, totalFatG = 1.9, saturatedFatG = 0.3, unsaturatedFatG = 1.4, vitaminCMg = 2.5, thiaminMg = 0.14, folateUg = 128.0, calciumMg = 22.0, magnesiumMg = 31.0, phosphorusMg = 132.0, potassiumMg = 295.0, sodiumMg = 240.0, ironMg = 2.6, zincMg = 1.0, copperUg = 185.0
            ),
            servings = listOf(FoodServingPreset("1 bowl (250g)", "۱ کاسه (۲۵۰ گرم)", 250.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "carb_base",
            mealSlots = setOf("Breakfast", "Dinner"),
            imageKey = "breakfast"
        ),
        RichFoodItem(
            id = "lobia_pookhteh",
            nameEn = "Lobia Chiti (Persian Pinto Bean Breakfast)",
            nameFa = "خوراک لوبیا چیتی با قارچ",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 118.0, proteinG = 6.4, carbsG = 17.5, fiberG = 5.8, totalFatG = 2.4, saturatedFatG = 0.4, unsaturatedFatG = 1.8, vitaminCMg = 3.8, folateUg = 112.0, calciumMg = 34.0, magnesiumMg = 38.0, phosphorusMg = 120.0, potassiumMg = 340.0, sodiumMg = 270.0, ironMg = 1.9, zincMg = 0.9
            ),
            servings = listOf(FoodServingPreset("1 bowl (240g)", "۱ کاسه (۲۴۰ گرم)", 240.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "carb_base",
            mealSlots = setOf("Breakfast", "Snack"),
            imageKey = "breakfast"
        ),
        RichFoodItem(
            id = "omelet_tomato_ir",
            nameEn = "Persian Tomato Omelet (Omelet Gojeh)",
            nameFa = "املت گوجه‌فرنگی ایرانی",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 134.0, proteinG = 7.4, carbsG = 3.9, fiberG = 0.8, totalFatG = 9.8, saturatedFatG = 2.6, unsaturatedFatG = 6.6, vitaminAUg = 118.0, vitaminCMg = 12.0, vitaminDUg = 1.2, vitaminEMg = 1.3, riboflavinMg = 0.28, vitaminB12Ug = 0.62, cholineMg = 155.0, calciumMg = 34.0, potassiumMg = 210.0, sodiumMg = 310.0, ironMg = 0.9, zincMg = 0.7, seleniumUg = 17.0
            ),
            servings = listOf(FoodServingPreset("1 pan (200g)", "۱ تابه (۲۰۰ گرم)", 200.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "lean_protein",
            mealSlots = setOf("Breakfast"),
            imageKey = "breakfast"
        ),
        RichFoodItem(
            id = "nargesi_spinach",
            nameEn = "Nargesi Esfenaj (Persian Spinach & Eggs)",
            nameFa = "نرگسی اسفناج",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 126.0, proteinG = 8.2, carbsG = 3.4, fiberG = 1.8, totalFatG = 9.1, saturatedFatG = 2.3, unsaturatedFatG = 6.2, vitaminAUg = 340.0, vitaminCMg = 14.0, vitaminDUg = 1.0, vitaminEMg = 1.8, vitaminKUg = 240.0, folateUg = 115.0, cholineMg = 148.0, calciumMg = 72.0, magnesiumMg = 46.0, potassiumMg = 350.0, sodiumMg = 260.0, ironMg = 2.3, zincMg = 0.8
            ),
            servings = listOf(FoodServingPreset("1 serving (220g)", "۱ پرس (۲۲۰ گرم)", 220.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "lean_protein",
            mealSlots = setOf("Breakfast", "Dinner"),
            imageKey = "breakfast"
        ),
        RichFoodItem(
            id = "haleem_wheat",
            nameEn = "Haleem (Persian Slow-Cooked Wheat & Turkey)",
            nameFa = "حلیم گندم و بوقلمون (بدون شکر)",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 128.0, proteinG = 8.8, carbsG = 15.2, fiberG = 2.4, totalFatG = 3.4, saturatedFatG = 0.9, unsaturatedFatG = 2.2, thiaminMg = 0.14, niacinMg = 3.2, vitaminB6Mg = 0.22, calciumMg = 18.0, magnesiumMg = 34.0, phosphorusMg = 125.0, potassiumMg = 175.0, sodiumMg = 260.0, ironMg = 1.4, zincMg = 1.3, seleniumUg = 18.0
            ),
            servings = listOf(FoodServingPreset("1 bowl (280g)", "۱ کاسه (۲۸۰ گرم)", 280.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "mixed_meal",
            mealSlots = setOf("Breakfast"),
            imageKey = "breakfast"
        ),
        RichFoodItem(
            id = "panir_gerdoo_sangak",
            nameEn = "Panir, Walnut & Sangak Breakfast Plate",
            nameFa = "نان سنگک، پنیر لیقوان و گردو",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 286.0, proteinG = 12.2, carbsG = 28.4, fiberG = 3.6, totalFatG = 13.8, saturatedFatG = 4.8, unsaturatedFatG = 8.1, vitaminB12Ug = 0.6, folateUg = 32.0, calciumMg = 210.0, magnesiumMg = 58.0, phosphorusMg = 220.0, potassiumMg = 210.0, sodiumMg = 520.0, ironMg = 2.1, zincMg = 1.8
            ),
            servings = listOf(FoodServingPreset("1 plate (120g)", "۱ بشقاب (۱۲۰ گرم)", 120.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "dairy",
            mealSlots = setOf("Breakfast", "Snack"),
            imageKey = "breakfast"
        ),
        RichFoodItem(
            id = "ardeh_shireh",
            nameEn = "Ardeh & Grape Syrup (Tahini & Shireh)",
            nameFa = "ارده و شیره انگور",
            cuisine = FoodCuisine.IRANIAN,
            category = "Healthy Fat",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 445.0, proteinG = 9.4, carbsG = 44.0, fiberG = 4.8, totalFatG = 26.8, saturatedFatG = 3.8, unsaturatedFatG = 21.8, thiaminMg = 0.62, vitaminEMg = 1.5, folateUg = 49.0, calciumMg = 245.0, magnesiumMg = 68.0, phosphorusMg = 380.0, potassiumMg = 360.0, sodiumMg = 24.0, ironMg = 4.9, zincMg = 2.5
            ),
            servings = listOf(FoodServingPreset("2 tbsp (40g)", "۲ قاشق غذاخوری (۴۰ گرم)", 40.0), FoodServingPreset("1 tbsp (20g)", "۱ قاشق غذاخوری (۲۰ گرم)", 20.0)),
            substitutionGroup = "fat_source",
            mealSlots = setOf("Breakfast", "Snack"),
            imageKey = "breakfast"
        ),
        RichFoodItem(
            id = "khagineh_date",
            nameEn = "Date & Egg Scramble (Khormah va Tokhmemorgh)",
            nameFa = "خرما و تخم‌مرغ (خاگینه خرما)",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 215.0, proteinG = 7.8, carbsG = 28.5, fiberG = 2.6, totalFatG = 7.9, saturatedFatG = 2.4, unsaturatedFatG = 4.8, vitaminAUg = 90.0, vitaminDUg = 1.3, vitaminB6Mg = 0.19, cholineMg = 170.0, calciumMg = 52.0, magnesiumMg = 28.0, potassiumMg = 345.0, sodiumMg = 95.0, ironMg = 1.1, zincMg = 0.8
            ),
            servings = listOf(FoodServingPreset("1 serving (150g)", "۱ پرس (۱۵۰ گرم)", 150.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "mixed_meal",
            mealSlots = setOf("Breakfast"),
            imageKey = "breakfast"
        ),
        RichFoodItem(
            id = "kabab_barg",
            nameEn = "Kabab Barg (Grilled Saffron Lamb/Beef Fillet)",
            nameFa = "کباب برگ زعفرانی",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            rawToCookedYieldFactor = 0.74,
            per100g = NutrientProfile(
                calories = 208.0, proteinG = 28.5, carbsG = 0.8, fiberG = 0.1, totalFatG = 9.8, saturatedFatG = 3.9, unsaturatedFatG = 5.3, niacinMg = 6.4, vitaminB6Mg = 0.48, vitaminB12Ug = 2.4, cholineMg = 88.0, calciumMg = 14.0, magnesiumMg = 24.0, phosphorusMg = 225.0, potassiumMg = 340.0, sodiumMg = 290.0, ironMg = 2.8, zincMg = 5.4, seleniumUg = 23.0
            ),
            servings = listOf(FoodServingPreset("1 skewer (180g)", "۱ سیخ (۱۸۰ گرم)", 180.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "red_protein",
            mealSlots = setOf("Lunch", "Dinner"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "kabab_soltani",
            nameEn = "Kabab Soltani (Barg + Koobideh Combo)",
            nameFa = "کباب سلطانی",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            rawToCookedYieldFactor = 0.74,
            per100g = NutrientProfile(
                calories = 244.0, proteinG = 23.8, carbsG = 1.8, fiberG = 0.2, totalFatG = 15.6, saturatedFatG = 6.6, unsaturatedFatG = 8.1, niacinMg = 5.9, vitaminB6Mg = 0.39, vitaminB12Ug = 2.3, cholineMg = 82.0, calciumMg = 16.0, magnesiumMg = 22.0, phosphorusMg = 198.0, potassiumMg = 312.0, sodiumMg = 355.0, ironMg = 2.5, zincMg = 4.9, seleniumUg = 20.0
            ),
            servings = listOf(FoodServingPreset("1 plate (290g)", "۱ پرس (۲۹۰ گرم)", 290.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "red_protein",
            mealSlots = setOf("Lunch"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "baghali_polo_mahicheh",
            nameEn = "Baghali Polo ba Mahicheh (Dill Rice & Lamb Shank)",
            nameFa = "باقالی‌پلو با ماهیچه",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 176.0, proteinG = 11.6, carbsG = 17.8, fiberG = 1.8, totalFatG = 6.4, saturatedFatG = 2.4, unsaturatedFatG = 3.5, vitaminAUg = 24.0, vitaminCMg = 3.5, folateUg = 36.0, vitaminB12Ug = 1.1, calciumMg = 24.0, magnesiumMg = 26.0, phosphorusMg = 125.0, potassiumMg = 235.0, sodiumMg = 310.0, ironMg = 1.4, zincMg = 2.2
            ),
            servings = listOf(FoodServingPreset("1 plate (400g)", "۱ بشقاب (۴۰۰ گرم)", 400.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "mixed_meal",
            mealSlots = setOf("Lunch"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "tahchin_morgh",
            nameEn = "Tahchin Morgh (Saffron Yogurt Chicken Rice Cake)",
            nameFa = "ته‌چین مرغ زعفرانی",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 192.0, proteinG = 10.6, carbsG = 21.4, fiberG = 0.5, totalFatG = 7.0, saturatedFatG = 2.4, unsaturatedFatG = 4.1, vitaminAUg = 42.0, riboflavinMg = 0.16, vitaminB12Ug = 0.4, cholineMg = 68.0, calciumMg = 48.0, magnesiumMg = 20.0, phosphorusMg = 120.0, potassiumMg = 170.0, sodiumMg = 295.0, ironMg = 0.8, zincMg = 0.9
            ),
            servings = listOf(FoodServingPreset("1 slice (260g)", "۱ برش (۲۶۰ گرم)", 260.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "mixed_meal",
            mealSlots = setOf("Lunch", "Dinner"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "loobia_polo",
            nameEn = "Loobia Polo (Green Bean, Tomato & Meat Rice)",
            nameFa = "لوبیاپلو با گوشت",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 154.0, proteinG = 7.2, carbsG = 20.6, fiberG = 1.9, totalFatG = 4.6, saturatedFatG = 1.3, unsaturatedFatG = 3.0, vitaminAUg = 28.0, vitaminCMg = 5.8, vitaminKUg = 16.0, folateUg = 24.0, vitaminB12Ug = 0.6, calciumMg = 22.0, magnesiumMg = 22.0, potassiumMg = 210.0, sodiumMg = 260.0, ironMg = 1.2, zincMg = 1.5
            ),
            servings = listOf(FoodServingPreset("1 plate (320g)", "۱ بشقاب (۳۲۰ گرم)", 320.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "mixed_meal",
            mealSlots = setOf("Lunch"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "kalam_polo",
            nameEn = "Kalam Polo Shirazi (Cabbage, Herb & Meatball Rice)",
            nameFa = "کلم‌پلو شیرازی",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 148.0, proteinG = 6.9, carbsG = 19.2, fiberG = 2.2, totalFatG = 4.8, saturatedFatG = 1.5, unsaturatedFatG = 3.0, vitaminCMg = 14.0, vitaminKUg = 46.0, folateUg = 30.0, vitaminB12Ug = 0.5, calciumMg = 34.0, magnesiumMg = 22.0, potassiumMg = 215.0, sodiumMg = 275.0, ironMg = 1.3, zincMg = 1.3
            ),
            servings = listOf(FoodServingPreset("1 plate (300g)", "۱ بشقاب (۳۰۰ گرم)", 300.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "mixed_meal",
            mealSlots = setOf("Lunch", "Dinner"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "khoresh_karafs",
            nameEn = "Khoresh Karafs (Persian Celery & Herb Stew)",
            nameFa = "خورشت کرفس",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 116.0, proteinG = 8.4, carbsG = 5.6, fiberG = 2.1, totalFatG = 6.6, saturatedFatG = 1.9, unsaturatedFatG = 4.2, vitaminAUg = 92.0, vitaminCMg = 9.5, vitaminKUg = 64.0, folateUg = 42.0, vitaminB12Ug = 0.6, calciumMg = 36.0, magnesiumMg = 24.0, potassiumMg = 280.0, sodiumMg = 310.0, ironMg = 1.6, zincMg = 1.6
            ),
            servings = listOf(FoodServingPreset("1 bowl (250g)", "۱ کاسه (۲۵۰ گرم)", 250.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "stew",
            mealSlots = setOf("Lunch"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "khoresh_bademjan",
            nameEn = "Khoresh Bademjan (Tomato Eggplant & Meat Stew)",
            nameFa = "خورشت بادمجان",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 134.0, proteinG = 7.8, carbsG = 7.6, fiberG = 2.4, totalFatG = 8.0, saturatedFatG = 2.0, unsaturatedFatG = 5.4, vitaminAUg = 38.0, vitaminCMg = 7.4, vitaminEMg = 1.2, folateUg = 28.0, vitaminB12Ug = 0.55, calciumMg = 22.0, magnesiumMg = 20.0, potassiumMg = 265.0, sodiumMg = 320.0, ironMg = 1.3, zincMg = 1.4
            ),
            servings = listOf(FoodServingPreset("1 bowl (250g)", "۱ کاسه (۲۵۰ گرم)", 250.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "stew",
            mealSlots = setOf("Lunch", "Dinner"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "albaloo_polo",
            nameEn = "Albaloo Polo ba Morgh (Sour Cherry Rice & Chicken)",
            nameFa = "آلبالوپلو با مرغ",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 166.0, proteinG = 9.8, carbsG = 22.4, fiberG = 1.1, totalFatG = 3.9, saturatedFatG = 0.9, unsaturatedFatG = 2.7, vitaminAUg = 22.0, vitaminCMg = 4.8, niacinMg = 3.9, vitaminB6Mg = 0.24, calciumMg = 18.0, magnesiumMg = 20.0, potassiumMg = 225.0, sodiumMg = 255.0, ironMg = 0.9, zincMg = 0.8
            ),
            servings = listOf(FoodServingPreset("1 plate (340g)", "۱ بشقاب (۳۴۰ گرم)", 340.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "mixed_meal",
            mealSlots = setOf("Lunch"),
            imageKey = "lunch"
        ),
        RichFoodItem(
            id = "soup_jo",
            nameEn = "Soup-e Jo (Persian Barley & Chicken Soup)",
            nameFa = "سوپ جو ایرانی",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 78.0, proteinG = 4.4, carbsG = 11.2, fiberG = 2.1, totalFatG = 1.7, saturatedFatG = 0.4, unsaturatedFatG = 1.1, vitaminAUg = 98.0, vitaminCMg = 5.2, thiaminMg = 0.08, folateUg = 18.0, calciumMg = 18.0, magnesiumMg = 19.0, potassiumMg = 168.0, sodiumMg = 290.0, ironMg = 0.7, zincMg = 0.6
            ),
            servings = listOf(FoodServingPreset("1 bowl (300g)", "۱ کاسه (۳۰۰ گرم)", 300.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "stew",
            mealSlots = setOf("Dinner"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "khorak_morgh",
            nameEn = "Khorak-e Morgh (Roasted Chicken & Veggies)",
            nameFa = "خوراک مرغ و سبزیجات",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 122.0, proteinG = 14.8, carbsG = 6.4, fiberG = 1.5, totalFatG = 4.1, saturatedFatG = 0.9, unsaturatedFatG = 2.8, vitaminAUg = 85.0, vitaminCMg = 11.2, niacinMg = 6.4, vitaminB6Mg = 0.36, calciumMg = 18.0, magnesiumMg = 22.0, potassiumMg = 265.0, sodiumMg = 250.0, ironMg = 0.9, zincMg = 0.9
            ),
            servings = listOf(FoodServingPreset("1 plate (280g)", "۱ بشقاب (۲۸۰ گرم)", 280.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "lean_protein",
            mealSlots = setOf("Dinner", "Lunch"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "kotlet_ir",
            nameEn = "Kotlet (Persian Meat & Potato Patties)",
            nameFa = "کتلت گوشت ایرانی",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            rawToCookedYieldFactor = 0.85,
            per100g = NutrientProfile(
                calories = 218.0, proteinG = 13.4, carbsG = 16.5, fiberG = 1.8, totalFatG = 10.8, saturatedFatG = 3.2, unsaturatedFatG = 6.9, vitaminCMg = 6.2, niacinMg = 3.2, vitaminB6Mg = 0.28, vitaminB12Ug = 0.95, cholineMg = 58.0, calciumMg = 20.0, magnesiumMg = 24.0, potassiumMg = 315.0, sodiumMg = 360.0, ironMg = 1.7, zincMg = 2.5
            ),
            servings = listOf(FoodServingPreset("2 patties (160g)", "۲ عدد (۱۶۰ گرم)", 160.0), FoodServingPreset("1 patty (80g)", "۱ عدد (۸۰ گرم)", 80.0)),
            substitutionGroup = "red_protein",
            mealSlots = setOf("Dinner", "Snack"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "kookoo_sibzamini",
            nameEn = "Kookoo Sibzamini (Persian Potato Frittata)",
            nameFa = "کوکو سیب‌زمینی",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 176.0, proteinG = 6.2, carbsG = 17.8, fiberG = 2.0, totalFatG = 9.0, saturatedFatG = 1.9, unsaturatedFatG = 6.4, vitaminCMg = 10.5, vitaminB6Mg = 0.25, cholineMg = 115.0, calciumMg = 22.0, magnesiumMg = 22.0, potassiumMg = 340.0, sodiumMg = 285.0, ironMg = 0.9, zincMg = 0.6
            ),
            servings = listOf(FoodServingPreset("2 patties (150g)", "۲ عدد (۱۵۰ گرم)", 150.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "carb_base",
            mealSlots = setOf("Dinner", "Breakfast"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "dolmeh_barg",
            nameEn = "Dolmeh Barg Mo (Stuffed Grape Leaves)",
            nameFa = "دلمه برگ مو",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            per100g = NutrientProfile(
                calories = 162.0, proteinG = 7.4, carbsG = 16.2, fiberG = 3.2, totalFatG = 7.6, saturatedFatG = 2.1, unsaturatedFatG = 5.0, vitaminAUg = 135.0, vitaminCMg = 8.2, vitaminKUg = 92.0, folateUg = 48.0, calciumMg = 48.0, magnesiumMg = 28.0, potassiumMg = 210.0, sodiumMg = 330.0, ironMg = 1.9, zincMg = 1.2
            ),
            servings = listOf(FoodServingPreset("5 pieces (200g)", "۵ عدد (۲۰۰ گرم)", 200.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "mixed_meal",
            mealSlots = setOf("Dinner", "Lunch"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "salad_olivieh_light",
            nameEn = "Light Salad Olivieh (Chicken & Yogurt Olivier)",
            nameFa = "سالاد الویه رژیمی (با ماست یونانی)",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 138.0, proteinG = 11.8, carbsG = 12.6, fiberG = 2.1, totalFatG = 4.4, saturatedFatG = 1.0, unsaturatedFatG = 3.0, vitaminAUg = 110.0, vitaminCMg = 7.5, vitaminB12Ug = 0.45, cholineMg = 68.0, calciumMg = 46.0, magnesiumMg = 21.0, potassiumMg = 260.0, sodiumMg = 310.0, ironMg = 0.9, zincMg = 0.9
            ),
            servings = listOf(FoodServingPreset("1 bowl (200g)", "۱ کاسه (۲۰۰ گرم)", 200.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "mixed_meal",
            mealSlots = setOf("Dinner", "Snack"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "salad_shirazi",
            nameEn = "Salad Shirazi (Cucumber, Tomato, Onion & Lime)",
            nameFa = "سالاد شیرازی",
            cuisine = FoodCuisine.IRANIAN,
            category = "Veg & Fruit",
            defaultState = CookingState.RAW,
            per100g = NutrientProfile(
                calories = 28.0, proteinG = 0.9, carbsG = 5.2, fiberG = 1.2, totalFatG = 0.5, vitaminAUg = 38.0, vitaminCMg = 14.5, vitaminKUg = 12.0, folateUg = 16.0, calciumMg = 16.0, magnesiumMg = 13.0, potassiumMg = 205.0, sodiumMg = 85.0
            ),
            servings = listOf(FoodServingPreset("1 bowl (150g)", "۱ کاسه (۱۵۰ گرم)", 150.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "veg_dish",
            mealSlots = setOf("Dinner", "Lunch"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "shami_kebab",
            nameEn = "Shami Kebab (Persian Chickpea & Meat Patties)",
            nameFa = "شامی کباب ایرانی",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.COOKED,
            rawToCookedYieldFactor = 0.85,
            per100g = NutrientProfile(
                calories = 204.0, proteinG = 15.6, carbsG = 13.2, fiberG = 3.4, totalFatG = 9.8, saturatedFatG = 2.8, unsaturatedFatG = 6.4, folateUg = 64.0, vitaminB12Ug = 1.1, cholineMg = 64.0, calciumMg = 28.0, magnesiumMg = 32.0, potassiumMg = 310.0, sodiumMg = 340.0, ironMg = 2.2, zincMg = 2.8
            ),
            servings = listOf(FoodServingPreset("2 patties (150g)", "۲ عدد (۱۵۰ گرم)", 150.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "red_protein",
            mealSlots = setOf("Dinner"),
            imageKey = "dinner"
        ),
        RichFoodItem(
            id = "pistachio_raw",
            nameEn = "Raw Iranian Pistachios (Peste)",
            nameFa = "پسته خام ایرانی",
            cuisine = FoodCuisine.IRANIAN,
            category = "Healthy Fat",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 560.0, proteinG = 20.2, carbsG = 27.2, fiberG = 10.6, totalFatG = 45.3, saturatedFatG = 5.9, unsaturatedFatG = 37.0, thiaminMg = 0.87, vitaminB6Mg = 1.7, folateUg = 51.0, vitaminEMg = 2.9, calciumMg = 105.0, magnesiumMg = 121.0, phosphorusMg = 490.0, potassiumMg = 1025.0, sodiumMg = 1.0, ironMg = 3.9, zincMg = 2.2, copperUg = 1300.0
            ),
            servings = listOf(FoodServingPreset("30g handful", "۳۰ گرم (یک مشت)", 30.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "fat_source",
            mealSlots = setOf("Snack"),
            imageKey = "snack"
        ),
        RichFoodItem(
            id = "ajil_mix",
            nameEn = "Persian Ajil (Mixed Nuts & Dried Fruit)",
            nameFa = "آجیل مخلوط ایرانی (کم‌نمک)",
            cuisine = FoodCuisine.IRANIAN,
            category = "Healthy Fat",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 548.0, proteinG = 17.5, carbsG = 26.8, fiberG = 8.4, totalFatG = 43.2, saturatedFatG = 4.9, unsaturatedFatG = 35.8, vitaminEMg = 9.8, thiaminMg = 0.45, vitaminB6Mg = 0.65, folateUg = 62.0, calciumMg = 132.0, magnesiumMg = 168.0, phosphorusMg = 380.0, potassiumMg = 695.0, sodiumMg = 120.0, ironMg = 3.4, zincMg = 2.6, copperUg = 1120.0
            ),
            servings = listOf(FoodServingPreset("35g pack", "۳۵ گرم", 35.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "fat_source",
            mealSlots = setOf("Snack"),
            imageKey = "snack"
        ),
        RichFoodItem(
            id = "panir_noosh_lavash",
            nameEn = "Lavash Roll with Cheese, Cucumber & Walnuts",
            nameFa = "لقمه نان لواش، پنیر، خیار و گردو",
            cuisine = FoodCuisine.IRANIAN,
            category = "Traditional Dish",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 232.0, proteinG = 9.8, carbsG = 26.5, fiberG = 2.1, totalFatG = 9.4, saturatedFatG = 3.4, unsaturatedFatG = 5.3, vitaminB12Ug = 0.45, calciumMg = 168.0, magnesiumMg = 32.0, phosphorusMg = 165.0, potassiumMg = 185.0, sodiumMg = 430.0, ironMg = 1.5, zincMg = 1.2
            ),
            servings = listOf(FoodServingPreset("1 roll (100g)", "۱ لقمه (۱۰۰ گرم)", 100.0)),
            substitutionGroup = "dairy",
            mealSlots = setOf("Snack", "Breakfast"),
            imageKey = "snack"
        ),
        RichFoodItem(
            id = "mast_o_musir",
            nameEn = "Mast-o-Musir (Shallot Strained Yogurt)",
            nameFa = "ماست و موسیر",
            cuisine = FoodCuisine.IRANIAN,
            category = "Dairy",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 96.0, proteinG = 6.4, carbsG = 5.4, fiberG = 0.3, totalFatG = 5.4, saturatedFatG = 3.3, unsaturatedFatG = 1.6, riboflavinMg = 0.22, vitaminB12Ug = 0.52, calciumMg = 142.0, magnesiumMg = 14.0, phosphorusMg = 118.0, potassiumMg = 176.0, sodiumMg = 155.0, zincMg = 0.7
            ),
            servings = listOf(FoodServingPreset("1 bowl (120g)", "۱ پیاله (۱۲۰ گرم)", 120.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "dairy",
            mealSlots = setOf("Snack", "Dinner"),
            imageKey = "snack"
        ),
        RichFoodItem(
            id = "pomegranate_arils",
            nameEn = "Fresh Pomegranate Arils (Anar)",
            nameFa = "دانه انار تازه",
            cuisine = FoodCuisine.IRANIAN,
            category = "Veg & Fruit",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 83.0, proteinG = 1.7, carbsG = 18.7, fiberG = 4.0, totalFatG = 1.2, vitaminCMg = 10.2, vitaminKUg = 16.4, folateUg = 38.0, calciumMg = 10.0, magnesiumMg = 12.0, potassiumMg = 236.0, sodiumMg = 3.0, ironMg = 0.3, copperUg = 158.0
            ),
            servings = listOf(FoodServingPreset("1 bowl (150g)", "۱ کاسه (۱۵۰ گرم)", 150.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "veg_dish",
            mealSlots = setOf("Snack"),
            imageKey = "snack"
        ),
        RichFoodItem(
            id = "dried_figs",
            nameEn = "Estahban Dried Figs (Anjir Khoshk)",
            nameFa = "انجیر خشک استهبان",
            cuisine = FoodCuisine.IRANIAN,
            category = "Veg & Fruit",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 249.0, proteinG = 3.3, carbsG = 63.9, fiberG = 9.8, totalFatG = 0.9, vitaminKUg = 15.6, calciumMg = 162.0, magnesiumMg = 68.0, phosphorusMg = 67.0, potassiumMg = 680.0, sodiumMg = 10.0, ironMg = 2.0, zincMg = 0.55
            ),
            servings = listOf(FoodServingPreset("4 figs (35g)", "۴ عدد (۳۵ گرم)", 35.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "carb_base",
            mealSlots = setOf("Snack", "Breakfast"),
            imageKey = "snack"
        ),
        RichFoodItem(
            id = "roasted_chickpeas",
            nameEn = "Nokhodchi & Raisins (Roasted Chickpeas)",
            nameFa = "نخودچی و کشمش",
            cuisine = FoodCuisine.IRANIAN,
            category = "Carbs",
            defaultState = CookingState.READY,
            per100g = NutrientProfile(
                calories = 338.0, proteinG = 11.4, carbsG = 66.2, fiberG = 7.8, totalFatG = 3.2, saturatedFatG = 0.4, unsaturatedFatG = 2.5, folateUg = 95.0, calciumMg = 58.0, magnesiumMg = 64.0, phosphorusMg = 186.0, potassiumMg = 720.0, sodiumMg = 24.0, ironMg = 3.1, zincMg = 1.7
            ),
            servings = listOf(FoodServingPreset("1 small cup (40g)", "۱ پیاله کوچک (۴۰ گرم)", 40.0), FoodServingPreset("100g", "۱۰۰ گرم", 100.0)),
            substitutionGroup = "carb_base",
            mealSlots = setOf("Snack"),
            imageKey = "snack"
        )
    )

    val curatedRecipes: List<CuratedRecipePreset> = listOf(
        CuratedRecipePreset("rec_chelow_joojeh", "Chelow Joojeh Kabab", "چلو جوجه‌کباب زعفرانی", 485, 42f, 52f, 11f, "200g chicken, 160g rice, 1 tsp olive oil"),
        CuratedRecipePreset("rec_ghormeh_sabzi", "Ghormeh Sabzi Bowl", "قورمه‌سبزی با برنج", 510, 29f, 58f, 17f, "150g stew, 150g rice, 80g kidney beans"),
        CuratedRecipePreset("rec_adasi_bowl", "Adasi Spiced Lentil Stew", "عدسی مقوی ایرانی", 340, 19f, 48f, 7f, "220g lentils, 60g sangak, olive oil"),
        CuratedRecipePreset("rec_light_kashk", "Light Kashke Bademjan", "کشک بادمجان رژیمی", 295, 16f, 28f, 13f, "200g roasted eggplant, 60g kashk, 12g walnuts"),
        CuratedRecipePreset("rec_kookoo_sabzi", "Kookoo Sabzi with Walnuts", "کوکوسبزی با گردو", 330, 18f, 14f, 22f, "3 eggs, 100g sabzi herbs, 20g walnuts"),
        CuratedRecipePreset("rec_med_salmon", "Mediterranean Salmon & Quinoa", "کاسه سالمون و کینوا", 545, 40f, 39f, 24f, "160g salmon, 180g quinoa, spinach, olive oil"),
        CuratedRecipePreset("rec_pro_oats", "Protein Oats with Dates & Walnuts", "اوتمیل پروتئینی با خرما", 460, 31f, 54f, 13f, "60g oats, 150g greek yogurt, 3 dates, 15g walnuts")
    )

    fun findById(id: String): RichFoodItem? = richFoods.firstOrNull { it.id == id }
}

data class CuratedRecipePreset(
    val id: String,
    val nameEn: String,
    val nameFa: String,
    val calories: Int,
    val proteinG: Float,
    val carbsG: Float,
    val fatG: Float,
    val ingredientsSummary: String
)
