import { ErrorApp } from "../error.js";
import * as repo from "../repo/borrows.repo.js"

export function getBorrows(id) {
    return repo.getByUserId(id)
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

        throw error;
    }
}