// Zod schema for case documents. Validation is the gate: nothing reaches the engine or the
// case loader without passing `parseCase`, and the cross-field rules below are enforced there
// (unique ids, exactly one preferred option, resolvable claim references, review flags on
// contested copy, no unprovenanced numeric risk).
import { z } from 'zod'
import type { CaseDocument } from './types.js'

const VITAL_KEYS = ['hr', 'bpSys', 'bpDia', 'rr', 'temp', 'spo2'] as const
const LAB_KEYS = ['creatinine', 'platelets', 'hemoglobin'] as const

const vitalsSchema = z.strictObject({
  hr: z.number().finite().positive(),
  bpSys: z.number().finite().positive(),
  bpDia: z.number().finite().positive(),
  rr: z.number().finite().positive(),
  temp: z.number().finite().positive(),
  spo2: z.number().finite().min(0).max(100),
})

const labsSchema = z.strictObject({
  creatinine: z.number().finite().nonnegative(),
  platelets: z.number().finite().nonnegative(),
  hemoglobin: z.number().finite().nonnegative(),
})

const provenanceSchema = z.strictObject({
  id: z.string().min(1),
  kind: z.enum(['textbook', 'guideline', 'authored']),
  ref: z.string().min(1),
  note: z.string().min(1).optional(),
})

const claimSchema = z
  .strictObject({
    id: z.string().min(1),
    text: z.string().min(1),
    type: z.enum(['mechanism', 'risk', 'dose', 'recommendation', 'interpretation']),
    confidence: z.enum(['established', 'textbook-only', 'contested']),
    reviewRequired: z.boolean(),
    provenance: z.array(provenanceSchema).min(1),
    numericRiskPercent: z.number().finite().min(0).max(100).optional(),
  })
  .superRefine((claim, ctx) => {
    // A risk percentage is only allowed when the claim names the source that supports it
    // and a clinician has been asked to check it.
    if (claim.numericRiskPercent !== undefined) {
      if (claim.provenance.length === 0) {
        ctx.addIssue({
          code: 'custom',
          message: `claim ${claim.id}: numeric risk without provenance`,
        })
      }
      if (!claim.reviewRequired) {
        ctx.addIssue({
          code: 'custom',
          message: `claim ${claim.id}: numeric risk must be flagged reviewRequired`,
        })
      }
    }
    // Contested evidence must never be shipped as settled teaching.
    if (claim.confidence === 'contested' && !claim.reviewRequired) {
      ctx.addIssue({
        code: 'custom',
        message: `claim ${claim.id}: contested evidence must set reviewRequired`,
      })
    }
  })

const effectSchema = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('vital'), key: z.enum(VITAL_KEYS), delta: z.number().finite() }),
  z.strictObject({ kind: z.literal('lab'), key: z.enum(LAB_KEYS), delta: z.number().finite() }),
  z.strictObject({ kind: z.literal('flag'), name: z.string().min(1), value: z.boolean() }),
])

const modifierSchema = z.strictObject({
  id: z.string().min(1),
  label: z.string().min(1),
  appliesTo: z.enum(['vital', 'lab']),
  key: z.string().min(1),
  multiplier: z.number().finite().positive(),
  durationTicks: z.number().int().positive(),
  reviewRequired: z.boolean(),
  provenance: z.array(provenanceSchema).min(1),
})

const eventSchema = z.strictObject({
  id: z.string().min(1),
  effectiveTick: z.number().int().nonnegative(),
  label: z.string().min(1),
  effects: z.array(effectSchema).optional(),
  modifier: modifierSchema.optional(),
  stochastic: z
    .strictObject({
      key: z.enum([...VITAL_KEYS, ...LAB_KEYS] as const),
      min: z.number().finite(),
      max: z.number().finite(),
      illustrative: z.literal(true),
    })
    .refine(v => v.max >= v.min, { message: 'stochastic band: max < min' })
    .optional(),
  claimIds: z.array(z.string().min(1)).optional(),
})

const optionSchema = z.strictObject({
  id: z.string().min(1),
  label: z.string().min(1),
  preferred: z.boolean(),
  effects: z.array(effectSchema),
  claimIds: z.array(z.string().min(1)),
  feedback: z.string().min(1),
  reviewRequired: z.boolean(),
  // optional chart-safe copy; see DecisionOption.chartLabel
  chartLabel: z.string().min(1).optional(),
})

const phaseSchema = z.strictObject({
  id: z.string().min(1),
  kind: z.enum(['action', 'prediction', 'monitoring']),
  prompt: z.string().min(1),
  // optional chart-safe copy; see DecisionPhase.chartPrompt
  chartPrompt: z.string().min(1).optional(),
  options: z.array(optionSchema).min(2),
})

