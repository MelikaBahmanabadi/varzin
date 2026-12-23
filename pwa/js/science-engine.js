(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.VarzinScience = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const REGISTRY_VERSION = '2025.1-DRI-ACSM-ISSN';

  const ACTIVITY_TIERS = {
    SEDENTARY: { pal: 1.2, labelEn: 'Sedentary (desk / minimal)', labelFa: 'کم‌تحرک (پشت‌میزنشین)' },
    LIGHT: { pal: 1.375, labelEn: 'Light (1-3 days/wk)', labelFa: 'فعالیت سبک (۱ تا ۳ روز)' },
    MODERATE: { pal: 1.55, labelEn: 'Moderate (3-5 days/wk)', labelFa: 'فعالیت متوسط (۳ تا ۵ روز)' },
    VERY_ACTIVE: { pal: 1.725, labelEn: 'Very Active (6-7 days/wk)', labelFa: 'بسیار فعال (۶ تا ۷ روز)' },
    ATHLETE: { pal: 1.9, labelEn: 'Athlete / 2x daily', labelFa: 'ورزشکار / دو نوبت تمرین' }
  };

  const GOALS = {
    FAT_LOSS: { labelEn: 'Fat Loss', labelFa: 'کاهش چربی' },
    MUSCLE_GAIN: { labelEn: 'Muscle Gain', labelFa: 'عضله‌سازی' },
    RECOMPOSITION: { labelEn: 'Body Recomposition', labelFa: 'بهبود ترکیب بدنی' },
    STRENGTH: { labelEn: 'Max Strength', labelFa: 'افزایش قدرت' },
    ENDURANCE: { labelEn: 'Endurance / Cardio', labelFa: 'استقامت و آمادگی هوازی' },
    MAINTENANCE: { labelEn: 'Maintenance / Health', labelFa: 'تثبیت وزن و سلامت' }
  };

  const EXPERIENCES = {
    NOVICE: { labelEn: 'Novice (<6 mo)', labelFa: 'مبتدی (کمتر از ۶ ماه)', minDays: 2, maxDays: 4 },
    INTERMEDIATE: { labelEn: 'Intermediate (6-24 mo)', labelFa: 'متوسط (۶ تا ۲۴ ماه)', minDays: 3, maxDays: 5 },
    ADVANCED: { labelEn: 'Advanced (2+ yrs)', labelFa: 'پیشرفته (بیش از ۲ سال)', minDays: 4, maxDays: 6 }
  };

  const MEDICAL_FLAGS = [
    { id: 'PREGNANCY_OR_LACTATION', labelEn: 'Pregnancy or Breastfeeding', labelFa: 'بارداری یا شیردهی' },
    { id: 'DIABETES_MEDICATION', labelEn: 'Diabetes on Insulin / SGLT-2', labelFa: 'دیابت (انسولین یا SGLT-2)' },
    { id: 'HYPERTENSION_OR_CVD', labelEn: 'Cardiovascular / High BP', labelFa: 'بیماری قلبی یا فشار خون بالا' },
    { id: 'RENAL_OR_HEPATIC_DISEASE', labelEn: 'Kidney / Liver Condition', labelFa: 'بیماری کلیوی یا کبدی' },
    { id: 'EATING_DISORDER_HISTORY', labelEn: 'Eating Disorder History', labelFa: 'سابقه اختلال خوردن' },
    { id: 'JOINT_PAIN_BACK_KNEE_SHOULDER', labelEn: 'Joint Pain (Back/Knee/Shoulder)', labelFa: 'درد مفاصل (کمر/زانو/شانه)' },
    { id: 'UNDER_18', labelEn: 'Under 18 Years Old', labelFa: 'سن زیر ۱۸ سال' }
  ];

  const BMR_FORMULAS = {
    MIFFLIN_ST_JEOR: {
      id: 'BMR_MIFFLIN_1990',
      labelEn: 'Mifflin-St Jeor (1990)',
      labelFa: 'میفلین-سنت جئور',
      citation: 'Mifflin MD et al., Am J Clin Nutr. 1990;51(2):241-247 (AND standard)',
      uncertaintyEn: 'Predicts resting energy expenditure within ±10% of indirect calorimetry in most adults.',
      uncertaintyFa: 'متابولیسم پایه را در بیشتر بزرگسالان با دقت حدود ±۱۰٪ برآورد می‌کند.'
    },
    KATCH_MCARDLE: {
      id: 'BMR_KATCH_1996',
      labelEn: 'Katch-McArdle (FFM)',
      labelFa: 'کچ-مک‌اردل (توده بدون چربی)',
      citation: 'McArdle WD, Katch FI, Katch VL. Exercise Physiology (1996): 370 + 21.6 * FFM',
      uncertaintyEn: 'Depends on accurate body-fat %; preferred over weight-only equations when BF% is known.',
      uncertaintyFa: 'وابسته به دقت درصد چربی بدن است و هنگام دانستن درصد چربی دقیق‌تر است.'
    },
    CUNNINGHAM: {
      id: 'BMR_CUNNINGHAM_1980',
      labelEn: 'Cunningham (Athletes)',
      labelFa: 'کانینگهام (ورزشکاران)',
      citation: 'Cunningham JJ, Am J Clin Nutr. 1980;33(11):2372-2374 & ISSN Position Stand',
      uncertaintyEn: 'Validated in resistance-trained and athletic cohorts with higher metabolically active lean mass.',
      uncertaintyFa: 'در ورزشکاران و افراد دارای توده عضلانی بالا اعتبارسنجی شده است.'
    }
  };

  const CITATION_WHO_SAT_FAT = 'WHO Guidelines on Saturated Fatty Acid Intake (2023): <10% of total energy';
  const CITATION_DRI_MACROS = 'National Academies (DRI): AMDR & Fiber 14 g/1,000 kcal';
  const CITATION_ISSN_PROTEIN = 'Jäger R et al., ISSN Position Stand: Protein and Exercise, JISSN 2017;14:20';
  const CITATION_ISSN_DIETS = 'Aragon AA et al., ISSN Position Stand: Diets and Body Composition, JISSN 2017;14:16';
  const CITATION_ACSM_PROGRESSION = 'ACSM Position Stand: Progression Models in Resistance Training (2009)';

  // Full 21 DRI Micronutrients matching ScientificReferenceRegistry.kt
  const DRI_MICRONUTRIENTS = [
    // Vitamins (12)
    { key: 'vitaminAUg', id: 'vitA', nameEn: 'Vitamin A', nameFa: 'ویتامین A', category: 'VITAMIN', unit: 'µg RAE', m19: 900, m51: 900, f19: 700, f51: 700, ul: 3000 },
    { key: 'vitaminCMg', id: 'vitC', nameEn: 'Vitamin C', nameFa: 'ویتامین C', category: 'VITAMIN', unit: 'mg', m19: 90, m51: 90, f19: 75, f51: 75, ul: 2000 },
    { key: 'vitaminDUg', id: 'vitD', nameEn: 'Vitamin D', nameFa: 'ویتامین D', category: 'VITAMIN', unit: 'µg', m19: 15, m51: 15, f19: 15, f51: 15, ul: 100 },
    { key: 'vitaminEMg', id: 'vitE', nameEn: 'Vitamin E', nameFa: 'ویتامین E', category: 'VITAMIN', unit: 'mg', m19: 15, m51: 15, f19: 15, f51: 15, ul: 1000 },
    { key: 'vitaminKUg', id: 'vitK', nameEn: 'Vitamin K', nameFa: 'ویتامین K', category: 'VITAMIN', unit: 'µg', m19: 120, m51: 120, f19: 90, f51: 90, ul: null },
    { key: 'thiaminMg', id: 'b1', nameEn: 'Thiamin (B1)', nameFa: 'تیامین (B1)', category: 'VITAMIN', unit: 'mg', m19: 1.2, m51: 1.2, f19: 1.1, f51: 1.1, ul: null },
    { key: 'riboflavinMg', id: 'b2', nameEn: 'Riboflavin (B2)', nameFa: 'ریبوفلاوین (B2)', category: 'VITAMIN', unit: 'mg', m19: 1.3, m51: 1.3, f19: 1.1, f51: 1.1, ul: null },
    { key: 'niacinMg', id: 'b3', nameEn: 'Niacin (B3)', nameFa: 'نیاسین (B3)', category: 'VITAMIN', unit: 'mg NE', m19: 16, m51: 16, f19: 14, f51: 14, ul: 35 },
    { key: 'vitaminB6Mg', id: 'b6', nameEn: 'Vitamin B6', nameFa: 'ویتامین B6', category: 'VITAMIN', unit: 'mg', m19: 1.3, m51: 1.7, f19: 1.3, f51: 1.5, ul: 100 },
    { key: 'folateUg', id: 'folate', nameEn: 'Folate (B9)', nameFa: 'فولات (B9)', category: 'VITAMIN', unit: 'µg DFE', m19: 400, m51: 400, f19: 400, f51: 400, ul: 1000 },
    { key: 'vitaminB12Ug', id: 'b12', nameEn: 'Vitamin B12', nameFa: 'ویتامین B12', category: 'VITAMIN', unit: 'µg', m19: 2.4, m51: 2.4, f19: 2.4, f51: 2.4, ul: null },
    { key: 'cholineMg', id: 'choline', nameEn: 'Choline', nameFa: 'کولین', category: 'VITAMIN', unit: 'mg', m19: 550, m51: 550, f19: 425, f51: 425, ul: 3500 },
    // Macrominerals (5)
    { key: 'calciumMg', id: 'calcium', nameEn: 'Calcium', nameFa: 'کلسیم', category: 'MACROMINERAL', unit: 'mg', m19: 1000, m51: 1000, f19: 1000, f51: 1200, ul: 2500 },
    { key: 'magnesiumMg', id: 'magnesium', nameEn: 'Magnesium', nameFa: 'منیزیم', category: 'MACROMINERAL', unit: 'mg', m19: 400, m51: 420, f19: 310, f51: 320, ul: null },
    { key: 'phosphorusMg', id: 'phosphorus', nameEn: 'Phosphorus', nameFa: 'فسفر', category: 'MACROMINERAL', unit: 'mg', m19: 700, m51: 700, f19: 700, f51: 700, ul: 4000 },
    { key: 'potassiumMg', id: 'potassium', nameEn: 'Potassium', nameFa: 'پتاسیم', category: 'MACROMINERAL', unit: 'mg', m19: 3400, m51: 3400, f19: 2600, f51: 2600, ul: null },
    { key: 'sodiumMg', id: 'sodium', nameEn: 'Sodium (Limit)', nameFa: 'سدیم (سقف)', category: 'MACROMINERAL', unit: 'mg', m19: 1500, m51: 1500, f19: 1500, f51: 1500, ul: 2300 },
    // Trace minerals (4)
    { key: 'ironMg', id: 'iron', nameEn: 'Iron', nameFa: 'آهن', category: 'TRACE_MINERAL', unit: 'mg', m19: 8, m51: 8, f19: 18, f51: 8, ul: 45 },
    { key: 'zincMg', id: 'zinc', nameEn: 'Zinc', nameFa: 'روی (زینک)', category: 'TRACE_MINERAL', unit: 'mg', m19: 11, m51: 11, f19: 8, f51: 8, ul: 40 },
    { key: 'copperUg', id: 'copper', nameEn: 'Copper', nameFa: 'مس', category: 'TRACE_MINERAL', unit: 'µg', m19: 900, m51: 900, f19: 900, f51: 900, ul: 10000 },
    { key: 'seleniumUg', id: 'selenium', nameEn: 'Selenium', nameFa: 'سلنیوم', category: 'TRACE_MINERAL', unit: 'µg', m19: 55, m51: 55, f19: 55, f51: 55, ul: 400 }
  ];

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
    const loggedExerciseAvgKcal = Math.max(0, Math.round(recentExerciseKcal || 0));
    const additionalExercise = clamp(Math.round(loggedExerciseAvgKcal * 0.35), 0, 650);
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

    const meta = BMR_FORMULAS[formula];
    const explanationEn = `BMR (${bmrKcal} kcal) via ${meta.labelEn}. PAL ${tier.pal} = ${effectiveTdeeKcal} kcal TDEE. Goal delta ${rawGoalDeltaKcal >= 0 ? '+' : ''}${rawGoalDeltaKcal} kcal (${weeklyPct.toFixed(2)}% BW/wk)${emaFeedbackDeltaKcal ? `, EMA ${emaFeedbackDeltaKcal >= 0 ? '+' : ''}${emaFeedbackDeltaKcal} kcal` : ''}${safetyFloorApplied ? `; protected by ${safetyFloorKcal} kcal safety floor` : ''}.`;
    const explanationFa = `متابولیسم پایه (${bmrKcal} کالری) با فرمول ${meta.labelFa}. کل مصرف روزانه ${effectiveTdeeKcal} کالری و تغییر هدف ${rawGoalDeltaKcal >= 0 ? '+' : ''}${rawGoalDeltaKcal} کالری (${weeklyPct.toFixed(2)}٪ وزن/هفته)${safetyFloorApplied ? `؛ کف ایمنی ${safetyFloorKcal} کالری فعال است` : ''}.`;

    return {
      bmrKcal,
      formulaUsed: formula,
      formulaCitation: meta.citation,
      uncertaintyEn: meta.uncertaintyEn,
      uncertaintyFa: meta.uncertaintyFa,
      baselineTdeeKcal,
      loggedExerciseAvgKcal,
      effectiveTdeeKcal,
      rawGoalDeltaKcal,
      emaFeedbackDeltaKcal,
      targetDailyKcal,
      targetWeeklyChangeKg,
      weeklyPct,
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

    return { proteinG, carbsG, totalFatG, maxSaturatedFatG, unsaturatedFatG, fiberG, waterMl };
  }

  function calculateMicronutrientTargets(profile) {
    const p = validateProfile(profile);
    const male = p.sex === 'MALE';
    const over50 = p.ageYears > 50;
    const over70 = p.ageYears > 70;
    return DRI_MICRONUTRIENTS.map((d) => {
      let target = male ? (over50 ? d.m51 : d.m19) : (over50 ? d.f51 : d.f19);
      if (d.id === 'vitD' && over70) target = 20;
      if (d.id === 'calcium' && over70) target = 1200;
      return {
        key: d.key,
        id: d.id,
        nameEn: d.nameEn,
        nameFa: d.nameFa,
        category: d.category,
        unit: d.unit,
        target,
        ul: d.ul
      };
    });
  }

  function evaluateMicronutrientStatus(totalsObj, profile) {
    const t = totalsObj || {};
    const targets = calculateMicronutrientTargets(profile);
    return targets.map((ref) => {
      const intake = Number(t[ref.key] || 0);
      const pct = ref.target > 0 ? Math.round((intake / ref.target) * 100) : 0;
      let status = 'OPTIMAL';
      if (ref.ul !== null && intake > ref.ul) status = 'ABOVE_UL';
      else if (pct < 70) status = 'DEFICIENT_RISK';
      else if (pct < 95) status = 'LOW';
      return Object.assign({}, ref, { intake: Number(intake.toFixed(1)), pct, status });
    });
  }

  const PROTOCOLS = [
    {
      id: 'MEDITERRANEAN',
      selectable: true,
      titleEn: 'Mediterranean Diet',
      titleFa: 'رژیم مدیترانه‌ای',
      objectiveEn: 'Long-term cardiometabolic health, sustainable body composition, and anti-inflammatory micronutrient density.',
      objectiveFa: 'ارتقای سلامت قلبی‌متابولیک، ترکیب بدنی پایدار و تامین بالای ریزمغذی‌های ضدالتهاب در بلندمدت.',
      targetPopulationEn: 'General adults, fat-loss, maintenance, and longevity-focused athletes.',
      targetPopulationFa: 'عموم بزرگسالان، کاهش چربی پایدار، تثبیت وزن و ورزشکاران علاقه‌مند به سلامت بلندمدت.',
      calorieRuleEn: 'Individualized deficit (-0.25 to -0.75% BW/wk) or maintenance TDEE; protects micronutrient adequacy.',
      calorieRuleFa: 'کسری یا نگهداری متناسب با ویژگی‌های فردی؛ تضمین‌کننده دریافت کافی ریزمغذی‌ها.',
      macroRuleEn: 'Protein 1.5–2.0 g/kg · Carbs 45–50% whole grains/legumes · Fat 28–35% MUFA/PUFA; Sat fat <9%.',
      macroRuleFa: 'پروتئین ۱.۵ تا ۲ گرم/کیلوگرم · کربوهیدرات ۴۵ تا ۵۰٪ کامل · چربی ۲۸ تا ۳۵٪ غیراشباع (زیتون، ماهی، مغزها).',
      mealTimingEn: '3 main meals + 1 optional snack aligned with daytime activity.',
      mealTimingFa: '۳ وعده اصلی + ۱ میان‌وعده اختیاری متناسب با سیری و فعالیت روزانه.',
      expectedOutcomesEn: 'Strongest RCT evidence (PREDIMED) for CVD reduction, lipid improvement, and multi-year adherence.',
      expectedOutcomesFa: 'قوی‌ترین شواهد بالینی برای کاهش ریسک قلبی-عروقی، بهبود چربی خون و پایبندی بلندمدت.',
      monitoringCriteriaEn: 'Track 14-day weight EMA, fiber >=14g/1000kcal, and weekly fish/legume variety.',
      monitoringCriteriaFa: 'پایش میانگین وزن ۱۴ روزه، فیبر کافی و تنوع سبزیجات، حبوبات و ماهی.',
      contraindicationsEn: ['Rarely contraindicated; cook raw vegetables thoroughly during acute GI flares.'],
      contraindicationsFa: ['به‌ندرت منع دارد؛ در التهاب حاد گوارشی سبزیجات را پخته مصرف کنید.'],
      proteinPerKg: 1.7, carbRatio: 0.45, fatRatio: 0.30, maxCarbGrams: null,
      mealSlots: ['Breakfast', 'Lunch', 'Dinner', 'Snack']
    },
    {
      id: 'BALANCED_PERFORMANCE',
      selectable: true,
      titleEn: 'Balanced Athletic',
      titleFa: 'تغذیه متعادل ورزشی',
      objectiveEn: 'Maximize strength, hypertrophy, and training recovery with periodized peri-workout fueling.',
      objectiveFa: 'بیشینه‌سازی قدرت، عضله‌سازی و ریکاوری تمرینی با توزیع بهینه کربوهیدرات و پروتئین پیرامون تمرین.',
      targetPopulationEn: 'Resistance trainees, hybrid athletes, and active individuals prioritizing performance.',
      targetPopulationFa: 'ورزشکاران قدرتی، بدنسازان و افراد پرتحرک با اولویت عملکرد ورزشی.',
      calorieRuleEn: 'TDEE + modest surplus (+5–12%) for hypertrophy or controlled deficit for cutting.',
      calorieRuleFa: 'مازاد ملایم (+۵ تا ۱۲٪) برای عضله‌سازی یا کسری کنترل‌شده برای حفظ عضله.',
      macroRuleEn: 'Protein 1.8–2.2 g/kg (ISSN) · Fat 22–30% · Remaining calories to carbohydrates (45–55%).',
      macroRuleFa: 'پروتئین ۱.۸ تا ۲.۲ گرم/کیلوگرم (ISSN) · چربی ۲۲ تا ۳۰٪ · مابقی کربوهیدرات.',
      mealTimingEn: '3–4 protein-rich feedings spaced 3–5 hours apart (0.4 g/kg/meal).',
      mealTimingFa: '۳ تا ۴ وعده پروتئینی با فاصله ۳ تا ۵ ساعت، با تمرکز کربوهیدرات قبل و بعد تمرین.',
      expectedOutcomesEn: 'Supports high training volume, glycogen replenishment, and maximal lean-mass retention.',
      expectedOutcomesFa: 'پشتیبانی از حجم تمرینی بالا، پر شدن گلیکوژن و حداکثر حفظ عضله.',
      monitoringCriteriaEn: 'Monitor training performance, RPE drift, sleep, and 14-day weight slope.',
      monitoringCriteriaFa: 'پایش عملکرد تمرینی، تغییرات RPE، خواب و شیب وزن ۱۴ روزه.',
      contraindicationsEn: ['Confirm protein ceiling with a physician if severe renal impairment exists.'],
      contraindicationsFa: ['در بیماری کلیوی پیشرفته، سطح پروتئین با نظر پزشک تنظیم شود.'],
      proteinPerKg: 2.0, carbRatio: 0.48, fatRatio: 0.25, maxCarbGrams: null,
      mealSlots: ['Breakfast', 'Lunch', 'Dinner', 'Snack']
    },
    {
      id: 'INTERMITTENT_FASTING',
      selectable: true,
      titleEn: 'Intermittent Fasting (16:8)',
      titleFa: 'روزه‌داری متناوب (۱۶:۸)',
      objectiveEn: 'Structured time-restricted eating (16:8) as a behavioral adherence tool for energy control.',
      objectiveFa: 'محدودسازی پنجره زمانی غذا خوردن (۱۶:۸) به‌عنوان ابزار کنترل کالری و پایبندی.',
      targetPopulationEn: 'Healthy adults preferring fewer, larger meals and structured eating windows.',
      targetPopulationFa: 'بزرگسالان سالمی که وعده‌های کمتر و حجیم‌تر را ترجیح می‌دهند.',
      calorieRuleEn: 'Produces weight loss equivalent to calorie-matched continuous restriction.',
      calorieRuleFa: 'کاهش وزن آن هم‌ارز با رژیم‌های هم‌کالری مداوم است و برتری مستقل از کالری ندارد.',
      macroRuleEn: 'Protein 1.8–2.2 g/kg split over 2–3 meals in the eating window + hydration/electrolytes.',
      macroRuleFa: 'پروتئین ۱.۸ تا ۲.۲ گرم/کیلوگرم تقسیم‌شده در ۲ تا ۳ وعده داخل پنجره غذا.',
      mealTimingEn: '8-hour eating window (e.g., 12:00–20:00) with Lunch, Snack, and Dinner.',
      mealTimingFa: 'پنجره ۸ ساعته تغذیه (۱۲ تا ۲۰) شامل ناهار، میان‌وعده و شام.',
      expectedOutcomesEn: '2–5% fat loss over 8–12 weeks when calorie deficit is maintained.',
      expectedOutcomesFa: 'کاهش وزن ۲ تا ۵٪ طی ۸ تا ۱۲ هفته در صورت حفظ کسری کالری.',
      monitoringCriteriaEn: 'Reassess if fasting triggers binge rebound, dizziness, or workout output drop.',
      monitoringCriteriaFa: 'در صورت پرخوری جبرانی، سرگیجه یا افت عملکرد، به وعده‌های منظم برگردید.',
      contraindicationsEn: [
        'History of eating disorders (restriction-binge trigger).',
        'Pregnancy or breastfeeding.',
        'Diabetes on insulin or sulfonylureas (hypoglycemia risk).',
        'Underweight (BMI < 18.5) or under 18 years old.'
      ],
      contraindicationsFa: [
        'سابقه اختلالات خوردن (محرک چرخه محدودیت-پرخوری).',
        'دوران بارداری یا شیردهی.',
        'دیابت تحت درمان با انسولین یا داروهای کاهنده قند.',
        'کمبود وزن (BMI < 18.5) یا سن زیر ۱۸ سال.'
      ],
      proteinPerKg: 1.9, carbRatio: 0.42, fatRatio: 0.30, maxCarbGrams: null,
      mealSlots: ['Lunch', 'Snack', 'Dinner']
    },
    {
      id: 'CARB_CYCLING',
      selectable: true,
      titleEn: 'Carb Cycling',
      titleFa: 'چرخه کربوهیدرات',
      objectiveEn: 'Align carbohydrate availability to heavy lifting days while reducing carbs on rest days.',
      objectiveFa: 'تطبیق دریافت کربوهیدرات با روزهای تمرین سنگین و کاهش آن در روزهای استراحت.',
      targetPopulationEn: 'Intermediate/advanced athletes balancing fat loss with heavy session fuel.',
      targetPopulationFa: 'ورزشکاران متوسط و پیشرفته برای حفظ کیفیت تمرینات سنگین هم‌زمان با مدیریت ترکیب بدنی.',
      calorieRuleEn: 'Weekly energy average matches target; high-carb days +10–15%, rest days -10–15%.',
      calorieRuleFa: 'میانگین کالری هفتگی ثابت می‌ماند؛ روزهای پرفشار +۱۰ تا ۱۵٪ و استراحت -۱۰ تا ۱۵٪.',
      macroRuleEn: 'Protein constant 2.0 g/kg · Carbs cycle around workouts · Fat adjusts inversely.',
      macroRuleFa: 'پروتئین ثابت ۲ گرم/کیلوگرم · کربوهیدرات متغیر بر اساس روز تمرین · چربی معکوس تنظیم می‌شود.',
      mealTimingEn: 'Concentrate high-carb meals 2 hours before and after heavy sessions.',
      mealTimingFa: 'تمرکز کربوهیدرات در ۲ ساعت قبل و بعد از جلسات تمرین سنگین.',
      expectedOutcomesEn: 'Matches calorie-equated fat loss while sparing heavy lower/pull glycogen.',
      expectedOutcomesFa: 'کارایی تمرینات سنگین را حین دوره کاهش چربی بهتر حفظ می‌کند.',
      monitoringCriteriaEn: 'Switch to simpler balanced protocol if tracking fatigue reduces adherence.',
      monitoringCriteriaFa: 'در صورت خستگی ذهنی از ثبت دقیق، به الگوی متعادل ساده‌تر برگردید.',
      contraindicationsEn: [
        'Eating disorder history or tracking fixation.',
        'Beginners who have not mastered baseline calorie/protein consistency.'
      ],
      contraindicationsFa: [
        'سابقه اختلال خوردن یا وسواس شمارش ماکروها.',
        'مبتدی‌هایی که هنوز به ثبات پایه نرسیده‌اند.'
      ],
      proteinPerKg: 2.0, carbRatio: 0.45, fatRatio: 0.25, maxCarbGrams: null,
      mealSlots: ['Breakfast', 'Lunch', 'Dinner', 'Snack']
    },
    {
      id: 'ATKINS',
      selectable: true,
      titleEn: 'Atkins (Phased Low-Carb)',
      titleFa: 'اتکینز (کم‌کربوهیدرات مرحله‌ای)',
      objectiveEn: 'Phased carbohydrate reduction starting low (<=50g) and progressively reintroducing fiber-rich carbs.',
      objectiveFa: 'کاهش مرحله‌ای کربوهیدرات و بازگرداندن تدریجی کربوهیدرات‌های پرفیبر.',
      targetPopulationEn: 'Screened adults seeking appetite suppression via lower glycemic load.',
      targetPopulationFa: 'بزرگسالان بدون منع پزشکی که کنترل اشتها با بار گلیسمی پایین را ترجیح می‌دهند.',
      calorieRuleEn: 'Maintains individualized safe calorie range; avoids uncontrolled saturated fat.',
      calorieRuleFa: 'در محدوده کالری ایمن باقی می‌ماند و از چربی اشباع بی‌رویه پرهیز می‌کند.',
      macroRuleEn: 'Phase 1–2: Carbs <=50g · Protein 1.8 g/kg · Unsaturated fat + leafy greens.',
      macroRuleFa: 'کربوهیدرات <=۵۰ گرم · پروتئین ۱.۸ گرم/کیلوگرم · چربی سالم و سبزیجات.',
      mealTimingEn: '3 structured meals rich in protein, non-starchy greens & electrolytes.',
      mealTimingFa: '۳ وعده منظم سرشار از پروتئین، سبزیجات غیرنشاسته‌ای و الکترولیت‌ها.',
      expectedOutcomesEn: 'Early glycogen-water drop followed by fat loss proportional to calorie deficit.',
      expectedOutcomesFa: 'کاهش وزن اولیه سریع و سپس کاهش چربی متناسب با کسری کالری.',
      monitoringCriteriaEn: 'Monitor LDL-C, fiber (>=22g), sodium, magnesium, and potassium.',
      monitoringCriteriaFa: 'پایش کلسترول LDL، فیبر و الکترولیت‌ها (سدیم، پتاسیم، منیزیم).',
      contraindicationsEn: [
        'SGLT-2 inhibitor diabetes medication (ketoacidosis risk).',
        'Pregnancy/lactation, pancreatitis, or renal/hepatic impairment.',
        'High-intensity anaerobic/endurance athletes needing high glycogen.'
      ],
      contraindicationsFa: [
        'مصرف داروهای دیابت SGLT-2 (خطر کتواسیدوز).',
        'بارداری، شیردهی، پانکراتیت یا بیماری کلیوی/کبدی.',
        'ورزشکاران استقامتی و پرفشار بی‌هوازی.'
      ],
      proteinPerKg: 1.8, carbRatio: null, fatRatio: null, maxCarbGrams: 50,
      mealSlots: ['Breakfast', 'Lunch', 'Dinner']
    },
    {
      id: 'KETOGENIC',
      selectable: true,
      titleEn: 'Ketogenic Diet',
      titleFa: 'رژیم کتوژنیک',
      objectiveEn: 'Nutritional ketosis (<=35g net carbs) for screened adults preferring high-fat, very-low-carb.',
      objectiveFa: 'کتوز تغذیه‌ای (<=۳۵ گرم کربوهیدرات) برای افراد بدون منع پزشکی.',
      targetPopulationEn: 'Screened adults without medical contraindications with strong keto food preference.',
      targetPopulationFa: 'بزرگسالان بدون منع پزشکی که رژیم پرچرب و بسیار کم‌کربوهیدرات را ترجیح می‌دهند.',
      calorieRuleEn: 'Individualized target calories; ketosis does not bypass energy balance.',
      calorieRuleFa: 'مبتنی بر کالری هدف فردی؛ کتوز جایگزین قانون تعادل انرژی نیست.',
      macroRuleEn: 'Carbs <=35g · Protein 1.7 g/kg · Remainder fat (~65–75%).',
      macroRuleFa: 'کربوهیدرات <=۳۵ گرم · پروتئین ۱.۷ گرم/کیلوگرم · چربی ~۶۵–۷۵٪.',
      mealTimingEn: '3 meals with electrolyte (Na/K/Mg) and non-starchy vegetable micronutrient support.',
      mealTimingFa: '۳ وعده همراه با پایش سدیم، پتاسیم، منیزیم و سبزیجات کم‌کربوهیدرات.',
      expectedOutcomesEn: 'Intrahepatic fat & glycemic improvements in clinical studies; requires adherence variety.',
      expectedOutcomesFa: 'کاهش چربی کبد و بهبود قند خون؛ نیازمند تنوع برای پایبندی بلندمدت.',
      monitoringCriteriaEn: 'Monitor electrolytes, fiber intake, LDL/ApoB lipids, and training power.',
      monitoringCriteriaFa: 'پایش منظم الکترولیت‌ها، فیبر، چربی خون (LDL) و توان تمرینی.',
      contraindicationsEn: [
        'CRITICAL: Concurrent SGLT-2 inhibitors (risk of euglycemic DKA).',
        'Pregnancy, breastfeeding, or under 18.',
        'Pancreatitis, advanced renal/hepatic disease, or eating disorder history.'
      ],
      contraindicationsFa: [
        'هشدار حیاتی: مصرف داروهای SGLT-2 دیابت (خطر کتواسیدوز).',
        'بارداری، شیردهی یا سن زیر ۱۸ سال.',
        'سابقه پانکراتیت، بیماری کلیوی/کبدی یا اختلال خوردن.'
      ],
      proteinPerKg: 1.7, carbRatio: null, fatRatio: null, maxCarbGrams: 35,
      mealSlots: ['Breakfast', 'Lunch', 'Dinner']
    },
    {
      id: 'YO_YO_DIETING',
      selectable: false,
      titleEn: 'Yo-Yo Dieting (Weight Cycling Risk)',
      titleFa: 'رژیم یویویی (خطر نوسان وزن)',
      objectiveEn: 'EDUCATIONAL RISK ADVISORY: Repeated cycles of crash dieting followed by rapid weight regain.',
      objectiveFa: 'هشدار علمی (غیرقابل انتخاب): چرخه‌های مکرر رژیم‌های سخت‌گیرانه و بازگشت سریع وزن.',
      targetPopulationEn: 'NOT RECOMMENDED FOR ANY USER. Displayed only to explain risks and guide safe transitions.',
      targetPopulationFa: 'برای هیچ کاربری توصیه نمی‌شود. صرفاً جهت آگاه‌سازی علمی نمایش داده می‌شود.',
      calorieRuleEn: 'Crash deficits (>35% below TDEE) trigger hunger hormone surges, fatigue, and rebound.',
      calorieRuleFa: 'کسری‌های افراطی (>۳۵٪ زیر TDEE) باعث تشدید گرسنگی و شکست پایبندی می‌شود.',
      macroRuleEn: 'Crash diets typically under-deliver protein (<1.0 g/kg) and essential micronutrients.',
      macroRuleFa: 'رژیم‌های شوک معمولاً دچار کمبود شدید پروتئین و ریزمغذی‌ها هستند.',
      mealTimingEn: 'Erratic starve-binge swings destabilize hunger cues — never prescribe.',
      mealTimingFa: 'نوسانات شدید گرسنگی-پرخوری — اکیداً غیرمجاز.',
      expectedOutcomesEn: 'Weight cycling does NOT permanently break metabolism, so regain shouldn’t stop a sustainable restart (Mediterranean / Balanced).',
      expectedOutcomesFa: 'رژیم یویویی متابولیسم را برای همیشه خراب نمی‌کند؛ جایگزینی با رژیم پایدار بهترین نتیجه را دارد.',
      monitoringCriteriaEn: 'Auto-flagged if >=2 weight reversals >=2.5% occur within 90 days -> triggers maintenance diet break.',
      monitoringCriteriaFa: 'در صورت نوسان مکرر وزن، دوره تثبیت ۲ هفته‌ای پیشنهاد می‌شود.',
      contraindicationsEn: ['Never prescribed as a strategy. Avoid extreme deficits and crash diets.'],
      contraindicationsFa: ['هرگز تجویز نمی‌شود. از کسری‌های افراطی پرهیز کنید.'],
      proteinPerKg: 1.4, carbRatio: 0.45, fatRatio: 0.30, maxCarbGrams: null,
      mealSlots: []
    }
  ];

  function detectWeightCycling(weightHistory) {
    if (!Array.isArray(weightHistory) || weightHistory.length < 4) return false;
    const maxTs = weightHistory.reduce((m, p) => Math.max(m, p.timestampMs || 0), 0);
    const cutoff = maxTs - 90 * 86400000;
    const pts = weightHistory.filter((p) => (p.timestampMs || 0) >= cutoff).sort((a, b) => a.timestampMs - b.timestampMs);
    if (pts.length < 4) return false;
    let reversals = 0;
    let lastDir = 0;
    let anchor = pts[0].weightKg;
    for (let i = 1; i < pts.length; i++) {
      const deltaPct = ((pts[i].weightKg - anchor) / anchor) * 100;
      if (Math.abs(deltaPct) >= 2.5) {
        const dir = deltaPct > 0 ? 1 : -1;
        if (lastDir !== 0 && dir !== lastDir) reversals++;
        lastDir = dir;
        anchor = pts[i].weightKg;
      }
    }
    return reversals >= 2;
  }

  function evaluateProtocols(profile, targetKcal, weightHistory) {
    const p = validateProfile(profile);
    const flags = new Set(p.medicalFlags);
    const bmi = p.weightKg / Math.pow(p.heightCm / 100, 2);
    const cycling = detectWeightCycling(weightHistory || []);

    return PROTOCOLS.map((spec) => {
      let status = 'ELIGIBLE_WITH_CAUTION';
      let fitScore = 70;
      const reasonsEn = [];
      const reasonsFa = [];

      if (spec.id === 'YO_YO_DIETING') {
        status = 'EDUCATIONAL_WARNING';
        fitScore = 0;
        reasonsEn.push('Yo-yo dieting is an educational risk marker, not a valid nutrition protocol.');
        reasonsFa.push('رژیم یویویی یک الگوی پرخطر است و به‌عنوان برنامه غذایی انتخاب نمی‌شود.');
        if (cycling) {
          reasonsEn.push('Recent weight history shows rapid swings. A 2-week maintenance stabilization phase is recommended.');
          reasonsFa.push('در تاریخچه وزن نوسان سریع دیده شد؛ ۲ هفته تثبیت وزن پیشنهاد می‌شود.');
        }
      } else if (spec.id === 'KETOGENIC' || spec.id === 'ATKINS') {
        if (flags.has('DIABETES_MEDICATION') || flags.has('PREGNANCY_OR_LACTATION') || flags.has('UNDER_18') || flags.has('EATING_DISORDER_HISTORY') || flags.has('RENAL_OR_HEPATIC_DISEASE')) {
          status = 'CONTRAINDICATED';
          fitScore = 5;
          reasonsEn.push('Contraindicated due to SGLT-2/insulin ketoacidosis risk, pregnancy, renal/hepatic history, minor age, or ED risk.');
          reasonsFa.push('به دلیل ریسک کتواسیدوز، بارداری، سابقه کلیوی/کبدی، سن زیر ۱۸ یا اختلال خوردن ممنوع است.');
        } else if (p.goal === 'MUSCLE_GAIN' || p.goal === 'STRENGTH' || p.goal === 'ENDURANCE') {
          status = 'ELIGIBLE_WITH_CAUTION';
          fitScore = 48;
          reasonsEn.push('Very low carbohydrates can blunt high-intensity glycolytic performance.');
          reasonsFa.push('محدودیت شدید کربوهیدرات می‌تواند توان تمرینات پرفشار را کاهش دهد.');
        } else {
          status = 'ELIGIBLE_WITH_CAUTION';
          fitScore = 68;
          reasonsEn.push('Eligible short-term option; monitor fiber, potassium/magnesium, and blood lipids.');
          reasonsFa.push('در کوتاه‌مدت مجاز است؛ پایش فیبر، الکترولیت‌ها و چربی خون توصیه می‌شود.');
        }
      } else if (spec.id === 'INTERMITTENT_FASTING') {
        if (flags.has('EATING_DISORDER_HISTORY') || flags.has('PREGNANCY_OR_LACTATION') || flags.has('UNDER_18') || flags.has('DIABETES_MEDICATION') || bmi < 18.5) {
          status = 'CONTRAINDICATED';
          fitScore = 10;
          reasonsEn.push('Blocked due to medical/safety screening (ED history, pregnancy, diabetes medication, minor, or BMI <18.5).');
          reasonsFa.push('به دلیل محدودیت ایمنی (اختلال خوردن، بارداری، داروهای دیابت، سن زیر ۱۸ یا BMI < 18.5) مسدود شد.');
        } else {
          status = p.goal === 'MUSCLE_GAIN' ? 'ELIGIBLE_WITH_CAUTION' : 'RECOMMENDED';
          fitScore = p.goal === 'MUSCLE_GAIN' ? 62 : 82;
          reasonsEn.push(p.goal === 'MUSCLE_GAIN'
            ? 'Shorter eating window makes hitting high protein/calorie surplus harder.'
            : 'Suitable behavioral option if 2–3 meals fit your schedule without binge rebound.');
          reasonsFa.push(p.goal === 'MUSCLE_GAIN'
            ? 'پنجره محدود تغذیه تامین مازاد کالری و پروتئین عضله‌سازی را دشوارتر می‌کند.'
            : 'گزینه رفتاری مناسب در صورت تامین پروتئین کافی در پنجره تغذیه.');
        }
      } else if (spec.id === 'CARB_CYCLING') {
        if (flags.has('EATING_DISORDER_HISTORY')) {
          status = 'CONTRAINDICATED';
          fitScore = 15;
          reasonsEn.push('Blocked to avoid macro-tracking fixation with eating-disorder history.');
          reasonsFa.push('به دلیل سابقه اختلال خوردن و ریسک وسواس شمارش کالری مسدود شد.');
        } else if (p.experience === 'NOVICE') {
          status = 'ELIGIBLE_WITH_CAUTION';
          fitScore = 55;
          reasonsEn.push('Unnecessary complexity for novices; establish consistent protein & daily calories first.');
          reasonsFa.push('برای مبتدی‌ها پیچیده است؛ ابتدا ثبات پایه بسازید.');
        } else {
          status = 'RECOMMENDED';
          fitScore = 84;
          reasonsEn.push('Aligns carbohydrate fueling cleanly with heavy training days.');
          reasonsFa.push('مناسب ورزشکاران متوسط/پیشرفته برای تطبیق کربوهیدرات با روزهای پرفشار.');
        }
      } else if (spec.id === 'MEDITERRANEAN') {
        status = 'RECOMMENDED';
        fitScore = cycling ? 98 : 94;
        reasonsEn.push(cycling
          ? 'Ideal sustainable transition away from rapid weight-cycling swings.'
          : 'Highest long-term cardiometabolic evidence and micronutrient diversity.');
        reasonsFa.push(cycling
          ? 'بهترین گزینه برای خروج از چرخه نوسان وزن.'
          : 'بالاترین پشتوانه علمی برای سلامت قلبی، تنوع ریزمغذی و پایداری بلندمدت.');
      } else {
        const highPerf = ['MUSCLE_GAIN', 'STRENGTH', 'RECOMPOSITION', 'ENDURANCE'].includes(p.goal);
        fitScore = highPerf ? 95 : 84;
        if (flags.has('RENAL_OR_HEPATIC_DISEASE')) {
          status = 'ELIGIBLE_WITH_CAUTION';
          fitScore -= 20;
          reasonsEn.push('Verify protein target (2.0 g/kg) with physician due to renal/hepatic history.');
          reasonsFa.push('به دلیل سابقه کلیوی/کبدی، میزان پروتئین را با پزشک هماهنگ کنید.');
        } else {
          status = 'RECOMMENDED';
          reasonsEn.push('Optimal glycogen and protein support for strength and athletic recovery.');
          reasonsFa.push('بهترین پشتیبانی گلیکوژن و پروتئین برای هدف ورزشی شما.');
        }
      }

      const macroPreview = calculateMacroTargets(p, targetKcal, spec);
      return { spec, status, fitScore, reasonsEn, reasonsFa, macroPreview, weightCyclingDetected: cycling };
    }).sort((a, b) => (a.spec.selectable ? b.fitScore : -1) - (b.spec.selectable ? a.fitScore : -1));
  }

  function planMealDistribution(protocolId, targetKcal, proteinG, carbsG, fatG) {
    if (protocolId === 'INTERMITTENT_FASTING') {
      return [
        { slotName: 'Lunch', slotNameFa: 'ناهار (وعده اول)', targetKcal: Math.round(targetKcal * 0.40), targetProteinG: Math.round(proteinG * 0.40), targetCarbsG: Math.round(carbsG * 0.45), targetFatG: Math.round(fatG * 0.35), timingNoteEn: 'Open eating window with lean protein & fiber.', timingNoteFa: 'شروع پنجره تغذیه با پروتئین باکیفیت و فیبر.' },
        { slotName: 'Snack', slotNameFa: 'میان‌وعده', targetKcal: Math.round(targetKcal * 0.20), targetProteinG: Math.round(proteinG * 0.20), targetCarbsG: Math.round(carbsG * 0.25), targetFatG: Math.round(fatG * 0.20), timingNoteEn: 'Pre- or post-training protein + fruit/dairy.', timingNoteFa: 'پروتئین + میوه/لبنیات پیرامون تمرین.' },
        { slotName: 'Dinner', slotNameFa: 'شام (وعده پایانی)', targetKcal: Math.round(targetKcal * 0.40), targetProteinG: Math.round(proteinG * 0.40), targetCarbsG: Math.round(carbsG * 0.30), targetFatG: Math.round(fatG * 0.45), timingNoteEn: 'Slow-digesting protein & healthy fats before fast.', timingNoteFa: 'پروتئین دیرجذب و چربی سالم پیش از شروع ناشتایی.' }
      ];
    }
    if (protocolId === 'KETOGENIC' || protocolId === 'ATKINS') {
      return [
        { slotName: 'Breakfast', slotNameFa: 'صبحانه', targetKcal: Math.round(targetKcal * 0.30), targetProteinG: Math.round(proteinG * 0.30), targetCarbsG: Math.round(carbsG * 0.25), targetFatG: Math.round(fatG * 0.32), timingNoteEn: 'Eggs/greens + olive oil & electrolytes.', timingNoteFa: 'تخم‌مرغ/سبزیجات برگی همراه روغن زیتون و الکترولیت.' },
        { slotName: 'Lunch', slotNameFa: 'ناهار', targetKcal: Math.round(targetKcal * 0.38), targetProteinG: Math.round(proteinG * 0.38), targetCarbsG: Math.round(carbsG * 0.40), targetFatG: Math.round(fatG * 0.36), timingNoteEn: 'Poultry/fish + non-starchy salad + avocado/nuts.', timingNoteFa: 'مرغ یا ماهی + سالاد کم‌کربوهیدرات + مغزها/زیتون.' },
        { slotName: 'Dinner', slotNameFa: 'شام', targetKcal: Math.round(targetKcal * 0.32), targetProteinG: Math.round(proteinG * 0.32), targetCarbsG: Math.round(carbsG * 0.35), targetFatG: Math.round(fatG * 0.32), timingNoteEn: 'Moderate protein + fibrous greens + unsaturated fat.', timingNoteFa: 'پروتئین متعادل + سبزیجات پرفیبر.' }
      ];
    }
    return [
      { slotName: 'Breakfast', slotNameFa: 'صبحانه', targetKcal: Math.round(targetKcal * 0.25), targetProteinG: Math.round(proteinG * 0.25), targetCarbsG: Math.round(carbsG * 0.28), targetFatG: Math.round(fatG * 0.22), timingNoteEn: '25–35g protein + whole-grain or fruit carbs.', timingNoteFa: '۲۵ تا ۳۵ گرم پروتئین + کربوهیدرات کامل.' },
      { slotName: 'Lunch', slotNameFa: 'ناهار', targetKcal: Math.round(targetKcal * 0.35), targetProteinG: Math.round(proteinG * 0.33), targetCarbsG: Math.round(carbsG * 0.37), targetFatG: Math.round(fatG * 0.35), timingNoteEn: 'Main mixed meal with balanced protein, rice/bread & vegetables.', timingNoteFa: 'وعده اصلی متعادل شامل پروتئین، غلات و سبزیجات.' },
      { slotName: 'Dinner', slotNameFa: 'شام', targetKcal: Math.round(targetKcal * 0.28), targetProteinG: Math.round(proteinG * 0.30), targetCarbsG: Math.round(carbsG * 0.23), targetFatG: Math.round(fatG * 0.30), timingNoteEn: 'Lean protein + vegetables + controlled starch.', timingNoteFa: 'پروتئین کم‌چرب + سبزیجات + نشاسته کنترل‌شده.' },
      { slotName: 'Snack', slotNameFa: 'میان‌وعده', targetKcal: Math.round(targetKcal * 0.12), targetProteinG: Math.round(proteinG * 0.12), targetCarbsG: Math.round(carbsG * 0.12), targetFatG: Math.round(fatG * 0.13), timingNoteEn: 'Dairy, nuts, whey, or fruit for protein distribution.', timingNoteFa: 'لبنیات، مغزها، میوه یا وی برای تکمیل پروتئین.' }
    ];
  }

  function nutrientsForFood(food, grams, state) {
    if (!food || grams <= 0) {
      return { calories: 0, proteinG: 0, carbsG: 0, fiberG: 0, totalFatG: 0, saturatedFatG: 0, unsaturatedFatG: 0 };
    }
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
    res.saturatedFatG = res.saturatedFatG || 0;
    res.unsaturatedFatG = res.unsaturatedFatG || 0;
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
    const perServingNutrients = {};
    Object.keys(totalNutrients).forEach((k) => {
      perServingNutrients[k] = Number((totalNutrients[k] / safeServings).toFixed(2));
    });
    return { totalGrams, totalNutrients, perServingNutrients, servingsCount: safeServings };
  }

  function findFoodSubstitutions(source, sourceGrams, allFoods) {
    if (!source || !Array.isArray(allFoods)) return [];
    const g = Number(sourceGrams) || 100;
    const srcNut = nutrientsForFood(source, g, source.defaultState);
    const candidates = allFoods.filter((f) => f.id !== source.id && f.substitutionGroup === source.substitutionGroup);
    return candidates.map((alt) => {
      let matchedGrams;
      if (source.substitutionGroup === 'lean_protein' || source.substitutionGroup === 'red_protein') {
        const altP = Math.max(1, (alt.per100g && alt.per100g.proteinG) || 1);
        matchedGrams = clamp((srcNut.proteinG / altP) * 100, 30, 400);
      } else {
        const altK = Math.max(10, (alt.per100g && alt.per100g.calories) || 10);
        matchedGrams = clamp((srcNut.calories / altK) * 100, 30, 400);
      }
      const roundedG = Math.round(matchedGrams / 5) * 5;
      const altNut = nutrientsForFood(alt, roundedG, alt.defaultState);
      let reasonEn = `Matches ~${Math.round(srcNut.calories)} kcal / ${Math.round(srcNut.proteinG)}g protein`;
      let reasonFa = `معادل تقریبی ${Math.round(srcNut.calories)} کالری / ${Math.round(srcNut.proteinG)} گرم پروتئین`;
      if (altNut.saturatedFatG < srcNut.saturatedFatG - 1.5) {
        reasonEn += ' with less saturated fat';
        reasonFa += ' با چربی اشباع کمتر';
      }
      if (altNut.fiberG > srcNut.fiberG + 1.5) {
        reasonEn += ' and higher fiber';
        reasonFa += ' و فیبر بیشتر';
      }
      return { food: alt, matchedGrams: roundedG, reasonEn, reasonFa, kcalDiff: Math.abs(altNut.calories - srcNut.calories) };
    }).sort((a, b) => a.kcalDiff - b.kcalDiff).slice(0, 4);
  }

  // All 11 Fitness Assessments matching TrainingPersonalizationEngine.kt
  const FITNESS_TESTS = [
    { type: 'RESTING_HR', cat: 'STATIC', titleEn: 'Resting Heart Rate', titleFa: 'ضربان قلب استراحت', unit: 'bpm', hasSecondary: false, guideEn: 'Morning supine heart rate before standing.', guideFa: 'ضربان قلب در حالت استراحت صبحگاهی.' },
    { type: 'WAIST_TO_HEIGHT', cat: 'STATIC', titleEn: 'Waist Circumference', titleFa: 'دور کمر (نسبت به قد)', unit: 'cm', hasSecondary: false, guideEn: 'Horizontal circumference at navel level.', guideFa: 'اندازه‌گیری افقی دور کمر در سطح ناف.' },
    { type: 'PUSH_UPS_MAX', cat: 'ENDURANCE', titleEn: 'Push-Up Max Reps', titleFa: 'حداکثر شنا سوئدی', unit: 'reps', hasSecondary: false, guideEn: 'Continuous clean reps until form breaks.', guideFa: 'حداکثر تکرار صحیح و پیوسته تا حد خستگی فرم.' },
    { type: 'PRONE_PLANK_SEC', cat: 'ENDURANCE', titleEn: 'Forearm Plank Hold', titleFa: 'زمان پلانک ساعد', unit: 'sec', hasSecondary: false, guideEn: 'Neutral spine hold duration in seconds.', guideFa: 'مدت زمان حفظ وضعیت صحیح ستون فقرات بر حسب ثانیه.' },
    { type: 'SIT_AND_REACH_CM', cat: 'MOBILITY', titleEn: 'Sit-and-Reach', titleFa: 'انعطاف نشسته', unit: 'cm', hasSecondary: false, guideEn: 'Standard box-reach score (footline = 26 cm).', guideFa: 'میزان دسترسی رو به جلو از خط پاشنه (معیار ۲۶ س‌م).' },
    { type: 'OVERHEAD_SQUAT_SCREEN', cat: 'MOBILITY', titleEn: 'Overhead Squat Screen (1-3)', titleFa: 'اسکرین اسکوات بالای سر (۱-۳)', unit: 'score 1-3', hasSecondary: false, guideEn: '3 = deep clean alignment, 2 = heel lift, 1 = pain/collapse.', guideFa: '۳ = دامنه کامل، ۲ = جبران جزئی، ۱ = محدودیت یا درد.' },
    { type: 'SHOULDER_MOBILITY_SCREEN', cat: 'MOBILITY', titleEn: 'Shoulder Mobility (1-3)', titleFa: 'موبیلیتی شانه (۱-۳)', unit: 'score 1-3', hasSecondary: false, guideEn: '3 = fists within 1 hand-length behind back, 2 = <=1.5, 1 = >1.5.', guideFa: '۳ = فاصله کم پشت کمر، ۲ = متوسط، ۱ = محدودیت بالا.' },
    { type: 'UPPER_PUSH_EST_1RM', cat: 'STRENGTH', titleEn: 'Upper Push Est. 1RM', titleFa: 'رکورد تخمینی پرس بالاتنه', unit: 'kg', hasSecondary: false, guideEn: 'Estimated 1RM for Barbell/DB Bench Press.', guideFa: 'یک‌تکرار بیشینه پرس سینه (هالتر یا دمبل).' },
    { type: 'LOWER_SQUAT_EST_1RM', cat: 'STRENGTH', titleEn: 'Lower Squat Est. 1RM', titleFa: 'رکورد تخمینی اسکوات', unit: 'kg', hasSecondary: false, guideEn: 'Estimated 1RM for Back/Goblet Squat.', guideFa: 'یک‌تکرار بیشینه اسکوات.' },
    { type: 'COOPER_12MIN_METERS', cat: 'CARDIO', titleEn: 'Cooper 12-Min Run', titleFa: 'آزمون دو ۱۲ دقیقه کوپر', unit: 'meters', hasSecondary: false, guideEn: 'Total distance covered in 12 minutes.', guideFa: 'حداکثر مسافت طی‌شده طی ۱۲ دقیقه بر حسب متر.' },
    { type: 'ROCKPORT_1MILE_VO2', cat: 'CARDIO', titleEn: 'Rockport 1-Mile Walk', titleFa: 'آزمون پیاده‌روی ۱ مایل راکپورت', unit: 'minutes', hasSecondary: true, secondaryLabelEn: 'Post-walk HR (bpm)', secondaryLabelFa: 'ضربان قلب پایان (bpm)', guideEn: 'Walk 1 mile (1.61 km) briskly; log time & ending pulse.', guideFa: '۱.۶۱ کیلومتر پیاده‌روی سریع؛ ثبت زمان و ضربان پایان.' }
  ];

  const TIER_META = {
    NEEDS_WORK: { labelEn: 'Needs Foundation', labelFa: 'نیازمند تقویت پایه', percentile: 18 },
    FAIR: { labelEn: 'Fair', labelFa: 'متوسط رو به پایین', percentile: 38 },
    GOOD: { labelEn: 'Good / Healthy', labelFa: 'خوب / استاندارد', percentile: 60 },
    EXCELLENT: { labelEn: 'Excellent', labelFa: 'بسیار خوب', percentile: 82 },
    SUPERIOR: { labelEn: 'Superior Athletic', labelFa: 'عالی / ورزشکاری', percentile: 94 }
  };

  function vo2Tier(vo2, sex) {
    const adj = sex === 'FEMALE' ? vo2 + 5 : vo2;
    if (adj >= 54) return 'SUPERIOR';
    if (adj >= 46) return 'EXCELLENT';
    if (adj >= 39) return 'GOOD';
    if (adj >= 33) return 'FAIR';
    return 'NEEDS_WORK';
  }

  function evaluateFitnessTest(type, primaryVal, secondaryVal, profile) {
    // Support legacy 3-arg signature evaluateFitnessTest(type, val, profile)
    let secVal = secondaryVal;
    let profArg = profile;
    if (typeof secondaryVal === 'object' && secondaryVal !== null && profile === undefined) {
      profArg = secondaryVal;
      secVal = null;
    }
    const p = validateProfile(profArg);
    const v = Number(primaryVal) || 0;
    let tier = 'GOOD';
    let derivedMetric = v;
    let derivedLabelEn = String(v);
    let derivedLabelFa = String(v);
    let impEn = 'Solid baseline.';
    let impFa = 'وضعیت پایه مناسب.';
    let citation = 'ACSM Guidelines for Exercise Testing and Prescription';

    if (type === 'RESTING_HR') {
      const hr = clamp(v, 35, 140);
      derivedMetric = hr;
      tier = hr <= 54 ? 'SUPERIOR' : hr <= 62 ? 'EXCELLENT' : hr <= 70 ? 'GOOD' : hr <= 80 ? 'FAIR' : 'NEEDS_WORK';
      derivedLabelEn = `${Math.round(hr)} bpm`;
      derivedLabelFa = `${Math.round(hr)} bpm`;
      impEn = hr > 80 ? 'Elevated RHR suggests prioritizing Zone 2 aerobic base and recovery monitoring.' : 'Healthy resting autonomic tone.';
      impFa = hr > 80 ? 'ضربان استراحت بالاست؛ اولویت با تمرین هوازی منطقه ۲ و پایش ریکاوری باشد.' : 'شاخص استراحت قلبی در وضعیت مطلوب است.';
    } else if (type === 'WAIST_TO_HEIGHT') {
      const w = clamp(v, 45, 180);
      const r = w / p.heightCm;
      derivedMetric = r;
      tier = r < 0.43 ? 'GOOD' : r <= 0.49 ? 'EXCELLENT' : r <= 0.53 ? 'FAIR' : 'NEEDS_WORK';
      derivedLabelEn = `WHtR ${r.toFixed(2)}`;
      derivedLabelFa = `نسبت ${r.toFixed(2)}`;
      impEn = r > 0.50 ? 'Waist-to-height >0.50 indicates central adiposity; pairs well with Zone 2 + gentle deficit.' : 'Waist-to-height <=0.50 falls in low cardiometabolic risk zone.';
      impFa = r > 0.50 ? 'نسبت بالای ۰.۵ است؛ هوازی ملایم و کسری تدریجی پیشنهاد می‌شود.' : 'شاخص دور کمر در محدوده کم‌خطر قرار دارد.';
      citation = 'Ashwell M et al., Obes Rev / WHO Waist-to-Height Guidance';
    } else if (type === 'PUSH_UPS_MAX') {
      const reps = clamp(v, 0, 120);
      const adj = reps + (p.ageYears >= 40 ? 5 : 0);
      tier = p.sex === 'MALE'
        ? (adj >= 36 ? 'SUPERIOR' : adj >= 28 ? 'EXCELLENT' : adj >= 20 ? 'GOOD' : adj >= 13 ? 'FAIR' : 'NEEDS_WORK')
        : (adj >= 30 ? 'SUPERIOR' : adj >= 21 ? 'EXCELLENT' : adj >= 15 ? 'GOOD' : adj >= 9 ? 'FAIR' : 'NEEDS_WORK');
      derivedLabelEn = `${Math.round(reps)} reps`;
      derivedLabelFa = `${Math.round(reps)} تکرار`;
      impEn = tier === 'NEEDS_WORK' ? 'Include higher-rep scapular & horizontal push volume (12–15 reps) before heavy barbell pressing.' : 'Solid upper-body pressing endurance.';
      impFa = tier === 'NEEDS_WORK' ? 'حجم استقامتی پرس (۱۲ تا ۱۵ تکرار) و ثبات کتف پیش از پرس سنگین اضافه شد.' : 'استقامت فشاری بالاتنه در سطح مناسبی است.';
      citation = 'ACSM / Cooper Institute Push-Up Norms';
    } else if (type === 'PRONE_PLANK_SEC') {
      const sec = clamp(v, 5, 600);
      tier = sec >= 120 ? 'SUPERIOR' : sec >= 90 ? 'EXCELLENT' : sec >= 60 ? 'GOOD' : sec >= 35 ? 'FAIR' : 'NEEDS_WORK';
      derivedLabelEn = `${Math.round(sec)}s hold`;
      derivedLabelFa = `${Math.round(sec)} ثانیه`;
      impEn = sec < 45 ? 'Add anti-extension core stabilization (dead bugs, planks) to protect axial lifts.' : 'Strong isometric trunk endurance.';
      impFa = sec < 45 ? 'تمرینات ثبات مرکزی (پلانک، ددباگ) برای ایمنی لیفت‌های محوری اضافه می‌شوند.' : 'استقامت ایزومتریک میان‌تنه قوی است.';
      citation = 'ACSM / McGill Core Endurance Reference';
    } else if (type === 'SIT_AND_REACH_CM') {
      const cm = clamp(v, 0, 65);
      tier = cm >= 38 ? 'SUPERIOR' : cm >= 33 ? 'EXCELLENT' : cm >= 27 ? 'GOOD' : cm >= 21 ? 'FAIR' : 'NEEDS_WORK';
      derivedLabelEn = `${Math.round(cm)} cm`;
      derivedLabelFa = `${Math.round(cm)} سانتی‌متر`;
      impEn = cm < 25 ? 'Limited posterior-chain extensibility: auto-injects hamstring & hip-flexor warm-ups.' : 'Adequate hamstring & lumbar flexibility.';
      impFa = cm < 25 ? 'محدودیت انعطاف زنجیره خلفی: کشش همسترینگ و لگن به گرم‌کردن اضافه شد.' : 'انعطاف همسترینگ و پایین‌کمر مناسب است.';
      citation = 'ACSM Sit-and-Reach Norms (26 cm zero-footline)';
    } else if (type === 'OVERHEAD_SQUAT_SCREEN' || type === 'SHOULDER_MOBILITY_SCREEN') {
      const s = Math.round(clamp(v, 1, 3));
      derivedMetric = s;
      tier = s >= 3 ? 'EXCELLENT' : s >= 2 ? 'GOOD' : 'NEEDS_WORK';
      derivedLabelEn = `Score ${s} / 3`;
      derivedLabelFa = `امتیاز ${s} از ۳`;
      impEn = s === 1 ? 'Movement limitation flagged: substitutes high-mobility barbell variants with goblet/neutral regressions + prep drills.' : 'Cleared for standard compound movement patterns.';
      impFa = s === 1 ? 'محدودیت حرکتی ثبت شد: حرکات ایمن‌تر (گابلت/لندماین) و موبیلیتی فعال شد.' : 'دامنه حرکتی برای الگوهای ترکیبی مناسب است.';
      citation = 'Cook G et al., Functional Movement Screen (FMS) Principles';
    } else if (type === 'COOPER_12MIN_METERS') {
      const dist = clamp(v, 600, 4500);
      const vo2 = clamp((dist - 504.9) / 44.73, 15, 85);
      derivedMetric = vo2;
      tier = vo2Tier(vo2, p.sex);
      derivedLabelEn = `VO2max ${vo2.toFixed(1)}`;
      derivedLabelFa = `VO2max ${vo2.toFixed(1)}`;
      impEn = vo2 < 35 ? 'Lower CRF: lengthens intra-set rest by +30s and schedules progressive Zone 2 cardio.' : 'Strong aerobic capacity supporting higher work density.';
      impFa = vo2 < 35 ? 'استراحت بین ست‌ها ۳۰ ثانیه بیشتر و کاردیو منطقه ۲ اضافه می‌شود.' : 'ظرفیت هوازی بالا از ریکاوری سریع پشتیبانی می‌کند.';
      citation = 'Cooper KH, JAMA 1968;203(3):201-204';
    } else if (type === 'ROCKPORT_1MILE_VO2') {
      const timeMin = clamp(v, 8, 35);
      const hr = clamp(Number(secVal) || 130, 70, 200);
      const weightLb = p.weightKg * 2.20462;
      const sexNum = p.sex === 'MALE' ? 1 : 0;
      const vo2 = clamp(132.853 - 0.0769 * weightLb - 0.3877 * p.ageYears + 6.315 * sexNum - 3.2649 * timeMin - 0.1565 * hr, 15, 75);
      derivedMetric = vo2;
      tier = vo2Tier(vo2, p.sex);
      derivedLabelEn = `VO2max ${vo2.toFixed(1)}`;
      derivedLabelFa = `VO2max ${vo2.toFixed(1)}`;
      impEn = vo2 < 35 ? 'Builds foundational aerobic fitness (150–180 min/wk Zone 2) before HIIT intervals.' : 'Good aerobic recovery base.';
      impFa = vo2 < 35 ? 'ابتدا پایه هوازی (۱۵۰–۱۸۰ دقیقه منطقه ۲) پیش از اینتروال ساخته می‌شود.' : 'پایه هوازی مناسبی برای ریکاوری بین ست‌ها دارید.';
      citation = 'Kline GM et al., Med Sci Sports Exerc. 1987;19(3):253-259 (Rockport 1-Mile)';
    } else {
      const isLower = type === 'LOWER_SQUAT_EST_1RM';
      const w = Math.max(10, v);
      const ratio = w / p.weightKg;
      derivedMetric = ratio;
      tier = isLower
        ? (ratio >= 1.75 ? 'SUPERIOR' : ratio >= 1.45 ? 'EXCELLENT' : ratio >= 1.15 ? 'GOOD' : ratio >= 0.85 ? 'FAIR' : 'NEEDS_WORK')
        : (ratio >= 1.35 ? 'SUPERIOR' : ratio >= 1.10 ? 'EXCELLENT' : ratio >= 0.85 ? 'GOOD' : ratio >= 0.60 ? 'FAIR' : 'NEEDS_WORK');
      derivedLabelEn = `${ratio.toFixed(2)}× BW`;
      derivedLabelFa = `${ratio.toFixed(2)} برابر وزن`;
      impEn = `Calibrates working loads (65–85% of ${Math.round(w)} kg) across rep blocks.`;
      impFa = `وزنه‌های تمرینی بر اساس ۶۵ تا ۸۵٪ از ${Math.round(w)} کیلوگرم تنظیم می‌شوند.`;
      citation = 'ACSM Relative Strength Ratios & Epley 1RM Equation';
    }

    const tm = TIER_META[tier];
    return {
      type,
      rawValue: v,
      secondaryValue: secVal !== null && secVal !== undefined ? Number(secVal) : null,
      derivedMetric,
      tier,
      tierLabelEn: tm.labelEn,
      tierLabelFa: tm.labelFa,
      percentileMid: tm.percentile,
      derivedLabelEn,
      derivedLabelFa,
      implicationEn: impEn,
      implicationFa: impFa,
      citation
    };
  }

  function buildTrainingPlan(profile, assessments, weeklyDays, allowedEquipment, allExercises, latestAssessTs) {
    const p = validateProfile(profile);
    const exp = EXPERIENCES[p.experience] || EXPERIENCES.INTERMEDIATE;
    const days = clamp(Number(weeklyDays) || p.targetDaysPerWeek || 4, exp.minDays, exp.maxDays);
    const periodization = p.experience === 'NOVICE'
      ? { id: 'LINEAR', en: 'Linear Progression', fa: 'پیشرفت خطی (مبتدی)', labelEn: 'Linear Progression' }
      : p.experience === 'INTERMEDIATE'
        ? { id: 'DAILY_UNDULATING', en: 'Daily Undulating (DUP)', fa: 'موجی روزانه (DUP)', labelEn: 'Daily Undulating (DUP)' }
        : { id: 'BLOCK_PERIODIZATION', en: 'Block / Undulating Periodization', fa: 'بلوکی - موجی (پیشرفته)', labelEn: 'Block / Undulating' };

    const weeklySets = p.experience === 'NOVICE' ? '6–10' : p.experience === 'INTERMEDIATE' ? '10–15' : '12–18';
    const byType = {};
    (assessments || []).forEach((a) => { byType[a.type] = a; });

    const lowCore = byType.PRONE_PLANK_SEC && byType.PRONE_PLANK_SEC.tier === 'NEEDS_WORK';
    const lowFlex = byType.SIT_AND_REACH_CM && byType.SIT_AND_REACH_CM.tier === 'NEEDS_WORK';
    const lowSquat = byType.OVERHEAD_SQUAT_SCREEN && Number(byType.OVERHEAD_SQUAT_SCREEN.derivedMetric ?? byType.OVERHEAD_SQUAT_SCREEN.rawValue) <= 1.5;
    const lowShoulder = byType.SHOULDER_MOBILITY_SCREEN && Number(byType.SHOULDER_MOBILITY_SCREEN.derivedMetric ?? byType.SHOULDER_MOBILITY_SCREEN.rawValue) <= 1.5;
    const jointFlag = p.medicalFlags.includes('JOINT_PAIN_BACK_KNEE_SHOULDER');
    const cardioA = byType.COOPER_12MIN_METERS || byType.ROCKPORT_1MILE_VO2;
    const lowCardio = cardioA && (cardioA.tier === 'NEEDS_WORK' || cardioA.tier === 'FAIR');

    const baseRest = p.goal === 'STRENGTH' ? 150 : (lowCardio ? 120 : 90);
    const adaptationsEn = [];
    const adaptationsFa = [];
    const warmupSlugs = [];

    if (lowCardio) {
      adaptationsEn.push('Cardio endurance scored low/fair -> +30s intra-set rest & Zone 2 aerobic priority.');
      adaptationsFa.push('استقامت هوازی نیاز به تقویت دارد ← ۳۰ ثانیه استراحت بیشتر بین ست‌ها و هوازی منطقه ۲.');
    }
    if (lowFlex || lowSquat) {
      warmupSlugs.push('hamstring-stretch', 'kneeling-hip-flexor-stretch', 'cat-cow-stretch');
      adaptationsEn.push('Goblet / Box Squat selected with hamstring & hip-flexor mobility prep (Squat/Flexibility screen).');
      adaptationsFa.push('انتخاب اسکوات گابلت همراه با تمرین موبیلیتی همسترینگ و لگن.');
    }
    if (lowShoulder || jointFlag) {
      warmupSlugs.push('cross-body-shoulder-stretch', 'doorway-chest-stretch');
      adaptationsEn.push('Shoulder/joint flag -> added scapular mobility drills & joint-friendly pressing angles.');
      adaptationsFa.push('محدودیت شانه/مفاصل ← افزودن موبیلیتی کتف و زوایای ایمن‌تر فشاری.');
    }
    if (lowCore) {
      adaptationsEn.push('Core endurance flagged -> prioritized anti-extension core stability sets.');
      adaptationsFa.push('استقامت میان‌تنه پایین ← افزودن تمرینات ثبات ستون فقرات به برنامه.');
    }
    if (!adaptationsEn.length) {
      adaptationsEn.push('Full compound exercise library unlocked based on profile & assessments.');
      adaptationsFa.push('تمامی الگوهای حرکتی پایه و ترکیبی بر اساس ارزیابی شما فعال هستند.');
    }

    const eqSet = allowedEquipment instanceof Set ? allowedEquipment : (Array.isArray(allowedEquipment) ? new Set(allowedEquipment) : null);
    const catalog = Array.isArray(allExercises) ? allExercises : [];
    const pick = (preferred, fallbackMuscle) => {
      if (eqSet && catalog.length) {
        const direct = preferred.find((slug) => {
          const def = catalog.find((e) => e.slug === slug);
          return def && eqSet.has(def.equipment);
        });
        if (direct) return direct;
        const fb = catalog.find((e) => e.primaryMuscle === fallbackMuscle && eqSet.has(e.equipment));
        if (fb) return fb.slug;
      }
      return preferred[0];
    };

    const squatPrimary = (lowSquat || jointFlag) ? ['goblet-squat', 'leg-press', 'bulgarian-split-squat', 'bodyweight-squat'] : ['squat', 'goblet-squat', 'leg-press', 'bodyweight-squat'];
    const pressVert = (lowShoulder || jointFlag) ? ['lateral-raise', 'cable-lateral-raise', 'arnold-press'] : ['overhead-press', 'arnold-press', 'lateral-raise'];
    const chestEx = pick(['bench-press', 'dumbbell-bench-press', 'push-up'], 'CHEST');
    const inclineEx = pick(['incline-dumbbell-press', 'incline-bench-press', 'incline-push-up'], 'CHEST');
    const rowEx = pick(['barbell-row', 'dumbbell-bent-over-row', 'inverted-row'], 'BACK');
    const pullEx = pick(['pull-up', 'lat-pulldown', 'chin-up'], 'BACK');
    const squatEx = pick(squatPrimary, 'QUADS');
    const hingeEx = pick(['romanian-deadlift', 'dumbbell-romanian-deadlift', 'glute-bridge'], 'HAMSTRINGS');
    const shoulderEx = pick(pressVert, 'SHOULDERS');
    const curlEx = pick(['ez-bar-curl', 'hammer-curl', 'bicep-curl'], 'BICEPS');
    const triEx = pick(['tricep-pushdown', 'dumbbell-skull-crusher', 'bench-dip'], 'TRICEPS');
    const calfEx = pick(['standing-calf-raise', 'calf-raise'], 'CALVES');
    const coreEx = pick(['plank', 'dead-bug', 'hanging-knee-raise'], 'CORE');

    const repHeavy = p.goal === 'STRENGTH' ? '4-6' : '6-8';
    const repMod = p.goal === 'ENDURANCE' ? '12-15' : '8-12';

    let schedule;
    if (days <= 3) {
      schedule = Array.from({ length: days }, (_, i) => {
        const d = i + 1;
        const lbl = d === 1 ? 'A' : d === 2 ? 'B' : 'C';
        return {
          dayNumber: d,
          focusEn: `Full Body ${lbl}`,
          focusFa: `کل بدن ${lbl}`,
          repRange: (periodization.id === 'DAILY_UNDULATING' && d === 2) ? repHeavy : repMod,
          rpe: 'RPE 7.5–8.5',
          restSeconds: baseRest,
          warmupSlugs: [...new Set(warmupSlugs)],
          slugs: [...new Set([squatEx, chestEx, rowEx, hingeEx, shoulderEx, (lowCore || d % 2 === 1) ? coreEx : curlEx])],
          setsPerExercise: 3
        };
      });
    } else {
      const templates = [
        { dayNumber: 1, focusEn: 'Upper Strength / Push-Pull', focusFa: 'بالاتنه قدرتی', repRange: repHeavy, rpe: 'RPE 8–8.5', restSeconds: baseRest + 30, slugs: [chestEx, rowEx, shoulderEx, pullEx, triEx] },
        { dayNumber: 2, focusEn: 'Lower Strength & Core', focusFa: 'پایین‌تنه قدرتی و میان‌تنه', repRange: repHeavy, rpe: 'RPE 8–8.5', restSeconds: baseRest + 30, slugs: [squatEx, hingeEx, calfEx, coreEx] },
        { dayNumber: 3, focusEn: 'Upper Hypertrophy', focusFa: 'بالاتنه هایپرتروفی', repRange: repMod, rpe: 'RPE 8–9', restSeconds: baseRest, slugs: [inclineEx, pullEx, shoulderEx, curlEx, triEx] },
        { dayNumber: 4, focusEn: 'Lower Hypertrophy & Posterior', focusFa: 'پایین‌تنه هایپرتروفی', repRange: repMod, rpe: 'RPE 8–9', restSeconds: baseRest, slugs: [hingeEx, squatEx, calfEx, coreEx] },
        { dayNumber: 5, focusEn: 'Pull & Rear Delts', focusFa: 'روز کششی و پشت', repRange: repMod, rpe: 'RPE 8–9', restSeconds: baseRest, slugs: [pullEx, rowEx, curlEx, coreEx] },
        { dayNumber: 6, focusEn: 'Push & Conditioning', focusFa: 'روز فشاری و کاندیشنینگ', repRange: repMod, rpe: 'RPE 8–9', restSeconds: baseRest, slugs: [chestEx, inclineEx, shoulderEx, triEx] }
      ];
      schedule = templates.slice(0, days).map((t) => Object.assign({}, t, {
        warmupSlugs: [...new Set(warmupSlugs)],
        slugs: [...new Set(t.slugs)],
        setsPerExercise: 3
      }));
    }

    const cardioMinutes = p.goal === 'ENDURANCE' ? 210 : p.goal === 'FAT_LOSS' ? (lowCardio ? 180 : 150) : (lowCardio ? 150 : 90);
    const daysSince = latestAssessTs ? Math.round((Date.now() - latestAssessTs) / 86400000) : null;
    const reassessmentRecommended = !latestAssessTs || (daysSince !== null && daysSince >= 42);
    const reassessmentReasonEn = !latestAssessTs
      ? 'Initial baseline assessments needed to replace default estimates.'
      : daysSince >= 42
        ? `Last assessment was ${daysSince} days ago (6+ weeks); time to re-test.`
        : `Assessment is current (${daysSince}d old); next check-in in ${Math.max(1, 42 - daysSince)} days.`;
    const reassessmentReasonFa = !latestAssessTs
      ? 'برای تنظیم دقیق برنامه بر اساس توان واقعی شما، انجام ارزیابی پایه توصیه می‌شود.'
      : daysSince >= 42
        ? `از آخرین ارزیابی ${daysSince} روز گذشته (بیش از ۶ هفته)؛ زمان آزمون مجدد فرا رسیده است.`
        : `ارزیابی شما به‌روز است؛ بازبینی بعدی در ${Math.max(1, 42 - daysSince)} روز آینده.`;

    return {
      periodization,
      daysPerWeek: days,
      weeklySets,
      cardioMinutesPerWeek: cardioMinutes,
      adaptationsEn,
      adaptationsFa,
      schedule,
      reassessmentRecommended,
      reassessmentReasonEn,
      reassessmentReasonFa
    };
  }

  function evaluateProgression(workouts, recentMetrics, targetRepCeiling) {
    const ceil = targetRepCeiling || 10;
    const completed = (workouts || []).filter((w) => w.finishedAt).sort((a, b) => b.startedAt - a.startedAt);
    if (!completed.length) return [];

    const metrics = (recentMetrics || []).slice().sort((a, b) => (a.timestampMs || 0) - (b.timestampMs || 0));
    const latest = metrics[metrics.length - 1];
    const rhrs = metrics.map((m) => m.restingHr).filter((x) => x !== null && x !== undefined).slice(-5);
    const rhrBase = rhrs.length >= 3 ? rhrs.slice(0, -1).reduce((s, x) => s + x, 0) / (rhrs.length - 1) : null;
    const rhrElevated = latest && latest.restingHr != null && rhrBase != null && (latest.restingHr - rhrBase >= 7);
    const sleepLow = latest && latest.sleepHours != null && latest.sleepHours < 5.8;

    const bySlug = new Map();
    completed.slice(0, 14).forEach((w) => {
      (w.exercises || []).forEach((ex) => {
        const doneSets = (ex.sets || []).filter((s) => s.done);
        if (doneSets.length) {
          if (!bySlug.has(ex.slug)) bySlug.set(ex.slug, []);
          bySlug.get(ex.slug).push({ name: ex.name, sets: doneSets });
        }
      });
    });

    const out = [];
    for (const [slug, apps] of [...bySlug.entries()].slice(0, 8)) {
      const name = apps[0].name;
      const last = apps[0].sets;
      const prev = apps[1] ? apps[1].sets : null;
      const topW = Math.max(...last.map((s) => Number(s.kg) || 0));
      const lastMinReps = Math.min(...last.map((s) => Number(s.reps) || 0));
      const prevMinReps = prev ? Math.min(...prev.map((s) => Number(s.reps) || 0)) : 0;
      const rpes = last.map((s) => s.rpe).filter((r) => r != null);
      const avgRpe = rpes.length ? rpes.reduce((s, x) => s + x, 0) / rpes.length : null;

      if (rhrElevated || sleepLow || (avgRpe != null && avgRpe >= 9.5 && lastMinReps < ceil - 2)) {
        const deloadW = Math.round((topW * 0.70) / 2.5) * 2.5;
        out.push({
          slug, name, action: 'DELOAD_FATIGUE',
          actionLabelEn: 'Deload (-30%)', actionLabelFa: 'دیلود (-۳۰٪)',
          suggestedWeightKg: deloadW,
          reasonEn: 'High fatigue markers (RPE/sleep/RHR) detected -> reduce load ~30% for 1 recovery week.',
          reasonFa: 'نشانه‌های خستگی بالا مشاهده شد ← یک هفته دیلود با کاهش ۳۰٪ وزنه پیشنهاد می‌شود.'
        });
      } else if (prev && lastMinReps >= ceil + 2 && prevMinReps >= ceil + 2 && (avgRpe == null || avgRpe <= 8.8)) {
        let bumped = Math.round((topW * 1.05) / 2.5) * 2.5;
        if (bumped <= topW) bumped = topW + 2.5;
        out.push({
          slug, name, action: 'INCREASE_LOAD',
          actionLabelEn: 'Increase Load (2-for-2)', actionLabelFa: 'افزایش وزنه (قانون ۲-در-۲)',
          suggestedWeightKg: bumped,
          reasonEn: `ACSM 2-for-2 Rule met: exceeded ${ceil} reps by >=2 across 2 consecutive sessions.`,
          reasonFa: `شرط قانون ۲-در-۲ ACSM برقرار است: در ۲ جلسه متوالی حداقل ۲ تکرار بیش از هدف انجام شد.`
        });
      } else {
        out.push({
          slug, name, action: 'HOLD_AND_CONSOLIDATE',
          actionLabelEn: 'Consolidate', actionLabelFa: 'تثبیت و تکرار',
          suggestedWeightKg: topW,
          reasonEn: `Target ${topW} kg until hitting ${ceil + 2} clean reps on all working sets for 2 sessions.`,
          reasonFa: `حفظ وزنه ${topW} ک‌گ تا رسیدن به ${ceil + 2} تکرار تمیز در ۲ جلسه متوالی.`
        });
      }
    }
    return out;
  }

  function buildAuditTrail(profile, energy, macros, activeProtoEval, assessments, plan) {
    const p = validateProfile(profile);
    const tier = ACTIVITY_TIERS[p.activityTier] || ACTIVITY_TIERS.MODERATE;
    const goalObj = GOALS[p.goal] || GOALS.RECOMPOSITION;
    const expObj = EXPERIENCES[p.experience] || EXPERIENCES.INTERMEDIATE;
    const assessList = assessments || [];
    const assessEn = assessList.length ? assessList.map((a) => `${a.titleEn || a.type}: ${a.tier}`).join(', ') : 'No tests logged yet (using baseline experience rules)';
    const assessFa = assessList.length ? assessList.map((a) => `${a.titleFa || a.type}: ${a.tierLabelFa || a.tier}`).join('، ') : 'هنوز آزمونی ثبت نشده (الگوی پایه)';

    const entries = [
      {
        id: 'audit_energy',
        titleEn: 'Energy & Calorie Target',
        titleFa: 'تنظیم انرژی و کالری روزانه',
        inputsUsedEn: `Sex: ${p.sex}, Age: ${p.ageYears}, Weight: ${p.weightKg} kg, Height: ${p.heightCm} cm${p.bodyFatPct != null ? `, BF%: ${p.bodyFatPct}%` : ''}, Activity: ${tier.labelEn}, Goal: ${goalObj.labelEn}`,
        inputsUsedFa: `سن: ${p.ageYears}، وزن: ${p.weightKg} ک‌گ، قد: ${p.heightCm} س‌م${p.bodyFatPct != null ? `، چربی: ${p.bodyFatPct}٪` : ''}، فعالیت: ${tier.labelFa}، هدف: ${goalObj.labelFa}`,
        indicatorsEn: `BMR = ${energy.bmrKcal} kcal | Effective TDEE = ${energy.effectiveTdeeKcal} kcal | Target = ${energy.targetDailyKcal} kcal (${energy.rawGoalDeltaKcal >= 0 ? '+' : ''}${energy.rawGoalDeltaKcal} goal, ${energy.emaFeedbackDeltaKcal >= 0 ? '+' : ''}${energy.emaFeedbackDeltaKcal} EMA)`,
        indicatorsFa: `متابولیسم پایه = ${energy.bmrKcal} | مصرف کل = ${energy.effectiveTdeeKcal} | هدف = ${energy.targetDailyKcal} کالری`,
        formulaAndCitation: `${energy.formulaCitation} | ${CITATION_ISSN_DIETS}`,
        triggerRuleEn: `Auto-adjusts ±50–150 kcal if 14-day weight EMA diverges >30% from ${energy.targetWeeklyChangeKg.toFixed(2)} kg/wk; never drops below ${energy.safetyFloorKcal} kcal safety floor.`,
        triggerRuleFa: `در صورت انحراف بیش از ۳۰٪ میانگین ۱۴ روزه از نرخ هدف، کالری ±۵۰ تا ۱۵۰ تنظیم و کف ایمنی (${energy.safetyFloorKcal} کالری) حفظ می‌شود.`
      },
      {
        id: 'audit_macros',
        titleEn: 'Macronutrients & 21 DRI Micronutrient Floors',
        titleFa: 'توزیع درشت‌مغذی‌ها و کف ۲۱ ریزمغذی',
        inputsUsedEn: `Target ${energy.targetDailyKcal} kcal, Weight ${p.weightKg} kg, Sex ${p.sex}, Age ${p.ageYears}`,
        inputsUsedFa: `کالری هدف ${energy.targetDailyKcal}، وزن ${p.weightKg} ک‌گ، سن ${p.ageYears}`,
        indicatorsEn: `Protein ${macros.proteinG}g · Carbs ${macros.carbsG}g · Fat ${macros.totalFatG}g (Sat <=${macros.maxSaturatedFatG}g) · Fiber ${macros.fiberG}g · Water ${macros.waterMl}ml`,
        indicatorsFa: `پروتئین ${macros.proteinG}گ · کربوهیدرات ${macros.carbsG}گ · چربی ${macros.totalFatG}گ · فیبر ${macros.fiberG}گ · آب ${macros.waterMl} میلی‌لیتر`,
        formulaAndCitation: `${CITATION_ISSN_PROTEIN}; ${CITATION_WHO_SAT_FAT}; ${CITATION_DRI_MACROS}`,
        triggerRuleEn: 'Flags daily micronutrients <70% DRI/AI as low-intake risk and >UL as upper-limit caution.',
        triggerRuleFa: 'ریزمغذی‌های کمتر از ۷۰٪ استاندارد با هشدار کمبود و بیش از UL با هشدار ایمنی مشخص می‌شوند.'
      }
    ];

    if (activeProtoEval) {
      entries.push({
        id: 'audit_protocol',
        titleEn: `Dietary Protocol Screening: ${activeProtoEval.spec.titleEn}`,
        titleFa: `ارزیابی رژیم غذایی: ${activeProtoEval.spec.titleFa}`,
        inputsUsedEn: `Medical flags: ${p.medicalFlags.length ? p.medicalFlags.join(', ') : 'None'}, Goal: ${goalObj.labelEn}, Experience: ${expObj.labelEn}`,
        inputsUsedFa: `موارد پزشکی: ${p.medicalFlags.length ? p.medicalFlags.join('، ') : 'ندارد'}، هدف: ${goalObj.labelFa}`,
        indicatorsEn: `Status: ${activeProtoEval.status} (Fit Score ${activeProtoEval.fitScore}/100) · ${activeProtoEval.reasonsEn[0] || ''}`,
        indicatorsFa: `وضعیت: ${activeProtoEval.status} (امتیاز ${activeProtoEval.fitScore}/۱۰۰) · ${activeProtoEval.reasonsFa[0] || ''}`,
        formulaAndCitation: 'Clinical Contraindication & Sustainability Screening (ISSN / WHO / Clinical Nutrition)',
        triggerRuleEn: activeProtoEval.spec.monitoringCriteriaEn,
        triggerRuleFa: activeProtoEval.spec.monitoringCriteriaFa
      });
    }

    entries.push({
      id: 'audit_training',
      titleEn: 'Training Periodization & Auto-Regulation',
      titleFa: 'دوره‌بندی تمرین و تنظیم خودکار',
      inputsUsedEn: `Experience: ${expObj.labelEn}, Days: ${plan.daysPerWeek}/wk, Assessments: ${assessEn}`,
      inputsUsedFa: `سابقه: ${expObj.labelFa}، ${plan.daysPerWeek} روز/هفته، آزمون‌ها: ${assessFa}`,
      indicatorsEn: `Model: ${plan.periodization.en} · Volume: ${plan.weeklySets} sets/muscle/wk · Cardio: ${plan.cardioMinutesPerWeek} min/wk`,
      indicatorsFa: `مدل: ${plan.periodization.fa} · حجم: ${plan.weeklySets} ست/هفته · هوازی: ${plan.cardioMinutesPerWeek} دقیقه`,
      formulaAndCitation: `${CITATION_ACSM_PROGRESSION} & Rockport/Cooper VO2max Equations`,
      triggerRuleEn: 'ACSM 2-for-2 Rule upgrades loads (+2.5–5%) after 2 sessions exceeding reps; fatigue/RHR spike triggers deload; reassessment due every 6 weeks.',
      triggerRuleFa: 'قانون ۲-در-۲ ACSM پس از ۲ جلسه عبور از تکرار هدف وزن را افزایش می‌دهد و هر ۶ هفته آزمون مجدد پیشنهاد می‌شود.'
    });

    return entries;
  }

  function epley1Rm(weightKg, reps) {
    const w = Number(weightKg) || 0;
    const r = Number(reps) || 0;
    if (w <= 0 || r <= 0) return 0;
    if (r === 1) return w;
    return w * (1 + r / 30);
  }

  function localDayStamp(ms) {
    const d = new Date(ms);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function computeStreak(workouts, restDays) {
    const completed = (workouts || []).filter((w) => w.finishedAt);
    if (!completed.length) return 0;
    const trainedDays = new Set(completed.map((w) => localDayStamp(w.startedAt)));
    const restSet = new Set(Array.isArray(restDays) ? restDays : [5]);
    const cursor = new Date();
    cursor.setHours(12, 0, 0, 0);
    if (!trainedDays.has(localDayStamp(cursor.getTime()))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    let streak = 0;
    for (let i = 0; i < 365; i++) {
      const stamp = localDayStamp(cursor.getTime());
      const jsDow = cursor.getDay(); // 0=Sun..6=Sat
      const isoDow = jsDow === 0 ? 7 : jsDow; // 1=Mon..7=Sun
      if (trainedDays.has(stamp)) streak++;
      else if (!restSet.has(isoDow)) break;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  // Exact 21 badges matching GymRepository.evaluateBadges
  function evaluateBadges(workouts, routinesCount, foodCount, waterDaysCount, restDays) {
    const completed = (workouts || []).filter((w) => w.finishedAt);
    const workoutCount = completed.length;
    const totalSets = completed.reduce((sum, w) => sum + (w.exercises || []).reduce((s2, e) => s2 + (e.sets || []).filter((st) => st.done).length, 0), 0);
    const totalKg = completed.reduce((sum, w) => sum + (w.exercises || []).reduce((s2, e) => s2 + (e.sets || []).filter((st) => st.done).reduce((s3, st) => s3 + ((Number(st.kg) || 0) * (Number(st.reps) || 0)), 0), 0), 0);
    const totalTonnes = totalKg / 1000;
    const totalHours = completed.reduce((sum, w) => sum + (w.durationSec || 0), 0) / 3600;
    const streak = computeStreak(workouts, restDays);
    const earlyBird = completed.some((w) => new Date(w.startedAt).getHours() < 7);
    const heavyDay = completed.some((w) => {
      const vol = (w.exercises || []).reduce((s2, e) => s2 + (e.sets || []).filter((st) => st.done).reduce((s3, st) => s3 + ((Number(st.kg) || 0) * (Number(st.reps) || 0)), 0), 0);
      return vol >= 10000;
    });
    const uniqueEx = new Set();
    completed.forEach((w) => (w.exercises || []).forEach((e) => uniqueEx.add(e.slug)));

    return [
      { id: 'firstStep', title: 'First step', desc: 'Opened Varzin and started your journey', key: 'firstStep', unlocked: true, prog: '1/1' },
      { id: 'firstWorkout', title: 'First Lift', desc: 'Complete your first workout', key: 'firstWorkout', unlocked: workoutCount >= 1, prog: `${Math.min(workoutCount, 1)}/1` },
      { id: 'firstRoutine', title: 'Planner', desc: 'Create or customize a routine', key: 'firstRoutine', unlocked: routinesCount >= 1, prog: `${Math.min(routinesCount, 1)}/1` },
      { id: 'firstRecord', title: 'First PR', desc: 'Set your first personal record', key: 'firstRecord', unlocked: workoutCount >= 1 && totalSets >= 1, prog: workoutCount >= 1 && totalSets >= 1 ? '1/1' : '0/1' },
      { id: 'workouts10', title: '10 Sessions', desc: 'Complete 10 logged workouts', key: 'workouts10', unlocked: workoutCount >= 10, prog: `${Math.min(workoutCount, 10)}/10` },
      { id: 'workouts50', title: '50 Sessions', desc: 'Complete 50 logged workouts', key: 'workouts50', unlocked: workoutCount >= 50, prog: `${Math.min(workoutCount, 50)}/50` },
      { id: 'workouts100', title: 'Century Club', desc: 'Complete 100 logged workouts', key: 'workouts100', unlocked: workoutCount >= 100, prog: `${Math.min(workoutCount, 100)}/100` },
      { id: 'streak3', title: '3-Day Spark', desc: 'Maintain a 3-day streak', key: 'streak3', unlocked: streak >= 3, prog: `${Math.min(streak, 3)}/3` },
      { id: 'streak7', title: 'Week Warrior', desc: 'Maintain a 7-day streak', key: 'streak7', unlocked: streak >= 7, prog: `${Math.min(streak, 7)}/7` },
      { id: 'streak30', title: '30-Day Iron', desc: 'Maintain a 30-day streak', key: 'streak30', unlocked: streak >= 30, prog: `${Math.min(streak, 30)}/30` },
      { id: 'sets100', title: '100 Sets', desc: 'Log 100 completed sets', key: 'sets100', unlocked: totalSets >= 100, prog: `${Math.min(totalSets, 100)}/100` },
      { id: 'sets1000', title: '1,000 Sets', desc: 'Log 1,000 completed sets', key: 'sets1000', unlocked: totalSets >= 1000, prog: `${Math.min(totalSets, 1000)}/1000` },
      { id: 'tonne1', title: 'First Tonne', desc: 'Lift 1,000 kg total volume', key: 'tonne1', unlocked: totalTonnes >= 1, prog: `${Math.min(totalTonnes, 1).toFixed(1)}/1t` },
      { id: 'tonnes10', title: '10 Tonnes', desc: 'Lift 10,000 kg total volume', key: 'tonnes10', unlocked: totalTonnes >= 10, prog: `${Math.min(totalTonnes, 10).toFixed(1)}/10t` },
      { id: 'tonnes100', title: '100 Tonnes', desc: 'Lift 100,000 kg total volume', key: 'tonnes100', unlocked: totalTonnes >= 100, prog: `${Math.min(totalTonnes, 100).toFixed(0)}/100t` },
      { id: 'hours10', title: '10 Hours', desc: 'Train for 10 total hours', key: 'hours10', unlocked: totalHours >= 10, prog: `${Math.min(totalHours, 10).toFixed(1)}/10h` },
      { id: 'exercises75', title: 'Explorer', desc: 'Log 75 unique exercises', key: 'exercises75', unlocked: uniqueEx.size >= 75, prog: `${Math.min(uniqueEx.size, 75)}/75` },
      { id: 'earlyBird', title: 'Early Bird', desc: 'Start a workout before 7:00 AM', key: 'earlyBird', unlocked: earlyBird, prog: earlyBird ? 'Unlocked' : '0/1' },
      { id: 'heavyDay', title: 'Heavy Day', desc: 'Lift 10+ tonnes in one session', key: 'heavyDay', unlocked: heavyDay, prog: heavyDay ? 'Unlocked' : '0/1' },
      { id: 'food1', title: 'First Fuel', desc: 'Log your first meal', key: 'food1', unlocked: foodCount >= 1, prog: `${Math.min(foodCount, 1)}/1` },
      { id: 'water30', title: 'Hydrated', desc: 'Log water across 30 days', key: 'water30', unlocked: waterDaysCount >= 30, prog: `${Math.min(waterDaysCount, 30)}/30` }
    ];
  }

  // Exact Barbell Plates breakdown matching ToolsScreen / SessionScreen
  function computeBarbellPlates(targetKg, barKg) {
    const bar = Number(barKg) || 20;
    let perSide = Math.max(0, (Number(targetKg) - bar) / 2);
    const denoms = [25, 20, 15, 10, 5, 2.5, 1.25];
    const plates = [];
    for (const d of denoms) {
      const count = Math.floor((perSide + 0.01) / d);
      if (count > 0) {
        plates.push({ kg: d, count });
        perSide -= count * d;
      }
    }
    return { barKg: bar, plates, remainderKg: Number((perSide * 2).toFixed(2)) };
  }

  // Exercise How-To Steps matching ExerciseCatalogue.kt
  const MUSCLE_STEPS = {
    CHEST: ['Set your shoulder blades back and down against the bench or floor.', 'Grip comfortably outside shoulder width with wrists stacked over elbows.', 'Lower the weight under control for 2–3 seconds toward the mid-chest line.', 'Drive evenly through your feet and press back up without flaring elbows excessively.'],
    BACK: ['Brace your torso and establish a stable grip on the bar, handles, or dumbbells.', 'Initiate each rep by depressing and retracting your shoulder blades.', 'Pull with your elbows rather than your hands until peak upper-back contraction.', 'Pause briefly at the top, then return smoothly to a full lat stretch.'],
    SHOULDERS: ['Stack your ribcage over your pelvis and brace your abs before lifting.', 'Avoid shrugging your upper traps at the start of the movement.', 'Move along the scapular plane with smooth, controlled tempo.', 'Lower slowly back to the starting position without dropping tension.'],
    BICEPS: ['Pin your upper arms steadily at your sides without leaning backward.', 'Curl upward smoothly by flexing the elbow while keeping wrists neutral.', 'Squeeze the biceps firmly at the top for half a second.', 'Lower under full control until the arms reach near-full extension.'],
    TRICEPS: ['Fix your elbows in space and keep upper arms stationary throughout.', 'Lower or bend slowly to achieve a deep stretch across the long head.', 'Extend cleanly to lockout by contracting the triceps without torso sway.', 'Control the return path to keep constant tension on the muscle.'],
    QUADS: ['Plant your feet firmly shoulder-width apart and brace your midsection.', 'Break at the knees and hips together while keeping your chest proud.', 'Descend to full comfortable depth with knees tracking over toes.', 'Drive upward through the midfoot while maintaining an upright torso.'],
    HAMSTRINGS: ['Maintain a soft knee bend and lock your spine in a neutral position.', 'Push your hips straight backward until you feel a strong hamstring stretch.', 'Keep the weight close to your legs throughout the descent.', 'Drive hips forward explosively to stand tall without hyperextending.'],
    GLUTES: ['Align heels directly under knees when seated or planted on the floor.', 'Brace ribs down and tuck the pelvis slightly at the top of each rep.', 'Pause for 1 full second at peak glute squeeze.', 'Lower under control without losing spinal alignment.'],
    CORE: ['Exhale lightly to pull your ribcage down and engage your deep core.', 'Prevent your lower back from arching away from neutral.', 'Perform each repetition smoothly without using hip momentum.', 'Hold peak contraction briefly before returning with control.'],
    CALVES: ['Place the balls of your feet securely on the edge of the platform or floor.', 'Lower your heels fully and pause 2 seconds to eliminate bounce.', 'Press powerfully onto your big toes to reach full plantarflexion.', 'Hold the top peak for 1 second before descending slowly.'],
    FOREARMS: ['Keep your elbows anchored and wrists aligned smoothly.', 'Move only at the wrist or grip joints through a complete range of motion.', 'Avoid rushing the lowering phase so forearm flexors/extensors stay loaded.'],
    CARDIO: ['Establish an upright posture with relaxed shoulders before picking up pace.', 'Find a sustainable cadence and coordinate steady nasal/mouth breathing.', 'Stay light on your feet or smooth through the stroke for the entire interval.']
  };

  const MUSCLE_STEPS_LOC = {
    FA: {
      CHEST: ['کتف‌ها را به عقب و پایین روی نیمکت یا زمین ثابت کنید.', 'هالتر یا دمبل را کمی بازتر از عرض شانه بگیرید و مچ‌ها را هم‌راستای آرنج نگه دارید.', 'وزنه را با کنترل در ۲ تا ۳ ثانیه تا خط وسط سینه پایین بیاورید.', 'با فشار یکنواخت پاها وزنه را به بالا پرس کنید و آرنج‌ها را بیش از حد باز نکنید.'],
      BACK: ['میان‌تنه را سفت کنید و میله یا دستگیره‌ها را محکم بگیرید.', 'هر تکرار را با پایین و عقب کشیدن کتف‌ها شروع کنید.', 'به‌جای دست‌ها، با آرنج بکشید تا به اوج انقباض پشت برسید.', 'بالا کمی مکث کنید و با کنترل به کشش کامل زیربغل برگردید.'],
      SHOULDERS: ['قفسه سینه را هم‌راستای لگن قرار دهید و شکم را قبل از شروع منقبض کنید.', 'در ابتدای حرکت از بالا انداختن شانه‌ها (کول) خودداری کنید.', 'حرکت را در راستای طبیعی کتف و با ریتم آرام و کنترل‌شده انجام دهید.', 'وزنه را آهسته به نقطه شروع برگردانید و تنش را حفظ کنید.'],
      BICEPS: ['بازوها را کنار بدن ثابت نگه دارید و به عقب خم نشوید.', 'آرنج را بدون حرکت اضافی خم کنید و مچ‌ها را خنثی نگه دارید.', 'در بالای حرکت جلو بازو را نیم ثانیه محکم منقبض کنید.', 'وزنه را با کنترل کامل تا کشش نزدیک به کامل پایین بیاورید.'],
      TRICEPS: ['آرنج‌ها را در فضا ثابت نگه دارید و بازو را جابه‌جا نکنید.', 'با کنترل آرنج را خم کنید تا کشش عمیق پشت بازو حس شود.', 'بدون تاب خوردن بدن، با انقباض پشت بازو دست را کامل صاف کنید.', 'بازگشت را کنترل کنید تا تنش مداوم روی عضله باقی بماند.'],
      QUADS: ['پاها را به اندازه عرض شانه محکم روی زمین بگذارید و شکم را سفت کنید.', 'همزمان از زانو و لگن خم شوید و سینه را بالا نگه دارید.', 'تا عمق راحت و کامل پایین بروید؛ زانوها هم‌راستای پنجه حرکت کنند.', 'با فشار از میانه کف پا و تنه صاف به بالا برگردید.'],
      HAMSTRINGS: ['زانوها را کمی نرم نگه دارید و ستون فقرات را کاملاً خنثی قفل کنید.', 'لگن را صاف به عقب بکشید تا کشش واضح در پشت ران حس شود.', 'وزنه را در طول پایین آمدن نزدیک به پاها نگه دارید.', 'با فشار انفجاری لگن به جلو صاف بایستید بدون گودی کمر اضافه.'],
      GLUTES: ['پاشنه پا را دقیقاً زیر زانو تنظیم کنید.', 'دنده‌ها را پایین و شکم را سفت کنید و بالای حرکت لگن را کمی جمع کنید.', 'در اوج انقباض سرینی ۱ ثانیه کامل مکث کنید.', 'با کنترل و بدون به‌هم ریختن فرم کمر پایین بیاورید.'],
      CORE: ['با بازدم ملایم دنده‌ها را پایین بکشید تا عضلات عمقی شکم فعال شوند.', 'اجازه ندهید گودی کمر از حالت خنثی خارج شود.', 'هر تکرار را بدون ضربه و تاب لگن انجام دهید.', 'در اوج انقباض لحظه‌ای مکث کنید و آرام برگردید.'],
      CALVES: ['سینه پا را محکم روی لبه سکو یا زمین قرار دهید.', 'پاشنه را کامل پایین بیاورید و ۲ ثانیه مکث کنید تا جهش حذف شود.', 'با قدرت روی پنجه بلند شوید تا انقباض کامل ساق رخ دهد.', 'بالا ۱ ثانیه مکث کنید و به آرامی پایین بروید.'],
      FOREARMS: ['آرنج‌ها را ثابت نگه دارید و مچ‌ها را در یک راستا قرار دهید.', 'حرکت را فقط از مچ یا پنجه و در دامنه کامل انجام دهید.', 'مرحله پایین آوردن را آرام انجام دهید تا تنش ساعد حفظ شود.'],
      CARDIO: ['قبل از افزایش سرعت، قامت صاف و شانه‌های ریلکس داشته باشید.', 'ریتم پایدار پیدا کنید و تنفس منظم از بینی و دهان را هماهنگ کنید.', 'در طول کل بازه حرکت را نرم و پیوسته نگه دارید.'],
      _ROPES: ['طناب‌ها را محکم ببندید و هر انتها را با یک دست بگیرید.', 'عقب بروید تا طناب‌ها تقریباً کشیده شوند و زانوها را کمی خم کنید.', 'در وضعیت نیم‌اسکوات با سینه بالا قرار بگیرید.', 'طناب‌ها را به‌صورت متناوب بالا و پایین بزنید تا موج ایجاد شود.', 'میان‌تنه را منقبض نگه دارید و در کل ست موج‌ها را حفظ کنید.']
    },
    AR: {
      CHEST: ['ثبّت لوحي الكتف للخلف والأسفل على المقعد أو الأرض.', 'أمسك بمسافة أوسع قليلًا من الكتفين مع محاذاة المعصم والمرفق.', 'أنزل الوزن بتحكم خلال ٢ إلى ٣ ثوانٍ نحو منتصف الصدر.', 'ادفع بالتساوي من القدمين للأعلى دون فتح المرفقين بشكل مفرط.'],
      BACK: ['شد الجذع وأمسك البار أو المقابض بثبات.', 'ابدأ كل تكرار بخفض وضم لوحي الكتف.', 'اسحب بالمرفقين وليس باليدين حتى ذروة انقباض الظهر.', 'توقف قليلًا بالأعلى ثم عد بسلاسة لتمدد كامل.'],
      SHOULDERS: ['حاذي القفص الصدري فوق الحوض وشد البطن قبل الرفع.', 'تجنب رفع الأكتاف للأعلى عند بداية الحركة.', 'تحرك في مستوى الكتف بإيقاع سلس ومتحكم.', 'أنزل ببطء إلى وضع البداية مع الحفاظ على التوتر العضلي.'],
      BICEPS: ['ثبّت الذراعين العلويتين بجانب جسمك دون الميل للخلف.', 'اثنِ المرفق بسلاسة مع إبقاء المعصم مستقيمًا.', 'اعصر عضلة البايسبس بالأعلى لنصف ثانية.', 'أنزل بتحكم كامل حتى تقترب الذراعان من الامتداد.'],
      TRICEPS: ['ثبّت المرفقين وحافظ على الذراع العلوية ساكنة طوال الحركة.', 'اثنِ ببطء للوصول إلى تمدد عميق في الترايسبس.', 'مدّ الذراع للانقباض الكامل دون تمايل الجذع.', 'تحكم في العودة للحفاظ على توتر مستمر.'],
      QUADS: ['ثبّت القدمين بعرض الكتفين وشد عضلات الوسط.', 'اثنِ الركبتين والوركين معًا مع إبقاء الصدر مرتفعًا.', 'انزل بعمق مريح مع تتبع الركبتين لاتجاه الأصابع.', 'ادفع للأعلى من منتصف القدم مع الحفاظ على استقامة الجذع.'],
      HAMSTRINGS: ['حافظ على انحناء بسيط بالركبة وعمود فقري محايد.', 'ادفع الوركين للخلف حتى تشعر بتمدد قوي في الفخذ الخلفي.', 'أبقِ الوزن قريبًا من الساقين أثناء النزول.', 'ادفع الوركين للأمام للوقوف باستقامة دون فرط تقوس.'],
      GLUTES: ['حاذي الكعبين مباشرة تحت الركبتين.', 'شد البطن واجمع الحوض قليلًا عند أعلى الحركة.', 'توقف لثانية كاملة عند ذروة انقباض الأرداف.', 'أنزل بتحكم دون فقدان استقامة الظهر.'],
      CORE: ['ازفر برفق لسحب القفص الصدري للأسفل وتفعيل الجذع العميق.', 'امنع أسفل الظهر من التقوس المفرط.', 'أدِّ كل تكرار بسلاسة دون اندفاع من الوركين.', 'توقف لحظة عند ذروة الانقباض ثم عد بتحكم.'],
      CALVES: ['ضع مشط القدم بثبات على حافة المنصة أو الأرض.', 'أنزل الكعب بالكامل وتوقف ثانيتين لإلغاء الارتداد.', 'اضغط بقوة على أصابع القدم للانقباض الكامل.', 'ثبت بالأعلى ثانية واحدة ثم انزل ببطء.'],
      FOREARMS: ['ثبّت المرفقين وحافظ على استقامة المعصمين.', 'حرّك فقط من المعصم أو القبضة ضمن مدى حركة كامل.', 'لا تستعجل مرحلة النزول لإبقاء الساعد تحت الضغط.'],
      CARDIO: ['حافظ على قوام مستقيم وأكتاف مسترخية قبل زيادة الوتيرة.', 'جد إيقاعًا مستدامًا ونسّق التنفس المنتظم.', 'حافظ على خفة وسلاسة الحركة طوال الفترة.'],
      _ROPES: ['ثبّت الحبال وأمسك بكل طرف في يد.', 'تراجع للخلف حتى تصبح الحبال شبه مشدودة واثنِ ركبتيك.', 'اجلس في نصف سكوات مع رفع الصدر.', 'حرّك الحبال بالتناوب للأعلى والأسفل لصنع موجات.', 'حافظ على شد الجذع واستمرار الموجات طوال المجموعة.']
    },
    DE: {
      CHEST: ['Schulterblätter nach hinten und unten auf der Bank fixieren.', 'Etwas breiter als schulterbreit greifen, Handgelenke über den Ellbogen.', 'Gewicht kontrolliert in 2–3 Sekunden zur mittleren Brust senken.', 'Gleichmäßig über die Füße drücken, ohne die Ellbogen zu weit auszustellen.'],
      BACK: ['Rumpf stabilisieren und Stange oder Griffe fest umfassen.', 'Jede Wiederholung mit dem Absenken und Zusammenziehen der Schulterblätter starten.', 'Mit den Ellbogen statt den Händen bis zur vollen Kontraktion ziehen.', 'Kurz halten und kontrolliert in die volle Dehnung zurückkehren.'],
      SHOULDERS: ['Brustkorb über dem Becken ausrichten und Bauch anspannen.', 'Zu Beginn nicht die Schultern hochziehen.', 'In der Schulterblattebene gleichmäßig und kontrolliert bewegen.', 'Langsam und unter Spannung in die Ausgangsposition senken.'],
      BICEPS: ['Oberarme stabil am Körper fixieren, nicht nach hinten lehnen.', 'Ellbogen sauber beugen, Handgelenke neutral halten.', 'Bizeps oben kurz kräftig anspannen.', 'Kontrolliert bis fast zur vollen Streckung absenken.'],
      TRICEPS: ['Ellbogen im Raum fixieren und Oberarme ruhig halten.', 'Langsam beugen für eine tiefe Dehnung des Trizeps.', 'Ohne Schwung sauber bis zur Streckung ausfahren.', 'Rückweg kontrollieren, damit die Spannung erhalten bleibt.'],
      QUADS: ['Füße schulterbreit fest aufstellen und Rumpf anspannen.', 'Gleichzeitig in Hüfte und Knie beugen, Brust aufrecht halten.', 'Kontrolliert tief gehen, Knie folgen den Fußspitzen.', 'Über den Mittelfuß kraftvoll nach oben drücken.'],
      HAMSTRINGS: ['Knie leicht beugen und Wirbelsäule neutral stabilisieren.', 'Hüfte gerade nach hinten schieben, bis die Beinbeuger stark dehnen.', 'Gewicht während der gesamten Abwärtsbewegung nah an den Beinen führen.', 'Hüfte kraftvoll nach vorn drücken, ohne ins Hohlkreuz zu fallen.'],
      GLUTES: ['Fersen direkt unter den Knien positionieren.', 'Rippen unten halten und Becken oben leicht einrollen.', 'Am höchsten Punkt 1 Sekunde voll anspannen.', 'Kontrolliert und mit neutraler Wirbelsäule absenken.'],
      CORE: ['Leicht ausatmen, um Rippen abzusenken und tiefe Rumpfmuskeln zu aktivieren.', 'Unteren Rücken nicht ins Hohlkreuz fallen lassen.', 'Jede Wiederholung ruhig und ohne Schwung aus der Hüfte ausführen.', 'Kurz in der Kontraktion halten und kontrolliert zurückkehren.'],
      CALVES: ['Fußballen sicher auf die Kante oder den Boden setzen.', 'Fersen voll absenken und 2 Sekunden pausieren.', 'Kraftvoll auf die Zehenspitzen drücken bis zur vollen Kontraktion.', 'Oben 1 Sekunde halten und langsam absenken.'],
      FOREARMS: ['Ellbogen fixieren und Handgelenke sauber ausrichten.', 'Nur aus dem Handgelenk oder Griff über den vollen Weg bewegen.', 'Abwärtsbewegung nicht überstürzen, damit Unterarme unter Spannung bleiben.'],
      CARDIO: ['Aufrechte Haltung mit lockeren Schultern einnehmen, bevor das Tempo steigt.', 'Nachhaltigen Rhythmus finden und gleichmäßig atmen.', 'Während des gesamten Intervalls leicht und geschmeidig bleiben.'],
      _ROPES: ['Seile verankern und je ein Ende greifen.', 'Zurücktreten, bis die Seile fast straff sind, Knie leicht beugen.', 'In eine Viertel-Kniebeuge mit aufrechter Brust gehen.', 'Seile abwechselnd auf und ab schlagen, um Wellen zu erzeugen.', 'Rumpf anspannen und den Rhythmus den ganzen Satz über halten.']
    }
  };

  function getExerciseSteps(slug, primaryMuscle, lang) {
    const loc = lang && MUSCLE_STEPS_LOC[lang];
    if (slug === 'battle-ropes') {
      if (loc && loc._ROPES) return loc._ROPES;
      return [
        'Anchor the ropes and take an end in each hand.',
        'Step back until the ropes are almost tight and bend your knees.',
        'Sit into a quarter squat with your chest up.',
        'Slam the ropes up and down alternately to make waves.',
        'Keep your core braced and the waves going for the whole set.'
      ];
    }
    if (loc && loc[primaryMuscle]) return loc[primaryMuscle];
    return MUSCLE_STEPS[primaryMuscle] || MUSCLE_STEPS.CHEST;
  }

  return {
    REGISTRY_VERSION,
    ACTIVITY_TIERS,
    GOALS,
    EXPERIENCES,
    MEDICAL_FLAGS,
    BMR_FORMULAS,
    DRI_MICRONUTRIENTS,
    FITNESS_TESTS,
    PROTOCOLS,
    validateProfile,
    selectBmrFormula,
    calculateBmr,
    calculateEnergyAndTargets,
    calculateMacroTargets,
    calculateMicronutrientTargets,
    evaluateMicronutrientStatus,
    detectWeightCycling,
    evaluateProtocols,
    planMealDistribution,
    nutrientsForFood,
    calculateRecipeNutrition,
    findFoodSubstitutions,
    evaluateFitnessTest,
    buildTrainingPlan,
    evaluateProgression,
    buildAuditTrail,
    epley1Rm,
    computeStreak,
    evaluateBadges,
    computeBarbellPlates,
    getExerciseSteps
  };
}));
