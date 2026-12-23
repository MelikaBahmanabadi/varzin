package com.varzin.app.ui.i18n

import com.varzin.app.data.model.AccountRole
import com.varzin.app.data.model.AssignmentStatus
import com.varzin.app.data.model.BadgeDefinition
import com.varzin.app.data.model.ClientStatus
import com.varzin.app.data.model.Difficulty
import com.varzin.app.data.model.Equipment
import com.varzin.app.data.model.MuscleGroup
import com.varzin.app.data.model.MuscleMapMode
import com.varzin.app.data.model.SessionStatus
import com.varzin.app.data.model.SetType
import com.varzin.app.data.model.ThemeMode
import com.varzin.app.domain.science.AppLanguage

private fun pick(lang: AppLanguage, en: String, fa: String, ar: String, de: String): String =
    when (lang) {
        AppLanguage.FA -> fa
        AppLanguage.AR -> ar
        AppLanguage.DE -> de
        AppLanguage.EN -> en
    }

fun MuscleGroup.localizedLabel(lang: AppLanguage): String = when (this) {
    MuscleGroup.CHEST -> pick(lang, "Chest", "سینه", "الصدر", "Brust")
    MuscleGroup.BACK -> pick(lang, "Back & Lats", "پشت و زیربغل", "الظهر والمجنص", "Rücken & Lat")
    MuscleGroup.SHOULDERS -> pick(lang, "Shoulders", "سرشانه", "الأكتاف", "Schultern")
    MuscleGroup.BICEPS -> pick(lang, "Biceps", "جلو بازو", "البايسبس", "Bizeps")
    MuscleGroup.TRICEPS -> pick(lang, "Triceps", "پشت بازو", "الترايسبس", "Trizeps")
    MuscleGroup.FOREARMS -> pick(lang, "Forearms", "ساعد", "الساعد", "Unterarme")
    MuscleGroup.CORE -> pick(lang, "Core & Abs", "میان‌تنه و شکم", "الجذع والبطن", "Rumpf & Bauch")
    MuscleGroup.QUADS -> pick(lang, "Quads", "چهارسر ران", "الفخذ الأمامي", "Quadrizeps")
    MuscleGroup.HAMSTRINGS -> pick(lang, "Hamstrings", "همسترینگ", "الفخذ الخلفي", "Beinbeuger")
    MuscleGroup.GLUTES -> pick(lang, "Glutes", "سرینی", "الأرداف", "Gesäß")
    MuscleGroup.CALVES -> pick(lang, "Calves", "ساق پا", "السمانة", "Waden")
    MuscleGroup.CARDIO -> pick(lang, "Cardio & Conditioning", "هوازی و استقامت", "الكارديو واللياقة", "Cardio & Ausdauer")
}

fun Equipment.localizedLabel(lang: AppLanguage): String = when (this) {
    Equipment.BARBELL -> pick(lang, "Barbell", "هالتر", "بار", "Langhantel")
    Equipment.DUMBBELL -> pick(lang, "Dumbbell", "دمبل", "دمبل", "Kurzhantel")
    Equipment.CABLE -> pick(lang, "Cable", "سیم‌کش", "كابل", "Kabelzug")
    Equipment.MACHINE -> pick(lang, "Machine", "دستگاه", "جهاز", "Maschine")
    Equipment.KETTLEBELL -> pick(lang, "Kettlebell", "کتل‌بل", "كيتل بيل", "Kettlebell")
    Equipment.BODYWEIGHT -> pick(lang, "Bodyweight", "وزن بدن", "وزن الجسم", "Körpergewicht")
    Equipment.BAND -> pick(lang, "Resistance Band", "کش تمرینی", "شريط مقاومة", "Widerstandsband")
    Equipment.RINGS -> pick(lang, "Gymnastic Rings", "حلقه ژیمناستیک", "حلقات الجمباز", "Turnringe")
    Equipment.CARDIO -> pick(lang, "Cardio", "هوازی", "كارديو", "Cardio")
}

fun Difficulty.localizedLabel(lang: AppLanguage): String = when (this) {
    Difficulty.BEGINNER -> pick(lang, "Beginner", "مبتدی", "مبتدئ", "Anfänger")
    Difficulty.INTERMEDIATE -> pick(lang, "Intermediate", "متوسط", "متوسط", "Fortgeschritten")
    Difficulty.ADVANCED -> pick(lang, "Advanced", "پیشرفته", "متقدم", "Profi")
}