export const caseDocumentSchema = z
  .strictObject({
    schemaVersion: z.literal(1),
    id: z.string().min(1),
    title: z.string().min(1),
    organism: z.string().min(1),
    sectionId: z.string().min(1),
    vignette: z.string().min(1),
    sourceRefs: z.array(z.string().min(1)).min(1),
    patient: z
      .strictObject({
        name: z.string().min(1),
        ageYears: z.number().int().min(0).max(120),
        sex: z.enum(['male', 'female']),
        weightKg: z.number().finite().positive().optional(),
        allergies: z.string().min(1).optional(),
      })
      .optional(),
    contentStatus: z.enum(['book', 'guideline', 'draft']),
    initialState: z.strictObject({
      vitals: vitalsSchema,
      labs: labsSchema,
      flags: z.record(z.string(), z.boolean()),
    }),
    phases: z.array(phaseSchema).min(1),
    events: z.array(eventSchema),
    claims: z.array(claimSchema).min(1),
    preferredPath: z.strictObject({
      optionIds: z.array(z.string().min(1)).min(1),
      summary: z.string().min(1),
    }),
    outcomeBands: z.array(
      z.strictObject({ id: z.string().min(1), label: z.string().min(1), narrative: z.string().min(1) }),
    ).min(1),
    expectedOutcomeBandId: z.string().min(1),
    unmodelled: z.array(z.string().min(1)),
  })
  .superRefine((doc, ctx) => {
    const claimIds = new Set<string>()
    for (const c of doc.claims) {
      if (claimIds.has(c.id)) {
        ctx.addIssue({ code: 'custom', message: `duplicate claim id ${c.id}` })
      }
      claimIds.add(c.id)
    }

    const phaseIds = new Set<string>()
    for (const p of doc.phases) {
      if (phaseIds.has(p.id)) ctx.addIssue({ code: 'custom', message: `duplicate phase id ${p.id}` })
      phaseIds.add(p.id)

      const preferred = p.options.filter(o => o.preferred)
      if (preferred.length !== 1) {
        ctx.addIssue({
          code: 'custom',
          message: `phase ${p.id}: expected exactly one preferred option, found ${preferred.length}`,
        })
      }
      const optIds = new Set<string>()
      for (const o of p.options) {
        if (optIds.has(o.id)) ctx.addIssue({ code: 'custom', message: `phase ${p.id}: duplicate option id ${o.id}` })
        optIds.add(o.id)
        for (const ref of o.claimIds) {
          if (!claimIds.has(ref)) {
            ctx.addIssue({ code: 'custom', message: `phase ${p.id}/${o.id}: unknown claim id ${ref}` })
          }
        }
      }
    }

    const eventIds = new Set<string>()
    for (const e of doc.events) {
      if (eventIds.has(e.id)) ctx.addIssue({ code: 'custom', message: `duplicate event id ${e.id}` })
      eventIds.add(e.id)
      for (const ref of e.claimIds ?? []) {
        if (!claimIds.has(ref)) ctx.addIssue({ code: 'custom', message: `event ${e.id}: unknown claim id ${ref}` })
      }
    }

    if (!doc.outcomeBands.some(b => b.id === doc.expectedOutcomeBandId)) {
      ctx.addIssue({
        code: 'custom',
        message: `expectedOutcomeBandId ${doc.expectedOutcomeBandId} is not one of the outcome bands`,
      })
    }

    const authoredPath = doc.preferredPath.optionIds
    if (authoredPath.length !== doc.phases.length) {
      ctx.addIssue({
        code: 'custom',
        message: `preferredPath has ${authoredPath.length} steps for ${doc.phases.length} phases`,
      })
    }
    doc.phases.forEach((p, i) => {
      const step = authoredPath[i]
      if (step === undefined) return
      const opt = p.options.find(o => o.id === step)
      if (!opt) {
        ctx.addIssue({ code: 'custom', message: `preferredPath step ${i} (${step}) is not an option of phase ${p.id}` })
      } else if (!opt.preferred) {
        ctx.addIssue({ code: 'custom', message: `preferredPath step ${i} (${step}) is not marked preferred` })
      }
    })
  })

export type ParsedCase = z.infer<typeof caseDocumentSchema>

/**
 * Parse and validate a case document. Throws a ZodError with every issue listed, so a broken
 * case fails loudly at load time instead of rendering a half-blank screen at runtime.
 */
export function parseCase(input: unknown): CaseDocument {
  return caseDocumentSchema.parse(input) as CaseDocument
}

/** Non-throwing variant used by the loader to report a case as invalid rather than crash. */
export function safeParseCase(
  input: unknown,
): { ok: true; case: CaseDocument } | { ok: false; issues: string[] } {
  const res = caseDocumentSchema.safeParse(input)
  if (res.success) return { ok: true, case: res.data as CaseDocument }
  return {
    ok: false,
    issues: res.error.issues.map(i => `${i.path.join('.') || '(root)'}: ${i.message}`),
  }
}

