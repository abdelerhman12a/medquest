import { NextResponse } from 'next/server'
import { CASES, SECTIONS } from '../../../lib/cases'
import { publicCase, perfectXp } from '../../../lib/engine'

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
      return {
        ...p,
        // hiddenOrganism cases (the Quantaray scenarios) must not show the answer on the
        // roster: the pill reads the family only, the caption withholds the organism, and
        // the reveal comes from /api/case/[id]/answer at case close.
        organism: c.hiddenOrganism ? null : c.organism,
        family: c.hiddenOrganism ? 'Clinical decision tree' : c.family,
        stages: undefined,
        stageCount: p.stages.length,
        // Perfect-run XP for this case, so the roster can print "best / possible" per card.
        maxXp: perfectXp(c),
      }
    }),
  })
}

