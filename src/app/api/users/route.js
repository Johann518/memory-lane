// src/app/api/users/route.js
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcrypt';

import { openDB } from '@/app/lib/util';
import { BCRYPT_ROUNDS } from '@/config';
import { createSession } from '@/app/lib/session';

export const config = {
  runtime: 'nodejs',
};

// CREATE USER FUNCTION (POST with email, password, and name as payload)
export async function POST(request) {
  // TODO: maybe redirect/cancel if the user IS already logged in...
  try {
    // Parse the request JSON to get email and password, and name
    const { email, password, name } = await request.json();

    if (!email || !password || !name) {
      return NextResponse.json({ error: 'Missing email, password or name' }, { status: 400 });
    }

    // VALIDATE EMAIL SUFFIX IN BACKEND (FOR SCURITY PURPOSES)
    const allowedSuffixRegex = /\.(com|org|edu)$/i;
    if (!allowedSuffixRegex.test(email)) {
      return NextResponse.json(
        { error: 'Please use an email that ends in .com, .org, or .edu.' },
        { status: 400 }
      );
    }

    // Start up use of db
    const db = await openDB();

    /* CHECK IF EMAIL IS ALREADY IN USE */
    const existingUser = await db.get('SELECT * FROM users WHERE email = ?', email);
    if (existingUser) {
      return NextResponse.json({ error: 'Sorry, email is already in use.' }, { status: 409 });
    }
    // HASH password if continuing is valid.
    const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
    // INSERT the new user into the users table.
    const result = await db.run(
      'INSERT INTO users (email, password, name) VALUES (?, ?, ?)',
      [email, hashedPassword, name]
    );

    const newUserId = result.lastID;

    // Create a user-specific uploads folder, e.g., public/uploads/users/{userId}
    const userFolder = path.join(process.cwd(), 'public', 'uploads', 'users', String(newUserId));
    if (!fs.existsSync(userFolder)) {
      fs.mkdirSync(userFolder, { recursive: true });
    }

    // Create session (userId stored in JWT cookie)
    await createSession(newUserId);

    // Prepare the response
    const response = NextResponse.json(
      { message: 'User created successfully', userId: newUserId },
      { status: 201 }
    );

    return response;

  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}

/* GET USER INFORMATION FUNCTION */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
    }

    const db = await openDB();
    const user = await db.get('SELECT name FROM users WHERE id = ?', userId);
    console.log(`Fetched user name for ID ${userId}:`, user.name); // 👈 Should log { userId: '1' } or similar


    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ name: user.name }, { status: 200 });
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 });
  }
}

