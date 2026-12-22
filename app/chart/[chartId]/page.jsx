import './../chart.css'
import ChartClient from './chart-client'

export const metadata = {
  title: 'Patient chart - MedSim Quest',
}

export default async function ChartPage({ params }) {
  const { chartId } = await params
  return <ChartClient chartId={chartId} />
}