fun MuscleMapMode.localizedLabel(lang: AppLanguage): String = when (this) {
    MuscleMapMode.WEEK -> pick(lang, "Week", "هفته", "الأسبوع", "Woche")
    MuscleMapMode.THIRTY_DAYS -> pick(lang, "30D", "۳۰ روز", "30 يوم", "30T")
    MuscleMapMode.RECOVERY -> pick(lang, "Recovery", "ریکاوری", "الاستشفاء", "Erholung")
    MuscleMapMode.UNTRAINED -> pick(lang, "Untrained", "تمرین‌نشده", "غير مدرب", "Untrainiert")
}

fun ThemeMode.localizedLabel(lang: AppLanguage): String = when (this) {
    ThemeMode.SYSTEM -> pick(lang, "System", "سیستم", "النظام", "System")
    ThemeMode.LIGHT -> pick(lang, "Light", "روشن", "فاتح", "Hell")
    ThemeMode.DARK -> pick(lang, "Dark", "تیره", "داكن", "Dunkel")
}

fun SetType.localizedLabel(lang: AppLanguage): String = when (this) {
    SetType.NORMAL -> pick(lang, "Normal", "عادی", "عادي", "Normal")
    SetType.WARMUP -> pick(lang, "Warm-up", "گرم‌کردن", "إحماء", "Aufwärmen")
    SetType.DROP -> pick(lang, "Drop Set", "دراپ‌ست", "دروب سيت", "Dropsatz")
    SetType.FAILURE -> pick(lang, "Failure", "تا ناتوانی", "حتى الفشل", "Muskelversagen")
    SetType.REST_PAUSE -> pick(lang, "Rest-Pause", "رست‌پاز", "راحة-إيقاف", "Rest-Pause")
    SetType.CLUSTER -> pick(lang, "Cluster", "کلاستر", "كلاستر", "Cluster")
}

fun AccountRole.localizedLabel(lang: AppLanguage): String = when (this) {
    AccountRole.USER -> pick(lang, "Athlete", "ورزشکار", "رياضي", "Athlet")
    AccountRole.COACH -> pick(lang, "Coach", "مربی", "مدرب", "Trainer")
}

fun ClientStatus.localizedLabel(lang: AppLanguage): String = when (this) {
    ClientStatus.ACTIVE -> pick(lang, "Active", "فعال", "نشط", "Aktiv")
    ClientStatus.PAUSED -> pick(lang, "Paused", "متوقف", "متوقف", "Pausiert")
    ClientStatus.ARCHIVED -> pick(lang, "Archived", "بایگانی‌شده", "مؤرشف", "Archiviert")
}

fun AssignmentStatus.localizedLabel(lang: AppLanguage): String = when (this) {
    AssignmentStatus.ACTIVE -> pick(lang, "Active", "فعال", "نشط", "Aktiv")
    AssignmentStatus.COMPLETED -> pick(lang, "Completed", "تکمیل‌شده", "مكتمل", "Abgeschlossen")
    AssignmentStatus.PAUSED -> pick(lang, "Paused", "متوقف", "متوقف", "Pausiert")
}

fun SessionStatus.localizedLabel(lang: AppLanguage): String = when (this) {
    SessionStatus.SCHEDULED -> pick(lang, "Scheduled", "زمان‌بندی‌شده", "مجدول", "Geplant")
    SessionStatus.IN_PROGRESS -> pick(lang, "In Progress", "در حال اجرا", "قيد التنفيذ", "Läuft")
    SessionStatus.COMPLETED -> pick(lang, "Completed", "تکمیل‌شده", "مكتمل", "Abgeschlossen")
}

fun localizedGoalLabel(raw: String, lang: AppLanguage): String {
    val norm = raw.trim().uppercase().replace('-', '_').replace(' ', '_')
    return when {
        norm.contains("HYPERTROPHY") || norm.contains("MUSCLE_GAIN") || norm == "GAIN" ->
            pick(lang, "Hypertrophy", "عضله‌سازی", "بناء العضلات", "Muskelaufbau")
        norm.contains("RECOMP") ->
            pick(lang, "Body Recomposition", "فرم‌دهی و ریکامپ", "إعادة تشكيل الجسم", "Körperrekomposition")
        norm.contains("FAT_LOSS") || norm.contains("CUT") || norm.contains("WEIGHT_LOSS") ->
            pick(lang, "Fat Loss", "چربی‌سوزی", "حرق الدهون", "Fettabbau")
        norm.contains("STRENGTH") ->
            pick(lang, "Strength", "قدرتی", "القوة", "Kraft")
        norm.contains("ENDURANCE") || norm.contains("CARDIO") ->
            pick(lang, "Endurance", "استقامت و هوازی", "التحمل", "Ausdauer")
        norm.contains("MOBILITY") || norm.contains("FLEXIBILITY") ->
            pick(lang, "Mobility", "انعطاف و موبیلیتی", "المرونة", "Beweglichkeit")
        norm.contains("MAINTENANCE") ->
            pick(lang, "Maintenance", "تثبیت وزن", "الحفاظ على الوزن", "Erhaltung")
        norm.contains("REHAB") || norm.contains("RECOVERY") ->
            pick(lang, "Rehab & Recovery", "بازتوانی و ریکاوری", "التأهيل والاستشفاء", "Reha & Erholung")
        norm.contains("FITNESS") ->
            pick(lang, "General Fitness", "تناسب اندام عمومی", "اللياقة العامة", "Allgemeine Fitness")
        else -> raw
    }
}

