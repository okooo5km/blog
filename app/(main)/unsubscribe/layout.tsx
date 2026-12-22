import { type Metadata } from 'next'

export const metadata: Metadata = {
  referrer: 'no-referrer',
  robots: {
    index: false,
    follow: true,
    googleBot: { index: false, follow: true },
  },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
