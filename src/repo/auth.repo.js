import db from "../db.js";
export function create(name, email, hash) {
    return db.prepare("INSERT INTO Users(name,email,hash_password) values(?,?,?)").run(name, email, hash);
} 
export function getDataByEmail(email) {
    return db.prepare("SELECT * FROM Users WHERE email = ?").get(email)  
} 