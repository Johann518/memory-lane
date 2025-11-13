import sqlite3 from 'sqlite3'
import { open } from 'sqlite'
import { NextResponse } from 'next/server'

// Open connection to sqlite database
// (used many times in the codebase so written once here and called elsewhere)
export async function openDB() {
  return open({
    filename: './lux.sqlite',
    driver: sqlite3.Database,
  })
}

// Common error returned by authentication logic
export function unauthorizedError() {
  return NextResponse.json({error: 'Unauthorized'}, {status: 403})
}
