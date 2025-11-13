import { NextResponse } from 'next/server'
import { decrypt } from '@/app/lib/session'
import { cookies } from 'next/headers'
 
export default async function middleware(req) {
  const path = req.nextUrl.pathname
 
  // check authentication
  const cookie = (await cookies()).get('session')?.value
  const session = cookie ? await decrypt(cookie) : null
  const userId = session ? session.userId : null
 
  // redirect to /login if the user is not authenticated
  if (path.startsWith('/user') && !userId) {
    return NextResponse.redirect(new URL('/login', req.nextUrl))
  }

  if (path.startsWith('/user')) {
    // users can only access their own pages
    const str = path.split('/')[2]
    const id = Number(str)
    if (id == NaN || id != userId) {
      return NextResponse.redirect(new URL(`/user/${userId}`, req.nextUrl))
    }
  }
 
  // redirect to /user/[id] if the user is arleady authenticated and trying to
  // login
  if (path == '/login' && userId) {
    return NextResponse.redirect(new URL(`/user/${userId}`, req.nextUrl))
  }
 
  return NextResponse.next()
}
 
// Routes Middleware should not run on
export const config = {
  matcher: ['/login', '/user/:path*'],
}
