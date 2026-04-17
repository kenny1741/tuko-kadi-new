import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Tuko Kadi Tracker | We Are Counted. We Shall Vote.',
  description: 'Real-time youth voter registration tracker for Kenya 2026.',
  openGraph: {
    title: 'Tuko Kadi Tracker',
    description: 'Real-time youth voter registration tracker for Kenya 2026.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
