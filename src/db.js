import Database from "better-sqlite3";

const db = new Database("library_twoBrothers.db")

db.exec(`
    CREATE TABLE IF NOT EXISTS Books (
        id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
        title TEXT NOT NULL,
        author TEXT NOT NULL,
        category TEXT NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1,
    )
`);
    
db.exec(`
  CREATE TABLE IF NOT EXISTS Users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    hash_password TEXT NOT NULL,
  )
`);
db.exec(`
  CREATE TABLE IF NOT EXISTS Borrows (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INT NOT NULL,
    book_id INT NOT NULL,
    returned_at INTEGER NOT NULL,
    returned INT NOT NULL DEFAULT 0,
  )
`);

export default db