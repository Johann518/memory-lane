// src/app/api/album-images/[id]/route.js
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { cookies } from 'next/headers';

import { openDB, unauthorizedError } from '@/app/lib/util';
import { verifySession } from '@/app/lib/session';

export const config = {
  runtime: 'nodejs',
};

export async function DELETE(request, { params }) {
  try {
    // Extract the ID directly from params
    const { id } = params;
    
    if (!id) {
      console.error("Missing required photo ID in DELETE request");
      return NextResponse.json({ error: 'Missing photo ID' }, { status: 400 });
    }
    
    console.log("Received DELETE request for photo id:", id, "type:", typeof id);

    // Retrieve the userId from the cookie
    const userId = await verifySession();
    if (!userId)
      return unauthorizedError();

    const db = await openDB();
    
    // Ensure id is a number for the database query
    const photoId = Number(id);
    console.log("Searching for photo with ID:", photoId);
    
    // Retrieve the photo record from the database
    const photo = await db.get('SELECT * FROM album_images WHERE photo_id = ?', photoId);
    if (!photo) {
      console.error(`Photo with id ${id} not found in database`);
      return NextResponse.json({ error: 'Photo not found' }, { status: 404 });
    }

    // Ensure that the authenticated user owns this photo.
    if (Number(photo.user_id) !== userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Delete the record from the database.
    await db.run('DELETE FROM album_images WHERE photo_id = ?', photoId);
    console.log(`Photo record with id ${id} deleted from database.`);

    // Remove the optimized image file from disk
    const imagePath = path.join(process.cwd(), 'public', photo.image_path);
    if (fs.existsSync(imagePath)) {
      await fs.promises.unlink(imagePath);
      console.log(`Optimized image file ${imagePath} removed successfully.`);
    } else {
      console.log(`Optimized image file ${imagePath} does not exist, skipping deletion.`);
    }

    // Remove the original image file from disk if it exists
    if (photo.original_image_path) {
      const originalImagePath = path.join(process.cwd(), 'public', photo.original_image_path);
      if (fs.existsSync(originalImagePath)) {
        await fs.promises.unlink(originalImagePath);
        console.log(`Original image file ${originalImagePath} removed successfully.`);
      } else {
        console.log(`Original image file ${originalImagePath} does not exist, skipping deletion.`);
      }
    }

    return NextResponse.json({ 
      message: 'Photo deleted successfully',
      photoId: photo.photo_id
    });
  } catch (error) {
    console.error('Error deleting photo:', error);
    return NextResponse.json({ error: 'Failed to delete photo' }, { status: 500 });
  }
} 