// src/app/api/profiles/[id]/route.js
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

import { openDB, unauthorizedError } from '@/app/lib/util';
import { verifySession } from '@/app/lib/session';

export const config = {
  runtime: 'nodejs',
};

export async function DELETE(request, { params }) {
  const { id } = params; // Get the profile id from the URL

  console.log("Received DELETE request for profile id:", id);

  // Retrieve the userId from the cookie
  const userId = await verifySession(); 
  if (!userId) {
    return unauthorizedError();
  }

  try {
    const db = await openDB();

    // Retrieve the profile to get its image file path and associated user
    const profile = await db.get('SELECT * FROM profiles WHERE id = ?', id);
    console.log("Fetched profile from DB:", profile);
    if (!profile) {
      console.error(`Profile with id ${id} not found`);
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // Check that the profile belongs to the authenticated user.
    if (parseInt(profile.user_id, 10) !== userId) {
      console.error(`User ${userId} is not authorized to delete profile ${id}`);
      return unauthorizedError();
    }

    // Delete the profile from the database.
    await db.run('DELETE FROM profiles WHERE id = ?', id);
    console.log(`Profile with id ${id} deleted from database.`);

    // Remove the image file from the server if it exists.
    // Assume profile.image is a URL like "/uploads/users/{userId}/filename.jpg"
    const imagePath = path.join(process.cwd(), 'public', profile.image);
    if (fs.existsSync(imagePath)) {
      await fs.promises.unlink(imagePath);
      console.log(`Image file ${imagePath} removed successfully.`);
    } else {
      console.log(`Image file ${imagePath} does not exist, skipping deletion.`);
    }

    return NextResponse.json({ message: 'Profile removed successfully' });
  } catch (error) {
    console.error('Error deleting profile:', error);
    return NextResponse.json({ error: 'Failed to delete profile' }, { status: 500 });
  }
}

export async function GET(request, context) {
  const { id } = await context.params;

  if (!id) {
    return NextResponse.json({ error: 'Missing profile ID' }, { status: 400 });
  }

  try {
    const db = await openDB();
    const profile = await db.get('SELECT name FROM profiles WHERE id = ?', id);
    console.log(`Fetched profile name for ID ${id}:`, profile?.name);

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    return NextResponse.json({ profile }, { status: 200 });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 });
  }
}
