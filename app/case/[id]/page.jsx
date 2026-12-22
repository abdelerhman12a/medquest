import { notFound } from 'next/navigation'
import GameClient from '../../../components/GameClient'
import { getCase } from '../../../lib/cases'

// Per-case tab title. The roster's `title` is the neutral headline the player already sees
// on the roster ("A Five-Day-Old Who Stopped Feeding"), so no organism, diagnosis or outcome
// reaches the browser chrome before the case is closed. `organism`, `pearls` and `outcome`
// stay server-side in the case payload and are only revealed as the case is played.
// Unknown ids fall back to a neutral, case-less title instead of the shared site title.
export async function generateMetadata({ params }) {
  const { id } = await params
  const c = getCase(id)
  const title = c ? `${c.title} - MedSim Quest` : 'Case not found - MedSim Quest'
  return {
    title,
    description: c
      ? `${c.title}. ${c.section} clinical decision case on MedSim Quest: four stages, from patient assessment to treatment. Educational use only, synthetic case.`
      : undefined,
    openGraph: { title, type: 'article' },
  }
}

export default async function CasePage({ params }) {
  const { id } = await params
  // An id that resolves to no case is a 404, not an empty shell: without this the page used to
  // answer 200 and sit on "Loading case..." while the client fetch failed.
  if (!getCase(id)) notFound()
  return <GameClient caseId={id} />
}

