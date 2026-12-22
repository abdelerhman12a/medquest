# Stage 2: causal engine + validated case schema

Pure TypeScript engine in `src/engine/`, built to `build/engine/` (gitignored), plus two cases
ported onto the new schema. The legacy app (`lib/engine.js`, `lib/cases.js`, `/api/*`, the case
screens) is untouched and still runs: this stage adds a parallel engine, it does not swap the UI.

## Layout

| file | what it is |
| --- | --- |
| `src/engine/prng.ts` | mulberry32 + cyrb128 seed hash. The only randomness in the engine. |
| `src/engine/queue.ts` | event/modifier queue ordered by `(effectiveTick, id)`; modifier factors and tick-down. |
| `src/engine/log.ts` | append-only decision log: frozen entries, rewind appends, `assertAppendOnly` guard. |
| `src/engine/types.ts` | state, claim, case, snapshot, log types. No React/Three/DOM imports. |
| `src/engine/schema.ts` | Zod schema + `parseCase`. The single gate before anything reaches the engine. |
| `src/engine/engine.ts` | `createSession`, `applyDecision`, `takeSnapshot`, `rewindToCheckpoint`, `resolveOutcome`, `hashState`. |
| `src/engine/data/ehec.ts` | EHEC (STEC O157:H7) case ported from `ehec-hus`. |
| `src/engine/data/forearm-abscess.ts` | `S. aureus` forearm abscess ported from `staph-aureus-abscess`. |
| `tests/stage2.engine.test.mjs` | 21 tests: purity, schema rejection, determinism, queue order, rewind, log, provenance. |
| `scripts/build-engine.mjs` | `tsc -p tsconfig.engine.json` + ESM marker in `build/engine/`. |
| `scripts/demo-engine.mjs` | deterministic transcript of both cases, for eyeballing and for cross-process checks. |

## Commands

- `npm run build:engine` - typecheck + emit to `build/engine/`
- `npm run test:stage2` - build, then the 21 engine tests
- `npm run demo:engine` - print both playthroughs from seed `demo-seed`

## Determinism contract

1. Same `(caseId, seed, decision sequence)` gives the same clinical state hash, same log, same
   RNG trace. `hashState` covers vitals, labs, flags, tick, phase, modifiers and RNG position and
   deliberately excludes the log and snapshots, because those grow by design.
2. Ordering never depends on insertion order or wall clock: queue order is `(effectiveTick, id)`.
3. Rewind restores vitals, labs, flags, modifiers, tick, phase, RNG count and RNG trace from the
   checkpoint, and appends a `rewind` entry naming how many decisions were rolled back. It never
   deletes decisions: the log is the audit trail.
4. One RNG draw per decision keeps the stream position a function of decision count rather than of
   which events happened to be stochastic.

## Schema rules enforced by `parseCase`

- unique claim / phase / option / event ids within a case;
- exactly one preferred option per phase (authored teaching path) and a `preferredPath` that
  matches those options one for one;
- every option `claimIds` entry resolves to a claim in the same case;
- any `contested` claim, and any claim carrying `numericRiskPercent`, must set `reviewRequired`;
- `expectedOutcomeBandId` must name an existing band; event ids unique; vitals/labs keys are a
  closed set.

## Clinical guardrails in the ported cases

- The engine never emits a dose. `c-ehec-no-dose` and `c-sa-no-dose` record that omission on
  purpose; the learner-facing copy names no mg/mcg/mL figure (a test asserts this).
- No numeric probability reaches learner copy. The 12.9% HUS progression figure from the Stage 1
  draft survives only inside a `contested`, `reviewRequired` claim whose provenance says it is
  uncited, so it cannot be displayed as established teaching copy without review.
- Stochastic events draw inside a small authored band and are labelled illustrative; the vitals and
  labs surface is teaching scaffolding, not a physiological model, and each case's `unmodelled`
  list says so.

## Needs clinician review before any of this is shown to a learner

EHEC (`ehec-hus`):

1. `c-ehec-hus-incidence` - the ~12.9% progression figure has no verified citation. Either cite it
   or delete the number.
2. `c-ehec-antibiotics` - the antimicrobial / HUS association (direction and magnitude) is
   contested in the literature; wording must stay "may increase risk", never "causes".
3. `c-ehec-antimotility` - antimotility avoidance in bloody diarrhoea: guideline position, thin
   trial evidence.
4. `c-ehec-fluids` - "early IV fluids within the first 4 days" comes from observational pediatric
   data; the recommendation wording needs sign-off.
5. `c-ehec-monitoring` - how long to keep watching platelets and creatinine after an afebrile
   bloody diarrhoea is institution-dependent.
6. The `ev-day4-reassessment` modifier (0.9 multiplier on heart rate) is an authored teaching
   magnitude, not a measured effect size.

Forearm abscess (`staph-aureus-abscess`):

7. `c-sa-vancomycin` - "vancomycin is the drug of choice for MRSA" is textbook-level; current
   practice may prefer other agents, and dosing is explicitly out of scope.
8. `c-sa-mupirocin` - decolonization scope: whether it belongs in this case at all is a teaching
   decision.

## Known gaps (deliberately not done in this slice)

- The engine is not wired into the app. No route, screen or session store reads it yet; the old
  engine still serves `/api/case/*`. Stage 3 work.
- No persistence: sessions live in memory, snapshots are in-process only.
- No case loader from `lib/cases.js`: the two ported cases are hand-authored TS documents. The
  remaining nine cases would need the same treatment or a converter.
- Time is a decision tick, not clinical time; there is no clock, no shift handover, no ordering of
  orders.
- No defence-in-depth against a malicious case document beyond `parseCase`; no fuzzing.
- Nothing pushed, merged or deployed. Branch `feat/explore-engine` only, no remotes configured.

