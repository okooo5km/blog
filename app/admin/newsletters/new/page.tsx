import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'

import { Composer } from './Composer'
import { sendNewsletter } from './send'

export default function CreateNewsletterPage() {
  async function addNewsletter(formData: FormData) {
    'use server'
    const owner = await currentUser()
    if (!owner?.publicMetadata.siteOwner) throw new Error('无权发送邮件')
    const error = await sendNewsletter(formData)
    if (error) return error
    redirect('/admin/newsletters')
  }
  return <Composer addNewsletter={addNewsletter} />
}
