import { NextResponse } from 'next/server'
import { CASES, SECTIONS } from '../../../lib/cases'
import { publicCase } from '../../../lib/engine'

export async function GET() {
  return NextResponse.json({
    sections: SECTIONS,
    cases: CASES.map(c => {
      const p = publicCase(c)
      // FIX(i): /section/[sectionId] renders c.organism as the roster pill and c.family as
      // its caption, but publicCase() never projected either field, so every roster card
      // rendered an empty pill and an undefined caption. Add them here, per roster entry
      // only: publicCase itself stays organism-free so the single-case payload used by the
      // game screen still withholds the diagnosis until the case is solved.
      return { ...p, organism: c.organism, family: c.family, stages: undefined, stageCount: p.stages.length }
    }),
  })
}
