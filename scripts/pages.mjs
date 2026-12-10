import { posix } from 'node:path';
import { annualTotals, historicalTotals, poolAvailable } from '../assets/budget.mjs';
import { currency, escape as e, formatDate, photoCredit, pick, stages, statuses, tags, word } from './ui.mjs';
import { roadReview } from './road-review.mjs';

const BOUNDARIES = 'https://grammanchitra.gov.in/';
const DIRECTORY = 'https://www.voiceofvillage.com/panchayat/23772';
const ELECTIONS = 'https://secresult.uk.gov.in/WinnerListGP.aspx';
const ELECTION_AREAS = 'https://ceo.uk.gov.in/files/oversease%20election/English/56.pdf#page=1';

const mainNav = [
  ['issues', 'issues'],
  ['villages', 'villages'],
  ['budget', 'budget'],
  ['commitments', 'commitments'],
  ['community', 'community'],
];

const marks = {
  irrigation: 'water',
  water: 'drop',
  wildlife: 'leaf',
  cattle: 'home',
  land: 'records',
  roads: 'road',
};

export function addLanguage(path, lang) {
  return [lang === 'en' ? 'en' : '', path].filter(Boolean).join('/');
}

function relative(from, to, directory = true) {
  const path = posix.relative('/' + from, '/' + to) || '.';
  return directory ? path + '/' : path;
}

export function createContext(route, lang, model) {
  const current = addLanguage(route, lang);
  return {
    route, lang, current, model,
    t: (key) => word(key, lang),
    l: (value) => pick(value, lang),
    date: (value) => formatDate(value, lang),
    url: (to) => relative(current, addLanguage(to, lang)),
    file: (to) => relative(current, to, false),
    other: relative(current, addLanguage(route, lang === 'hi' ? 'en' : 'hi')),
  };
}

function icon(kind) {
  const names = {
    home: '⌂', water: '≋', drop: '◈', leaf: '❧', road: '↔', records: '▤', map: '⌖',
    bullet: '•',
  };
  return `<span aria-hidden="true" class="symbol symbol-${kind}">${names[kind] ?? names.bullet}</span>`;
}

const external = (url, label, className = '') => `<a${className ? ` class="${e(className)}"` : ''} href="${e(url)}">${e(label)}</a>`;
const money = (value, pending = '—') => Number.isFinite(value) ? currency(value) : e(pending);

function action(href, label, variant = 'outline', attrs = '') {
  return `<a class="button button-${variant}" href="${e(href)}"${attrs}>${e(label)}</a>`;
}

function sectionHead(title, { eyebrow, description, link } = {}) {
  return `<div class="section-head">${eyebrow ? `<p class="eyebrow">${e(eyebrow)}</p>` : ''}
    <div class="section-heading-row"><h2 class="section-title">${e(title)}</h2>${link ?? ''}</div>
    ${description ? `<p class="section-description">${e(description)}</p>` : ''}
  </div>`;
}

function heading(ctx, title, { label, description, parent } = {}) {
  const { t, url } = ctx;
  return `<header class="page-head"><nav class="breadcrumbs" aria-label="${e(ctx.l(['इस पृष्ठ का पथ', 'Page location']))}">
    <a href="${url('')}">${e(t('home'))}</a>${parent ? `<span aria-hidden="true">/</span><a href="${url(parent[0])}">${e(parent[1])}</a>` : ''}
  </nav>${label ? `<p class="eyebrow">${e(label)}</p>` : ''}
  <h1>${e(title)}</h1>${description ? `<p>${e(description)}</p>` : ''}</header>`;
}

