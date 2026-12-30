// Interactive figures. No libraries, network calls or stored data.
const $ = id => document.getElementById(id);

// Buttons that act as a single choice. onChoose receives the chosen button.
const choice = (selector, onChoose) => {
  const buttons = [...document.querySelectorAll(selector)];
  buttons.forEach(button => button.addEventListener('click', () => {
    buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
    onChoose(button);
  }));
  return buttons;
};

/* Fig. 1: highlight parts of the network. The drawing and the notes live in the HTML. */
choice('.steps button', button => {
  const shown = button.dataset.shows.split(' ');
  document.querySelectorAll('#network g').forEach(g => g.classList.toggle('dim', !shown.includes(g.dataset.part)));
  $('network-note').textContent = button.dataset.note;
});

/* Fig. 2: variance of a two-asset portfolio, and three statements tested against it.
   All values are invented. Variances are in squared percentage points. */
{
  const VAR_A = 18 ** 2, VAR_B = 12 ** 2, COV = .25 * 18 * 12;
  const measure = a => {
    const b = 1 - a;
    const marginalA = a * VAR_A + b * COV, marginalB = a * COV + b * VAR_B; // the two entries of Σw
    const variance = a * marginalA + b * marginalB;
    return {marginalA, marginalB, volatility: Math.sqrt(variance), shareB: b * marginalB / variance};
  };
  const LOWEST = (VAR_B - COV) / (VAR_A + VAR_B - 2 * COV); // closed-form minimum
  const x = a => 56 + 449 * a, y = volatility => 214 - (volatility - 11) * 27;
  const slider = $('mix'), claims = [...$('claims').children], percent = n => n.toFixed(1) + '%';

  let d = '';
  for (let i = 0; i <= 100; i++) d += (i ? 'L' : 'M') + x(i / 100).toFixed(1) + ' ' + y(measure(i / 100).volatility).toFixed(1);
  $('risk-curve').setAttribute('d', d);

  const update = () => {
    const a = slider.value / 100, m = measure(a);
    const results = [
      [m.volatility < 12 - 1e-9, Math.abs(m.volatility - 12) < 1e-9 ? 'both are 12.0%' : `${percent(m.volatility)} compared with 12.0%`],
      [m.shareB > .5 + 1e-9, `B contributes ${percent(100 * m.shareB)} of the variance`],
      [Math.abs(m.marginalA - m.marginalB) < 1e-9, `marginal risk: A ${m.marginalA.toFixed(1)}, B ${m.marginalB.toFixed(1)}`]
    ];
    results.forEach(([holds, evidence], i) => {
      claims[i].classList.toggle('holds', holds);
      claims[i].querySelector('.mark').textContent = holds ? '✓' : '✕';
      claims[i].querySelector('small').textContent = (holds ? 'True: ' : 'False: ') + evidence;
    });
    const cx = x(a), cy = y(m.volatility);
    $('risk-point').setAttribute('cx', cx); $('risk-point').setAttribute('cy', cy);
    for (const [key, value] of Object.entries({x1: cx, x2: cx, y1: cy, y2: 226})) $('risk-drop').setAttribute(key, value);
    $('mix-value').textContent = slider.value + '%';
    slider.setAttribute('aria-valuetext', `${slider.value}% in A, volatility ${percent(m.volatility)}`);
    $('mix-status').textContent = `${results.filter(r => r[0]).length} of 3 statements are true for this mix.`;
  };
  slider.addEventListener('input', update);
  $('solve').addEventListener('click', () => { slider.value = Math.round(100 * LOWEST); update(); });
  update();
}

/* Fig. 5: results of the manual review. The counts live in the HTML. */
{
  const dots = Array.from({length: 96}, () => $('dots').appendChild(document.createElement('i')));
  const show = button => {
    dots.forEach((dot, i) => dot.classList.toggle('failed', i >= Number(button.dataset.passed)));
    $('check-result').textContent = button.dataset.note;
  };
  show(choice('.checks button', show).find(b => b.getAttribute('aria-pressed') === 'true'));
}
