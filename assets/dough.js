/* Pizza dough maths. No dependencies. Runs in the browser and in Node.
 *
 * Every weight is a percentage of the flour weight, except the flour itself,
 * which is 100%. Total dough weight is the sum of all ingredients, so:
 *   flour = total dough weight / (1 + water% + salt% + yeast% + oil% + sugar%)
 */
var DoughMath = (function () {
  'use strict';

  /* Instant dry yeast, as a percentage of flour, by fermentation plan.
   * Longer and colder needs less yeast. These are ordinary bakery figures. */
  var FERMENTS = {
    same: { hours: 0, idy: 0.5, label: 'same day, 4 to 6 hours at room temperature' },
    h24: { hours: 24, idy: 0.25, label: '24 hours in the fridge' },
    h48: { hours: 48, idy: 0.15, label: '48 hours in the fridge' },
    h72: { hours: 72, idy: 0.10, label: '72 hours in the fridge' }
  };

  /* Yeast strength compared with instant dry yeast. */
  var YEAST = {
    idy: { name: 'instant dry yeast', factor: 1 },
    ady: { name: 'active dry yeast', factor: 1.25 },
    fresh: { name: 'fresh yeast', factor: 3 }
  };

  function pct(v) { return v / 100; }

  function num(v, fallback) {
    var n = parseFloat(v);
    return isFinite(n) ? n : fallback;
  }

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  function fermentKey(key) {
    return FERMENTS[key] ? key : 'h24';
  }

  function yeastTypeKey(key) {
    return YEAST[key] ? key : 'idy';
  }

  /* Instant dry yeast percentage for a plan and yeast type. */
  function yeastPercent(ferment, yeastType) {
    return FERMENTS[fermentKey(ferment)].idy * YEAST[yeastTypeKey(yeastType)].factor;
  }

  function calculate(input) {
    input = input || {};
    var balls = Math.max(1, Math.round(num(input.balls, 4)));
    var ballWeight = Math.max(1, num(input.ballWeight, 250));
    var hydration = clamp(num(input.hydration, 62), 30, 120);
    var salt = clamp(num(input.salt, 2.5), 0, 10);
    var yeastType = yeastTypeKey(input.yeastType);
    var ferment = fermentKey(input.ferment);
    var oil = clamp(num(input.oil, 0), 0, 30);
    var sugar = clamp(num(input.sugar, 0), 0, 20);

    var yeastAuto = yeastPercent(ferment, yeastType);
    var yeast = input.yeastPct === null || input.yeastPct === undefined || input.yeastPct === ''
      ? yeastAuto
      : clamp(num(input.yeastPct, yeastAuto), 0, 5);

    var total = balls * ballWeight;
    var share = 1 + pct(hydration) + pct(salt) + pct(yeast) + pct(oil) + pct(sugar);
    var flour = total / share;

    var out = {
      balls: balls,
      ballWeight: ballWeight,
      total: total,
      flour: flour,
      water: flour * pct(hydration),
      salt: flour * pct(salt),
      yeast: flour * pct(yeast),
      oil: flour * pct(oil),
      sugar: flour * pct(sugar),
      percentages: {
        flour: 100,
        water: hydration,
        salt: salt,
        yeast: yeast,
        oil: oil,
        sugar: sugar
      },
      yeastPercentAuto: yeastAuto,
      yeastType: yeastType,
      yeastName: YEAST[yeastType].name,
      ferment: ferment,
      fermentLabel: FERMENTS[ferment].label,
      fermentHours: FERMENTS[ferment].hours,
      preferment: null,
      main: null
    };

    var kind = input.preferment === 'poolish' || input.preferment === 'biga' ? input.preferment : 'none';
    if (kind !== 'none') {
      var prefFlourPct = clamp(num(input.prefermentPct, 40), 0, 80);
      var prefHyd = clamp(num(input.prefermentHydration, kind === 'biga' ? 55 : 100), 30, 130);
      var prefFlour = flour * pct(prefFlourPct);
      var prefWater = prefFlour * pct(prefHyd);
      /* The yeast follows the flour, so the preferment gets its share of it. */
      var prefYeast = out.yeast * pct(prefFlourPct);

      out.preferment = {
        kind: kind,
        name: kind === 'biga' ? 'Biga' : 'Poolish',
        flourPercent: prefFlourPct,
        hydration: prefHyd,
        flour: prefFlour,
        water: prefWater,
        yeast: prefYeast
      };
      out.main = {
        flour: flour - prefFlour,
        water: out.water - prefWater,
        salt: out.salt,
        yeast: out.yeast - prefYeast,
        oil: out.oil,
        sugar: out.sugar
      };
    }

    return out;
  }

  /* Rough teaspoons. Dry yeast is about 3.1 g per teaspoon, fresh about 3.5 g. */
  function teaspoons(grams, yeastType) {
    var perTsp = yeastTypeKey(yeastType) === 'fresh' ? 3.5 : 3.1;
    return grams / perTsp;
  }

  var api = {
    FERMENTS: FERMENTS,
    YEAST: YEAST,
    calculate: calculate,
    yeastPercent: yeastPercent,
    teaspoons: teaspoons
  };

  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
  return api;
})();
