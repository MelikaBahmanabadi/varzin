package com.varzin.app.util

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.graphics.pdf.PdfDocument
import android.net.Uri
import android.text.Layout
import android.text.StaticLayout
import android.text.TextDirectionHeuristics
import android.text.TextPaint
import androidx.core.content.FileProvider
import com.varzin.app.data.model.ClientRecord
import com.varzin.app.data.model.CoachProfile
import com.varzin.app.data.model.DietPlan
import com.varzin.app.data.model.WorkoutProgram
import com.varzin.app.domain.science.AppLanguage
import java.io.File
import java.io.FileOutputStream
import java.net.URLEncoder
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlin.math.roundToInt

enum class PlanExportScope { BOTH, WORKOUT, DIET }

object PlanPdfExporter {

    private const val PAGE_W = 595 // A4 width in pt
    private const val PAGE_H = 842 // A4 height in pt
    private const val MARGIN = 36f
    private const val CONTENT_W = (PAGE_W - MARGIN * 2).toInt()

    private fun isRtl(lang: AppLanguage) = lang == AppLanguage.FA || lang == AppLanguage.AR

    private fun pick(lang: AppLanguage, en: String, fa: String, ar: String, de: String): String = when (lang) {
        AppLanguage.FA -> fa
        AppLanguage.AR -> ar
        AppLanguage.DE -> de
        AppLanguage.EN -> en
    }

    private fun safePhoneDigits(raw: String): String =
        raw.filter { it.isDigit() }

    private fun mealDisplayName(raw: String, lang: AppLanguage): String = when (raw.trim().lowercase()) {
        "breakfast" -> pick(lang, "Breakfast", "صبحانه", "الفطور", "Frühstück")
        "lunch" -> pick(lang, "Lunch", "ناهار", "الغداء", "Mittagessen")
        "dinner" -> pick(lang, "Dinner", "شام", "العشاء", "Abendessen")
        "snack", "snacks" -> pick(lang, "Snack", "میان‌وعده", "وجبة خفيفة", "Snack")
        else -> raw
    }

    private fun sanitizeFileName(raw: String): String {
        val cleaned = raw.lowercase(Locale.US).replace(Regex("[^a-z0-9_-]+"), "_").trim('_')
        return cleaned.ifBlank { "client_plan" }.take(40)
    }

    fun buildShareSummary(
        lang: AppLanguage,
        coachName: String,
        client: ClientRecord,
        workout: WorkoutProgram?,
        diet: DietPlan?,
        scope: PlanExportScope
    ): String {
        val sb = StringBuilder()
        sb.append(pick(lang, "Varzin Coach Plan", "برنامه اختصاصی ورزین", "خطة التدريب - فارزين", "Varzin Trainingsplan"))
        sb.append("\n")
        sb.append("${pick(lang, "Client", "شاگرد", "المتدرب", "Klient")}: ${client.displayName}\n")
        sb.append("${pick(lang, "Coach", "مربی", "المدرب", "Trainer")}: $coachName\n")

        if ((scope == PlanExportScope.BOTH || scope == PlanExportScope.WORKOUT) && workout != null) {
            sb.append("\n🏋️ ${pick(lang, "Workout Plan", "برنامه تمرینی", "خطة التمرين", "Trainingsplan")}: ${workout.name} (${workout.weeksCount}w)\n")
            workout.days.forEach { d ->
                sb.append("• ${pick(lang, "Day", "روز", "اليوم", "Tag")} ${d.dayNumber}: ${d.title}\n")
                d.exercises.forEach { ex ->
                    val reps = ex.sets.firstOrNull()?.targetReps ?: 10
                    val kg = ex.sets.firstOrNull()?.targetWeightKg ?: 0.0
                    val kgTxt = if (kg > 0.0) " · ${if (kg % 1.0 == 0.0) kg.toInt() else kg} kg" else ""
                    sb.append("   - ${ex.exerciseName}: ${ex.sets.size}×$reps$kgTxt (${ex.restSeconds}s)\n")
                }
            }
        }

        if ((scope == PlanExportScope.BOTH || scope == PlanExportScope.DIET) && diet != null) {
            sb.append("\n🥗 ${pick(lang, "Diet Plan", "برنامه غذایی", "النظام الغذائي", "Ernährungsplan")}: ${diet.title}\n")
            sb.append("${diet.targetCalories} kcal · P ${diet.targetProteinG}g · C ${diet.targetCarbsG}g · F ${diet.targetFatG}g · ${diet.waterLiters}L\n")
            diet.meals.filter { it.items.isNotEmpty() || it.notes.isNotBlank() }.forEach { m ->
                sb.append("• ${mealDisplayName(m.name, lang)}${if (m.timeHint.isNotBlank()) " (${m.timeHint})" else ""}\n")
                m.items.forEach { f ->
                    sb.append("   - ${f.name} (${f.grams.roundToInt()}g · ${f.calories} kcal)\n")
                }
                if (m.notes.isNotBlank()) sb.append("   (${m.notes})\n")
            }
            if (diet.guidelines.isNotBlank()) {
                sb.append("${pick(lang, "Notes", "توصیه‌ها", "ملاحظات", "Hinweise")}: ${diet.guidelines}\n")
            }
        }
        return sb.toString().trim()
    }

