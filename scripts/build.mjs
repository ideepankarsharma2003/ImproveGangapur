import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, cpSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { annualTotals, poolAvailable } from '../assets/budget.mjs';
import {
  aboutPage, addLanguage, budgetPage, commitmentsPage, communityPage, createContext,
  home, issuePage, issuesPage, layout, toursPage, villagePage, villagesPage, worksheetPage,
} from './pages.mjs';
import { tags, statuses, stages } from './ui.mjs';
import { reportPage, reviewPage } from './reports.mjs';

const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const content = read('data/content.json');
const budget = read('data/budget.json');
const config = read('data/site.json');
const baseUrl = new URL(process.env.SITE_URL || config.siteUrl);
baseUrl.pathname = baseUrl.pathname.replace(/\/?$/, '/');
const model = {
  content, budget, siteUrl: baseUrl.href, contactEmail: config.contactEmail, reportIntake: config.reportIntake, portfolio: config.portfolio,
  villageById: new Map(content.villages.map((village) => [village.id, village])),
  issueById: new Map(content.issues.map((issue) => [issue.id, issue])),
};

const localized = (value, label) => {
  assert(value && ['hi', 'en'].every((lang) => typeof value[lang] === 'string' && value[lang].trim()), label);
};
const reference = (value, label) => {
  assert(typeof value === 'string' && value.startsWith('https://'), label);
  assert(new URL(value).hostname, label);
};
const amount = (value, label) => {
  assert(Number.isSafeInteger(value) && value >= 0, label);
};
const dated = (value, label) => assert(/^\d{4}(-(?:0[1-9]|1[0-2])(-(?:0[1-9]|[12]\d|3[01]))?)?$/.test(value ?? ''), label);
const unique = (rows, name) => {
  assert(new Set(rows.map((row) => row.id)).size === rows.length, 'Duplicate ' + name);
  for (const { id } of rows) assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id), 'Invalid ' + name + ' ID: ' + id);
};
const optionalAmount = (value, label) => { if (value != null) amount(value, label); };
const fields = (row, names) => names.forEach((key) => localized(row[key], row.id + '.' + key));

assert.equal(baseUrl.protocol, 'https:', 'The public site metadata uses HTTPS');
assert(!config.contactEmail || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.contactEmail), 'Invalid project inbox');
if (config.portfolio) {
  reference(config.portfolio.url, 'Personal portfolio');
  localized(config.portfolio.name, 'Portfolio owner');
}
if (config.reportIntake) {
  const { post, response, entry, upload, communityUrl } = config.reportIntake;
  for (const [kind, value] of [['formResponse', post], ['viewform', response], ['viewform', upload?.url]].filter(([, value]) => value)) {
    reference(value, 'Resident intake ' + kind);
    const url = new URL(value);
    assert.equal(url.hostname, 'docs.google.com', 'Intake must use Google Forms');
    assert(new RegExp('^/forms/d/e/[A-Za-z0-9_-]+/' + kind + '$').test(url.pathname), 'Invalid Google Forms endpoint');
  }
  if (post) assert(/^entry\.\d+$/.test(entry), 'Report field ID is required for a form POST');
  if (upload) amount(upload.maxMegabytes, 'Upload file size limit');
  if (communityUrl) reference(communityUrl, 'Ganga River Circle source link');
}
assert.equal(content.villages.length, 5, 'Expected five LGD villages');
assert.equal(new Set(content.villages.map(({ code }) => code)).size, 5, 'Village codes must be unique');

unique(content.villages, 'village');
for (const village of content.villages) {
  assert(/^\d{5}$/.test(village.code), village.id + ' has an invalid LGD code');
  fields(village, ['name', 'summary']);
  assert(village.aliases.length > 0, village.id + ' needs at least one searchable name');
  if (village.mapUrl) reference(village.mapUrl, village.id + '.mapUrl');
}

