import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { negotiateLocale } from '@/lib/locales'

export default async function RootPage() {
  const headerList = await headers()
  redirect(`/${negotiateLocale(headerList.get('accept-language'))}`)
}
