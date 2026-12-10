const maxHorizon = 60;
const maxDiscount = 30;
const wholeRupees = (amount) => Number.isSafeInteger(amount) && amount >= 0;
const integerBetween = (value, minimum, maximum) => Number.isInteger(value) && value >= minimum && value <= maximum;

export function discountedRoadCost({
  initialInr, annualInr, renewalInr, renewalEveryYears, horizonYears, discountPct,
} = {}) {
  if (![initialInr, annualInr, renewalInr].every(wholeRupees)
    || !integerBetween(horizonYears, 1, maxHorizon)
    || !Number.isFinite(discountPct) || discountPct < 0 || discountPct > maxDiscount) return null;

  // An explicit zero renewal cost has no timing. Otherwise the interval can
  // exceed the evaluation period, which means no renewal falls inside it.
  const interval = renewalInr === 0 ? renewalEveryYears ?? 0 : renewalEveryYears;
  if (!integerBetween(interval, renewalInr === 0 ? 0 : 1, Number.MAX_SAFE_INTEGER)) return null;

  // Initial cost is at year zero. Routine upkeep is paid at year end. A
  // renewal at the end of the horizon would serve years outside the comparison,
  // so omit it. There is no salvage or residual credit.
  const rate = 1 + discountPct / 100;
  let presentValue = initialInr;
  for (let year = 1; year <= horizonYears; year++) {
    const renewal = renewalInr > 0 && year < horizonYears && year % interval === 0 ? renewalInr : 0;
    presentValue += (annualInr + renewal) / (rate ** year);
  }
  const rounded = Math.round(presentValue);
  return wholeRupees(rounded) ? rounded : null;
}

function readNumber(form, name) {
  const field = form.querySelector('[name="' + name + '"]');
  if (field?.validity?.badInput) return NaN;
  const value = field?.value.trim().replace(/[०-९]/g, (digit) => String(digit.charCodeAt(0) - 0x0966));
  if (!value) return undefined;
  return /^(?:\d+(?:\.\d+)?|\.\d+)$/.test(value) ? Number(value) : NaN;
}

function showText(element, value) {
  if (element && element.textContent !== value) element.textContent = value;
}

export function setupRoadLifecycle(form, lang = 'hi') {
  const resultA = form.querySelector('[data-road-result-a]');
  const resultB = form.querySelector('[data-road-result-b]');
  const status = form.querySelector('[data-road-status]');
  const hindi = lang.startsWith('hi');
  const say = (hi, en) => hindi ? hi : en;
  const currency = new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  });

  function calculate(prefix, horizonYears, discountPct) {
    return discountedRoadCost({
      initialInr: readNumber(form, prefix + 'Initial'),
      annualInr: readNumber(form, prefix + 'Annual'),
      renewalInr: readNumber(form, prefix + 'Renewal'),
      renewalEveryYears: readNumber(form, prefix + 'Every'),
      horizonYears,
      discountPct,
    });
  }

  function update() {
    const horizonYears = readNumber(form, 'horizon');
    const discountPct = readNumber(form, 'discount');
    const a = calculate('a', horizonYears, discountPct);
    const b = calculate('b', horizonYears, discountPct);
    showText(resultA, a === null ? '—' : currency.format(a));
    showText(resultB, b === null ? '—' : currency.format(b));
    if (a === null || b === null) {
      showText(status, say(
        'दोनों विकल्पों के लिए पूरे रुपयों में लागत, 1–60 साल की अवधि और 0–30% की छूट दर दें। दोबारा काम करने का खर्च हो तो उसका अंतराल भी दें।',
        'Enter both options in whole rupees, a horizon of 1–60 years, and a discount rate of 0–30%. Include a renewal interval when renewal has a cost.',
      ));
      return;
    }

    const difference = currency.format(Math.abs(a - b));
    const lower = a < b ? 'A' : 'B';
    const comparison = a === b
      ? say('इन आँकड़ों से दोनों विकल्पों की गणना की गई लागत समान है।', 'With these inputs, the two options have the same calculated cost.')
      : say('इन आँकड़ों से विकल्प ' + lower + ' की गणना की गई लागत ' + difference + ' कम है।', 'With these inputs, option ' + lower + ' has a calculated cost ' + difference + ' lower.');
    showText(status, comparison + ' ' + say(
      'उपयुक्तता और सेवा अवधि स्थल की जाँच से तय करें।',
      'Check suitability and service life through a site assessment.',
    ));
  }
  form.addEventListener('input', update);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    update();
  });
  update();
}
