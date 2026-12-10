import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { annualTotals, historicalTotals, poolAvailable, scenario } from '../assets/budget.mjs';

const data = JSON.parse(readFileSync('data/budget.json', 'utf8'));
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
  assert(!html.includes('NaN') && !html.includes('[object Object]'));
}
console.log('Accounting, cancellation, carryover, funding and planner checks passed.');
