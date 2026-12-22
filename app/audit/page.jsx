import AuditView from '../../components/AuditView'
import { auditRecords, caseAnchor, renderCaseText } from '../../lib/quantaray/audit'

// Reviewer-only answer key. It is intentionally not linked from the learner roster and it is
// intentionally never 3D: plain text, no three.js import, no model or texture asset.
export const metadata = {
  title: 'Quantaray answer-key audit - MedSim Quest',
  description:
    'Plain-text reviewer view of all 30 Quantaray general bacteriology scenarios: stem, four phases, every option, correct answer, rationale for each wrong option and the bacterial strain.',
}

// Static: the content is build-time data, so the audit page can never disagree with a running
// case payload and needs no server work per request.
export const dynamic = 'force-static'

export default function AuditPage() {
  const records = auditRecords().map(rec => {
    const text = renderCaseText(rec)
    return {
      n: rec.n,
      id: rec.id,
      title: rec.title,
      organism: rec.organism,
      anchor: caseAnchor(rec.n),
      text,
      // One lowercase haystack per case so the filter box matches anything visible on the page.
      haystack: [rec.title, rec.organism, rec.family, rec.stem, rec.locator, text].join(' ').toLowerCase(),
    }
  })

  return <AuditView records={records} />
}