    fun generatePdf(
        context: Context,
        lang: AppLanguage,
        coach: CoachProfile?,
        coachFallbackName: String,
        client: ClientRecord,
        workout: WorkoutProgram?,
        diet: DietPlan?,
        scope: PlanExportScope
    ): File {
        val pdfDir = File(context.cacheDir, "pdfs").apply { mkdirs() }
        val fileName = "varzin_${sanitizeFileName(client.displayName)}_${System.currentTimeMillis() % 100000}.pdf"
        val outFile = File(pdfDir, fileName)

        val doc = PdfDocument()
        val rtl = isRtl(lang)
        val align = if (rtl) Layout.Alignment.ALIGN_NORMAL else Layout.Alignment.ALIGN_NORMAL
        val heuristic = if (rtl) TextDirectionHeuristics.RTL else TextDirectionHeuristics.LTR
        val dateLocale = when (lang) {
            AppLanguage.FA -> Locale("fa", "IR")
            AppLanguage.AR -> Locale("ar")
            AppLanguage.DE -> Locale.GERMANY
            AppLanguage.EN -> Locale.US
        }
        val todayText = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
        val coachName = coach?.displayName?.ifBlank { coachFallbackName } ?: coachFallbackName

        val bgPaint = Paint().apply { color = Color.WHITE }
        val darkBannerPaint = Paint().apply { color = Color.parseColor("#0B0C0B") }
        val limePaint = Paint().apply { color = Color.parseColor("#A8EE2D") }
        val cardPaint = Paint().apply { color = Color.parseColor("#F5F7F2") }
        val borderPaint = Paint().apply {
            color = Color.parseColor("#DDE4D4")
            style = Paint.Style.STROKE
            strokeWidth = 1f
        }
        val linePaint = Paint().apply {
            color = Color.parseColor("#E3E7DF")
            strokeWidth = 1f
        }

        val h1Paint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.WHITE
            textSize = 18f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        }
        val bannerSubPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#C7E88B")
            textSize = 10.5f
        }
        val sectionTitlePaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#0B0C0B")
            textSize = 14f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        }
        val cardTitlePaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#18210A")
            textSize = 11.5f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        }
        val bodyPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#242922")
            textSize = 10f
        }
        val mutedPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#5C6458")
            textSize = 9f
        }
        val footerPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#7A8276")
            textSize = 8.5f
        }

        var pageNum = 0
        lateinit var page: PdfDocument.Page
        lateinit var canvas: android.graphics.Canvas
        var y = 0f

        fun makeLayout(text: String, paint: TextPaint, width: Int): StaticLayout {
            return StaticLayout.Builder.obtain(text, 0, text.length, paint, width.coerceAtLeast(10))
                .setAlignment(align)
                .setTextDirection(heuristic)
                .setLineSpacing(2f, 1.15f)
                .build()
        }

        fun finishPage() {
            val fText = "Varzin Coach · $coachName · ${client.displayName} · Page $pageNum"
            val fl = makeLayout(fText, footerPaint, CONTENT_W)
            canvas.save()
            canvas.translate(MARGIN, PAGE_H - 28f)
            fl.draw(canvas)
            canvas.restore()
            doc.finishPage(page)
        }

        fun startNewPage(isFirst: Boolean) {
            if (pageNum > 0) finishPage()
            pageNum++
            page = doc.startPage(PdfDocument.PageInfo.Builder(PAGE_W, PAGE_H, pageNum).create())
            canvas = page.canvas
            canvas.drawRect(0f, 0f, PAGE_W.toFloat(), PAGE_H.toFloat(), bgPaint)
            if (isFirst) {
                canvas.drawRoundRect(RectF(MARGIN, MARGIN, PAGE_W - MARGIN, MARGIN + 86f), 14f, 14f, darkBannerPaint)
                canvas.drawRoundRect(RectF(MARGIN, MARGIN, PAGE_W - MARGIN, MARGIN + 6f), 3f, 3f, limePaint)
                val titleStr = when (scope) {
                    PlanExportScope.WORKOUT -> pick(lang, "Training Program", "برنامه تمرینی اختصاصی", "خطة التمرين", "Trainingsplan")
                    PlanExportScope.DIET -> pick(lang, "Nutrition & Diet Plan", "برنامه رژیم غذایی اختصاصی", "النظام الغذائي", "Ernährungsplan")
                    PlanExportScope.BOTH -> pick(lang, "Workout & Diet Plan", "برنامه تمرینی و رژیم غذایی", "خطة التمرين والتغذية", "Trainings- & Ernährungsplan")
                }
                val titleLayout = makeLayout(titleStr, h1Paint, CONTENT_W - 28)
                canvas.save()
                canvas.translate(MARGIN + 14f, MARGIN + 18f)
                titleLayout.draw(canvas)
                canvas.restore()

                val phonePart = if (client.phone.isNotBlank()) " · ${client.phone}" else ""
                val metaStr = "${pick(lang, "Client", "شاگرد", "المتدرب", "Klient")}: ${client.displayName}$phonePart\n" +
                    "${pick(lang, "Coach", "مربی", "المدرب", "Trainer")}: $coachName · $todayText"
                val metaLayout = makeLayout(metaStr, bannerSubPaint, CONTENT_W - 28)
                canvas.save()
                canvas.translate(MARGIN + 14f, MARGIN + 18f + titleLayout.height + 6f)
                metaLayout.draw(canvas)
                canvas.restore()

                y = MARGIN + 104f
            } else {
                canvas.drawRect(MARGIN, MARGIN, PAGE_W - MARGIN, MARGIN + 4f, limePaint)
                y = MARGIN + 18f
            }
        }

        fun ensureSpace(needed: Float) {
            if (y + needed > PAGE_H - 42f) {
                startNewPage(false)
            }
        }

        fun drawText(text: String, paint: TextPaint, xOffset: Float = 0f, extraBottom: Float = 4f) {
            val l = makeLayout(text, paint, CONTENT_W - (xOffset * 2).toInt())
            ensureSpace(l.height + extraBottom)
            canvas.save()
            canvas.translate(MARGIN + xOffset, y)
            l.draw(canvas)
            canvas.restore()
            y += l.height + extraBottom
        }

        fun drawSectionHeader(title: String) {
            ensureSpace(34f)
            canvas.drawRoundRect(RectF(MARGIN, y + 3f, MARGIN + 5f, y + 21f), 2.5f, 2.5f, limePaint)
            val l = makeLayout(title, sectionTitlePaint, CONTENT_W - 14)
            canvas.save()
            canvas.translate(MARGIN + 12f, y)
            l.draw(canvas)
            canvas.restore()
            y += l.height + 8f
            canvas.drawLine(MARGIN, y - 3f, PAGE_W - MARGIN, y - 3f, linePaint)
        }

        startNewPage(true)

        // WORKOUT SECTION
        if ((scope == PlanExportScope.BOTH || scope == PlanExportScope.WORKOUT) && workout != null) {
            val wHeader = "${pick(lang, "Workout Program", "برنامه تمرینی", "خطة التمرين", "Trainingsplan")}: ${workout.name} (${workout.weeksCount} ${pick(lang, "weeks", "هفته", "أسابيع", "Wochen")})"
            drawSectionHeader(wHeader)
            if (workout.description.isNotBlank()) {
                drawText(workout.description, mutedPaint, 2f, 8f)
            }
            workout.days.forEach { day ->
                val rowsText = if (day.exercises.isEmpty()) {
                    pick(lang, "No exercises added.", "حرکتی ثبت نشده.", "لا توجد تمارين.", "Keine Übungen.")
                } else {
                    day.exercises.mapIndexed { i, ex ->
                        val reps = ex.sets.firstOrNull()?.targetReps ?: 10
                        val kg = ex.sets.firstOrNull()?.targetWeightKg ?: 0.0
                        val kgTxt = if (kg > 0.0) " · ${if (kg % 1.0 == 0.0) kg.toInt() else kg} kg" else ""
                        val noteTxt = if (ex.notes.isNotBlank()) "\n   ↳ ${ex.notes}" else ""
                        "${i + 1}. ${ex.exerciseName}  —  ${ex.sets.size} × $reps$kgTxt  |  ${ex.restSeconds}s rest$noteTxt"
                    }.joinToString("\n")
                }
                val titleL = makeLayout("${pick(lang, "Day", "روز", "اليوم", "Tag")} ${day.dayNumber}: ${day.title}", cardTitlePaint, CONTENT_W - 24)
                val bodyL = makeLayout(rowsText, bodyPaint, CONTENT_W - 24)
                val cardH = 12f + titleL.height + 6f + bodyL.height + 12f
                ensureSpace(cardH + 10f)
                val rect = RectF(MARGIN, y, PAGE_W - MARGIN, y + cardH)
                canvas.drawRoundRect(rect, 10f, 10f, cardPaint)
                canvas.drawRoundRect(rect, 10f, 10f, borderPaint)
                canvas.save()
                canvas.translate(MARGIN + 12f, y + 10f)
                titleL.draw(canvas)
                canvas.translate(0f, titleL.height + 6f)
                bodyL.draw(canvas)
                canvas.restore()
                y += cardH + 10f
            }
            y += 6f
        }

        // DIET SECTION
        if ((scope == PlanExportScope.BOTH || scope == PlanExportScope.DIET) && diet != null) {
            drawSectionHeader("${pick(lang, "Diet Plan", "برنامه رژیم غذایی", "النظام الغذائي", "Ernährungsplan")}: ${diet.title}")
            val macrosStr = pick(
                lang,
                "Daily Targets: ${diet.targetCalories} kcal  |  Protein: ${diet.targetProteinG} g  |  Carbs: ${diet.targetCarbsG} g  |  Fat: ${diet.targetFatG} g  |  Water: ${diet.waterLiters} L",
                "اهداف روزانه: ${diet.targetCalories} kcal  |  پروتئین: ${diet.targetProteinG} g  |  کربوهیدرات: ${diet.targetCarbsG} g  |  چربی: ${diet.targetFatG} g  |  آب: ${diet.waterLiters} L",
                "الأهداف اليومية: ${diet.targetCalories} kcal  |  بروتين: ${diet.targetProteinG} g  |  كربوهيدرات: ${diet.targetCarbsG} g  |  دهون: ${diet.targetFatG} g  |  ماء: ${diet.waterLiters} L",
                "Tagesziele: ${diet.targetCalories} kcal  |  Protein: ${diet.targetProteinG} g  |  Kohlenhydrate: ${diet.targetCarbsG} g  |  Fett: ${diet.targetFatG} g  |  Wasser: ${diet.waterLiters} L"
            )
            val mL = makeLayout(macrosStr, cardTitlePaint, CONTENT_W - 24)
            ensureSpace(mL.height + 24f)
            val mRect = RectF(MARGIN, y, PAGE_W - MARGIN, y + mL.height + 16f)
            canvas.drawRoundRect(mRect, 10f, 10f, Paint().apply { color = Color.parseColor("#ECFAD1") })
            canvas.drawRoundRect(mRect, 10f, 10f, borderPaint)
            canvas.save()
            canvas.translate(MARGIN + 12f, y + 8f)
            mL.draw(canvas)
            canvas.restore()
            y += mL.height + 26f

            diet.meals.forEach { meal ->
                val mealTitle = mealDisplayName(meal.name, lang) + if (meal.timeHint.isNotBlank()) " · ${meal.timeHint}" else ""
                val kcalSum = meal.items.sumOf { it.calories }
                val pSum = meal.items.sumOf { it.proteinG.toDouble() }.roundToInt()
                val headerTxt = if (kcalSum > 0) "$mealTitle  ($kcalSum kcal · P ${pSum}g)" else mealTitle
                val lines = buildList {
                    meal.items.forEach { item ->
                        add("• ${item.name} — ${item.grams.roundToInt()} g  (${item.calories} kcal · P ${item.proteinG.roundToInt()}g · C ${item.carbsG.roundToInt()}g · F ${item.fatG.roundToInt()}g)")
                    }
                    if (meal.notes.isNotBlank()) add(meal.notes)
                }.joinToString("\n").ifBlank { pick(lang, "No foods listed.", "ماده غذایی ثبت نشده.", "لا توجد أطعمة.", "Keine Einträge.") }

                val tL = makeLayout(headerTxt, cardTitlePaint, CONTENT_W - 24)
                val bL = makeLayout(lines, bodyPaint, CONTENT_W - 24)
                val cardH = 10f + tL.height + 5f + bL.height + 10f
                ensureSpace(cardH + 8f)
                val rect = RectF(MARGIN, y, PAGE_W - MARGIN, y + cardH)
                canvas.drawRoundRect(rect, 10f, 10f, cardPaint)
                canvas.drawRoundRect(rect, 10f, 10f, borderPaint)
                canvas.save()
                canvas.translate(MARGIN + 12f, y + 9f)
                tL.draw(canvas)
                canvas.translate(0f, tL.height + 5f)
                bL.draw(canvas)
                canvas.restore()
                y += cardH + 8f
            }

            if (diet.guidelines.isNotBlank()) {
                y += 4f
                drawText("${pick(lang, "Coach Guidelines", "توصیه‌های مربی", "توجيهات المدرب", "Trainer-Hinweise")}: ${diet.guidelines}", bodyPaint, 4f, 6f)
            }
        }

        if (dateLocale.language.isNotEmpty()) finishPage() else finishPage()
        FileOutputStream(outFile).use { doc.writeTo(it) }
        doc.close()
        return outFile
    }

    private fun pdfUri(context: Context, file: File): Uri =
        FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)

    fun sharePdfSystem(context: Context, pdfFile: File, caption: String, chooserTitle: String) {
        val uri = pdfUri(context, pdfFile)
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = "application/pdf"
            putExtra(Intent.EXTRA_STREAM, uri)
            putExtra(Intent.EXTRA_TEXT, caption)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        context.startActivity(Intent.createChooser(intent, chooserTitle))
    }

    fun shareToWhatsApp(context: Context, pdfFile: File, phone: String, caption: String) {
        val pm = context.packageManager
        val waPkg = listOf("com.whatsapp", "com.whatsapp.w4b").firstOrNull {
            runCatching { pm.getPackageInfo(it, 0) }.isSuccess
        }
        val digits = safePhoneDigits(phone)
        if (waPkg != null) {
            val uri = pdfUri(context, pdfFile)
            val sendIntent = Intent(Intent.ACTION_SEND).apply {
                type = "application/pdf"
                setPackage(waPkg)
                putExtra(Intent.EXTRA_STREAM, uri)
                putExtra(Intent.EXTRA_TEXT, caption)
                if (digits.isNotEmpty()) {
                    putExtra("jid", "$digits@s.whatsapp.net")
                }
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            if (runCatching { context.startActivity(sendIntent) }.isSuccess) return
        }
        // Fallback: open WhatsApp web/app link with message text
        val encoded = URLEncoder.encode(caption, "UTF-8")
        val url = if (digits.isNotEmpty()) "https://wa.me/$digits?text=$encoded" else "https://wa.me/?text=$encoded"
        runCatching {
            context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
        }.onFailure {
            sharePdfSystem(context, pdfFile, caption, "Share PDF")
        }
    }

    fun shareToTelegram(context: Context, pdfFile: File, caption: String) {
        val pm = context.packageManager
        val tgInstalled = runCatching { pm.getPackageInfo("org.telegram.messenger", 0) }.isSuccess
        if (tgInstalled) {
            val uri = pdfUri(context, pdfFile)
            val sendIntent = Intent(Intent.ACTION_SEND).apply {
                type = "application/pdf"
                setPackage("org.telegram.messenger")
                putExtra(Intent.EXTRA_STREAM, uri)
                putExtra(Intent.EXTRA_TEXT, caption)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            if (runCatching { context.startActivity(sendIntent) }.isSuccess) return
        }
        val encoded = URLEncoder.encode(caption, "UTF-8")
        runCatching {
            context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://t.me/share/url?url=${URLEncoder.encode("https://melikabahmanabadi.github.io/varzin/", "UTF-8")}&text=$encoded")))
        }.onFailure {
            sharePdfSystem(context, pdfFile, caption, "Share PDF")
        }
    }

    fun copySummary(context: Context, text: String) {
        val cm = context.getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager
        cm?.setPrimaryClip(ClipData.newPlainText("Varzin Plan", text))
    }
}
