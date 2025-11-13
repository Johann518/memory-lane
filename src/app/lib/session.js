import 'server-only'
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation';

// secret key for JWT encryption (should reside ONLY on the prod server)
const secretKey = process.env.SESSION_SECRET;

// encryption object
const encodedKey = new TextEncoder().encode(secretKey);

// Generates encrypted JWT session token with user's ID as identifier.
export async function encrypt(userId) {
  return new SignJWT({ userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(encodedKey);
}

// Decrypts and returns userId from encrypted JWT session token. 
// Used to authenticate users on the backend.
export async function decrypt(session) {
  try {
    const { payload } = await jwtVerify(session, encodedKey, 
      { algorithms: ['HS256'] });
    return payload
  } catch (error) {
    console.log('Failed to verify session');
    return null;
  }
}

// Creates user session cookie with encrypted JWT as cookie content.
export async function createSession(userId) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  const session = await encrypt(userId)
  const cookieStore = await cookies()
 
  cookieStore.set('session', session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  })
}

// Deletes user session cookie (e.g. for logout).
export async function deleteSession() {
  const cookieStore = await cookies()
  cookieStore.delete('session')
}

// Returns userId from encrypted session cookie, if it exists.
export async function verifySession() {
  const cookie = (await cookies()).get('session')?.value;
  if (!cookie) {
    return null
  }
  const session = await decrypt(cookie)
 
  if (!session) {
    return null
  }

  return session.userId
}
