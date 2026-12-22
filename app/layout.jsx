import './globals.css'

export const metadata = {
  title: 'MedSim Quest - Microbiology Clinical Simulator',
  description: 'A 3D game-like medical simulation for microbiology clinical cases. Educational use only, synthetic cases.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

