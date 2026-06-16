import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'ScaleDock — One Dock, Infinite Solutions',
  description: 'The Agency Operating System for Indian Marketing Teams. Manage clients, approvals, reports, and team from one intelligent platform.',
  openGraph: {
    title: 'ScaleDock — One Dock, Infinite Solutions',
    description: 'Replace 7 scattered tools with one platform built for Indian agencies.',
    images: ['/og-image.png'],
  },
}

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
