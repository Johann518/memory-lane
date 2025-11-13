import { NextResponse } from 'next/server'

import { verifySession, deleteSession } from '@/app/lib/session'

// logout API endpoint (deletes user session cookie if logged in)
export async function GET(request) {
  const userId = await verifySession()
  if (userId) {
    await deleteSession()
    return NextResponse.json({ message : 'Logout successful' })
  }
  else {
    return NextResponse.json(
      { error: 'User not logged in' },
      { status: 200 },
    )
  }
}
