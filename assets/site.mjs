import { scenario } from './budget.mjs';
import { setupRoadLifecycle } from './road-lifecycle.mjs';
import { setupReporter, setupReview } from './resident-intake.mjs';

document.documentElement.classList.add('js');

const isHindi = document.documentElement.lang.toLowerCase().startsWith('hi');
const numberFormat = new Intl.NumberFormat('en-IN');
const currencyFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
});

function splitList(value = '') {
  return value.split(',').map(item => item.trim()).filter(Boolean);
}

function setText(element, value) {
  if (element && element.textContent !== value) element.textContent = value;
}

function setQuery(values) {
  const current = new URL(window.location.href);
  for (const [name, value] of Object.entries(values)) {
    if (value) current.searchParams.set(name, value);
    else current.searchParams.delete(name);
  }
  if (current.href !== window.location.href) history.replaceState(history.state, '', current);

  for (const link of document.querySelectorAll('a[data-language-switch]')) {
    const target = new URL(link.href);
    for (const [name, value] of Object.entries(values)) {
      if (value) target.searchParams.set(name, value);
      else target.searchParams.delete(name);
    }
    link.href = target.href;
  }
}

function selectValue(select, value) {
  if ([...select.options].some(option => option.value === value)) select.value = value;
}

function normalize(value) {
  return value.normalize('NFKC').toLowerCase().trim();
}

function setupIssueFilters(form) {
  const params = new URLSearchParams(window.location.search);
  const { q, village, topic, status } = form.elements;
  const selects = { village, topic, status };
  const cards = [...document.querySelectorAll('[data-issue-card]')].map(card => ({
    card,
    search: normalize(card.dataset.search ?? card.textContent),
    villages: splitList(card.dataset.villages),
  }));
  const counts = document.querySelectorAll('[data-filter-count]');
  const empty = document.querySelector('[data-filter-empty]');

  form.hidden = false;
  q.value = params.get('q') ?? '';
  for (const [name, select] of Object.entries(selects)) selectValue(select, params.get(name) ?? '');

  function update() {
    const terms = normalize(q.value).split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const { card, search, villages } of cards) {
      const matches = terms.every(term => search.includes(term))
        && (!village.value || villages.length === 0 || villages.includes(village.value))
        && (!topic.value || card.dataset.topic === topic.value)
        && (!status.value || card.dataset.status === status.value);
      card.hidden = !matches;
      if (matches) visible++;
    }

    for (const count of counts) {
      const suffix = visible === 1 && count.dataset.singular ? count.dataset.singular : count.dataset.suffix;
      setText(count, [numberFormat.format(visible), suffix].filter(Boolean).join(' '));
    }
    if (empty) empty.hidden = visible > 0;
    setQuery({ q: q.value.trim(), village: village.value, topic: topic.value, status: status.value });
  }

  form.addEventListener('input', update);
  form.addEventListener('submit', event => {
    event.preventDefault();
    update();
  });
  for (const button of document.querySelectorAll('[data-clear-filters]')) {
    button.addEventListener('click', event => {
      event.preventDefault();
      q.value = '';
      for (const select of Object.values(selects)) selectValue(select, '');
      update();
      q.focus();
    });
  }
  update();
}

function setupYearSelection(select) {
  const details = document.querySelectorAll('[data-year-detail]');
  const requested = new URLSearchParams(window.location.search).get('year');
  if (requested) selectValue(select, requested);

  function showYear() {
    for (const detail of details) detail.hidden = detail.dataset.yearDetail !== select.value;
  }

  select.addEventListener('change', () => {
    showYear();
    setQuery({ year: select.value });
  });
  showYear();
  if (requested) setQuery({ year: select.value });
}

function setupVideo(button) {
  const player = button.closest('[data-video]')?.querySelector('[data-player]');
  const id = button.dataset.videoButton;
  if (!player || !/^[\w-]{11}$/.test(id ?? '')) return;

  button.addEventListener('click', event => {
    event.preventDefault();
    const embed = new URL(`https://www.youtube-nocookie.com/embed/${id}`);
    embed.searchParams.set('autoplay', '1');
    if (button.dataset.videoLang) embed.searchParams.set('hl', button.dataset.videoLang);

    const iframe = document.createElement('iframe');
    iframe.src = embed.href;
    iframe.title = button.dataset.videoTitle || (isHindi ? '360° वीडियो' : '360° video');
    iframe.referrerPolicy = 'origin';
    iframe.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;

    player.replaceChildren(iframe);
    player.hidden = false;
    button.hidden = true;
    iframe.focus();
  }, { once: true });
}

function parseAmount(value) {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  const digits = trimmed.replace(/[०-९]/g, digit => String(digit.charCodeAt(0) - 0x0966));
  return /^\d+$/.test(digits) ? Number(digits) : NaN;
}

function readAmount(input) {
  return input?.validity.badInput ? NaN : parseAmount(input?.value);
}

