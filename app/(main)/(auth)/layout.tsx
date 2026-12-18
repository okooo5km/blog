import { type Metadata } from 'next'

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: true,
    googleBot: { index: false, follow: true },
  },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex justify-center px-4 py-10 sm:py-16">{children}</div>
  )
}
