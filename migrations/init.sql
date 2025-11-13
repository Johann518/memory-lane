-- These are SQL instructions to create the lux.sqlute database
-- It is run with the command "sqlite3 lux.sqlite < migrations/init.sql"

-- Drop tables if they exist (useful for a fresh start)
DROP TABLE IF EXISTS album_images;
DROP TABLE IF EXISTS shared_profiles;
DROP TABLE IF EXISTS profiles;
DROP TABLE IF EXISTS users;

-- Create the Users table
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL, -- can't believe this wasn't added sooner -_-
    password TEXT NOT NULL  -- Ideally, store a hashed version
);

-- Create the Profiles table with a user_id column
CREATE TABLE profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    image TEXT NOT NULL,
    user_id INTEGER,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Create the Album Images (Photos) table
CREATE TABLE album_images (
  photo_id    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_id  INTEGER NOT NULL,           -- references profiles.id
  user_id     INTEGER NOT NULL,           -- references users.id (uploader)
  image_path  TEXT NOT NULL,  -- file path of uploaded image
  description TEXT,                   -- optional image description
  caption     TEXT,                   -- optional image caption
  date        DATETIME,               -- date of the photo
  timestamp   DATETIME DEFAULT CURRENT_TIMESTAMP,
  original_image_path TEXT,           -- path to original high-resolution image
  FOREIGN KEY (profile_id) REFERENCES profiles(id),
  FOREIGN KEY (user_id)    REFERENCES users(id)
);

CREATE TABLE shared_profiles (
    shared_to_user_id INTEGER NOT NULL,
    profile_id INTEGER NOT NULL,
    PRIMARY KEY (shared_to_user_id, profile_id),
    FOREIGN KEY (shared_to_user_id) REFERENCES users(id),
    FOREIGN KEY (profile_id) REFERENCES profiles(id)
);
