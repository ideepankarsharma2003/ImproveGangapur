import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { annualTotals, historicalTotals, poolAvailable, scenario } from '../assets/budget.mjs';
import { prepareReport, analysisBrief } from '../assets/resident-report.mjs';
import { discountedRoadCost } from '../assets/road-lifecycle.mjs';

const data = JSON.parse(readFileSync('data/budget.json', 'utf8'));
const { portfolio } = JSON.parse(readFileSync('data/site.json', 'utf8'));
const latest = data.years.at(-1);
const fixture = {
  id: '2025-2026', partial: false, openingInr: 498184, receiptsInr: 1219000,
  paymentsInr: 526893, receiptCancellationInr: 0, paymentCancellationInr: 7000, openingCancellationInr: 7814,
};
assert.equal(annualTotals(fixture).closingInr, 1189477);
assert.equal(annualTotals(fixture).netPaymentsInr, 519893);
assert.deepEqual(historicalTotals([fixture, { ...fixture, id: '2026-2027', partial: true }]), annualTotals(fixture));

assert.equal(poolAvailable({ verified: false, balanceInr: 100000 }), null);
assert.equal(poolAvailable({ verified: true, balanceInr: 100000, commitmentInr: 25000 }), null);
assert.equal(poolAvailable({ verified: true, balanceInr: 100000, commitmentInr: 25000, earmarkInr: 10000 }), 65000);
assert.equal(poolAvailable({ verified: true, balanceInr: 100000, commitmentInr: 25000, earmarkInr: 10000, reserveInr: 5000 }), 60000);
assert.equal(poolAvailable({ verified: true, balanceInr: 100000, commitmentInr: 25000, earmarkInr: 10000, authorityInr: 60000 }), 60000);

const options = [{ capitalInr: 20000, annualInr: 5000 }];
assert.deepEqual(scenario({ availableInr: 100000, bufferInr: 15000, options }), {
  status: 'fit', costInr: 25000, remainderInr: 60000,
});
assert.equal(scenario({ availableInr: 100000, bufferInr: 120000, options: [] }).remainderInr, -20000);
assert.equal(scenario({ availableInr: 0, bufferInr: 0, options: [] }).status, 'fit');
assert.equal(scenario({ availableInr: 100000, bufferInr: 0, options: [{ capitalInr: 10 }] }).status, 'unknown');
assert.equal(scenario({ availableInr: 100000, bufferInr: -2, options }).status, 'invalid');

for (const [path, lang] of [['budget', 'hi'], ['en/budget', 'en']]) {
  const html = readFileSync('dist/' + path + '/index.html', 'utf8');
  assert(html.includes('<html lang="' + lang + '">'));
  assert(html.includes('₹' + new Intl.NumberFormat('en-IN').format(annualTotals(latest).closingInr)));
  assert(html.includes('data-scenario'));
  assert(html.includes('panchayat-accounts.csv'));
  assert(html.includes('class="amount-evidence"><span class="amount-value">₹47,98,000</span>'));
  assert(html.includes('class="amount-evidence"><span class="amount-value">₹55,00,000</span>'));
  assert(html.includes('egramswaraj.gov.in/FileRedirect.jsp?FD=ExpFY2026-2027'));
  assert(!html.includes('NaN') && !html.includes('[object Object]'));
}
const report = prepareReport({
  village: 'indrapur', topic: 'roads', observedOn: '2026-12-10', landmark: 'School junction',
  observation: 'Water pooled after rain.', mediaUrl: 'https://example.com/private-clip', issueId: 'monsoon-waterlogging',
}, 'en');
assert.deepEqual(report.errors, []);
assert(report.text.includes('private-clip'));
assert(!analysisBrief(report.report, 'en').includes('private-clip'));
assert(prepareReport({ ...report.report, observedOn: '2026-02-30' }, 'en').errors.length > 0);
assert(prepareReport({ ...report.report, mediaUrl: 'http://example.com/private-clip' }, 'en').errors.length > 0);
assert.equal(discountedRoadCost({ initialInr: 100000, annualInr: 1000, renewalInr: 30000, renewalEveryYears: 10, horizonYears: 25, discountPct: 0 }), 185000);
assert.equal(discountedRoadCost({ initialInr: 500, annualInr: 50, renewalInr: 100, renewalEveryYears: 20, horizonYears: 20, discountPct: 0 }), 1500);
assert.equal(discountedRoadCost({ initialInr: 500, annualInr: 50, renewalInr: 100, horizonYears: 20, discountPct: 0 }), null);
for (const folder of ['dist', 'dist/en']) {
  const home = readFileSync(folder + '/index.html', 'utf8');
  assert(home.includes('class="field-feature"') && home.includes('field-hero.webp'));
  assert(home.includes('/monsoon-waterlogging/#road-options') && home.includes('href="' + portfolio.url + '"'));
  assert(readFileSync(folder + '/about/index.html', 'utf8').includes('href="' + portfolio.url + '"'));
  const intake = readFileSync(folder + '/report/index.html', 'utf8');
  assert(intake.includes('data-report-transport method="post"'));
  assert(intake.includes('name="entry.610661178"'));
  const road = readFileSync(folder + '/issues/monsoon-waterlogging/index.html', 'utf8');
  assert(road.includes('id="road-options"') && road.includes('data-road-lifecycle'));
  const irrigation = readFileSync(folder + '/issues/irrigation-access/index.html', 'utf8');
  assert(irrigation.includes('₹4,70,306') && irrigation.includes('pub_1612241113411235.pdf#page=99'));
  const forest = readFileSync(folder + '/issues/forest-crop-damage/index.html', 'utf8');
  assert(forest.includes('₹48,48,000') && forest.includes('2026_IRDCE_94069_1'));
}
console.log('Editorial navigation, portfolio links, accounting, resident intake, and road comparisons passed.');
