import { NextRequest, NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value
  const path = request.nextUrl.pathname

  if (path.startsWith('/(admin)') && !token) {
    return NextResponse.redirect(new URL('/(admin)/auth/login', request.url))
  }

  if (path.startsWith('/(client)') && !token) {
    return NextResponse.redirect(new URL('/(client)/auth/login', request.url))
  }

  if (path.startsWith('/(tester)') && !token) {
    return NextResponse.redirect(new URL('/(tester)/auth/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/(admin)/((?!auth).*)', '/(client)/((?!auth).*)', '/(tester)/((?!auth).*)'],
}