fun localizedDateLocale(lang: AppLanguage): java.util.Locale = when (lang) {
    AppLanguage.FA -> java.util.Locale.forLanguageTag("fa-IR")
    AppLanguage.AR -> java.util.Locale.forLanguageTag("ar")
    AppLanguage.DE -> java.util.Locale.GERMAN
    AppLanguage.EN -> java.util.Locale.ENGLISH
}

fun BadgeDefinition.localizedTitle(lang: AppLanguage): String = when (id) {
    "firstStep" -> pick(lang, "First step", "گام نخست", "الخطوة الأولى", "Erster Schritt")
    "firstWorkout" -> pick(lang, "First Lift", "اولین تمرین", "أول تمرين", "Erstes Training")
    "firstRoutine" -> pick(lang, "Planner", "برنامه‌ریز", "المخطط", "Planer")
    "firstRecord" -> pick(lang, "First PR", "اولین رکورد", "أول رقم قياسي", "Erster PR")
    "workouts10" -> pick(lang, "10 Sessions", "۱۰ جلسه", "10 جلسات", "10 Einheiten")
    "workouts50" -> pick(lang, "50 Sessions", "۵۰ جلسه", "50 جلسة", "50 Einheiten")
    "workouts100" -> pick(lang, "Century Club", "باشگاه ۱۰۰", "نادي المئة", "100er-Club")
    "streak3" -> pick(lang, "3-Day Spark", "جرقه ۳ روزه", "شرارة 3 أيام", "3-Tage-Serie")
    "streak7" -> pick(lang, "Week Warrior", "جنگجوی هفته", "محارب الأسبوع", "Wochen-Krieger")
    "streak30" -> pick(lang, "30-Day Iron", "آهنین ۳۰ روزه", "حديد 30 يومًا", "30-Tage-Eisen")
    "sets100" -> pick(lang, "100 Sets", "۱۰۰ ست", "100 مجموعة", "100 Sätze")
    "sets1000" -> pick(lang, "1,000 Sets", "۱۰۰۰ ست", "1,000 مجموعة", "1.000 Sätze")
    "tonne1" -> pick(lang, "First Tonne", "اولین تُن", "أول طن", "Erste Tonne")
    "tonnes10" -> pick(lang, "10 Tonnes", "۱۰ تُن", "10 أطنان", "10 Tonnen")
    "tonnes100" -> pick(lang, "100 Tonnes", "۱۰۰ تُن", "100 طن", "100 Tonnen")
    "hours10" -> pick(lang, "10 Hours", "۱۰ ساعت", "10 ساعات", "10 Stunden")
    "exercises75" -> pick(lang, "Explorer", "کاشف حرکات", "مستكشف", "Entdecker")
    "earlyBird" -> pick(lang, "Early Bird", "سحرخیز", "مبكر الصباح", "Frühaufsteher")
    "heavyDay" -> pick(lang, "Heavy Day", "روز سنگین", "يوم ثقيل", "Schwerer Tag")
    "food1" -> pick(lang, "First Fuel", "اولین وعده", "أول وجبة", "Erste Mahlzeit")
    "water30" -> pick(lang, "Hydrated", "آبرسان", "ترطيب مستمر", "Hydriert")
    else -> title
}

