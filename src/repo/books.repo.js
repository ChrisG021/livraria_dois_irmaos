import db from "../db.js"

export function getAll() {
    return db.prepare("SELECT * FROM Books").all();
}
export function getById(id) {
    return db.prepare("SELECT * FROM Books WHERE id = ?").get(Number(id));
}
export function create(title, author, category, quantity) {
    const info = db.prepare("INSERT INTO Books(title,author,category,quantity) VALUES (?,?,?,?)").run(title, author, category, quantity);
    return getById(info.lastInsertRowid);
}
export function update(id, title, author, category, quantity) {
    db.prepare("UPDATE  Books SET title=?,author=?,category=?,quantity=? WHERE id = ?").run(title, author, category, quantity, Number(id));
    return getById(id);
}
export function erase(id) {
    const info = db.prepare("DELETE FROM Books WHERE id = ?").run(Number(id));
    return info.changes > 0;
}
