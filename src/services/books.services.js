import * as repo from "../repo/books.repo.js"
export function allBooks() {
    return repo.getAll();
}

export function getBookById(id) {
    const book = repo.getById(id)
    if (!book) {
        return {
            "error": "Livro nao encontrado"
        }
    }

    return book
}

export function createBook(data) {
    const title = data.title?.trim();
    const author = data.author?.trim();
    const category = data.category?.trim();
    const quantity = data.quantity;

    return repo.create(title, author, category, quantity != 0 ? quantity : 0)
}

export function updateBook(id, data) {

    const book = getBookById(id);

    if (!book) return {
        "error": "Livro nao encontrado"
    }

    const title = data.title?.trim();
    const author = data.author?.trim();
    const category = data.category?.trim();
    const quantity = data.quantity;


    return repo.update(id, title, author, category, quantity != 0 ? quantity : 0)
}

export function deleteBook(id) {
    const book = repo.erase(id);
    if (!book) {
        return {
            "error": "Livro nao encontrado"
        }
    }
}
