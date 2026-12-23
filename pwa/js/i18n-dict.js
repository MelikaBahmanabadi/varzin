(function (root) {
  'use strict';

  // Dictionary format: exactEnglishKey -> [FA (Persian), AR (Arabic), DE (German)]
  const D = {
    // --- Core Brand & Navigation ---
    'Today': ['امروز', 'اليوم', 'Heute'],
    'Home': ['خانه', 'الرئيسية', 'Start'],
    'Progress': ['پیشرفت', 'التقدم', 'Fortschritt'],
    'Library': ['حرکات', 'المكتبة', 'Bibliothek'],
    'Exercises': ['حرکات', 'التمارين', 'Übungen'],
    'Exercise Library': ['بانک حرکات', 'مكتبة التمارين', 'Übungsbibliothek'],
    'Profile': ['پروفایل', 'الملف الشخصي', 'Profil'],
    'Dashboard': ['داشبورد', 'لوحة التحكم', 'Dashboard'],
    'Clients': ['شاگردان', 'المتدربون', 'Klienten'],
    'Programs': ['برنامه‌ها', 'البرامج', 'Programme'],
    'Settings': ['تنظیمات', 'الإعدادات', 'Einstellungen'],
    'Back': ['بازگشت', 'رجوع', 'Zurück'],
    'Close': ['بستن', 'إغلاق', 'Schließen'],
    'Cancel': ['انصراف', 'إلغاء', 'Abbrechen'],
    'Save': ['ذخیره', 'حفظ', 'Speichern'],
    'Done': ['انجام شد', 'تم', 'Fertig'],
    'Edit': ['ویرایش', 'تعديل', 'Bearbeiten'],
    'Delete': ['حذف', 'حذف', 'Löschen'],
    'Remove': ['حذف', 'إزالة', 'Entfernen'],
    'Add': ['افزودن', 'إضافة', 'Hinzufügen'],
    'Create': ['ساخت', 'إنشاء', 'Erstellen'],
    'Assign': ['تخصیص', 'تعيين', 'Zuweisen'],
    'Assigned': ['تخصیص‌یافته', 'مُعيَّن', 'Zugewiesen'],
    'Search': ['جستجو', 'بحث', 'Suchen'],
    'Refresh': ['به‌روزرسانی', 'تحديث', 'Aktualisieren'],
    'Force Refresh': ['به‌روزرسانی نسخه', 'تحديث التطبيق', 'Neu laden'],
    'Copy': ['کپی کد', 'نسخ', 'Kopieren'],
    'Skip': ['رد کردن', 'تخطي', 'Überspringen'],
    'Reset': ['بازنشانی', 'إعادة تعيين', 'Zurücksetzen'],
    'Repeat': ['تکرار', 'تكرار', 'Wiederholen'],
    'Finish': ['پایان', 'إنهاء', 'Beenden'],
    'Start': ['شروع', 'بدء', 'Start'],
    'Resume': ['ادامه', 'استئناف', 'Fortsetzen'],
    'Use': ['استفاده', 'استخدام', 'Verwenden'],
    'Apply': ['اعمال', 'تطبيق', 'Anwenden'],
    'Replace': ['جایگزینی', 'استبدال', 'Ersetzen'],
    'Install': ['نصب', 'تثبيت', 'Installieren'],
    'See all': ['مشاهده همه', 'عرض الكل', 'Alle anzeigen'],
    'See all (21)': ['مشاهده همه (۲۱)', 'عرض الكل (21)', 'Alle anzeigen (21)'],
    'Auto': ['خودکار', 'تلقائي', 'Auto'],
    'Link': ['اتصال', 'ربط', 'Verbinden'],
    'Unlink': ['قطع اتصال', 'فصل', 'Trennen'],
    'Complete': ['تکمیل', 'إكمال', 'Abschließen'],
    'Reopen': ['بازگشایی', 'إعادة فتح', 'Wieder öffnen'],
    'Rest': ['استراحت', 'راحة', 'Pause'],
    'Dark': ['تیره', 'داكن', 'Dunkel'],
    'Light': ['روشن', 'فاتح', 'Hell'],
    'System': ['سیستم', 'النظام', 'System'],
    'All': ['همه', 'الكل', 'Alle'],

    // --- Auth & Roles ---
    '100% LOCAL · NO CLOUD': ['ذخیره‌سازی کاملاً آفلاین', 'تخزين محلي بالكامل', '100% LOKAL · OHNE CLOUD'],
    'Login': ['ورود', 'تسجيل الدخول', 'Anmelden'],
    'Sign In': ['ورود', 'تسجيل الدخول', 'Anmelden'],
    'Sign In Offline': ['ورود به برنامه', 'تسجيل الدخول', 'Offline anmelden'],
    'Register': ['ثبت‌نام', 'إنشاء حساب', 'Registrieren'],
    'SELECT YOUR ROLE': ['انتخاب نقش حساب کاربری', 'اختر دورك', 'WÄHLE DEINE ROLLE'],
    'Athlete': ['ورزشکار', 'رياضي', 'Athlet'],
    'ATHLETE': ['ورزشکار', 'رياضي', 'ATHLET'],
    'Coach': ['مربی', 'مدرب', 'Trainer'],
    'COACH': ['مربی', 'مدرب', 'TRAINER'],
    'Coach:': ['مربی:', 'المدرب:', 'Trainer:'],
    'Display Name': ['نام نمایشی', 'الاسم الكامل', 'Anzeigename'],
    'Full Name': ['نام و نام خانوادگی', 'الاسم الكامل', 'Vollständiger Name'],
    'Username': ['نام کاربری', 'اسم المستخدم', 'Benutzername'],
    'Password': ['رمز عبور', 'كلمة المرور', 'Passwort'],
    'Training Goal': ['هدف تمرینی', 'هدف التدريب', 'Trainingsziel'],
    'Goal': ['هدف', 'الهدف', 'Ziel'],
    'Specialty': ['تخصص', 'التخصص', 'Spezialgebiet'],
    'Certifications': ['مدارک و گواهینامه‌ها', 'الشهادات', 'Zertifikate'],
    'Bio': ['معرفی کوتاه', 'نبذة تعريفية', 'Biografie'],
    'SAVED LOCAL ACCOUNTS': ['حساب‌های ذخیره شده روی دستگاه', 'الحسابات المحلية المحفوظة', 'GESPEICHERTE LOKALE KONTEN'],
    'LOCAL ACCOUNT': ['حساب کاربری محلی', 'الحساب المحلي', 'LOKALES KONTO'],
    'Demo Local Accounts:': ['حساب‌های نمونه آماده:', 'حسابات تجريبية محلية:', 'Demo-Konten (lokal):'],
    'Switch / Logout': ['خروج / تغییر حساب', 'تبديل / خروج', 'Wechseln / Abmelden'],
    'Switch Account': ['تغییر حساب', 'تبديل الحساب', 'Konto wechseln'],
    'Select Language': ['انتخاب زبان', 'اختر اللغة', 'Sprache wählen'],
    'Select language': ['انتخاب زبان', 'اختر اللغة', 'Sprache wählen'],
    'Language': ['زبان برنامه', 'اللغة', 'Sprache'],

    // --- Banners & Live Bar ---
    'Install Varzin on iPhone': ['نصب ورزین روی آیفون', 'تثبيت ورزين على آيفون', 'Varzin auf dem iPhone installieren'],
    'Tap Share ⬆︎ then "Add to Home Screen" for full-screen offline access.': ['روی دکمه اشتراک ⬆︎ و سپس «Add to Home Screen» بزنید.', 'اضغط على مشاركة ⬆︎ ثم «إضافة إلى الشاشة الرئيسية».', 'Tippe auf Teilen ⬆︎ und dann „Zum Home-Bildschirm“.'],
    'A new version of Varzin is ready.': ['نسخه جدید ورزین آماده است.', 'إصدار جديد من ورزين جاهز.', 'Eine neue Version von Varzin ist verfügbar.'],
    'Live Workout': ['تمرین در حال اجرا', 'تمرين مباشر', 'Laufendes Training'],
    'LIVE WORKOUT': ['تمرین فعال', 'تمرين مباشر', 'LAUFENDES TRAINING'],
    'Workout Complete!': ['تمرین با موفقیت تمام شد!', 'اكتمل التمرين!', 'Training abgeschlossen!'],

    // --- Today / Focus / Home ---
    "TODAY'S FOCUS": ['تمرکز امروز', 'تركيز اليوم', 'HEUTIGER FOKUS'],
    'Start workout': ['شروع تمرین', 'ابدأ التمرين', 'Training starten'],
    'Start a workout': ['شروع تمرین', 'ابدأ تمرينًا', 'Training starten'],
    'Resume session': ['ادامه تمرین', 'استئناف الجلسة', 'Sitzung fortsetzen'],
    'This week': ['این هفته', 'هذا الأسبوع', 'Diese Woche'],
    'GETTING STARTED': ['شروع سریع', 'البداية السريعة', 'ERSTE SCHRITTE'],
    'Complete your first workout to unlock volume curves, recovery maps, and PR tracking.': ['اولین تمرین خود را ثبت کنید تا نمودار حجم، نقشه ریکاوری و رکوردها فعال شوند.', 'أكمل تمرينك الأول لفتح منحنيات الحجم وخرائط الاستشفاء والأرقام القياسية.', 'Schließe dein erstes Training ab, um Volumenkurven, Erholungskarten und PRs freizuschalten.'],
    'VOLUME': ['حجم کل', 'الحجم', 'VOLUMEN'],
    'VOLUME · 30D': ['حجم · ۳۰ روز', 'الحجم · 30 يومًا', 'VOLUMEN · 30T'],
    'SETS': ['ست‌ها', 'المجموعات', 'SÄTZE'],
    'SET': ['ست', 'مجموعة', 'SATZ'],
    'PRS': ['رکوردها', 'الأرقام القياسية', 'PRs'],
    'REPS': ['تکرار', 'التكرارات', 'WDH'],
    'Reps': ['تکرار', 'التكرارات', 'Wdh.'],
    'WEIGHT': ['وزنه', 'الوزن', 'GEWICHT'],
    'TIME': ['زمان', 'الوقت', 'ZEIT'],
    'Time': ['زمان', 'الوقت', 'Zeit'],
    'Duration': ['مدت زمان', 'المدة', 'Dauer'],
    'Activity': ['فعالیت', 'النشاط', 'Aktivität'],
    'Recommended': ['پیشنهادی', 'مقترح', 'Empfohlen'],
    'Routines': ['برنامه‌ها', 'الروتين', 'Routinen'],
    'YOUR ROUTINES': ['برنامه‌های شما', 'روتينك', 'DEINE ROUTINEN'],
    'Tools': ['ابزارها', 'الأدوات', 'Tools'],
    'Journal': ['یادداشت', 'المذكرات', 'Tagebuch'],
    'Training Journal': ['یادداشت تمرین', 'مذكرات التدريب', 'Trainingstagebuch'],
    'Nutrition': ['تغذیه', 'التغذية', 'Ernährung'],
    'Smart Science Coach': ['مربی هوشمند علمی', 'المدرب الذكي العلمي', 'Smarter Wissenschafts-Coach'],
    'Smart Science & DRI Engine': ['موتور علمی انرژی و تغذیه', 'محرك الطاقة والتغذية العلمي', 'Wissenschafts- & DRI-Engine'],
    'Train & Focus': ['انتخاب تمرکز', 'اختر التركيز', 'Fokus wählen'],
    'Recovery': ['ریکاوری', 'الاستشفاء', 'Erholung'],
    'Routes': ['مسیرها', 'المسارات', 'Routen'],
    'WORKOUTS': ['تمرین‌ها', 'التمارين', 'WORKOUTS'],
    'Workouts': ['تمرین‌ها', 'التمارين', 'Workouts'],
    'SESSIONS': ['جلسات', 'الجلسات', 'SITZUNGEN'],
    'RECENT SESSIONS': ['جلسات اخیر', 'الجلسات الأخيرة', 'LETZTE SITZUNGEN'],
    'CONSISTENCY (16 WEEKS)': ['پیوستگی (۱۶ هفته)', 'الانتظام (16 أسبوعًا)', 'KONSTANZ (16 WOCHEN)'],
    'MONTHS': ['ماه', 'أشهر', 'MONATE'],
    'LIFTED': ['وزن جابه‌جاشده', 'المرفوع', 'GEHOBEN'],
    'Lifted': ['وزن جابه‌جاشده', 'المرفوع', 'Gehoben'],
    'PREV': ['قبلی', 'السابق', 'VORHER'],
    'LATEST': ['آخرین', 'الأحدث', 'NEUEST'],
    'ACTIVE': ['فعال', 'نشط', 'AKTIV'],
    'PAUSED': ['متوقف', 'متوقف مؤقتًا', 'PAUSIERT'],
    'TEST DUE': ['نیاز به آزمون', 'اختبار مستحق', 'TEST FÄLLIG'],
    'BETA': ['آزمایشی', 'تجريبي', 'BETA'],
    'ANALYTICS': ['تحلیل و آمار', 'التحليلات', 'ANALYSEN'],
    'Weekly Goal': ['هدف هفتگی', 'الهدف الأسبوعي', 'Wochenziel'],
    '12 calculators': ['۱۲ ماشین‌حساب', '12 حاسبة', '12 Rechner'],
    '12 calculators for your training': ['۱۲ ماشین‌حساب علمی تمرین', '12 حاسبة علمية لتدريبك', '12 Rechner für dein Training'],
    'Quick freestyle session': ['شروع سریع تمرین آزاد', 'جلسة حرة سريعة', 'Schnelle freie Einheit'],
    'Start empty and add lifts on the fly': ['خالی شروع کنید و حین تمرین حرکت اضافه کنید', 'ابدأ فارغًا وأضف التمارين أثناء اللعب', 'Leer starten und Übungen spontan hinzufügen'],
    'Select individual exercises from library': ['انتخاب تکی حرکات از بانک حرکات', 'اختر تمارين فردية من المكتبة', 'Einzelne Übungen aus der Bibliothek wählen'],
    'Tap body map muscles & equipment kits': ['انتخاب عضله روی نقشه بدن و تجهیزات', 'اختر العضلات من خريطة الجسم والمعدات', 'Muskelkarte & Equipment-Kits wählen'],
    'Choose a focus': ['انتخاب تمرکز عضلانی', 'اختر التركيز العضلي', 'Fokus wählen'],
    'Pick exercises': ['انتخاب حرکات', 'اختر التمارين', 'Übungen wählen'],
    'Pick Exercises': ['انتخاب حرکات', 'اختر التمارين', 'Übungen wählen'],
    'Pick custom exercises': ['انتخاب حرکات دلخواه', 'اختر تمارين مخصصة', 'Eigene Übungen wählen'],
    'MUSCLE MAP': ['نقشه عضلات', 'خريطة العضلات', 'MUSKELKARTE'],
    'FRONT': ['جلو', 'الأمام', 'VORNE'],
    'BACK': ['عقب', 'الخلف', 'HINTEN'],
    'PRIMARY': ['عضله اصلی', 'الرئيسية', 'PRIMÄR'],
    'SECONDARY': ['عضله کمکی', 'الثانوية', 'SEKUNDÄR'],
    'EQUIPMENT': ['تجهیزات', 'المعدات', 'GERÄTE'],
    'All Equipment': ['همه تجهیزات', 'جميع المعدات', 'Alle Geräte'],
    '70% Deload': ['دیلود ۷۰٪', 'تخفيف 70%', '70% Deload'],
    '20 kg bar': ['هالتر ۲۰ کیلو', 'بار 20 كجم', '20 kg Hantelstange'],
    'Tap muscles on front or back': ['روی عضلات جلو یا پشت بدن ضربه بزنید', 'اضغط على العضلات الأمامية أو الخلفية', 'Tippe auf Muskeln vorne oder hinten'],
    'Tap any muscle region above to auto-build a targeted session.': ['برای ساخت خودکار جلسه، روی یکی از عضلات بالا ضربه بزنید.', 'اضغط على أي عضلة أعلاه لبناء جلسة مستهدفة تلقائيًا.', 'Tippe oben auf einen Muskel, um automatisch ein Training zu erstellen.'],
    'Tap any muscle region for detailed recovery & set volume': ['برای مشاهده جزئیات ریکاوری و حجم ست‌ها، روی عضله ضربه بزنید.', 'اضغط على أي عضلة لعرض الاستشفاء وحجم المجموعات.', 'Tippe auf eine Muskelregion für Erholung & Satzvolumen.'],

    // --- Muscle Groups & Equipment ---
    'CHEST': ['سینه', 'الصدر', 'BRUST'],
    'Chest': ['سینه', 'الصدر', 'Brust'],
    'SHOULDERS': ['سرشانه', 'الأكتاف', 'SCHULTERN'],
    'Shoulders': ['سرشانه', 'الأكتاف', 'Schultern'],
    'BICEPS': ['جلو بازو', 'البايسبس', 'BIZEPS'],
    'Biceps': ['جلو بازو', 'البايسبس', 'Bizeps'],
    'TRICEPS': ['پشت بازو', 'الترايسبس', 'TRIZEPS'],
    'Triceps': ['پشت بازو', 'الترايسبس', 'Trizeps'],
    'FOREARMS': ['ساعد', 'الساعد', 'UNTERARME'],
    'Forearms': ['ساعد', 'الساعد', 'Unterarme'],
    'CORE': ['میان‌تنه', 'الجذع', 'RUMPF'],
    'Core': ['میان‌تنه', 'الجذع', 'Rumpf'],
    'ABS': ['شکم', 'البطن', 'BAUCH'],
    'Abs': ['شکم', 'البطن', 'Bauch'],
    'QUADS': ['چهارسر ران', 'الفخذ الأمامي', 'QUADRIZEPS'],
    'Quads': ['چهارسر ران', 'الفخذ الأمامي', 'Quadrizeps'],
    'HAMSTRINGS': ['همسترینگ', 'الفخذ الخلفي', 'BEINBEUGER'],
    'Hamstrings': ['همسترینگ', 'الفخذ الخلفي', 'Beinbeuger'],
    'GLUTES': ['سرینی', 'الأرداف', 'GESÄSS'],
    'Glutes': ['سرینی', 'الأرداف', 'Gesäß'],
    'CALVES': ['ساق پا', 'السمانة', 'WADEN'],
    'Calves': ['ساق پا', 'السمانة', 'Waden'],
    'CARDIO': ['هوازی', 'كارديو', 'CARDIO'],
    'Cardio': ['هوازی', 'كارديو', 'Cardio'],
    'ALL': ['همه', 'الكل', 'ALLE'],
    'BACK_MUSCLE': ['پشت', 'الظهر', 'RÜCKEN'],
    'Back / Lats': ['پشت و زیربغل', 'الظهر', 'Rücken'],
    'Barbell': ['هالتر', 'بار', 'Langhantel'],
    'Dumbbell': ['دمبل', 'دمبل', 'Kurzhantel'],
    'Cable': ['سیم‌کش', 'كابل', 'Kabelzug'],
    'Machine': ['دستگاه', 'جهاز', 'Maschine'],
    'Bodyweight': ['وزن بدن', 'وزن الجسم', 'Körpergewicht'],
    'Kettlebell': ['کتل‌بل', 'كيتل بيل', 'Kettlebell'],
    'Band': ['کش تمرینی', 'شريط مطاطي', 'Widerstandsband'],
    'Squat': ['اسکات', 'سكوات', 'Kniebeuge'],
    'Bench': ['پرس سینه', 'بنش برس', 'Bankdrücken'],
    'Deadlift': ['ددلیفت', 'ديدليفت', 'Kreuzheben'],

    // --- Days & Months ---
    'Mon': ['دوشنبه', 'الإثنين', 'Mo'],
    'Tue': ['سه‌شنبه', 'الثلاثاء', 'Di'],
    'Wed': ['چهارشنبه', 'الأربعاء', 'Mi'],
    'Thu': ['پنج‌شنبه', 'الخميس', 'Do'],
    'Fri': ['جمعه', 'الجمعة', 'Fr'],
    'Sat': ['شنبه', 'السبت', 'Sa'],
    'Sun': ['یکشنبه', 'الأحد', 'So'],

    // --- Exercise & Session ---
    'Add to Library': ['افزودن به بانک حرکات', 'إضافة إلى المكتبة', 'Zur Bibliothek hinzufügen'],
    'Add to Routine': ['افزودن به روتین', 'إضافة إلى الروتين', 'Zur Routine hinzufügen'],
    '+ Add Exercise': ['+ افزودن حرکت', '+ إضافة تمرين', '+ Übung hinzufügen'],
    '+ Add Set': ['+ افزودن ست', '+ إضافة مجموعة', '+ Satz hinzufügen'],
    '- Set': ['- حذف ست', '- حذف مجموعة', '- Satz'],
    '+ Day': ['+ افزودن روز', '+ إضافة يوم', '+ Tag'],
    '− Day': ['− حذف روز', '− حذف يوم', '− Tag'],
    '+ Log': ['+ ثبت جدید', '+ تسجيل', '+ Eintrag'],
    '+ New': ['+ جدید', '+ جديد', '+ Neu'],
    '+ Place': ['+ باشگاه جدید', '+ مكان جديد', '+ Ort hinzufügen'],
    '+ Routine': ['+ روتین جدید', '+ روتين جديد', '+ Routine'],
    '+ Photo': ['+ افزودن عکس', '+ إضافة صورة', '+ Foto'],
    '+ Upload': ['+ بارگذاری', '+ رفع', '+ Hochladen'],
    '+ New Client': ['+ شاگرد جدید', '+ متدرب جديد', '+ Neuer Klient'],
    '+ New Program': ['+ برنامه جدید', '+ برنامج جديد', '+ Neues Programm'],
    '+ Log / Measurements': ['+ ثبت اندازه‌گیری', '+ تسجيل القياسات', '+ Messung erfassen'],
    '+1 Srv': ['+۱ وعده', '+1 حصة', '+1 Port.'],
    '+250 ml': ['+۲۵۰ میلی‌لیتر', '+250 مل', '+250 ml'],
    'Create Custom Exercise': ['ساخت حرکت سفارشی', 'إنشاء تمرين مخصص', 'Eigene Übung erstellen'],
    'EXERCISE STOPWATCH': ['کرنومتر حرکت', 'ساعة إيقاف التمرين', 'ÜBUNGS-STOPPUHR'],
    'COUNTDOWN TIMER': ['تایمر معکوس', 'مؤقت العد التنازلي', 'COUNTDOWN-TIMER'],
    'REST TIMER': ['تایمر استراحت', 'مؤقت الراحة', 'PAUSENTIMER'],
    'Rest Timer': ['تایمر استراحت', 'مؤقت الراحة', 'Pausentimer'],
    'Default Rest Timer': ['استراحت پیش‌فرض', 'مؤقت الراحة الافتراضي', 'Standard-Pausentimer'],
    'Rest Timer Sound (rest_over.wav)': ['صدای پایان استراحت', 'صوت مؤقت الراحة', 'Pausentimer-Ton'],
    'Vibration Alert': ['لرزش هشدار', 'تنبيه بالاهتزاز', 'Vibration'],
    'LOG': ['ثبت', 'تسجيل', 'LOG'],
    'Log by': ['ثبت بر اساس', 'التسجيل حسب', 'Erfassen nach'],
    'No sets logged for this exercise yet.': ['هنوز ستی برای این حرکت ثبت نشده است.', 'لم يتم تسجيل مجموعات لهذا التمرين بعد.', 'Noch keine Sätze für diese Übung erfasst.'],
    'PERSONAL FORM NOTES': ['یادداشت شخصی فرم حرکت', 'ملاحظات الأداء الشخصية', 'PERSÖNLICHE FORMNOTIZEN'],
    'Form Cue': ['نکته اجرای حرکت', 'تلميح الأداء', 'Ausführungshinweis'],
    'Form cues, energy & reflections': ['نکات اجرا، سطح انرژی و بازخورد...', 'ملاحظات الأداء والطاقة...', 'Technikhinweise, Energie & Reflexion...'],
    'SETTINGS FOR THIS EXERCISE': ['تنظیمات این حرکت', 'إعدادات هذا التمرين', 'EINSTELLUNGEN FÜR DIESE ÜBUNG'],
    'Save Overrides': ['ذخیره تغییرات', 'حفظ التعديلات', 'Änderungen speichern'],
    'Save Entry': ['ذخیره یادداشت', 'حفظ الإدخال', 'Eintrag speichern'],
    'NEW ENTRY': ['یادداشت جدید', 'إدخال جديد', 'NEUER EINTRAG'],
    'Title': ['عنوان', 'العنوان', 'Titel'],
    'No matching exercises.': ['حرکتی یافت نشد.', 'لا توجد تمارين مطابقة.', 'Keine passenden Übungen.'],

    // --- Coach Studio & Gym Hub ---
    'Coach Studio': ['پنل مربیگری', 'استوديو المدرب', 'Trainer-Studio'],
    'COACH STUDIO': ['پنل مربیگری', 'استوديو المدرب', 'TRAINER-STUDIO'],
    'ACTIVE CLIENTS': ['شاگردان فعال', 'المتدربون النشطون', 'AKTIVE KLIENTEN'],
    'Client': ['شاگرد', 'متدرب', 'Klient'],
    'Client Roster': ['لیست شاگردان', 'قائمة المتدربين', 'Klientenliste'],
    'Client Measurements': ['اندازه‌گیری‌های شاگرد', 'قياسات المتدرب', 'Klientenmessungen'],
    'Client not found': ['شاگرد یافت نشد', 'المتدرب غير موجود', 'Klient nicht gefunden'],
    'Create an athlete profile': ['ساخت پروفایل ورزشکار', 'إنشاء ملف رياضي', 'Athletenprofil erstellen'],
    'Save Client': ['ذخیره شاگرد', 'حفظ المتدرب', 'Klient speichern'],
    'Save Coach Profile': ['ذخیره پروفایل مربی', 'حفظ ملف المدرب', 'Trainerprofil speichern'],
    'Edit Coach Profile': ['ویرایش پروفایل مربی', 'تعديل ملف المدرب', 'Trainerprofil bearbeiten'],
    'Coach Notes': ['یادداشت‌های مربی', 'ملاحظات المدرب', 'Trainernotizen'],
    'COACH NOTES': ['یادداشت‌های مربی', 'ملاحظات المدرب', 'TRAINERNOTIZEN'],
    'New Coach Note': ['یادداشت جدید مربی', 'ملاحظة مدرب جديدة', 'Neue Trainernotiz'],
    'Save Note': ['ذخیره یادداشت', 'حفظ الملاحظة', 'Notiz speichern'],
    'Program': ['برنامه', 'برنامج', 'Programm'],
    'PROGRAMS': ['برنامه‌های تمرینی', 'البرامج', 'PROGRAMME'],
    'Assign Program': ['تخصیص برنامه', 'تعيين برنامج', 'Programm zuweisen'],
    'Assign to Client': ['تخصیص به شاگرد', 'تعيين للمتدرب', 'Klient zuweisen'],
    'Build multi-day workout split': ['ساخت برنامه تمرینی چندروزه', 'إنشاء خطة تدريب متعددة الأيام', 'Mehrtägigen Trainingsplan erstellen'],
    'Schedule': ['زمان‌بندی', 'الجدول', 'Zeitplan'],
    'Schedule Session': ['زمان‌بندی جلسه', 'جدولة جلسة', 'Einheit planen'],
    'SCHEDULED SESSIONS': ['جلسات زمان‌بندی‌شده', 'الجلسات المجدولة', 'GEPLANTE EINHEITEN'],
    'Check-in': ['ثبت حضور', 'تسجيل الحضور', 'Check-in'],
    'Gym Hub': ['باشگاه و کلاس‌های گروهی', 'مركز النادي والحصص', 'Gym Hub'],
    'Gym Hub · Group Classes': ['باشگاه و کلاس‌های گروهی', 'مركز النادي والحصص الجماعية', 'Gym Hub · Gruppenkurse'],
    'Classes': ['کلاس‌ها', 'الحصص', 'Kurse'],
    'My Spots': ['کلاس‌های من', 'حجوزاتي', 'Meine Plätze'],
    'Capacity': ['ظرفیت', 'السعة', 'Kapazität'],
    'Total Seats': ['ظرفیت کل', 'إجمالي المقاعد', 'Plätze gesamt'],
    'Class Title': ['عنوان کلاس', 'عنوان الحصة', 'Kurstitel'],
    'Class Full': ['تکمیل ظرفیت', 'اكتملت السعة', 'Kurs voll'],
    'Enroll Now': ['ثبت‌نام در کلاس', 'سجّل الآن', 'Anmelden'],
    'Enrolled': ['ثبت‌نام‌شده', 'مسجّل', 'Angemeldet'],
    'Leave Class': ['انصراف از کلاس', 'مغادرة الحصة', 'Kurs verlassen'],
    'Create Class': ['ایجاد کلاس', 'إنشاء حصة', 'Kurs erstellen'],
    'New Group Class': ['کلاس گروهی جدید', 'حصة جماعية جديدة', 'Neuer Gruppenkurs'],
    'Studio / Zone': ['سالن / فضا', 'الصالة / المنطقة', 'Studio / Bereich'],

    // --- Nutrition, Micronutrients & Science ---
    'Calories (kcal)': ['کالری (kcal)', 'السعرات (kcal)', 'Kalorien (kcal)'],
    'Daily Calories (kcal)': ['کالری روزانه (kcal)', 'السعرات اليومية (kcal)', 'Tageskalorien (kcal)'],
    'Protein': ['پروتئین', 'البروتين', 'Protein'],
    'Protein (g)': ['پروتئین (گرم)', 'البروتين (جم)', 'Protein (g)'],
    'Carbs': ['کربوهیدرات', 'الكربوهيدرات', 'Kohlenhydrate'],
    'Carbs (g)': ['کربوهیدرات (گرم)', 'الكربوهيدرات (جم)', 'Kohlenhydrate (g)'],
    'Fat': ['چربی', 'الدهون', 'Fett'],
    'Fat (g)': ['چربی (گرم)', 'الدهون (جم)', 'Fett (g)'],
    'Macros:': ['ماکروها:', 'المغذيات الكبرى:', 'Makros:'],
    'Grams:': ['مقدار (گرم):', 'الجرامات:', 'Gramm:'],
    'Raw': ['خام', 'نيء', 'Roh'],
    'Cooked': ['پخته', 'مطبوخ', 'Gekocht'],
    'Servings': ['تعداد وعده', 'الحصص', 'Portionen'],
    'Recipe Name': ['نام غذا / دستورپخت', 'اسم الوصفة', 'Rezeptname'],
    'Recipe Nutrition Lab': ['محاسبه‌گر ارزش غذایی دستورپخت', 'مختبر تغذية الوصفات', 'Rezept-Nährwertlabor'],
    'Save Recipe': ['ذخیره دستورپخت', 'حفظ الوصفة', 'Rezept speichern'],
    'SAVED RECIPES': ['دستورپخت‌های ذخیره‌شده', 'الوصفات المحفوظة', 'GESPEICHERTE REZEPTE'],
    'Substitutes': ['جایگزین‌ها', 'البدائل', 'Alternativen'],
    'SUPPLEMENTS': ['مکمل‌ها', 'المكملات', 'SUPPLEMENTS'],
    'New Supplement': ['مکمل جدید', 'مكمل جديد', 'Neues Supplement'],
    'Water (ml)': ['آب (میلی‌لیتر)', 'الماء (مل)', 'Wasser (ml)'],
    'Custom Macro Targets': ['اهداف ماکرو سفارشی', 'أهداف الماكرو المخصصة', 'Eigene Makroziele'],
    'LOGGED TODAY (TAP TO INSPECT MICRONUTRIENTS)': ['ثبت‌شده امروز (برای جزئیات ریزمغذی‌ها بزنید)', 'المسجل اليوم (اضغط لفحص المغذيات الدقيقة)', 'HEUTE ERFASST (FÜR MIKRONÄHRSTOFFE TIPPEN)'],
    'MICRONUTRIENTS (21 DRI TARGETS · DAILY & PER-MEAL)': ['ریزمغذی‌ها (۲۱ هدف استاندارد روزانه و وعده‌ای)', 'المغذيات الدقيقة (21 هدفًا يوميًا)', 'MIKRONÄHRSTOFFE (21 DRI-ZIELE)'],
    'Show Nutrition Card on Today': ['نمایش کارت تغذیه در صفحه امروز', 'إظهار بطاقة التغذية في اليوم', 'Ernährungskarte auf Heute anzeigen'],
    'ATHLETE BIOMETRICS & SCIENCE CONTROLS': ['شاخص‌های بدنی و تنظیمات علمی', 'المؤشرات الحيوية وإعدادات العلم', 'BIOMETRIE & WISSENSCHAFTS-EINSTELLUNGEN'],
    'ACTIVE BASELINE SCORES': ['امتیازهای پایه فعال', 'النتائج الأساسية النشطة', 'AKTIVE BASISWERTE'],
    'AUTO-PROGRESSION & DELOAD (ACSM 2-FOR-2)': ['پیشرفت خودکار و دیلود (ACSM)', 'التقدم التلقائي والتخفيف (ACSM)', 'AUTO-PROGRESSION & DELOAD (ACSM)'],
    'CLINICAL / PAR-Q+ SAFETY FLAGS': ['پرچم‌های ایمنی و پزشکی (PAR-Q+)', 'علامات السلامة الطبية (PAR-Q+)', 'KLINISCHE SICHERHEITSHINWEISE (PAR-Q+)'],
    'Activity (PAL)': ['سطح فعالیت (PAL)', 'النشاط (PAL)', 'Aktivität (PAL)'],
    'Age': ['سن', 'العمر', 'Alter'],
    'Age (yr)': ['سن (سال)', 'العمر (سنة)', 'Alter (Jahre)'],
    'Sex': ['جنسیت', 'الجنس', 'Geschlecht'],
    'Male': ['مرد', 'ذكر', 'Männlich'],
    'Female': ['زن', 'أنثى', 'Weiblich'],
    'Level': ['سطح', 'المستوى', 'Level'],
    'Experience': ['سابقه تمرین', 'الخبرة', 'Erfahrung'],
    'Height (cm)': ['قد (سانتی‌متر)', 'الطول (سم)', 'Größe (cm)'],
    'Height cm': ['قد (cm)', 'الطول سم', 'Größe cm'],
    'Weight (kg)': ['وزن (کیلوگرم)', 'الوزن (كجم)', 'Gewicht (kg)'],
    'Weight kg': ['وزن (kg)', 'الوزن كجم', 'Gewicht kg'],
    'Waist (cm)': ['دور کمر (cm)', 'الخصر (سم)', 'Taille (cm)'],
    'Chest (cm)': ['دور سینه (cm)', 'الصدر (سم)', 'Brust (cm)'],
    'Body Fat (%)': ['درصد چربی بدن (%)', 'نسبة الدهون (%)', 'Körperfett (%)'],
    'Body Fat % (optional — enables Katch/Cunningham)': ['درصد چربی (اختیاری — برای فرمول کچ/کانینگهام)', 'نسبة الدهون (اختياري)', 'Körperfett % (optional)'],
    'Resting HR (bpm)': ['ضربان قلب استراحت (bpm)', 'نبض الراحة (bpm)', 'Ruhepuls (bpm)'],
    'Training days/week': ['روزهای تمرین در هفته', 'أيام التدريب/الأسبوع', 'Trainingstage/Woche'],
    'Weekly weight rate (% BW/wk)': ['نرخ تغییر وزن هفتگی (٪/هفته)', 'معدل تغير الوزن الأسبوعي', 'Wöchentliche Gewichtsrate'],
    'Reset Rate to Auto': ['بازنشانی نرخ به خودکار', 'إعادة المعدل للتلقائي', 'Rate auf Auto zurücksetzen'],
    'Auto-select (Recommended)': ['انتخاب خودکار (پیشنهادی)', 'اختيار تلقائي (موصى به)', 'Auto-Auswahl (Empfohlen)'],
    'Adjustment Trigger:': ['شرط تنظیم خودکار:', 'محفز التعديل:', 'Anpassungsauslöser:'],
    'Calorie rule:': ['قاعده کالری:', 'قاعدة السعرات:', 'Kalorienregel:'],
    'Contraindications:': ['موارد منع مصرف:', 'موانع الاستخدام:', 'Gegenanzeigen:'],
    'Expected outcomes:': ['نتایج مورد انتظار:', 'النتائج المتوقعة:', 'Erwartete Ergebnisse:'],
    'Formula / Ref:': ['فرمول / منبع:', 'المعادلة / المرجع:', 'Formel / Quelle:'],
    'Indicators:': ['شاخص‌ها:', 'المؤشرات:', 'Indikatoren:'],
    'Inputs:': ['ورودی‌ها:', 'المدخلات:', 'Eingaben:'],
    'Monitoring:': ['پایش:', 'المتابعة:', 'Überwachung:'],
    'Objective:': ['هدف:', 'الهدف:', 'Zielsetzung:'],
    'Population:': ['مخاطب:', 'الفئة:', 'Zielgruppe:'],
    'Timing:': ['زمان‌بندی:', 'التوقيت:', 'Zeitpunkt:'],
    '⚠ Weight Cycling Detected': ['⚠ نوسان وزنی شناسایی شد', '⚠ تم رصد تذبذب الوزن', '⚠ Gewichtsschwankung erkannt'],
    'RESULT': ['نتیجه', 'النتيجة', 'ERGEBNIS'],
    'Log Body Weight & Stats': ['ثبت وزن و اندازه‌گیری بدنی', 'تسجيل الوزن والقياسات', 'Gewicht & Maße erfassen'],
    'Save Log': ['ذخیره ثبت', 'حفظ السجل', 'Eintrag speichern'],
    'Save Measurement': ['ذخیره اندازه‌گیری', 'حفظ القياس', 'Messung speichern'],
    'Days from today': ['فاصله تا امروز (روز)', 'الأيام من اليوم', 'Tage ab heute'],

    // --- Recovery & Routes ---
    'Sauna · Cold · Breathing': ['سونا · سرما · تنفس', 'ساونا · تبريد · تنفس', 'Sauna · Kälte · Atmung'],
    'HEAT': ['گرما', 'حرارة', 'WÄRME'],
    'COLD': ['سرما', 'برودة', 'KÄLTE'],
    'Temperature': ['دما', 'درجة الحرارة', 'Temperatur'],
    'Mobility and stretching': ['موبیلیتی و حرکات کششی', 'المرونة والإطالة', 'Mobilität & Dehnen'],
    'Open the stretches in the library': ['باز کردن کشش‌ها در بانک حرکات', 'افتح تمارين الإطالة في المكتبة', 'Dehnübungen in der Bibliothek öffnen'],
    'No recovery sessions logged yet.': ['هنوز جلسه ریکاوری ثبت نشده است.', 'لم يتم تسجيل جلسات استشفاء بعد.', 'Noch keine Erholungseinheiten erfasst.'],
    'Save Recovery Session': ['ذخیره جلسه ریکاوری', 'حفظ جلسة الاستشفاء', 'Erholung speichern'],
    'GPX & outdoor routes': ['مسیرهای GPX و فضای باز', 'مسارات GPX والخارج', 'GPX & Outdoor-Routen'],
    'Outdoor workouts & GPS trails': ['تمرین‌های فضای باز و مسیرهای GPS', 'التمارين الخارجية ومسارات GPS', 'Outdoor-Workouts & GPS-Strecken'],
    'Import GPX track': ['وارد کردن فایل GPX', 'استيراد ملف GPX', 'GPX-Track importieren'],
    '📂 Import .GPX Route File': ['📂 انتخاب فایل مسیر .GPX', '📂 استيراد ملف مسار .GPX', '📂 .GPX-Routendatei importieren'],
    'Import outdoor runs, hikes, or rides exported from Strava, Garmin, Apple Watch, or Komoot (.gpx).': ['مسیرهای دویدن، پیاده‌روی یا دوچرخه‌سواری (.gpx) را از Strava، Garmin یا Komoot وارد کنید.', 'استورد مسارات الجري أو الدراجات (.gpx) من Strava أو Garmin.', 'Importiere Lauf-, Wander- oder Radstrecken (.gpx) von Strava, Garmin oder Komoot.'],
    'Upload a .gpx file above to inspect distance, elevation gain, and route path offline.': ['برای بررسی آفلاین مسافت، ارتفاع و مسیر، فایل .gpx را آپلود کنید.', 'ارفع ملف .gpx أعلاه لعرض المسافة والارتفاع دون اتصال.', 'Lade oben eine .gpx-Datei hoch, um Distanz & Höhenmeter offline anzusehen.'],
    'No routes imported yet': ['هنوز مسیری وارد نشده است', 'لم يتم استيراد مسارات بعد', 'Noch keine Routen importiert'],

    // --- Profile, Photos, Backup & Settings ---
    'Edit Profile': ['ویرایش پروفایل', 'تعديل الملف', 'Profil bearbeiten'],
    'Edit profile': ['ویرایش پروفایل', 'تعديل الملف', 'Profil bearbeiten'],
    'Save Profile': ['ذخیره پروفایل', 'حفظ الملف', 'Profil speichern'],
    'PROGRESS PHOTOS': ['تصاویر پیشرفت', 'صور التقدم', 'FORTSCHRITTSFOTOS'],
    'Progress Photo': ['تصویر پیشرفت', 'صورة التقدم', 'Fortschrittsfoto'],
    'Delete Photo': ['حذف عکس', 'حذف الصورة', 'Foto löschen'],
    'Gym Pass': ['کارت باشگاه', 'بطاقة النادي', 'Studio-Karte'],
    'Gym pass': ['کارت باشگاه', 'بطاقة النادي', 'Studio-Karte'],
    'Save Gym Pass': ['ذخیره کارت باشگاه', 'حفظ بطاقة النادي', 'Karte speichern'],
    'Remove Pass': ['حذف کارت', 'إزالة البطاقة', 'Karte entfernen'],
    'Gym Places (Equipment Kits)': ['باشگاه‌ها و مجموعه تجهیزات', 'الأندية ومجموعات المعدات', 'Trainingsorte (Equipment-Kits)'],
    'TRAINING & GYM PLACES': ['تمرین و مکان‌های باشگاه', 'التدريب والأندية', 'TRAINING & ORTE'],
    'REMINDERS & HOME': ['یادآورها و صفحه اصلی', 'التذكيرات والرئيسية', 'ERINNERUNGEN & START'],
    'ZIP BACKUP & LOCAL INDEXEDDB': ['پشتیبان‌گیری ZIP و حافظه محلی', 'نسخ ZIP الاحتياطي والتخزين المحلي', 'ZIP-BACKUP & LOKALE DATENBANK'],
    'Save all data & media blobs offline': ['ذخیره آفلاین تمام داده‌ها و تصاویر', 'حفظ جميع البيانات والوسائط محليًا', 'Alle Daten & Medien offline sichern'],
    'Export ZIP': ['خروجی ZIP', 'تصدير ZIP', 'ZIP exportieren'],
    'Export ZIP Backup': ['خروجی بکاپ ZIP', 'تصدير نسخة ZIP', 'ZIP-Backup exportieren'],
    'Restore ZIP': ['بازیابی ZIP', 'استعادة ZIP', 'ZIP wiederherstellen'],
    'Confirm ZIP Restore': ['تأیید بازیابی ZIP', 'تأكيد استعادة ZIP', 'ZIP-Wiederherstellung bestätigen'],
    'Replace & Restore': ['جایگزینی و بازیابی', 'استبدال واستعادة', 'Ersetzen & wiederherstellen'],
    'Warning: Restoring this archive will replace all existing local data and media on this device.': ['هشدار: بازیابی این فایل، تمام داده‌ها و تصاویر فعلی روی دستگاه را جایگزین می‌کند.', 'تحذير: استعادة هذا الأرشيف ستستبدل جميع البيانات الحالية على الجهاز.', 'Warnung: Beim Wiederherstellen werden alle lokalen Daten und Medien ersetzt.'],
    'Export JSON': ['خروجی JSON', 'تصدير JSON', 'JSON exportieren'],
    'Export CSV': ['خروجی CSV', 'تصدير CSV', 'CSV exportieren'],
    'Remove Seeded Demo Data': ['حذف داده‌های نمونه', 'إزالة البيانات التجريبية', 'Demo-Daten entfernen'],
    'Wipe All Local Data': ['پاک کردن کل داده‌های محلی', 'مسح جميع البيانات المحلية', 'Alle lokalen Daten löschen'],
    'Weight Unit': ['واحد وزن', 'وحدة الوزن', 'Gewichtseinheit'],
    'Appearance': ['پوسته ظاهری', 'المظهر', 'Darstellung'],
    'GENERAL': ['تنظیمات عمومی', 'إعدادات عامة', 'ALLGEMEIN'],
    'Christmas Snowfall & Caps': ['جلوه برف زمستانی', 'تأثير تساقط الثلج', 'Schneefall-Effekt'],
    'Festive snow animation & Santa hat': ['انیمیشن برف و تم فصلی', 'رسوم الثلج والمظهر الموسمي', 'Winterlicher Schnee-Effekt'],
    'Full Day': ['کل روز', 'اليوم كاملًا', 'Ganzer Tag'],
    'OFFLINE BACKUP & STORAGE': ['بکاپ و حافظه آفلاین', 'النسخ الاحتياطي والتخزين المحلي', 'OFFLINE-BACKUP & SPEICHER'],
    'Not backed up yet': ['هنوز بکاپ گرفته نشده', 'لم يتم النسخ الاحتياطي بعد', 'Noch kein Backup'],

    // --- Extra FA/EN pairs from coach-ui / screens-extra / app ---
    'Assessments': ['ارزیابی‌ها', 'التقييمات', 'Tests'],
    'Diets': ['رژیم‌ها', 'الأنظمة الغذائية', 'Diäten'],
    'Plan & Why': ['برنامه و تحلیل', 'الخطة والتحليل', 'Plan & Analyse'],
    'Eaten': ['مصرفی', 'المتناول', 'Gegessen'],
    'Remaining': ['باقیمانده', 'المتبقي', 'Verbleibend'],
    'Planned': ['برنامه‌ریزی', 'مخطط', 'Geplant'],
    'Unlink': ['قطع اتصال', 'فصل', 'Trennen'],
    'New Custom Food': ['غذای سفارشی جدید', 'طعام مخصص جديد', 'Eigenes Lebensmittel'],
    'Food Name': ['نام غذا', 'اسم الطعام', 'Name'],
    'Serving Label': ['واحد مصرف', 'وحدة التقديم', 'Portionseinheit'],
    'Save Custom Food': ['ذخیره غذا', 'حفظ الطعام', 'Speichern'],
    'MY CUSTOM FOODS': ['غذاهای سفارشی من', 'أطعمتي المخصصة', 'MEINE LEBENSMITTEL'],
    'Short description': ['توضیح کوتاه', 'وصف قصير', 'Kurzbeschreibung'],
    'No matching clients found.': ['شاگردی یافت نشد.', 'لم يتم العثور على متدربين.', 'Keine Klienten gefunden.'],
    'No coaching notes yet.': ['یادداشتی ثبت نشده.', 'لا توجد ملاحظات بعد.', 'Noch keine Notizen.'],
    'No scheduled sessions.': ['جلسه‌ای ثبت نشده.', 'لا توجد جلسات مجدولة.', 'Keine geplanten Einheiten.'],
    'No program assigned yet.': ['هنوز برنامه‌ای اختصاص داده نشده.', 'لم يتم تعيين برنامج بعد.', 'Noch kein Programm zugewiesen.'],
    'No client measurements recorded yet.': ['اندازه‌گیری ثبت نشده.', 'لا توجد قياسات مسجلة بعد.', 'Noch keine Messungen erfasst.'],
    'No studio classes scheduled yet.': ['هنوز کلاسی تعریف نشده.', 'لا توجد حصص مجدولة بعد.', 'Noch keine Kurse geplant.'],
    'No assessments logged yet. Log a test above to personalize exercise selection and rest periods.': ['هنوز آزمونی ثبت نشده است.', 'لا توجد تقييمات مسجلة بعد.', 'Noch keine Tests erfasst.'],
    'Save Score & Update Plan': ['ثبت و بروزرسانی برنامه تمرین', 'حفظ النتيجة وتحديث الخطة', 'Speichern & Plan aktualisieren'],
    'Save Protocol Tuning': ['ذخیره تنظیمات پروتکل', 'حفظ إعدادات البروتوكول', 'Einstellungen speichern'],
    'Save Program': ['ذخیره برنامه', 'حفظ البرنامج', 'Programm speichern'],
    'Save Routine': ['ذخیره روتین', 'حفظ الروتين', 'Routine speichern'],
    'Create Program': ['ساخت برنامه تمرینی', 'إنشاء برنامج', 'Programm erstellen'],
    'Create Routine': ['ساخت روتین جدید', 'إنشاء روتين جديد', 'Routine erstellen'],
    'Apply Targets to Nutrition Log': ['اعمال خودکار به بخش تغذیه', 'تطبيق الأهداف تلقائيًا على التغذية', 'Ziele auf Ernährung anwenden'],
    'Personalized training & nutrition engine': ['تحلیل تمرینی و تغذیه مبتنی بر شواهد', 'محرك التدريب والتغذية العلمي', 'Wissenschaftliches Training & Ernährung'],
    'BMR calculator, dietary protocols & 11 fitness tests': ['محاسبه BMR، پروتکل غذایی و تست‌های آمادگی', 'حاسبة BMR والأنظمة الغذائية والاختبارات', 'BMR-Rechner, Diäten & 11 Fitnesstests'],
    'Studio sessions, capacity & attendance': ['مدیریت کلاس‌ها، ظرفیت و ثبت‌نام محلی', 'إدارة الحصص والسعة والحضور', 'Kurse, Kapazität & Teilnahme'],
    'Align high-carb days with training days': ['هم‌راستاسازی روزهای پرکربو با روزهای تمرین', 'مواءمة أيام الكربوهيدرات العالية مع أيام التمرين', 'High-Carb-Tage an Trainingstage anpassen'],
    'Keto Max Carbs (g)': ['سقف کربوهیدرات کتو (g)', 'الحد الأقصى للكربو في الكيتو (g)', 'Keto Max. Kohlenhydrate (g)'],
    'Atkins Net Cap (g)': ['سقف کربو خالص اتکینز (g)', 'حد الكربو الصافي لأتكنز (g)', 'Atkins Netto-Limit (g)'],
    'Carb Cycle High (g)': ['روز پرکربوهیدرات (g)', 'يوم كربوهيدرات مرتفع (g)', 'Carb-Cycle Hoch (g)'],
    'Carb Cycle Low (g)': ['روز کم‌کربوهیدرات (g)', 'يوم كربوهيدرات منخفض (g)', 'Carb-Cycle Niedrig (g)'],
    'IF Start Hour': ['شروع پنجره تغذیه IF', 'بداية نافذة الصيام', 'IF Startstunde'],
    'IF End Hour': ['پایان پنجره تغذیه IF', 'نهاية نافذة الصيام', 'IF Endstunde'],
    'Protein Target (g / kg bodyweight)': ['هدف پروتئین (گرم/کیلو وزن)', 'هدف البروتين (جم/كجم)', 'Proteinziel (g/kg Körpergewicht)'],
    'Clinical Supervision Notice': ['هشدار ایمنی و مشورت پزشکی', 'تنبيه السلامة الطبية', 'Medizinischer Hinweis'],
    'Replace Photo': ['تغییر عکس', 'تغيير الصورة', 'Foto ersetzen'],
    'Photo': ['عکس', 'صورة', 'Foto'],
    'Total': ['مجموع', 'الإجمالي', 'Gesamt'],
    'ROSTER': ['مدیریت شاگردان', 'قائمة المتدربين', 'KLIENTEN'],
    'COACH CONNECTION': ['اتصال به مربی (محلی)', 'الربط بالمدرب', 'TRAINER-VERBINDUNG'],
    'COACH INVITE CODE': ['کد دعوت مربی (محلی)', 'رمز دعوة المدرب', 'TRAINER-EINLADUNGSCODE'],
    'COACH PLAN & NOTES': ['برنامه و نکات مربی', 'خطة وملاحظات المدرب', 'TRAINERPLAN & NOTIZEN'],
    'COACH PROGRAMS': ['طراحی تمرین', 'برامج المدرب', 'TRAINER-PROGRAMME'],
    'ASSIGNED PROGRAMS': ['برنامه‌های تخصیص‌یافته', 'البرامج المعيّنة', 'ZUGEWIESENE PROGRAMME'],
    'BODY MEASUREMENTS': ['اندازه‌گیری‌های بدنی', 'قياسات الجسم', 'KÖRPERMESSUNGEN'],
    'DAILY ENERGY TARGET': ['انرژی و هدف روزانه', 'هدف الطاقة اليومي', 'TAGESENERGIEZIEL'],
    'LOG ASSESSMENT (11 PROTOCOLS)': ['ثبت آزمون جدید (۱۱ پروتکل)', 'تسجيل تقييم جديد (11 بروتوكولًا)', 'TEST ERFASSEN (11 PROTOKOLLE)'],
    'PROTOCOL TUNING CONTROLS': ['تنظیم دقیق پروتکل تغذیه', 'ضبط البروتوكول الغذائي', 'PROTOKOLL-FEINEINSTELLUNG'],
    'TRAINING PERIODIZATION': ['دوره‌بندی تمرین', 'تخطيط فترات التدريب', 'TRAININGS-PERIODISIERUNG'],
    'BIG-3 ESTIMATED 1RM (EPLEY)': ['تخمین رکورد ۱RM سه حرکت اصلی', 'تقدير 1RM للحركات الثلاث الكبرى', 'BIG-3 GESCHÄTZTES 1RM (EPLEY)'],
    'CURATED PERSIAN & MEDITERRANEAN RECIPES': ['دستورپخت‌های پیشنهادی ایرانی و مدیترانه‌ای', 'وصفات إيرانية ومتوسطية مختارة', 'PERSISCHE & MEDITERRANE REZEPTE'],
    'Tap glass: +250 ml': ['ضربه: +۲۵۰ میلی‌لیتر', 'اضغط: +250 مل', 'Tippen: +250 ml'],
    'Tap to log whey scoop': ['ضربه: +۱ اسکوپ وی', 'اضغط: +1 مغرفة بروتين', 'Tippen: +1 Scoop Whey'],
    'WATER': ['آب', 'الماء', 'WASSER'],
    'PROTEIN': ['پروتئین', 'البروتين', 'PROTEIN'],
    'Add Exercise': ['افزودن حرکت', 'إضافة تمرين', 'Übung hinzufügen'],
    'Search all 473 exercises...': ['جستجو در ۴۷۳ حرکت...', 'ابحث في 473 تمرينًا...', 'Alle 473 Übungen durchsuchen...'],
    'Search Iranian, global, raw/cooked...': ['جستجوی غذای ایرانی، بین‌المللی، خام/پخته...', 'ابحث عن طعام...', 'Lebensmittel suchen...'],
    'Search client name or goal...': ['جستجوی نام یا هدف...', 'ابحث بالاسم أو الهدف...', 'Klient oder Ziel suchen...'],
    'Enter code e.g. VRZ-4821': ['مثلاً VRZ-4821', 'مثال: VRZ-4821', 'z.B. VRZ-4821'],
    'Optional notes (conditions, fatigue)...': ['یادداشت اختیاری...', 'ملاحظات اختيارية...', 'Optionale Notizen...'],
    'Routine name (e.g. Upper Power)': ['نام روتین (مثلاً بالاتنه)', 'اسم الروتين', 'Routinename (z.B. Oberkörper)'],
    'Program title (e.g. 4-Day Hypertrophy)': ['عنوان برنامه (مثلاً ۴ روزه حجم)', 'عنوان البرنامج', 'Programmtitel (z.B. 4-Tage-Split)'],
    'Create your own reusable foods & snacks for one-tap logging.': ['غذا یا مکمل اختصاصی خود را برای ثبت سریع اضافه کنید.', 'أضف أطعمة مخصصة للتسجيل السريع.', 'Eigene Lebensmittel für schnelles Logging erstellen.'],
    'No clients yet. Tap "+ New Client" to create your first athlete profile.': ['هنوز شاگردی ثبت نشده است. با دکمه + شاگرد جدید شروع کنید.', 'لا يوجد متدربون بعد.', 'Noch keine Klienten. Tippe auf „+ Neuer Klient“.'],
    'No training programs yet. Tap "+ New" to create a multi-day split.': ['برنامه‌ای وجود ندارد. دکمه + برنامه جدید را بزنید.', 'لا توجد برامج تدريب بعد.', 'Noch keine Trainingsprogramme.'],
    'Share locally so athletes can link to your coaching profile.': ['ورزشکاران روی همین دستگاه با این کد به شما متصل می‌شوند.', 'شارك الرمز محليًا ليربط الرياضيون حسابهم بك.', 'Lokal teilen, damit Athleten sich verbinden können.'],
    'Full protocol specs, contraindications & macro preview': ['جزئیات کامل، منع مصرف و توزیع ماکرو', 'المواصفات الكاملة والموانع والماكرو', 'Details, Gegenanzeigen & Makro-Vorschau'],
    'Medical/clinical flags active. Caloric floor protections & diet contraindication screening applied.': ['بر اساس سوابق ثبت‌شده، پیش از تغییرات تغذیه یا تمرین پرفشار با پزشک مشورت کنید.', 'يرجى استشارة الطبيب قبل إجراء تغييرات غذائية أو تدريبية مكثفة.', 'Bitte konsultiere vor großen Ernährungs- oder Trainingsänderungen einen Arzt.'],
    'Refreshing app cache...': ['در حال دریافت آخرین نسخه...', 'جارٍ تحديث التطبيق...', 'App-Cache wird aktualisiert...'],
    'Welcome,': ['خوش آمدید،', 'مرحبًا،', 'Willkommen,'],
    'Photo saved to IndexedDB': ['تصویر روی دستگاه ذخیره شد', 'تم حفظ الصورة على الجهاز', 'Foto lokal gespeichert'],
    'Photo replaced': ['تصویر جایگزین شد', 'تم استبدال الصورة', 'Foto ersetzt'],
    'No workouts logged yet.': ['هنوز تمرینی ثبت نشده است.', 'لم يتم تسجيل تمارين بعد.', 'Noch keine Trainings erfasst.'],
    'Start a workout to track volume, recovery & PRs.': ['برای ثبت حجم، ریکاوری و رکوردها یک تمرین شروع کنید.', 'ابدأ تمرينًا لتتبع الحجم والاستشفاء.', 'Starte ein Training, um Volumen & PRs zu verfolgen.'],
    'All data & media stay private on this device.': ['تمام داده‌ها و تصاویر روی همین دستگاه خصوصی می‌مانند.', 'تبقى جميع البيانات خاصة على هذا الجهاز.', 'Alle Daten & Medien bleiben lokal privat.'],
    'Done!': ['انجام شد!', 'تم!', 'Fertig!'],
    'Saved!': ['ذخیره شد!', 'تم الحفظ!', 'Gespeichert!'],
    'Saved': ['ذخیره شد', 'تم الحفظ', 'Gespeichert'],
    'Deleted': ['حذف شد', 'تم الحذف', 'Gelöscht'],
    'Copied!': ['کپی شد!', 'تم النسخ!', 'Kopiert!'],
    'Updated': ['به‌روزرسانی شد', 'تم التحديث', 'Aktualisiert'],
    'Active': ['فعال', 'نشط', 'Aktiv'],
    'Paused': ['متوقف', 'متوقف مؤقتًا', 'Pausiert'],
    'Completed': ['تکمیل‌شده', 'مكتمل', 'Abgeschlossen'],
    'Scheduled': ['زمان‌بندی‌شده', 'مجدول', 'Geplant'],
    'Skipped': ['رد شده', 'تم تخطيه', 'Übersprungen'],
    'Beginner': ['مبتدی', 'مبتدئ', 'Anfänger'],
    'Intermediate': ['متوسط', 'متوسط', 'Fortgeschritten'],
    'Advanced': ['پیشرفته', 'متقدم', 'Profi'],
    'ACTIVE': ['فعال', 'نشط', 'AKTIV'],
    'COMPLETED': ['تکمیل‌شده', 'مكتمل', 'FERTIG'],
    'SCHEDULED': ['زمان‌بندی‌شده', 'مجدول', 'GEPLANT'],
    'SKIPPED': ['رد شده', 'متخطى', 'ÜBERSPR.'],
    'DRAFT': ['پیش‌نویس', 'مسودة', 'ENTWURF'],
    'ENROLLED': ['ثبت‌نام‌شده', 'مسجّل', 'ANGEMELDET'],
    'OPEN': ['باز', 'مفتوح', 'OFFEN'],
    'FULL': ['تکمیل ظرفیت', 'ممتلئ', 'VOLL'],
    'NONE': ['هیچکدام', 'لا يوجد', 'KEINE'],
    'LOW': ['کم', 'منخفض', 'NIEDRIG'],
    'NORMAL': ['نرمال', 'طبيعي', 'NORMAL'],
    'HIGH': ['بالا', 'مرتفع', 'HOCH'],
    'OK': ['مناسب', 'جيد', 'OK'],
    'GOOD': ['خوب', 'جيد', 'GUT'],
    'WARN': ['هشدار', 'تحذير', 'WARN'],
    'DAY': ['روز', 'يوم', 'TAG'],
    'WEEK': ['هفته', 'أسبوع', 'WOCHE'],
    'RECOVERY': ['ریکاوری', 'الاستشفاء', 'ERHOLUNG'],
    'UNTRAINED': ['تمرین‌ندیده', 'غير مُدرَّب', 'UNTRAINIERT'],
    'FATIGUED': ['خسته', 'مرهق', 'ERMÜDET'],
    'READY': ['آماده', 'جاهز', 'BEREIT'],
    'FRESH': ['تازه‌نفس', 'نشيط', 'FRISCH'],
    'REST': ['استراحت', 'راحة', 'PAUSE'],
    'ON': ['روشن', 'مفعّل', 'AN'],
    'OFF': ['خاموش', 'مغلق', 'AUS'],
    'YES': ['بله', 'نعم', 'JA'],
    'NO': ['خیر', 'لا', 'NEIN'],
    'Strength': ['قدرت', 'القوة', 'Kraft'],
    'Hypertrophy': ['عضله‌سازی', 'التضخيم', 'Hypertrophie'],
    'Fat Loss': ['چربی‌سوزی', 'حرق الدهون', 'Fettabbau'],
    'Maintenance': ['تثبیت وزن', 'الثبات', 'Erhaltung'],
    'Recomp': ['ریکامپ', 'إعادة تشكيل الجسم', 'Rekomposition'],
    'Endurance': ['استقامت', 'التحمل', 'Ausdauer'],
    'Sauna': ['سونا', 'ساونا', 'Sauna'],
    'Cold Plunge': ['حوضچه آب سرد', 'حمام بارد', 'Kältebad'],
    'Contrast Therapy': ['تراپی گرما و سرما', 'علاج متباين', 'Wechselbad'],
    'Breathing': ['تنفس آرام‌بخش', 'تمارين التنفس', 'Atmung'],
    'Warmup': ['گرم کردن', 'الإحماء', 'Aufwärmen'],
    'Stretching': ['کششی', 'إطالة', 'Dehnen'],
    'Plates': ['صفحات وزنه', 'الأقراص', 'Hantelscheiben'],
    'Edit Coach Profile': ['ویرایش پروفایل مربی', 'تعديل ملف المدرب', 'Trainerprofil bearbeiten'],
    'No recovery sessions logged yet.': ['هنوز جلسه ریکاوری ثبت نشده است.', 'لا توجد جلسات استشفاء بعد.', 'Noch keine Erholungseinheiten.'],
    'No sets logged yet.': ['هنوز ستی ثبت نشده است.', 'لا توجد مجموعات بعد.', 'Noch keine Sätze.'],
    'Delete?': ['حذف شود؟', 'حذف؟', 'Löschen?'],
    'Confirm': ['تأیید', 'تأكيد', 'Bestätigen'],
    'Day': ['روز', 'يوم', 'Tag'],
    'Days': ['روز', 'أيام', 'Tage'],
    'Calculating local IndexedDB usage...': ['در حال محاسبه حافظه محلی...', 'جارٍ حساب مساحة التخزين المحلية...', 'Lokaler Speicher wird berechnet...'],
    'Last Backup:': ['آخرین بکاپ:', 'آخر نسخة احتياطية:', 'Letztes Backup:'],
    'Goal (Strength)': ['هدف (قدرت)', 'الهدف (القوة)', 'Ziel (Kraft)'],
    'Save Program': ['ذخیره برنامه', 'حفظ البرنامج', 'Programm speichern'],
    'Arm (cm)': ['دور بازو (cm)', 'الذراع (سم)', 'Arm (cm)'],
    'BMR Formula Mode': ['روش محاسبه BMR', 'طريقة حساب BMR', 'BMR-Formel'],
    'kcal/srv': ['کالری/وعده', 'سعرة/حصة', 'kcal/Port.'],
    'C / F': ['کربو / چربی', 'كربو / دهون', 'KH / Fett'],
    'Goal met!': ['هدف هفته تکمیل شد!', 'تحقق الهدف!', 'Ziel erreicht!'],
    'Full Body': ['فول‌بادی (کل بدن)', 'كامل الجسم', 'Ganzkörper'],
    'Pull Day': ['روز کششی (پشت و جلو بازو)', 'يوم السحب', 'Pull-Tag'],
    'Push Day': ['روز فشاری (سینه و سرشانه)', 'يوم الدفع', 'Push-Tag'],
    'Leg Day': ['روز پا', 'يوم الأرجل', 'Beintag'],
    'Upper Body': ['بالاتنه', 'الجزء العلوي', 'Oberkörper'],
    'Lower Body': ['پایین‌تنه', 'الجزء السفلي', 'Unterkörper'],
    'Compound strength session': ['تمرین قدرتی چندمفصلی', 'جلسة قوة مركبة', 'Komplexes Krafttraining'],
    'Sauna · Cold · Breathing': ['سونا · آب سرد · تنفس', 'ساونا · برد · تنفس', 'Sauna · Kälte · Atmung'],
    'GPX & outdoor routes': ['مسیرهای GPX و فضای باز', 'مسارات GPX الخارجية', 'GPX & Outdoor-Routen'],
    '1RM Calculator': ['ماشین‌حساب 1RM', 'حاسبة 1RM', '1RM-Rechner'],
    'BMI Calculator': ['ماشین‌حساب BMI', 'حاسبة BMI', 'BMI-Rechner'],
    'Calories Calculator': ['ماشین‌حساب کالری', 'حاسبة السعرات', 'Kalorien-Rechner'],
    'Body Fat Calculator': ['ماشین‌حساب درصد چربی', 'حاسبة الدهون', 'Körperfett-Rechner'],
    'FFMI Calculator': ['ماشین‌حساب FFMI', 'حاسبة FFMI', 'FFMI-Rechner'],
    'Plates Calculator': ['ماشین‌حساب صفحه‌چین', 'حاسبة الأقراص', 'Scheiben-Rechner'],
    'Warm-up Calculator': ['ماشین‌حساب گرم‌کردن', 'حاسبة الإحماء', 'Aufwärm-Rechner'],
    'RPE load Calculator': ['ماشین‌حساب RPE', 'حاسبة RPE', 'RPE-Rechner'],
    'Strength score Calculator': ['ماشین‌حساب امتیاز قدرت', 'حاسبة نقاط القوة', 'Kraftwert-Rechner'],
    'Ideal weight Calculator': ['ماشین‌حساب وزن ایده‌آل', 'حاسبة الوزن المثالي', 'Idealgewicht-Rechner'],
    'Pace Calculator': ['ماشین‌حساب سرعت دویدن', 'حاسبة وتيرة الجري', 'Pace-Rechner'],
    'Strong': ['قدرتمند', 'قوي', 'Stark'],
    'Dialed': ['متمرکز', 'مركز', 'Fokussiert'],
    'Tired': ['خسته', 'متعب', 'Müde'],
    'Sore': ['کوفته', 'مرهق', 'Muskelkater'],
    'Title (e.g. Heavy Squats felt fast)': ['عنوان (مثلاً اسکات سنگین امروز عالی بود)', 'العنوان (مثل السكوات كان ممتازًا)', 'Titel (z.B. Schwere Kniebeugen)'],
    'Notes on sleep, joints, cues...': ['یادداشت درباره خواب، مفاصل و نکات فنی...', 'ملاحظات حول النوم والمفاصل والأداء...', 'Notizen zu Schlaf, Gelenken, Technik...'],
    'Empty bar (20 kg)': ['میله خالی (۲۰ کیلو)', 'بار فارغ (20 كجم)', 'Leere Stange (20 kg)'],
    'No notes': ['بدون یادداشت', 'لا توجد ملاحظات', 'Keine Notizen'],
    'Decrease': ['کاهش', 'إنقاص', 'Verringern'],
    'Increase': ['افزایش', 'زيادة', 'Erhöhen'],

    // --- Progress Screen & Dialogs ---
    'Share': ['اشتراک‌گذاری', 'مشاركة', 'Teilen'],
    'Log your first workout': ['اولین تمرین خود را ثبت کنید', 'سجّل أول تمرين لك', 'Erstes Training eintragen'],
    'Create a custom routine': ['یک روتین سفارشی بسازید', 'أنشئ روتينًا مخصصًا', 'Eigene Routine erstellen'],
    'Update weight / measurements': ['وزن یا اندازه‌های بدن را ثبت کنید', 'حدّث الوزن أو القياسات', 'Gewicht / Maße aktualisieren'],
    'Log nutrition fuel': ['یک وعده غذایی ثبت کنید', 'سجّل وجبة غذائية', 'Mahlzeit erfassen'],
    'Pending': ['در انتظار', 'قيد الانتظار', 'Ausstehend'],
    '+ Log / Measurements': ['+ ثبت وزن / اندازه‌ها', '+ تسجيل الوزن / القياسات', '+ Gewicht / Maße'],
    'BIG-3 ESTIMATED 1RM (EPLEY)': ['تخمین رکورد ۱RM سه حرکت اصلی', 'تقدير 1RM للتمارين الثلاثة', 'BIG-3 GESCHÄTZTES 1RM (EPLEY)'],
    'Squat': ['اسکوات', 'سكوات', 'Kniebeuge'],
    'Bench': ['پرس سینه', 'بنش برس', 'Bankdrücken'],
    'Deadlift': ['ددلیفت', 'ديدليفت', 'Kreuzheben'],
    'Week': ['هفته', 'الأسبوع', 'Woche'],
    '30D': ['۳۰ روز', '30 يوم', '30T'],
    'Untrained': ['تمرین‌نشده', 'غير مدرب', 'Untrainiert'],
    'Fatigued': ['خسته', 'مرهق', 'Ermüdet'],
    'Trained': ['تمرین‌شده', 'مدرب', 'Trainiert'],
    '0 sets': ['۰ ست', '0 مجموعات', '0 Sätze'],
    'Recovered': ['آماده', 'مستشفى', 'Erholt'],
    'Neglected': ['فراموش‌شده', 'مهمل', 'Vernachlässigt'],
    'High vol': ['حجم بالا', 'حجم عالٍ', 'Hohes Volumen'],
    'Never logged': ['هنوز ثبت نشده', 'لم يُسجل بعد', 'Nie erfasst'],
    'Log Body Weight & Stats': ['ثبت وزن و اندازه‌های بدن', 'تسجيل الوزن وقياسات الجسم', 'Körpergewicht & Maße erfassen'],
    'Weight (kg)': ['وزن (kg)', 'الوزن (كجم)', 'Gewicht (kg)'],
    'Waist (cm)': ['دور کمر (cm)', 'الخصر (سم)', 'Taille (cm)'],
    'Chest (cm)': ['دور سینه (cm)', 'الصدر (سم)', 'Brust (cm)'],
    'Arm (cm)': ['دور بازو (cm)', 'الذراع (سم)', 'Arm (cm)'],
    'Resting HR (bpm)': ['ضربان استراحت (bpm)', 'نبض الراحة (bpm)', 'Ruhepuls (bpm)'],
    'Optional': ['اختیاری', 'اختياري', 'Optional'],
    'Save Measurement': ['ذخیره اندازه‌گیری', 'حفظ القياس', 'Messung speichern'],
    'Measurement saved': ['اندازه‌گیری ذخیره شد', 'تم حفظ القياس', 'Messung gespeichert'],
    'Copied summary': ['خلاصه کپی شد', 'تم نسخ الملخص', 'Zusammenfassung kopiert'],

    // --- Library & Exercise Detail & Animations ---
    'Search exercises...': ['جستجو در حرکات...', 'ابحث في التمارين...', 'Übungen suchen...'],
    'Favourites': ['علاقه‌مندی‌ها', 'المفضلة', 'Favoriten'],
    'Create Exercise': ['ساخت حرکت', 'إنشاء تمرين', 'Übung erstellen'],
    'Create Custom Exercise': ['ساخت حرکت سفارشی', 'إنشاء تمرين مخصص', 'Eigene Übung erstellen'],
    'Exercise name': ['نام حرکت', 'اسم التمرين', 'Übungsname'],
    'Add to Library': ['افزودن به بانک حرکات', 'إضافة إلى المكتبة', 'Zur Bibliothek hinzufügen'],
    'Exercise created': ['حرکت ساخته شد', 'تم إنشاء التمرين', 'Übung erstellt'],
    'Add to Routine': ['افزودن به روتین', 'إضافة إلى الروتين', 'Zur Routine hinzufügen'],
    'Added to routine': ['به روتین اضافه شد', 'تمت الإضافة إلى الروتين', 'Zur Routine hinzugefügt'],
    'BEGINNER': ['مبتدی', 'مبتدئ', 'ANFÄNGER'],
    'INTERMEDIATE': ['متوسط', 'متوسط', 'FORTGESCHRITTEN'],
    'ADVANCED': ['پیشرفته', 'متقدم', 'PROFI'],
    'BARBELL': ['هالتر', 'بار', 'LANGHANTEL'],
    'DUMBBELL': ['دمبل', 'دمبل', 'KURZHANTEL'],
    'MACHINE': ['دستگاه', 'جهاز', 'MASCHINE'],
    'CABLE': ['سیم‌کش', 'كابل', 'KABELZUG'],
    'KETTLEBELL': ['کتل‌بل', 'كيتل بيل', 'KETTLEBELL'],
    'BODYWEIGHT': ['وزن بدن', 'وزن الجسم', 'KÖRPERGEWICHT'],
    'BAND': ['کش تمرینی', 'شريط مقاومة', 'WIDERSTANDSBAND'],
    'RINGS': ['حلقه ژیمناستیک', 'حلقات الجمباز', 'TURNRINGE'],
    'Play Animation': ['پخش انیمیشن', 'تشغيل الحركة', 'Animation abspielen'],
    'Pause Animation': ['توقف انیمیشن', 'إيقاف الحركة', 'Animation pausieren'],
    'Replace Photo': ['تعویض عکس', 'استبدال الصورة', 'Foto ersetzen'],
    '+ Media Photo': ['+ افزودن عکس', '+ إضافة صورة', '+ Foto hinzufügen'],
    'Show 3D Art': ['نمایش انیمیشن', 'عرض الرسم', '3D-Ansicht'],
    'Show Photo': ['نمایش عکس', 'عرض الصورة', 'Foto anzeigen'],
    'Start Session': ['شروع جلسه', 'بدء الجلسة', 'Sitzung starten'],
    '+ Routine': ['+ روتین', '+ روتين', '+ Routine'],
    'SETTINGS FOR THIS EXERCISE': ['تنظیمات این حرکت', 'إعدادات هذا التمرين', 'EINSTELLUNGEN FÜR DIESE ÜBUNG'],
    'Rest Timer': ['تایمر استراحت', 'مؤقت الراحة', 'Pausentimer'],
    'Log by': ['ثبت بر اساس', 'التسجيل حسب', 'Erfassen nach'],
    'EXERCISE STOPWATCH': ['کرنومتر حرکت', 'ساعة إيقاف التمرين', 'ÜBUNGS-STOPPUHR'],
    'Pause': ['توقف', 'إيقاف مؤقت', 'Pause'],
    'PERSONAL FORM NOTES': ['یادداشت‌های شخصی اجرا', 'ملاحظات الأداء الشخصية', 'PERSÖNLICHE TECHNIKNOTIZEN'],
    'Seat pin #3, grip width, tempo cues...': ['پین صندلی #۳، فاصله دست، ریتم اجرا...', 'رقم المقعد، عرض القبضة، الإيقاع...', 'Sitzpin #3, Griffbreite, Tempo...'],
    'No sets logged for this exercise yet.': ['هنوز ستی برای این حرکت ثبت نشده است.', 'لم يتم تسجيل مجموعات لهذا التمرين بعد.', 'Noch keine Sätze für diese Übung.'],

    // --- Profile, 21 Medals, Photos & Gym Pass ---
    'Edit profile': ['ویرایش پروفایل', 'تعديل الملف', 'Profil bearbeiten'],
    'Edit Profile': ['ویرایش پروفایل', 'تعديل الملف', 'Profil bearbeiten'],
    'Save Profile': ['ذخیره پروفایل', 'حفظ الملف', 'Profil speichern'],
    'PROGRESS PHOTOS': ['عکس‌های پیشرفت', 'صور التقدم', 'FORTSCHRITTSFOTOS'],
    '+ Upload': ['+ بارگذاری', '+ رفع', '+ Hochladen'],
    'Photo': ['عکس', 'صورة', 'Foto'],
    'Progress Photo': ['عکس پیشرفت', 'صورة التقدم', 'Fortschrittsfoto'],
    'Delete Photo': ['حذف عکس', 'حذف الصورة', 'Foto löschen'],
    'Gym pass': ['کارت باشگاه', 'بطاقة النادي', 'Studio-Karte'],
    'Gym Pass': ['کارت باشگاه', 'بطاقة النادي', 'Studio-Karte'],
    'Gym Name': ['نام باشگاه', 'اسم النادي', 'Studio-Name'],
    'Member Barcode / ID Number': ['بارکد / شماره عضویت', 'الباركود / رقم العضوية', 'Barcode / Mitglieds-ID'],
    'Save Gym Pass': ['ذخیره کارت باشگاه', 'حفظ بطاقة النادي', 'Studio-Karte speichern'],
    'Remove Pass': ['حذف کارت', 'حذف البطاقة', 'Karte entfernen'],
    'Save membership barcode / QR offline': ['ذخیره بارکد / QR عضویت به‌صورت آفلاین', 'احفظ باركود العضوية دون اتصال', 'Mitglieds-Barcode / QR offline speichern'],
    'View': ['مشاهده', 'عرض', 'Ansehen'],
    '+ Add': ['+ افزودن', '+ إضافة', '+ Neu'],
    'Unlocked': ['آزاد شده', 'مفتوحة', 'Freigeschaltet'],
    'First step': ['گام نخست', 'الخطوة الأولى', 'Erster Schritt'],
    'Opened Varzin and started your journey': ['ورزین را باز کردید و مسیرتان شروع شد', 'فتحت ورزين وبدأت رحلتك', 'Varzin geöffnet und gestartet'],
    'First Lift': ['اولین تمرین', 'أول تمرين', 'Erstes Training'],
    'Complete your first workout': ['اولین تمرین خود را تکمیل کنید', 'أكمل تمرينك الأول', 'Erstes Training abschließen'],
    'Planner': ['برنامه‌ریز', 'المخطط', 'Planer'],
    'Create or customize a routine': ['یک روتین بسازید یا ویرایش کنید', 'أنشئ روتينًا أو خصّصه', 'Eine Routine erstellen'],
    'First PR': ['اولین رکورد', 'أول رقم قياسي', 'Erster PR'],
    'Set your first personal record': ['اولین رکورد شخصی را ثبت کنید', 'سجّل أول رقم قياسي شخصي', 'Ersten persönlichen Rekord setzen'],
    '10 Sessions': ['۱۰ جلسه', '10 جلسات', '10 Einheiten'],
    'Complete 10 logged workouts': ['۱۰ تمرین ثبت‌شده را کامل کنید', 'أكمل 10 تمارين مسجلة', '10 Workouts abschließen'],
    '50 Sessions': ['۵۰ جلسه', '50 جلسة', '50 Einheiten'],
    'Complete 50 logged workouts': ['۵۰ تمرین ثبت‌شده را کامل کنید', 'أكمل 50 تمرينًا مسجلًا', '50 Workouts abschließen'],
    'Century Club': ['باشگاه ۱۰۰', 'نادي المئة', '100er-Club'],
    'Complete 100 logged workouts': ['۱۰۰ تمرین ثبت‌شده را کامل کنید', 'أكمل 100 تمرين مسجل', '100 Workouts abschließen'],
    '3-Day Spark': ['جرقه ۳ روزه', 'شرارة 3 أيام', '3-Tage-Serie'],
    'Maintain a 3-day streak': ['۳ روز پیوستگی تمرین را حفظ کنید', 'حافظ على التزام 3 أيام', '3-Tage-Serie halten'],
    'Week Warrior': ['جنگجوی هفته', 'محارب الأسبوع', 'Wochen-Krieger'],
    'Maintain a 7-day streak': ['۷ روز پیوستگی تمرین را حفظ کنید', 'حافظ على التزام 7 أيام', '7-Tage-Serie halten'],
    '30-Day Iron': ['آهنین ۳۰ روزه', 'حديد 30 يومًا', '30-Tage-Eisen'],
    'Maintain a 30-day streak': ['۳۰ روز پیوستگی تمرین را حفظ کنید', 'حافظ على التزام 30 يومًا', '30-Tage-Serie halten'],
    '100 Sets': ['۱۰۰ ست', '100 مجموعة', '100 Sätze'],
    'Log 100 completed sets': ['۱۰۰ ست تکمیل‌شده ثبت کنید', 'سجّل 100 مجموعة مكتملة', '100 Sätze abschließen'],
    '1,000 Sets': ['۱۰۰۰ ست', '1,000 مجموعة', '1.000 Sätze'],
    'Log 1,000 completed sets': ['۱۰۰۰ ست تکمیل‌شده ثبت کنید', 'سجّل 1,000 مجموعة مكتملة', '1.000 Sätze abschließen'],
    'First Tonne': ['اولین تُن', 'أول طن', 'Erste Tonne'],
    'Lift 1,000 kg total volume': ['مجموعاً ۱۰۰۰ کیلوگرم جابه‌جا کنید', 'ارفع إجمالي 1,000 كجم', '1.000 kg Gesamtvolumen bewegen'],
    '10 Tonnes': ['۱۰ تُن', '10 أطنان', '10 Tonnen'],
    'Lift 10,000 kg total volume': ['مجموعاً ۱۰٬۰۰۰ کیلوگرم جابه‌جا کنید', 'ارفع إجمالي 10,000 كجم', '10.000 kg Gesamtvolumen bewegen'],
    '100 Tonnes': ['۱۰۰ تُن', '100 طن', '100 Tonnen'],
    'Lift 100,000 kg total volume': ['مجموعاً ۱۰۰٬۰۰۰ کیلوگرم جابه‌جا کنید', 'ارفع إجمالي 100,000 كجم', '100.000 kg Gesamtvolumen bewegen'],
    '10 Hours': ['۱۰ ساعت', '10 ساعات', '10 Stunden'],
    'Train for 10 total hours': ['مجموعاً ۱۰ ساعت تمرین کنید', 'تدرّب لمدة 10 ساعات إجمالًا', 'Insgesamt 10 Stunden trainieren'],
    'Explorer': ['کاشف حرکات', 'مستكشف', 'Entdecker'],
    'Log 75 unique exercises': ['۷۵ حرکت مختلف را ثبت کنید', 'سجّل 75 تمرينًا مختلفًا', '75 verschiedene Übungen loggen'],
    'Early Bird': ['سحرخیز', 'مبكر الصباح', 'Frühaufsteher'],
    'Start a workout before 7:00 AM': ['یک تمرین را قبل از ساعت ۷ صبح شروع کنید', 'ابدأ تمرينًا قبل الساعة 7 صباحًا', 'Training vor 7:00 Uhr starten'],
    'Heavy Day': ['روز سنگین', 'يوم ثقيل', 'Schwerer Tag'],
    'Lift 10+ tonnes in one session': ['بیش از ۱۰ تُن در یک جلسه بزنید', 'ارفع 10 أطنان في جلسة واحدة', '10+ Tonnen in einer Einheit heben'],
    'First Fuel': ['اولین وعده', 'أول وجبة', 'Erste Mahlzeit'],
    'Log your first meal': ['اولین وعده غذایی را ثبت کنید', 'سجّل وجبتك الأولى', 'Erste Mahlzeit eintragen'],
    'Hydrated': ['آبرسان', 'ترطيب مستمر', 'Hydriert'],
    'Log water across 30 days': ['در ۳۰ روز مصرف آب را ثبت کنید', 'سجّل شرب الماء خلال 30 يومًا', 'An 30 Tagen Wasser erfassen'],
    'recomp': ['تغییر ترکیب بدن', 'إعادة تشكيل الجسم', 'Körperrekomposition'],
    'hypertrophy': ['عضله‌سازی', 'بناء العضلات', 'Muskelaufbau'],
    'fat loss': ['چربی‌سوزی', 'حرق الدهون', 'Fettabbau'],
    'strength': ['قدرت', 'القوة', 'Kraft'],
    'maintenance': ['تثبیت', 'الثبات', 'Erhalt'],

    // --- Settings Screen ---
    'Filter settings...': ['جستجو در تنظیمات...', 'تصفية الإعدادات...', 'Einstellungen filtern...'],
    'Coach Studio': ['پنل مربیگری', 'استوديو المدرب', 'Trainer-Studio'],
    'Edit Coach Profile': ['ویرایش پروفایل مربی', 'تعديل ملف المدرب', 'Trainerprofil bearbeiten'],
    'Christmas Snowfall & Caps': ['جلوه برف زمستانی', 'الثلج والمظهر الشتوي', 'Wintermodus & Schneefall'],
    'Festive snow animation & Santa hat': ['انیمیشن برف و تم فصلی', 'رسوم الثلج والمظهر الموسمي', 'Schnee-Animation & Mütze'],
    'GENERAL': ['تنظیمات عمومی', 'عام', 'ALLGEMEIN'],
    'Appearance': ['پوسته ظاهری', 'المظهر', 'Design'],
    'Weight Unit': ['واحد وزن', 'وحدة الوزن', 'Gewichtseinheit'],
    'TRAINING & GYM PLACES': ['تمرین و باشگاه‌ها', 'التدريب والأندية', 'TRAINING & STUDIOS'],
    'Default Rest Timer': ['تایمر استراحت پیش‌فرض', 'مؤقت الراحة الافتراضي', 'Standard-Pausentimer'],
    'Gym Places (Equipment Kits)': ['باشگاه‌ها (مجموعه تجهیزات)', 'الأندية (مجموعات المعدات)', 'Trainingsorte (Geräte-Kits)'],
    '+ Place': ['+ باشگاه جدید', '+ نادٍ', '+ Ort'],
    'REMINDERS & HOME': ['یادآور و صفحه اصلی', 'التنبيهات والرئيسية', 'ERINNERUNGEN & START'],
    'Rest Timer Sound (rest_over.wav)': ['صدای پایان تایمر استراحت', 'صوت نهاية مؤقت الراحة', 'Pausentimer-Endton'],
    'Vibration Alert': ['لرزش لمسی', 'التنبيه بالاهتزاز', 'Vibrationsalarm'],
    'Show Nutrition Card on Today': ['نمایش کارت تغذیه در امروز', 'إظهار بطاقة التغذية في اليوم', 'Ernährungskarte auf Heute zeigen'],
    'ZIP BACKUP & LOCAL INDEXEDDB': ['بکاپ ZIP و حافظه محلی', 'نسخ ZIP والتخزين المحلي', 'ZIP-BACKUP & LOKALER SPEICHER'],
    'Not backed up yet': ['هنوز بکاپ گرفته نشده', 'لم يتم النسخ الاحتياطي بعد', 'Noch kein Backup'],
    'Calculating local IndexedDB usage...': ['در حال محاسبه حجم حافظه محلی...', 'جارٍ حساب المساحة المحلية...', 'Speicherverbrauch wird berechnet...'],
    'Export ZIP': ['خروجی ZIP', 'تصدير ZIP', 'ZIP exportieren'],
    'Restore ZIP': ['بازیابی ZIP', 'استعادة ZIP', 'ZIP wiederherstellen'],
    'Export JSON': ['خروجی JSON', 'تصدير JSON', 'JSON exportieren'],
    'Export CSV': ['خروجی CSV', 'تصدير CSV', 'CSV exportieren'],
    'Remove Seeded Demo Data': ['حذف داده‌های نمونه', 'إزالة البيانات التجريبية', 'Demo-Daten entfernen'],
    'Wipe All Local Data': ['پاک کردن تمام داده‌های محلی', 'مسح جميع البيانات المحلية', 'Alle lokalen Daten löschen'],
    'FAT LOSS': ['چربی‌سوزی', 'حرق الدهون', 'FETTABBAU'],
    'HYPERTROPHY': ['عضله‌سازی', 'تضخيم', 'MUSKELAUFBAU'],
    'STRENGTH': ['قدرت', 'القوة', 'KRAFT'],
    'RECOMP': ['تغییر ترکیب بدن', 'إعادة تشكيل', 'REKOMP'],
    'MAINTENANCE': ['تثبیت', 'ثبات', 'ERHALT']
  };

  // Reverse map from Persian/Arabic/German literals back to English key for unified re-translation
  const REV = new Map();
  const LOW = new Map();
  for (const [en, arr] of Object.entries(D)) {
    const enLow = en.toLowerCase();
    if (!LOW.has(enLow)) LOW.set(enLow, en);
    for (const loc of arr) {
      if (loc) {
        if (!REV.has(loc)) REV.set(loc, en);
        const locLow = loc.toLowerCase();
        if (!LOW.has(locLow)) LOW.set(locLow, en);
      }
    }
  }

  function langIdx(lang) {
    if (lang === 'FA') return 0;
    if (lang === 'AR') return 1;
    if (lang === 'DE') return 2;
    return -1;
  }

  function tr4(lang, en, fa, ar, de) {
    if (lang === 'FA') return fa;
    if (lang === 'AR') return ar;
    if (lang === 'DE') return de;
    return en;
  }

  function lookupExact(trimmed, lang) {
    const idx = langIdx(lang);
    const direct = D[trimmed];
    if (direct) return idx === -1 ? trimmed : direct[idx];

    const keyFromRev = REV.get(trimmed) || LOW.get(trimmed.toLowerCase());
    if (keyFromRev && D[keyFromRev]) {
      return idx === -1 ? keyFromRev : D[keyFromRev][idx];
    }
    return null;
  }

  // Dynamic numeric patterns (handles counts, units, ranges)
  function translatePatterns(s, lang) {
    const idx = langIdx(lang);
    if (idx === -1) return null;
    let m;
    if ((m = s.match(/^All\s*\((\d+)\)$/i))) {
      return tr4(lang, s, `همه (${m[1]})`, `الكل (${m[1]})`, `Alle (${m[1]})`);
    }
    if ((m = s.match(/^All Medals\s*\((\d+)\/(\d+)\)$/i))) {
      return tr4(lang, s, `همه مدال‌ها (${m[1]}/${m[2]})`, `جميع الميداليات (${m[1]}/${m[2]})`, `Alle Medaillen (${m[1]}/${m[2]})`);
    }
    if ((m = s.match(/^(\d+)\s+exercises?$/i))) {
      return tr4(lang, s, `${m[1]} حرکت`, `${m[1]} تمرين`, `${m[1]} Übungen`);
    }
    if ((m = s.match(/^(\d+)\s+sets?$/i))) {
      return tr4(lang, s, `${m[1]} ست`, `${m[1]} مجموعات`, `${m[1]} Sätze`);
    }
    if ((m = s.match(/^(\d+)\s+workouts?$/i))) {
      return tr4(lang, s, `${m[1]} تمرین`, `${m[1]} تمارين`, `${m[1]} Workouts`);
    }
    if ((m = s.match(/^(\d+)\s+assigned plans?$/i))) {
      return tr4(lang, s, `${m[1]} برنامه فعال`, `${m[1]} خطط معيّنة`, `${m[1]} zugewiesene Pläne`);
    }
    if ((m = s.match(/^(\d+)\s+scheduled sessions?$/i))) {
      return tr4(lang, s, `${m[1]} جلسه زمان‌بندی‌شده`, `${m[1]} جلسات مجدولة`, `${m[1]} geplante Einheiten`);
    }
    if ((m = s.match(/^(\d+)\s+classes?$/i))) {
      return tr4(lang, s, `${m[1]} کلاس`, `${m[1]} حصص`, `${m[1]} Kurse`);
    }
    if ((m = s.match(/^(\d+)\s+clients?$/i))) {
      return tr4(lang, s, `${m[1]} شاگرد`, `${m[1]} متدربين`, `${m[1]} Klienten`);
    }
    if ((m = s.match(/^of\s+(\d+)\s+min this week$/i))) {
      return tr4(lang, s, `از ${m[1]} دقیقه این هفته`, `من ${m[1]} دقيقة هذا الأسبوع`, `von ${m[1]} Min. diese Woche`);
    }
    if ((m = s.match(/^Day\s+(\d+)$/i))) {
      return tr4(lang, s, `روز ${m[1]}`, `اليوم ${m[1]}`, `Tag ${m[1]}`);
    }
    if ((m = s.match(/^Week\s+(\d+)$/i))) {
      return tr4(lang, s, `هفته ${m[1]}`, `الأسبوع ${m[1]}`, `Woche ${m[1]}`);
    }
    if ((m = s.match(/^Welcome,\s*(.+)$/i))) {
      return tr4(lang, s, `خوش آمدید، ${m[1]}`, `مرحبًا، ${m[1]}`, `Willkommen, ${m[1]}`);
    }
    if ((m = s.match(/^(\d+)\s+selected$/i))) {
      return tr4(lang, s, `${m[1]} مورد انتخاب شده`, `${m[1]} محدد`, `${m[1]} ausgewählt`);
    }
    if ((m = s.match(/^(\d+)\s+exercises?\s+in\s+this\s+day$/i))) {
      return tr4(lang, s, `${m[1]} حرکت در این روز`, `${m[1]} تمارين في هذا اليوم`, `${m[1]} Übungen an diesem Tag`);
    }
    if ((m = s.match(/^Save Program\s*\((\d+)\s+Days?\)$/i))) {
      return tr4(lang, s, `ذخیره برنامه (${m[1]} روز)`, `حفظ البرنامج (${m[1]} أيام)`, `Programm speichern (${m[1]} Tage)`);
    }
    if ((m = s.match(/^Add Exercise\s*\((\d+)\)$/i))) {
      return tr4(lang, s, `افزودن حرکت (${m[1]})`, `إضافة تمرين (${m[1]})`, `Übung hinzufügen (${m[1]})`);
    }
    if ((m = s.match(/^Data:\s*(.+)$/i))) {
      return tr4(lang, s, `داده‌ها: ${m[1]}`, `البيانات: ${m[1]}`, `Daten: ${m[1]}`);
    }
    if ((m = s.match(/^Media\s*\((\d+)\):\s*(.+)$/i))) {
      return tr4(lang, s, `رسانه (${m[1]}): ${m[2]}`, `الوسائط (${m[1]}): ${m[2]}`, `Medien (${m[1]}): ${m[2]}`);
    }
    if ((m = s.match(/^Device Quota:\s*(.+)$/i))) {
      return tr4(lang, s, `فضای مجاز دستگاه: ${m[1]}`, `سعة الجهاز: ${m[1]}`, `Gerätespeicher: ${m[1]}`);
    }
    if ((m = s.match(/^Last Backup:\s*(.+)$/i))) {
      return tr4(lang, s, `آخرین بکاپ: ${m[1]}`, `آخر نسخة احتياطية: ${m[1]}`, `Letztes Backup: ${m[1]}`);
    }
    if ((m = s.match(/^Logged\s+(.+)$/i))) {
      return tr4(lang, s, `ثبت شد: ${m[1]}`, `تم التسجيل: ${m[1]}`, `Erfasst: ${m[1]}`);
    }
    if ((m = s.match(/^See all\s*\((\d+)\)$/i))) {
      return tr4(lang, s, `مشاهده همه (${m[1]})`, `عرض الكل (${m[1]})`, `Alle anzeigen (${m[1]})`);
    }
    if ((m = s.match(/^(\d+)\s+saved$/i))) {
      return tr4(lang, s, `${m[1]} ذخیره شده`, `${m[1]} محفوظ`, `${m[1]} gespeichert`);
    }
    if ((m = s.match(/^(\d+)\s+entries$/i))) {
      return tr4(lang, s, `${m[1]} یادداشت`, `${m[1]} إدخالات`, `${m[1]} Einträge`);
    }
    if ((m = s.match(/^(\d+)\s+sessions?\s+left$/i))) {
      return tr4(lang, s, `${m[1]} جلسه باقیمانده`, `${m[1]} جلسات متبقية`, `${m[1]} Einheiten offen`);
    }
    if ((m = s.match(/^Routines\s*\((\d+)\)$/i))) {
      return tr4(lang, s, `برنامه‌ها (${m[1]})`, `الروتين (${m[1]})`, `Routinen (${m[1]})`);
    }
    if ((m = s.match(/^Set\s+(\d+)\s*\((\d+)%\)$/i))) {
      return tr4(lang, s, `ست ${m[1]} (${m[2]}٪)`, `المجموعة ${m[1]} (${m[2]}%)`, `Satz ${m[1]} (${m[2]}%)`);
    }
    if ((m = s.match(/^(\d+)%\s+of\s+your\s+max$/i))) {
      return tr4(lang, s, `${m[1]}٪ از حداکثر توان شما`, `${m[1]}% من أقصى وزن`, `${m[1]}% deines Maximums`);
    }
    if ((m = s.match(/^Recommended\s+working\s+load\s+at\s+RPE\s+([\d.]+)$/i))) {
      return tr4(lang, s, `وزنه پیشنهادی در RPE ${m[1]}`, `الوزن المقترح عند RPE ${m[1]}`, `Empfohlenes Gewicht bei RPE ${m[1]}`);
    }
    if ((m = s.match(/^Browse\s+all\s+(\d+)\s+exercises.*$/i))) {
      return tr4(lang, s, `مشاهده همه ${m[1]} حرکت و ساخت تمرین آزاد`, `تصفح كل ${m[1]} تمرينًا وبناء جلسة حرة`, `Alle ${m[1]} Übungen durchsuchen`);
    }
    if ((m = s.match(/^(\d+)\s*\/\s*(\d+)\s+kcal$/i))) {
      return `${m[1]} / ${m[2]} ${tr4(lang, 'kcal', 'کالری', 'سعرة', 'kcal')}`;
    }
    if ((m = s.match(/^(\d+)\s*\/\s*(\d+)\s+ml\s+water$/i))) {
      return `${m[1]} / ${m[2]} ${tr4(lang, 'ml water', 'میلی‌لیتر آب', 'مل ماء', 'ml Wasser')}`;
    }
    if ((m = s.match(/^CATALOG\s*·\s*(\d+)\s+MOVEMENTS$/i))) {
      return tr4(lang, s, `بانک حرکات · ${m[1]} حرکت`, `الدليل · ${m[1]} تمرينًا`, `KATALOG · ${m[1]} ÜBUNGEN`);
    }
    if ((m = s.match(/^Recovery\s+(\d+)%$/i))) {
      return tr4(lang, s, `ریکاوری ${m[1]}٪`, `الاستشفاء ${m[1]}%`, `Erholung ${m[1]}%`);
    }
    if ((m = s.match(/^(\d+)\s+sessions?$/i))) {
      return tr4(lang, s, `${m[1]} جلسه`, `${m[1]} جلسات`, `${m[1]} Sitzungen`);
    }
    if ((m = s.match(/^Total:\s*(.+)$/i))) {
      return tr4(lang, s, `مجموع: ${m[1]}`, `المجموع: ${m[1]}`, `Gesamt: ${m[1]}`);
    }
    if ((m = s.match(/^Week:\s*([\d.]+)\s+sets$/i))) {
      return tr4(lang, s, `هفته: ${m[1]} ست`, `الأسبوع: ${m[1]} مجموعة`, `Woche: ${m[1]} Sätze`);
    }
    if ((m = s.match(/^30D:\s*([\d.]+)\s+sets$/i))) {
      return tr4(lang, s, `۳۰ روز: ${m[1]} ست`, `30 يومًا: ${m[1]} مجموعة`, `30T: ${m[1]} Sätze`);
    }
    if ((m = s.match(/^(\d+)h\s+ago$/i))) {
      return tr4(lang, s, `${m[1]} ساعت پیش`, `منذ ${m[1]} س`, `vor ${m[1]} Std.`);
    }
    if ((m = s.match(/^How to perform\s*\((\d+)\s+steps?\)$/i))) {
      return tr4(lang, s, `نحوه اجرا (${m[1]} مرحله)`, `طريقة الأداء (${m[1]} خطوات)`, `Ausführung (${m[1]} Schritte)`);
    }
    if ((m = s.match(/^HISTORY\s*\((\d+)\)$/i))) {
      return tr4(lang, s, `تاریخچه (${m[1]})`, `السجل (${m[1]})`, `VERLAUF (${m[1]})`);
    }
    if ((m = s.match(/^Similar\s+(.+?)\s+exercises\s*\((\d+)\)$/i))) {
      const mName = lookupExact(m[1], lang) || m[1];
      return tr4(lang, s, `حرکات مشابه ${mName} (${m[2]})`, `تمارين ${mName} مشابهة (${m[2]})`, `Ähnliche ${mName}-Übungen (${m[2]})`);
    }
    if ((m = s.match(/^MEDALS\s*\((\d+)\/(\d+)\)$/i))) {
      return tr4(lang, s, `مدال‌ها (${m[1]}/${m[2]})`, `الميداليات (${m[1]}/${m[2]})`, `MEDAILLEN (${m[1]}/${m[2]})`);
    }
    if ((m = s.match(/^ANNUAL HISTORY\s*·\s*(\d{4})$/i))) {
      return tr4(lang, s, `تاریخچه سالانه · ${m[1]}`, `السجل السنوي · ${m[1]}`, `JAHRESVERLAUF · ${m[1]}`);
    }
    if ((m = s.match(/^(\d+)\s+days\/wk$/i))) {
      return tr4(lang, s, `${m[1]} روز در هفته`, `${m[1]} أيام/أسبوع`, `${m[1]} Tage/Woche`);
    }
    if ((m = s.match(/^([\d.]+)\/([\d.]+)t$/i))) {
      return tr4(lang, s, `${m[1]}/${m[2]} تُن`, `${m[1]}/${m[2]} طن`, `${m[1]}/${m[2]} t`);
    }
    if ((m = s.match(/^([\d.]+)\/([\d.]+)h$/i))) {
      return tr4(lang, s, `${m[1]}/${m[2]} ساعت`, `${m[1]}/${m[2]} س`, `${m[1]}/${m[2]} Std.`);
    }
    if ((m = s.match(/^([A-Za-z \/]+?)\s*\((\d+)\)$/))) {
      const base = lookupExact(m[1].trim(), lang);
      if (base) return `${base} (${m[2]})`;
    }
    return null;
  }

  function translateText(raw, lang) {
    if (!raw || typeof raw !== 'string') return raw;
    const match = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!match) return raw;
    const [, lead, core, trail] = match;
    if (!core || core.length > 180) return raw;
    if (/^(VARZIN|Varzin\b|@|https?:|VRZ-)/.test(core)) return raw;

    const exact = lookupExact(core, lang);
    if (exact != null) return lead + exact + trail;

    // Handle leading '+' or '×' prefix
    const prefMatch = core.match(/^([+\-−▶⚠📂•]\s+)(.+)$/);
    if (prefMatch) {
      const ex2 = lookupExact(prefMatch[2], lang);
      if (ex2 != null) return lead + prefMatch[1] + ex2 + trail;
    }

    const pat = translatePatterns(core, lang);
    if (pat != null) return lead + pat + trail;

    // Handle ' · '-joined composite labels (e.g. "1 plan · 2 notes")
    if (core.includes(' · ')) {
      const parts = core.split(' · ');
      let changed = false;
      const mapped = parts.map((p) => {
        const t = lookupExact(p.trim(), lang) || translatePatterns(p.trim(), lang);
        if (t != null && t !== p.trim()) { changed = true; return t; }
        return p;
      });
      if (changed) return lead + mapped.join(' · ') + trail;
    }

    return raw;
  }

  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA', 'SVG', 'PATH', 'CIRCLE', 'RECT', 'LINE', 'POLYGON']);

  function translateTree(container, lang) {
    if (!container || typeof document === 'undefined') return;
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (SKIP_TAGS.has(parent.tagName)) return NodeFilter.FILTER_REJECT;
        if (parent.closest && parent.closest('[data-no-i18n], svg, code, pre, textarea')) {
          return NodeFilter.FILTER_REJECT;
        }
        return node.nodeValue && node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });

    const textNodes = [];
    let cur;
    while ((cur = walker.nextNode())) textNodes.push(cur);

    for (const n of textNodes) {
      if (n.__vzOrig === undefined) n.__vzOrig = n.nodeValue;
      const next = translateText(n.__vzOrig, lang);
      if (next !== n.nodeValue) n.nodeValue = next;
    }

    const attrTargets = container.querySelectorAll ? container.querySelectorAll('[placeholder], [title], [aria-label]') : [];
    for (const el of attrTargets) {
      if (el.closest && el.closest('[data-no-i18n]')) continue;
      for (const attr of ['placeholder', 'title', 'aria-label']) {
        if (!el.hasAttribute(attr)) continue;
        const key = 'vzOrig' + attr.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        if (el.dataset[key] === undefined) el.dataset[key] = el.getAttribute(attr) || '';
        const next = translateText(el.dataset[key], lang);
        if (next && next !== el.getAttribute(attr)) el.setAttribute(attr, next);
      }
    }
  }

  function apply(lang) {
    if (typeof document === 'undefined') return;
    const active = lang || 'EN';
    translateTree(document.getElementById('app-shell') || document.body, active);
    const modal = document.getElementById('modal-sheet');
    if (modal) translateTree(modal, active);
    const toast = document.getElementById('toast-pill');
    if (toast) translateTree(toast, active);
  }

  root.VarzinI18N = {
    D,
    tr4,
    translateText,
    translateTree,
    apply,
    locale(lang) {
      if (lang === 'FA') return 'fa-IR';
      if (lang === 'AR') return 'ar';
      if (lang === 'DE') return 'de-DE';
      return 'en-US';
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
