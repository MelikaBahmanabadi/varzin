(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.VarzinScience = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const ACTIVITY_TIERS = {
    SEDENTARY: { pal: 1.2, labelEn: 'Sedentary', labelFa: 'کم‌تحرک' },
    LIGHT: { pal: 1.375, labelEn: 'Lightly Active (1-3d)', labelFa: 'فعالیت سبک' },
    MODERATE: { pal: 1.55, labelEn: 'Moderately Active (3-5d)', labelFa: 'فعالیت متوسط' },
    VERY_ACTIVE: { pal: 1.725, labelEn: 'Very Active (6-7d)', labelFa: 'بسیار فعال' },
    ATHLETE: { pal: 1.9, labelEn: 'Athlete / Heavy 2x/day', labelFa: 'ورزشکار حرفه‌ای' }
  };

  const GOALS = {
    FAT_LOSS: { labelEn: 'Fat Loss', labelFa: 'کاهش چربی' },
    MUSCLE_GAIN: { labelEn: 'Muscle Gain', labelFa: 'عضله‌سازی' },
    RECOMPOSITION: { labelEn: 'Body Recomposition', labelFa: 'بهبود ترکیب بدنی' },
    STRENGTH: { labelEn: 'Max Strength', labelFa: 'افزایش قدرت' },
    ENDURANCE: { labelEn: 'Endurance', labelFa: 'استقامت' },
    MAINTENANCE: { labelEn: 'Maintenance', labelFa: 'تثبیت وزن' }
  };

  const BMR_CITATIONS = {
    MIFFLIN_ST_JEOR: 'Mifflin MD et al. Am J Clin Nutr. 1990;51(2):241-247.',
    KATCH_MCARDLE: 'McArdle WD, Katch FI, Katch VL. Exercise Physiology.',
    CUNNINGHAM: 'Cunningham JJ. Am J Clin Nutr. 1980;33(11):2372-2374.'
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function validateProfile(raw) {
    const p = Object.assign({
      sex: 'MALE',
      ageYears: 28,
      weightKg: 75,
      heightCm: 178,
      bodyFatPct: null,
      activityTier: 'MODERATE',
      experience: 'INTERMEDIATE',
      goal: 'RECOMPOSITION',
      preferredFormula: 'AUTO',
      medicalFlags: [],
      targetWeeklyChangePct: null
    }, raw || {});
    p.ageYears = clamp(Number(p.ageYears) || 28, 13, 95);
    p.weightKg = clamp(Number(p.weightKg) || 75, 32, 260);
    p.heightCm = clamp(Number(p.heightCm) || 178, 120, 235);
    if (p.bodyFatPct !== null && p.bodyFatPct !== undefined && p.bodyFatPct !== '') {
      p.bodyFatPct = clamp(Number(p.bodyFatPct), 3.5, 60);
    } else {
      p.bodyFatPct = null;
    }
    p.medicalFlags = Array.isArray(p.medicalFlags) ? p.medicalFlags : [];
    return p;
  }

  function selectBmrFormula(profile) {
    const p = validateProfile(profile);
    if (p.preferredFormula && p.preferredFormula !== 'AUTO') {
      if ((p.preferredFormula === 'KATCH_MCARDLE' || p.preferredFormula === 'CUNNINGHAM') && p.bodyFatPct === null) {
        return 'MIFFLIN_ST_JEOR';
      }
      return p.preferredFormula;
    }
    if (p.bodyFatPct !== null && p.experience !== 'NOVICE') return 'CUNNINGHAM';
    if (p.bodyFatPct !== null) return 'KATCH_MCARDLE';
    return 'MIFFLIN_ST_JEOR';
  }

  function calculateBmr(profile) {
    const p = validateProfile(profile);
    const formula = selectBmrFormula(p);
    const lbmKg = p.bodyFatPct !== null ? p.weightKg * (1 - p.bodyFatPct / 100) : p.weightKg * 0.8;
    let bmr;
    if (formula === 'MIFFLIN_ST_JEOR') {
      const sexConst = p.sex === 'MALE' ? 5 : -161;
      bmr = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.ageYears + sexConst;
    } else if (formula === 'KATCH_MCARDLE') {
      bmr = 370 + 21.6 * lbmKg;
    } else {
      bmr = 500 + 22 * lbmKg;
    }
    return { bmr: Math.max(800, bmr), formula };
  }

  function computeEmaAdjustment(weightHistory, expectedWeeklyKg) {
    if (!Array.isArray(weightHistory) || weightHistory.length < 4) return 0;
    const sorted = weightHistory.slice().sort((a, b) => a.timestampMs - b.timestampMs);
    const spanDays = (sorted[sorted.length - 1].timestampMs - sorted[0].timestampMs) / 86400000;
    if (spanDays < 13) return 0;
    const recentCutoff = sorted[sorted.length - 1].timestampMs - 7 * 86400000;
    const prevCutoff = recentCutoff - 7 * 86400000;
    const recent = sorted.filter((w) => w.timestampMs >= recentCutoff);
    const prev = sorted.filter((w) => w.timestampMs >= prevCutoff && w.timestampMs < recentCutoff);
    if (!recent.length || !prev.length) return 0;
    const recentAvg = recent.reduce((s, x) => s + x.weightKg, 0) / recent.length;
    const prevAvg = prev.reduce((s, x) => s + x.weightKg, 0) / prev.length;
    const obs = recentAvg - prevAvg;
    const div = obs - expectedWeeklyKg;
    const threshold = Math.max(0.15, Math.abs(expectedWeeklyKg) * 0.3);
    if (div > threshold) return -clamp(Math.round(div * 150), 50, 150);
    if (div < -threshold) return clamp(Math.round(Math.abs(div) * 150), 50, 150);
    return 0;
  }

  function calculateEnergyAndTargets(profile, recentExerciseKcal, weightHistory) {
    const p = validateProfile(profile);
    const { bmr: bmrRaw, formula } = calculateBmr(p);
    const bmrKcal = Math.round(bmrRaw);
    const tier = ACTIVITY_TIERS[p.activityTier] || ACTIVITY_TIERS.MODERATE;
    const baselineTdeeKcal = Math.round(bmrRaw * tier.pal);
    const additionalExercise = clamp(Math.round((recentExerciseKcal || 0) * 0.35), 0, 650);
    const effectiveTdeeKcal = baselineTdeeKcal + additionalExercise;
    const bmi = p.weightKg / Math.pow(p.heightCm / 100, 2);

    let defaultWeeklyPct = 0;
    if (p.goal === 'FAT_LOSS') {
      const bf = p.bodyFatPct !== null ? p.bodyFatPct : (bmi >= 30 ? 32 : bmi >= 25 ? 24 : 17);
      defaultWeeklyPct = bf >= 30 ? -0.85 : bf >= 22 ? -0.60 : -0.40;
    } else if (p.goal === 'MUSCLE_GAIN') {
      defaultWeeklyPct = p.experience === 'NOVICE' ? 0.35 : p.experience === 'INTERMEDIATE' ? 0.25 : 0.15;
    } else if (p.goal === 'RECOMPOSITION') {
      defaultWeeklyPct = (p.bodyFatPct !== null ? p.bodyFatPct : 20) > 20 ? -0.15 : 0;
    } else if (p.goal === 'STRENGTH') {
      defaultWeeklyPct = 0.12;
    }

    const weeklyPct = clamp(
      p.targetWeeklyChangePct !== null && p.targetWeeklyChangePct !== undefined ? Number(p.targetWeeklyChangePct) : defaultWeeklyPct,
      -1.0,
      0.5
    );
    const targetWeeklyChangeKg = p.weightKg * (weeklyPct / 100);
    const density = weeklyPct < 0 && (p.bodyFatPct || 20) < 15 ? 6800 : 7700;
    const rawGoalDeltaKcal = clamp(Math.round((targetWeeklyChangeKg * density) / 7), -850, 500);
    const emaFeedbackDeltaKcal = computeEmaAdjustment(weightHistory || [], targetWeeklyChangeKg);
    const safetyFloorKcal = Math.max(Math.round(bmrKcal * 0.85), p.sex === 'FEMALE' ? 1200 : 1500);

    let targetDailyKcal = effectiveTdeeKcal + rawGoalDeltaKcal + emaFeedbackDeltaKcal;
    let safetyFloorApplied = false;
    if (p.medicalFlags.includes('PREGNANCY_OR_LACTATION') || p.medicalFlags.includes('UNDER_18')) {
      if (targetDailyKcal < effectiveTdeeKcal) {
        targetDailyKcal = effectiveTdeeKcal;
        safetyFloorApplied = true;
      }
    } else if (bmi < 18.5 && targetDailyKcal < effectiveTdeeKcal) {
      targetDailyKcal = effectiveTdeeKcal;
      safetyFloorApplied = true;
    } else if (targetDailyKcal < safetyFloorKcal) {
      targetDailyKcal = safetyFloorKcal;
      safetyFloorApplied = true;
    }

    const explanationEn = `BMR (${bmrKcal} kcal) via ${formula} (${BMR_CITATIONS[formula]}). PAL ${tier.pal} = ${effectiveTdeeKcal} kcal TDEE. Goal delta ${rawGoalDeltaKcal >= 0 ? '+' : ''}${rawGoalDeltaKcal} kcal (${weeklyPct.toFixed(2)}% BW/wk)${emaFeedbackDeltaKcal ? `, EMA ${emaFeedbackDeltaKcal >= 0 ? '+' : ''}${emaFeedbackDeltaKcal} kcal` : ''}${safetyFloorApplied ? `; protected by ${safetyFloorKcal} kcal safety floor` : ''}.`;
    const explanationFa = `متابولیسم پایه (${bmrKcal} کالری) با روش ${formula}. کل مصرف روزانه ${effectiveTdeeKcal} کالری و تغییر هدف ${rawGoalDeltaKcal >= 0 ? '+' : ''}${rawGoalDeltaKcal} کالری (${weeklyPct.toFixed(2)}٪ وزن بدن/هفته)${safetyFloorApplied ? `؛ کف ایمنی ${safetyFloorKcal} کالری اعمال شد` : ''}.`;

    return {
      bmrKcal,
      formulaUsed: formula,
      formulaCitation: BMR_CITATIONS[formula],
      baselineTdeeKcal,
      effectiveTdeeKcal,
      rawGoalDeltaKcal,
      emaFeedbackDeltaKcal,
      targetDailyKcal,
      targetWeeklyChangeKg,
      safetyFloorKcal,
      safetyFloorApplied,
      bmi: Number(bmi.toFixed(1)),
      explanationEn,
      explanationFa
    };
  }

  function calculateMacroTargets(profile, targetKcal, opts) {
    const p = validateProfile(profile);
    const o = opts || {};
    const lbmKg = p.bodyFatPct !== null ? p.weightKg * (1 - p.bodyFatPct / 100) : p.weightKg * 0.8;
    const defaultPerKg = p.goal === 'FAT_LOSS' ? 2.1 : (p.goal === 'ENDURANCE' ? 1.6 : p.goal === 'MAINTENANCE' ? 1.4 : 1.85);
    const protPerKg = o.proteinPerKg || defaultPerKg;
    const minProt = Math.round(p.weightKg * 1.2);
    const ffmProt = p.goal === 'FAT_LOSS' ? Math.round(lbmKg * 2.4) : 0;
    const proteinG = Math.min(
      Math.round((targetKcal * 0.4) / 4),
      Math.max(minProt, Math.round(p.weightKg * protPerKg), ffmProt)
    );
    const minFatG = Math.max(Math.round(p.weightKg * 0.6), Math.round((targetKcal * 0.2) / 9));
    const proteinKcal = proteinG * 4;

    let carbsG, totalFatG;
    if (o.maxCarbGrams !== null && o.maxCarbGrams !== undefined) {
      carbsG = Math.min(o.maxCarbGrams, Math.max(15, Math.floor((targetKcal - proteinKcal - minFatG * 9) / 4)));
      totalFatG = Math.max(minFatG, Math.round((targetKcal - proteinKcal - carbsG * 4) / 9));
    } else if (o.carbRatio && o.fatRatio) {
      totalFatG = Math.max(minFatG, Math.round((targetKcal * o.fatRatio) / 9));
      carbsG = Math.max(Math.min(130, Math.round((targetKcal * o.carbRatio) / 4)), Math.round((targetKcal - proteinKcal - totalFatG * 9) / 4));
    } else {
      const fatKcal = Math.max(minFatG * 9, Math.round(targetKcal * 0.27));
      totalFatG = Math.round(fatKcal / 9);
      carbsG = Math.max(80, Math.round((targetKcal - proteinKcal - totalFatG * 9) / 4));
    }

    const maxSaturatedFatG = Math.round((targetKcal * 0.09) / 9);
    const unsaturatedFatG = Math.max(0, totalFatG - maxSaturatedFatG);
    const fiberG = clamp(Math.round((targetKcal / 1000) * 14), 22, 52);
    const waterMl = clamp(Math.round(p.weightKg * 35 + 350), 1800, 5000);

    return {
      proteinG,
      carbsG,
      totalFatG,
      maxSaturatedFatG,
      unsaturatedFatG,
      fiberG,
      waterMl
    };
  }

  function calculateMicronutrientTargets(profile) {
    const p = validateProfile(profile);
    const male = p.sex === 'MALE';
    const over50 = p.ageYears > 50;
    const over70 = p.ageYears > 70;
    return [
      { id: 'vitA', nameEn: 'Vitamin A', nameFa: 'ویتامین A', unit: 'µg', target: male ? 900 : 700, ul: 3000 },
      { id: 'vitC', nameEn: 'Vitamin C', nameFa: 'ویتامین C', unit: 'mg', target: male ? 90 : 75, ul: 2000 },
      { id: 'vitD', nameEn: 'Vitamin D', nameFa: 'ویتامین D', unit: 'µg', target: over70 ? 20 : 15, ul: 100 },
      { id: 'vitE', nameEn: 'Vitamin E', nameFa: 'ویتامین E', unit: 'mg', target: 15, ul: 1000 },
      { id: 'vitK', nameEn: 'Vitamin K', nameFa: 'ویتامین K', unit: 'µg', target: male ? 120 : 90, ul: null },
      { id: 'folate', nameEn: 'Folate (B9)', nameFa: 'فولات (B9)', unit: 'µg', target: 400, ul: 1000 },
      { id: 'vitB12', nameEn: 'Vitamin B12', nameFa: 'ویتامین B12', unit: 'µg', target: 2.4, ul: null },
      { id: 'calcium', nameEn: 'Calcium', nameFa: 'کلسیم', unit: 'mg', target: (!male && over50) || over70 ? 1200 : 1000, ul: 2500 },
      { id: 'magnesium', nameEn: 'Magnesium', nameFa: 'منیزیم', unit: 'mg', target: male ? 420 : 320, ul: null },
      { id: 'potassium', nameEn: 'Potassium', nameFa: 'پتاسیم', unit: 'mg', target: male ? 3400 : 2600, ul: null },
      { id: 'sodium', nameEn: 'Sodium (Limit)', nameFa: 'سدیم (سقف)', unit: 'mg', target: 1500, ul: 2300 },
      { id: 'iron', nameEn: 'Iron', nameFa: 'آهن', unit: 'mg', target: !male && !over50 ? 18 : 8, ul: 45 },
      { id: 'zinc', nameEn: 'Zinc', nameFa: 'زینک (روی)', unit: 'mg', target: male ? 11 : 8, ul: 40 }
    ];
  }

  const PROTOCOLS = [
    {
      id: 'MEDITERRANEAN',
      selectable: true,
      titleEn: 'Mediterranean Diet',
      titleFa: 'رژیم مدیترانه‌ای',
      objectiveEn: 'Cardiometabolic health, sustainable composition, and anti-inflammatory nutrient density.',
      objectiveFa: 'سلامت قلبی‌متابولیک، ترکیب بدنی پایدار و دریافت بالای ریزمغذی‌های ضدالتهاب.',
      macroRuleEn: 'Protein 1.7 g/kg · Carbs ~45% whole grains/legumes · Fat ~30% olive oil, nuts & fish.',
      macroRuleFa: 'پروتئین ۱.۷ گرم/کیلوگرم · کربوهیدرات ۴۵٪ کامل · چربی ۳۰٪ عمدتاً غیرکشباع (زیتون، ماهی، مغزها).',
      mealTimingEn: '3 balanced meals + 1 optional snack.',
      mealTimingFa: '۳ وعده اصلی + ۱ میان‌وعده اختیاری.',
      proteinPerKg: 1.7, carbRatio: 0.45, fatRatio: 0.30, maxCarbGrams: null
    },
    {
      id: 'BALANCED_PERFORMANCE',
      selectable: true,
      titleEn: 'Balanced Athletic',
      titleFa: 'تغذیه متعادل ورزشی',
      objectiveEn: 'Maximize strength, hypertrophy, and training recovery with peri-workout carbs & protein.',
      objectiveFa: 'بیشینه‌سازی قدرت، عضله‌سازی و ریکاوری تمرینی با توزیع بهینه پیرامون تمرین.',
      macroRuleEn: 'Protein 2.0 g/kg (ISSN) · Fat 25% · Carbs 48% for glycogen.',
      macroRuleFa: 'پروتئین ۲ گرم/کیلوگرم (ISSN) · چربی ۲۵٪ · مابقی کربوهیدرات.',
      mealTimingEn: '3-4 protein-rich feedings spaced 3-5h apart.',
      mealTimingFa: '۳ تا ۴ وعده پروتئینی با فاصله ۳ تا ۵ ساعت.',
      proteinPerKg: 2.0, carbRatio: 0.48, fatRatio: 0.25, maxCarbGrams: null
    },
    {
      id: 'INTERMITTENT_FASTING',
      selectable: true,
      titleEn: 'Intermittent Fasting (16:8)',
      titleFa: 'روزه‌داری متناوب (۱۶:۸)',
      objectiveEn: 'Time-restricted eating window (16:8) as an appetite & adherence structure.',
      objectiveFa: 'محدودسازی پنجره زمانی غذا خوردن (۱۶:۸) برای کنترل اشتها و کالری.',
      macroRuleEn: 'Protein 1.9 g/kg over 2-3 meals in 8h window; calorie-matched fat loss.',
      macroRuleFa: 'پروتئین ۱.۹ گرم/کیلوگرم در پنجره ۸ ساعته؛ آبرسانی در ساعات ناشتایی.',
      mealTimingEn: '8-hour window (e.g., 12:00–20:00).',
      mealTimingFa: 'پنجره ۸ ساعته (مثلاً ۱۲ تا ۲۰).',
      proteinPerKg: 1.9, carbRatio: 0.42, fatRatio: 0.30, maxCarbGrams: null
    },
    {
      id: 'CARB_CYCLING',
      selectable: true,
      titleEn: 'Carb Cycling',
      titleFa: 'چرخه کربوهیدرات',
      objectiveEn: 'Align high-carb intake with heavy lifting days and reduce carbs on rest days.',
      objectiveFa: 'تطبیق کربوهیدرات با روزهای تمرین سنگین و کاهش آن در روزهای استراحت.',
      macroRuleEn: 'Protein constant 2.0 g/kg · High days +15% carbs, rest days -15%.',
      macroRuleFa: 'پروتئین ثابت ۲ گرم/کیلوگرم · کربوهیدرات متغیر بین روزهای تمرین و استراحت.',
      mealTimingEn: 'Concentrate carbs 2h pre/post heavy sessions.',
      mealTimingFa: 'تمرکز کربوهیدرات پیش و پس از تمرینات سنگین.',
      proteinPerKg: 2.0, carbRatio: 0.45, fatRatio: 0.25, maxCarbGrams: null
    },
    {
      id: 'ATKINS',
      selectable: true,
      titleEn: 'Atkins (Phased Low-Carb)',
      titleFa: 'اتکینز (کم‌کربوهیدرات مرحله‌ای)',
      objectiveEn: 'Phased carbohydrate reduction with progressive fiber-rich carb reintroduction.',
      objectiveFa: 'کاهش مرحله‌ای کربوهیدرات و بازگرداندن تدریجی کربوهیدرات‌های پرفیبر.',
      macroRuleEn: 'Carbs <= 50g early phase · Protein 1.8 g/kg · Unsaturated fats + greens.',
      macroRuleFa: 'کربوهیدرات <=۵۰ گرم · پروتئین ۱.۸ گرم/کیلوگرم · چربی سالم و سبزیجات.',
      mealTimingEn: '3 structured low-glycemic meals + electrolytes.',
      mealTimingFa: '۳ وعده منظم همراه تامین الکترولیت‌ها.',
      proteinPerKg: 1.8, carbRatio: null, fatRatio: null, maxCarbGrams: 50
    },
    {
      id: 'KETOGENIC',
      selectable: true,
      titleEn: 'Ketogenic Diet',
      titleFa: 'رژیم کتوژنیک',
      objectiveEn: 'Nutritional ketosis (<=35g net carbs) for screened adults preferring very low-carb.',
      objectiveFa: 'کتوز تغذیه‌ای (<=۳۵ گرم کربوهیدرات) برای افراد بدون منع پزشکی.',
      macroRuleEn: 'Carbs <= 35g · Protein 1.7 g/kg · Fat ~65-75%.',
      macroRuleFa: 'کربوهیدرات <=۳۵ گرم · پروتئین ۱.۷ گرم/کیلوگرم · چربی ~۶۵-۷۵٪.',
      mealTimingEn: '3 meals with sodium/potassium/magnesium support.',
      mealTimingFa: '۳ وعده با پایش سدیم، پتاسیم و منیزیم.',
      proteinPerKg: 1.7, carbRatio: null, fatRatio: null, maxCarbGrams: 35
    },
    {
      id: 'YO_YO_DIETING',
      selectable: false,
      titleEn: 'Yo-Yo Dieting (Weight Cycling Risk)',
      titleFa: 'رژیم یویویی (خطر نوسان وزن)',
      objectiveEn: 'RISK ADVISORY ONLY: Repeated crash deficits cause muscle loss, metabolic adaptation, and rebound weight gain.',
      objectiveFa: 'هشدار علمی (غیرقابل انتخاب): رژیم‌های شوک متوالی باعث از دست رفتن عضله و بازگشت سریع وزن می‌شوند.',
      macroRuleEn: 'Unsafe crash deficits (>35% below TDEE) and low protein (<1.0 g/kg).',
      macroRuleFa: 'کسری شدید ناایمن (>۳۵٪) و کمبود پروتئین و ریزمغذی.',
      mealTimingEn: 'Erratic starve-binge swings — strictly discouraged.',
      mealTimingFa: 'نوسان ناپایدار گرسنگی-پرخوری — اکیداً غیرمجاز.',
      proteinPerKg: 1.4, carbRatio: 0.45, fatRatio: 0.30, maxCarbGrams: null
    }
  ];

  function evaluateProtocols(profile, targetKcal) {
    const p = validateProfile(profile);
    const flags = new Set(p.medicalFlags);
    const bmi = p.weightKg / Math.pow(p.heightCm / 100, 2);

    return PROTOCOLS.map((spec) => {
      let status = 'ELIGIBLE_WITH_CAUTION';
      let fitScore = 70;
      const reasonsEn = [];
      const reasonsFa = [];

      if (spec.id === 'YO_YO_DIETING') {
        status = 'EDUCATIONAL_WARNING';
        fitScore = 0;
        reasonsEn.push('Weight cycling harms body composition and mental adherence. Use sustainable deficits instead.');
        reasonsFa.push('رژیم یویویی به عضلات و متابولیسم آسیب می‌زند و توصیه نمی‌شود.');
      } else if (spec.id === 'KETOGENIC' || spec.id === 'ATKINS') {
        if (flags.has('DIABETES_MEDICATION') || flags.has('PREGNANCY_OR_LACTATION') || flags.has('UNDER_18') || flags.has('EATING_DISORDER_HISTORY')) {
          status = 'CONTRAINDICATED';
          fitScore = 10;
          reasonsEn.push('Blocked due to medical safety contraindication (diabetes SGLT-2 / pregnancy / minor / ED history).');
          reasonsFa.push('به دلیل منع پزشکی (دیابت دارویی / بارداری / سن زیر ۱۸ سال / سابقه اختلال خوردن) مجاز نیست.');
        } else if (p.goal === 'MUSCLE_GAIN' || p.goal === 'STRENGTH' || p.goal === 'ENDURANCE') {
          status = 'ELIGIBLE_WITH_CAUTION';
          fitScore = 48;
          reasonsEn.push('Very low carbs can blunt high-intensity glycolytic performance.');
          reasonsFa.push('کربوهیدرات بسیار پایین ممکن است توان تمرینات پرفشار را کاهش دهد.');
        } else {
          status = 'ELIGIBLE_WITH_CAUTION';
          fitScore = 74;
          reasonsEn.push('Suitable if screened; monitor electrolytes, fiber, and LDL.');
          reasonsFa.push('در صورت ترجیح شخصی مجاز است؛ الکترولیت و فیبر را پایش کنید.');
        }
      } else if (spec.id === 'INTERMITTENT_FASTING') {
        if (flags.has('EATING_DISORDER_HISTORY') || flags.has('PREGNANCY_OR_LACTATION') || flags.has('UNDER_18') || flags.has('DIABETES_MEDICATION') || bmi < 18.5) {
          status = 'CONTRAINDICATED';
          fitScore = 12;
          reasonsEn.push('Contraindicated for ED history, pregnancy, minors, diabetes medication, or BMI < 18.5.');
          reasonsFa.push('برای سابقه اختلال خوردن، بارداری، زیر ۱۸ سال، دیابت دارویی یا کمبود وزن ممنوع است.');
        } else {
          status = p.goal === 'FAT_LOSS' || p.goal === 'MAINTENANCE' ? 'RECOMMENDED' : 'ELIGIBLE_WITH_CAUTION';
          fitScore = p.goal === 'FAT_LOSS' ? 85 : 72;
          reasonsEn.push('Effective calorie-adherence tool; split protein across 2-3 window feedings.');
          reasonsFa.push('ابزار مؤثر برای کنترل اشتها و پایبندی؛ پروتئین را در ۲ تا ۳ وعده تقسیم کنید.');
        }
      } else if (spec.id === 'CARB_CYCLING') {
        if (flags.has('EATING_DISORDER_HISTORY') || p.experience === 'NOVICE') {
          status = 'ELIGIBLE_WITH_CAUTION';
          fitScore = 50;
          reasonsEn.push('Complex for beginners; establish consistent protein & daily calories first.');
          reasonsFa.push('برای مبتدی‌ها پیچیده است؛ ابتدا ثبات پایه را بسازید.');
        } else {
          status = 'RECOMMENDED';
          fitScore = 88;
          reasonsEn.push('Matches your training experience and supports heavy training days.');
          reasonsFa.push('متناسب با سطح تمرین شما برای حفظ انرژی در روزهای سنگین.');
        }
      } else if (spec.id === 'MEDITERRANEAN') {
        status = 'RECOMMENDED';
        fitScore = 92;
        reasonsEn.push('Highest long-term sustainability and cardiometabolic safety across goals.');
        reasonsFa.push('پایدارترین و ایمن‌ترین الگوی غذایی با قوی‌ترین پشتوانه علمی.');
      } else {
        status = 'RECOMMENDED';
        fitScore = p.goal === 'MUSCLE_GAIN' || p.goal === 'STRENGTH' || p.goal === 'RECOMPOSITION' ? 94 : 88;
        reasonsEn.push('Optimal protein and glycogen fueling for strength and physique progress.');
        reasonsFa.push('بهترین توزیع پروتئین و انرژی برای عضله‌سازی و عملکرد ورزشی.');
      }

      const macroPreview = calculateMacroTargets(p, targetKcal, spec);
      return { spec, status, fitScore, reasonsEn, reasonsFa, macroPreview };
    }).sort((a, b) => b.fitScore - a.fitScore);
  }

  function nutrientsForFood(food, grams, state) {
    if (!food || grams <= 0) return { calories: 0, proteinG: 0, carbsG: 0, fiberG: 0, totalFatG: 0, saturatedFatG: 0, unsaturatedFatG: 0 };
    const useState = state || food.defaultState;
    const yf = food.rawToCookedYieldFactor || 1;
    let eqGrams = grams;
    if (useState !== food.defaultState) {
      if (food.defaultState === 'COOKED' && useState === 'RAW') eqGrams = grams * yf;
      else if (food.defaultState === 'RAW' && useState === 'COOKED') eqGrams = grams / Math.max(0.1, yf);
    }
    const factor = eqGrams / 100;
    const res = {};
    Object.keys(food.per100g || {}).forEach((k) => {
      res[k] = Number(((food.per100g[k] || 0) * factor).toFixed(2));
    });
    res.calories = res.calories || 0;
    res.proteinG = res.proteinG || 0;
    res.carbsG = res.carbsG || 0;
    res.totalFatG = res.totalFatG || 0;
    res.fiberG = res.fiberG || 0;
    return res;
  }

  function calculateRecipeNutrition(ingredients, servings) {
    const safeServings = Math.max(1, Number(servings) || 1);
    const totalNutrients = {};
    let totalGrams = 0;
    (ingredients || []).forEach((ing) => {
      totalGrams += Number(ing.grams) || 0;
      const n = nutrientsForFood(ing.food, Number(ing.grams) || 0, ing.state);
      Object.keys(n).forEach((k) => {
        totalNutrients[k] = (totalNutrients[k] || 0) + (n[k] || 0);
      });
    });
    const perServing = {};
    Object.keys(totalNutrients).forEach((k) => {
      perServing[k] = Number((totalNutrients[k] / safeServings).toFixed(2));
    });
    return { totalGrams, totalNutrients, perServingNutrients: perServing, servingsCount: safeServings };
  }

  const FITNESS_TESTS = [
    { type: 'RESTING_HR', cat: 'STATIC', titleEn: 'Resting Heart Rate', titleFa: 'ضربان قلب استراحت', unit: 'bpm' },
    { type: 'WAIST_TO_HEIGHT', cat: 'STATIC', titleEn: 'Waist Circumference', titleFa: 'دور کمر', unit: 'cm' },
    { type: 'PUSH_UPS_MAX', cat: 'ENDURANCE', titleEn: 'Push-Up Max Reps', titleFa: 'حداکثر شنا سوئدی', unit: 'reps' },
    { type: 'PRONE_PLANK_SEC', cat: 'ENDURANCE', titleEn: 'Forearm Plank Hold', titleFa: 'زمان پلانک', unit: 'sec' },
    { type: 'SIT_AND_REACH_CM', cat: 'MOBILITY', titleEn: 'Sit-and-Reach', titleFa: 'انعطاف نشسته', unit: 'cm' },
    { type: 'OVERHEAD_SQUAT_SCREEN', cat: 'MOBILITY', titleEn: 'Overhead Squat Screen (1-3)', titleFa: 'اسکرین اسکوات (۱-۳)', unit: 'score' },
    { type: 'SHOULDER_MOBILITY_SCREEN', cat: 'MOBILITY', titleEn: 'Shoulder Mobility (1-3)', titleFa: 'موبیلیتی شانه (۱-۳)', unit: 'score' },
    { type: 'UPPER_PUSH_EST_1RM', cat: 'STRENGTH', titleEn: 'Bench / Push Est. 1RM', titleFa: 'یک تکرار بیشینه پرس', unit: 'kg' },
    { type: 'LOWER_SQUAT_EST_1RM', cat: 'STRENGTH', titleEn: 'Squat Est. 1RM', titleFa: 'یک تکرار بیشینه اسکوات', unit: 'kg' },
    { type: 'COOPER_12MIN_METERS', cat: 'CARDIO', titleEn: 'Cooper 12-Min Distance', titleFa: 'تست ۱۲ دقیقه کوپر', unit: 'm' }
  ];

  function evaluateFitnessTest(type, val, profile) {
    const p = validateProfile(profile);
    const v = Number(val) || 0;
    let tier = 'GOOD';
    let derivedLabelEn = String(v);
    let impEn = 'Solid baseline.';
    let impFa = 'وضعیت پایه مناسب.';

    if (type === 'RESTING_HR') {
      tier = v <= 54 ? 'SUPERIOR' : v <= 62 ? 'EXCELLENT' : v <= 70 ? 'GOOD' : v <= 80 ? 'FAIR' : 'NEEDS_WORK';
      derivedLabelEn = `${Math.round(v)} bpm`;
      impEn = v > 80 ? 'Prioritize Zone 2 aerobic base & sleep recovery.' : 'Healthy resting cardiac tone.';
      impFa = v > 80 ? 'تمرین هوازی منطقه ۲ و ریکاوری را در اولویت قرار دهید.' : 'ضربان استراحت در محدوده مطلوب است.';
    } else if (type === 'WAIST_TO_HEIGHT') {
      const r = v / p.heightCm;
      tier = r < 0.43 ? 'GOOD' : r <= 0.49 ? 'EXCELLENT' : r <= 0.53 ? 'FAIR' : 'NEEDS_WORK';
      derivedLabelEn = `WHtR ${r.toFixed(2)}`;
      impEn = r > 0.50 ? 'WHtR > 0.50 suggests gentle fat-loss focus + Zone 2.' : 'Low cardiometabolic central risk.';
      impFa = r > 0.50 ? 'نسبت بالای ۰.۵ است؛ هوازی ملایم و کسری تدریجی پیشنهاد می‌شود.' : 'شاخص دور کمر در محدوده سالم است.';
    } else if (type === 'PUSH_UPS_MAX') {
      const adj = v + (p.ageYears >= 40 ? 5 : 0);
      tier = p.sex === 'MALE'
        ? (adj >= 36 ? 'SUPERIOR' : adj >= 28 ? 'EXCELLENT' : adj >= 20 ? 'GOOD' : adj >= 12 ? 'FAIR' : 'NEEDS_WORK')
        : (adj >= 30 ? 'SUPERIOR' : adj >= 22 ? 'EXCELLENT' : adj >= 15 ? 'GOOD' : adj >= 8 ? 'FAIR' : 'NEEDS_WORK');
      derivedLabelEn = `${Math.round(v)} reps`;
      impEn = tier === 'NEEDS_WORK' ? 'Start horizontal push with incline/knee variations in 10-15 rep range.' : 'Upper-body push endurance supports standard pressing.';
      impFa = tier === 'NEEDS_WORK' ? 'شنای شیبدار در بازه ۱۰ تا ۱۵ تکرار پیشنهاد می‌شود.' : 'استقامت بالاتنه در وضعیت مناسب است.';
    } else if (type === 'PRONE_PLANK_SEC') {
      tier = v >= 150 ? 'SUPERIOR' : v >= 90 ? 'EXCELLENT' : v >= 60 ? 'GOOD' : v >= 35 ? 'FAIR' : 'NEEDS_WORK';
      derivedLabelEn = `${Math.round(v)} sec`;
      impEn = tier === 'NEEDS_WORK' ? 'Add dead-bug & Pallof press anti-extension core prep.' : 'Trunk stiffness adequate for barbell bracing.';
      impFa = tier === 'NEEDS_WORK' ? 'تمرینات ددباگ و ثبات مرکزی اضافه شد.' : 'پایداری مرکزی برای حرکات ایستاده مناسب است.';
    } else if (type === 'OVERHEAD_SQUAT_SCREEN' || type === 'SHOULDER_MOBILITY_SCREEN') {
      tier = v >= 3 ? 'EXCELLENT' : v >= 2 ? 'GOOD' : 'NEEDS_WORK';
      derivedLabelEn = `${Math.round(v)}/3`;
      impEn = v < 2 ? 'Substitutes high-restriction movements with goblet/landmine variants + mobility warmups.' : 'Full joint clearance for compound lifts.';
      impFa = v < 2 ? 'جایگزینی حرکات ایمن‌تر و افزودن گرم‌کردن موبیلیتی فعال شد.' : 'دامنه حرکتی کامل برای حرکات ترکیبی برقرار است.';
    } else if (type === 'COOPER_12MIN_METERS') {
      const vo2 = Math.max(15, (v - 504.9) / 44.73);
      tier = vo2 >= 50 ? 'SUPERIOR' : vo2 >= 43 ? 'EXCELLENT' : vo2 >= 36 ? 'GOOD' : vo2 >= 30 ? 'FAIR' : 'NEEDS_WORK';
      derivedLabelEn = `VO2max ${vo2.toFixed(1)} ml/kg/min`;
      impEn = vo2 < 36 ? 'Add 2-3x/wk Zone 2 cardio (25-35 min) to build work capacity.' : 'Strong aerobic capacity.';
      impFa = vo2 < 36 ? 'هفته‌ای ۲ تا ۳ جلسه هوازی منطقه ۲ اضافه شد.' : 'ظرفیت هوازی در سطح خوبی است.';
    } else {
      const ratio = v / p.weightKg;
      tier = ratio >= 1.6 ? 'SUPERIOR' : ratio >= 1.25 ? 'EXCELLENT' : ratio >= 0.9 ? 'GOOD' : ratio >= 0.6 ? 'FAIR' : 'NEEDS_WORK';
      derivedLabelEn = `${v.toFixed(1)} kg (${ratio.toFixed(2)}x BW)`;
      impEn = 'Guides individualized load starting points and rep-range periodization.';
      impFa = 'مبنای تعیین وزنه شروع و مدل پیشرفت هفتگی شماست.';
    }
    return { type, rawValue: v, tier, derivedLabelEn, implicationEn: impEn, implicationFa: impFa };
  }

  function buildTrainingPlan(profile, assessments, weeklyDays) {
    const p = validateProfile(profile);
    const days = clamp(Number(weeklyDays) || 4, 2, 6);
    const periodization = p.experience === 'NOVICE'
      ? { en: 'Linear Progression', fa: 'پیشرفت خطی (مبتدی)' }
      : p.experience === 'INTERMEDIATE'
        ? { en: 'Daily Undulating (DUP)', fa: 'موجی روزانه (DUP)' }
        : { en: 'Block / Undulating Periodization', fa: 'بلوکی - موجی (پیشرفته)' };

    const weeklySets = p.experience === 'NOVICE' ? '8–12' : p.experience === 'INTERMEDIATE' ? '12–16' : '15–20';
    const poorSquat = (assessments || []).some((a) => a.type === 'OVERHEAD_SQUAT_SCREEN' && a.rawValue < 2);
    const poorShoulder = (assessments || []).some((a) => a.type === 'SHOULDER_MOBILITY_SCREEN' && a.rawValue < 2);
    const adaptationsEn = [];
    const adaptationsFa = [];
    if (poorSquat) {
      adaptationsEn.push('Goblet / Box Squat selected with ankle mobility drills (Squat screen < 2).');
      adaptationsFa.push('انتخاب اسکوات گابلت همراه با تمرین موبیلیتی مچ پا.');
    }
    if (poorShoulder) {
      adaptationsEn.push('Landmine & neutral-grip pressing prioritized (Shoulder screen < 2).');
      adaptationsFa.push('جایگزینی پرس لندماین و دست‌خنثی برای ایمنی شانه.');
    }
    if (!adaptationsEn.length) {
      adaptationsEn.push('Full compound exercise library unlocked based on profile & assessments.');
      adaptationsFa.push('تمامی الگوهای حرکتی پایه و ترکیبی بر اساس ارزیابی شما فعال هستند.');
    }

    const templates = [
      { focusEn: 'Upper Strength / Pull Focus', focusFa: 'بالاتنه قدرتی / تمرکز کششی', repRange: '5–8', rpe: 'RPE 8', slugs: ['pull-up', 'barbell-bent-over-row', poorShoulder ? 'dumbbell-incline-bench-press' : 'barbell-bench-press', 'face-pull', 'barbell-curl'] },
      { focusEn: 'Lower Power & Hinge', focusFa: 'پایین‌تنه قدرتی و هینج', repRange: '6–8', rpe: 'RPE 8', slugs: [poorSquat ? 'bulgarian-split-squat' : 'squat', 'romanian-deadlift', 'leg-curl', 'standing-calf-raise', 'plank'] },
      { focusEn: 'Upper Hypertrophy / Push', focusFa: 'بالاتنه هایپرتروفی / هُل‌دادن', repRange: '8–12', rpe: 'RPE 8–9', slugs: ['dumbbell-incline-bench-press', 'lat-pulldown', 'lateral-raise', 'seated-row', 'tricep-pushdown'] },
      { focusEn: 'Posterior Chain & Conditioning', focusFa: 'زنجیره پشتی و آمادگی جسمانی', repRange: '10–15', rpe: 'RPE 7–8', slugs: ['hip-thrust', 'bulgarian-split-squat', 'hammer-curl', 'dead-bug', 'cycling'] }
    ];
    const schedule = Array.from({ length: days }, (_, idx) => Object.assign({ dayNumber: idx + 1 }, templates[idx % templates.length]));
    return { periodization, daysPerWeek: days, weeklySets, adaptationsEn, adaptationsFa, schedule };
  }

  return {
    ACTIVITY_TIERS,
    GOALS,
    FITNESS_TESTS,
    PROTOCOLS,
    validateProfile,
    selectBmrFormula,
    calculateBmr,
    calculateEnergyAndTargets,
    calculateMacroTargets,
    calculateMicronutrientTargets,
    evaluateProtocols,
    nutrientsForFood,
    calculateRecipeNutrition,
    evaluateFitnessTest,
    buildTrainingPlan
  };
}));
