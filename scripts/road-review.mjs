import { escape as e } from './ui.mjs';

function rupeeField(l, name, label) {
  return `<label class="filter-field"><span>${e(l(label))} (₹)</span>
    <input name="${name}" type="number" inputmode="numeric" min="0" step="1" required>
  </label>`;
}

function lifecycleOption(l, name, title) {
  return `<fieldset class="road-option">
    <legend>${e(l(title))}</legend>
    ${rupeeField(l, name + 'Initial', ['पहले साल निर्माण खर्च', 'Initial work'])}
    ${rupeeField(l, name + 'Annual', ['हर साल रखरखाव', 'Annual maintenance'])}
    ${rupeeField(l, name + 'Renewal', ['हर बड़े नवीनीकरण का खर्च', 'Cost per major renewal'])}
    <label class="filter-field"><span>${e(l(['हर कितने वर्ष में बड़ा नवीनीकरण', 'Years between major renewals']))}</span>
      <input name="${name}Every" type="number" inputmode="numeric" min="0" max="100" step="1" required>
    </label>
  </fieldset>`;
}

function lifecycle(l) {
  const heading = l(['25 साल की सड़क लागत की तुलना', 'Compare road costs over 25 years']);
  const first = l(['विकल्प A · मरम्मत या डामर', 'Option A · repair or asphalt']);
  const second = l(['विकल्प B · सीमेंट कंक्रीट और निकासी', 'Option B · cement concrete and drainage']);
  return `<section class="info-panel road-lifecycle js-only" aria-labelledby="road-lifecycle-title">
    <h3 id="road-lifecycle-title">${e(heading)}</h3>
    <p id="road-lifecycle-description">${e(l([
      'उदाहरण के लिए अपने अनुमान भरें। दोनों विकल्पों में एक ही खंड, चौड़ाई और निकासी का काम रखें। खाली खाने की जगह 0 वहाँ लिखें जहाँ कोई खर्च नहीं है। बड़ा नवीनीकरण नहीं हो तो उसका खर्च और अंतराल दोनों 0 लिखें। अनुमान वर्तमान कीमतों में रखें।',
      'Enter illustrative estimates for the same segment, width and drainage scope. Enter 0 for a cost you expect to avoid. Use 0 for both renewal fields if you assume no major renewal. Enter costs in today’s rupees.',
    ]))}</p>
    <form data-road-lifecycle aria-describedby="road-lifecycle-description">
      <div class="road-inputs">
        <label class="filter-field"><span>${e(l(['तुलना अवधि (वर्ष)', 'Comparison period (years)']))}</span>
          <input name="horizon" type="number" inputmode="numeric" min="1" max="60" step="1" value="25" required>
        </label>
        <label class="filter-field"><span>${e(l(['वर्तमान मूल्य की दर (%)', 'Real discount rate (%)']))}</span>
          <input name="discount" type="number" inputmode="decimal" min="0" max="30" step="0.1" value="5" required>
        </label>
      </div>
      <div class="road-inputs">${lifecycleOption(l, 'a', ['विकल्प A · मरम्मत या डामर', 'Option A · repair or asphalt'])}
        ${lifecycleOption(l, 'b', ['विकल्प B · सीमेंट कंक्रीट और निकासी', 'Option B · cement concrete and drainage'])}</div>
      <button type="submit" class="button button-primary">${e(l(['लागत तुलना करें', 'Compare costs']))}</button>
      <div class="road-results">
        <div><span>${e(first)}</span> <strong data-road-result-a>—</strong></div>
        <div><span>${e(second)}</span> <strong data-road-result-b>—</strong></div>
        <p role="status" data-road-status>${e(l(['तुलना के लिए दोनों विकल्पों की लागत भरें।', 'Enter the costs for both options to compare them.']))}</p>
      </div>
    </form>
  </section>`;
}

export function roadReview(ctx, comparison) {
  if (!comparison) return '';
  const { l } = ctx;
  const title = l(comparison.title);
  const criteria = [
    ['where', ['कहाँ उपयोगी', 'Where it fits']],
    ['upfront', ['पहले खर्च में क्या जोड़ें', 'Upfront cost items']],
    ['maintenance', ['रखरखाव', 'Maintenance']],
    ['limits', ['क्या जाँचें', 'Risks and limits']],
  ];
  return `<section class="section road-review" id="road-options" aria-labelledby="road-options-title">
    <div class="section-head">
      <h2 class="section-title" id="road-options-title">${e(title)}</h2>
      <p class="section-description">${e(l(comparison.summary))}</p>
    </div>
    <p class="notice" data-variant="caution">${e(l(comparison.verdict))}</p>
    <div class="table-wrap" tabindex="0" role="region" aria-labelledby="road-options-title">
      <table class="data-table road-comparison-data">
        <caption>${e(l(['एक ही सड़क खंड के लिए विकल्पों की तुलना', 'Compare the options for the same road segment']))}</caption>
        <thead><tr><th scope="col">${e(l(['विकल्प', 'Option']))}</th>
          ${criteria.map(([, label]) => `<th scope="col">${e(l(label))}</th>`).join('')}</tr></thead>
        <tbody>${comparison.options.map(option => `<tr><th scope="row">${e(l(option.title))}</th>
          ${criteria.map(([key]) => `<td>${e(l(option[key]))}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </div>
    <section class="road-review-steps">
      <h3>${e(l(['लागत की तुलना कैसे करें', 'How to compare costs']))}</h3>
      <ol>${comparison.steps.map(step => `<li>${e(l(step))}</li>`).join('')}</ol>
    </section>
    ${lifecycle(l)}
    <section class="road-review-sources">
      <h3>${e(l(['तकनीकी स्रोत और दरें', 'Technical references and rates']))}</h3>
      <ul class="source-list">${comparison.sources.map(source => `<li><a href="${e(source.url)}">${e(l(source.label))}</a></li>`).join('')}</ul>
    </section>
  </section>`;
}
