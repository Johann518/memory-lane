// src/app/api/album-images/route.js
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { cookies } from 'next/headers';
import sharp from 'sharp';

import { openDB } from '@/app/lib/util';
import { verifySession } from '@/app/lib/session';

export const config = {
  runtime: 'nodejs',
};

export async function POST(request) {
  try {
    // 1. Retrieve the userId from the cookie
    const userId = await verifySession() 
    if (!userId)
      return unauthorizedError();

    // 2. Parse the incoming form data.
    const formData = await request.formData();
    const file = formData.get('file');  // This is a File object
    const description = formData.get('description') || '';
    const caption = formData.get('caption') || '';
    const date = formData.get('date');
    const profileId = Number(formData.get('profile_id') || 0);

    // 3. Validate required fields
    if (!file || !profileId || !date) {
      console.log("Missing required fields:", { file: !!file, profileId, date });
      return NextResponse.json({ error: 'Missing file, profile_id, or date' }, { status: 400 });
    }
    
    // 4. Open database connection
    const db = await openDB();
    
    // 5. Authorize: ensure the album (profile) belongs to this user.
    const profileRecord = await db.get('SELECT user_id FROM profiles WHERE id = ?', profileId);
    if (!profileRecord || profileRecord.user_id !== userId) {
      console.log("Unauthorized access:", { profileRecord, userId });
      return NextResponse.json({ error: 'Unauthorized to upload to this album' }, { status: 403 });
    }
    
    // 6. Prepare file system path for upload: public/uploads/users/{userId}/{profileId}
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'users', String(userId), String(profileId));
    await fs.promises.mkdir(uploadDir, { recursive: true });
    
    // 7. Generate a unique filename with timestamp
    const originalName = file.name || 'upload';
    const timeStamp = Date.now();
    const ext = path.extname(originalName); // e.g., ".jpg" or ".png"
    const baseName = path.basename(originalName, ext);
    const newFileName = `${baseName}-${timeStamp}${ext}`;
    const filePath = path.join(uploadDir, newFileName);
    
    // 8. Process and optimize the image using sharp
    const fileData = Buffer.from(await file.arrayBuffer());
    
    // Create a thumbnail (max width 800px) for timeline display
    await sharp(fileData)
      .resize({
        width: 800,
        height: 600,
        fit: 'inside',
        withoutEnlargement: true
      })
      .jpeg({ quality: 80 })
      .toFile(filePath);
    
    // 9. Compute the relative file path for storing in the database
    const dbPath = path.join('/uploads', 'users', String(userId), String(profileId), newFileName);
    
    // Save original filename for potential future download
    const originalFileName = `${baseName}-original-${timeStamp}${ext}`;
    const originalFilePath = path.join(uploadDir, originalFileName);
    await fs.promises.writeFile(originalFilePath, fileData);
    const originalDbPath = path.join('/uploads', 'users', String(userId), String(profileId), originalFileName);
    
    // 10. Insert a record into the album_images table with the computed dbPath
    console.log("Inserting new photo record with data:", {
      profileId, userId, dbPath, description, caption, date, originalDbPath
    });
    
    const result = await db.run(
      `INSERT INTO album_images (profile_id, user_id, image_path, description, caption, date, original_image_path)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [profileId, userId, dbPath, description, caption, date, originalDbPath]
    );
    
    console.log("Insert result:", result);
    console.log("New photo ID:", result.lastID);
    
    // 11. Retrieve the newly inserted record (including the auto-generated photo_id)
    const newPhoto = await db.get('SELECT * FROM album_images WHERE photo_id = ?', result.lastID);
    
    if (!newPhoto) {
      // If we can't get the photo record, construct it from our data
      //this is to beat race conditions--or what I think is race conditions
      //something is funky on re-render anyway
      const constructedPhoto = {
        photo_id: result.lastID,
        profile_id: profileId,
        user_id: userId,
        image_path: dbPath,
        description: description,
        caption: caption,
        date: date,
        original_image_path: originalDbPath
      };
      console.log("Constructed photo record:", constructedPhoto);
      return NextResponse.json({ photo: constructedPhoto }, { status: 201 });
    }

    // 12. Return a success response with the new photo record
    const response = { photo: newPhoto };
    console.log("Sending response:", response);
    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Error uploading photo:', error);
    return NextResponse.json({ error: 'Failed to upload photo' }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const db = await openDB();
    const userId = await verifySession();
    if (!userId)
      return unauthorizedError();
    // TODO: get userId associated with profile and authenticate against the
    // session userId

    // Get the profile_id from the query string
    const { searchParams } = new URL(request.url);
    const profileId = searchParams.get('profile_id');
    if (!profileId) {
      return NextResponse.json({ error: 'profile_id query parameter is required' }, { status: 400 });
    }

    // Retrieve all photos for the given profile
    const rows = await db.all(
      'SELECT photo_id, image_path, description, caption, date, timestamp, original_image_path FROM album_images WHERE profile_id = ?',
      Number(profileId)
    );
    
    // Debug the data we're returning
    console.log("Album images retrieved:", rows);
    rows.forEach(row => {
      console.log("Photo ID:", row.photo_id, "Type:", typeof row.photo_id);
      
      // Ensure photo_id is a number
      if (row.photo_id !== null && row.photo_id !== undefined) {
        row.photo_id = Number(row.photo_id);
      }
    });
    
    return NextResponse.json({ photos: rows });
  } catch (error) {
    console.error('Error fetching album images:', error);
    return NextResponse.json({ error: 'Failed to fetch album images' }, { status: 500 });
  }
}
