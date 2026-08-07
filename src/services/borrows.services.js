import { ErrorApp } from "../error.js";
import * as repo from "../repo/borrows.repo.js"

export function getBorrows(userId) {
    return repo.getAllBorrows(userId)
}
export function getById(userId,id){
    const borrowId = Number(id);
    return repo.getBorrowById(userId,borrowId)
}

export function createBorrow(userId, bookId) {
    try {
        return repo.create(userId, bookId);
    } catch (error) {
        if (error.message === "BOOK_NOT_AVAILABLE") {
            throw new ErrorApp(
                409,
                "Livro inexistente ou sem estoque"
            );
        }
        if (error.message === "BOOK_ALREADY_BORROWED_BY_USER") {
            throw new ErrorApp(
                409,
                "Usuário está com esse livro"
            );
        }

        throw error;
    }
}

export function finishBorrow(id) {
    const borrowId = Number(id);

    if (!Number.isInteger(borrowId) || borrowId <= 0) {
        throw new ErrorApp(400, "ID do empréstimo inválido");
    }

    try {
        return repo.update(borrowId);
    } catch (error) {
        if (error.message === "BOOK_NOT_FOUND") {
            throw new ErrorApp(
                404,
                "Livro não encontrado"
            );
        }
        if (error.message === "BORROW_ALREADY_RETURNED") {
            throw new ErrorApp(
                400,
                "Espréstimo já finalizado"
            );
        }
        if (error.message === "BORROW_NOT_FOUND") {
            throw new ErrorApp(
                404,
                "Empréstimo nao encontrado"
            );
        }

        throw error;
    }
}