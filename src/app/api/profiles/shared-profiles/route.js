// app/api/profiles/shared-profiles/route.js
import { NextResponse } from 'next/server';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

// Opens the Database
async function openDb() {
  return open({
    filename: './lux.sqlite',
    driver: sqlite3.Database,
  });
}

// GET API Request
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');

  if (!userId) {
    return NextResponse.json({ error: 'Missing required userId' }, { status: 400 });
  }

  try {
    const db = await openDb();

    const sharedProfiles = await db.all(
        `SELECT p.id, p.name, p.image
         FROM profiles p
         JOIN shared_profiles sp ON p.id = sp.profile_id
        WHERE sp.shared_to_user_id = ?`,
        [userId]
      );

    return NextResponse.json({ profiles: sharedProfiles });
  } catch (error) {
    console.error('Error fetching shared profiles:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
