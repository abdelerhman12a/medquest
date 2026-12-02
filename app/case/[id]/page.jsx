import GameClient from '../../../components/GameClient'

export default async function CasePage({ params }) {
  const { id } = await params
  return <GameClient caseId={id} />
}
