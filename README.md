# Improve Gangapur · गंगापुर कबड़वाल जन-पहल

A Hindi-first public record for the five villages in Gangapur Kabdwal Gram Panchayat. The site links local issues, possible fixes, expenditure evidence, and commitments.

## Run locally

Requires Node 22 or later and Python 3 for the preview server.

1. Run `npm run build`.
2. Run `npm run check`.
3. Run `npm run preview` and visit `http://127.0.0.1:4173/`.

The build has no npm dependencies. GitHub Pages publishes the generated `dist` directory through the workflow in `.github/workflows/pages.yml`.

## Maintain the public records

- `data/content.json` holds bilingual village profiles, issue cases, source links, works, commitments, and community contributions. Keep work IDs stable across sources so that shared packages appear once. Retain the distinction between a published sanction, a report of project cost, and actual payments.
- `data/budget.json` contains official monthly-statement snapshots and 15th Finance Commission balances. The grant snapshots overlap the main account. Compare each new snapshot with the signed cashbook where available and preserve opening adjustments and cancelled payments. Mark incomplete reporting periods as partial.
- Add a fund to `fundPools` only when its current balance, eligible uses, earmarks, reserves, and outstanding commitments have been checked. Record the official `url`, bilingual `title`, eligible issue `tags`, `balanceInr`, `commitmentInr`, `earmarkInr`, and `verified: true`. Record an official reserve as `reserveInr` and exclude it from `earmarkInr`. Use `authorityInr` for a documented lower spending ceiling after commitments, earmarks, and reserve. Ledger balances alone belong in the account table.
- Add a reviewed YouTube video with `video.id` and bilingual `video.transcript` on the relevant issue. Keep raw footage, private submissions, and private records out of the public repository. The project inbox can be enabled with a dedicated address in `data/site.json`.

## Sources and artwork

Source links appear beside records on the site. The cover photograph is [Kathghariya, Haldwani](https://commons.wikimedia.org/wiki/File:Kathghariya,_Haldwani.jpg) by ArmouredCyborg, resized for the web under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Noto Sans Devanagari is distributed under its included SIL Open Font License.
