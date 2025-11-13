// app/api/users/[id]/route.js
import { openDB } from '@/app/lib/util';
import { NextResponse } from 'next/server';

// fetch user's name by user ID
export async function GET(request, { params }) {
  const { id } = params;
  console.log("params:", params); // 👈 Should log { userId: '1' } or similar


  try {
    const db = await openDB();
    const user = await db.get('SELECT name FROM users WHERE id = ?', id);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ name: user.name }, { status: 200 });
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
