import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const S = require('../js/science-engine.js');
const foods = JSON.parse(fs.readFileSync(path.resolve('pwa/data/foods.json'), 'utf8'));
const exercises = JSON.parse(fs.readFileSync(path.resolve('pwa/data/exercises.json'), 'utf8'));
const featuredArt = JSON.parse(fs.readFileSync(path.resolve('pwa/data/featured-art.json'), 'utf8'));

test('BMR formula auto-selection and energy safety floors', () => {
  const noBf = S.calculateEnergyAndTargets({ sex: 'MALE', ageYears: 28, weightKg: 80, heightCm: 180, goal: 'FAT_LOSS' });
  assert.equal(noBf.formulaUsed, 'MIFFLIN_ST_JEOR');
  assert.ok(noBf.targetDailyKcal >= noBf.safetyFloorKcal);

  const pregnant = S.calculateEnergyAndTargets({
    sex: 'FEMALE',
    ageYears: 29,
    weightKg: 65,
    heightCm: 165,
    goal: 'FAT_LOSS',
    medicalFlags: ['PREGNANCY_OR_LACTATION']
  });
  assert.ok(pregnant.targetDailyKcal >= pregnant.effectiveTdeeKcal);
  assert.equal(pregnant.safetyFloorApplied, true);
});

test('21 DRI micronutrient targets & status evaluation', () => {
  assert.equal(S.DRI_MICRONUTRIENTS.length, 21);
  const statuses = S.evaluateMicronutrientStatus({ vitaminCMg: 90, ironMg: 50 }, { sex: 'MALE', ageYears: 30 });
  assert.equal(statuses.length, 21);
  const vitC = statuses.find((m) => m.id === 'vitC');
  const iron = statuses.find((m) => m.id === 'iron');
  assert.equal(vitC.status, 'OPTIMAL');
  assert.equal(iron.status, 'ABOVE_UL');
});

test('Dietary protocol contraindications, weight cycling, and non-selectable Yo-Yo warning', () => {
  const now = Date.now();
  const swings = [
    { timestampMs: now - 60 * 86400000, weightKg: 80 },
    { timestampMs: now - 45 * 86400000, weightKg: 75 },
    { timestampMs: now - 30 * 86400000, weightKg: 79 },
    { timestampMs: now - 10 * 86400000, weightKg: 74 }
  ];
  assert.equal(S.detectWeightCycling(swings), true);

  const evals = S.evaluateProtocols({
    sex: 'MALE',
    ageYears: 35,
    weightKg: 82,
    heightCm: 175,
    goal: 'FAT_LOSS',
    medicalFlags: ['DIABETES_MEDICATION']
  }, 2100, swings);

  const keto = evals.find((e) => e.spec.id === 'KETOGENIC');
  const yoyo = evals.find((e) => e.spec.id === 'YO_YO_DIETING');
  assert.equal(keto.status, 'CONTRAINDICATED');
  assert.equal(yoyo.spec.selectable, false);
  assert.equal(yoyo.status, 'EDUCATIONAL_WARNING');
});

