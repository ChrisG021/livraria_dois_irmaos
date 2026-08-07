import db from "../db.js";
import { ErrorApp } from "../error.js";

const BASE_QUERY = `
    SELECT
        B.*,
        book.title AS book_title,
        book.author AS book_author
    FROM Borrows AS B
    INNER JOIN Books AS book
        ON book.id = B.book_id
    
`;


export function borrowQuery(userId, filters = {}) {
    const conditions = [];
    const params = [];

    if (filters.id !== undefined) {
        conditions.push("B.id = ?");
        params.push(filters.id);
    }

const where = `WHERE user_id = ${userId} ${conditions.length
        ? ` AND ${conditions.join(" AND ")}`
        : ``}`;
    return {
        sql: `${BASE_QUERY} ${where} ORDER BY B.borrowed_at DESC`,
        params
    }
}

export function getAllBorrows(userId) {
    const { sql, params } = borrowQuery(userId);

    return db.prepare(sql).all(...params);
}

export function getBorrowById(userId, id) {
    const { sql, params } = borrowQuery(userId, { id });

    return db.prepare(sql).get(...params);
}

const decreaseStock = db.prepare(`
    UPDATE Books
    SET quantity = quantity - 1
    WHERE id = ?
      AND quantity > 0
`);
const hasBorrows = db.prepare(`
        SELECT * FROM Borrows WHERE user_id = ? AND book_id = ? AND returned = 0
    `)
const insertBorrow = db.prepare("INSERT INTO Borrows (user_id,book_id,borrowed_at) VALUES(?,?,?)");

//transaction faz com que caso der errado em algum ponto, ele n commita e dar um roolback
const createBorrowTransaction = db.transaction((user_id, book_id) => {
    const stockResult = decreaseStock.run(book_id);
    const has = hasBorrows.get(user_id, book_id);

    //0 mudancas ate agr
    if (stockResult.changes === 0) {
        throw new Error("BOOK_NOT_AVAILABLE")
    }
    console.log("LOOOOOOOOOOOOOOG"+has)
    if(has){
        throw new Error("BOOK_ALREADY_BORROWED_BY_USER")
    }

    const borrowResult = insertBorrow.run(user_id, book_id, Date.now());

    return {
        id: Number(borrowResult.lastInsertRowid),
        user_id,
        book_id
    }
})

export function create(userId, bookId) {
    return createBorrowTransaction(userId, bookId)
}
const updateBorrow = db.prepare('UPDATE Borrows SET returned_at = ? , returned = 1  WHERE id = ? AND returned = 0');
const updateBook = db.prepare(`
            UPDATE Books
            SET quantity = quantity + 1
            WHERE id = (
                SELECT book_id FROM Borrows WHERE id = ?
            )`);
const checkBorrow = db.prepare(`
    SELECT id,book_id,returned FROM Borrows WHERE id=?
    `)

const finishBorrowTransaction = db.transaction((borrow_id) => {

    const borrow = checkBorrow.get(borrow_id);
    console.log(borrow)

    if (borrow.returned === 1) {
        throw new Error("BORROW_ALREADY_RETURNED")
    }

    const borrowResult = updateBorrow.run(Date.now(), borrow_id);
    const bookResult = updateBook.run(borrow_id);

    if (borrowResult.changes === 0) {
        throw new Error("BORROW_NOT_FOUND")
    }

    if (bookResult.changes === 0) {
        throw new Error("BOOK_NOT_FOUND")
    }

    return {
        success: true,
        borrow_id: borrow_id,
        book_id: borrow.book_id,
        returned_at: Date.now()
    };
})
export function update(borrow_id) {

    return finishBorrowTransaction(borrow_id)
}