# Improve Gangapur · गंगापुर कबड़वाल जन-पहल

A Hindi-first public record for the five villages in Gangapur Kabdwal Gram Panchayat. The site links local issues, possible fixes, expenditure evidence, and commitments.

## Run locally

Requires Node 22 or later and Python 3 for the preview server.

1. Run `npm run build`.
2. Run `npm run check`.
3. Run `npm run preview` and visit `http://127.0.0.1:4173/`.

The build has no npm dependencies. GitHub Pages publishes the generated `dist` directory through the workflow in `.github/workflows/pages.yml`.

## Maintain the public records

- `data/content.json` holds bilingual village profiles, issue cases, source links, works, commitments, and community contributions. Keep work IDs stable across sources so shared packages appear once. Every work amount needs a matching entry in `moneySources` with the direct document URL, bilingual source label, and scope. Use the sanction order for an approval and a payment voucher or official work ledger for an actual payment. Use `reportedCostInr` for press figures. Leave unknown amounts unset. Every estimate with a number needs a direct source and an estimate classification.
- `data/budget.json` contains official monthly-statement snapshots and 15th Finance Commission balances. The grant snapshots overlap the main account. Compare each new snapshot with the signed cashbook where available and preserve opening adjustments and cancelled payments. Mark incomplete reporting periods as partial.
- Add a fund to `fundPools` only when its current balance, eligible uses, earmarks, reserves, and outstanding commitments have been checked. Record the official `url`, bilingual `title`, eligible issue `tags`, `balanceInr`, `commitmentInr`, `earmarkInr`, and `verified: true`. Record an official reserve as `reserveInr` and exclude it from `earmarkInr`. Use `authorityInr` for a documented lower spending ceiling after commitments, earmarks, and reserve. Ledger balances alone belong in the account table.
- The resident report page sends text and links to the project owner’s private Google Forms Responses tab. Its separate video form takes one clip up to 10 MB after Google sign-in. Keep both Forms’ public response summaries off. Keep raw footage, private submissions, and private records out of the public repository.
- Review the resident's clip or notes and verify the public landmark and date. When a personal DJI Osmo 360 follow-up can show something useful, add its reviewed YouTube video with `video.id` and bilingual `video.transcript` to the issue. Residents can start the process with an ordinary phone or a written observation.
- The review page turns redacted notes into an AI brief locally. Verify hypotheses, costing inputs, and citations before publishing. For Ganga River Circle exports, read the export privately and extract only cleared observations. Cite the original post URL when it is public or cleared for citation. If the record is private, cite an editor-approved public summary with its date and source description. Set `reportIntake.communityUrl` in `data/site.json` when the group link is available.

## Sources and artwork

Source links appear beside records on the site. The cover photograph is [Chhota Kailash from Haldwani](https://commons.wikimedia.org/wiki/File:Chhota_Kailash_through_morning_mists_from_Haldwani,_Nainital_region._Haldwani.jpg) by Quasarnasa, resized and re-encoded for the web under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Fraunces, Noto Sans Devanagari, and Noto Serif Devanagari are distributed under their included SIL Open Font Licenses. The portfolio credit uses the owner and URL in `data/site.json`.