function setupPlanner(root) {
  const form = root.querySelector('form[data-scenario]');
  if (!form) return;

  const { pool, available, buffer, proposalTitle, proposalCapital, proposalAnnual } = form.elements;
  const choices = [...form.querySelectorAll('input[type=checkbox][name=option]')].map(choice => ({
    choice,
    tags: splitList(choice.dataset.fundTags),
    initiallyDisabled: choice.disabled,
    incompatibleHint: choice.closest('label')?.querySelector('[data-incompatible]'),
    capitalInr: parseAmount(choice.dataset.capital),
    annualInr: parseAmount(choice.dataset.annual),
  }));
  const scenarioCost = root.querySelector('[data-scenario-cost]');
  const scenarioRemaining = root.querySelector('[data-scenario-remaining]');
  const scenarioStatus = root.querySelector('[data-scenario-status]');
  const statusMessages = isHindi ? {
    fit: 'इन विकल्पों के बाद तय बफ़र बचता है।',
    shortfall: 'तय बफ़र रखने के बाद इन विकल्पों के लिए पर्याप्त राशि नहीं है।',
    unknown: 'हिसाब के लिए उपलब्ध राशि और चुने हुए कामों की लागत चाहिए। सालाना खर्च शून्य हो तो 0 लिखें।',
    invalid: 'राशि पूरे, शून्य या उससे अधिक रुपयों में लिखें।',
  } : {
    fit: 'The selected fixes fit while keeping your buffer.',
    shortfall: 'There is a shortfall after keeping your buffer.',
    unknown: 'Enter the available amount and costs for the selected fixes. Use 0 when there is no annual cost.',
    invalid: 'Enter amounts in whole rupees, using zero or more.',
  };

  function update() {
    const illustrative = pool.value === 'illustrative';
    const selectedPool = pool.selectedOptions[0];
    const poolTags = splitList(selectedPool?.dataset.tags);
    const options = [];
    for (const { choice, tags, initiallyDisabled, incompatibleHint, capitalInr, annualInr } of choices) {
      const incompatible = !illustrative && (choice.dataset.estimateKind === 'benchmark'
        || !tags.some(tag => poolTags.includes(tag)));
      choice.disabled = initiallyDisabled || incompatible;
      if (incompatible) choice.checked = false;
      if (incompatibleHint) incompatibleHint.hidden = !incompatible;
      if (choice.checked && !choice.disabled) options.push({ capitalInr, annualInr });
    }

    for (const section of root.querySelectorAll('[data-illustrative], [data-manual-proposal]')) {
      section.hidden = !illustrative;
    }
    const manualCapitalInr = readAmount(proposalCapital);
    const manualAnnualInr = readAmount(proposalAnnual);
    if (illustrative && (proposalTitle?.value.trim() || manualCapitalInr !== undefined || manualAnnualInr !== undefined)) {
      options.push({ capitalInr: manualCapitalInr, annualInr: manualAnnualInr });
    }

    const result = scenario({
      availableInr: illustrative ? readAmount(available) : parseAmount(selectedPool?.dataset.available),
      bufferInr: readAmount(buffer),
      options,
    });
    setText(scenarioCost, result.costInr === null ? '—' : currencyFormat.format(result.costInr));
    setText(scenarioRemaining, result.remainderInr === null ? '—' : currencyFormat.format(result.remainderInr));
    setText(scenarioStatus, statusMessages[result.status]);
    if (scenarioStatus) scenarioStatus.dataset.state = result.status;
  }

  form.addEventListener('input', update);
  form.addEventListener('submit', event => {
    event.preventDefault();
    update();
  });
  update();
}

function setupMenu(button) {
  const header = button.closest('header');
  if (!header) return;

  function setOpen(open) {
    button.setAttribute('aria-expanded', String(open));
    if (open) header.dataset.menuOpen = 'true';
    else delete header.dataset.menuOpen;
  }

  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !header.hasAttribute('data-menu-open')) return;
    setOpen(false);
    button.focus();
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) setOpen(false);
  });
}

for (const form of document.querySelectorAll('form[data-issue-filter]')) setupIssueFilters(form);
for (const select of document.querySelectorAll('[data-year-select]')) setupYearSelection(select);
for (const button of document.querySelectorAll('[data-video-button]')) setupVideo(button);
for (const root of document.querySelectorAll('[data-planner]')) setupPlanner(root);
for (const form of document.querySelectorAll('[data-road-lifecycle]')) setupRoadLifecycle(form, document.documentElement.lang);
for (const form of document.querySelectorAll('[data-resident-form]')) setupReporter(form, document.documentElement.lang);
for (const form of document.querySelectorAll('[data-review-form]')) setupReview(form, document.documentElement.lang);
for (const button of document.querySelectorAll('[data-menu-toggle]')) setupMenu(button);
for (const button of document.querySelectorAll('[data-print]')) {
  button.addEventListener('click', () => window.print());
}
