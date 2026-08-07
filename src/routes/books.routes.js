import * as services from "../services/books.services.js"
export async function booksRoutes(app) {
    app.get("/", async (request) => {
        return services.allBooks();
    })
    app.get("/:id", async (request) => {
        return services.getBookById(request.params.id);
    })
    app.post("/", async (request, reply) => {
        const result = services.createBooks(request.body);
        return reply.code(201).send(result);
    })
    app.put("/:id", async (request, reply) => {
        const book = services.updateBook(request.params.id,request.body);
        return reply.code(202).send(book);
    })
    app.delete("/:id", async (request, reply) => {
        return services.deleteBook(request.params.id);
    })
}