test('Food database, raw/cooked recipe calculation, and smart substitutions', () => {
  assert.ok(foods.length >= 70, `Expected >= 70 foods, got ${foods.length}`);
  for (const id of ['red_kidney_beans', 'kashk_liquid', 'dates_mazafati', 'eggplant_roasted', 'sabzi_herbs_fresh', 'adasi_persian', 'kabab_barg', 'soup_jo', 'pistachio_raw']) {
    assert.ok(foods.some((f) => f.id === id), `Missing food: ${id}`);
  }
  for (const slot of ['Breakfast', 'Lunch', 'Dinner', 'Snack']) {
    const irCount = foods.filter((f) => Array.isArray(f.mealSlots) && f.mealSlots.includes(slot) && f.cuisine === 'IRANIAN').length;
    assert.ok(irCount >= 12, `Expected >= 12 Iranian meals for ${slot}, got ${irCount}`);
  }
  for (const f of foods) {
    assert.ok(['breakfast', 'lunch', 'dinner', 'snack'].includes(f.imageKey), `Invalid imageKey for ${f.id}: ${f.imageKey}`);
    assert.ok(fs.existsSync(path.resolve(`pwa/icons/foods/food_${f.imageKey}.jpg`)), `Missing thumb for ${f.id}`);
  }
  const joojeh = foods.find((f) => f.id === 'joojeh_kabab');
  assert.ok(joojeh);
  const cooked200 = S.nutrientsForFood(joojeh, 200, 'COOKED');
  assert.ok(cooked200.proteinG > 50);

  const summary = S.calculateRecipeNutrition([{ food: joojeh, grams: 200, state: 'COOKED' }], 2);
  assert.equal(summary.servingsCount, 2);
  assert.ok(Math.abs(summary.perServingNutrients.calories - summary.totalNutrients.calories / 2) < 0.1);

  const subs = S.findFoodSubstitutions(joojeh, 200, foods);
  assert.ok(subs.length >= 1);
});

test('All 11 fitness tests including Rockport 1-Mile VO2, ACSM 2-for-2 progression & 21 badges', () => {
  assert.equal(S.FITNESS_TESTS.length, 11);
  const rockport = S.evaluateFitnessTest('ROCKPORT_1MILE_VO2', 14.5, 132, { sex: 'MALE', ageYears: 28, weightKg: 75, heightCm: 178 });
  assert.ok(rockport.derivedMetric > 30 && rockport.derivedMetric < 65);

  const squatScreen = S.evaluateFitnessTest('OVERHEAD_SQUAT_SCREEN', 1, { weightKg: 75, heightCm: 178 });
  assert.equal(squatScreen.tier, 'NEEDS_WORK');
  const plan = S.buildTrainingPlan({ experience: 'INTERMEDIATE' }, [squatScreen], 4);
  assert.equal(plan.schedule.length, 4);
  assert.ok(plan.adaptationsEn[0].includes('Goblet'));

  const workouts = [
    { startedAt: Date.now() - 3 * 86400000, finishedAt: Date.now() - 3 * 86400000 + 3600000, durationSec: 3600, exercises: [{ slug: 'squat', name: 'Squat', sets: [{ kg: 80, reps: 12, done: true }] }] },
    { startedAt: Date.now() - 86400000, finishedAt: Date.now() - 86400000 + 3600000, durationSec: 3600, exercises: [{ slug: 'squat', name: 'Squat', sets: [{ kg: 80, reps: 12, done: true }] }] }
  ];
  const prog = S.evaluateProgression(workouts, [], 10);
  assert.equal(prog[0].action, 'INCREASE_LOAD');

  const badges = S.evaluateBadges(workouts, 3, 2, 1, [5]);
  assert.equal(badges.length, 21);
});

test('PWA catalog integrity, 473 compressed exercise SVG animations, audio & sw.js asset cache', () => {
  assert.equal(exercises.length, 473);
  assert.ok(Object.keys(featuredArt).length >= 20);

  const gz = fs.readFileSync(path.resolve('pwa/data/art-all.json.gz'));
  const artAll = JSON.parse(zlib.gunzipSync(gz).toString('utf8'));
  assert.equal(Object.keys(artAll).length, 473);

  const artVb = JSON.parse(fs.readFileSync(path.resolve('pwa/data/art-vb.json'), 'utf8'));
  assert.equal(Object.keys(artVb).length, 473);
  for (const ex of exercises) {
    assert.ok(artVb[ex.slug], `Missing viewBox for ${ex.slug}`);
    const nums = artVb[ex.slug].split(/\s+/).map(Number);
    assert.equal(nums.length, 4);
    assert.ok(nums.every(Number.isFinite) && nums[2] > 0 && nums[3] > 0, `Invalid viewBox for ${ex.slug}: ${artVb[ex.slug]}`);
  }

  const artJs = fs.readFileSync(path.resolve('pwa/js/art-and-svg.js'), 'utf8');
  assert.ok(artJs.includes('fill-rule="evenodd"'));
  assert.ok(artJs.includes('art-vb.json'));

  const swText = fs.readFileSync(path.resolve('pwa/sw.js'), 'utf8');
  const matches = [...swText.matchAll(/'\.\/([^']+)'/g)].map((m) => m[1]);
  assert.ok(matches.length >= 58);
  for (const rel of matches) {
    assert.ok(fs.existsSync(path.resolve('pwa', rel)), `Missing SW cached asset: pwa/${rel}`);
  }
});