fun BadgeDefinition.localizedDescription(lang: AppLanguage): String = when (id) {
    "firstStep" -> pick(lang, "Opened Varzin and started your journey", "ورزین را باز کردید و مسیرتان شروع شد", "فتحت ورزين وبدأت رحلتك", "Varzin geöffnet und gestartet")
    "firstWorkout" -> pick(lang, "Complete your first workout", "اولین تمرین خود را تکمیل کنید", "أكمل تمرينك الأول", "Erstes Training abschließen")
    "firstRoutine" -> pick(lang, "Create or customize a routine", "یک روتین بسازید یا ویرایش کنید", "أنشئ روتينًا أو خصّصه", "Eine Routine erstellen")
    "firstRecord" -> pick(lang, "Set your first personal record", "اولین رکورد شخصی را ثبت کنید", "سجّل أول رقم قياسي شخصي", "Ersten persönlichen Rekord setzen")
    "workouts10" -> pick(lang, "Complete 10 logged workouts", "۱۰ تمرین ثبت‌شده را کامل کنید", "أكمل 10 تمارين مسجلة", "10 Workouts abschließen")
    "workouts50" -> pick(lang, "Complete 50 logged workouts", "۵۰ تمرین ثبت‌شده را کامل کنید", "أكمل 50 تمرينًا مسجلًا", "50 Workouts abschließen")
    "workouts100" -> pick(lang, "Complete 100 logged workouts", "۱۰۰ تمرین ثبت‌شده را کامل کنید", "أكمل 100 تمرين مسجل", "100 Workouts abschließen")
    "streak3" -> pick(lang, "Maintain a 3-day streak", "۳ روز پیوستگی تمرین را حفظ کنید", "حافظ على التزام 3 أيام", "3-Tage-Serie halten")
    "streak7" -> pick(lang, "Maintain a 7-day streak", "۷ روز پیوستگی تمرین را حفظ کنید", "حافظ على التزام 7 أيام", "7-Tage-Serie halten")
    "streak30" -> pick(lang, "Maintain a 30-day streak", "۳۰ روز پیوستگی تمرین را حفظ کنید", "حافظ على التزام 30 يومًا", "30-Tage-Serie halten")
    "sets100" -> pick(lang, "Log 100 completed sets", "۱۰۰ ست تکمیل‌شده ثبت کنید", "سجّل 100 مجموعة مكتملة", "100 Sätze abschließen")
    "sets1000" -> pick(lang, "Log 1,000 completed sets", "۱۰۰۰ ست تکمیل‌شده ثبت کنید", "سجّل 1,000 مجموعة مكتملة", "1.000 Sätze abschließen")
    "tonne1" -> pick(lang, "Lift 1,000 kg total volume", "مجموعاً ۱۰۰۰ کیلوگرم جابه‌جا کنید", "ارفع إجمالي 1,000 كجم", "1.000 kg Gesamtvolumen bewegen")
    "tonnes10" -> pick(lang, "Lift 10,000 kg total volume", "مجموعاً ۱۰٬۰۰۰ کیلوگرم جابه‌جا کنید", "ارفع إجمالي 10,000 كجم", "10.000 kg Gesamtvolumen bewegen")
    "tonnes100" -> pick(lang, "Lift 100,000 kg total volume", "مجموعاً ۱۰۰٬۰۰۰ کیلوگرم جابه‌جا کنید", "ارفع إجمالي 100,000 كجم", "100.000 kg Gesamtvolumen bewegen")
    "hours10" -> pick(lang, "Train for 10 total hours", "مجموعاً ۱۰ ساعت تمرین کنید", "تدرّب لمدة 10 ساعات إجمالًا", "Insgesamt 10 Stunden trainieren")
    "exercises75" -> pick(lang, "Log 75 unique exercises", "۷۵ حرکت مختلف را ثبت کنید", "سجّل 75 تمرينًا مختلفًا", "75 verschiedene Übungen loggen")
    "earlyBird" -> pick(lang, "Start a workout before 7:00 AM", "یک تمرین را قبل از ساعت ۷ صبح شروع کنید", "ابدأ تمرينًا قبل الساعة 7 صباحًا", "Training vor 7:00 Uhr starten")
    "heavyDay" -> pick(lang, "Lift 10+ tonnes in one session", "بیش از ۱۰ تُن در یک جلسه بزنید", "ارفع 10 أطنان في جلسة واحدة", "10+ Tonnen in einer Einheit heben")
    "food1" -> pick(lang, "Log your first meal", "اولین وعده غذایی را ثبت کنید", "سجّل وجبتك الأولى", "Erste Mahlzeit eintragen")
    "water30" -> pick(lang, "Log water across 30 days", "در ۳۰ روز مصرف آب را ثبت کنید", "سجّل شرب الماء خلال 30 يومًا", "An 30 Tagen Wasser erfassen")
    else -> description
}

fun BadgeDefinition.localizedProgress(lang: AppLanguage): String {
    if (lang == AppLanguage.EN) return progressText
    if (progressText == "Unlocked") {
        return pick(lang, "Unlocked", "آزاد شده", "مفتوحة", "Freigeschaltet")
    }
    return when (lang) {
        AppLanguage.FA -> progressText.replace("t", " تُن").replace("h", " ساعت")
        AppLanguage.AR -> progressText.replace("t", " طن").replace("h", " س")
        AppLanguage.DE -> progressText.replace("h", " Std.")
        AppLanguage.EN -> progressText
    }
}

