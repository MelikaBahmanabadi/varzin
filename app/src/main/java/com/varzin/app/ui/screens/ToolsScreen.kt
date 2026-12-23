package com.varzin.app.ui.screens

import com.varzin.app.ui.i18n.lt

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Remove
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.varzin.app.data.model.WeightUnit
import com.varzin.app.data.repository.GymRepository
import com.varzin.app.ui.components.CircleBackBtn
import com.varzin.app.ui.components.GymCard
import com.varzin.app.ui.components.ToolTileArtwork
import com.varzin.app.ui.components.platesPerSide
import com.varzin.app.ui.components.tr4
import com.varzin.app.ui.theme.EspressoInk
import com.varzin.app.ui.theme.PeachAccent
import java.util.Locale
import kotlin.math.pow
import kotlin.math.roundToInt

private data class ToolItem(
    val id: String,
    val titleEn: String, val titleFa: String, val titleAr: String, val titleDe: String,
    val subEn: String, val subFa: String, val subAr: String, val subDe: String
)

private val allTools = listOf(
    ToolItem("1rm", "1RM", "یک تکرار بیشینه (1RM)", "أقصى تكرار (1RM)", "1RM",
        "Estimated one-rep max", "تخمین حداکثر وزنه تک‌تکرار", "تقدير أقصى وزن لتكرار واحد", "Geschätztes 1RM"),
    ToolItem("bmi", "BMI", "شاخص توده بدنی (BMI)", "مؤشر كتلة الجسم", "BMI",
        "Body mass index", "محاسبه شاخص توده بدنی", "مؤشر كتلة الجسم", "Body-Mass-Index"),
    ToolItem("calories", "Calories", "کالری و ماکرو", "السعرات والماكرو", "Kalorien",
        "Calories & macros", "نیاز روزانه کالری و درشت‌مغذی", "السعرات والماكرو اليومية", "Kalorien & Makros"),
    ToolItem("bodyfat", "Body Fat", "درصد چربی بدن", "نسبة الدهون", "Körperfett",
        "Body fat percentage", "تخمین درصد چربی بدن", "تقدير نسبة دهون الجسم", "Körperfettanteil"),
    ToolItem("ffmi", "FFMI", "شاخص توده عضلانی", "مؤشر الكتلة الخالية", "FFMI",
        "How much muscle for your height", "میزان عضله نسبت به قد", "حجم العضلات بالنسبة للطول", "Muskelmasse zur Größe"),
    ToolItem("plates", "Plates", "صفحه‌چین هالتر", "أقراص البار", "Hantelscheiben",
        "Barbell plate calculator", "محاسبه صفحات هر طرف هالتر", "حاسبة أقراص البار", "Scheiben-Rechner"),
    ToolItem("warmup", "Warm-up", "ست‌های گرم‌کردن", "مجموعات الإحماء", "Aufwärmen",
        "Ramp-up sets", "برنامه افزایش تدریجی وزنه", "مجموعات التدرج", "Ramp-up-Sätze"),
    ToolItem("rpe", "RPE load", "وزنه بر اساس RPE", "الوزن حسب RPE", "RPE-Last",
        "Weight for the effort you want", "محاسبه وزنه مناسب شدت تمرین", "الوزن المناسب لشدة الجهد", "Gewicht nach Anstrengung"),
    ToolItem("protein", "Daily protein", "پروتئین روزانه", "البروتين اليومي", "Tagesprotein",
        "Daily intake for your goal", "میزان پروتئین روزانه برای هدف شما", "الاحتياج اليومي حسب هدفك", "Tagesbedarf für dein Ziel"),
    ToolItem("dots", "Strength score", "امتیاز قدرت (DOTS)", "نقاط القوة (DOTS)", "Kraftwert",
        "Relative bodyweight score", "امتیاز قدرت نسبی به وزن بدن", "نتيجة القوة النسبية للوزن", "Relativer Kraftwert"),
    ToolItem("ideal", "Ideal weight", "وزن ایده‌آل", "الوزن المثالي", "Idealgewicht",
        "Target frame weight range", "محدوده وزن ایده‌آل بدن", "نطاق الوزن المثالي", "Idealer Gewichtsbereich"),
    ToolItem("pace", "Pace", "سرعت دویدن (Pace)", "وتيرة الجري (Pace)", "Pace",
        "Running pace & race splits", "محاسبه سرعت هر کیلومتر دویدن", "حساب وتيرة الجري", "Lauftempo & Splits")
)

