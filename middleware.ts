import { NextRequest, NextResponse } from 'next/server'
import { negotiateLocale } from '@/lib/locales'

export function middleware(request: NextRequest) {
  const locale = negotiateLocale(request.headers.get('accept-language'))
  return NextResponse.redirect(new URL(`/${locale}`, request.url))
}

export const config = {
  // Only run on the root path. Everything else (locale routes, /api,
  // /_next assets, files with an extension such as favicon.ico) must pass
  // through untouched — in particular the API route Task 11 adds under
  // /api would silently break if this matcher were broader.
  matcher: '/',
}
