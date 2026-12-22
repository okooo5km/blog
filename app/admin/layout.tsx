import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'

import Document from '~/app/Document'

import styles from './admin.module.css'
import { Sidebar } from './Sidebar'

export { baseMetadata as metadata, viewport } from '~/app/Document'
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await currentUser()
  if (!user || !user.publicMetadata.siteOwner) {
    redirect('/')
  }

  return (
    <Document>
      <div>
        <Sidebar />

        <main className="lg:pl-60">
          <div className={`route-content ${styles.content}`}>{children}</div>
        </main>
      </div>
    </Document>
  )
}