@Composable
private fun ToolItem.localizedTitle(): String = tr4(titleEn, titleFa, titleAr, titleDe)

@Composable
private fun ToolItem.localizedSubtitle(): String = tr4(subEn, subFa, subAr, subDe)

@Composable
fun ToolsScreen(
    unit: WeightUnit,
    defaultWeightKg: Int,
    defaultHeightCm: Int,
    onBack: () -> Unit
) {
    var activeTool by remember { mutableStateOf<ToolItem?>(null) }

    if (activeTool != null) {
        CalculatorDetailScreen(
            tool = activeTool!!,
            unit = unit,
            defaultWeightKg = defaultWeightKg,
            defaultHeightCm = defaultHeightCm,
            onBack = { activeTool = null }
        )
        return
    }

    BackHandler(onBack = onBack)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp, vertical = 12.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            CircleBackBtn(onClick = onBack)
            Column {
                Text(lt("Tools"), style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.ExtraBold)
                Text(lt("12 calculators for your training"), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }

        Spacer(Modifier.height(16.dp))

        LazyVerticalGrid(
            columns = GridCells.Fixed(2),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            contentPadding = PaddingValues(bottom = 32.dp)
        ) {
            items(allTools, key = { it.id }) { tool ->
                GymCard(
                    modifier = Modifier.fillMaxWidth().height(152.dp),
                    onClick = { activeTool = tool }
                ) {
                    Column(
                        modifier = Modifier.fillMaxSize().padding(16.dp),
                        verticalArrangement = Arrangement.SpaceBetween
                    ) {
                        ToolTileArtwork(tool.id)
                        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(tool.localizedTitle(), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, maxLines = 1)
                            Text(tool.localizedSubtitle(), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 2)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun CalculatorDetailScreen(
    tool: ToolItem,
    unit: WeightUnit,
    defaultWeightKg: Int,
    defaultHeightCm: Int,
    onBack: () -> Unit
) {
    BackHandler(onBack = onBack)

    var weightKg by remember { mutableDoubleStateOf(100.0) }
    var reps by remember { mutableIntStateOf(5) }
    var pct by remember { mutableIntStateOf(75) }
    var bodyWeightKg by remember { mutableIntStateOf(defaultWeightKg) }
    var heightCm by remember { mutableIntStateOf(defaultHeightCm) }
    var age by remember { mutableIntStateOf(27) }
    var waistCm by remember { mutableIntStateOf(82) }
    var neckCm by remember { mutableIntStateOf(38) }
    var bodyFatPct by remember { mutableIntStateOf(15) }
    var rpe by remember { mutableDoubleStateOf(8.0) }
    var goalIdx by remember { mutableIntStateOf(1) } // 0=Lose, 1=Hold, 2=Gain
    var runKm by remember { mutableDoubleStateOf(5.0) }
    var runMinutes by remember { mutableIntStateOf(25) }

    val screenTitle = when (tool.id) {
        "protein" -> tool.localizedTitle()
        else -> tr4(
            "${tool.titleEn} Calculator",
            "ماشین‌حساب ${tool.titleFa}",
            "حاسبة ${tool.titleAr}",
            "${tool.titleDe}-Rechner"
        )
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 36.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                CircleBackBtn(onClick = onBack)
                Text(screenTitle, style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.ExtraBold)
            }
        }

        when (tool.id) {
            "1rm" -> {
                val est1rm = GymRepository.epley1Rm(weightKg, reps)
                val targetLoad = (est1rm * pct / 100.0 * 2.0).roundToInt() / 2.0
                item {
                    ResultHeroCard(
                        value = "${String.format(Locale.ROOT, "%.1f", est1rm)} ${unit.label}",
                        subtitle = tr4("Estimated 1-rep max (Epley formula)", "تخمین یک تکرار بیشینه (فرمول اپلی)", "أقصى تكرار مقدر (معادلة إيبلي)", "Geschätztes 1RM (Epley-Formel)")
                    )
                }
                item {
                    GymCard(modifier = Modifier.fillMaxWidth()) {
                        StepperRow(tr4("Weight lifted", "وزنه جابه‌جاشده", "الوزن المرفوع", "Gehobenes Gewicht"), "${weightKg.toInt()} ${unit.label}", onDec = { weightKg = (weightKg - 2.5).coerceAtLeast(2.5) }, onInc = { weightKg += 2.5 })
                        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                        StepperRow(tr4("Reps performed", "تعداد تکرار", "عدد التكرارات", "Wiederholungen"), "$reps", onDec = { reps = (reps - 1).coerceAtLeast(1) }, onInc = { reps = (reps + 1).coerceAtMost(20) })
                        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                        StepperRow(tr4("Percentage", "درصد", "النسبة", "Prozent"), "$pct%", onDec = { pct = (pct - 5).coerceAtLeast(40) }, onInc = { pct = (pct + 5).coerceAtMost(100) })
                    }
                }
                item {
                    GymCard(modifier = Modifier.fillMaxWidth()) {
                        Row(
                            modifier = Modifier.fillMaxWidth().padding(18.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(tr4("$pct% of your max", "$pct٪ از حداکثر توان شما", "$pct% من أقصى وزن", "$pct% deines Maximums"), style = MaterialTheme.typography.titleMedium)
                                Text(platesPerSide(targetLoad, unit), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            Text("${String.format(Locale.ROOT, "%.1f", targetLoad)} ${unit.label}", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.ExtraBold)
                        }
                    }
                }
            }

            "protein" -> {
                val (lowMult, highMult) = when (goalIdx) {
                    0 -> 1.8 to 2.2
                    1 -> 1.4 to 1.8
                    else -> 1.6 to 2.0
                }
                val low = (bodyWeightKg * lowMult).roundToInt()
                val high = (bodyWeightKg * highMult).roundToInt()
                item {
                    ResultHeroCard(
                        value = "$low-$high g",
                        subtitle = tr4("Grams a day, spread over your meals", "گرم در روز، تقسیم‌شده بین وعده‌های غذایی", "جرام يوميًا موزعة على وجباتك", "Gramm pro Tag, verteilt auf Mahlzeiten")
                    )
                }
                item {
                    GymCard(modifier = Modifier.fillMaxWidth()) {
                        GoalSelectorRow(goalIdx = goalIdx, onSelect = { goalIdx = it })
                        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                        StepperRow(tr4("Weight", "وزن", "الوزن", "Gewicht"), "$bodyWeightKg kg", onDec = { bodyWeightKg = (bodyWeightKg - 1).coerceAtLeast(35) }, onInc = { bodyWeightKg += 1 })
                    }
                }
                item {
                    Text(
                        tr4(
                            "Based on the range most studies agree on for people who train: more when you are losing weight, to keep your muscle. Going over it is safe, it just adds little.",
                            "بر اساس بازه مورد توافق بیشتر پژوهش‌ها برای افراد ورزشکار: در دوره کاهش وزن مقدار بالاتری برای حفظ عضله توصیه می‌شود.",
                            "بناءً على المعدل الموصى به علميًا للمتدربين: زيادة البروتين عند التنشيف تحافظ على الكتلة العضلية.",
                            "Basierend auf gängigen Studien für Trainierende: höher im Defizit zum Muskelerhalt."
                        ),
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            "bmi" -> {
                val hM = heightCm / 100.0
                val bmi = bodyWeightKg / (hM * hM)
                item {
                    val cat = when {
                        bmi < 18.5 -> tr4("Underweight", "کمبود وزن", "نقص الوزن", "Untergewicht")
                        bmi < 25.0 -> tr4("Normal range", "محدوده نرمال", "نطاق طبيعي", "Normalbereich")
                        bmi < 30.0 -> tr4("Overweight", "اضافه وزن", "زيادة وزن", "Übergewicht")
                        else -> tr4("High", "بالا (چاقی)", "مرتفع", "Hoch")
                    }
                    ResultHeroCard(String.format(Locale.ROOT, "%.1f", bmi), cat)
                }
                item {
                    GymCard(modifier = Modifier.fillMaxWidth()) {
                        StepperRow(tr4("Weight", "وزن", "الوزن", "Gewicht"), "$bodyWeightKg kg", onDec = { bodyWeightKg = (bodyWeightKg - 1).coerceAtLeast(35) }, onInc = { bodyWeightKg += 1 })
                        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                        StepperRow(tr4("Height", "قد", "الطول", "Größe"), "$heightCm cm", onDec = { heightCm = (heightCm - 1).coerceAtLeast(120) }, onInc = { heightCm += 1 })
                    }
                }
            }

            "calories" -> {
                val bmr = 10 * bodyWeightKg + 6.25 * heightCm - 5 * age + 5
                val tdee = (bmr * 1.55).roundToInt()
                val target = when (goalIdx) {
                    0 -> tdee - 400
                    1 -> tdee
                    else -> tdee + 300
                }
                item { ResultHeroCard("$target kcal", tr4("Daily energy target (moderate training)", "هدف کالری روزانه (تمرین متوسط)", "هدف السعرات اليومي (تدريب متوسط)", "Tägliches Kalorienziel (moderat)")) }
                item {
                    GymCard(modifier = Modifier.fillMaxWidth()) {
                        GoalSelectorRow(goalIdx = goalIdx, onSelect = { goalIdx = it })
                        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                        StepperRow(tr4("Weight", "وزن", "الوزن", "Gewicht"), "$bodyWeightKg kg", onDec = { bodyWeightKg = (bodyWeightKg - 1).coerceAtLeast(35) }, onInc = { bodyWeightKg += 1 })
                        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                        StepperRow(tr4("Height", "قد", "الطول", "Größe"), "$heightCm cm", onDec = { heightCm = (heightCm - 1).coerceAtLeast(120) }, onInc = { heightCm += 1 })
                        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                        StepperRow(tr4("Age", "سن", "العمر", "Alter"), "$age", onDec = { age = (age - 1).coerceAtLeast(14) }, onInc = { age += 1 })
                    }
                }
            }

            "bodyfat" -> {
                val bf = (495.0 / (1.0324 - 0.19077 * kotlin.math.log10((waistCm - neckCm).coerceAtLeast(10).toDouble()) + 0.15456 * kotlin.math.log10(heightCm.toDouble())) - 450.0).coerceIn(4.0, 50.0)
                item { ResultHeroCard(String.format(Locale.ROOT, "%.1f%%", bf), tr4("US Navy circumference estimate", "تخمین چربی بدن (روش نیروی دریایی)", "تقدير محيطات البحرية الأمريكية", "US-Navy-Schätzung")) }
                item {
                    GymCard(modifier = Modifier.fillMaxWidth()) {
                        StepperRow(tr4("Waist", "دور کمر", "الخصر", "Taille"), "$waistCm cm", onDec = { waistCm = (waistCm - 1).coerceAtLeast(50) }, onInc = { waistCm += 1 })
                        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                        StepperRow(tr4("Neck", "دور گردن", "الرقبة", "Hals"), "$neckCm cm", onDec = { neckCm = (neckCm - 1).coerceAtLeast(25) }, onInc = { neckCm += 1 })
                        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                        StepperRow(tr4("Height", "قد", "الطول", "Größe"), "$heightCm cm", onDec = { heightCm = (heightCm - 1).coerceAtLeast(120) }, onInc = { heightCm += 1 })
                    }
                }
            }

            "ffmi" -> {
                val leanKg = bodyWeightKg * (1.0 - bodyFatPct / 100.0)
                val hM = heightCm / 100.0
                val ffmi = leanKg / (hM * hM) + 6.1 * (1.8 - hM)
                item { ResultHeroCard(String.format(Locale.ROOT, "%.1f", ffmi), tr4("Normalized Fat-Free Mass Index", "شاخص نرمال‌شده توده بدون چربی", "مؤشر الكتلة العضلية المعدل", "Normalisierter FFMI")) }
                item {
                    GymCard(modifier = Modifier.fillMaxWidth()) {
                        StepperRow(tr4("Weight", "وزن", "الوزن", "Gewicht"), "$bodyWeightKg kg", onDec = { bodyWeightKg = (bodyWeightKg - 1).coerceAtLeast(35) }, onInc = { bodyWeightKg += 1 })
                        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                        StepperRow(tr4("Height", "قد", "الطول", "Größe"), "$heightCm cm", onDec = { heightCm = (heightCm - 1).coerceAtLeast(120) }, onInc = { heightCm += 1 })
                        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                        StepperRow(tr4("Body fat", "درصد چربی", "نسبة الدهون", "Körperfett"), "$bodyFatPct%", onDec = { bodyFatPct = (bodyFatPct - 1).coerceAtLeast(4) }, onInc = { bodyFatPct = (bodyFatPct + 1).coerceAtMost(45) })
                    }
                }
            }

            "plates" -> {
                item { ResultHeroCard(platesPerSide(weightKg, unit), tr4("Per side on standard 20 kg bar", "هر طرف روی میله استاندارد ۲۰ کیلویی", "لكل جانب على بار 20 كجم", "Pro Seite auf 20-kg-Stange")) }
                item {
                    GymCard(modifier = Modifier.fillMaxWidth()) {
                        StepperRow(tr4("Target weight", "وزنه هدف", "الوزن المستهدف", "Zielgewicht"), "${weightKg.toInt()} ${unit.label}", onDec = { weightKg = (weightKg - 2.5).coerceAtLeast(20.0) }, onInc = { weightKg += 2.5 })
                    }
                }
            }

            "warmup" -> {
                val sets = listOf(40, 60, 75, 85)
                item { ResultHeroCard("${weightKg.toInt()} ${unit.label}", tr4("Working weight ramp-up plan", "برنامه افزایش تدریجی تا وزنه اصلی", "خطة التدرج إلى وزن العمل", "Aufwärmplan zum Arbeitsgewicht")) }
                item {
                    GymCard(modifier = Modifier.fillMaxWidth()) {
                        StepperRow(tr4("Working weight", "وزنه اصلی", "وزن العمل", "Arbeitsgewicht"), "${weightKg.toInt()} ${unit.label}", onDec = { weightKg = (weightKg - 2.5).coerceAtLeast(20.0) }, onInc = { weightKg += 2.5 })
                    }
                }
                item {
                    GymCard(modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            sets.forEachIndexed { i, p ->
                                val w = ((weightKg * p / 100.0) / 2.5).roundToInt() * 2.5
                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                    Text(tr4("Set ${i + 1} ($p%)", "ست ${i + 1} ($p%)", "المجموعة ${i + 1} ($p%)", "Satz ${i + 1} ($p%)"), style = MaterialTheme.typography.titleMedium)
                                    Text("${w.toInt()} ${unit.label} × ${8 - i * 2}", style = MaterialTheme.typography.titleMedium, color = PeachAccent)
                                }
                            }
                        }
                    }
                }
            }

            "rpe" -> {
                val rpeMult = (1.0 - (10.0 - rpe + reps - 1) * 0.028).coerceIn(0.45, 1.0)
                val load = ((weightKg * rpeMult) / 2.5).roundToInt() * 2.5
                item { ResultHeroCard("${String.format(Locale.ROOT, "%.1f", load)} ${unit.label}", tr4("Recommended working load at RPE $rpe", "وزنه پیشنهادی در شدت RPE $rpe", "الوزن المقترح عند RPE $rpe", "Empfohlenes Gewicht bei RPE $rpe")) }
                item {
                    GymCard(modifier = Modifier.fillMaxWidth()) {
                        StepperRow(tr4("Estimated 1RM", "تخمین 1RM", "أقصى تكرار 1RM", "Geschätztes 1RM"), "${weightKg.toInt()} ${unit.label}", onDec = { weightKg = (weightKg - 2.5).coerceAtLeast(20.0) }, onInc = { weightKg += 2.5 })
                        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                        StepperRow(tr4("Target reps", "تکرار هدف", "التكرارات المستهدفة", "Ziel-Wdh."), "$reps", onDec = { reps = (reps - 1).coerceAtLeast(1) }, onInc = { reps = (reps + 1).coerceAtMost(15) })
                        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                        StepperRow(tr4("Target RPE", "شدت هدف (RPE)", "الشدة المستهدفة (RPE)", "Ziel-RPE"), "$rpe", onDec = { rpe = (rpe - 0.5).coerceAtLeast(6.0) }, onInc = { rpe = (rpe + 0.5).coerceAtMost(10.0) })
                    }
                }
            }

            "dots" -> {
                val denom = -307.75 + 24.09 * bodyWeightKg - 0.1918 * bodyWeightKg.toDouble().pow(2) + 0.000739 * bodyWeightKg.toDouble().pow(3)
                val score = ((weightKg * 500.0) / denom.coerceAtLeast(250.0)).roundToInt()
                item { ResultHeroCard("$score ${tr4("pts", "امتیاز", "نقطة", "Pkt")}", tr4("Relative DOTS strength score", "امتیاز قدرت نسبی DOTS", "نتيجة القوة النسبية DOTS", "Relativer DOTS-Kraftwert")) }
                item {
                    GymCard(modifier = Modifier.fillMaxWidth()) {
                        StepperRow(tr4("Total / Lift", "مجموع رکورد", "المجموع / الرفعة", "Total / Lift"), "${weightKg.toInt()} ${unit.label}", onDec = { weightKg = (weightKg - 5.0).coerceAtLeast(20.0) }, onInc = { weightKg += 5.0 })
                        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                        StepperRow(tr4("Bodyweight", "وزن بدن", "وزن الجسم", "Körpergewicht"), "$bodyWeightKg kg", onDec = { bodyWeightKg = (bodyWeightKg - 1).coerceAtLeast(40) }, onInc = { bodyWeightKg += 1 })
                    }
                }
            }

            "ideal" -> {
                val low = (50 + 0.9 * (heightCm - 152) - 4).roundToInt()
                val high = (50 + 0.9 * (heightCm - 152) + 8).roundToInt()
                item { ResultHeroCard("$low-$high kg", tr4("Athletic frame weight range", "محدوده وزن ایده‌آل ورزشی", "نطاق الوزن الرياضي المثالي", "Athletischer Gewichtsbereich")) }
                item {
                    GymCard(modifier = Modifier.fillMaxWidth()) {
                        StepperRow(tr4("Height", "قد", "الطول", "Größe"), "$heightCm cm", onDec = { heightCm = (heightCm - 1).coerceAtLeast(130) }, onInc = { heightCm += 1 })
                    }
                }
            }

            else -> {
                val paceMin = runMinutes / runKm.coerceAtLeast(0.5)
                val pM = paceMin.toInt()
                val pS = ((paceMin - pM) * 60).roundToInt()
                item { ResultHeroCard("$pM:${pS.toString().padStart(2, '0')} /km", tr4("Average running pace", "میانگین سرعت هر کیلومتر", "متوسط وتيرة الجري", "Durchschnittliches Lauftempo")) }
                item {
                    GymCard(modifier = Modifier.fillMaxWidth()) {
                        StepperRow(tr4("Distance", "مسافت", "المسافة", "Distanz"), "${String.format(Locale.ROOT, "%.1f", runKm)} km", onDec = { runKm = (runKm - 0.5).coerceAtLeast(1.0) }, onInc = { runKm += 0.5 })
                        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                        StepperRow(tr4("Time", "زمان", "الوقت", "Zeit"), "$runMinutes ${lt("min")}", onDec = { runMinutes = (runMinutes - 1).coerceAtLeast(5) }, onInc = { runMinutes += 1 })
                    }
                }
            }
        }
    }
}

@Composable
private fun ResultHeroCard(value: String, subtitle: String) {
    GymCard(modifier = Modifier.fillMaxWidth()) {
        Column(
            modifier = Modifier.fillMaxWidth().padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Text(lt("RESULT"), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, letterSpacing = 1.2.sp)
            Text(value, style = MaterialTheme.typography.displaySmall, fontWeight = FontWeight.ExtraBold)
            Text(subtitle, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun StepperRow(label: String, valueText: String, onDec: () -> Unit, onInc: () -> Unit) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 14.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(label, style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Surface(
                color = MaterialTheme.colorScheme.surfaceContainerHigh,
                shape = RoundedCornerShape(10.dp),
                modifier = Modifier.size(38.dp).clickable { onDec() }
            ) {
                Box(contentAlignment = Alignment.Center) { Icon(Icons.Rounded.Remove, contentDescription = tr4("Decrease", "کاهش", "إنقاص", "Verringern"), modifier = Modifier.size(18.dp)) }
            }
            Text(valueText, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Surface(
                color = MaterialTheme.colorScheme.surfaceContainerHigh,
                shape = RoundedCornerShape(10.dp),
                modifier = Modifier.size(38.dp).clickable { onInc() }
            ) {
                Box(contentAlignment = Alignment.Center) { Icon(Icons.Rounded.Add, contentDescription = tr4("Increase", "افزایش", "زيادة", "Erhöhen"), modifier = Modifier.size(18.dp)) }
            }
        }
    }
}

@Composable
private fun GoalSelectorRow(goalIdx: Int, onSelect: (Int) -> Unit) {
    val isDark = MaterialTheme.colorScheme.background.luminance() < 0.5f
    Row(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 14.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(lt("Goal"), style = MaterialTheme.typography.titleMedium)
        Surface(color = MaterialTheme.colorScheme.surfaceContainerHigh, shape = CircleShape) {
            Row(modifier = Modifier.padding(4.dp)) {
                listOf(lt("Lose"), lt("Hold"), lt("Gain")).forEachIndexed { idx, lbl ->
                    val sel = goalIdx == idx
                    val bg = if (sel) (if (isDark) Color.White else EspressoInk) else Color.Transparent
                    val ink = if (sel) (if (isDark) Color(0xFF0E0E0E) else Color.White) else MaterialTheme.colorScheme.onSurfaceVariant
                    Box(
                        modifier = Modifier
                            .clip(CircleShape)
                            .background(bg)
                            .clickable { onSelect(idx) }
                            .padding(horizontal = 14.dp, vertical = 7.dp)
                    ) {
                        Text(lbl, style = MaterialTheme.typography.labelMedium, color = ink)
                    }
                }
            }
        }
    }
}
