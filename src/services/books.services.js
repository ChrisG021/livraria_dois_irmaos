import * as repo from "../repo/books.repo.js"
export function allBooks(){
    return repo.getAll();
}

        // id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL ,
        // title TEXT NOT NULL,
        // author TEXT NOT NULL ,
        // category TEXT NOT NULL ,
        // quantity INTEGER NOT NULL DEFAULT 0
export function createBook(data){
    const title = data.title?.trim();
    const author = data.author?.trim();
    const category = data.category?.trim();
    const quantity = data.quantity?.trim();

    return repo.create(title,author,category,quantity!=0?quantity:0)
}
