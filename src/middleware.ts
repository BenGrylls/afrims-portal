import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify, createRemoteJWKSet } from 'jose'

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  if (pathname.startsWith('/admin')) {
    if (process.env.ENFORCE_CF_ACCESS === 'true') {
      const token = req.headers.get('cf-access-jwt-assertion')
      if (!token) {
        return new NextResponse('Unauthorized: Zero Trust Gateway Required', { status: 403 })
      }
      try {
        const JWKS = createRemoteJWKSet(new URL(`${process.env.CF_ACCESS_TEAM_DOMAIN}/cdn-cgi/access/certs`))
        await jwtVerify(token, JWKS, { audience: process.env.CF_ACCESS_AUD_TAG })
      } catch {
        return new NextResponse('Forbidden: Invalid Zero Trust Assertion', { status: 403 })
      }
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}