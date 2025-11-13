// src/app/api/users/login/route.js
import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';

import { openDB } from '@/app/lib/util';
import { createSession } from '@/app/lib/session';

export const config = {
  runtime: 'nodejs',
};

// fetch user from database by email
async function getUser(email) {
  try {
    const db = await openDB();
    const user = await db.get(`SELECT * FROM users WHERE email='${email}'`);
    return user;
  } catch (error) {
    console.error('Failed to fetch user:', error);
    return null;
  }
}

// login API endpoint (POST email+password to login)
export async function POST(request) {
  // TODO: redirect/cancel if the user IS already logged in
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Missing email or password' }, { status: 400 });
    }

    // Compare hashed passwords.
    const user = await getUser(email);
    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }
    const passwordsMatch = await bcrypt.compare(password, user.password);
    if (!passwordsMatch) {
      return NextResponse.json({error:'Invalid credentials'},{status:401});
    }

    // Set the user session (store encrypted userId JWT in cookie)
    await createSession(user.id);

    // Successful login: prepare the response.
    const response = NextResponse.json({ message: 'Login successful', userId: user.id });

    return response;

  } catch (error) {
    console.error('Error logging in user:', error);
    return NextResponse.json({ error: 'Failed to log in user' }, { status: 500 });
  }
}
