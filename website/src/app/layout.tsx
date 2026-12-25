import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import './globals.css'

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL
const title = 'Paras Vatika · 3D walkthrough'
const description = 'Walk through the Paras Vatika design: a Jain Derasar on a ship in a garden basin, for Moti Khakhar, Kutch.'

export const metadata: Metadata = {
  metadataBase: host ? new URL(`https://${host}`) : undefined,
  title,
  description,
  // A private link for the client.
  robots: { index: false, follow: false },
  openGraph: { title, description, type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#12302b',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      {/* The engine adds and removes classes on body; "loading" goes after its first frame. */}
      <body className="loading" suppressHydrationWarning>
        {children}
      </body>
    </html>
  )
}
