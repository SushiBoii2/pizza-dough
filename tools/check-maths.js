/* Checks the maths on the site against the numbers printed on each recipe page.
 * Run from the pizza-dough folder: node tools/check-maths.js
 */
var M = require('../assets/dough.js');

var cases = [
  /* 0.1% yeast is typed in on the Neapolitan page; 0.15% is the model's 48 hour default. */
  { page: 'recipes/neapolitan.html', name: 'Neapolitan', total: 1000, input: { balls: 4, ballWeight: 250, hydration: 62, salt: 2.5, yeastType: 'idy', ferment: 'h48', yeastPct: 0.1, oil: 0, sugar: 0 } },
  { page: 'recipes/new-york.html', name: 'New York', total: 1120, input: { balls: 4, ballWeight: 280, hydration: 63, salt: 2, yeastType: 'idy', ferment: 'h24', oil: 2, sugar: 1 } },
  { page: 'recipes/home-oven.html', name: 'Home oven', total: 960, input: { balls: 4, ballWeight: 240, hydration: 60, salt: 2, yeastType: 'idy', ferment: 'same', oil: 1, sugar: 0 } },
  { page: 'recipes/pan-pizza.html', name: 'Pan pizza', total: 600, input: { balls: 2, ballWeight: 300, hydration: 70, salt: 2, yeastType: 'idy', ferment: 'h24', yeastPct: 0.3, oil: 6, sugar: 1 } },
  { page: 'recipes/gluten-free.html', name: 'Gluten free', total: 880, input: { balls: 4, ballWeight: 220, hydration: 85, salt: 2, yeastType: 'idy', ferment: 'same', oil: 4, sugar: 0 } }
];

var fails = 0;
function check(ok, label) {
  if (!ok) { fails++; console.log('FAIL  ' + label); }
}

console.log('Recipe            Flour    Water    Salt     Yeast    Total');
console.log('----------------------------------------------------------------');

cases.forEach(function (c) {
  var r = M.calculate(c.input);
  var sum = r.flour + r.water + r.salt + r.yeast + r.oil + r.sugar;
  var line = [
    c.name.padEnd(17),
    r.flour.toFixed(1).padStart(7),
    r.water.toFixed(1).padStart(7),
    r.salt.toFixed(1).padStart(7),
    r.yeast.toFixed(2).padStart(7),
    sum.toFixed(1).padStart(8)
  ].join(' ');
  console.log(line);
  check(Math.abs(sum - c.total) < 0.02, c.name + ': weights add to total');
  check(Math.abs(sum - r.total) < 0.02, c.name + ': total equals balls x ball weight');
  check(Math.abs(r.flour * r.percentages.water / 100 - r.water) < 0.001, c.name + ': water is the stated share of flour');
});

/* Poolish on the home oven page: 233 + 349 flour, 233 + 128 water. */
var poolish = M.calculate({
  balls: 4, ballWeight: 240, hydration: 62, salt: 2, yeastType: 'idy',
  ferment: 'h48', oil: 1, sugar: 0, preferment: 'poolish',
  prefermentPct: 40, prefermentHydration: 100
});
console.log('\nHome oven poolish: flour ' + poolish.preferment.flour.toFixed(0) +
  ' + ' + poolish.main.flour.toFixed(0) + ' g, water ' +
  poolish.preferment.water.toFixed(0) + ' + ' + poolish.main.water.toFixed(0) + ' g');
check(Math.abs(poolish.preferment.flour + poolish.main.flour - poolish.flour) < 0.001, 'poolish: flour parts add up');
check(Math.abs(poolish.preferment.water + poolish.main.water - poolish.water) < 0.001, 'poolish: water parts add up');
check(Math.abs(poolish.preferment.yeast + poolish.main.yeast - poolish.yeast) < 0.001, 'poolish: yeast parts add up');
check(Math.abs(poolish.total - 960) < 0.001, 'poolish: total is 960 g');

/* Yeast conversions: 0.25% instant = 0.3125% active dry = 0.75% fresh. */
console.log('\nYeast at 24 hours: IDY ' + M.yeastPercent('h24', 'idy').toFixed(4) +
  '%, ADY ' + M.yeastPercent('h24', 'ady').toFixed(4) +
  '%, fresh ' + M.yeastPercent('h24', 'fresh').toFixed(4) + '%');
check(Math.abs(M.yeastPercent('h24', 'ady') - 0.3125) < 1e-9, 'ADY is 1.25 x IDY');
check(Math.abs(M.yeastPercent('h24', 'fresh') - 0.75) < 1e-9, 'fresh is 3 x IDY');

/* The default form state must match the yeast box on the page: 0.25%. */
check(Math.abs(M.calculate({ balls: 4, ballWeight: 250, hydration: 62, salt: 2.5, yeastType: 'idy', ferment: 'h24' }).percentages.yeast - 0.25) < 1e-9, 'default yeast is 0.25%');

/* US units: 1000 g is 35.27 oz, so 4 x 8.82 oz balls must give the same dough. */
var oz = M.calculate({ balls: 4, ballWeight: 8.82 * 28.349523125, hydration: 62, salt: 2.5, yeastType: 'idy', ferment: 'h48' });
check(Math.abs(oz.total - 1000) < 1, 'ounces convert back to 1000 g (8.82 oz is rounded to 2 decimals)');

console.log('');
if (fails) {
  console.log(fails + ' check(s) failed.');
  process.exit(1);
}
console.log('All checks passed.');