fun localizedMonthInitials(lang: AppLanguage): List<String> = when (lang) {
    AppLanguage.FA -> listOf("ژان", "فور", "مار", "آور", "مه", "ژوئ", "ژوئ", "اوت", "سپت", "اکت", "نوا", "دسا")
    AppLanguage.AR -> listOf("ين", "فب", "مر", "أب", "مي", "ين", "يل", "أغ", "سب", "أك", "نف", "دي")
    AppLanguage.DE -> listOf("J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D")
    AppLanguage.EN -> listOf("J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D")
}

fun localizedExerciseSteps(
    slug: String,
    primaryMuscle: MuscleGroup,
    englishSteps: List<String>,
    lang: AppLanguage
): List<String> {
    if (lang == AppLanguage.EN) return englishSteps
    if (slug == "battle-ropes") {
        return when (lang) {
            AppLanguage.FA -> listOf(
                "طناب‌ها را محکم ببندید و هر انتها را با یک دست بگیرید.",
                "عقب بروید تا طناب‌ها تقریباً کشیده شوند و زانوها را کمی خم کنید.",
                "در وضعیت نیم‌اسکوات با سینه بالا قرار بگیرید.",
                "طناب‌ها را به‌صورت متناوب بالا و پایین بزنید تا موج ایجاد شود.",
                "میان‌تنه را منقبض نگه دارید و در کل ست موج‌ها را حفظ کنید."
            )
            AppLanguage.AR -> listOf(
                "ثبّت الحبال وأمسك بكل طرف في يد.",
                "تراجع للخلف حتى تصبح الحبال شبه مشدودة واثنِ ركبتيك.",
                "اجلس في نصف سكوات مع رفع الصدر.",
                "حرّك الحبال بالتناوب للأعلى والأسفل لصنع موجات.",
                "حافظ على شد الجذع واستمرار الموجات طوال المجموعة."
            )
            AppLanguage.DE -> listOf(
                "Seile verankern und je ein Ende greifen.",
                "Zurücktreten, bis die Seile fast straff sind, Knie leicht beugen.",
                "In eine Viertel-Kniebeuge mit aufrechter Brust gehen.",
                "Seile abwechselnd auf und ab schlagen, um Wellen zu erzeugen.",
                "Rumpf anspannen und den Rhythmus den ganzen Satz über halten."
            )
            AppLanguage.EN -> englishSteps
        }
    }
    return when (primaryMuscle) {
        MuscleGroup.CHEST -> when (lang) {
            AppLanguage.FA -> listOf(
                "کتف‌ها را به عقب و پایین روی نیمکت یا زمین ثابت کنید.",
                "هالتر یا دمبل را کمی بازتر از عرض شانه بگیرید و مچ‌ها را هم‌راستای آرنج نگه دارید.",
                "وزنه را با کنترل در ۲ تا ۳ ثانیه تا خط وسط سینه پایین بیاورید.",
                "با فشار یکنواخت پاها وزنه را به بالا پرس کنید و آرنج‌ها را بیش از حد باز نکنید."
            )
            AppLanguage.AR -> listOf(
                "ثبّت لوحي الكتف للخلف والأسفل على المقعد أو الأرض.",
                "أمسك بمسافة أوسع قليلًا من الكتفين مع محاذاة المعصم والمرفق.",
                "أنزل الوزن بتحكم خلال ٢ إلى ٣ ثوانٍ نحو منتصف الصدر.",
                "ادفع بالتساوي من القدمين للأعلى دون فتح المرفقين بشكل مفرط."
            )
            AppLanguage.DE -> listOf(
                "Schulterblätter nach hinten und unten auf der Bank fixieren.",
                "Etwas breiter als schulterbreit greifen, Handgelenke über den Ellbogen.",
                "Gewicht kontrolliert in 2–3 Sekunden zur mittleren Brust senken.",
                "Gleichmäßig über die Füße drücken, ohne die Ellbogen zu weit auszustellen."
            )
            AppLanguage.EN -> englishSteps
        }
        MuscleGroup.BACK -> when (lang) {
            AppLanguage.FA -> listOf(
                "میان‌تنه را سفت کنید و میله یا دستگیره‌ها را محکم بگیرید.",
                "هر تکرار را با پایین و عقب کشیدن کتف‌ها شروع کنید.",
                "به‌جای دست‌ها، با آرنج بکشید تا به اوج انقباض پشت برسید.",
                "بالا کمی مکث کنید و با کنترل به کشش کامل زیربغل برگردید."
            )
            AppLanguage.AR -> listOf(
                "شد الجذع وأمسك البار أو المقابض بثبات.",
                "ابدأ كل تكرار بخفض وضم لوحي الكتف.",
                "اسحب بالمرفقين وليس باليدين حتى ذروة انقباض الظهر.",
                "توقف قليلًا بالأعلى ثم عد بسلاسة لتمدد كامل."
            )
            AppLanguage.DE -> listOf(
                "Rumpf stabilisieren und Stange oder Griffe fest umfassen.",
                "Jede Wiederholung mit dem Absenken und Zusammenziehen der Schulterblätter starten.",
                "Mit den Ellbogen statt den Händen bis zur vollen Kontraktion ziehen.",
                "Kurz halten und kontrolliert in die volle Dehnung zurückkehren."
            )
            AppLanguage.EN -> englishSteps
        }
        MuscleGroup.SHOULDERS -> when (lang) {
            AppLanguage.FA -> listOf(
                "قفسه سینه را هم‌راستای لگن قرار دهید و شکم را قبل از شروع منقبض کنید.",
                "در ابتدای حرکت از بالا انداختن شانه‌ها (کول) خودداری کنید.",
                "حرکت را در راستای طبیعی کتف و با ریتم آرام و کنترل‌شده انجام دهید.",
                "وزنه را آهسته به نقطه شروع برگردانید و تنش را حفظ کنید."
            )
            AppLanguage.AR -> listOf(
                "حاذي القفص الصدري فوق الحوض وشد البطن قبل الرفع.",
                "تجنب رفع الأكتاف للأعلى عند بداية الحركة.",
                "تحرك في مستوى الكتف بإيقاع سلس ومتحكم.",
                "أنزل ببطء إلى وضع البداية مع الحفاظ على التوتر العضلي."
            )
            AppLanguage.DE -> listOf(
                "Brustkorb über dem Becken ausrichten und Bauch anspannen.",
                "Zu Beginn nicht die Schultern hochziehen.",
                "In der Schulterblattebene gleichmäßig und kontrolliert bewegen.",
                "Langsam und unter Spannung in die Ausgangsposition senken."
            )
            AppLanguage.EN -> englishSteps
        }
        MuscleGroup.BICEPS -> when (lang) {
            AppLanguage.FA -> listOf(
                "بازوها را کنار بدن ثابت نگه دارید و به عقب خم نشوید.",
                "آرنج را بدون حرکت اضافی خم کنید و مچ‌ها را خنثی نگه دارید.",
                "در بالای حرکت جلو بازو را نیم ثانیه محکم منقبض کنید.",
                "وزنه را با کنترل کامل تا کشش نزدیک به کامل پایین بیاورید."
            )
            AppLanguage.AR -> listOf(
                "ثبّت الذراعين العلويتين بجانب جسمك دون الميل للخلف.",
                "اثنِ المرفق بسلاسة مع إبقاء المعصم مستقيمًا.",
                "اعصر عضلة البايسبس بالأعلى لنصف ثانية.",
                "أنزل بتحكم كامل حتى تقترب الذراعان من الامتداد."
            )
            AppLanguage.DE -> listOf(
                "Oberarme stabil am Körper fixieren, nicht nach hinten lehnen.",
                "Ellbogen sauber beugen, Handgelenke neutral halten.",
                "Bizeps oben kurz kräftig anspannen.",
                "Kontrolliert bis fast zur vollen Streckung absenken."
            )
            AppLanguage.EN -> englishSteps
        }
        MuscleGroup.TRICEPS -> when (lang) {
            AppLanguage.FA -> listOf(
                "آرنج‌ها را در فضا ثابت نگه دارید و بازو را جابه‌جا نکنید.",
                "با کنترل آرنج را خم کنید تا کشش عمیق پشت بازو حس شود.",
                "بدون تاب خوردن بدن، با انقباض پشت بازو دست را کامل صاف کنید.",
                "بازگشت را کنترل کنید تا تنش مداوم روی عضله باقی بماند."
            )
            AppLanguage.AR -> listOf(
                "ثبّت المرفقين وحافظ على الذراع العلوية ساكنة طوال الحركة.",
                "اثنِ ببطء للوصول إلى تمدد عميق في الترايسبس.",
                "مدّ الذراع للانقباض الكامل دون تمايل الجذع.",
                "تحكم في العودة للحفاظ على توتر مستمر."
            )
            AppLanguage.DE -> listOf(
                "Ellbogen im Raum fixieren und Oberarme ruhig halten.",
                "Langsam beugen für eine tiefe Dehnung des Trizeps.",
                "Ohne Schwung sauber bis zur Streckung ausfahren.",
                "Rückweg kontrollieren, damit die Spannung erhalten bleibt."
            )
            AppLanguage.EN -> englishSteps
        }
        MuscleGroup.QUADS -> when (lang) {
            AppLanguage.FA -> listOf(
                "پاها را به اندازه عرض شانه محکم روی زمین بگذارید و شکم را سفت کنید.",
                "همزمان از زانو و لگن خم شوید و سینه را بالا نگه دارید.",
                "تا عمق راحت و کامل پایین بروید؛ زانوها هم‌راستای پنجه حرکت کنند.",
                "با فشار از میانه کف پا و تنه صاف به بالا برگردید."
            )
            AppLanguage.AR -> listOf(
                "ثبّت القدمين بعرض الكتفين وشد عضلات الوسط.",
                "اثنِ الركبتين والوركين معًا مع إبقاء الصدر مرتفعًا.",
                "انزل بعمق مريح مع تتبع الركبتين لاتجاه الأصابع.",
                "ادفع للأعلى من منتصف القدم مع الحفاظ على استقامة الجذع."
            )
            AppLanguage.DE -> listOf(
                "Füße schulterbreit fest aufstellen und Rumpf anspannen.",
                "Gleichzeitig in Hüfte und Knie beugen, Brust aufrecht halten.",
                "Kontrolliert tief gehen, Knie folgen den Fußspitzen.",
                "Über den Mittelfuß kraftvoll nach oben drücken."
            )
            AppLanguage.EN -> englishSteps
        }
        MuscleGroup.HAMSTRINGS -> when (lang) {
            AppLanguage.FA -> listOf(
                "زانوها را کمی نرم نگه دارید و ستون فقرات را کاملاً خنثی قفل کنید.",
                "لگن را صاف به عقب بکشید تا کشش واضح در پشت ران حس شود.",
                "وزنه را در طول پایین آمدن نزدیک به پاها نگه دارید.",
                "با فشار انفجاری لگن به جلو صاف بایستید بدون گودی کمر اضافه."
            )
            AppLanguage.AR -> listOf(
                "حافظ على انحناء بسيط بالركبة وعمود فقري محايد.",
                "ادفع الوركين للخلف حتى تشعر بتمدد قوي في الفخذ الخلفي.",
                "أبقِ الوزن قريبًا من الساقين أثناء النزول.",
                "ادفع الوركين للأمام للوقوف باستقامة دون فرط تقوس."
            )
            AppLanguage.DE -> listOf(
                "Knie leicht beugen und Wirbelsäule neutral stabilisieren.",
                "Hüfte gerade nach hinten schieben, bis die Beinbeuger stark dehnen.",
                "Gewicht während der gesamten Abwärtsbewegung nah an den Beinen führen.",
                "Hüfte kraftvoll nach vorn drücken, ohne ins Hohlkreuz zu fallen."
            )
            AppLanguage.EN -> englishSteps
        }
        MuscleGroup.GLUTES -> when (lang) {
            AppLanguage.FA -> listOf(
                "پاشنه پا را دقیقاً زیر زانو تنظیم کنید.",
                "دنده‌ها را پایین و شکم را سفت کنید و بالای حرکت لگن را کمی جمع کنید.",
                "در اوج انقباض سرینی ۱ ثانیه کامل مکث کنید.",
                "با کنترل و بدون به‌هم ریختن فرم کمر پایین بیاورید."
            )
            AppLanguage.AR -> listOf(
                "حاذي الكعبين مباشرة تحت الركبتين.",
                "شد البطن واجمع الحوض قليلًا عند أعلى الحركة.",
                "توقف لثانية كاملة عند ذروة انقباض الأرداف.",
                "أنزل بتحكم دون فقدان استقامة الظهر."
            )
            AppLanguage.DE -> listOf(
                "Fersen direkt unter den Knien positionieren.",
                "Rippen unten halten und Becken oben leicht einrollen.",
                "Am höchsten Punkt 1 Sekunde voll anspannen.",
                "Kontrolliert und mit neutraler Wirbelsäule absenken."
            )
            AppLanguage.EN -> englishSteps
        }
        MuscleGroup.CORE -> when (lang) {
            AppLanguage.FA -> listOf(
                "با بازدم ملایم دنده‌ها را پایین بکشید تا عضلات عمقی شکم فعال شوند.",
                "اجازه ندهید گودی کمر از حالت خنثی خارج شود.",
                "هر تکرار را بدون ضربه و تاب لگن انجام دهید.",
                "در اوج انقباض لحظه‌ای مکث کنید و آرام برگردید."
            )
            AppLanguage.AR -> listOf(
                "ازفر برفق لسحب القفص الصدري للأسفل وتفعيل الجذع العميق.",
                "امنع أسفل الظهر من التقوس المفرط.",
                "أدِّ كل تكرار بسلاسة دون اندفاع من الوركين.",
                "توقف لحظة عند ذروة الانقباض ثم عد بتحكم."
            )
            AppLanguage.DE -> listOf(
                "Leicht ausatmen, um Rippen abzusenken und tiefe Rumpfmuskeln zu aktivieren.",
                "Unteren Rücken nicht ins Hohlkreuz fallen lassen.",
                "Jede Wiederholung ruhig und ohne Schwung aus der Hüfte ausführen.",
                "Kurz in der Kontraktion halten und kontrolliert zurückkehren."
            )
            AppLanguage.EN -> englishSteps
        }
        MuscleGroup.CALVES -> when (lang) {
            AppLanguage.FA -> listOf(
                "سینه پا را محکم روی لبه سکو یا زمین قرار دهید.",
                "پاشنه را کامل پایین بیاورید و ۲ ثانیه مکث کنید تا جهش حذف شود.",
                "با قدرت روی پنجه بلند شوید تا انقباض کامل ساق رخ دهد.",
                "بالا ۱ ثانیه مکث کنید و به آرامی پایین بروید."
            )
            AppLanguage.AR -> listOf(
                "ضع مشط القدم بثبات على حافة المنصة أو الأرض.",
                "أنزل الكعب بالكامل وتوقف ثانيتين لإلغاء الارتداد.",
                "اضغط بقوة على أصابع القدم للانقباض الكامل.",
                "ثبت بالأعلى ثانية واحدة ثم انزل ببطء."
            )
            AppLanguage.DE -> listOf(
                "Fußballen sicher auf die Kante oder den Boden setzen.",
                "Fersen voll absenken und 2 Sekunden pausieren.",
                "Kraftvoll auf die Zehenspitzen drücken bis zur vollen Kontraktion.",
                "Oben 1 Sekunde halten und langsam absenken."
            )
            AppLanguage.EN -> englishSteps
        }
        MuscleGroup.FOREARMS -> when (lang) {
            AppLanguage.FA -> listOf(
                "آرنج‌ها را ثابت نگه دارید و مچ‌ها را در یک راستا قرار دهید.",
                "حرکت را فقط از مچ یا پنجه و در دامنه کامل انجام دهید.",
                "مرحله پایین آوردن را آرام انجام دهید تا تنش ساعد حفظ شود."
            )
            AppLanguage.AR -> listOf(
                "ثبّت المرفقين وحافظ على استقامة المعصمين.",
                "حرّك فقط من المعصم أو القبضة ضمن مدى حركة كامل.",
                "لا تستعجل مرحلة النزول لإبقاء الساعد تحت الضغط."
            )
            AppLanguage.DE -> listOf(
                "Ellbogen fixieren und Handgelenke sauber ausrichten.",
                "Nur aus dem Handgelenk oder Griff über den vollen Weg bewegen.",
                "Abwärtsbewegung nicht überstürzen, damit Unterarme unter Spannung bleiben."
            )
            AppLanguage.EN -> englishSteps
        }
        MuscleGroup.CARDIO -> when (lang) {
            AppLanguage.FA -> listOf(
                "قبل از افزایش سرعت، قامت صاف و شانه‌های ریلکس داشته باشید.",
                "ریتم پایدار پیدا کنید و تنفس منظم از بینی و دهان را هماهنگ کنید.",
                "در طول کل بازه حرکت را نرم و پیوسته نگه دارید."
            )
            AppLanguage.AR -> listOf(
                "حافظ على قوام مستقيم وأكتاف مسترخية قبل زيادة الوتيرة.",
                "جد إيقاعًا مستدامًا ونسّق التنفس المنتظم.",
                "حافظ على خفة وسلاسة الحركة طوال الفترة."
            )
            AppLanguage.DE -> listOf(
                "Aufrechte Haltung mit lockeren Schultern einnehmen, bevor das Tempo steigt.",
                "Nachhaltigen Rhythmus finden und gleichmäßig atmen.",
                "Während des gesamten Intervalls leicht und geschmeidig bleiben."
            )
            AppLanguage.EN -> englishSteps
        }
    }
}
