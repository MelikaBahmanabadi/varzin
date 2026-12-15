import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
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

test('Dietary protocol contraindications & non-selectable Yo-Yo warning', () => {
  const evals = S.evaluateProtocols({
    sex: 'MALE',
    ageYears: 35,
    weightKg: 82,
    heightCm: 175,
    goal: 'FAT_LOSS',
    medicalFlags: ['DIABETES_MEDICATION']
  }, 2100);

  const keto = evals.find((e) => e.spec.id === 'KETOGENIC');
  const yoyo = evals.find((e) => e.spec.id === 'YO_YO_DIETING');
  assert.equal(keto.status, 'CONTRAINDICATED');
  assert.equal(yoyo.spec.selectable, false);
  assert.equal(yoyo.status, 'EDUCATIONAL_WARNING');
});

test('Food database & raw/cooked recipe nutrient calculation', () => {
  assert.ok(foods.length >= 30);
  const joojeh = foods.find((f) => f.id === 'joojeh_kabab');
  assert.ok(joojeh);
  const cooked200 = S.nutrientsForFood(joojeh, 200, 'COOKED');
  assert.ok(cooked200.proteinG > 50);

  const summary = S.calculateRecipeNutrition([{ food: joojeh, grams: 200, state: 'COOKED' }], 2);
  assert.equal(summary.servingsCount, 2);
  assert.ok(Math.abs(summary.perServingNutrients.calories - summary.totalNutrients.calories / 2) < 0.1);
});

test('Fitness assessment & training periodization output', () => {
  const squatScreen = S.evaluateFitnessTest('OVERHEAD_SQUAT_SCREEN', 1, { weightKg: 75, heightCm: 178 });
  assert.equal(squatScreen.tier, 'NEEDS_WORK');
  const plan = S.buildTrainingPlan({ experience: 'INTERMEDIATE' }, [squatScreen], 4);
  assert.equal(plan.schedule.length, 4);
  assert.ok(plan.adaptationsEn[0].includes('Goblet'));
});

test('PWA catalog integrity and sw.js shell asset existence', () => {
  assert.equal(exercises.length, 473);
  assert.ok(Object.keys(featuredArt).length >= 20);
  const swText = fs.readFileSync(path.resolve('pwa/sw.js'), 'utf8');
  const matches = [...swText.matchAll(/'\.\/([^']+)'/g)].map((m) => m[1]);
  for (const rel of matches) {
    assert.ok(fs.existsSync(path.resolve('pwa', rel)), `Missing SW cached asset: pwa/${rel}`);
  }
});
