# /audit: reviewer answer-key view (text only)

`/audit` is a plain-text answer key for all 30 Quantaray general bacteriology scenarios. It exists
for review, not for play, so it deliberately shows the bacterial strain and the correct option on
every phase. The learner routes (`/case/<id>`) keep their leak scrubbing.

## What it shows, per scenario

- the stem (the authored vignette)
- the authored tree locator for that scenario in the printed decision-tree matrix
- all four phases, labelled assessment / investigations / diagnosis / treatment
- every option: three per phase, the correct one marked `A) CORRECT ANSWER`, the two others marked `incorrect`
- a rationale under every option (`why this is right:` / `why this is wrong:`), from the authored feedback
- the phase takeaway, the teaching pearls, and both outcomes (correct branch and wrong branch)
- the bacterial strain and family, plus the learner route `/case/quantaray-NN` and the authored id

## Where the content comes from

`lib/quantaray/part1.js` ... `part6.js` hold the authored specs. `lib/quantaray/index.js` exports:

- `QUANTARAY_CASES` (learner payload, scrubbed) - unchanged, used by `/case/<id>` and `/api/cases`
- `QUANTARAY_SPECS` (the authored specs, exported from the part files)
- `QUANTARAY_REVEALED_CASES` (`assemble(spec, { reveal: true })`, scrubber off) - only `/audit` reads this

`assemble(spec, opts)` takes an optional `{ reveal: true }`; with it, phases 1 and 2 are not run
through the leak scrubber. Nothing else about the assembled shape changes, so `/audit` cannot drift
from what the learner is served.

`lib/quantaray/audit.js` turns those records into plain text (`renderCaseText`, `renderAuditText`).
It has no JSX and no imports beyond the case data.

`app/audit/page.jsx` is a static server component: it builds the 30 text blocks and hands them to
`components/AuditView.jsx`, which is the only client code on the route (a filter box, an index of
anchor links, and one `<pre>` per case). No three.js, no drei, no canvas, no `.glb`.

## Checks

```sh
node --test tests/audit.content.test.mjs
```

The suite renders the same text the route renders and asserts:

1. exactly 30 cases, distinct ids / titles / authored ids, in authored order 1..30, matching
   `QUANTARAY_CASES` one for one
2. each case has a stem, a strain, a family, a locator, 2+ pearls, both outcomes, 4 phases in the
   engine's order, 3 options per phase, exactly one correct, and a rationale on every option
3. the generated page text carries 30 case blocks, 30 strain lines, 30 stems, 120 correct answers,
   120 correct rationales, 240 wrong-answer rationales, 120 takeaways, and no `undefined`
4. phases 3 and 4 are byte-identical to the learner payload, while phases 1 and 2 in the learner
   copy never name the genus; `auditQuantaray()` reports zero problems
5. the route files contain no 3D imports or model assets

## Shipping it

`/audit` is a new route, so it only appears on the public tunnel after the next production build and
restart of the app on port 3100 (`npm run build && npm start`, tunnel stays as is). Verify with:

```sh
curl -s http://127.0.0.1:3100/audit | grep -c "CORRECT ANSWER"   # expect 120
curl -s https://inputs-wrote-grant-promotions.trycloudflare.com/audit | grep -c "CORRECT ANSWER"
```

Do not announce the page until the public URL itself returns the content.

