// src/app/api/profiles/route.js
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

import { openDB, unauthorizedError } from '@/app/lib/util';
import { verifySession } from '@/app/lib/session';

export const runtime = 'nodejs';


export const config = {
  runtime: 'nodejs',
};

export async function POST(request) {
  try {
    // Authenticate and get userId from the cookie
    const userId = await verifySession() 
    if (!userId) {
      return unauthorizedError()
    }

    // Parse the incoming form data.
    const formData = await request.formData();
    const name = formData.get('name');
    const file = formData.get('file'); // This is a File object

    if (!name || !file) {
      return NextResponse.json({ error: 'Missing name or file' }, { status: 400 });
    }

    // Convert the File object to a buffer.
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Define the uploads directory inside the user's subfolder (public/uploads/users/{userId})
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'users', String(userId));
    // Create the directory if it doesn't exist.
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Generate a unique file name.
    const fileName = `profile-${Date.now()}-${file.name}`;
    const filePath = path.join(uploadsDir, fileName);

    // Save the file on the server.
    await fs.promises.writeFile(filePath, buffer);

    // Create a persistent URL for the uploaded file.
    const imageUrl = `/uploads/users/${userId}/${fileName}`;

    // Open the database connection.
    const db = await openDB();

    // Insert the new profile into the "profiles" table with the user_id.
    const result = await db.run(
      'INSERT INTO profiles (name, image, user_id) VALUES (?, ?, ?)',
      [name, imageUrl, userId]
    );
    
    // Retrieve the newly inserted profile.
    const newProfile = await db.get('SELECT * FROM profiles WHERE id = ?', result.lastID);
    
    return NextResponse.json(
      { message: 'Profile created successfully', profile: newProfile },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating profile:', error);
    return NextResponse.json({ error: 'Failed to create profile' }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const db = await openDB();
    // Get the userId from the query string (if provided)
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    let profiles;
    if (userId) {
      // authenticate
      // TODO: adjust logic for shared profiles (userId need not be creator's)
      const id = await verifySession();
      if (!id || id != userId) {
        console.log(`${id} UNAUTHORIZED PROFILE GET`);
        return unauthorizedError();
      }
      profiles = await db.all('SELECT * FROM profiles WHERE user_id = ?', userId);
    } else {
      // TODO: what is this for? who would ever have access to all profiles??
      profiles = await db.all('SELECT * FROM profiles');
    }
    return NextResponse.json({ profiles });
  } catch (error) {
    console.error('Error fetching profiles:', error);
    return NextResponse.json({ error: 'Failed to fetch profiles' }, { status: 500 });
  }
}
