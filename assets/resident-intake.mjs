import { analysisBrief, prepareReport } from './resident-report.mjs';

function values(form) {
  return Object.fromEntries(new FormData(form));
}

function copyOrSelect(field, text) {
  field.value = text;
  return navigator.clipboard?.writeText(text).then(() => true, () => false) ?? Promise.resolve(false);
}

export function setupReporter(form, lang) {
  const local = (hi, en) => lang === 'hi' ? hi : en;
  const panel = form.parentElement;
  const transport = panel.querySelector('form[data-report-transport]');
  const payload = transport?.querySelector('[data-report-payload]');
  const status = form.querySelector('[data-report-status]');
  const recap = form.querySelector('[data-report-recap]');
  const params = new URLSearchParams(location.search);
  const issueId = params.get('issue') ?? '';
  const topic = params.get('topic');
  const village = params.get('village');
  const { issueId: issueField, topic: topicField, village: villageField } = form.elements;
  for (const [field, value] of [[topicField, topic], [villageField, village]]) {
    if ([...field.options].some((option) => option.value === value)) field.value = value;
  }
  if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(issueId)) {
    issueField.value = issueId;
    const context = form.querySelector('[data-report-context]');
    context.textContent = local('यह रिपोर्ट पहले से दर्ज एक मुद्दे से जुड़ी है।', 'This report is linked to an existing issue.');
    context.hidden = false;
  }
  const languageSwitch = document.querySelector('[data-language-switch]');
  if (languageSwitch) {
    const destination = new URL(languageSwitch.href);
    for (const [name, value] of [['issue', issueField.value], ['topic', topicField.value], ['village', villageField.value]]) {
      if (value) destination.searchParams.set(name, value);
    }
    languageSwitch.href = destination.href;
  }

  function readReport() {
    const generated = prepareReport(values(form), lang);
    if (generated.errors.length) status.textContent = generated.errors.join(' ');
    return generated;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const { errors, text } = readReport();
    if (errors.length || !payload) return;
    payload.value = text;
    transport.submit();
    payload.value = '';
    status.textContent = local(
      'रिपोर्ट भेजने की पुष्टि Google Forms के नए टैब में देखें।',
      'Check the new Google Forms tab for confirmation.',
    );
  });
  form.querySelector('[data-copy-report]')?.addEventListener('click', async () => {
    if (!form.reportValidity()) return;
    const { errors, text } = readReport();
    if (errors.length) return;
    recap.hidden = false;
    const field = form.elements.reportRecap;
    const copied = await copyOrSelect(field, text);
    if (!copied) {
      field.focus();
      field.select();
    }
    status.textContent = copied
      ? local('सार कॉपी हुआ। अब वीडियो अपलोड फ़ॉर्म खोलें।', 'Summary copied. Open the video upload form next.')
      : local('चुने हुए सार को कॉपी करके वीडियो अपलोड फ़ॉर्म में चिपकाएँ।', 'Copy the selected summary and paste it into the video upload form.');
  });
}

export function setupReview(form, lang) {
  const status = form.querySelector('[data-review-status]');
  const output = form.querySelector('[data-review-output]');
  const copy = form.querySelector('[data-review-copy]');
  const field = form.elements.reviewBrief;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const generated = prepareReport(values(form), lang);
    if (generated.errors.length) {
      status.textContent = generated.errors.join(' ');
      return;
    }
    field.value = analysisBrief(generated.report, lang);
    output.hidden = false;
    copy.hidden = false;
    status.textContent = lang === 'hi' ? 'समीक्षा निर्देश तैयार हैं।' : 'Your review brief is ready.';
  });
  copy.addEventListener('click', async () => {
    const copied = await copyOrSelect(field, field.value);
    if (!copied) {
      field.focus();
      field.select();
    }
    status.textContent = lang === 'hi'
      ? (copied ? 'निर्देश कॉपी हुए।' : 'चुने हुए निर्देश कॉपी करें।')
      : (copied ? 'Brief copied.' : 'Copy the selected brief.');
  });
}
