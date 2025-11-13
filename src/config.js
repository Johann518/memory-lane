// For now we only use this value once, when hashing user passwords on signup.
// However, it is worth saving here for future use in unit/integration tests
// where we'd want to automatically populate the database with a set of users.
export const BCRYPT_ROUNDS = 10;
