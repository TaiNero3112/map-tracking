import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Google Maps Navigation App',
  description: 'Interactive map with custom overlay and walking directions',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
