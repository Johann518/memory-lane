// app/api/profiles/share-email/route.js
import { NextResponse } from 'next/server';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

// Opens the database
async function openDb() {
  return open({
    filename: './lux.sqlite',
    driver: sqlite3.Database,
  });
}

// POST API request
export async function POST(request) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get('email');
  const profileId = searchParams.get('profileId');

  if (!email || !profileId) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  try {
    const db = await openDb();
    const lower_email = email.trim().toLowerCase();

    const user = await db.get(
      'SELECT id FROM users WHERE LOWER(email) = ?',
      [lower_email]
    );
    if (!user) {
      return NextResponse.json({ error: 'Email not found' }, { status: 404 });
    }

    await db.run(
      'INSERT OR IGNORE INTO shared_profiles (shared_to_user_id, profile_id) VALUES (?, ?)',
      [user.id, profileId]
    );

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}