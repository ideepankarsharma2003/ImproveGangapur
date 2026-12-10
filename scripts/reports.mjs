import { escape as e, tags } from './ui.mjs';

export function reportPage(ctx) {
  const { l, t, url, model } = ctx;
  const intake = model.reportIntake ?? {};
  const label = (hi, en) => e(l([hi, en]));
  const title = l(['मुद्दा भेजें', 'Report an issue']);
  const description = l([
    'गाँव में कोई समस्या दिखी? अपने फ़ोन से छोटा वीडियो या फ़ोटो लें, या जो देखा उसे लिखकर भेजें।',
    'Seen a local problem? Record a short clip or photo on your phone, or send a written observation.',
  ]);
  const villageOptions = model.content.villages
    .map((village) => `<option value="${e(village.id)}">${e(l(village.name))}</option>`)
    .join('');
  const topicOptions = Object.entries(tags)
    .map(([id, topic]) => `<option value="${e(id)}">${e(l(topic))}</option>`)
    .join('');
  const uploadUrl = intake.upload?.url;

  return {
    title,
    description,
    body: `<div class="container resident-report">
      <header class="page-head">
        <nav class="breadcrumbs" aria-label="${label('इस पृष्ठ का पथ', 'Page location')}"><a href="${e(url(''))}">${e(t('home'))}</a></nav>
        <p class="eyebrow">${label('गंगापुर कबड़वाल जन-पहल', 'Gangapur Kabdwal Civic Initiative')}</p>
        <h1>${e(title)}</h1>
        <p>${e(description)}</p>
      </header>
      <div class="content-grid section resident-layout">
        <article class="article-content">
          <section class="info-panel resident-intake" aria-labelledby="resident-intake-title">
            <h2 id="resident-intake-title">${label('आपने क्या देखा?', 'What did you see?')}</h2>
            <p>${label('रिपोर्ट निजी समीक्षा के लिए जाएगी। तारीख, जगह और जो दिख रहा है, वही लिखें।', 'Your report goes to private review. Include the date, place, and what you can see.')}</p>
            ${uploadUrl ? `<p><a href="#phone-upload">${label('फ़ोन से सीधे वीडियो अपलोड करें', 'Upload a video from your phone')}</a></p>` : ''}
            ${intake.post ? `<form class="planner-controls resident-form js-only" data-resident-form method="post">
              <input type="hidden" name="issueId">
              <p class="meta" data-report-context hidden></p>
              <div class="details-grid resident-fields">
                <label class="filter-field">${e(t('village'))}<select name="village" required>
                  <option value="">${label('गाँव चुनें', 'Choose a village')}</option>${villageOptions}
                  <option value="other">${label('अन्य या पता नहीं', 'Other or unsure')}</option>
                </select></label>
                <label class="filter-field">${e(t('topic'))}<select name="topic" required>
                  <option value="">${label('विषय चुनें', 'Choose a topic')}</option>${topicOptions}
                  <option value="other">${label('अन्य', 'Other')}</option>
                </select></label>
                <label class="filter-field">${label('कब देखा?', 'When did you see it?')}<input name="observedOn" type="date" required></label>
                <label class="filter-field">${label('जगह या पास की सार्वजनिक पहचान', 'Place or nearby public landmark')}
                  <input name="landmark" type="text" required maxlength="160" placeholder="${label('जैसे स्कूल के पास की सड़क', 'e.g. road by the school')}"></label>
              </div>
              <label class="filter-field">${label('क्या दिखाई दिया?', 'What was visible?')}
                <textarea name="observation" required maxlength="2400" rows="5" placeholder="${label('जैसे बारिश के बाद सड़क के किनारे पानी जमा था।', 'e.g. Water pooled along the lane after rain.')}"></textarea></label>
              <label class="filter-field">${label('वीडियो या फ़ोटो का लिंक (ज़रूरी नहीं)', 'Video or photo link (optional)')}
                <input name="mediaUrl" type="url" maxlength="1500" placeholder="https://…" aria-describedby="media-url-help"></label>
              <p id="media-url-help" class="meta">${label('ऐसा लिंक दें जिसे समीक्षक खोल सके। बिना लिंक के भी रिपोर्ट भेज सकते हैं।', 'Use a link the reviewer can open. A written report is enough to get started.')}</p>
              <details class="resident-source">
                <summary>${label('किसी पोस्ट, समूह या दस्तावेज़ का स्रोत जोड़ें', 'Add a post, group, or document as a source')}</summary>
                <div class="details-grid resident-fields">
                  <label class="filter-field">${label('स्रोत का नाम (ज़रूरी नहीं)', 'Source name (optional)')}
                    <input name="sourceName" type="text" maxlength="160" placeholder="Ganga River Circle"></label>
                  <label class="filter-field">${label('मूल स्रोत का लिंक (ज़रूरी नहीं)', 'Original source link (optional)')}
                    <input name="sourceUrl" type="url" maxlength="1500" placeholder="https://…"></label>
                </div>
              </details>
              <p class="meta">${label('लिखित रिपोर्ट या लिंक भेजने के लिए Google खाते की ज़रूरत नहीं है। पुष्टि के लिए Google Forms नए टैब में खुलेगा।', 'Text and link reports need no Google account. Google Forms opens in a new tab for confirmation.')}</p>
              <div class="table-actions">
                <button class="button button-primary" type="submit">${label('समीक्षा के लिए रिपोर्ट भेजें', 'Send report for review')}</button>
                ${uploadUrl ? `<button class="button button-outline" type="button" data-copy-report>${label('अपलोड के लिए रिपोर्ट कॉपी करें', 'Copy report for upload')}</button>` : ''}
              </div>
              <p class="meta" role="status" aria-live="polite" aria-atomic="true" data-report-status></p>
              <label class="filter-field" data-report-recap hidden>${label('अपलोड के लिए रिपोर्ट का सार', 'Report summary for upload')}
                <textarea name="reportRecap" rows="6" readonly></textarea></label>
            </form>
            <form data-report-transport method="post" action="${e(intake.post)}" target="_blank" rel="noopener noreferrer" hidden>
              <input type="hidden" name="${e(intake.entry)}" data-report-payload>
            </form>` : ''}
            ${intake.response ? `<p class="meta resident-direct"><a href="${e(intake.response)}" target="_blank" rel="noopener noreferrer">${label('सीधे Google Forms में रिपोर्ट भरें', 'Open the direct Google Form')}</a></p>` : ''}
          </section>
          ${uploadUrl ? `<section class="info-panel resident-upload" id="phone-upload" aria-labelledby="resident-upload-title">
            <h2 id="resident-upload-title">${label('फ़ोन से सीधे वीडियो अपलोड करें', 'Upload a video from your phone')}</h2>
            <p>${label('Google खाते में साइन इन करके एक वीडियो जोड़ें। सीमा', 'Sign in to Google to upload one video. Limit')} ${e(intake.upload.maxMegabytes)} MB. ${label('ऊपर रिपोर्ट भरी है तो उसका सार कॉपी करके अपलोड फ़ॉर्म में चिपका दें। बड़े वीडियो और फ़ोटो का लिंक ऊपर की रिपोर्ट में जोड़ें।', 'If you filled in the report above, copy its summary and paste it into the upload form. Add links to larger videos and photos in the report above.')}</p>
            <a class="button button-outline" href="${e(uploadUrl)}" target="_blank" rel="noopener noreferrer">${label('निजी फ़ाइल अपलोड फ़ॉर्म खोलें', 'Open the private file upload form')}</a>
          </section>` : ''}
        </article>
        <aside class="side-panel resident-guide">
          <h2>${label('फ़ोन से क्या दर्ज करें?', 'What should you capture?')}</h2>
          <ol class="resident-steps">
            <li>${label('सुरक्षित जगह से एक दूर का दृश्य और समस्या का एक पास का दृश्य लें।', 'From a safe spot, take one wide view and one close view of the problem.')}</li>
            <li>${label('तारीख, गाँव, और पास की सार्वजनिक पहचान लिखें।', 'Note the date, village, and a nearby public landmark.')}</li>
            <li>${label('निजी लोगों को अनुमति के बिना फ़िल्माने से बचें। बच्चों के चेहरे, नंबर प्लेट और निजी पते फ़्रेम से बाहर रखें।', 'Keep children’s faces, number plates, and private addresses out of frame. Ask permission before filming identifiable people.')}</li>
          </ol>
          <p>${label('शुरुआती रिपोर्ट के लिए साधारण फ़ोन काफ़ी है। स्थानीय पहल का संचालक ज़रूरत के अनुसार अपने DJI Osmo 360 से नागरिक के तौर पर आगे की जाँच दर्ज कर सकता है।', 'A regular phone is enough for the first report. The project lead may record a follow-up with their DJI Osmo 360 as a private citizen.')}</p>
          <p><a href="${e(url('tours'))}">${label('आगे की मैदानी रिपोर्ट देखें', 'See follow-up field reports')}</a></p>
        </aside>
      </div>
      <section class="section info-panel resident-review" aria-labelledby="resident-review-title">
        <h2 id="resident-review-title">${label('रिपोर्ट से समाधान तक', 'From report to possible fix')}</h2>
        <p>${label('स्थानीय समीक्षक रिपोर्ट और स्रोत जाँचते हैं। AI सुझावों की मदद से संभावित कारण, अलग-अलग समाधान और उनके खर्च की तुलना की जा सकती है। प्रकाशन से पहले संपादक तथ्यों और स्रोतों की जाँच करता है।', 'A local reviewer checks the report and its sources. AI can help compare possible causes, fixes, and costs. An editor checks the facts and citations before publication.')}</p>
        <p>${label('Ganga River Circle की किसी पोस्ट को स्रोत बनाना चाहें तो उसका मूल लिंक या तारीख दें। निजी समूह के अंश प्रकाशित करने से पहले अनुमति ली जाएगी।', 'To cite a post from Ganga River Circle, include its original link or date. Excerpts from a private group require permission before publication.')}</p>
        ${intake.communityUrl ? `<p><a href="${e(intake.communityUrl)}">Ganga River Circle</a></p>` : ''}
        <p><a href="${e(url('review'))}">${e(t('review'))}</a></p>
      </section>
    </div>`,
  };
}

