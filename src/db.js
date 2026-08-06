import Database from "better-sqlite3";

const db = new Database("library_twoBrothers.db")

db.pragma("foreign_keys = ON");

db.exec(`
CREATE TABLE IF NOT EXISTS Books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    category TEXT NOT NULL,
    quantity INTEGER TEXT NOT NULL DEFAULT 1
);
`);

db.exec(`
CREATE TABLE IF NOT EXISTS Users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT ,
    email TEXT NOT NULL UNIQUE,
    hash_password TEXT NOT NULL
);
`);

db.exec(`
CREATE TABLE IF NOT EXISTS Borrows (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    book_id INTEGER NOT NULL UNIQUE,
    borrowed_at INTEGER NOT NULL,
    returned_at INTEGER,
    returned INTEGER NOT NULL DEFAULT 0,

    FOREIGN KEY (user_id) REFERENCES Users(id),
    FOREIGN KEY (book_id) REFERENCES Books(id)
);
`);


export default db