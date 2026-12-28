(function (root) {
  'use strict';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function tr4(lang, en, fa, ar, de) {
    if (lang === 'FA') return fa;
    if (lang === 'AR') return ar;
    if (lang === 'DE') return de;
    return en;
  }

  function normalizePhoneDigits(phone) {
    let digits = String(phone || '').replace(/[^\d+]/g, '');
    if (digits.startsWith('+')) digits = digits.slice(1);
    if (digits.startsWith('00')) digits = digits.slice(2);
    if (digits.startsWith('09') && digits.length === 11) digits = '98' + digits.slice(1);
    return digits.replace(/[^\d]/g, '');
  }

  function mealLabel(slot, lang) {
    if (slot === 'Breakfast') return tr4(lang, 'Breakfast', 'صبحانه', 'الإفطار', 'Frühstück');
    if (slot === 'Lunch') return tr4(lang, 'Lunch', 'ناهار', 'الغداء', 'Mittagessen');
    if (slot === 'Dinner') return tr4(lang, 'Dinner', 'شام', 'العشاء', 'Abendessen');
    return tr4(lang, 'Snack', 'میان‌وعده', 'وجبة خفيفة', 'Snack');
  }

  function buildShareSummary(lang, coachName, client, workout, diet, scope) {
    const lines = [];
    const includeW = (scope === 'BOTH' || scope === 'WORKOUT') && workout;
    const includeD = (scope === 'BOTH' || scope === 'DIET') && diet;
    const clientName = (client && client.fullName) || tr4(lang, 'Client', 'شاگرد', 'متدرب', 'Klient');

    lines.push(`VARZIN — ${tr4(lang, 'Training & Diet Plan', 'برنامه تمرین و تغذیه', 'خطة التدريب والتغذية', 'Trainings- & Ernährungsplan')}`);
    lines.push(`${tr4(lang, 'Client', 'شاگرد', 'المتدرب', 'Klient')}: ${clientName}`);
    if (coachName) lines.push(`${tr4(lang, 'Coach', 'مربی', 'المدرب', 'Trainer')}: ${coachName}`);
    lines.push('');

    if (includeW) {
      lines.push(`🏋️ ${tr4(lang, 'WORKOUT', 'برنامه تمرینی', 'برنامج التمرين', 'TRAINING')}: ${workout.title} (${workout.durationWeeks || 4}w)`);
      (workout.days || []).forEach((d) => {
        lines.push(`• ${d.title}`);
        (d.exercises || []).forEach((ex, i) => {
          const sets = (ex.sets && ex.sets.length) || 3;
          const reps = (ex.sets && ex.sets[0] && ex.sets[0].targetReps) || 10;
          const wt = (ex.sets && ex.sets[0] && ex.sets[0].targetWeightKg) || 0;
          const wtTxt = wt > 0 ? ` · ${wt} kg` : '';
          lines.push(`  ${i + 1}. ${ex.exerciseName || ex.slug} — ${sets}×${reps}${wtTxt} (${ex.restSeconds || 90}s)`);
        });
      });
      lines.push('');
    }

    if (includeD) {
      lines.push(`🥗 ${tr4(lang, 'DIET', 'رژیم غذایی', 'النظام الغذائي', 'ERNÄHRUNG')}: ${diet.title}`);
      lines.push(`${diet.targetCalories} kcal · P ${diet.targetProteinG} g · C ${diet.targetCarbsG} g · F ${diet.targetFatG} g · H2O ${diet.waterLiters || 2.5} L`);
      (diet.meals || []).forEach((m) => {
        if (!m.items || !m.items.length) return;
        lines.push(`• ${mealLabel(m.name, lang)}${m.timeHint ? ` (${m.timeHint})` : ''}`);
        m.items.forEach((it) => {
          lines.push(`  - ${it.name}: ${Math.round(it.grams)} g (${it.calories} kcal)`);
        });
      });
      if (diet.guidelines) {
        lines.push(`${tr4(lang, 'Notes', 'توصیه‌ها', 'ملاحظات', 'Hinweise')}: ${diet.guidelines}`);
      }
    }

    return lines.join('\n').trim();
  }

  function buildPrintableHtml(lang, coachName, client, workout, diet, scope) {
    const rtl = lang === 'FA' || lang === 'AR';
    const dir = rtl ? 'rtl' : 'ltr';
    const includeW = (scope === 'BOTH' || scope === 'WORKOUT') && workout;
    const includeD = (scope === 'BOTH' || scope === 'DIET') && diet;
    const clientName = (client && client.fullName) || tr4(lang, 'Client', 'شاگرد', 'متدرب', 'Klient');
    const dateStr = new Date().toLocaleDateString(lang === 'FA' ? 'fa-IR' : lang === 'AR' ? 'ar' : lang === 'DE' ? 'de-DE' : 'en-US');

    const workoutHtml = includeW ? `
      <section class="sec">
        <div class="sec-title">${tr4(lang, 'WORKOUT PROGRAM', 'برنامه تمرینی', 'برنامج التمرين', 'TRAININGSPROGRAMM')}</div>
        <div class="plan-name">${esc(workout.title)}</div>
        <div class="meta">${esc(workout.goal || '')} · ${workout.durationWeeks || 4} ${tr4(lang, 'weeks', 'هفته', 'أسابيع', 'Wochen')} · ${(workout.days || []).length} ${tr4(lang, 'days', 'روز', 'أيام', 'Tage')}</div>
        ${(workout.days || []).map((d) => `
          <div class="card">
            <div class="card-head">${esc(d.title)}</div>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>${tr4(lang, 'Exercise', 'حرکت', 'التمرين', 'Übung')}</th>
                  <th>${tr4(lang, 'Sets × Reps', 'ست × تکرار', 'جولات × تكرار', 'Sätze × Wdh.')}</th>
                  <th>${tr4(lang, 'Rest', 'استراحت', 'راحة', 'Pause')}</th>
                </tr>
              </thead>
              <tbody>
                ${(d.exercises || []).map((ex, idx) => {
                  const sets = (ex.sets && ex.sets.length) || 3;
                  const reps = (ex.sets && ex.sets[0] && ex.sets[0].targetReps) || 10;
                  const wt = (ex.sets && ex.sets[0] && ex.sets[0].targetWeightKg) || 0;
                  return `<tr>
                    <td>${idx + 1}</td>
                    <td><strong>${esc(ex.exerciseName || ex.slug)}</strong>${ex.notes ? `<div class="note">${esc(ex.notes)}</div>` : ''}</td>
                    <td>${sets} × ${reps}${wt > 0 ? ` · ${wt} kg` : ''}</td>
                    <td>${ex.restSeconds || 90} s</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        `).join('')}
      </section>
    ` : '';

    const dietHtml = includeD ? `
      <section class="sec">
        <div class="sec-title diet-t">${tr4(lang, 'DIET & NUTRITION PLAN', 'برنامه رژیم غذایی', 'خطة النظام الغذائي', 'ERNÄHRUNGSPLAN')}</div>
        <div class="plan-name">${esc(diet.title)}</div>
        <div class="macros">
          <div><strong>${diet.targetCalories}</strong><span>kcal</span></div>
          <div><strong>${diet.targetProteinG} g</strong><span>${tr4(lang, 'Protein', 'پروتئین', 'بروتين', 'Protein')}</span></div>
          <div><strong>${diet.targetCarbsG} g</strong><span>${tr4(lang, 'Carbs', 'کربوهیدرات', 'كربوهيدرات', 'KH')}</span></div>
          <div><strong>${diet.targetFatG} g</strong><span>${tr4(lang, 'Fat', 'چربی', 'دهون', 'Fett')}</span></div>
          <div><strong>${diet.waterLiters || 2.5} L</strong><span>${tr4(lang, 'Water', 'آب', 'ماء', 'Wasser')}</span></div>
        </div>
        ${(diet.meals || []).map((m) => `
          <div class="card">
            <div class="card-head">${esc(mealLabel(m.name, lang))}${m.timeHint ? ` <span class="muted">· ${esc(m.timeHint)}</span>` : ''}</div>
            ${m.items && m.items.length ? `
              <table>
                <thead>
                  <tr>
                    <th>${tr4(lang, 'Food', 'ماده غذایی', 'الطعام', 'Lebensmittel')}</th>
                    <th>${tr4(lang, 'Amount', 'مقدار', 'الكمية', 'Menge')}</th>
                    <th>kcal</th>
                    <th>P / C / F</th>
                  </tr>
                </thead>
                <tbody>
                  ${m.items.map((it) => `<tr>
                    <td><strong>${esc(it.name)}</strong></td>
                    <td>${Math.round(it.grams)} g</td>
                    <td>${it.calories}</td>
                    <td>${Math.round(it.proteinG)} / ${Math.round(it.carbsG)} / ${Math.round(it.fatG)} g</td>
                  </tr>`).join('')}
                </tbody>
              </table>
            ` : `<div class="note">${tr4(lang, 'No items listed', 'موردی ثبت نشده', 'لا توجد عناصر', 'Keine Einträge')}</div>`}
            ${m.notes ? `<div class="note">${esc(m.notes)}</div>` : ''}
          </div>
        `).join('')}
        ${diet.guidelines ? `<div class="card"><strong>${tr4(lang, 'Coach Guidelines', 'توصیه‌های مربی', 'إرشادات المدرب', 'Hinweise')}</strong><div class="note">${esc(diet.guidelines)}</div></div>` : ''}
      </section>
    ` : '';

    return `<!DOCTYPE html>
<html lang="${lang.toLowerCase()}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <title>Varzin — ${esc(clientName)}</title>
  <style>
    @page { size: A4; margin: 12mm; }
    * { box-sizing: border-box; }
    body { font-family: 'Vazirmatn', system-ui, -apple-system, sans-serif; color: #111; background: #fff; margin: 0; padding: 16px; line-height: 1.5; }
    .hero { background: #101210; color: #fff; padding: 18px 20px; border-radius: 14px; display: flex; justify-content: space-between; align-items: center; border-bottom: 4px solid #A8EE2D; margin-bottom: 18px; }
    .brand { font-size: 20px; font-weight: 900; color: #A8EE2D; letter-spacing: 1px; }
    .hero-meta { font-size: 12px; color: #d4d8d4; }
    .sec { margin-bottom: 20px; page-break-inside: auto; }
    .sec-title { font-size: 11px; font-weight: 800; color: #4a7800; letter-spacing: 0.8px; text-transform: uppercase; margin-bottom: 4px; }
    .diet-t { color: #15803d; }
    .plan-name { font-size: 20px; font-weight: 800; margin-bottom: 4px; }
    .meta { font-size: 12px; color: #555; margin-bottom: 12px; }
    .card { border: 1px solid #e2e6e2; border-radius: 12px; padding: 12px 14px; margin-bottom: 10px; page-break-inside: avoid; }
    .card-head { font-weight: 800; font-size: 14px; margin-bottom: 8px; }
    .muted { color: #666; font-weight: 500; font-size: 12px; }
    .macros { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin-bottom: 12px; }
    .macros > div { background: #f2f6eb; border: 1px solid #d4e5b5; border-radius: 10px; padding: 8px; text-align: center; }
    .macros strong { display: block; font-size: 14px; color: #1f3300; }
    .macros span { font-size: 11px; color: #555; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { text-align: ${rtl ? 'right' : 'left'}; padding: 6px 8px; border-bottom: 1px solid #eee; }
    th { font-size: 11px; color: #666; font-weight: 700; }
    .note { font-size: 11px; color: #555; margin-top: 3px; }
    .footer { text-align: center; font-size: 10px; color: #777; margin-top: 18px; border-top: 1px solid #eee; padding-top: 8px; }
    @media print { body { padding: 0; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="hero">
    <div>
      <div class="brand">VARZIN COACH</div>
      <div style="font-size:17px;font-weight:800">${esc(clientName)}</div>
    </div>
    <div class="hero-meta" style="text-align:${rtl ? 'left' : 'right'}">
      <div>${esc(coachName || '')}</div>
      <div>${esc(dateStr)}</div>
    </div>
  </div>
  ${workoutHtml}
  ${dietHtml}
  <div class="footer">Generated by Varzin · ${esc(dateStr)}</div>
</body>
</html>`;
  }

  function printPdf(lang, coachName, client, workout, diet, scope) {
    const html = buildPrintableHtml(lang, coachName, client, workout, diet, scope);
    const win = window.open('', '_blank', 'width=840,height=960');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => { try { win.print(); } catch {} }, 350);
      return true;
    }
    return false;
  }

  function shareWhatsApp(phone, summary) {
    const digits = normalizePhoneDigits(phone);
    const text = encodeURIComponent(summary);
    const url = digits ? `https://wa.me/${digits}?text=${text}` : `https://wa.me/?text=${text}`;
    window.open(url, '_blank', 'noopener');
  }

  function shareTelegram(summary) {
    const text = encodeURIComponent(summary);
    window.open(`https://t.me/share/url?url=${encodeURIComponent('https://varzin.app')}&text=${text}`, '_blank', 'noopener');
  }

  async function shareSystem(title, summary) {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: summary });
        return true;
      } catch {}
    }
    return false;
  }

  const api = {
    normalizePhoneDigits,
    buildShareSummary,
    buildPrintableHtml,
    printPdf,
    shareWhatsApp,
    shareTelegram,
    shareSystem
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.VarzinPlanPdf = api;
})(typeof window !== 'undefined' ? window : globalThis);
