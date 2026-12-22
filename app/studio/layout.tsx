import Document from '~/app/Document'
export { viewport } from '~/app/Document'
import { type Metadata } from 'next'

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: true,
    googleBot: { index: false, follow: true },
  },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Document>{children}</Document>
}