unique(content.issues, 'issue');
for (const issue of content.issues) {
  fields(issue, ['title', 'summary', 'causes', 'office', 'measure', 'next']);
  assert(Object.hasOwn(tags, issue.tag) && Object.hasOwn(statuses, issue.status), issue.id + ' classification');
  assert(issue.villages.every((id) => model.villageById.has(id)), issue.id + ' references an unknown village');
  assert(issue.options.length > 0 && issue.evidence.length > 0, issue.id + ' needs evidence and possible fixes');
  unique(issue.options, issue.id + ' option');
  for (const record of issue.evidence) {
    localized(record.text, issue.id + '.evidence.text');
    localized(record.label, issue.id + '.evidence.label');
    reference(record.url, issue.id + '.evidence.url');
    dated(record.date, issue.id + '.evidence.date');
  }
  for (const option of issue.options) {
    fields(option, ['title', 'description', 'costNote']);
    optionalAmount(option.capitalInr, option.id + '.capitalInr');
    optionalAmount(option.annualInr, option.id + '.annualInr');
    for (const range of [option.capitalRangeInr, option.annualRangeInr].filter(Boolean)) {
      assert(range.length === 2 && range[0] <= range[1], option.id + ' has an invalid cost range');
      range.forEach((value) => amount(value, option.id + ' range'));
    }
    const priced = [option.capitalInr, option.annualInr, option.capitalRangeInr, option.annualRangeInr]
      .some((value) => value != null);
    if (priced) {
      assert(['local', 'benchmark'].includes(option.estimateKind), option.id + ' needs an estimate classification');
      reference(option.url, option.id + ' needs a cost source');
      localized(option.sourceLabel, option.id + ' needs a cost source label');
    } else if (option.url) {
      reference(option.url, option.id + '.url');
    }
  }
  if (issue.itinerary) localized(issue.itinerary, issue.id + '.itinerary');
  if (issue.script) localized(issue.script, issue.id + '.script');
  if (issue.externalVideo) reference(issue.externalVideo.url, issue.id + '.externalVideo');
  if (issue.video) {
    assert(/^[A-Za-z0-9_-]{11}$/.test(issue.video.id), issue.id + '.video.id');
    localized(issue.video.transcript, issue.id + '.video.transcript');
  }
  if (issue.roadComparison) {
    for (const key of ['title', 'summary', 'verdict']) localized(issue.roadComparison[key], issue.id + '.' + key);
    for (const option of issue.roadComparison.options) {
      for (const key of ['title', 'where', 'upfront', 'maintenance', 'limits']) localized(option[key], issue.id + '.roadComparison.' + key);
    }
    issue.roadComparison.steps.forEach((step) => localized(step, issue.id + '.roadComparison.steps'));
    for (const source of issue.roadComparison.sources) {
      localized(source.label, issue.id + '.roadComparison.source.label');
      reference(source.url, issue.id + '.roadComparison.source.url');
    }
  }
}
unique(content.works, 'work');
for (const work of content.works) {
  fields(work, ['title', 'owner']);
  assert(Object.hasOwn(stages, work.stage), work.id + ' stage');
  assert(work.issueIds.length > 0 && work.issueIds.every((id) => model.issueById.has(id)), work.id + ' issue references');
  for (const field of ['sanctionInr', 'receivedInr', 'paidInr', 'commitmentInr', 'reportedCostInr']) {
    optionalAmount(work[field], work.id + '.' + field);
    if (work[field] != null) {
      const source = work.moneySources?.[field];
      assert(source, work.id + '.' + field + ' needs an amount-specific source');
      reference(source.url, work.id + '.' + field + ' source');
      localized(source.label, work.id + '.' + field + ' source label');
      localized(source.scope, work.id + '.' + field + ' source scope');
    }
  }
  reference(work.url, work.id + '.url');
}
unique(content.commitments, 'commitment');
for (const item of content.commitments) {
  fields(item, ['title', 'role', 'summary']);
  assert(Object.hasOwn(stages, item.stage), item.id + ' stage');
  dated(item.date, item.id + '.date');
  reference(item.url, item.id + '.url');
}
unique(content.contributions, 'contribution');
for (const item of content.contributions) {
  fields(item, ['title', 'summary']);
  assert(item.actors.length > 0, item.id + ' needs a named contributor');
  dated(item.date, item.id + '.date');
  reference(item.url, item.id + '.url');
}