export function reviewPage(ctx) {
  const { l, t, url, model } = ctx;
  const label = (hi, en) => e(l([hi, en]));
  const title = t('review');
  const description = l(['समीक्षा के लिए मंज़ूर और निजी जानकारी हटाए गए नोट्स से AI के लिए निर्देश बनाएँ।', 'Turn cleared, redacted evidence into a brief for AI-assisted review.']);
  return { title, description, body: `<div class="container resident-report"><header class="page-head">
    <nav class="breadcrumbs" aria-label="${label('इस पृष्ठ का पथ', 'Page location')}"><a href="${url('')}">${e(t('home'))}</a><span aria-hidden="true">/</span><a href="${url('report')}">${e(t('report'))}</a></nav>
    <h1>${e(title)}</h1><p>${e(description)}</p></header>
    <div class="content-grid section">
      <section class="info-panel resident-intake">
        <h2>${label('जाँच के लिए नोट्स', 'Notes for review')}</h2>
        <p>${label('निजी वीडियो, नाम, पते और समूह की पूरी चैट यहीं छोड़ें। यह फ़ॉर्म जानकारी कहीं भेजता या सहेजता नहीं है।', 'Use a redacted summary. This page keeps your inputs in the browser and leaves sending the brief to you.')}</p>
        <form class="planner-controls resident-form js-only" data-review-form>
          <div class="details-grid resident-fields">
            <label class="filter-field">${e(t('village'))}<select name="village" required><option value="">${label('गाँव चुनें', 'Choose a village')}</option>
              ${model.content.villages.map(({ id, name }) => `<option value="${e(id)}">${e(l(name))}</option>`).join('')}<option value="other">${label('अन्य', 'Other')}</option></select></label>
            <label class="filter-field">${e(t('topic'))}<select name="topic" required><option value="">${label('विषय चुनें', 'Choose a topic')}</option>
              ${Object.entries(tags).map(([id, topic]) => `<option value="${e(id)}">${e(l(topic))}</option>`).join('')}<option value="other">${label('अन्य', 'Other')}</option></select></label>
            <label class="filter-field">${label('अवलोकन की तारीख', 'Observation date')}<input name="observedOn" type="date" required></label>
            <label class="filter-field">${label('सार्वजनिक जगह', 'Public landmark')}<input name="landmark" type="text" required maxlength="160"></label>
          </div>
          <label class="filter-field">${label('अवलोकन या स्वीकृत स्रोत का सार', 'Observation or approved source excerpt')}<textarea name="observation" rows="5" maxlength="2400" required></textarea></label>
          <label class="filter-field">${label('स्रोत का नाम या सार्वजनिक रिकॉर्ड का नंबर', 'Source name or public record reference')}<input name="sourceName" type="text" maxlength="160"></label>
          <div class="table-actions"><button class="button button-primary" type="submit">${label('AI समीक्षा निर्देश बनाएँ', 'Build AI review brief')}</button></div>
          <p class="meta" role="status" data-review-status></p>
          <label class="filter-field" data-review-output hidden>${label('समीक्षा निर्देश', 'Review brief')}<textarea name="reviewBrief" rows="11" readonly></textarea></label>
          <button type="button" class="button button-outline" data-review-copy hidden>${label('निर्देश कॉपी करें', 'Copy brief')}</button>
        </form>
      </section>
      <aside class="side-panel info-panel"><h2>${label('प्रकाशन से पहले', 'Before publication')}</h2>
        <ol class="resident-steps">
          <li>${label('रिपोर्ट, तारीख और जगह मिलाएँ। डुप्लिकेट रिपोर्ट जोड़ें।', 'Corroborate the report, date, and location. Link duplicate observations.')}</li>
          <li>${label('संभावित कारण को स्थल जाँच और रिकॉर्ड से परखें। समान काम के लिए विकल्प और रखरखाव की लागत तुलना करें।', 'Check possible causes against the site and records. Compare options and maintenance costs on the same scope.')}</li>
          <li>${label('Ganga River Circle या किसी अन्य स्रोत से प्रकाशन के लिए मंज़ूर मूल लिंक या संदर्भ ही जोड़ें।', 'Add only approved original links or references from Ganga River Circle or other sources.')}</li>
        </ol>
        <p><a href="${url('issues/monsoon-waterlogging')}#road-options">${label('सड़क के विकल्पों का उदाहरण', 'Example road comparison')}</a></p></aside>
    </div></div>` };
}
