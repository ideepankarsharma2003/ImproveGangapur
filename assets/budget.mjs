function isAmount(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

export function annualTotals(year) {
  const netReceiptsInr = isAmount(year.receiptsInr) && isAmount(year.receiptCancellationInr)
    ? year.receiptsInr - year.receiptCancellationInr
    : null;
  const netPaymentsInr = isAmount(year.paymentsInr) && isAmount(year.paymentCancellationInr)
    ? year.paymentsInr - year.paymentCancellationInr
    : null;
  const canReconcile = isAmount(year.openingInr)
    && isAmount(year.openingCancellationInr)
    && netReceiptsInr !== null
    && netPaymentsInr !== null;
  const closing = canReconcile
    ? year.openingInr - year.openingCancellationInr + netReceiptsInr - netPaymentsInr
    : null;
  const closingInr = Number.isSafeInteger(closing) ? closing : null;
  return { netReceiptsInr, netPaymentsInr, closingInr };
}

function sumKnown(values) {
  if (!values.length || values.some(value => value === null)) return null;
  const total = values.reduce((sum, value) => sum + value, 0);
  return Number.isSafeInteger(total) ? total : null;
}

export function historicalTotals(years) {
  // Sum only money received and paid across completed years. Their closing
  // balances are snapshots of the same ledger and must never be added together.
  const completed = years.filter(year => year.partial === false)
    .sort((first, second) => first.id.localeCompare(second.id))
    .map(annualTotals);
  return {
    netReceiptsInr: sumKnown(completed.map(year => year.netReceiptsInr)),
    netPaymentsInr: sumKnown(completed.map(year => year.netPaymentsInr)),
    closingInr: completed.at(-1)?.closingInr ?? null,
  };
}

export function poolAvailable(pool) {
  if (pool?.verified !== true) return null;
  const { balanceInr, commitmentInr, earmarkInr, reserveInr = 0, authorityInr } = pool;
  if (![balanceInr, commitmentInr, earmarkInr, reserveInr].every(isAmount)) return null;
  if (authorityInr !== undefined && !isAmount(authorityInr)) return null;

  // The ledger records unpaid commitments, earmarks and the official reserve as
  // disjoint amounts. The authority cap applies after those amounts are deducted.
  const afterCommitments = balanceInr - commitmentInr - earmarkInr - reserveInr;
  return Math.max(0, Math.min(afterCommitments, authorityInr ?? balanceInr));
}

export function scenario({ availableInr, bufferInr, options = [] }) {
  if (!Array.isArray(options)) return { status: 'invalid', costInr: null, remainderInr: null };

  // Option amounts are for the capital cost and first year of operation. For a
  // sourced range the caller supplies its upper bound for each applicable cost.
  const amounts = options.flatMap(option => [option?.capitalInr, option?.annualInr]);
  const inputs = [availableInr, bufferInr, ...amounts];
  const invalid = inputs.some(value => value != null && !isAmount(value));
  const costInr = amounts.every(isAmount) ? amounts.reduce((total, amount) => total + amount, 0) : null;
  if (invalid || (costInr !== null && !Number.isSafeInteger(costInr))) {
    return { status: 'invalid', costInr: null, remainderInr: null };
  }
  if (availableInr == null || bufferInr == null || costInr === null) {
    return { status: 'unknown', costInr, remainderInr: null };
  }

  const remainderInr = availableInr - bufferInr - costInr;
  if (!Number.isSafeInteger(remainderInr)) return { status: 'invalid', costInr, remainderInr: null };
  return { status: remainderInr >= 0 ? 'fit' : 'shortfall', costInr, remainderInr };
}
