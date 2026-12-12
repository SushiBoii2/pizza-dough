/* Reads the form, calls DoughMath, writes the results.
   No cookies, no storage, no network calls. */
(function () {
  'use strict';

  var M = window.DoughMath;
  if (!M) { return; }

  var G_PER_OZ = 28.349523125;
  var unit = 'metric';
  var autoYeast = true;

  function $(id) { return document.getElementById(id); }

  var el = {
    form: $('calc'),
    balls: $('balls'),
    ballWeight: $('ballWeight'),
    hydration: $('hydration'),
    hydrationOut: $('hydrationOut'),
    salt: $('salt'),
    yeastType: $('yeastType'),
    ferment: $('ferment'),
    yeastPct: $('yeastPct'),
    preferment: $('preferment'),
    prefFields: $('prefFields'),
    prefPct: $('prefPct'),
    prefHyd: $('prefHyd'),
    oil: $('oil'),
    sugar: $('sugar'),
    summary: $('summary'),
    rows: $('resultRows'),
    why: $('whyList'),
    yeastLine: $('yeastLine'),
    prefBlock: $('prefBlock'),
    prefTitle: $('prefTitle'),
    prefRows: $('prefRows'),
    mainRows: $('mainRows'),
    prefNote: $('prefNote')
  };
  if (!el.form) { return; }

  function num(value, fallback) {
    var n = parseFloat(value);
    return isFinite(n) ? n : fallback;
  }

  function weight(g) {
    if (unit === 'us') {
      var oz = g / G_PER_OZ;
      if (oz >= 16) { return (oz / 16).toFixed(2) + ' lb'; }
      return (oz >= 10 ? oz.toFixed(1) : oz.toFixed(2)) + ' oz';
    }
    if (g >= 1000) { return (g / 1000).toFixed(2) + ' kg'; }
    if (g >= 100) { return Math.round(g) + ' g'; }
    return (g >= 10 ? g.toFixed(1) : g.toFixed(2)) + ' g';
  }

  function pctText(v) {
    var dp = v >= 10 ? 0 : v >= 1 ? 1 : 2;
    return v.toFixed(dp) + '%';
  }

  function readInput() {
    var bw = num(el.ballWeight.value, unit === 'us' ? 8.8 : 250);
    return {
      balls: num(el.balls.value, 4),
      ballWeight: unit === 'us' ? bw * G_PER_OZ : bw,
      hydration: num(el.hydration.value, 62),
      salt: num(el.salt.value, 2.5),
      yeastType: el.yeastType.value,
      ferment: el.ferment.value,
      yeastPct: autoYeast ? null : el.yeastPct.value,
      preferment: el.preferment.value,
      prefermentPct: num(el.prefPct.value, 40),
      prefermentHydration: num(el.prefHyd.value, 100),
      oil: num(el.oil.value, 0),
      sugar: num(el.sugar.value, 0)
    };
  }

  function waterNote(h) {
    if (h < 58) { return 'A firm dough: easy to shape, tight crumb.'; }
    if (h <= 66) { return 'A balanced dough that suits most ovens.'; }
    if (h <= 76) { return 'A wet dough: it opens up more, but it needs wet hands and practice.'; }
    return 'A very wet dough. Wet your hands, work it on a floured bench, and do not fight it with dry flour.';
  }

  function yeastNote(ferment) {
    if (ferment === 'same') { return 'A same-day dough needs the most yeast because it has only a few hours.'; }
    return 'Longer and colder needs less yeast, and gives more flavour and a more relaxed dough.';
  }

  function rowHtml(label, grams, percent) {
    return '<tr><th scope="row">' + label + '</th><td>' + weight(grams) + '</td><td>' +
      (percent === null ? '&mdash;' : pctText(percent)) + '</td></tr>';
  }

  function render() {
    var input = readInput();
    var r = M.calculate(input);

    el.hydrationOut.value = Math.round(input.hydration) + '%';

    el.summary.innerHTML = 'For <b>' + r.balls + (r.balls === 1 ? ' ball' : ' balls') +
      '</b> at <b>' + weight(r.ballWeight) + '</b> each, the dough must weigh <b>' +
      weight(r.total) + '</b> in total.';

    var html = '';
    html += rowHtml('Flour', r.flour, r.percentages.flour);
    html += rowHtml('Water', r.water, r.percentages.water);
    html += rowHtml('Salt', r.salt, r.percentages.salt);
    html += rowHtml('Yeast, ' + r.yeastName, r.yeast, r.percentages.yeast);
    if (r.oil > 0) { html += rowHtml('Oil', r.oil, r.percentages.oil); }
    if (r.sugar > 0) { html += rowHtml('Sugar', r.sugar, r.percentages.sugar); }
    html += rowHtml('Total dough', r.total, null);
    el.rows.innerHTML = html;
    el.rows.lastChild.className = 'row-total';

    var why = [];
    why.push('<li><b>Flour is 100%.</b> Every other weight is a share of the flour, ' +
      'so the recipe keeps its shape at any size.</li>');
    why.push('<li><b>Water is ' + pctText(r.percentages.water) + ' of the flour.</b> ' +
      waterNote(r.percentages.water) + '</li>');
    why.push('<li><b>Salt is ' + pctText(r.percentages.salt) + '.</b> Salt adds flavour and ' +
      'tightens the gluten. Under 1.5% tastes flat; over 3% tastes salty.</li>');
    why.push('<li><b>Yeast is ' + pctText(r.percentages.yeast) + '.</b> That suits ' +
      r.fermentLabel + '. ' + yeastNote(r.ferment) + '</li>');
    if (r.oil > 0) {
      why.push('<li><b>Oil is ' + pctText(r.percentages.oil) + '.</b> Fat softens the crumb ' +
        'and browns the base. Pan and New York styles use it; Neapolitan does not.</li>');
    }
    if (r.sugar > 0) {
      why.push('<li><b>Sugar is ' + pctText(r.percentages.sugar) + '.</b> Sugar feeds the ' +
        'yeast and browns the crust fast. Above 2% it can burn before the middle cooks.</li>');
    }
    if (r.preferment) {
      why.push('<li><b>' + pctText(r.preferment.flourPercent) + ' of the flour ferments first.</b> ' +
        'The ' + r.preferment.name.toLowerCase() + ' adds flavour and strength without more yeast.</li>');
    }
    el.why.innerHTML = why.join('');

    var tsp = M.teaspoons(r.yeast, r.yeastType);
    var tspText = tsp < 0.1 ? '0.1' : tsp.toFixed(tsp < 1 ? 2 : 1);
    el.yeastLine.innerHTML = '<b>Yeast in spoons:</b> about ' + tspText +
      ' tsp, if you have no scale. A spoon is rough; a scale to 0.1 g is much better.';

    if (r.preferment) {
      el.prefBlock.hidden = false;
      el.prefTitle.textContent = r.preferment.name + ' first, then the main dough';
      el.prefRows.innerHTML =
        rowHtml('Flour', r.preferment.flour, null) +
        rowHtml('Water', r.preferment.water, null) +
        rowHtml('Yeast, ' + r.yeastName, r.preferment.yeast, null);
      el.mainRows.innerHTML =
        rowHtml('Flour', r.main.flour, null) +
        rowHtml('Water', r.main.water, null) +
        rowHtml('Salt', r.main.salt, null) +
        rowHtml('Yeast, ' + r.yeastName, r.main.yeast, null) +
        (r.main.oil > 0 ? rowHtml('Oil', r.main.oil, null) : '') +
        (r.main.sugar > 0 ? rowHtml('Sugar', r.main.sugar, null) : '');
      el.prefNote.innerHTML = '<b>' + pctText(r.preferment.flourPercent) + ' of the flour goes into the ' +
        r.preferment.name.toLowerCase() + ' at ' + pctText(r.preferment.hydration) + ' hydration.</b> ' +
        'Mix it, cover it, and leave it at room temperature for 12 to 16 hours for a poolish, ' +
        'or 16 to 20 hours for a biga. Then mix the main dough. The yeast is split by flour share, ' +
        'so each part carries its own.';
    } else {
      el.prefBlock.hidden = true;
    }
  }

  function syncYeast() {
    el.yeastPct.value = M.yeastPercent(el.ferment.value, el.yeastType.value).toFixed(2);
    autoYeast = true;
  }

  function onPrefermentChange() {
    var kind = el.preferment.value;
    el.prefFields.hidden = kind === 'none';
    if (kind === 'biga' && num(el.prefHyd.value, 100) === 100) { el.prefHyd.value = 55; }
    if (kind === 'poolish' && num(el.prefHyd.value, 55) === 55) { el.prefHyd.value = 100; }
  }

  function setUnit(next) {
    if (next === unit) { return; }
    var grams = unit === 'us'
      ? num(el.ballWeight.value, 8.8) * G_PER_OZ
      : num(el.ballWeight.value, 250);
    unit = next;
    el.ballWeight.value = unit === 'us' ? (grams / G_PER_OZ).toFixed(2) : Math.round(grams);
    var labels = document.querySelectorAll('[data-unit-label]');
    for (var i = 0; i < labels.length; i++) {
      labels[i].textContent = unit === 'us' ? 'oz' : 'g';
    }
  }

  el.form.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t === el.yeastPct) { autoYeast = false; }
    if (t === el.hydration) { el.hydrationOut.value = Math.round(num(el.hydration.value, 62)) + '%'; }
    if (t === el.preferment) { onPrefermentChange(); }
    render();
  });

  el.form.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t === el.ferment || t === el.yeastType) { syncYeast(); }
    if (t.name === 'unit') { setUnit(t.value); }
    if (t === el.preferment) { onPrefermentChange(); }
    render();
  });

  syncYeast();
  onPrefermentChange();
  render();
})();