export function layout(ctx, page) {
  const { t, lang, route, file, url, other, model } = ctx;
  const isActive = (path) => path === route || route.startsWith(path + '/');
  const navLinks = mainNav.map(([path, key]) => `<a class="nav-link"${isActive(path) ? ' aria-current="page"' : ''} href="${url(path)}">${e(t(key))}</a>`).join('');
  const fullTitle = route ? page.title + ' · ' + t('brand') : t('brand') + ' · ' + t('brandSub');
  const primary = model.siteUrl + (ctx.current ? ctx.current + '/' : '');
  const hindi = model.siteUrl + (route ? route + '/' : '');
  const english = model.siteUrl + 'en/' + (route ? route + '/' : '');
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f7f4ec">
  <meta name="description" content="${e(page.description || t('homeIntro'))}">
  <meta property="og:title" content="${e(fullTitle)}">
  <meta property="og:description" content="${e(page.description || t('homeIntro'))}">
  <meta property="og:url" content="${e(primary)}">
  <meta property="og:image" content="${e(model.siteUrl + photoCredit.image)}">
  <meta property="og:type" content="website">
  <title>${e(fullTitle)}</title>
  <link rel="canonical" href="${e(primary)}">
  <link rel="alternate" hreflang="hi" href="${e(hindi)}">
  <link rel="alternate" hreflang="en" href="${e(english)}">
  <link rel="icon" href="${file('assets/favicon.png')}" type="image/png">
  <link rel="stylesheet" href="${file('assets/site.css')}">
  ${route === '' ? `<link rel="stylesheet" href="${file('assets/editorial.css')}">` : ''}
  <script type="module" src="${file('assets/site.mjs')}"></script>
</head>
<body class="${route === '' ? 'home-page' : 'inner-page'} ${route === 'worksheet' ? 'worksheet-page' : ''}">
  <a class="skip-link" href="#main">${e(t('skip'))}</a>
  <header class="site-header"><div class="container header-inner">
    <a class="brand" href="${url('')}" aria-label="${e(t('brand') + ' · ' + t('home'))}">
      <span class="brand-icon" aria-hidden="true"></span>
      <span class="brand-text"><strong>${e(t('brand'))}</strong><small>${e(t('brandSub'))}</small></span>
    </a>
    <nav class="site-nav" id="site-nav" aria-label="${e(t('navigation'))}">${navLinks}</nav>
    <div class="header-actions">
      <a class="lang-link" data-language-switch href="${other}" hreflang="${lang === 'hi' ? 'en' : 'hi'}" lang="${lang === 'hi' ? 'en' : 'hi'}">${e(t('localeSwitch'))}</a>
      <a class="nav-report"${route === 'report' ? ' aria-current="page"' : ''} href="${url('report')}">${e(t('reportShort'))}</a>
      <button class="menu-toggle" data-menu-toggle aria-controls="site-nav" aria-expanded="false" type="button" aria-label="${e(t('navigation'))}"><span class="menu-mark" aria-hidden="true"></span></button>
    </div>
  </div></header>
  <main id="main" tabindex="-1">${page.body}</main>
  <footer class="site-footer"><div class="container footer-inner">
    <div class="footer-identity"><a class="footer-brand" href="${url('')}">${e(t('brand'))}</a><p>${e(t('footerTagline'))}</p>
      ${model.portfolio ? `<p class="footer-credit">${e(ctx.l(['परियोजना संचालक', 'Project by']))} ${external(model.portfolio.url, ctx.l(model.portfolio.name))}</p>` : ''}</div>
    <nav aria-label="${e(ctx.l(['अधिक जानकारी', 'More information']))}">
      <a href="${url('report')}">${e(t('report'))}</a><a href="${url('tours')}">${e(t('tours'))}</a><a href="${url('worksheet')}">${e(t('worksheet'))}</a><a href="${url('about')}">${e(t('about'))}</a>
      ${model.portfolio ? external(model.portfolio.url, t('portfolio')) : ''}
    </nav>
  </div></footer>
</body>
</html>`;
}

function villageList(ctx) {
  const { t, l, url, model } = ctx;
  return `<ul class="village-list">${model.content.villages.map((village) => `<li><a class="village-link" href="${url('villages/' + village.id)}">
    <span class="village-marker" aria-hidden="true">${icon('map')}</span><span class="village-name">${e(l(village.name))}</span>
    <span class="village-code"><span class="visually-hidden">${e(t('code'))} </span>${e(village.code)}</span>
  </a></li>`).join('')}</ul>`;
}

function issueCard(ctx, issue) {
  const { l, t, url, model } = ctx;
  const topic = l(tags[issue.tag]);
  const state = l(statuses[issue.status]);
  const villages = issue.villages.map((id) => model.villageById.get(id));
  const search = [
    ...Object.values(issue.title), ...Object.values(issue.summary), ...tags[issue.tag],
    ...(issue.aliases ?? []),
    ...villages.flatMap((village) => [...Object.values(village.name), ...village.aliases]),
  ].join(' ');
  return `<article class="issue-card" data-issue-card data-topic="${e(issue.tag)}" data-status="${e(issue.status)}" data-villages="${e(issue.villages.join(','))}" data-search="${e(search)}">
    <div class="card-kicker"><span class="tag" data-topic="${e(issue.tag)}">${icon(marks[issue.tag])} ${e(topic)}</span><span class="status" data-status="${e(issue.status)}">${e(state)}</span></div>
    <h3 class="card-title"><a href="${url('issues/' + issue.id)}">${e(l(issue.title))}</a></h3>
    <p class="card-summary">${e(l(issue.summary))}</p>
    <div class="card-footer"><span>${e(villages.length === 1 ? l(villages[0].name) : villages.length > 1 ? l([villages.length + ' गाँव', villages.length + ' villages']) : l(['पंचायत स्तर', 'Panchayat-wide']))}</span>
    <a href="${url('issues/' + issue.id)}" aria-label="${e(t('readIssue') + ' · ' + l(issue.title))}">${e(t('readIssue'))}</a></div>
  </article>`;
}

function displayStats(ctx, year) {
  const { t } = ctx;
  const totals = annualTotals(year);
  return `<div class="budget-kpi"><span class="budget-label">${e(t('publishedBalance'))}</span><strong>${money(totals.closingInr)}</strong></div>
    <div class="data-grid budget-snapshot-stats"><div class="budget-metric"><span>${e(t('receipt'))}</span><strong>${money(totals.netReceiptsInr)}</strong></div>
    <div class="budget-metric"><span>${e(t('netPaid'))}</span><strong>${money(totals.netPaymentsInr)}</strong></div></div>`;
}

function statementLink(ctx, year) {
  return external(year.url, ctx.l(['eGramSwaraj का मासिक विवरण', 'eGramSwaraj monthly statement']));
}

export function home(ctx) {
  const { t, l, url, file, model } = ctx;
  const latest = model.budget.years.at(-1);
  const featured = model.content.issues.filter((issue) => issue.tag !== 'roads' && issue.status !== 'monitoring').slice(0, 3);
  const roadUrl = url('issues/monsoon-waterlogging') + '#road-options';
  const photoTitle = l(photoCredit.title);
  const feature = `<header class="editorial-masthead">
    <div class="masthead-heading">
      <p class="masthead-kicker">${e(t('localArea'))}</p>
      <h1 class="masthead-title"><span>${e(t('homeTitleA'))}</span><span>${e(t('homeTitleB'))}</span></h1>
    </div>
    <div class="masthead-intro"><p>${e(t('homeIntro'))}</p>
      <div class="masthead-actions">${action(url('issues'), l(['मुद्दे देखें', 'Browse issues']), 'primary')}${action(url('budget'), l(['बजट देखें', 'View budget']), 'outline')}</div>
    </div>
  </header>
  <a class="field-feature" href="${e(roadUrl)}">
    <img class="field-feature-image" src="${file(photoCredit.image)}" srcset="${file(photoCredit.smallImage)} 900w, ${file(photoCredit.image)} 1600w" sizes="(min-width: 1400px) 1300px, 100vw" width="1600" height="727" fetchpriority="high" alt="">
    <div class="field-feature-copy">
      <p class="eyebrow">${e(l(['सड़क और जल निकासी', 'Roads and drainage']))}</p>
      <h2>${e(l(['गाँव की सड़क बार-बार क्यों टूटती है?', 'Why does the village road keep breaking?']))}</h2>
      <span class="field-feature-link">${e(l(['समाधान और लागत की तुलना', 'Compare fixes and costs']))}</span>
    </div>
    <span class="field-feature-credit">${e(l(['क्षेत्रीय दृश्य', 'Regional view']))} · ${e(photoTitle)}</span>
  </a>`;
  const overview = `<section class="home-signal">
    <section class="home-villages">
      ${sectionHead(t('directory'), { link: `<a class="section-link" href="${url('villages')}">${e(l(['गाँवों की पूरी सूची', 'Village directory']))}</a>` })}
      <ol class="place-list">${model.content.villages.map((village) => `<li><a class="place-link" href="${url('villages/' + village.id)}"><span class="place-dot" aria-hidden="true"></span><strong>${e(l(village.name))}</strong></a></li>`).join('')}</ol>
    </section>
    <section class="home-ledger">
      <p class="eyebrow">${e(t('annualSnapshot'))} · ${e(latest.label)} ${latest.partial ? '· ' + e(t('partial')) : ''}</p>
      <h2 class="visually-hidden">${e(t('budget'))}</h2>
      ${displayStats(ctx, latest)}
      <p class="meta">${e(t('spendingUnknown'))}</p>
      <p class="home-ledger-source">${statementLink(ctx, latest)}</p>
      <a class="section-link" href="${url('budget')}">${e(t('viewBudget'))}</a>
    </section>
  </section>`;
  const cases = `<section class="home-issue-section">
    ${sectionHead(l(['और क्या बदल सकता है?', 'More issues to explore']), { link: `<a class="section-link" href="${url('issues')}">${e(t('viewAll'))}</a>` })}
    <div class="card-grid">${featured.map((issue) => issueCard(ctx, issue)).join('')}</div>
  </section>`;
  const last = `<section class="home-contribute">
    <div><h2>${e(l(['आपके गाँव में क्या दिखा?', 'What have you seen in your village?']))}</h2>
    <p>${e(l(['फ़ोन का वीडियो, फ़ोटो का लिंक या कुछ पंक्तियाँ निजी समीक्षा के लिए भेजें।', 'Send a phone clip, a photo link, or a few lines for private review.']))}</p></div>
    ${action(url('report'), t('report'), 'outline')}
  </section>`;
  return { title: t('home'), body: `<div class="container editorial-home">${feature}${overview}${cases}${last}</div>` };
}

export function villagesPage(ctx) {
  const { t, l } = ctx;
  const description = l(['हल्द्वानी विकासखंड, लालकुआँ तहसील, नैनीताल ज़िले के गंगापुर कबड़वाल ग्राम पंचायत के पाँच राजस्व गाँव।', 'Five revenue villages in Gangapur Kabdwal Gram Panchayat, Haldwani block, Lalkuan tehsil, Nainital district.']);
  return { title: t('villages'), description, body: `<div class="container">${heading(ctx, t('directory'), { label: 'LGD 23772', description })}
    <div class="content-grid section">
      <div>${villageList(ctx)}</div>
      <aside class="side-panel info-panel"><h2>${e(l(['गाँवों की सीमाएँ', 'Village boundaries']))}</h2>
      <p>${e(l(['सरकारी सीमा और बस्ती के बिंदु अलग स्थान दिखाते हैं। सही मिलान होने तक सीमाओं के लिए सरकारी व्यूअर देखें।', 'The government boundary and settlement layers disagree. Use the official viewer for indicative boundaries while the records are reconciled.']))}</p>
      <p>${external(BOUNDARIES, t('villageMap'))} · ${external(DIRECTORY, l(['गाँवों और कोड की सूची', 'Village list and codes']))}</p></aside>
    </div></div>` };
}

export function villagePage(ctx, village) {
  const { t, l, model, url } = ctx;
  const related = model.content.issues.filter((issue) => issue.villages.includes(village.id));
  return { title: l(village.name), description: l(village.summary), body: `<div class="container">
    ${heading(ctx, l(village.name), { label: t('code') + ' ' + village.code, description: l(village.summary), parent: ['villages', t('villages')] })}
    <div class="details-grid section village-facts">
      <div class="info-panel"><h2>${e(l(['नाम और पहचान', 'Names and reference']))}</h2><p>${e(village.aliases.join(' · '))}</p>
      <p>${external(DIRECTORY, l(['गाँव का एलजीडी रिकॉर्ड', 'Village directory record']))}</p></div>
      <div class="info-panel"><h2>${e(l(['मानचित्र', 'Map']))}</h2><p>${external(BOUNDARIES, t('villageMap'))}</p>
      ${village.mapUrl ? `<p>${external(village.mapUrl, t('maps'))}</p>` : ''}</div>
    </div>
    <section class="section">${sectionHead(t('villageRelated'))}
    ${related.length ? `<div class="card-grid">${related.map((issue) => issueCard(ctx, issue)).join('')}</div>` : `<p class="empty-state">${e(l(['इस गाँव के लिए कोई विशिष्ट मामला अभी दर्ज नहीं है।', 'A village-specific case has yet to be recorded.']))}</p>`}
    <p><a href="${url('issues')}">${e(t('viewAll'))}</a></p></section></div>` };
}

export function issuesPage(ctx) {
  const { t, l, model } = ctx;
  const choices = (pairs) => pairs.map(([id, label]) => `<option value="${e(id)}">${e(label)}</option>`).join('');
  return { title: t('issues'), description: t('issueLead'), body: `<div class="container">
    ${heading(ctx, t('issues'), { description: t('issueLead') })}
    <section class="section">
      <div class="table-actions">${action(ctx.url('report'), t('report'), 'primary')}</div>
      <form class="filter-bar" data-issue-filter hidden>
        <label class="filter-field filter-search">${e(t('search'))}<input type="search" name="q" placeholder="${e(t('searchPlaceholder'))}"></label>
        <label class="filter-field">${e(t('village'))}<select name="village">${choices([['', t('allVillages')], ...model.content.villages.map((village) => [village.id, l(village.name)])])}</select></label>
        <label class="filter-field">${e(t('topic'))}<select name="topic">${choices([['', t('allTopics')], ...Object.entries(tags).map(([id, label]) => [id, l(label)])])}</select></label>
        <label class="filter-field">${e(t('status'))}<select name="status">${choices([['', t('allStatuses')], ...Object.entries(statuses).map(([id, label]) => [id, l(label)])])}</select></label>
        <button class="button button-outline" type="button" data-clear-filters>${e(t('clear'))}</button>
      </form>
      <p class="meta" data-filter-count data-singular="${e(l(['मुद्दा मिला', 'issue found']))}" data-suffix="${e(t('resultCount'))}" aria-live="polite"></p>
      <p class="empty-state" data-filter-empty hidden>${e(t('noResults'))}</p>
      <div class="card-grid">${model.content.issues.map((issue) => issueCard(ctx, issue)).join('')}</div>
    </section></div>` };
}

function workTable(ctx, works, { issues = false } = {}) {
  const { t, l, url, model } = ctx;
  const amount = (work, field) => {
    if (work[field] == null) return `<span aria-hidden="true">—</span><span class="visually-hidden">${e(t('missingMoney'))}</span>`;
    const { url: sourceUrl, label, scope } = work.moneySources[field];
    return `<div class="amount-evidence"><span class="amount-value">${money(work[field])}</span>
      <small>${external(sourceUrl, l(label))}</small><small class="amount-scope">${e(l(scope))}</small></div>`;
  };
  if (!works.length) return `<p class="empty-state">${e(t('allocationPending'))}</p>`;
  const linkIssues = (ids) => ids.map((id) => `<a href="${url('issues/' + id)}">${e(l(model.issueById.get(id).title))}</a>`).join(' · ');
  return `<div class="table-wrap" tabindex="0" role="region" aria-label="${e(t('workLedger'))}"><table class="data-table works-table">
  <thead><tr><th scope="col">${e(t('project'))}</th><th scope="col">${e(t('owner'))}</th><th scope="col">${e(t('financialYear'))}</th><th scope="col">${e(t('sanctioned'))}</th>
  <th scope="col">${e(t('received'))}</th><th scope="col">${e(t('payments'))}</th><th scope="col">${e(t('committed'))}</th><th scope="col">${e(t('status'))}</th></tr></thead>
  <tbody>${works.map((work) => `<tr><th scope="row">${external(work.url, l(work.title))}${issues ? `<small>${linkIssues(work.issueIds)}</small>` : ''}
    ${work.reportedCostInr == null ? '' : `<div class="reported-amount"><small>${e(l(['समाचार में बताई गई लागत', 'News-reported cost']))}</small>${amount(work, 'reportedCostInr')}</div>`}</th>
    <td>${e(l(work.owner))}</td><td>${e(work.fy)}</td><td>${amount(work, 'sanctionInr')}</td><td>${amount(work, 'receivedInr')}</td><td>${amount(work, 'paidInr')}</td><td>${amount(work, 'commitmentInr')}</td><td>${e(l(stages[work.stage] ?? work.stage))}</td></tr>`).join('')}</tbody>
  </table></div>`;
}

function firstYearCost(option) {
  const capital = option.capitalRangeInr?.at(-1) ?? option.capitalInr;
  const annual = option.annualRangeInr?.at(-1) ?? option.annualInr;
  return Number.isFinite(capital) && Number.isFinite(annual) ? capital + annual : null;
}

function solutionCard(ctx, option, leastCost) {
  const { l, t } = ctx;
  const capital = option.capitalRangeInr ?? option.capitalInr;
  const annual = option.annualRangeInr ?? option.annualInr;
  const display = (value) => Array.isArray(value) ? value.map(currency).join('–') : money(value, t('notAvailable'));
  const capitalLabel = option.estimateKind === 'benchmark' ? l(['प्रकाशित तुलना राशि', 'Published comparison amount']) : t('capital');
  return `<article class="solution-card">
    ${leastCost === option ? `<p class="tag">${e(l(['लक्ष्य पूरा करने का सबसे कम खर्च', 'Lowest cost among options that meet the target']))}</p>` : ''}
    ${option.estimateKind ? `<p class="eyebrow">${e(t(option.estimateKind === 'benchmark' ? 'benchmark' : 'localEstimate'))}</p>` : ''}
    <h3>${e(l(option.title))}</h3><p>${e(l(option.description))}</p>
    <dl class="cost-pair"><div><dt>${e(capitalLabel)}</dt><dd>${display(capital)}</dd></div><div><dt>${e(t('annual'))}</dt><dd>${display(annual)}</dd></div></dl>
    <p class="meta">${e(l(option.costNote))}</p>
    ${option.url ? `<p>${external(option.url, l(option.sourceLabel) || t('source'))}</p>` : ''}
  </article>`;
}

function media(ctx, issue) {
  const { l, t, lang } = ctx;
  const video = issue.video;
  const title = l(issue.title);
  return `<article class="video-card" data-video>${video ? '<div class="video-mark" aria-hidden="true">360°</div>' : ''}
    <div class="video-copy"><h3>${e(title)}</h3>
    ${video ? `<div data-player><button class="button button-primary" type="button" data-video-button="${e(video.id)}" data-video-title="${e(title)}" data-video-lang="${lang}">${e(t('loadVideo'))}</button></div>
      <p>${external('https://www.youtube.com/watch?v=' + video.id, t('youtube'))}</p>
      <details><summary>${e(t('transcript'))}</summary><p>${e(l(video.transcript))}</p></details>`
      : `<p>${e(t('originalPending'))}</p>`}
    ${issue.externalVideo ? `<p>${external(issue.externalVideo.url, l(issue.externalVideo.label) || t('externalMedia'))}</p>` : ''}
    </div></article>`;
}

export function issuePage(ctx, issue) {
  const { t, l, date, url, model } = ctx;
  const title = l(issue.title);
  const reportFilters = new URLSearchParams({ issue: issue.id, topic: issue.tag });
  if (issue.villages.length === 1) reportFilters.set('village', issue.villages[0]);
  const reportUrl = url('report') + '?' + reportFilters;
  const works = model.content.works.filter((work) => work.issueIds.includes(issue.id));
  const leastCost = issue.options.filter((option) => option.meetsMeasure === true && option.estimateKind === 'local' && firstYearCost(option) !== null)
    .sort((a, b) => firstYearCost(a) - firstYearCost(b))[0];
  return { title, description: l(issue.summary), body: `<div class="container">
    ${heading(ctx, title, { label: l(tags[issue.tag]) + ' · ' + l(statuses[issue.status]), description: l(issue.summary), parent: ['issues', t('issues')] })}
    <div class="content-grid section">
      <div class="article-content">
        <section><h2>${e(t('caseEvidence'))}</h2><ul class="timeline">${issue.evidence.map((record) => `<li class="timeline-item">
          <p class="eyebrow"><time datetime="${e(record.date)}">${e(date(record.date))}</time></p><p>${e(l(record.text))}</p>
          <p class="meta">${external(record.url, l(record.label))}</p>
        </li>`).join('')}</ul></section>
        <section><h2>${e(t('caseCause'))}</h2><p>${e(l(issue.causes))}</p></section>
        <section id="solutions"><h2>${e(t('caseSolutions'))}</h2><div class="details-grid">${issue.options.map((option) => solutionCard(ctx, option, leastCost)).join('')}</div>
        ${leastCost ? '' : `<p class="meta">${e(l(['सबसे कम खर्च वाला कारगर विकल्प तय करने के लिए स्थानीय लागत और असर की जाँच बाकी है।', 'Confirm local costs and expected results before choosing the lowest-cost fix.']))}</p>`}</section>
      </div>
      <aside class="side-panel">
        <div class="info-panel"><h2>${e(t('caseNext'))}</h2><p>${e(l(issue.next))}</p><h3>${e(t('caseOffice'))}</h3><p>${e(l(issue.office))}</p>
        <h3>${e(t('caseMeasure'))}</h3><p>${e(l(issue.measure))}</p></div>
        <div class="info-panel"><h2>${e(t('caseScope'))}</h2>
        <p>${issue.villages.length ? issue.villages.map((id) => `<a href="${url('villages/' + id)}">${e(l(model.villageById.get(id).name))}</a>`).join(' · ') : e(t('caseAll'))}</p>
        ${action(url('budget'), t('viewBudget'), 'outline')}</div>
        <div class="info-panel"><h2>${e(l(['इस मुद्दे का नया अवलोकन है?', 'Seen something new about this issue?']))}</h2>
        <p>${e(l(['जगह, तारीख और अपना अवलोकन भेजें। फ़ोन की क्लिप या फ़ोटो का लिंक जोड़ सकते हैं।', 'Send the place, date, and what you saw. You can include a phone clip or photo link.']))}</p>
        ${action(reportUrl, l(['इस मुद्दे में जानकारी जोड़ें', 'Add a report to this issue']), 'primary')}</div>
      </aside>
    </div>
    ${roadReview(ctx, issue.roadComparison)}
    <section class="section">${sectionHead(t('caseFunds'))}${workTable(ctx, works)}
    ${works.length ? `<p class="meta">${e(l(['डैश वाली रकम के लिए दस्तावेज़ की पुष्टि बाकी है।', 'A dash means the amount still needs a verified record.']))}</p>` : ''}</section>
    ${issue.itinerary || issue.externalVideo || issue.video ? `<section class="section">${sectionHead(t('caseRoute'))}
    ${issue.itinerary ? `<p class="text-measure">${e(l(issue.itinerary))}</p>` : ''}
    ${issue.script ? `<details class="script-notes"><summary>${e(l(['निजी वीडियो के लिए स्क्रिप्ट', 'Script for a personal follow-up']))}</summary><p>${e(l(issue.script))}</p></details>` : ''}
    ${media(ctx, issue)}</section>` : ''}
    </div>` };
}

function budgetsChart(ctx, years) {
  const { l, t } = ctx;
  const figures = years.map((year) => ({ year, ...annualTotals(year) }));
  const maximum = Math.max(1, ...figures.flatMap((year) => [year.netReceiptsInr, year.netPaymentsInr]));
  return `<figure class="chart" aria-labelledby="budget-chart-title">
    <figcaption id="budget-chart-title">${e(l(['प्राप्ति और भुगतान', 'Receipts and payments']))}</figcaption>
    <div class="chart-legend"><span>${e(t('receipt'))}</span><span>${e(t('netPaid'))}</span></div>
    <div aria-hidden="true">${figures.map(({ year, netReceiptsInr, netPaymentsInr }) => `<div class="chart-row">
      <span>${e(year.label)}${year.partial ? '*' : ''}</span><div class="chart-tracks">
      <div class="chart-track"><span class="chart-bar" style="--value:${Math.max(0, netReceiptsInr / maximum * 100)}%"></span></div>
      <div class="chart-track"><span class="chart-bar" data-variant="spent" style="--value:${Math.max(0, netPaymentsInr / maximum * 100)}%"></span></div></div>
    </div>`).join('')}</div><p class="meta">${e(l(['* आंशिक वर्ष। सटीक राशि नीचे तालिका में है।', '* Partial year. Exact amounts are in the table below.']))}</p>
  </figure>`;
}

function budgetHistory(ctx) {
  const { t, l, date, file, model } = ctx;
  const { years, sources } = model.budget;
  const differenceYear = years.find((year) => year.id === '2025-2026');
  return `<section class="section" id="accounts">
    ${sectionHead(t('budgetHistory'), { description: l(['नई प्राप्ति, शुद्ध भुगतान और गणना किए गए शेष। अगले साल का शुरुआती शेष पहले से दर्ज राशि है।', 'New receipts, net payments, and calculated balances. Carryover appears as the following year’s opening balance.']) })}
    ${budgetsChart(ctx, years)}
    <div class="table-actions">${action(file('data/panchayat-accounts.csv'), t('download'), 'outline', ' download')}</div>
    <div class="table-wrap" tabindex="0" role="region" aria-label="${e(t('budgetHistory'))}"><table class="data-table">
      <thead><tr><th scope="col">${e(t('financialYear'))}</th><th scope="col">${e(t('opening'))}</th><th scope="col">${e(t('receipt'))}</th><th scope="col">${e(t('netPaid'))}</th><th scope="col">${e(t('publishedBalance'))}</th><th scope="col">${e(t('source'))}</th></tr></thead>
      <tbody>${years.map((year) => {
        const totals = annualTotals(year);
        return `<tr><th scope="row">${e(year.label)}${year.partial ? ` <small>${e(t('partial'))}</small>` : ''}</th>
        <td>${money(year.openingInr)}</td><td>${money(totals.netReceiptsInr)}${totals.netReceiptsInr === 0 ? ` <small>${e(t('verified'))}</small>` : ''}</td><td>${money(totals.netPaymentsInr)}</td>
        <td>${money(totals.closingInr)}</td><td>${statementLink(ctx, year)}<small>${e(date(year.reportDate))}</small></td></tr>`;
      }).join('')}</tbody>
    </table></div>
    <p class="flow-note">${e(l(['2025–26 की ब्लॉक और पंचायत रिपोर्ट में प्राप्ति की रकम अलग है। ऊपर पंचायत की मासिक रिपोर्ट के आँकड़े हैं। हस्ताक्षरित कैशबुक से मिलान बाकी है।', 'The FY 2025–26 block summary and Panchayat monthly statement show different receipts. The table uses the Panchayat statement. Reconciliation against the signed cashbook is pending.']))}
      ${external(sources.blockSummary, l(['ब्लॉक रिपोर्ट', 'Block report']))}${differenceYear ? ' · ' + statementLink(ctx, differenceYear) : ''}</p>
    <h3>${e(t('snapshots'))}</h3>
    <label class="filter-field js-only">${e(t('financialYear'))}<select data-year-select>
      ${[...years].reverse().map((year, index) => `<option value="${e(year.id)}"${index === 0 ? ' selected' : ''}>${e(year.label)}${year.partial ? ' · ' + e(t('partial')) : ''}</option>`).join('')}
    </select></label>
    <div class="archive-grid year-details">
      ${[...years].reverse().map((year) => `<article class="info-panel" data-year-detail="${e(year.id)}"><h4>${e(year.label)}</h4>
        <dl class="budget-lines"><div><dt>${e(t('opening'))}</dt><dd>${money(year.openingInr)}</dd></div>
        <div><dt>${e(l(['दर्ज प्राप्ति', 'Gross receipts']))}</dt><dd>${money(year.receiptsInr)}</dd></div>
        <div><dt>${e(l(['रद्द प्राप्ति', 'Receipt cancellations']))}</dt><dd>${money(year.receiptCancellationInr)}</dd></div>
        <div><dt>${e(l(['शुरुआती शेष में कटौती', 'Opening balance cancellation']))}</dt><dd>${money(year.openingCancellationInr)}</dd></div>
        <div><dt>${e(l(['दर्ज भुगतान', 'Gross payments']))}</dt><dd>${money(year.paymentsInr)}</dd></div>
        <div><dt>${e(l(['रद्द या अस्वीकृत भुगतान', 'Cancelled or rejected payments']))}</dt><dd>${money(year.paymentCancellationInr)}</dd></div></dl>
        <p class="meta">${e(t('dataDate'))} · ${e(date(year.reportDate))}${year.latestActivity ? ' · ' + e(l(['आखिरी गैर-शून्य गतिविधि', 'Latest nonzero activity'])) + ' ' + e(date(year.latestActivity)) : ''}</p>
        <p>${statementLink(ctx, year)}</p></article>`).join('')}
    </div>
  </section>`;
}

function grantHistory(ctx) {
  const { t, l, date, model } = ctx;
  const amount = (grant) => grant.openingInr + grant.receiptsInr - grant.paymentsInr;
  const { grantYears, sources, years } = model.budget;
  return `<section class="section" id="grants">
    ${sectionHead(t('grantHistory'), { description: l(['ये राशि ऊपर के पंचायत खातों का हिस्सा हैं। इन्हें कुल में दोबारा न जोड़ें। उपलब्ध राशि के लिए उद्देश्य, दायित्व और उस वर्ष की अनुमति देखें।', 'These grant balances are part of the Panchayat accounts above. Adding them again would double-count them. Availability depends on purpose, commitments, and spending authority for the year.']) })}
    <div class="table-wrap" tabindex="0" role="region" aria-label="${e(t('grantHistory'))}"><table class="data-table">
      <thead><tr><th scope="col">${e(t('financialYear'))}</th>
        ${[['बंधित प्राप्ति', 'Tied receipts'], ['बंधित भुगतान', 'Tied payments'], ['बंधित शेष', 'Tied balance'],
          ['अबन्धित प्राप्ति', 'Untied receipts'], ['अबन्धित भुगतान', 'Untied payments'], ['अबन्धित शेष', 'Untied balance']].map((label) => `<th scope="col">${e(l(label))}</th>`).join('')}
        <th scope="col">${e(t('source'))}</th></tr></thead>
      <tbody>${grantYears.map(({ yearId, asOf, url, tied, untied }) => {
        const year = years.find(({ id }) => id === yearId);
        const dataUrl = 'https://egramswaraj.gov.in/recExpVpNew.do?' + new URLSearchParams({
          finYear: yearId, schemeCode: '3287', stateCode: '5', districtCode: '51',
        });
        return `<tr><th scope="row">${e(year?.label ?? yearId)}${year?.partial ? `<small>${e(t('partial'))}</small>` : ''}</th>
        <td>${money(tied.receiptsInr)}</td><td>${money(tied.paymentsInr)}</td><td>${money(amount(tied))}</td>
        <td>${money(untied.receiptsInr)}</td><td>${money(untied.paymentsInr)}</td><td>${money(amount(untied))}</td>
        <td>${external(url, t('openReport'))}<small>${external(dataUrl, l(['ज़िले के आँकड़े · कोड 23772 खोजें', 'District data · find code 23772']))}</small><small>${e(date(asOf))}</small></td></tr>`;
      }).join('')}</tbody>
    </table></div>
    <p class="flow-note">${e(l(['16वें वित्त आयोग के मूल अनुदान का आधा हिस्सा जल प्रबंधन और/या स्वच्छता और ठोस कचरा प्रबंधन के लिए निर्धारित है। 15वें वित्त आयोग की बची राशि पर उसके नियम लागू हैं।', 'Half of the 16th Finance Commission basic grant is tied to water management and/or sanitation and solid waste. The 15th Finance Commission carryover follows its own rules.']))} ${external(sources.fc16 + '#page=5', l(['16वें वित्त आयोग के नियम', '16th Finance Commission grant rules']))} · ${external(sources.fc15, l(['15वें वित्त आयोग के नियम', '15th Finance Commission grant rules']))}</p>
  </section>`;
}

function planner(ctx) {
  const { t, l, model } = ctx;
  const { fundPools, sources } = model.budget;
  const pools = fundPools.map((pool) => ({ ...pool, available: poolAvailable(pool) })).filter((pool) => pool.available !== null);
  const options = model.content.issues.filter((issue) => issue.status !== 'monitoring')
    .flatMap((issue) => issue.options.map((option) => ({ issue, option })));
  const poolMode = l(['फंड का आधार', 'Funding basis']);
  const fieldKnown = l(['जानकारी बाकी', 'Cost pending']);
  return `<section class="section" id="planner">
    <div class="planner" data-planner>${sectionHead(t('planner'), {
      description: l(['रुपयों में बफ़र तय करें। देखें कि चुने हुए काम और उनका पहले साल का खर्च घटाने के बाद कितनी राशि बचती है।', 'Set a buffer in rupees. See what remains after the selected fixes and their first year of running costs.']),
    })}
    ${pools.length === 0 ? `<p class="notice">${e(l(['नए काम के लिए सत्यापित उपलब्ध राशि अभी दर्ज नहीं है। अपने अनुमान से उदाहरण आज़माएँ।', 'A verified fund balance for new works is still pending. Try an illustrative scenario using your own amounts.']))}</p>` : ''}
    <p class="flow-note">${e(l(['कामों की प्राथमिकता बदलने का प्रस्ताव रखने से पहले योजना में उस काम की पात्रता और मौजूदा देनदारियों के बाद बची राशि जाँचें। फिर ज़रूरी ग्राम सभा प्रस्ताव और स्वीकृति लें।', 'Before proposing a change in priorities, confirm that the scheme allows the work and check how much remains after existing commitments. Seek any required Gram Sabha resolution and approval.']))}
      ${external(sources.fc16 + '#page=7', l(['अनुदान उपयोग के नियम', 'Grant-use rules']))} · ${external(sources.act + '#page=48', l(['उत्तराखंड बजट स्वीकृति', 'Uttarakhand budget approval']))}</p>
    ${pools.length ? `<details class="planner-funds"><summary>${e(l(['सत्यापित फंड और आधिकारिक आरक्षित राशि', 'Verified funds and official reserves']))}</summary>
      <ul>${pools.map((pool) => `<li>${external(pool.url, l(pool.title))} · ${money(pool.available)} ${e(l(['नई योजना के लिए', 'for new planning']))}
        ${pool.reserveInr == null ? '' : ` · ${money(pool.reserveInr)} ${e(l(['आधिकारिक आरक्षित राशि', 'official reserve']))}`}</li>`).join('')}</ul>
      </details>` : ''}
    <noscript><p class="notice">${e(l(['गणना के लिए JavaScript ज़रूरी है। सालाना खाते नीचे पढ़े जा सकते हैं।', 'The calculator needs JavaScript. The annual accounts remain available below.']))}</p></noscript>
    <form class="planner-controls js-only" data-scenario aria-label="${e(t('planner'))}">
      <label class="filter-field">${e(poolMode)}<select name="pool">
      ${pools.map((pool) => `<option value="${e(pool.id)}" data-available="${pool.available}" data-tags="${e(pool.tags?.join(',') ?? '')}">${e(l(pool.title))} · ${money(pool.available)}</option>`).join('')}
      <option value="illustrative">${e(l(['उदाहरण के लिए अपनी राशि', 'Illustrative scenario']))}</option></select></label>
      <div data-illustrative><label class="filter-field">${e(l(['मान ली गई उपलब्ध राशि (₹)', 'Assumed available amount (₹)']))}<input name="available" inputmode="numeric"></label></div>
      <label class="filter-field">${e(l(['अतिरिक्त बफ़र (₹)', 'Additional buffer (₹)']))}<input name="buffer" inputmode="numeric" value="0"></label>
      <details class="planner-choices"><summary>${e(l(['मुद्दे से जुड़ा विकल्प चुनें', 'Choose an issue option']))}</summary><fieldset>
      <legend>${e(l(['पहले साल की लागत', 'First-year costs']))}</legend>
      ${options.map(({ issue, option }) => {
        const capital = option.capitalRangeInr?.at(-1) ?? option.capitalInr;
        const annual = option.annualRangeInr?.at(-1) ?? option.annualInr;
        const cost = firstYearCost(option);
        const total = cost === null ? fieldKnown : money(cost);
        return `<label class="choice-card"><input type="checkbox" name="option" value="${e(issue.id + ':' + option.id)}" data-capital="${e(capital)}" data-annual="${e(annual)}" data-fund-tags="${e(option.fundTags?.join(',') ?? '')}" data-estimate-kind="${e(option.estimateKind ?? '')}">
        <span><strong>${e(l(option.title))}</strong><small>${e(l(tags[issue.tag]))} · ${e(total)}</small>
        <small data-incompatible hidden>${e(l(['इस फंड के लिए पात्रता तय नहीं है।', 'Eligibility for this fund is unconfirmed.']))}</small></span></label>`;
      }).join('')}</fieldset></details>
      <details data-manual-proposal><summary>${e(l(['अपना प्रस्ताव जोड़ें', 'Add your own proposal']))}</summary>
        <fieldset><legend>${e(l(['उदाहरण का काम', 'Illustrative proposal']))}</legend>
        <label class="filter-field">${e(l(['प्रस्ताव का नाम', 'Proposal name']))}<input name="proposalTitle"></label>
        <label class="filter-field">${e(t('capital'))} (₹)<input name="proposalCapital" inputmode="numeric"></label>
        <label class="filter-field">${e(t('annual'))} (₹)<input name="proposalAnnual" inputmode="numeric"></label>
      </fieldset></details>
    </form>
    <div class="planner-results js-only">
      <h3>${e(l(['योजना का हिसाब', 'Scenario result']))}</h3>
      <div><span>${e(l(['चुने कामों का पहले साल का खर्च', 'First-year cost of selected works']))}</span><strong class="result-value" data-scenario-cost>—</strong></div>
      <div><span>${e(l(['बफ़र और काम के बाद शेष', 'Remaining after buffer and works']))}</span><strong class="result-value" data-scenario-remaining>—</strong></div>
      <p data-scenario-status aria-live="polite"></p>
      <p class="meta">${e(l(['यह हिसाब आपके ब्राउज़र में रहता है और सरकारी खातों में कोई बदलाव नहीं करता।', 'The scenario stays in your browser. It leaves the published accounts unchanged.']))}</p>
    </div></div>
  </section>`;
}

function financialYearLabel(id) {
  const [start, end] = id.split('-');
  return start + '–' + end.slice(-2);
}

function termView(ctx) {
  const { l, t, model } = ctx;
  const { term, years, sources } = model.budget;
  const first = Number(term.firstFinancialYear.slice(0, 4));
  const last = Number(term.endFinancialYear.slice(0, 4));
  return `<section class="section" id="term">
    ${sectionHead(l(['निर्वाचित कार्यकाल और वित्तीय वर्ष', 'Elected term and financial years']), { description: l(['पंचायत का निर्वाचित कार्यकाल पाँच साल का होता है। बजट हर अप्रैल से मार्च के वित्तीय वर्ष के लिए बनता है। पहले और आखिरी वित्तीय वर्ष का कुछ भाग दूसरे कार्यकाल में पड़ सकता है।', 'The elected term lasts five years. Budgets cover April to March. The first and last fiscal years shown may overlap another term.']) })}
    <div class="archive-grid term-grid">${Array.from({ length: last - first + 1 }, (_, index) => {
      const start = first + index;
      const id = start + '-' + (start + 1);
      const year = years.find((item) => item.id === id);
      return `<article class="info-panel"><h3>${e(financialYearLabel(id))}</h3><p>
      ${year ? `<a href="?year=${id}#accounts">${e(year.partial ? l(['आंशिक खाता देखें', 'View partial account']) : l(['खाता देखें', 'View account']))}</a>` :
        e(l(['आवंटन रिकॉर्ड उपलब्ध होना बाकी', 'Allocation record pending']))}</p></article>`;
    }).join('')}</div>
    <p class="meta">${e(l(['कार्यकाल की शुरुआत की आधिकारिक पहली बैठक की तारीख की पुष्टि बाकी है।', 'The official first-meeting date for the term still needs confirmation.']))} ${external(sources.act, l(['पंचायती राज अधिनियम', 'Panchayati Raj Act']))}</p>
  </section>`;
}

export function budgetPage(ctx) {
  const { t, l, date, model } = ctx;
  const { years, sources } = model.budget;
  const latest = years.at(-1);
  const completed = years.filter(({ partial }) => !partial).slice(-5);
  const historical = historicalTotals(completed);
  const description = l(['पंचायत की दर्ज प्राप्ति और भुगतान मूल दस्तावेज़ों के साथ देखें। नए कामों की प्राथमिकता अपने अनुमान से परखें।', 'See the Panchayat’s recorded receipts and payments with their source documents. Try your own assumptions when comparing proposed work.']);
  return { title: t('budget'), description, body: `<div class="container budget-page">
    ${heading(ctx, t('budget'), { label: l(['गंगापुर कबड़वाल · 23772', 'Gangapur Kabdwal · 23772']), description })}
    <section class="section budget-summary-grid">
      <article class="budget-preview"><p class="eyebrow">${e(t('annualSnapshot'))}</p><h2>${e(latest.label)} · ${e(t('partial'))}</h2>
        ${displayStats(ctx, latest)}<p class="meta">${e(t('dataDate'))} · ${e(date(latest.reportDate))}</p>
        <p>${e(t('spendingUnknown'))}</p>${statementLink(ctx, latest)}</article>
      <article class="wide-panel budget-summary"><div><p class="eyebrow">${e([completed[0]?.label, completed.at(-1)?.label].filter(Boolean).join(l([' से ', ' to '])))}</p>
        <h2>${e(l(['पिछले पूरे वित्तीय वर्ष', 'Recent completed financial years']))}</h2>
        <div class="data-grid"><div class="stat"><span>${e(t('receipt'))}</span><strong>${money(historical.netReceiptsInr)}</strong></div>
        <div class="stat"><span>${e(t('netPaid'))}</span><strong>${money(historical.netPaymentsInr)}</strong></div></div>
        <p class="meta">${e(l(['योग में हर वित्तीय वर्ष की शुद्ध प्राप्ति और शुद्ध भुगतान जुड़े हैं।', 'Totals add each year’s net receipts and net payments.']))} <a href="#accounts">${e(l(['मूल वार्षिक विवरण देखें', 'View annual source statements']))}</a></p></div>
        <div class="budget-jumps">${action('#works', t('workLedger'), 'primary')}${action('#planner', t('planner'), 'outline')}</div>
      </article>
    </section>
    <section class="section" id="works">${sectionHead(t('workLedger'), { description: l(['हर दर्ज रकम के साथ उसका स्रोत देखें। किसी काम का भुगतान दर्ज करने के लिए उस काम का वाउचर या भुगतान रिकॉर्ड चाहिए।', 'Each published amount has a source beside it. Project spending requires a payment record or voucher for that project.']) })}
      ${workTable(ctx, model.content.works, { issues: true })}<p class="meta">${e(t('repeated'))} ${e(l(['डैश वाली रकम के लिए दस्तावेज़ की पुष्टि बाकी है।', 'A dash means the amount still needs a verified record.']))}</p>
    </section>
    ${budgetHistory(ctx)}${grantHistory(ctx)}${planner(ctx)}${termView(ctx)}
    <p class="footnotes">${external(sources.portal, 'eGramSwaraj')} · ${external(sources.audit, 'AuditOnline')}</p>
  </div>` };
}

export function commitmentsPage(ctx) {
  const { t, l, date, url, model } = ctx;
  const description = l(['किसने क्या कहा, किस विभाग ने क्या किया, और कहाँ अगला प्रमाण चाहिए।', 'Who said what, what work followed, and where the next record is needed.']);
  return { title: t('commitments'), description, body: `<div class="container">
    ${heading(ctx, t('commitments'), { description })}
    <section class="section wide-panel"><div><h2>${e(t('workbook'))}</h2>
      <p>${e(l(['हर उम्मीदवार से काम, फंड, बफ़र, समयसीमा और प्रमाण पर समान सवाल पूछें।', 'Ask each candidate the same questions about the work, funding, reserve, timeline, and proof.']))}</p></div>
      ${action(url('worksheet'), t('worksheet'), 'primary')}</section>
    <div class="content-grid section">
      <section>${sectionHead(t('timeline'))}
      <ul class="timeline">${[...model.content.commitments].sort((a, b) => b.date.localeCompare(a.date)).map((entry) => `<li class="timeline-item" id="${e(entry.id)}">
        <p class="eyebrow"><time datetime="${e(entry.date)}">${e(date(entry.date))}</time> · ${e(l(stages[entry.stage] ?? entry.stage))}</p>
        <h3>${e(l(entry.title))}</h3><p class="meta">${e(l(entry.person))} · ${e(l(entry.role))}</p><p>${e(l(entry.summary))}</p>
        <p>${external(entry.url, t('source'))}</p></li>`).join('')}</ul></section>
      <aside class="side-panel info-panel"><h2>${e(t('terms'))}</h2>
      <dl class="terms">
        <div><dt>${e(l(['ग्राम प्रधान · 2025 चुनाव', 'Gram Pradhan · 2025 election']))}</dt><dd>${e(l(['ललित मोहन सनवाल', 'Lalit Mohan Sanwal']))} · ${external(ELECTIONS, t('source'))}</dd></div>
        <div><dt>${e(l(['लालकुआँ विधानसभा', 'Lalkuan Assembly']))}</dt><dd>${e(l(['डॉ. मोहन सिंह बिष्ट (2022), नवीन चंद्र दुम्का (2017), हरीश चंद्र दुर्गापाल (2012)', 'Dr. Mohan Singh Bisht (2022), Nawin Chandra Dumka (2017), Harish Chandra Durgapal (2012)']))}</dd></div>
        <div><dt>${e(l(['नैनीताल–ऊधम सिंह नगर लोकसभा · 2024', 'Nainital–Udham Singh Nagar Lok Sabha · 2024']))}</dt><dd>${e(l(['अजय भट्ट', 'Ajay Bhatt']))} · ${external('https://sansad.in/ls/members', t('source'))}</dd></div>
      </dl><p>${external(ELECTION_AREAS, l(['निर्वाचन क्षेत्र का रिकॉर्ड', 'Constituency record']))} · ${external('https://cm.uk.gov.in/legislative/', l(['विधायक सूची', 'MLA directory']))}</p></aside>
    </div></div>` };
}

export function communityPage(ctx) {
  const { t, l, date, model } = ctx;
  const description = l(['स्थानीय लोगों और संस्थाओं के दस्तावेज़ वाले कामों का साझा रिकॉर्ड।', 'A shared record of documented work by local people and organizations.']);
  const actions = model.content.contributions;
  const counts = new Map();
  for (const entry of actions) {
    for (const actor of new Set(entry.actors)) counts.set(actor, (counts.get(actor) ?? 0) + 1);
  }
  const ranking = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], ctx.lang));
  let rank = 0;
  let previous = null;
  return { title: t('community'), description, body: `<div class="container">
    ${heading(ctx, t('community'), { description })}
    <div class="content-grid section">
      <section>${sectionHead(l(['दर्ज योगदान', 'Documented contributions']))}
      <div class="timeline">${actions.map((entry) => `<article class="timeline-item" id="${e(entry.id)}">
        <p class="eyebrow"><time datetime="${e(entry.date)}">${e(date(entry.date))}</time></p>
        <h3>${e(l(entry.title))}</h3><p>${e(l(entry.summary))}</p><p class="meta">${e(entry.actors.join(' · '))}</p>
        <p>${external(entry.url, t('source'))}</p></article>`).join('')}</div></section>
      <aside class="side-panel info-panel"><h2>${e(l(['योगदान सूची', 'Contribution leaderboard']))}</h2>
      <p>${e(l(['एक अलग, दर्ज काम का एक अंक। साझा काम का श्रेय सभी नामित सहयोगियों को मिलता है। समान अंक पर समान स्थान मिलता है।', 'Each documented action counts once. Named collaborators share credit. Equal counts share a rank.']))}</p>
      <ol class="leaderboard">${ranking.map(([name, points], index) => {
        if (points !== previous) rank = index + 1;
        previous = points;
        return `<li><span class="rank">${rank}</span><span>${e(name)}</span><strong>${points}</strong></li>`;
      }).join('')}</ol></aside>
    </div></div>` };
}

export function toursPage(ctx) {
  const { t, l, url, model } = ctx;
  const description = l(['निवासी किसी भी फ़ोन से शुरुआत कर सकते हैं। जाँच के लिए उपयोगी होने पर परियोजना संचालक अपने DJI Osmo 360 से नागरिक के तौर पर आगे का वीडियो बना सकते हैं।', 'Residents can start with any phone. When a closer look helps, the project lead can record a personal follow-up with their DJI Osmo 360.']);
  const issues = model.content.issues.filter((issue) => issue.itinerary || issue.video);
  return { title: t('tours'), description, body: `<div class="container">
    ${heading(ctx, t('tours'), { description })}
    <section class="section">
      <div class="table-actions">${action(url('report'), t('report'), 'primary')}</div>
      <div class="gallery">${issues.map((issue) => `<div>${media(ctx, issue)}
      ${issue.itinerary ? `<p>${e(l(issue.itinerary))}</p>` : ''}<p><a href="${url('issues/' + issue.id)}">${e(t('readIssue'))}</a></p></div>`).join('')}</div>
    </section></div>` };
}

export function worksheetPage(ctx) {
  const { t, l, model } = ctx;
  const description = l(['प्रत्येक उम्मीदवार या अधिकारी के लिए एक ही प्रश्न। तारीख, फंड, बफ़र और काम पूरा होने का प्रमाण दर्ज करें।', 'Use the same questions for every candidate or official. Record dates, funding, the reserve, and proof that the work is done.']);
  const headers = [
    ['मुद्दा', 'Issue'], ['क्या काम और किसके अधिकार में?', 'What work and whose responsibility?'],
    ['फंड और लागत', 'Funding and cost'], ['बफ़र और शेष', 'Buffer and remainder'],
    ['समयसीमा और प्रमाण', 'Deadline and evidence'],
  ];
  return { title: t('worksheet'), description, body: `<div class="container">
    ${heading(ctx, t('worksheet'), { description, parent: ['commitments', t('commitments')] })}
    <section class="section worksheet"><div class="table-actions"><button class="button button-primary js-only" type="button" data-print>${e(t('print'))}</button></div>
    <div class="worksheet-lines"><p>${e(l(['नाम और पद', 'Name and office']))} __________________________________</p>
    <p>${e(l(['बैठक की तारीख', 'Meeting date']))} _____________________</p></div>
    <div class="table-wrap" tabindex="0" role="region" aria-label="${e(t('worksheet'))}"><table class="worksheet-table">
      <thead><tr>${headers.map((label) => `<th scope="col">${e(l(label))}</th>`).join('')}</tr></thead>
      <tbody>${model.content.issues.map((issue) => `<tr><th scope="row">${e(l(issue.title))}</th><td></td><td></td><td></td><td></td></tr>`).join('')}</tbody>
    </table></div>
    <p class="flow-note">${e(l(['अगर काम पहले से स्वीकृत है, तो काम का नंबर, बाकी भुगतान, और आखिरी जाँच की तारीख लिखें।', 'If a work is already approved, record its work ID, unpaid amount, and last inspection date.']))}</p>
    </section></div>` };
}

export function aboutPage(ctx) {
  const { t, l, model, url } = ctx;
  const description = l(['इस परियोजना के स्रोत, संपादन और सुधार का तरीका।', 'How this project sources records and handles corrections.']);
  return { title: t('about'), description, body: `<div class="container">
    ${heading(ctx, t('about'), { description })}
    <div class="content-grid section">
    <div class="article-content">
      <section><h2>${e(l(['खुले सार्वजनिक रिकॉर्ड', 'Public evidence']))}</h2><p>${e(t('dataDisclaimer'))}</p>
        <p>${e(l(['संपादक प्रत्येक मुद्दे पर रिकॉर्ड की तारीख, प्रकाशक, काम की स्थिति और जाँच की ज़रूरत लिखता है। किसी काम के भुगतान और उसकी चलती सेवा की पुष्टि अलग प्रमाण से होती है।', 'Each issue records dates, sources, status, and checks still needed. Payments and working services require their own evidence.']))}</p></section>
      <section><h2>${e(l(['सुधार और निजी सुझाव', 'Corrections and private tips']))}</h2>
        <p>${e(l(['तारीख, जगह, अपना अवलोकन और कोई स्रोत समीक्षा के लिए भेजें।', 'Send the date, place, your observation, and any source for review.']))}</p>
        <p><a href="${url('report')}">${e(t('report'))}</a> · <a href="${url('review')}">${e(t('review'))}</a></p>
        ${model.contactEmail ? `<p>${e(l(['मुद्दे का लिंक, जगह, तारीख और संबंधित रिकॉर्ड भेजें।', 'Include the issue link, place, date, and relevant record.']))} ${external('mailto:' + model.contactEmail, model.contactEmail)}</p>` :
        ''}</section>
      <section><h2>${e(l(['तस्वीर का श्रेय', 'Photograph credit']))}</h2><p>
      ${external(photoCredit.source, l(photoCredit.title))} · ${e(photoCredit.author)} · ${external(photoCredit.license, 'CC BY-SA 4.0')}.
      ${e(l(['तस्वीर का आकार वेब के लिए बदला गया है।', 'The image was resized for the site.']))}</p></section>
      ${model.portfolio ? `<section><h2>${e(l(['इस परियोजना के पीछे', 'Behind this project']))}</h2>
      <p>${external(model.portfolio.url, l(model.portfolio.name))} · ${e(t('portfolio'))}</p></section>` : ''}
    </div>
    <aside class="side-panel info-panel"><h2>${e(t('sources'))}</h2><ul class="source-list">
      <li>${external(BOUNDARIES, t('villageMap'))}</li>
      <li>${external(model.budget.sources.portal, 'eGramSwaraj')}</li>
      <li>${external(model.budget.sources.audit, 'AuditOnline')}</li>
      <li>${external(ELECTIONS, l(['राज्य निर्वाचन आयोग', 'State Election Commission']))}</li>
    </ul></aside></div></div>` };
}
