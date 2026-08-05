import { ErrorApp } from "../error.js";
import * as repo from "../repo/books.repo.js";

export function allBooks() {
    return repo.getAll();
}

export function getBookById(id) {
    const book = repo.getById(Number(id));

    if (!book) {
        return { error: "Livro não encontrado" };
    }

    return book;
}

export function createBooks(data) {
    const receivedArray = Array.isArray(data);
    const books = receivedArray ? data : [data];

    const createdBooks = books.map((book) => {
        const title = book.title?.trim();
        const author = book.author?.trim();
        const category = book.category?.trim();
        const quantity = book.quantity ?? 0;

        if (!title || !author || !category) {
            throw new ErrorApp(400,
                "Título, autor e categoria são obrigatórios"
            );
        }

        if (!Number.isInteger(quantity) || quantity < 0) {
            throw new ErrorApp(400,
                "A quantidade deve ser um número inteiro maior ou igual a zero"
            );
        }

        return repo.create(title, author, category, quantity);
    });

    return receivedArray ? createdBooks : createdBooks[0];
}

export function updateBook(id, data) {
    const book = repo.getById(Number(id));

    if (!book) {
        return { error: "Livro não encontrado" };
    }

    const title = data.title?.trim();
    const author = data.author?.trim();
    const category = data.category?.trim();
    const quantity = Number(data.quantity ?? 0);

    if (!title || !author || !category) {
        return { error: "Título, autor e categoria são obrigatórios" };
    }

    if (!Number.isInteger(quantity) || quantity < 0) {
        return { error: "A quantidade deve ser um inteiro não negativo" };
    }

    return repo.update(Number(id), title, author, category, quantity);
}

export function deleteBook(id) {
    const result = repo.erase(Number(id));

    if (result.changes === 0) {
        return { error: "Livro não encontrado" };
    }
}