test('ZIP backup build & parse supports UTF-8 JSON, binary media, and DEFLATE archives', async () => {
  const Zip = require('../js/zip-backup.js');
  const sampleManifest = JSON.stringify({ appName: 'Varzin', schemaVersion: 1, platform: 'pwa', createdAt: 1700000000000 });
  const sampleClients = JSON.stringify([{ id: 'c1', fullName: 'سارا احمدی', status: 'ACTIVE' }]);
  const fakeJpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5, 0xff, 0xd9]);

  const archive = Zip.buildZip([
    { name: 'manifest.json', data: sampleManifest },
    { name: 'data/clients.json', data: sampleClients },
    { name: 'media/clients/c1.jpg', data: fakeJpg }
  ]);

  const parsed = await Zip.parseZip(archive);
  assert.equal(Zip.decodeUtf8(parsed.get('manifest.json')), sampleManifest);
  assert.equal(JSON.parse(Zip.decodeUtf8(parsed.get('data/clients.json')))[0].fullName, 'سارا احمدی');
  assert.deepEqual(Array.from(parsed.get('media/clients/c1.jpg')), Array.from(fakeJpg));

  // Verify pure-local storage boundaries (no primary localStorage DB writes in app.js)
  const appText = fs.readFileSync(path.resolve('pwa/js/app.js'), 'utf8');
  assert.equal(appText.includes('varzin_pwa_state_v2'), false);
  assert.ok(appText.includes('function localDateStr'));
  assert.ok(appText.includes('SKIP_WAITING'));
  const swText = fs.readFileSync(path.resolve('pwa/sw.js'), 'utf8');
  assert.ok(swText.includes('varzin-pwa-v18'));
  assert.ok(swText.includes("cache: 'reload'"));
  assert.ok(swText.includes('ignoreSearch: true'));
  assert.ok(swText.includes('./js/i18n-dict.js'));
  assert.ok(swText.includes('./fonts/vazirmatn.woff2'));
  assert.ok(swText.includes('./fonts/vazirmatn_bold.woff2'));
  assert.ok(swText.includes('isNetworkFirstAsset'));
  assert.ok(swText.includes('SKIP_WAITING'));
  const htmlText = fs.readFileSync(path.resolve('pwa/index.html'), 'utf8');
  assert.ok(htmlText.includes('id="update-banner"'));
  assert.ok(htmlText.includes('./styles.css?v=1.3.2'));
  assert.ok(htmlText.includes('./js/i18n-dict.js?v=1.3.2'));
  const cssText = fs.readFileSync(path.resolve('pwa/styles.css'), 'utf8');
  assert.ok(cssText.includes('color: inherit;'));
  assert.ok(cssText.includes('--peach: #A8EE2D;'));
  const coachJs = fs.readFileSync(path.resolve('pwa/js/coach-ui.js'), 'utf8');
  assert.equal(coachJs.includes('data-role="USER"'), false);
  assert.equal(coachJs.includes('auth-toggle-goals'), false);
  assert.equal(coachJs.includes('TRAINING_GOAL_OPTIONS'), false);
  const repoText = fs.readFileSync(path.resolve('pwa/js/db-repository.js'), 'utf8');
  assert.equal(repoText.includes('acc_demo_user'), false);
  assert.ok(repoText.includes("const chosenRole = 'COACH';"));
  assert.ok(coachJs.includes('function tr4(') || coachJs.includes('tr4(lang,'));
  assert.ok(coachJs.includes('Varzin v1.3.2'));
  assert.equal(coachJs.includes('ورزشکار / کاربر'), false);
  assert.ok(appText.includes("case 'open-lang-menu'"));
  assert.ok(appText.includes("case 'select-lang'"));
  assert.ok(appText.includes("function isFa() { return state.prefs.lang === 'FA'; }"));
  assert.ok(appText.includes('data-no-i18n'));
  const artText = fs.readFileSync(path.resolve('pwa/js/art-and-svg.js'), 'utf8');
  assert.ok(artText.includes('globe:'));
  assert.ok(repoText.includes('varzin_local_db'));
  assert.ok(repoText.includes('snow: false'));
  assert.ok(repoText.includes('navigator.storage.persist'));
});