unique(budget.years, 'financial year');
for (const field of ['firstFinancialYear', 'endFinancialYear']) {
  assert(/^\d{4}-\d{4}$/.test(budget.term[field]), 'Invalid term ' + field);
}
assert(budget.term.firstFinancialYear <= budget.term.endFinancialYear, 'The term end precedes the beginning');
for (let index = 0; index < budget.years.length; index++) {
  const year = budget.years[index];
  const previous = budget.years[index - 1];
  assert(/^\d{4}-\d{4}$/.test(year.id), 'Invalid financial year');
  assert.equal(Number(year.id.slice(0, 4)) + 1, Number(year.id.slice(5)), 'Financial years must be consecutive');
  dated(year.reportDate, year.id + '.reportDate');
  reference(year.url, year.id + '.url');
  assert(annualTotals(year).closingInr !== null, 'Incomplete financial snapshot: ' + year.id);
  if (previous) assert.equal(year.openingInr, annualTotals(previous).closingInr, 'Carryover discrepancy: ' + year.id);
}
for (const grant of budget.grantYears) {
  assert(budget.years.some((year) => year.id === grant.yearId), 'Grant year without corresponding account');
  reference(grant.url, grant.yearId + '.grant.url');
  dated(grant.asOf, grant.yearId + '.grant.asOf');
  for (const pool of [grant.tied, grant.untied]) {
    for (const key of ['openingInr', 'receiptsInr', 'paymentsInr']) amount(pool[key], grant.yearId + '.' + key);
  }
}
for (const fundPool of budget.fundPools) {
  localized(fundPool.title, fundPool.id + '.title');
  reference(fundPool.url, fundPool.id + '.url');
  assert(fundPool.tags.length > 0 && fundPool.tags.every((key) => Object.hasOwn(tags, key)), fundPool.id + ' eligibility tags');
  assert(!fundPool.verified || poolAvailable(fundPool) !== null, fundPool.id + ' verified pool needs complete amounts');
}

const output = resolve('dist');
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
mkdirSync(resolve(output, 'data'));
cpSync('assets', resolve(output, 'assets'), { recursive: true });

const pages = [
  ['', home], ['villages', villagesPage], ...content.villages.map((item) => ['villages/' + item.id, (ctx) => villagePage(ctx, item)]),
  ['issues', issuesPage], ...content.issues.map((item) => ['issues/' + item.id, (ctx) => issuePage(ctx, item)]),
  ['budget', budgetPage], ['commitments', commitmentsPage], ['community', communityPage],
  ['tours', toursPage], ['report', reportPage], ['review', reviewPage], ['worksheet', worksheetPage], ['about', aboutPage],
];
const routes = [];
for (const lang of ['hi', 'en']) {
  for (const [path, render] of pages) {
    const route = addLanguage(path, lang);
    const folder = resolve(output, route);
    const ctx = createContext(path, lang, model);
    mkdirSync(folder, { recursive: true });
    writeFileSync(resolve(folder, 'index.html'), layout(ctx, render(ctx)) + '\n');
    routes.push(route);
  }
}

const quote = (value) => '"' + String(value ?? '').replace(/"/g, '""') + '"';
const csvColumns = [
  'financial_year', 'opening_balance_inr', 'gross_receipts_inr', 'receipt_cancellations_inr',
  'opening_balance_cancellation_inr', 'gross_payments_inr', 'cancelled_or_rejected_payments_inr',
  'net_receipts_inr', 'net_payments_inr', 'calculated_closing_inr', 'partial', 'report_date', 'source',
];
const csvRows = budget.years.map((year) => {
  const { netReceiptsInr, netPaymentsInr, closingInr } = annualTotals(year);
  return [year.id, year.openingInr, year.receiptsInr, year.receiptCancellationInr, year.openingCancellationInr,
    year.paymentsInr, year.paymentCancellationInr, netReceiptsInr, netPaymentsInr, closingInr, year.partial,
    year.reportDate, year.url].map(quote).join(',');
});
writeFileSync(resolve(output, 'data/panchayat-accounts.csv'), [csvColumns.join(','), ...csvRows].join('\n') + '\n');
writeFileSync(resolve(output, '.nojekyll'), '');
writeFileSync(resolve(output, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n'
  + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + routes.map((route) => '<url><loc>' + new URL(route ? route + '/' : '', baseUrl).href + '</loc></url>').join('\n')
  + '\n</urlset>\n');
writeFileSync(resolve(output, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + new URL('sitemap.xml', baseUrl).href + '\n');

for (const folder of routes) {
  const html = readFileSync(resolve(output, folder, 'index.html'), 'utf8');
  const paths = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((item) => item[1]);
  for (const target of paths) {
    if (/^(?:https:|mailto:|#)/.test(target)) continue;
    const path = target.split(/[?#]/)[0].replace(/&amp;/g, '&');
    const local = resolve(output, folder, path.endsWith('/') ? path + 'index.html' : path || 'index.html');
    assert(existsSync(local), 'Broken local link ' + target + ' (' + (folder || '/') + ')');
  }
}
console.log('Built and checked ' + routes.length + ' pages and ' + readdirSync(resolve(output, 'assets')).length + ' local assets.');
