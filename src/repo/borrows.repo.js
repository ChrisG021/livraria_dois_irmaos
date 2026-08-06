import db from "../db.js";
import { ErrorApp } from "../error.js";

export function getByUserId(userId) {
    return db.prepare(`
        SELECT
            B.*,
            book.title AS book_title
        FROM Borrows AS B
        INNER JOIN Books AS book
            ON book.id = B.book_id
        WHERE B.user_id = ?
    `).all(userId);
}
const decreaseStock = db.prepare(`
    UPDATE Books
    SET quantity = quantity - 1
    WHERE id = ?
      AND quantity > 0
`);
const hasBorrows = db.prepare(`
        SELECT * FROM Borrows WHERE user_id = ? AND book_id = ?
    `)
const insertBorrow = db.prepare("INSERT INTO Borrows (user_id,book_id,borrowed_at) VALUES(?,?,?)");

//transaction faz com que caso der errado em algum ponto, ele n commita e dar um roolback
const createBorrowTransaction = db.transaction((user_id, book_id) => {
    const stockResult = decreaseStock.run(book_id);
    const has = hasBorrows.all(user_id,book_id);

    //0 mudancas ate agr
    console.log(stockResult)
    if (stockResult.changes === 0) {
        throw new Error("BOOK_NOT_AVAILABLE")
    }

    const borrowResult = insertBorrow.run(user_id, book_id, Date.now());

    return {
        id: Number(borrowResult.lastInsertRowid),
        user_id,
        book_id
    }
})

export function create(userId,bookId){
    return createBorrowTransaction(userId,bookId)
}
export function update(){

}