test('4-language (EN, FA, AR, DE) dictionary translates labels, dynamic counts, and separates Back vs BACK', () => {
  require('../js/i18n-dict.js');
  const I = globalThis.VarzinI18N;
  assert.ok(I);

  // Core navigation in all 4 languages
  assert.equal(I.translateText('Today', 'FA'), 'امروز');
  assert.equal(I.translateText('Today', 'AR'), 'اليوم');
  assert.equal(I.translateText('Today', 'DE'), 'Heute');
  assert.equal(I.translateText('امروز', 'EN'), 'Today');

  // Case-sensitive Back (nav) vs BACK (body side)
  assert.equal(I.translateText('Back', 'FA'), 'بازگشت');
  assert.equal(I.translateText('BACK', 'FA'), 'عقب');
  assert.equal(I.translateText('back', 'FA'), 'بازگشت');
  assert.equal(I.translateText('Back', 'AR'), 'رجوع');
  assert.equal(I.translateText('BACK', 'AR'), 'الخلف');
  assert.equal(I.translateText('Back', 'DE'), 'Zurück');
  assert.equal(I.translateText('BACK', 'DE'), 'HINTEN');

  // Dynamic numeric patterns & composites
  assert.equal(I.translateText('5 exercises', 'FA'), '5 حرکت');
  assert.equal(I.translateText('5 exercises', 'AR'), '5 تمرين');
  assert.equal(I.translateText('5 exercises', 'DE'), '5 Übungen');
  assert.equal(I.translateText('Settings', 'AR'), 'الإعدادات');
  assert.equal(I.translateText('Settings', 'DE'), 'Einstellungen');

  // Progress, Exercise Animations, Medals, Profile & Settings
  assert.equal(I.translateText('Play Animation', 'FA'), 'پخش انیمیشن');
  assert.equal(I.translateText('Pause Animation', 'FA'), 'توقف انیمیشن');
  assert.equal(I.translateText('Play Animation', 'AR'), 'تشغيل الحركة');
  assert.equal(I.translateText('Pause Animation', 'DE'), 'Animation pausieren');
  assert.equal(I.translateText('Edit profile', 'FA'), 'ویرایش پروفایل');
  assert.equal(I.translateText('All Equipment', 'DE'), 'Alle Geräte');
  assert.equal(I.translateText('Recovery 85%', 'FA'), 'ریکاوری 85٪');
  assert.equal(I.translateText('CATALOG · 473 MOVEMENTS', 'FA'), 'بانک حرکات · 473 حرکت');
  assert.equal(I.translateText('How to perform (4 steps)', 'AR'), 'طريقة الأداء (4 خطوات)');
  assert.equal(I.translateText('MEDALS (3/21)', 'DE'), 'MEDAILLEN (3/21)');
  assert.equal(S.getExerciseSteps('bench-press', 'CHEST', 'FA')[0].includes('کتف'), true);
});
