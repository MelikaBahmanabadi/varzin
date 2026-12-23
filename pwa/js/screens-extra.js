(function (root) {
  'use strict';

  const S = root.VarzinScience;
  const A = root.VarzinArt;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatClock(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function stepperRowHtml(idPrefix, label, valueText, decAction, incAction, extraData) {
    return `<div class="stepper-row">
      <span class="stepper-lbl">${esc(label)}</span>
      <div class="row-gap">
        <button type="button" class="step-sq-btn" data-action="${decAction}" ${extraData || ''} aria-label="Decrease">${A.icon('minus')}</button>
        <span class="stepper-val mono">${esc(valueText)}</span>
        <button type="button" class="step-sq-btn" data-action="${incAction}" ${extraData || ''} aria-label="Increase">${A.icon('plus')}</button>
      </div>
    </div>`;
  }

  // ===================== TOOLS (ALL 12 CALCULATORS) =====================
  const ALL_TOOLS = [
    { id: '1rm', title: '1RM', subtitle: 'Estimated one-rep max', fa: ['یک تکرار بیشینه (1RM)', 'تخمین حداکثر وزنه تک‌تکرار'], ar: ['أقصى تكرار (1RM)', 'تقدير أقصى وزن لتكرار واحد'], de: ['1RM', 'Geschätztes 1RM'] },
    { id: 'bmi', title: 'BMI', subtitle: 'Body mass index', fa: ['شاخص توده بدنی (BMI)', 'محاسبه شاخص توده بدنی'], ar: ['مؤشر كتلة الجسم', 'مؤشر كتلة الجسم'], de: ['BMI', 'Body-Mass-Index'] },
    { id: 'calories', title: 'Calories', subtitle: 'Calories & macros', fa: ['کالری و ماکرو', 'نیاز روزانه کالری و درشت‌مغذی'], ar: ['السعرات والماكرو', 'السعرات والماكرو اليومية'], de: ['Kalorien', 'Kalorien & Makros'] },
    { id: 'bodyfat', title: 'Body Fat', subtitle: 'Body fat percentage', fa: ['درصد چربی بدن', 'تخمین درصد چربی بدن'], ar: ['نسبة الدهون', 'تقدير نسبة دهون الجسم'], de: ['Körperfett', 'Körperfettanteil'] },
    { id: 'ffmi', title: 'FFMI', subtitle: 'How much muscle for your height', fa: ['شاخص توده عضلانی', 'میزان عضله نسبت به قد'], ar: ['مؤشر الكتلة الخالية', 'حجم العضلات بالنسبة للطول'], de: ['FFMI', 'Muskelmasse zur Größe'] },
    { id: 'plates', title: 'Plates', subtitle: 'Barbell plate calculator', fa: ['صفحه‌چین هالتر', 'محاسبه صفحات هر طرف هالتر'], ar: ['أقراص البار', 'حاسبة أقراص البار'], de: ['Hantelscheiben', 'Scheiben-Rechner'] },
    { id: 'warmup', title: 'Warm-up', subtitle: 'Ramp-up sets', fa: ['ست‌های گرم‌کردن', 'برنامه افزایش تدریجی وزنه'], ar: ['مجموعات الإحماء', 'مجموعات التدرج'], de: ['Aufwärmen', 'Ramp-up-Sätze'] },
    { id: 'rpe', title: 'RPE load', subtitle: 'Weight for the effort you want', fa: ['وزنه بر اساس RPE', 'محاسبه وزنه مناسب شدت تمرین'], ar: ['الوزن حسب RPE', 'الوزن المناسب لشدة الجهد'], de: ['RPE-Last', 'Gewicht nach Anstrengung'] },
    { id: 'protein', title: 'Daily protein', subtitle: 'Daily intake for your goal', fa: ['پروتئین روزانه', 'میزان پروتئین روزانه برای هدف شما'], ar: ['البروتين اليومي', 'الاحتياج اليومي حسب هدفك'], de: ['Tagesprotein', 'Tagesbedarf für dein Ziel'] },
    { id: 'dots', title: 'Strength score', subtitle: 'Relative bodyweight score', fa: ['امتیاز قدرت (DOTS)', 'امتیاز قدرت نسبی به وزن بدن'], ar: ['نقاط القوة (DOTS)', 'نتيجة القوة النسبية للوزن'], de: ['Kraftwert', 'Relativer Kraftwert'] },
    { id: 'ideal', title: 'Ideal weight', subtitle: 'Target frame weight range', fa: ['وزن ایده‌آل', 'محدوده وزن ایده‌آل بدن'], ar: ['الوزن المثالي', 'نطاق الوزن المثالي'], de: ['Idealgewicht', 'Idealer Gewichtsbereich'] },
    { id: 'pace', title: 'Pace', subtitle: 'Running pace & race splits', fa: ['سرعت دویدن (Pace)', 'محاسبه سرعت هر کیلومتر دویدن'], ar: ['وتيرة الجري (Pace)', 'حساب وتيرة الجري'], de: ['Pace', 'Lauftempo & Splits'] }
  ];

  function xtr4(lang, en, fa, ar, de) {
    if (lang === 'FA') return fa;
    if (lang === 'AR') return ar;
    if (lang === 'DE') return de;
    return en;
  }

  function toolTitle(t, lang) {
    return xtr4(lang, t.title, t.fa[0], t.ar[0], t.de[0]);
  }
  function toolSub(t, lang) {
    return xtr4(lang, t.subtitle, t.fa[1], t.ar[1], t.de[1]);
  }

  function renderToolsScreen(ctx) {
    const { state, toolId, toolVars } = ctx;
    const lang = state.prefs.lang || 'FA';
    const unit = state.prefs.unit || 'kg';
    const tx = (en, fa, ar, de) => xtr4(lang, en, fa, ar, de);

    if (!toolId) {
      return `
        <div class="screen-head row-gap">
          <button type="button" class="circle-icon-btn" data-action="back" aria-label="${tx('Back', 'بازگشت', 'رجوع', 'Zurück')}">${A.icon('back')}</button>
          <div>
            <h1 class="h2">${tx('Tools', 'ابزارها', 'الأدوات', 'Tools')}</h1>
            <div class="muted">${tx('12 calculators for your training', '۱۲ ماشین‌حساب علمی تمرین', '12 حاسبة علمية لتدريبك', '12 Rechner für dein Training')}</div>
          </div>
        </div>
        <div class="bento-2">
          ${ALL_TOOLS.map((t) => `
            <div class="card card-interactive tool-grid-card" data-action="open-tool" data-id="${t.id}">
              ${A.toolTileIconSvg(t.id)}
              <div>
                <div class="h3">${esc(toolTitle(t, lang))}</div>
                <div class="muted">${esc(toolSub(t, lang))}</div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    const tool = ALL_TOOLS.find((t) => t.id === toolId) || ALL_TOOLS[0];
    const tName = toolTitle(tool, lang);
    const title = toolId === 'protein'
      ? tName
      : tx(`${tool.title} Calculator`, `ماشین‌حساب ${tName}`, `حاسبة ${tName}`, `${tName}-Rechner`);
    const tv = toolVars;

    let heroVal = '', heroSub = '', bodyHtml = '';

    if (toolId === '1rm') {
      const est1rm = S.epley1Rm(tv.weightKg, tv.reps);
      const targetLoad = Math.round((est1rm * tv.pct / 100) * 2) / 2;
      const pb = S.computeBarbellPlates(targetLoad, 20);
      const plateTxt = pb.plates.length
        ? pb.plates.map((p) => `${p.count}×${p.kg}${unit}`).join(' + ') + tx(' /side', ' /هر طرف', ' /جانب', ' /Seite')
        : tx('Empty bar (20 kg)', 'میله خالی (۲۰ کیلو)', 'بار فارغ (20 كجم)', 'Leere Stange (20 kg)');
      heroVal = `${est1rm.toFixed(1)} ${unit}`;
      heroSub = tx('Estimated 1-rep max (Epley formula)', 'تخمین یک تکرار بیشینه (فرمول اپلی)', 'أقصى تكرار مقدر (معادلة إيبلي)', 'Geschätztes 1RM (Epley-Formel)');
      bodyHtml = `
        <div class="card col-gap" style="padding:0">
          ${stepperRowPair(tx('Weight lifted', 'وزنه جابه‌جاشده', 'الوزن المرفوع', 'Gehobenes Gewicht'), `${tv.weightKg} ${unit}`, 'weightKg', 2.5, lang)}
          <div class="divider"></div>
          ${stepperRowPair(tx('Reps performed', 'تعداد تکرار', 'عدد التكرارات', 'Wiederholungen'), `${tv.reps}`, 'reps', 1, lang)}
          <div class="divider"></div>
          ${stepperRowPair(tx('Percentage', 'درصد', 'النسبة', 'Prozent'), `${tv.pct}%`, 'pct', 5, lang)}
        </div>
        <div class="card row-between">
          <div>
            <div class="h3">${tx(`${tv.pct}% of your max`, `${tv.pct}٪ از حداکثر توان شما`, `${tv.pct}% من أقصى وزن`, `${tv.pct}% deines Maximums`)}</div>
            <div class="muted">${esc(plateTxt)}</div>
          </div>
          <div class="h2 mono">${targetLoad.toFixed(1)} ${unit}</div>
        </div>
      `;
    } else if (toolId === 'protein') {
      const mults = tv.goalIdx === 0 ? [1.8, 2.2] : tv.goalIdx === 1 ? [1.4, 1.8] : [1.6, 2.0];
      heroVal = `${Math.round(tv.bodyWeightKg * mults[0])}–${Math.round(tv.bodyWeightKg * mults[1])} g`;
      heroSub = tx('Grams a day, spread over your meals', 'گرم در روز، تقسیم‌شده بین وعده‌های غذایی', 'جرام يوميًا موزعة على وجباتك', 'Gramm pro Tag, verteilt auf Mahlzeiten');
      bodyHtml = `
        <div class="card col-gap" style="padding:0">
          ${goalSelectorHtml(tv.goalIdx, lang)}
          <div class="divider"></div>
          ${stepperRowPair(tx('Weight', 'وزن', 'الوزن', 'Gewicht'), `${tv.bodyWeightKg} kg`, 'bodyWeightKg', 1, lang)}
        </div>
        <div class="muted" style="line-height:1.5">${tx('Based on peer-reviewed ISSN resistance training protein recommendations: higher during caloric deficit to protect lean mass.', 'بر اساس توصیه‌های علمی ISSN برای ورزشکاران: در دوره کاهش وزن مقدار بالاتری برای حفظ توده عضلانی پیشنهاد می‌شود.', 'بناءً على توصيات ISSN العلمية: زيادة البروتين أثناء التنشيف تحافظ على الكتلة العضلية.', 'Basierend auf ISSN-Empfehlungen: höher im Kaloriendefizit zum Muskelerhalt.')}</div>
      `;
    } else if (toolId === 'bmi') {
      const hM = tv.heightCm / 100;
      const bmi = tv.bodyWeightKg / (hM * hM);
      heroVal = bmi.toFixed(1);
      heroSub = bmi < 18.5
        ? tx('Underweight', 'کمبود وزن', 'نقص الوزن', 'Untergewicht')
        : bmi < 25
          ? tx('Normal range', 'محدوده نرمال', 'نطاق طبيعي', 'Normalbereich')
          : bmi < 30
            ? tx('Overweight', 'اضافه وزن', 'زيادة وزن', 'Übergewicht')
            : tx('High', 'بالا', 'مرتفع', 'Hoch');
      bodyHtml = `<div class="card col-gap" style="padding:0">
        ${stepperRowPair(tx('Weight', 'وزن', 'الوزن', 'Gewicht'), `${tv.bodyWeightKg} kg`, 'bodyWeightKg', 1, lang)}
        <div class="divider"></div>
        ${stepperRowPair(tx('Height', 'قد', 'الطول', 'Größe'), `${tv.heightCm} cm`, 'heightCm', 1, lang)}
      </div>`;
    } else if (toolId === 'calories') {
      const bmr = 10 * tv.bodyWeightKg + 6.25 * tv.heightCm - 5 * tv.age + 5;
      const tdee = Math.round(bmr * 1.55);
      const target = tv.goalIdx === 0 ? tdee - 400 : tv.goalIdx === 1 ? tdee : tdee + 300;
      heroVal = `${target} kcal`;
      heroSub = tx('Daily energy target (moderate training)', 'هدف کالری روزانه (تمرین متوسط)', 'هدف السعرات اليومي (تدريب متوسط)', 'Tägliches Kalorienziel (moderat)');
      bodyHtml = `<div class="card col-gap" style="padding:0">
        ${goalSelectorHtml(tv.goalIdx, lang)}
        <div class="divider"></div>
        ${stepperRowPair(tx('Weight', 'وزن', 'الوزن', 'Gewicht'), `${tv.bodyWeightKg} kg`, 'bodyWeightKg', 1, lang)}
        <div class="divider"></div>
        ${stepperRowPair(tx('Height', 'قد', 'الطول', 'Größe'), `${tv.heightCm} cm`, 'heightCm', 1, lang)}
        <div class="divider"></div>
        ${stepperRowPair(tx('Age', 'سن', 'العمر', 'Alter'), `${tv.age}`, 'age', 1, lang)}
      </div>`;
    } else if (toolId === 'bodyfat') {
      const diff = Math.max(10, tv.waistCm - tv.neckCm);
      const bf = Math.max(4, Math.min(50, 495 / (1.0324 - 0.19077 * Math.log10(diff) + 0.15456 * Math.log10(tv.heightCm)) - 450));
      heroVal = `${bf.toFixed(1)}%`;
      heroSub = tx('US Navy circumference estimate', 'تخمین درصد چربی (روش نیروی دریایی)', 'تقدير محيطات البحرية الأمريكية', 'US-Navy-Schätzung');
      bodyHtml = `<div class="card col-gap" style="padding:0">
        ${stepperRowPair(tx('Waist', 'دور کمر', 'الخصر', 'Taille'), `${tv.waistCm} cm`, 'waistCm', 1, lang)}
        <div class="divider"></div>
        ${stepperRowPair(tx('Neck', 'دور گردن', 'الرقبة', 'Hals'), `${tv.neckCm} cm`, 'neckCm', 1, lang)}
        <div class="divider"></div>
        ${stepperRowPair(tx('Height', 'قد', 'الطول', 'Größe'), `${tv.heightCm} cm`, 'heightCm', 1, lang)}
      </div>`;
    } else if (toolId === 'ffmi') {
      const leanKg = tv.bodyWeightKg * (1 - tv.bodyFatPct / 100);
      const hM = tv.heightCm / 100;
      const ffmi = leanKg / (hM * hM) + 6.1 * (1.8 - hM);
      heroVal = ffmi.toFixed(1);
      heroSub = tx('Normalized Fat-Free Mass Index', 'شاخص نرمال‌شده توده بدون چربی', 'مؤشر الكتلة العضلية المعدل', 'Normalisierter FFMI');
      bodyHtml = `<div class="card col-gap" style="padding:0">
        ${stepperRowPair(tx('Weight', 'وزن', 'الوزن', 'Gewicht'), `${tv.bodyWeightKg} kg`, 'bodyWeightKg', 1, lang)}
        <div class="divider"></div>
        ${stepperRowPair(tx('Height', 'قد', 'الطول', 'Größe'), `${tv.heightCm} cm`, 'heightCm', 1, lang)}
        <div class="divider"></div>
        ${stepperRowPair(tx('Body fat', 'درصد چربی', 'نسبة الدهون', 'Körperfett'), `${tv.bodyFatPct}%`, 'bodyFatPct', 1, lang)}
      </div>`;
    } else if (toolId === 'plates') {
      const pb = S.computeBarbellPlates(tv.weightKg, 20);
      heroVal = pb.plates.length ? pb.plates.map((p) => `${p.count}×${p.kg}${unit}`).join(' + ') : tx('Empty bar (20 kg)', 'میله خالی (۲۰ کیلو)', 'بار فارغ (20 كجم)', 'Leere Stange (20 kg)');
      heroSub = tx('Per side on standard 20 kg bar', 'هر طرف روی میله استاندارد ۲۰ کیلویی', 'لكل جانب على بار 20 كجم', 'Pro Seite auf 20-kg-Stange');
      bodyHtml = `
        <div class="card col-gap" style="padding:0">${stepperRowPair(tx('Target weight', 'وزنه هدف', 'الوزن المستهدف', 'Zielgewicht'), `${tv.weightKg} ${unit}`, 'weightKg', 2.5, lang)}</div>
        ${pb.plates.length ? `<div class="card row-gap" style="justify-content:center;flex-wrap:wrap">
          <span class="badge-pill">${tx('20 kg bar', 'هالتر ۲۰ کیلو', 'بار 20 كجم', '20-kg-Stange')}</span>
          ${pb.plates.map((p) => `<span class="badge-pill good">${p.count} × ${p.kg} ${unit} ${tx('/side', '/هر طرف', '/جانب', '/Seite')}</span>`).join('')}
        </div>` : ''}
      `;
    } else if (toolId === 'warmup') {
      heroVal = `${tv.weightKg} ${unit}`;
      heroSub = tx('Working weight ramp-up plan', 'برنامه افزایش تدریجی تا وزنه اصلی', 'خطة التدرج إلى وزن العمل', 'Aufwärmplan zum Arbeitsgewicht');
      const pcts = [40, 60, 75, 85];
      bodyHtml = `
        <div class="card col-gap" style="padding:0">${stepperRowPair(tx('Working weight', 'وزنه اصلی', 'وزن العمل', 'Arbeitsgewicht'), `${tv.weightKg} ${unit}`, 'weightKg', 2.5, lang)}</div>
        <div class="card col-gap">
          ${pcts.map((p, i) => {
            const w = Math.round((tv.weightKg * p / 100) / 2.5) * 2.5;
            return `<div class="row-between"><span>${tx(`Set ${i + 1} (${p}%)`, `ست ${i + 1} (${p}٪)`, `المجموعة ${i + 1} (${p}%)`, `Satz ${i + 1} (${p}%)`)}</span><strong style="color:var(--peach)">${w} ${unit} × ${8 - i * 2}</strong></div>`;
          }).join('')}
        </div>
      `;
    } else if (toolId === 'rpe') {
      const mult = Math.max(0.45, Math.min(1, 1 - (10 - tv.rpe + tv.reps - 1) * 0.028));
      const load = Math.round((tv.weightKg * mult) / 2.5) * 2.5;
      heroVal = `${load.toFixed(1)} ${unit}`;
      heroSub = tx(`Recommended working load at RPE ${tv.rpe}`, `وزنه پیشنهادی در RPE ${tv.rpe}`, `الوزن المقترح عند RPE ${tv.rpe}`, `Empfohlenes Gewicht bei RPE ${tv.rpe}`);
      bodyHtml = `<div class="card col-gap" style="padding:0">
        ${stepperRowPair(tx('Estimated 1RM', 'تخمین 1RM', 'أقصى تكرار 1RM', 'Geschätztes 1RM'), `${tv.weightKg} ${unit}`, 'weightKg', 2.5, lang)}
        <div class="divider"></div>
        ${stepperRowPair(tx('Target reps', 'تکرار هدف', 'التكرارات المستهدفة', 'Ziel-Wdh.'), `${tv.reps}`, 'reps', 1, lang)}
        <div class="divider"></div>
        ${stepperRowPair(tx('Target RPE', 'شدت هدف (RPE)', 'الشدة المستهدفة (RPE)', 'Ziel-RPE'), `${tv.rpe}`, 'rpe', 0.5, lang)}
      </div>`;
    } else if (toolId === 'dots') {
      const bw = tv.bodyWeightKg;
      const denom = Math.max(250, -307.75 + 24.09 * bw - 0.1918 * bw * bw + 0.000739 * bw * bw * bw);
      const score = Math.round((tv.weightKg * 500) / denom);
      heroVal = `${score} ${tx('pts', 'امتیاز', 'نقطة', 'Pkt')}`;
      heroSub = tx('Relative DOTS strength score', 'امتیاز قدرت نسبی DOTS', 'نتيجة القوة النسبية DOTS', 'Relativer DOTS-Kraftwert');
      bodyHtml = `<div class="card col-gap" style="padding:0">
        ${stepperRowPair(tx('Total / Lift', 'مجموع رکورد', 'المجموع / الرفعة', 'Total / Lift'), `${tv.weightKg} ${unit}`, 'weightKg', 5, lang)}
        <div class="divider"></div>
        ${stepperRowPair(tx('Bodyweight', 'وزن بدن', 'وزن الجسم', 'Körpergewicht'), `${tv.bodyWeightKg} kg`, 'bodyWeightKg', 1, lang)}
      </div>`;
    } else if (toolId === 'ideal') {
      const low = Math.round(50 + 0.9 * (tv.heightCm - 152) - 4);
      const high = Math.round(50 + 0.9 * (tv.heightCm - 152) + 8);
      heroVal = `${low}–${high} kg`;
      heroSub = tx('Athletic frame weight range', 'محدوده وزن ایده‌آل ورزشی', 'نطاق الوزن الرياضي المثالي', 'Athletischer Gewichtsbereich');
      bodyHtml = `<div class="card col-gap" style="padding:0">${stepperRowPair(tx('Height', 'قد', 'الطول', 'Größe'), `${tv.heightCm} cm`, 'heightCm', 1, lang)}</div>`;
    } else {
      const paceMin = tv.runMinutes / Math.max(0.5, tv.runKm);
      const pM = Math.floor(paceMin);
      const pS = Math.round((paceMin - pM) * 60);
      heroVal = `${pM}:${String(pS).padStart(2, '0')} /km`;
      heroSub = tx('Average running pace', 'میانگین سرعت هر کیلومتر', 'متوسط وتيرة الجري', 'Durchschnittliches Lauftempo');
      bodyHtml = `<div class="card col-gap" style="padding:0">
        ${stepperRowPair(tx('Distance', 'مسافت', 'المسافة', 'Distanz'), `${tv.runKm.toFixed(1)} km`, 'runKm', 0.5, lang)}
        <div class="divider"></div>
        ${stepperRowPair(tx('Time', 'زمان', 'الوقت', 'Zeit'), `${tv.runMinutes} ${tx('min', 'دقیقه', 'دقيقة', 'Min.')}`, 'runMinutes', 1, lang)}
      </div>`;
    }

    return `
      <div class="screen-head row-gap">
        <button type="button" class="circle-icon-btn" data-action="close-tool" aria-label="${tx('Back', 'بازگشت', 'رجوع', 'Zurück')}">${A.icon('back')}</button>
        <h1 class="h2">${esc(title)}</h1>
      </div>
      <div class="card result-hero">
        <span class="eyebrow">${tx('RESULT', 'نتیجه', 'النتيجة', 'ERGEBNIS')}</span>
        <div class="h1 mono">${esc(heroVal)}</div>
        <div class="muted">${esc(heroSub)}</div>
      </div>
      ${bodyHtml}
    `;
  }

  function stepperRowPair(label, valText, field, step, lang) {
    return `<div class="stepper-row">
      <span class="stepper-lbl">${esc(label)}</span>
      <div class="row-gap">
        <button type="button" class="step-sq-btn" data-action="tool-step" data-field="${field}" data-step="${-step}" aria-label="${xtr4(lang, 'Decrease', 'کاهش', 'إنقاص', 'Verringern')}">${A.icon('minus')}</button>
        <span class="stepper-val mono">${esc(valText)}</span>
        <button type="button" class="step-sq-btn" data-action="tool-step" data-field="${field}" data-step="${step}" aria-label="${xtr4(lang, 'Increase', 'افزایش', 'زيادة', 'Erhöhen')}">${A.icon('plus')}</button>
      </div>
    </div>`;
  }

  function goalSelectorHtml(goalIdx, lang) {
    const labels = [
      xtr4(lang, 'Lose', 'کاهش', 'خسارة', 'Abnehmen'),
      xtr4(lang, 'Hold', 'تثبیت', 'ثبات', 'Halten'),
      xtr4(lang, 'Gain', 'افزایش', 'زيادة', 'Zunehmen')
    ];
    return `<div class="stepper-row">
      <span class="stepper-lbl">${xtr4(lang, 'Goal', 'هدف', 'الهدف', 'Ziel')}</span>
      <div class="seg-pills">
        ${labels.map((l, i) => `<button type="button" class="seg-pill ${goalIdx === i ? 'active' : ''}" data-action="tool-goal" data-idx="${i}">${l}</button>`).join('')}
      </div>
    </div>`;
  }

  const CURATED_RECIPES = [
    { id: 'rec_chelow_joojeh', nameEn: 'Chelow Joojeh Kabab', nameFa: 'چلو جوجه‌کباب زعفرانی', kcal: 485, p: 42, c: 52, f: 11, summary: '200g chicken, 160g rice, 1 tsp olive oil' },
    { id: 'rec_ghormeh_sabzi', nameEn: 'Ghormeh Sabzi Bowl', nameFa: 'قورمه‌سبزی با برنج', kcal: 510, p: 29, c: 58, f: 17, summary: '150g stew, 150g rice, 80g kidney beans' },
    { id: 'rec_adasi_bowl', nameEn: 'Adasi Spiced Lentil Stew', nameFa: 'عدسی مقوی ایرانی', kcal: 340, p: 19, c: 48, f: 7, summary: '220g lentils, 60g sangak, olive oil' },
    { id: 'rec_light_kashk', nameEn: 'Light Kashke Bademjan', nameFa: 'کشک بادمجان رژیمی', kcal: 295, p: 16, c: 28, f: 13, summary: '200g roasted eggplant, 60g kashk, 12g walnuts' },
    { id: 'rec_kookoo_sabzi', nameEn: 'Kookoo Sabzi with Walnuts', nameFa: 'کوکوسبزی با گردو', kcal: 330, p: 18, c: 14, f: 22, summary: '3 eggs, 100g sabzi herbs, 20g walnuts' },
    { id: 'rec_med_salmon', nameEn: 'Mediterranean Salmon & Quinoa', nameFa: 'کاسه سالمون و کینوا', kcal: 545, p: 40, c: 39, f: 24, summary: '160g salmon, 180g quinoa, spinach, olive oil' },
    { id: 'rec_pro_oats', nameEn: 'Protein Oats with Dates & Walnuts', nameFa: 'اوتمیل پروتئینی با خرما', kcal: 460, p: 31, c: 54, f: 13, summary: '60g oats, 150g greek yogurt, 3 dates, 15g walnuts' }
  ];

  // ===================== NUTRITION SCREEN =====================
  function renderNutritionScreen(ctx) {
    const { state, nutrState, foodsCatalog, coachSnap } = ctx;
    const lang = state.prefs.lang || 'FA';
    const isRtl = lang === 'FA' || lang === 'AR';
    const tx = (en, fa, ar, de) => xtr4(lang, en, fa, ar, de);
    const mealSlotLbl = (s) => ({
      Breakfast: tx('Breakfast', 'صبحانه', 'الإفطار', 'Frühstück'),
      Lunch: tx('Lunch', 'ناهار', 'الغداء', 'Mittagessen'),
      Dinner: tx('Dinner', 'شام', 'العشاء', 'Abendessen'),
      Snack: tx('Snack', 'میان‌وعده', 'وجبة خفيفة', 'Snack')
    }[s] || s);
    const suppLbl = (s) => ({
      Creatine: tx('Creatine', 'کراتین', 'كرياتين', 'Kreatin'),
      'Vitamin D': tx('Vitamin D', 'ویتامین D', 'فيتامين د', 'Vitamin D'),
      'Omega-3': tx('Omega-3', 'امگا ۳', 'أوميغا 3', 'Omega-3'),
      Magnesium: tx('Magnesium', 'منیزیم', 'مغنيسيوم', 'Magnesium'),
      Multivitamin: tx('Multivitamin', 'مولتی‌ویتامین', 'فيتامينات متعددة', 'Multivitamin'),
      Caffeine: tx('Caffeine', 'کافئین', 'كافيين', 'Koffein')
    }[s] || s);
    const microCatLbl = (id) => ({
      ALL: tx('All (21)', 'همه (۲۱)', 'الكل (21)', 'Alle (21)'),
      VITAMIN: tx('Vitamins', 'ویتامین‌ها', 'الفيتامينات', 'Vitamine'),
      MACROMINERAL: tx('Macrominerals', 'مواد معدنی اصلی', 'معادن رئيسية', 'Mengenelemente'),
      TRACE_MINERAL: tx('Trace Minerals', 'مواد معدنی کمیاب', 'معادن نادرة', 'Spurenelemente')
    }[id] || id);
    const locStr = lang === 'FA' ? 'fa-IR' : lang === 'AR' ? 'ar' : lang === 'DE' ? 'de-DE' : 'en-US';
    const weekDays = [];
    const base = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const dow = i === 0 ? tx('Today', 'امروز', 'اليوم', 'Heute') : d.toLocaleDateString(locStr, { weekday: 'narrow' });
      const dayNum = lang === 'FA' ? d.toLocaleDateString('fa-IR-u-ca-persian', { day: 'numeric' }) : d.getDate();
      weekDays.push({
        offset: i,
        dow,
        dayNum,
        label: i === 0 ? d.toLocaleDateString(locStr, { weekday: 'long', day: 'numeric', month: 'long' }) : d.toLocaleDateString(locStr, { weekday: 'short', day: 'numeric', month: 'short' }),
        stamp
      });
    }
    const selDay = weekDays[nutrState.dayOffset] || weekDays[0];
    const dayStamp = selDay.stamp;
    const dayFoods = state.foodLogs[dayStamp] || [];
    const dayWater = Number(state.waterLogs[dayStamp] || 0);

    let totalKcal = 0, totalP = 0, totalC = 0, totalF = 0;
    const totalMicros = {};
    const slotMicros = { Breakfast: {}, Lunch: {}, Dinner: {}, Snack: {} };

    dayFoods.forEach((f) => {
      totalKcal += f.kcal || 0;
      totalP += f.p || 0;
      totalC += f.c || 0;
      totalF += f.f || 0;
      const np = f.nutrients || {};
      const slot = f.mealType || 'Lunch';
      if (!slotMicros[slot]) slotMicros[slot] = {};
      Object.keys(np).forEach((k) => {
        totalMicros[k] = (totalMicros[k] || 0) + (Number(np[k]) || 0);
        slotMicros[slot][k] = (slotMicros[slot][k] || 0) + (Number(np[k]) || 0);
      });
    });

    const kcalGoal = state.prefs.calorieGoal || coachSnap.energy.targetDailyKcal;
    const protGoal = state.prefs.proteinGoalG || coachSnap.macros.proteinG;
    const carbGoal = coachSnap.macros.carbsG;
    const fatGoal = coachSnap.macros.totalFatG;
    const waterGoal = state.prefs.waterGoalMl || coachSnap.macros.waterMl || 3000;
    const remainingKcal = Math.max(0, Math.round(kcalGoal - totalKcal));
    const kcalProg = Math.min(1, totalKcal / Math.max(1, kcalGoal));
    const R = 60, C = 2 * Math.PI * R;

    const mealDist = S.planMealDistribution(
      state.prefs.protocolId,
      kcalGoal,
      protGoal,
      carbGoal,
      fatGoal
    );

    const microSource = nutrState.microSlot === null ? totalMicros : (slotMicros[nutrState.microSlot] || {});
    let evaluatedMicros = S.evaluateMicronutrientStatus(microSource, state.prefs);
    if (nutrState.microCat !== 'ALL') {
      evaluatedMicros = evaluatedMicros.filter((m) => m.category === nutrState.microCat);
    }

    const fiberVal = Math.round(totalMicros.fiberG || dayFoods.reduce((s, f) => s + (f.fiber || 0), 0));
    const satVal = Math.round(totalMicros.saturatedFatG || 0);
    const unsatVal = Math.round(totalMicros.unsaturatedFatG || 0);
    const quickChips = ['Creatine', 'Vitamin D', 'Omega-3', 'Magnesium', 'Multivitamin', 'Caffeine'];
    const pShort = 'P';
    const cShort = 'C';
    const fShort = 'F';
    const kcalUnit = 'kcal';
    const gUnit = 'g';

    return `
      <div class="row-between">
        <div class="row-gap">
          <button type="button" class="circle-icon-btn" data-action="back" aria-label="${tx('Back', 'بازگشت', 'رجوع', 'Zurück')}">${A.icon('back')}</button>
          <div>
            <h1 class="h2">${tx('Nutrition', 'تغذیه و ریزمغذی‌ها', 'التغذية والمغذيات', 'Ernährung')}</h1>
            <div class="muted">${esc(selDay.label)}</div>
          </div>
        </div>
        <div class="row-gap">
          <button type="button" class="circle-icon-btn" data-action="open-recipe-lab" title="${tx('Recipe Lab', 'آزمایشگاه دستور غذا', 'مختبر الوصفات', 'Rezeptlabor')}" aria-label="${tx('Recipe Lab', 'آزمایشگاه دستور غذا', 'مختبر الوصفات', 'Rezeptlabor')}">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          </button>
          <button type="button" class="circle-icon-btn" data-action="open-nutr-targets" title="${tx('Macro Targets', 'اهداف درشت‌مغذی‌ها', 'أهداف المغذيات', 'Makroziele')}" aria-label="${tx('Macro Targets', 'اهداف درشت‌مغذی‌ها', 'أهداف المغذيات', 'Makroziele')}">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>
          </button>
        </div>
      </div>

      <!-- 7-Day Date Strip -->
      <div class="week-strip">
        ${weekDays.map((wd) => `
          <div class="day-dot-col card-interactive" data-action="nutr-day" data-idx="${wd.offset}">
            <span class="eyebrow" style="${wd.offset === nutrState.dayOffset ? 'color:var(--ink)' : ''}">${esc(wd.dow)}</span>
            <div class="day-circle ${wd.offset === nutrState.dayOffset ? 'today selected-day' : ''}">${wd.dayNum}</div>
          </div>
        `).join('')}
      </div>

      <!-- Circular Calorie Ring + Macros Card -->
      <div class="card col-gap">
        <div class="nutr-ring-row">
          <div class="nutr-side-stat">
            <span style="color:var(--peach);display:inline-flex">
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18M17 3c-2.5 0-4 3-4 6.5V14h3v7M17 3v18"/></svg>
            </span>
            <strong class="h2 mono">${Math.round(totalKcal)}</strong>
            <span class="muted">${tx('Eaten', 'مصرفی', 'المستهلك', 'Gegessen')}</span>
          </div>
          <div class="cal-ring-wrap">
            <svg viewBox="0 0 144 144" class="cal-ring-svg">
              <circle cx="72" cy="72" r="${R}" fill="none" stroke="var(--card-elevated)" stroke-width="11"/>
              <circle cx="72" cy="72" r="${R}" fill="none" stroke="var(--peach)" stroke-width="11" stroke-linecap="round"
                stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - kcalProg)).toFixed(1)}" transform="rotate(-90 72 72)"/>
            </svg>
            <div class="cal-ring-center">
              <span class="eyebrow">${tx('Remaining', 'باقیمانده', 'المتبقي', 'Übrig')}</span>
              <span class="h1 mono">${remainingKcal}</span>
              <span class="muted">${tx(`of ${kcalGoal} kcal`, `از ${kcalGoal} kcal`, `من ${kcalGoal} kcal`, `von ${kcalGoal} kcal`)}</span>
            </div>
          </div>
          <div class="nutr-side-stat">
            <span style="color:var(--amber)">${A.icon('flame')}</span>
            <strong class="h2 mono">${coachSnap.energy.loggedExerciseAvgKcal}</strong>
            <span class="muted">${tx('Exercise', 'تمرین', 'التمرين', 'Training')}</span>
          </div>
        </div>

        <div class="bento-3">
          ${macroColHtml(tx('Carbs', 'کربو', 'كربوهيدرات', 'Kohlenhyd.'), Math.round(totalC), carbGoal, 'var(--amber)')}
          ${macroColHtml(tx('Protein', 'پروتئین', 'بروتين', 'Protein'), Math.round(totalP), protGoal, 'var(--peach)')}
          ${macroColHtml(tx('Fat', 'چربی', 'دهون', 'Fett'), Math.round(totalF), fatGoal, 'var(--sage)')}
        </div>

        <div class="row-between" style="font-size:12px">
          <span style="color:var(--water);font-weight:700">${tx(`Fiber ${fiberVal}/${coachSnap.macros.fiberG} g`, `فیبر ${fiberVal}/${coachSnap.macros.fiberG} g`, `ألياف ${fiberVal}/${coachSnap.macros.fiberG} g`, `Ballastst. ${fiberVal}/${coachSnap.macros.fiberG} g`)}</span>
          <span class="muted">${tx(`Sat ${satVal}≤${coachSnap.macros.maxSaturatedFatG} g · Unsat ${unsatVal} g`, `اشباع ${satVal}≤${coachSnap.macros.maxSaturatedFatG} g · غیراشباع ${unsatVal} g`, `مشبعة ${satVal}≤${coachSnap.macros.maxSaturatedFatG} g · غير مشبعة ${unsatVal} g`, `Gesätt. ${satVal}≤${coachSnap.macros.maxSaturatedFatG} g · Unges. ${unsatVal} g`)}</span>
        </div>
      </div>

      <!-- Protocol Meal Distribution Guide -->
      <div class="card col-gap">
        <span class="eyebrow" style="color:var(--peach)">${tx('MEAL DISTRIBUTION', 'تقسیم وعده‌ها', 'توزيع الوجبات', 'MAHLZEITEN')} · ${esc(coachSnap.activeProtoEval ? (isRtl ? coachSnap.activeProtoEval.spec.titleFa : coachSnap.activeProtoEval.spec.titleEn) : '')}</span>
        <div class="h-scroll">
          ${mealDist.map((slot) => `
            <button type="button" class="meal-slot-card ${nutrState.activeSlot === slot.slotName ? 'active' : ''}" data-action="nutr-slot" data-slot="${esc(slot.slotName)}">
              <strong>${esc(mealSlotLbl(slot.slotName))}</strong>
              <span class="muted mono">${slot.targetKcal} ${kcalUnit} · ${pShort}${slot.targetProteinG} ${cShort}${slot.targetCarbsG} ${fShort}${slot.targetFatG}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Search Bar + Quick Log CTA -->
      <div class="row-gap">
        <div class="search-pill-fake card-interactive" style="flex:1" data-action="open-food-picker">
          ${A.icon('search')}
          <span class="muted">${tx('Search Iranian, global, raw/cooked...', 'جستجوی غذای ایرانی، بین‌المللی، خام/پخته...', 'ابحث عن أطعمة إيرانية وعالمية...', 'Lebensmittel suchen (roh/gekocht)...')}</span>
        </div>
        <button type="button" class="circle-icon-btn" style="width:50px;height:50px" data-action="open-food-picker" aria-label="${tx('Log food', 'ثبت غذا', 'تسجيل طعام', 'Essen eintragen')}">${A.icon('plus')}</button>
      </div>

      <div class="card col-gap">
        <div class="row-between">
          <span class="muted">${dayFoods.length ? tx(`${dayFoods.length} items logged`, `${dayFoods.length} مورد ثبت‌شده`, `${dayFoods.length} عناصر مسجلة`, `${dayFoods.length} Einträge`) : tx('Nothing logged yet.', 'هنوز غذایی ثبت نشده.', 'لم يُسجل شيء بعد.', 'Noch nichts eingetragen.')}</span>
          <div class="row-gap" style="gap:6px">
            <span class="badge-pill">${pShort} ${Math.round(totalP)}${gUnit}</span>
            <span class="badge-pill">${cShort} ${Math.round(totalC)}${gUnit}</span>
            <span class="badge-pill">${fShort} ${Math.round(totalF)}${gUnit}</span>
          </div>
        </div>
        <div class="row-gap">
          <button type="button" class="pill-btn white-btn" style="flex:1" data-action="open-food-picker">${tx(`Add to ${mealSlotLbl(nutrState.activeSlot)}`, `افزودن به ${mealSlotLbl(nutrState.activeSlot)}`, `إضافة إلى ${mealSlotLbl(nutrState.activeSlot)}`, `Zu ${mealSlotLbl(nutrState.activeSlot)}`)}</button>
          <button type="button" class="pill-btn" data-action="open-recipe-lab">${tx('Recipe', 'دستور غذا', 'وصفة', 'Rezept')}</button>
        </div>
      </div>

      <!-- Curated Persian & Mediterranean Recipes -->
      <div class="card col-gap">
        <span class="eyebrow" style="color:var(--peach)">${tx('CURATED PERSIAN & MEDITERRANEAN RECIPES', 'دستورپخت‌های پیشنهادی ایرانی و مدیترانه‌ای', 'وصفات فارسية ومتوسطية مختارة', 'PERSISCHE & MEDITERRANE REZEPTE')}</span>
        <div class="h-scroll">
          ${CURATED_RECIPES.map((rec) => `
            <div class="sub-box col-gap" style="min-width:210px;max-width:225px;gap:6px">
              <strong>${esc(isRtl ? rec.nameFa : rec.nameEn)}</strong>
              <div class="muted" style="font-size:11px;line-height:1.35">${esc(rec.summary)}</div>
              <div class="mono" style="font-size:11px;color:var(--peach)">${rec.kcal} ${kcalUnit} · ${pShort}${rec.p} ${cShort}${rec.c} ${fShort}${rec.f}</div>
              <button type="button" class="pill-btn small peach-btn" data-action="log-curated-recipe" data-id="${rec.id}">${tx('+ Quick Log', '+ ثبت وعده', '+ تسجيل سريع', '+ Eintragen')}</button>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- My Custom Foods CRUD -->
      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow" style="color:var(--sage)">${tx('MY CUSTOM FOODS', 'غذاهای سفارشی من', 'أطعمتي المخصصة', 'EIGENE LEBENSMITTEL')} (${(state.customFoods || []).length})</span>
          <button type="button" class="pill-btn small" data-action="open-custom-food-modal">${tx('+ New Food', '+ غذای جدید', '+ طعام جديد', '+ Neu')}</button>
        </div>
        ${(state.customFoods || []).length ? (state.customFoods || []).map((cf) => `
          <div class="row-between sub-box">
            <div style="flex:1;min-width:0">
              <strong>${esc(cf.name)}</strong>
              <div class="muted mono" style="font-size:11px">${cf.kcal} ${kcalUnit} · ${pShort}${cf.p}${gUnit} ${cShort}${cf.c}${gUnit} ${fShort}${cf.f}${gUnit} · ${esc(cf.servingLabel || tx('1 srv', '۱ پرس', 'حصة واحدة', '1 Port.'))}</div>
            </div>
            <div class="row-gap">
              <button type="button" class="pill-btn small peach-btn" data-action="log-custom-food" data-id="${esc(cf.id)}">${tx('+ Log', '+ ثبت', '+ سجّل', '+ Log')}</button>
              <button type="button" class="circle-icon-btn" data-action="del-custom-food" data-id="${esc(cf.id)}" aria-label="${tx('Delete', 'حذف', 'حذف', 'Löschen')}">${A.icon('trash')}</button>
            </div>
          </div>
        `).join('') : `<div class="muted" style="font-size:12px">${tx('Create your own reusable foods & snacks for one-tap logging.', 'غذا یا مکمل اختصاصی خود را برای ثبت سریع اضافه کنید.', 'أنشئ أطعمة ووجبات خفيفة مخصصة للتسجيل السريع.', 'Erstelle eigene Lebensmittel für schnelles Eintragen.')}</div>`}
      </div>

      ${state.recipes.length ? `
        <div class="card col-gap">
          <span class="eyebrow" style="color:var(--peach)">${tx('SAVED RECIPES', 'دستورهای غذای ذخیره‌شده', 'الوصفات المحفوظة', 'GESPEICHERTE REZEPTE')}</span>
          ${state.recipes.map((r) => `
            <div class="row-between">
              <div style="flex:1">
                <strong>${esc(r.name)}</strong>
                <div class="muted">${Math.round(r.perServing.calories || 0)} ${tx('kcal/srv', 'کالری/پرس', 'سعرة/حصة', 'kcal/Port.')} · ${esc(r.summary || '')}</div>
              </div>
              <div class="row-gap">
                <button type="button" class="pill-btn small peach-btn" data-action="log-saved-recipe" data-id="${r.id}">${tx('+1 Srv', '+۱ پرس', '+1 حصة', '+1 Port.')}</button>
                <button type="button" class="circle-icon-btn" data-action="del-saved-recipe" data-id="${r.id}" aria-label="${tx('Delete', 'حذف', 'حذف', 'Löschen')}">${A.icon('trash')}</button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <!-- Water Bottle & Varzin Protein Shaker Cards -->
      <div class="bento-2">
        <div class="card card-interactive col-gap" data-action="add-water" data-ml="250" data-day="${dayStamp}">
          <div class="row-between"><span class="eyebrow">${tx('WATER', 'آب', 'الماء', 'WASSER')}</span><span class="muted">•••</span></div>
          <div style="display:flex;justify-content:center">${A.waterBottleSvg(dayWater / Math.max(1, waterGoal))}</div>
          <div><strong class="h2 mono">${(dayWater / 1000).toFixed(2)}</strong><span class="muted"> / ${(waterGoal / 1000).toFixed(2)} L</span></div>
          <div style="color:var(--water);font-size:12px;font-weight:700">${tx('Tap glass: +250 ml', 'ضربه: +250 ml', 'اضغط: +250 ml', 'Tippen: +250 ml')}</div>
        </div>
        <div class="card card-interactive col-gap" data-action="quick-whey" data-day="${dayStamp}">
          <div class="row-between"><span class="eyebrow">${tx('PROTEIN', 'پروتئین', 'البروتين', 'PROTEIN')}</span><span class="muted">•••</span></div>
          <div style="display:flex;justify-content:center">${A.proteinShakerSvg(totalP / Math.max(1, protGoal))}</div>
          <div><strong class="h2 mono">${Math.round(totalP)}</strong><span class="muted"> / ${protGoal} g</span></div>
          <div style="color:var(--peach);font-size:12px;font-weight:700">${tx('Tap to log whey scoop', 'ضربه: +۱ اسکوپ وی', 'اضغط: +1 سكوب واي', 'Tippen: 1 Scoop Whey')}</div>
        </div>
      </div>

      <!-- 21-Micronutrient Breakdown (Daily & Per-Meal) -->
      <div class="card col-gap">
        <span class="eyebrow" style="color:var(--peach)">${tx('MICRONUTRIENTS (21 DRI TARGETS · DAILY & PER-MEAL)', 'ریزمغذی‌ها (۲۱ هدف علمی · روزانه و هر وعده)', 'المغذيات الدقيقة (21 هدفًا · يوميًا ولكل وجبة)', 'MIKRONÄHRSTOFFE (21 ZIELE · TAG & MAHLZEIT)')}</span>
        <div class="chip-row">
          <button type="button" class="chip ${nutrState.microSlot === null ? 'active' : ''}" data-action="micro-slot" data-slot="ALL">${tx('Full Day', 'کل روز', 'اليوم كامل', 'Ganzer Tag')}</button>
          ${['Breakfast', 'Lunch', 'Dinner', 'Snack'].map((s) => `<button type="button" class="chip ${nutrState.microSlot === s ? 'active' : ''}" data-action="micro-slot" data-slot="${s}">${esc(mealSlotLbl(s))}</button>`).join('')}
        </div>
        <div class="chip-row">
          ${['ALL', 'VITAMIN', 'MACROMINERAL', 'TRACE_MINERAL'].map((id) => `
            <button type="button" class="chip ${nutrState.microCat === id ? 'active' : ''}" data-action="micro-cat" data-cat="${id}">${esc(microCatLbl(id))}</button>
          `).join('')}
        </div>
        <div class="col-gap" style="gap:8px">
          ${evaluatedMicros.map((m) => {
            const c = m.status === 'OPTIMAL' ? 'var(--sage)' : m.status === 'ABOVE_UL' ? 'var(--coral)' : 'var(--amber)';
            return `<div>
              <div class="row-between" style="font-size:12px">
                <span>${esc(isRtl ? m.nameFa : m.nameEn)}</span>
                <span class="mono" style="color:${c}">${m.intake}/${m.target} ${m.unit} (${m.pct}%)</span>
              </div>
              <div class="bar-track" style="height:4px;margin-top:3px"><div class="bar-fill" style="width:${Math.min(100, m.pct)}%;background:${c}"></div></div>
            </div>`;
          }).join('')}
        </div>
      </div>

      <!-- Supplements Stack + Quick Chips -->
      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow">${tx('SUPPLEMENTS', 'مکمل‌ها', 'المكملات', 'SUPPLEMENTS')}</span>
          <button type="button" class="pill-btn small" data-action="open-add-supp">${tx('+ New', '+ جدید', '+ جديد', '+ Neu')}</button>
        </div>
        <div class="chip-row">
          ${quickChips.map((q) => `<button type="button" class="chip" data-action="quick-supp" data-name="${esc(q)}">+ ${esc(suppLbl(q))}</button>`).join('')}
        </div>
        ${state.supplements.map((sup) => {
          const taken = sup.lastTakenDay === dayStamp;
          return `<div class="row-between">
            <label class="row-gap" style="flex:1;cursor:pointer" data-action="toggle-supp" data-id="${sup.id}" data-day="${dayStamp}">
              <input type="checkbox" ${taken ? 'checked' : ''} style="width:20px;height:20px"/>
              <div><strong>${esc(suppLbl(sup.name))}</strong><div class="muted">${esc(sup.dose)} · ${tx(`${sup.stock} left`, `${sup.stock} باقی‌مانده`, `متبقي ${sup.stock}`, `${sup.stock} übrig`)}</div></div>
            </label>
            <button type="button" class="circle-icon-btn" data-action="del-supp" data-id="${sup.id}" aria-label="${tx('Delete', 'حذف', 'حذف', 'Löschen')}">${A.icon('trash')}</button>
          </div>`;
        }).join('')}
      </div>

      ${dayFoods.length ? `
        <div class="col-gap">
          <span class="eyebrow">${tx('LOGGED TODAY (TAP TO INSPECT MICRONUTRIENTS)', 'غذاهای ثبت‌شده (لمس برای مشاهده ریزمغذی‌ها)', 'المسجل اليوم (اضغط للمغذيات)', 'HEUTE EINGETRAGEN (TIPPEN FÜR MIKROS)')}</span>
          ${dayFoods.map((item) => `
            <div class="card row-between card-interactive" data-action="inspect-food" data-id="${item.id}" data-day="${dayStamp}">
              <div style="flex:1">
                <strong>${esc(item.name)}</strong>
                <div class="muted">${item.kcal} ${kcalUnit} · ${pShort}${Math.round(item.p)}${gUnit} ${cShort}${Math.round(item.c)}${gUnit} ${fShort}${Math.round(item.f)}${gUnit} · ${esc(mealSlotLbl(item.mealType || 'Lunch'))}</div>
              </div>
              <button type="button" class="circle-icon-btn" data-action="del-food-log" data-id="${item.id}" data-day="${dayStamp}" aria-label="${tx('Delete', 'حذف', 'حذف', 'Löschen')}">${A.icon('trash')}</button>
            </div>
          `).join('')}
        </div>
      ` : ''}
    `;
  }

  function macroColHtml(label, cur, goal, color) {
    const pct = Math.min(100, Math.round((cur / Math.max(1, goal)) * 100));
    return `<div>
      <div class="row-between" style="font-size:12px;margin-bottom:4px">
        <span class="muted">${esc(label)}</span>
        <strong class="mono">${cur}/${goal}g</strong>
      </div>
      <div class="bar-track" style="height:6px"><div class="bar-fill" style="width:${pct}%;background:${color}"></div></div>
    </div>`;
  }

  // ===================== SMART COACH SCREEN (EXACT 4 TABS) =====================
  function renderCoachScreen(ctx) {
    const { state, coachTab, coachSnap, foodsCatalog, exercisesCatalog } = ctx;
    const lang = state.prefs.lang || 'FA';
    const tx = (en, fa, ar, de) => xtr4(lang, en, fa, ar, de);
    const fa = lang === 'FA' || lang === 'AR';
    const tabs = [
      ['plan', tx('Plan & Why', 'برنامه و تحلیل', 'الخطة والسبب', 'Plan & Logik')],
      ['assess', tx('Assessments', 'ارزیابی‌ها', 'التقييمات', 'Tests')],
      ['diets', tx('Diets', 'رژیم‌ها', 'الأنظمة', 'Diäten')],
      ['profile', tx('Profile', 'پروفایل علمی', 'الملف العلمي', 'Profil')]
    ];

    let tabBody = '';
    if (coachTab === 'plan') {
      tabBody = renderCoachPlanTab(state, coachSnap, exercisesCatalog, fa, lang);
    } else if (coachTab === 'assess') {
      tabBody = renderCoachAssessTab(state, ctx.assessState, fa, lang);
    } else if (coachTab === 'diets') {
      tabBody = renderCoachDietsTab(state, coachSnap, fa, lang);
    } else {
      tabBody = renderCoachProfileTab(state, fa, lang);
    }

    return `
      <div class="row-between">
        <div class="row-gap">
          <button type="button" class="circle-icon-btn" data-action="back" aria-label="${tx('Back', 'بازگشت', 'رجوع', 'Zurück')}">${A.icon('back')}</button>
          <div>
            <h1 class="h2">${tx('Smart Science Coach', 'مربی هوشمند علمی', 'المدرب العلمي الذكي', 'Smarter Wissenschafts-Coach')}</h1>
            <div class="muted">${tx('Personalized training & nutrition engine', 'تحلیل تمرینی و تغذیه مبتنی بر شواهد', 'محرك التدريب والتغذية الشخصي', 'Personalisierte Trainings- & Ernährungs-Engine')}</div>
          </div>
        </div>
        <button type="button" class="circle-icon-btn lang-icon-btn" data-action="open-lang-menu" aria-label="${tx('Select language', 'انتخاب زبان', 'اختر اللغة', 'Sprache wählen')}" title="${esc(lang)}">${A.icon('globe')}</button>
      </div>
      <div class="chip-row">
        ${tabs.map(([id, lbl]) => `<button type="button" class="chip ${coachTab === id ? 'active' : ''}" data-action="coach-tab" data-tab="${id}">${esc(lbl)}</button>`).join('')}
      </div>
      ${tabBody}
    `;
  }

  function renderCoachPlanTab(state, snap, exercisesCatalog, fa, lang) {
    const tx = (en, faT, ar, de) => xtr4(lang || state.prefs.lang || 'FA', en, faT, ar, de);
    const { energy, macros, activeProtoEval, plan, progression, auditTrail } = snap;
    const flags = state.prefs.medicalFlags || [];
    const showClinical = flags.some((f) => ['PREGNANCY_OR_LACTATION', 'DIABETES_MEDICATION', 'HYPERTENSION_OR_CVD', 'RENAL_OR_HEPATIC_DISEASE', 'EATING_DISORDER_HISTORY', 'UNDER_18'].includes(f));
    const overload = S.evaluateProgression(state.workouts, state.bodyMetrics, 10);

    return `
      ${showClinical ? `<div class="card col-gap" style="border-color:var(--coral);background:rgba(217,92,74,0.12)">
        <strong style="color:var(--coral)">⚠ ${tx('Clinical Supervision Notice', 'هشدار ایمنی و مشورت پزشکی', 'تنبيه الإشراف الطبي', 'Medizinischer Sicherheitshinweis')}</strong>
        <div class="muted">${tx('Medical/clinical flags active. Caloric floor protections & diet contraindication screening applied.', 'بر اساس سوابق ثبت‌شده، پیش از تغییرات تغذیه یا تمرین پرفشار با پزشک مشورت کنید.', 'تم تفعيل قيود السلامة والحد الأدنى للسعرات بناءً على السجل الطبي.', 'Medizinische Hinweise aktiv. Kalorienuntergrenzen & Kontraindikationen aktiviert.')}</div>
      </div>` : ''}

      <div class="card col-gap">
        <div class="row-between">
          <div>
            <span class="eyebrow">${tx('DAILY ENERGY TARGET', 'انرژی و هدف روزانه', 'هدف الطاقة اليومي', 'TÄGLICHES ENERGIEZIEL')}</span>
            <div class="h1 mono">${energy.targetDailyKcal} kcal</div>
          </div>
          <span class="badge-pill ${energy.safetyFloorApplied ? 'warn' : 'good'}">${esc(energy.formulaUsed)}</span>
        </div>
        <div class="muted">BMR ${energy.bmrKcal} kcal · TDEE ${energy.effectiveTdeeKcal} kcal · BMI ${energy.bmi} · ${tx('Target', 'هدف هفتگی', 'الهدف', 'Ziel')} ${energy.targetWeeklyChangeKg.toFixed(2)} kg/wk</div>
        <div class="bento-3">
          <div class="stat-mini"><strong>${macros.proteinG}g</strong><span>${tx('Protein', 'پروتئین', 'البروتين', 'Protein')}</span></div>
          <div class="stat-mini"><strong>${macros.carbsG}g</strong><span>${tx('Carbs', 'کربوهیدرات', 'الكربوهيدرات', 'Carbs')}</span></div>
          <div class="stat-mini"><strong>${macros.totalFatG}g</strong><span>${tx('Fat', 'چربی', 'الدهون', 'Fett')}</span></div>
        </div>
        <div class="muted">${tx('Fiber', 'فیبر', 'الألياف', 'Ballastst.')} >=${macros.fiberG} g · ${tx('Sat Fat', 'چربی اشباع', 'دهون مشبعة', 'Ges. Fett')} <=${macros.maxSaturatedFatG} g · ${tx('Water', 'آب', 'الماء', 'Wasser')} ${(macros.waterMl / 1000).toFixed(1)} L</div>
        <div class="muted" style="line-height:1.45">${esc(fa ? energy.explanationFa : energy.explanationEn)}</div>
        <button type="button" class="pill-btn peach-btn full" data-action="apply-coach-targets">${tx('Apply Targets to Nutrition Log', 'اعمال خودکار به بخش تغذیه', 'تطبيق الأهداف في سجل التغذية', 'Ziele auf Ernährung anwenden')}</button>
      </div>

      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow">${tx('TRAINING PERIODIZATION', 'دوره‌بندی تمرین', 'تخطيط التدريب الدوري', 'TRAININGS-PERIODISIERUNG')}</span>
          <span class="badge-pill ${plan.reassessmentRecommended ? 'warn' : 'good'}">${plan.reassessmentRecommended ? tx('TEST DUE', 'نیاز به ارزیابی', 'يلزم تقييم', 'TEST FÄLLIG') : tx('CURRENT', 'به‌روز', 'محدّث', 'AKTUELL')}</span>
        </div>
        <div class="h3">${esc(fa ? plan.periodization.fa : plan.periodization.en)} · ${tx(`${plan.daysPerWeek} days/wk`, `${plan.daysPerWeek} روز در هفته`, `${plan.daysPerWeek} أيام/أسبوع`, `${plan.daysPerWeek} Tage/Woche`)}</div>
        <div class="muted">${tx(`${plan.weeklySets} sets/muscle/wk · ${plan.cardioMinutesPerWeek} min/wk Zone 2 cardio`, `${plan.weeklySets} ست/عضله در هفته · ${plan.cardioMinutesPerWeek} دقیقه هوازی`, `${plan.weeklySets} مجموعات/عضلة/أسبوع · ${plan.cardioMinutesPerWeek} د كارديو`, `${plan.weeklySets} Sätze/Muskel/Wo · ${plan.cardioMinutesPerWeek} Min Cardio`)}</div>
        <div class="muted">${esc(fa ? plan.reassessmentReasonFa : plan.reassessmentReasonEn)}</div>
        <ul class="bullet-list">
          ${(fa ? plan.adaptationsFa : plan.adaptationsEn).map((x) => `<li>${esc(x)}</li>`).join('')}
        </ul>
        <div class="col-gap">
          ${plan.schedule.map((d) => {
            const names = d.slugs.map((s) => (exercisesCatalog.find((e) => e.slug === s) || {}).name || s).join(', ');
            const dayKey = `day_${d.dayNumber}`;
            const curStatus = (state.weeklyDayStatuses && state.weeklyDayStatuses[dayKey]) || 'PLANNED';
            const statusOpts = [
              ['PLANNED', tx('Planned', 'برنامه‌ریزی', 'مخطط', 'Geplant')],
              ['COMPLETED', tx('Done', 'انجام شد', 'تم', 'Fertig')],
              ['SKIPPED', tx('Skip', 'رد شد', 'تخطي', 'Skip')],
              ['REST', tx('Rest', 'استراحت', 'راحة', 'Ruhe')]
            ];
            return `<div class="sub-box col-gap" style="gap:8px">
              <div class="row-between">
                <div style="flex:1">
                  <strong>${tx(`Day ${d.dayNumber}`, `روز ${d.dayNumber}`, `اليوم ${d.dayNumber}`, `Tag ${d.dayNumber}`)}: ${esc(fa ? d.focusFa : d.focusEn)}</strong>
                  <div class="muted">${tx(`${d.setsPerExercise} sets · ${d.repRange} reps · ${d.rpe} · Rest ${d.restSeconds}s`, `${d.setsPerExercise} ست · ${d.repRange} تکرار · ${d.rpe} · استراحت ${d.restSeconds}s`, `${d.setsPerExercise} مجموعات · ${d.repRange} تكرار · ${d.rpe} · راحة ${d.restSeconds}s`, `${d.setsPerExercise} Sätze · ${d.repRange} Wdh. · ${d.rpe} · Pause ${d.restSeconds}s`)}</div>
                  <div class="muted" style="font-size:11px">${esc(names)}</div>
                </div>
                <button type="button" class="pill-btn small peach-btn" data-action="start-coach-day" data-dayidx="${d.dayNumber - 1}">${tx('▶ Start', '▶ شروع', '▶ بدء', '▶ Start')}</button>
              </div>
              <div class="chip-row" style="gap:6px">
                ${statusOpts.map(([st, lbl]) => `<button type="button" class="chip ${curStatus === st ? 'active' : ''}" style="padding:4px 10px;font-size:11px" data-action="set-weekly-day-status" data-key="${dayKey}" data-status="${st}">${esc(lbl)}</button>`).join('')}
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>

      ${overload.length ? `
        <div class="card col-gap">
          <span class="eyebrow">${tx('AUTO-PROGRESSION & DELOAD (ACSM 2-FOR-2)', 'اضافه‌بار خودکار و دیلود (ACSM)', 'التدرج التلقائي والتخفيف (ACSM)', 'AUTO-PROGRESSION & DELOAD (ACSM)')}</span>
          ${overload.map((o) => `
            <div class="sub-box col-gap" style="gap:4px">
              <div class="row-between">
                <strong>${esc(o.name)}</strong>
                <span class="badge-pill ${o.action === 'INCREASE_LOAD' ? 'good' : o.action === 'DELOAD_FATIGUE' ? 'bad' : 'warn'}">${esc(fa ? o.actionLabelFa : o.actionLabelEn)}</span>
              </div>
              <div class="muted">${esc(fa ? o.reasonFa : o.reasonEn)} ${o.suggestedWeightKg ? `→ ${o.suggestedWeightKg} kg` : ''}</div>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <div class="card col-gap">
        <span class="eyebrow">${tx(`DECISION AUDIT TRAIL (${auditTrail.length} TRACEABLE RULES)`, `شفافیت علمی تصمیم‌گیری (${auditTrail.length} قاعده)`, `سجل الشفافية العلمية (${auditTrail.length} قواعد)`, `ENTSCHEIDUNGSLOG (${auditTrail.length} REGELN)`)}</span>
        ${auditTrail.map((e) => `
          <details class="audit-details">
            <summary><strong>${esc(fa ? e.titleFa : e.titleEn)}</strong></summary>
            <div class="col-gap" style="margin-top:8px;font-size:12px">
              <div><strong>${tx('Inputs:', 'داده‌های ورودی:', 'المدخلات:', 'Eingaben:')}</strong> ${esc(fa ? e.inputsUsedFa : e.inputsUsedEn)}</div>
              <div><strong>${tx('Indicators:', 'شاخص‌ها:', 'المؤشرات:', 'Indikatoren:')}</strong> ${esc(fa ? e.indicatorsFa : e.indicatorsEn)}</div>
              <div class="muted"><strong>${tx('Formula / Ref:', 'فرمول و منبع:', 'الصيغة / المرجع:', 'Formel / Quelle:')}</strong> ${esc(e.formulaAndCitation)}</div>
              <div><strong>${tx('Adjustment Trigger:', 'قاعده تغییر خودکار:', 'قاعدة التعديل:', 'Anpassungsregel:')}</strong> ${esc(fa ? e.triggerRuleFa : e.triggerRuleEn)}</div>
            </div>
          </details>
        `).join('')}
      </div>
    `;
  }

  function renderCoachAssessTab(state, assessState, fa, lang) {
    const tx = (en, faT, ar, de) => xtr4(lang || state.prefs.lang || 'FA', en, faT, ar, de);
    const cats = [
      ['ALL', tx('ALL', 'همه', 'الكل', 'ALLE')],
      ['STATIC', tx('STATIC', 'پوسچر', 'الثابت', 'STATISCH')],
      ['ENDURANCE', tx('ENDURANCE', 'استقامت', 'التحمل', 'AUSDAUER')],
      ['MOBILITY', tx('MOBILITY', 'موبیلیتی', 'المرونة', 'MOBILITÄT')],
      ['STRENGTH', tx('STRENGTH', 'قدرتی', 'القوة', 'KRAFT')],
      ['CARDIO', tx('CARDIO', 'هوازی', 'الكارديو', 'CARDIO')]
    ];
    const selCat = assessState.cat || 'ALL';
    const tests = selCat === 'ALL' ? S.FITNESS_TESTS : S.FITNESS_TESTS.filter((t) => t.cat === selCat);
    const activeTest = S.FITNESS_TESTS.find((t) => t.type === assessState.testType) || tests[0] || S.FITNESS_TESTS[0];
    const logged = (state.assessments || []).slice().reverse();

    const latestByType = {};
    (state.assessments || []).forEach((a) => {
      latestByType[a.type] = Object.assign({}, S.evaluateFitnessTest(a.type, a.primaryVal, a.secondaryVal, state.prefs), { saved: a });
    });

    return `
      <div class="chip-row">
        ${cats.map(([c, lbl]) => `<button type="button" class="chip ${selCat === c ? 'active' : ''}" data-action="assess-cat" data-cat="${c}">${esc(lbl)}</button>`).join('')}
      </div>

      <div class="card col-gap">
        <span class="eyebrow">${tx('LOG ASSESSMENT (11 PROTOCOLS)', 'ثبت آزمون جدید (۱۱ پروتکل)', 'تسجيل اختبار (11 بروتوكولاً)', 'TEST ERFASSEN (11 PROTOKOLLE)')}</span>
        <select id="assess-type-select" data-action="assess-select">
          ${tests.map((t) => `<option value="${t.type}" ${t.type === activeTest.type ? 'selected' : ''}>${esc(fa ? t.titleFa : t.titleEn)} (${esc(t.unit)})</option>`).join('')}
        </select>
        <div class="muted">${esc(fa ? activeTest.guideFa : activeTest.guideEn)}</div>
        <div class="row-gap">
          <div style="flex:1">
            <label class="field-label">${esc(activeTest.unit)}</label>
            <input id="assess-primary-input" class="input" type="number" step="0.1" value="${esc(assessState.primaryVal || '')}" placeholder="60"/>
          </div>
          ${activeTest.hasSecondary ? `
            <div style="flex:1">
              <label class="field-label">${esc(fa ? activeTest.secondaryLabelFa : activeTest.secondaryLabelEn)}</label>
              <input id="assess-secondary-input" class="input" type="number" step="1" value="${esc(assessState.secondaryVal || '')}" placeholder="128"/>
            </div>
          ` : ''}
        </div>
        <input id="assess-notes-input" class="input" type="text" placeholder="${tx('Optional notes (conditions, fatigue)...', 'یادداشت اختیاری...', 'ملاحظات اختيارية...', 'Optionale Notizen...')}"/>
        <button type="button" class="pill-btn peach-btn full" data-action="save-assessment">${tx('Save Score & Update Plan', 'ثبت و بروزرسانی برنامه تمرین', 'حفظ النتيجة وتحديث الخطة', 'Speichern & Plan aktualisieren')}</button>
      </div>

      ${Object.keys(latestByType).length ? `
        <div class="col-gap">
          <span class="eyebrow">${tx('ACTIVE BASELINE SCORES', 'امتیازهای پایه فعال', 'النتائج الأساسية النشطة', 'AKTIVE BASISWERTE')}</span>
          ${Object.values(latestByType).map((r) => {
            const def = S.FITNESS_TESTS.find((t) => t.type === r.type) || {};
            const pillCls = r.tier === 'SUPERIOR' || r.tier === 'EXCELLENT' || r.tier === 'GOOD' ? 'good' : r.tier === 'FAIR' ? 'warn' : 'bad';
            return `<div class="card col-gap" style="gap:6px">
              <div class="row-between">
                <strong>${esc(fa ? def.titleFa : def.titleEn)}</strong>
                <span class="badge-pill ${pillCls}">${esc(fa ? r.tierLabelFa : r.tierLabelEn)} · P${r.percentileMid}</span>
              </div>
              <div class="h3 mono" style="color:var(--peach)">${esc(fa ? r.derivedLabelFa : r.derivedLabelEn)}</div>
              <div class="muted">${esc(fa ? r.implicationFa : r.implicationEn)}</div>
              <div class="muted" style="font-size:11px">${tx('Ref:', 'منبع:', 'المرجع:', 'Quelle:')} ${esc(r.citation)}</div>
            </div>`;
          }).join('')}
        </div>
      ` : `<div class="card muted">${tx('No assessments logged yet. Log a test above to personalize exercise selection and rest periods.', 'هنوز آزمونی ثبت نشده است.', 'لا توجد اختبارات مسجلة بعد.', 'Noch keine Tests erfasst.')}</div>`}

      ${logged.length ? `
        <div class="col-gap">
          <span class="eyebrow">${tx('HISTORY', 'تاریخچه', 'السجل', 'VERLAUF')} (${logged.length})</span>
          ${logged.map((a) => {
            const def = S.FITNESS_TESTS.find((t) => t.type === a.type);
            const title = def ? (fa ? def.titleFa : def.titleEn) : a.type;
            return `<div class="card row-between">
              <div>
                <strong>${esc(title)}</strong>
                <div class="muted">${a.primaryVal}${a.secondaryVal != null ? ` / HR ${a.secondaryVal}` : ''} · ${new Date(a.ts).toLocaleDateString(lang === 'FA' ? 'fa-IR' : lang === 'AR' ? 'ar' : lang === 'DE' ? 'de-DE' : 'en-US')}</div>
              </div>
              <button type="button" class="circle-icon-btn" data-action="del-assessment" data-id="${a.id}" aria-label="${tx('Delete', 'حذف', 'حذف', 'Löschen')}">${A.icon('trash')}</button>
            </div>`;
          }).join('')}
        </div>
      ` : ''}
    `;
  }

  function renderCoachDietsTab(state, snap, fa, lang) {
    const tx = (en, faT, ar, de) => xtr4(lang || state.prefs.lang || 'FA', en, faT, ar, de);
    const cycling = S.detectWeightCycling(state.bodyMetrics);
    const p = state.prefs;
    const statusLabel = (st) => {
      if (st === 'RECOMMENDED') return tx('RECOMMENDED', 'توصیه‌شده', 'موصى به', 'EMPFOHLEN');
      if (st === 'ELIGIBLE_WITH_CAUTION') return tx('CAUTION', 'با احتیاط', 'بحذر', 'VORSICHT');
      if (st === 'CONTRAINDICATED') return tx('CONTRAINDICATED', 'منع مصرف', 'غير مناسب', 'GESPERRT');
      if (st === 'EDUCATIONAL_WARNING') return tx('WARNING', 'هشدار آموزشی', 'تحذير تعليمي', 'WARNUNG');
      return String(st || '').replace(/_/g, ' ');
    };
    return `
      ${cycling ? `<div class="card col-gap" style="border-color:var(--amber);background:rgba(224,177,90,0.12)">
        <strong style="color:var(--amber)">⚠ ${tx('Weight Cycling Detected', 'نوسان سریع وزن شناسایی شد', 'تم رصد تقلب سريع في الوزن', 'Gewichtsschwankungen erkannt')}</strong>
        <div class="muted">${tx('Repeated >=2.5% weight swings observed in 90 days. Mediterranean + 2-week maintenance break prioritized.', 'نوسانات مکرر وزن در ۹۰ روز اخیر ثبت شده است. الگوی مدیترانه‌ای و ۲ هفته تثبیت پیشنهاد می‌شود.', 'لوحظت تقلبات متكررة في الوزن خلال 90 يومًا. يُوصى بالنظام المتوسطي وأسبوعين للتثبيت.', 'Wiederholte Schwankungen >=2,5% erkannt. Mediterrane Kost & 2 Wochen Erhaltung empfohlen.')}</div>
      </div>` : ''}

      <div class="card col-gap">
        <span class="eyebrow" style="color:var(--peach)">${tx('PROTOCOL TUNING CONTROLS', 'تنظیم دقیق پروتکل تغذیه', 'إعدادات ضبط البروتوكول', 'PROTOKOLL-FEINEINSTELLUNG')}</span>
        <div class="bento-2">
          <div>
            <label class="field-label">${tx('IF Start Hour', 'شروع پنجره تغذیه IF', 'بداية نافذة الصيام', 'IF Startstunde')}</label>
            <input id="pt-if-start" class="input mono" type="number" min="0" max="23" value="${p.fastingWindowStartHour != null ? p.fastingWindowStartHour : 12}"/>
          </div>
          <div>
            <label class="field-label">${tx('IF End Hour', 'پایان پنجره تغذیه IF', 'نهاية نافذة الصيام', 'IF Endstunde')}</label>
            <input id="pt-if-end" class="input mono" type="number" min="0" max="23" value="${p.fastingWindowEndHour != null ? p.fastingWindowEndHour : 20}"/>
          </div>
          <div>
            <label class="field-label">${tx('Keto Max Carbs (g)', 'سقف کربوهیدرات کتو (g)', 'حد الكيتو (g)', 'Keto Max Carbs (g)')}</label>
            <input id="pt-keto" class="input mono" type="number" min="15" max="80" value="${p.ketoMaxCarbsG != null ? p.ketoMaxCarbsG : 35}"/>
          </div>
          <div>
            <label class="field-label">${tx('Atkins Net Cap (g)', 'سقف کربو خالص اتکینز (g)', 'حد أتكينز (g)', 'Atkins Netto-Limit (g)')}</label>
            <input id="pt-atkins" class="input mono" type="number" min="15" max="100" value="${p.atkinsPhaseNetCarbCapG != null ? p.atkinsPhaseNetCarbCapG : 25}"/>
          </div>
          <div>
            <label class="field-label">${tx('Carb Cycle High (g)', 'روز پرکربوهیدرات (g)', 'يوم كارب عالي (g)', 'Carb Cycle Hoch (g)')}</label>
            <input id="pt-cc-high" class="input mono" type="number" min="120" max="550" value="${p.carbCycleHighCarbsG != null ? p.carbCycleHighCarbsG : 260}"/>
          </div>
          <div>
            <label class="field-label">${tx('Carb Cycle Low (g)', 'روز کم‌کربوهیدرات (g)', 'يوم كارب منخفض (g)', 'Carb Cycle Niedrig (g)')}</label>
            <input id="pt-cc-low" class="input mono" type="number" min="40" max="250" value="${p.carbCycleLowCarbsG != null ? p.carbCycleLowCarbsG : 100}"/>
          </div>
        </div>
        <div>
          <label class="field-label">${tx('Protein Target (g / kg bodyweight)', 'هدف پروتئین (g/kg وزن بدن)', 'هدف البروتين (g/kg)', 'Proteinziel (g/kg)')}</label>
          <input id="pt-prot" class="input mono" type="number" step="0.1" min="1.2" max="2.8" value="${p.proteinPerKgTarget != null ? p.proteinPerKgTarget : 1.8}"/>
        </div>
        <label class="row-gap" style="cursor:pointer">
          <input id="pt-cc-align" type="checkbox" ${p.alignCarbCycleWithTrainingDays !== false ? 'checked' : ''} style="width:18px;height:18px"/>
          <span>${tx('Align high-carb days with training days', 'هم‌راستاسازی روزهای پرکربو با روزهای تمرین', 'مواءمة أيام الكارب العالي مع التمرين', 'Hohe Carbs an Trainingstagen')}</span>
        </label>
        <button type="button" class="pill-btn peach-btn full" data-action="save-protocol-tuning">${tx('Save Protocol Tuning', 'ذخیره تنظیمات پروتکل', 'حفظ إعدادات البروتوكول', 'Einstellungen speichern')}</button>
      </div>

      <div class="col-gap">
        ${snap.protocols.map((ev) => {
          const sp = ev.spec;
          const active = state.prefs.protocolId === sp.id;
          const badgeCls = ev.status === 'RECOMMENDED' ? 'good' : ev.status === 'CONTRAINDICATED' || ev.status === 'EDUCATIONAL_WARNING' ? 'bad' : 'warn';
          return `<div class="card col-gap" style="${active ? 'border-color:var(--peach)' : ''}">
            <div class="row-between">
              <div>
                <strong>${esc(fa ? sp.titleFa : sp.titleEn)}</strong>
                <div class="muted">${tx('Fit Score:', 'امتیاز تناسب:', 'درجة التوافق:', 'Passung:')} ${ev.fitScore}/100</div>
              </div>
              <span class="badge-pill ${badgeCls}">${esc(statusLabel(ev.status))}</span>
            </div>
            <div class="muted">${esc(fa ? ev.reasonsFa[0] : ev.reasonsEn[0])}</div>
            <details>
              <summary class="muted" style="cursor:pointer;font-weight:700">${tx('Full protocol specs, contraindications & macro preview', 'جزئیات کامل، منع مصرف و توزیع ماکرو', 'التفاصيل الكاملة وموانع الاستخدام والماكرو', 'Details, Kontraindikationen & Makro-Vorschau')}</summary>
              <div class="col-gap" style="margin-top:8px;font-size:12px">
                <div><strong>${tx('Objective:', 'هدف اصلی:', 'الهدف:', 'Ziel:')}</strong> ${esc(fa ? sp.objectiveFa : sp.objectiveEn)}</div>
                <div><strong>${tx('Population:', 'جمعیت هدف:', 'الفئة المستهدفة:', 'Zielgruppe:')}</strong> ${esc(fa ? sp.targetPopulationFa : sp.targetPopulationEn)}</div>
                <div><strong>${tx('Calorie rule:', 'قانون کالری:', 'قاعدة السعرات:', 'Kalorienregel:')}</strong> ${esc(fa ? sp.calorieRuleFa : sp.calorieRuleEn)}</div>
                <div><strong>${tx('Macros:', 'درشت‌مغذی‌ها:', 'المغذيات:', 'Makros:')}</strong> ${esc(fa ? sp.macroRuleFa : sp.macroRuleEn)}</div>
                <div><strong>${tx('Timing:', 'زمان‌بندی:', 'التوقيت:', 'Timing:')}</strong> ${esc(fa ? sp.mealTimingFa : sp.mealTimingEn)}</div>
                <div><strong>${tx('Expected outcomes:', 'نتایج مورد انتظار:', 'النتائج المتوقعة:', 'Erwartete Ergebnisse:')}</strong> ${esc(fa ? sp.expectedOutcomesFa : sp.expectedOutcomesEn)}</div>
                <div><strong>${tx('Monitoring:', 'معیار پایش:', 'المتابعة:', 'Überwachung:')}</strong> ${esc(fa ? sp.monitoringCriteriaFa : sp.monitoringCriteriaEn)}</div>
                <div style="color:var(--coral)"><strong>${tx('Contraindications:', 'موارد منع مصرف:', 'موانع الاستخدام:', 'Gegenanzeigen:')}</strong> ${(fa ? sp.contraindicationsFa : sp.contraindicationsEn).join(' · ')}</div>
                <div class="badge-pill">${tx('Preview:', 'پیش‌نمایش:', 'معاينة:', 'Vorschau:')} P ${ev.macroPreview.proteinG}g · C ${ev.macroPreview.carbsG}g · F ${ev.macroPreview.totalFatG}g</div>
              </div>
            </details>
            ${sp.selectable && ev.status !== 'CONTRAINDICATED'
              ? `<button type="button" class="pill-btn small ${active ? 'peach-btn' : ''}" data-action="select-protocol" data-id="${sp.id}">${active ? tx('✓ Active Protocol', '✓ پروتکل فعال', '✓ البروتوكول النشط', '✓ Aktives Protokoll') : tx('Activate Protocol', 'فعال‌سازی پروتکل', 'تفعيل البروتوكول', 'Protokoll aktivieren')}</button>`
              : `<div class="badge-pill bad">${sp.selectable ? tx('Blocked for safety flags', 'به دلیل محدودیت پزشکی مسدود شد', 'محظور لدواعي السلامة', 'Aus Sicherheitsgründen gesperrt') : tx('Educational Warning — Non-Selectable', 'هشدار آموزشی — غیرقابل انتخاب', 'تحذير تعليمي — غير قابل للاختيار', 'Warnhinweis — nicht wählbar')}</div>`}
          </div>`;
        }).join('')}
      </div>
    `;
  }

  function renderCoachProfileTab(state, fa, lang) {
    const tx = (en, faT, ar, de) => xtr4(lang || state.prefs.lang || 'FA', en, faT, ar, de);
    const p = state.prefs;
    const rate = p.targetWeeklyChangePct != null ? Number(p.targetWeeklyChangePct) : 0;
    return `
      <div class="card col-gap">
        <span class="eyebrow">${tx('ATHLETE BIOMETRICS & SCIENCE CONTROLS', 'مشخصات زیستی و تنظیمات علمی', 'القياسات الحيوية والإعدادات العلمية', 'BIOMETRIE & WISSENSCHAFT')}</span>
        <div class="bento-2">
          <div>
            <label class="field-label">${tx('Sex', 'جنسیت', 'الجنس', 'Geschlecht')}</label>
            <select id="cp-sex" data-action="cp-change">
              <option value="MALE" ${p.sex === 'MALE' ? 'selected' : ''}>${tx('Male', 'مرد', 'ذكر', 'Männlich')}</option>
              <option value="FEMALE" ${p.sex === 'FEMALE' ? 'selected' : ''}>${tx('Female', 'زن', 'أنثى', 'Weiblich')}</option>
            </select>
          </div>
          <div>
            <label class="field-label">${tx('Age (yr)', 'سن (سال)', 'العمر', 'Alter (J.)')}</label>
            <input id="cp-age" class="input" type="number" value="${p.ageYears}" data-action="cp-change"/>
          </div>
          <div>
            <label class="field-label">${tx('Weight (kg)', 'وزن (kg)', 'الوزن (kg)', 'Gewicht (kg)')}</label>
            <input id="cp-weight" class="input" type="number" step="0.5" value="${p.weightKg}" data-action="cp-change"/>
          </div>
          <div>
            <label class="field-label">${tx('Height (cm)', 'قد (cm)', 'الطول (cm)', 'Größe (cm)')}</label>
            <input id="cp-height" class="input" type="number" value="${p.heightCm}" data-action="cp-change"/>
          </div>
        </div>
        <div>
          <label class="field-label">${tx('Body Fat % (optional — enables Katch/Cunningham)', 'درصد چربی بدن (اختیاری)', 'نسبة الدهون % (اختياري)', 'Körperfett % (optional)')}</label>
          <input id="cp-bf" class="input" type="number" step="0.5" value="${p.bodyFatPct != null ? p.bodyFatPct : ''}" placeholder="${tx('Leave empty for Mifflin-St Jeor', 'خالی بگذارید (میفلین-سنت جئور)', 'اتركه فارغًا (Mifflin-St Jeor)', 'Leer für Mifflin-St Jeor')}" data-action="cp-change"/>
        </div>
        <div>
          <label class="field-label">${tx('Goal', 'هدف', 'الهدف', 'Ziel')}</label>
          <select id="cp-goal" data-action="cp-change">
            ${Object.entries(S.GOALS).map(([k, v]) => `<option value="${k}" ${p.goal === k ? 'selected' : ''}>${esc(fa ? v.labelFa : v.labelEn)}</option>`).join('')}
          </select>
        </div>
        <div class="bento-2">
          <div>
            <label class="field-label">${tx('Experience', 'سابقه تمرین', 'الخبرة', 'Erfahrung')}</label>
            <select id="cp-exp" data-action="cp-change">
              ${Object.entries(S.EXPERIENCES).map(([k, v]) => `<option value="${k}" ${p.experience === k ? 'selected' : ''}>${esc(fa ? v.labelFa : v.labelEn)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field-label">${tx('Activity (PAL)', 'سطح فعالیت (PAL)', 'مستوى النشاط (PAL)', 'Aktivität (PAL)')}</label>
            <select id="cp-pal" data-action="cp-change">
              ${Object.entries(S.ACTIVITY_TIERS).map(([k, v]) => `<option value="${k}" ${p.activityTier === k ? 'selected' : ''}>${esc(fa ? v.labelFa : v.labelEn)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div>
          <div class="row-between"><label class="field-label">${tx('Training days/week', 'روزهای تمرین در هفته', 'أيام التدريب/أسبوع', 'Trainingstage/Woche')}</label><strong class="mono">${tx(`${p.targetDaysPerWeek || 4} d/wk`, `${p.targetDaysPerWeek || 4} روز`, `${p.targetDaysPerWeek || 4} أيام`, `${p.targetDaysPerWeek || 4} T/Wo`)}</strong></div>
          <input id="cp-days" type="range" min="2" max="6" step="1" value="${p.targetDaysPerWeek || 4}" data-action="cp-change"/>
        </div>
        <div>
          <label class="field-label">${tx('BMR Formula Mode', 'معادله متابولیسم پایه (BMR)', 'معادلة الأيض الأساسي', 'BMR-Formel')}</label>
          <select id="cp-formula" data-action="cp-change">
            <option value="AUTO" ${p.preferredFormula === 'AUTO' ? 'selected' : ''}>${tx('Auto-select (Recommended)', 'انتخاب خودکار (پیشنهادی)', 'اختيار تلقائي (موصى به)', 'Automatisch (Empfohlen)')}</option>
            ${Object.entries(S.BMR_FORMULAS).map(([k, v]) => `<option value="${k}" ${p.preferredFormula === k ? 'selected' : ''}>${esc(fa ? v.labelFa : v.labelEn)}</option>`).join('')}
          </select>
        </div>
        <div>
          <div class="row-between">
            <label class="field-label">${tx('Weekly weight rate (% BW/wk)', 'نرخ تغییر وزن هفتگی (%)', 'معدل تغير الوزن الأسبوعي (%)', 'Wöchentliche Rate (% KG/Wo)')}</label>
            <strong class="mono">${p.targetWeeklyChangePct == null ? tx('Auto', 'خودکار', 'تلقائي', 'Auto') : `${rate.toFixed(2)}%/wk`}</strong>
          </div>
          <input id="cp-rate" type="range" min="-1.0" max="0.5" step="0.05" value="${rate}" data-action="cp-rate"/>
          <button type="button" class="pill-btn small" style="margin-top:6px" data-action="cp-rate-auto">${tx('Reset Rate to Auto', 'بازگشت به نرخ خودکار', 'إعادة التعيين تلقائيًا', 'Auf Auto zurücksetzen')}</button>
        </div>
      </div>

      <div class="card col-gap">
        <span class="eyebrow">${tx('CLINICAL / PAR-Q+ SAFETY FLAGS', 'غربالگری ایمنی پزشکی (PAR-Q+)', 'فحص السلامة الطبية (PAR-Q+)', 'MEDIZINISCHE SICHERHEITSCHECK (PAR-Q+)')}</span>
        ${S.MEDICAL_FLAGS.map((fl) => {
          const checked = (p.medicalFlags || []).includes(fl.id);
          return `<label class="row-gap" style="cursor:pointer">
            <input type="checkbox" ${checked ? 'checked' : ''} data-action="toggle-med-flag" data-flag="${fl.id}" style="width:18px;height:18px"/>
            <span>${esc(fa ? fl.labelFa : fl.labelEn)}</span>
          </label>`;
        }).join('')}
      </div>
    `;
  }

  // ===================== RECOVERY SCREEN (HEAT/COLD TICK RULER + BREATHING) =====================
  function renderRecoveryScreen(ctx) {
    const { state } = ctx;
    const now = new Date();
    const dayIdx = (now.getDay() + 6) % 7;
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - dayIdx);
    weekStart.setHours(0, 0, 0, 0);
    const weekLogs = (state.recovery || []).filter((r) => r.ts >= weekStart.getTime());
    const heatMin = Math.floor(weekLogs.filter((r) => r.kind === 'SAUNA' || r.kind === 'CONTRAST').reduce((s, r) => s + r.durSec, 0) / 60);
    const coldMin = Math.floor(weekLogs.filter((r) => r.kind === 'COLD_PLUNGE' || r.kind === 'CONTRAST').reduce((s, r) => s + r.durSec, 0) / 60);

    const tiles = [
      { kind: 'SAUNA', title: 'Sauna', sub: 'High heat' },
      { kind: 'COLD_PLUNGE', title: 'Cold Plunge', sub: 'Cold water' },
      { kind: 'CONTRAST', title: 'Contrast', sub: 'Hot then cold' },
      { kind: 'BREATHING', title: 'Breathing', sub: 'Coached pacing' }
    ];

    return `
      <div class="row-gap">
        <button type="button" class="circle-icon-btn" data-action="back" aria-label="Back">${A.icon('back')}</button>
        <h1 class="h2">Recovery</h1>
      </div>

      <div class="card col-gap">
        <div class="bento-2" style="gap:16px">
          <div class="col-gap" style="gap:6px">
            <span class="eyebrow">HEAT</span>
            <div><span class="h1 mono">${heatMin}</span><span class="muted"> min</span></div>
            <div class="bar-track" style="height:5px"><div class="bar-fill" style="width:${Math.min(100, (heatMin / 60) * 100)}%;background:var(--coral)"></div></div>
            <span class="muted">of 60 min this week</span>
          </div>
          <div class="col-gap" style="gap:6px">
            <span class="eyebrow">COLD</span>
            <div><span class="h2 mono">${coldMin}</span><span class="muted"> min</span></div>
            <div class="bar-track" style="height:5px"><div class="bar-fill" style="width:${Math.min(100, (coldMin / 11) * 100)}%;background:var(--water)"></div></div>
            <span class="muted">of 11 min this week</span>
          </div>
        </div>
        <div class="week-strip" style="margin-top:4px">
          ${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => `
            <div class="day-dot-col"><span style="width:14px;height:3px;border-radius:3px;background:var(--border)"></span><span class="eyebrow" style="${i === dayIdx ? 'color:var(--ink)' : ''}">${d}</span></div>
          `).join('')}
        </div>
      </div>

      <span class="eyebrow">LOG</span>
      <div class="bento-2">
        ${tiles.map((t) => `
          <div class="card card-interactive rec-tile" data-action="open-rec-sheet" data-kind="${t.kind}">
            ${A.recoveryArtworkSvg(t.kind)}
            <div><div class="h3">${t.title}</div><div class="muted">${t.sub}</div></div>
          </div>
        `).join('')}
      </div>

      <div class="card card-interactive row-between" data-action="open-stretches">
        <div class="row-gap">
          <span class="circle-icon-btn" style="pointer-events:none">🧘</span>
          <div><div class="h3">Mobility and stretching</div><div class="muted">Open the stretches in the library</div></div>
        </div>
        ${A.icon('chevron')}
      </div>

      <span class="eyebrow">LATEST</span>
      ${state.recovery.length ? state.recovery.slice().reverse().map((r) => `
        <div class="card row-between">
          <div>
            <strong>${esc(r.kind)} · ${formatClock(r.durSec)}</strong>
            <div class="muted">${new Date(r.ts).toLocaleDateString()} ${r.rounds > 1 ? `· ${r.rounds} rounds` : ''} ${r.tempC != null ? `· ${r.tempC}°C` : ''} ${r.note ? `· ${esc(r.note)}` : ''}</div>
          </div>
          <button type="button" class="circle-icon-btn" data-action="del-recovery" data-id="${r.id}">${A.icon('trash')}</button>
        </div>
      `).join('') : '<div class="muted">No recovery sessions logged yet.</div>'}
    `;
  }

  // ===================== ROUTES SCREEN (GPX PARSER + CANVAS MINIMAP) =====================
  function renderRoutesScreen(ctx) {
    const { state } = ctx;
    return `
      <div class="row-between">
        <div class="row-gap">
          <button type="button" class="circle-icon-btn" data-action="back" aria-label="Back">${A.icon('back')}</button>
          <div>
            <h1 class="h2">Routes</h1>
            <div class="muted">Outdoor workouts &amp; GPS trails</div>
          </div>
        </div>
        <span class="badge-pill beta">BETA</span>
      </div>

      <div class="card col-gap">
        <strong>Import GPX track</strong>
        <div class="muted">Import outdoor runs, hikes, or rides exported from Strava, Garmin, Apple Watch, or Komoot (.gpx).</div>
        <label class="pill-btn peach-btn full" style="cursor:pointer">
          📂 Import .GPX Route File
          <input type="file" id="gpx-file-input" accept=".gpx,.xml" style="display:none" data-action="import-gpx"/>
        </label>
      </div>

      ${state.routes.length ? state.routes.slice().reverse().map((r) => `
        <div class="card col-gap">
          <div class="row-between">
            <div>
              <strong>${esc(r.name)}</strong>
              <div class="muted">${r.distKm.toFixed(2)} km · +${Math.round(r.elevM)}m gain · ${new Date(r.ts).toLocaleDateString()}</div>
            </div>
            <button type="button" class="circle-icon-btn" data-action="del-route" data-id="${r.id}">${A.icon('trash')}</button>
          </div>
          <svg viewBox="0 0 260 80" class="route-svg-preview">
            ${routePolylineSvg(r.points)}
          </svg>
        </div>
      `).join('') : `
        <div class="card col-gap" style="text-align:center;padding:28px">
          <div style="font-size:32px;opacity:0.6">🗺</div>
          <div class="h3">No routes imported yet</div>
          <div class="muted">Upload a .gpx file above to inspect distance, elevation gain, and route path offline.</div>
        </div>
      `}
    `;
  }

  function routePolylineSvg(pts) {
    if (!Array.isArray(pts) || pts.length < 2) {
      return '<path d="M16 58 Q 75 18 132 46 T 244 24" fill="none" stroke="var(--peach)" stroke-width="3" stroke-linecap="round"/>';
    }
    const minLat = Math.min(...pts.map((p) => p[0])), maxLat = Math.max(...pts.map((p) => p[0]));
    const minLon = Math.min(...pts.map((p) => p[1])), maxLon = Math.max(...pts.map((p) => p[1]));
    const dLat = Math.max(0.0001, maxLat - minLat);
    const dLon = Math.max(0.0001, maxLon - minLon);
    const d = pts.map((p, i) => {
      const x = 14 + ((p[1] - minLon) / dLon) * 232;
      const y = 68 - ((p[0] - minLat) / dLat) * 56;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    return `<path d="${d}" fill="none" stroke="var(--peach)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  // ===================== JOURNAL SCREEN =====================
  function renderJournalScreen(ctx) {
    const { state } = ctx;
    const lang = state.prefs.lang || 'FA';
    const tx = (en, fa, ar, de) => xtr4(lang, en, fa, ar, de);
    const moods = [
      { id: 'Strong', label: tx('Strong', 'قدرتمند', 'قوي', 'Stark') },
      { id: 'Dialed', label: tx('Dialed', 'متمرکز', 'مركز', 'Fokussiert') },
      { id: 'Tired', label: tx('Tired', 'خسته', 'متعب', 'Müde') },
      { id: 'Sore', label: tx('Sore', 'کوفته', 'مرهق', 'Muskelkater') }
    ];
    const moodLbl = (m) => (moods.find((x) => x.id === m) || moods[0]).label;
    return `
      <div class="row-gap">
        <button type="button" class="circle-icon-btn" data-action="back" aria-label="${tx('Back', 'بازگشت', 'رجوع', 'Zurück')}">${A.icon('back')}</button>
        <div>
          <h1 class="h2">${tx('Training Journal', 'یادداشت تمرین', 'مذكرات التدريب', 'Trainingstagebuch')}</h1>
          <div class="muted">${tx('Form cues, energy & reflections', 'نکات اجرا، سطح انرژی و بازخورد تمرین', 'ملاحظات الأداء والطاقة', 'Technikhinweise, Energie & Reflexion')}</div>
        </div>
      </div>

      <div class="card col-gap">
        <span class="eyebrow">${tx('NEW ENTRY', 'یادداشت جدید', 'إدخال جديد', 'NEUER EINTRAG')}</span>
        <input id="j-title" class="input" type="text" placeholder="${tx('Title (e.g. Heavy Squats felt fast)', 'عنوان (مثلاً اسکات سنگین عالی بود)', 'العنوان (مثل السكوات كان ممتازًا)', 'Titel (z.B. Schwere Kniebeugen)')}"/>
        <div class="chip-row" id="j-mood-row">
          ${moods.map((m, i) => `<button type="button" class="chip ${i === 0 ? 'active' : ''}" data-action="pick-mood" data-mood="${m.id}">${m.label}</button>`).join('')}
        </div>
        <textarea id="j-body" rows="3" placeholder="${tx('Notes on sleep, joints, cues...', 'یادداشت درباره خواب، مفاصل و نکات فنی...', 'ملاحظات حول النوم والمفاصل والأداء...', 'Notizen zu Schlaf, Gelenken, Technik...')}"></textarea>
        <button type="button" class="pill-btn peach-btn full" data-action="save-journal">${tx('Save Entry', 'ذخیره یادداشت', 'حفظ الإدخال', 'Eintrag speichern')}</button>
      </div>

      ${state.journal.slice().reverse().map((j) => `
        <div class="card col-gap" style="gap:6px">
          <div class="row-between">
            <strong>${esc(j.title)}</strong>
            <div class="row-gap">
              <span class="badge-pill">${esc(moodLbl(j.mood || 'Strong'))}</span>
              <button type="button" class="circle-icon-btn" data-action="del-journal" data-id="${j.id}" aria-label="${tx('Delete', 'حذف', 'حذف', 'Löschen')}">${A.icon('trash')}</button>
            </div>
          </div>
          <div class="muted" style="line-height:1.45">${esc(j.body)}</div>
        </div>
      `).join('')}
    `;
  }

  // ===================== GPX PARSER =====================
  function parseGpxXml(xmlText, filename) {
    const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
    const nameEl = doc.querySelector('trk > name') || doc.querySelector('metadata > name');
    const name = (nameEl && nameEl.textContent.trim()) || filename.replace(/\.gpx$/i, '');
    const trkpts = [...doc.querySelectorAll('trkpt')];
    const pts = trkpts.map((el) => {
      const lat = parseFloat(el.getAttribute('lat'));
      const lon = parseFloat(el.getAttribute('lon'));
      const eleEl = el.querySelector('ele');
      const ele = eleEl ? parseFloat(eleEl.textContent) : null;
      return isNaN(lat) || isNaN(lon) ? null : [lat, lon, ele];
    }).filter(Boolean);

    let distKm = 0, elevM = 0;
    const R = 6371;
    for (let i = 1; i < pts.length; i++) {
      const [la1, lo1, el1] = pts[i - 1], [la2, lo2, el2] = pts[i];
      const dLat = (la2 - la1) * Math.PI / 180;
      const dLon = (lo2 - lo1) * Math.PI / 180;
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(la1 * Math.PI / 180) * Math.cos(la2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
      distKm += R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      if (el1 != null && el2 != null && el2 > el1) elevM += (el2 - el1);
    }

    // Downsample points to keep localStorage tiny
    const step = Math.max(1, Math.floor(pts.length / 80));
    const sampled = pts.filter((_, idx) => idx % step === 0 || idx === pts.length - 1).map((p) => [Number(p[0].toFixed(5)), Number(p[1].toFixed(5))]);
    return { name, distKm: Number(distKm.toFixed(2)), elevM: Math.round(elevM), pointCount: pts.length, points: sampled };
  }

  // ===================== GYM HUB (GROUP CLASSES & STUDIO SESSIONS) =====================
  function renderGymHubScreen(ctx) {
    const { state, activeAccount } = ctx;
    const lang = state.prefs.lang || 'FA';
    const tx = (en, fa, ar, de) => xtr4(lang, en, fa, ar, de);
    const isCoach = activeAccount && activeAccount.role === 'COACH';
    const myId = (activeAccount && activeAccount.id) || 'local_user';
    const classes = state.gymClasses || [];
    const totalSeats = classes.reduce((s, c) => s + (Number(c.capacity) || 0), 0);
    const enrolledTotal = classes.reduce((s, c) => s + ((c.enrolledAccountIds || []).length), 0);
    const myEnrolled = classes.filter((c) => (c.enrolledAccountIds || []).includes(myId)).length;

    return `
      <div class="row-between">
        <div class="row-gap">
          <button type="button" class="circle-icon-btn" data-action="back" aria-label="${tx('Back', 'بازگشت', 'رجوع', 'Zurück')}">${A.icon('back')}</button>
          <div>
            <h1 class="h2">${tx('Gym Hub', 'باشگاه و کلاس‌های گروهی', 'النادي والحصص الجماعية', 'Studio & Gruppenkurse')}</h1>
            <div class="muted">${tx('Studio sessions, capacity & attendance', 'مدیریت کلاس‌ها، ظرفیت و ثبت‌نام محلی', 'إدارة الحصص والسعة والحضور', 'Kurse, Kapazität & Teilnahme')}</div>
          </div>
        </div>
        ${isCoach ? `<button type="button" class="pill-btn small peach-btn" data-action="open-gym-class-modal">${tx('+ New Class', '+ کلاس جدید', '+ حصة جديدة', '+ Neuer Kurs')}</button>` : ''}
      </div>

      <div class="bento-3" style="text-align:center">
        <div class="card stat-mini"><strong class="h2 mono">${classes.length}</strong><span>${tx('Classes', 'کلاس‌ها', 'الحصص', 'Kurse')}</span></div>
        <div class="card stat-mini"><strong class="h2 mono">${isCoach ? enrolledTotal : myEnrolled}</strong><span>${isCoach ? tx('Enrolled', 'ثبت‌نامی', 'المسجلون', 'Teilnehmer') : tx('My Spots', 'کلاس‌های من', 'حصصي', 'Meine Plätze')}</span></div>
        <div class="card stat-mini"><strong class="h2 mono">${totalSeats}</strong><span>${tx('Total Seats', 'ظرفیت کل', 'إجمالي المقاعد', 'Plätze')}</span></div>
      </div>

      ${classes.length ? classes.map((gc) => {
        const enrolledIds = Array.isArray(gc.enrolledAccountIds) ? gc.enrolledAccountIds : [];
        const isEnrolled = enrolledIds.includes(myId);
        const cap = Math.max(1, Number(gc.capacity) || 12);
        const pct = Math.min(100, Math.round((enrolledIds.length / cap) * 100));
        const isFull = enrolledIds.length >= cap && !isEnrolled;
        const stCls = gc.status === 'IN_PROGRESS' ? 'warn' : gc.status === 'COMPLETED' ? 'good' : '';
        const stLbl = gc.status === 'IN_PROGRESS'
          ? tx('IN PROGRESS', 'در حال اجرا', 'قيد التنفيذ', 'LÄUFT')
          : gc.status === 'COMPLETED'
            ? tx('COMPLETED', 'تمام شده', 'مكتملة', 'FERTIG')
            : tx('SCHEDULED', 'زمان‌بندی‌شده', 'مجدولة', 'GEPLANT');

        return `
          <div class="card col-gap">
            <div class="row-between">
              <div>
                <div class="h3">${esc(gc.title)}</div>
                <div class="muted">${esc(gc.zone || 'Main Studio')} · ${esc(gc.scheduleText || '')}</div>
                <div class="muted" style="font-size:11px">${tx('Coach:', 'مربی:', 'المدرب:', 'Trainer:')} ${esc(gc.coachName || 'Coach')}</div>
              </div>
              <span class="badge-pill ${stCls}">${stLbl}</span>
            </div>
            <div>
              <div class="row-between" style="font-size:12px;margin-bottom:4px">
                <span class="muted">${tx('Capacity', 'ظرفیت', 'السعة', 'Kapazität')}</span>
                <strong class="mono">${enrolledIds.length} / ${cap}</strong>
              </div>
              <div class="bar-track" style="height:6px"><div class="bar-fill" style="width:${pct}%;background:${isFull ? 'var(--coral)' : 'var(--peach)'}"></div></div>
            </div>
            ${isCoach ? `
              <div class="chip-row" style="gap:6px">
                ${gc.status !== 'IN_PROGRESS' ? `<button type="button" class="pill-btn small peach-btn" data-action="set-gym-class-status" data-id="${esc(gc.id)}" data-status="IN_PROGRESS">${tx('Start', 'شروع', 'بدء', 'Start')}</button>` : ''}
                ${gc.status !== 'COMPLETED' ? `<button type="button" class="pill-btn small sage-btn" data-action="set-gym-class-status" data-id="${esc(gc.id)}" data-status="COMPLETED">${tx('Complete', 'پایان', 'إكمال', 'Fertig')}</button>` : `<button type="button" class="pill-btn small" data-action="set-gym-class-status" data-id="${esc(gc.id)}" data-status="SCHEDULED">${tx('Reopen', 'بازگشایی', 'إعادة فتح', 'Öffnen')}</button>`}
                <button type="button" class="circle-icon-btn" data-action="del-gym-class" data-id="${esc(gc.id)}" aria-label="${tx('Delete', 'حذف', 'حذف', 'Löschen')}">${A.icon('trash')}</button>
              </div>
            ` : `
              <button type="button" class="pill-btn ${isEnrolled ? '' : 'peach-btn'} full" data-action="toggle-gym-class-enroll" data-id="${esc(gc.id)}" ${isFull ? 'disabled' : ''}>
                ${isEnrolled ? tx('Leave Class', 'انصراف از کلاس', 'مغادرة الحصة', 'Abmelden') : isFull ? tx('Class Full', 'تکمیل ظرفیت', 'الحصة ممتلئة', 'Ausgebucht') : tx('Enroll Now', 'ثبت‌نام در کلاس', 'سجّل الآن', 'Anmelden')}
              </button>
            `}
          </div>
        `;
      }).join('') : `<div class="card muted">${tx('No studio classes scheduled yet.', 'هنوز کلاسی تعریف نشده است.', 'لا توجد حصص مجدولة بعد.', 'Noch keine Kurse geplant.')}</div>`}
    `;
  }

  root.VarzinExtraScreens = {
    ALL_TOOLS,
    CURATED_RECIPES,
    renderToolsScreen,
    renderNutritionScreen,
    renderCoachScreen,
    renderGymHubScreen,
    renderRecoveryScreen,
    renderRoutesScreen,
    renderJournalScreen,
    parseGpxXml
  };
})(window);
