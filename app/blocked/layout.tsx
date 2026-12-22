import Document from '~/app/Document'

export { baseMetadata as metadata, viewport } from '~/app/Document'

export default function BlockedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <Document>{children}</Document>
}
