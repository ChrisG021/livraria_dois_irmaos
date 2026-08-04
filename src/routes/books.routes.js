import * as services from "../services/books.services.js"
export async function booksRoutes(app){
    app.get("/",async (request)=>{
        return services.allBooks();
        
    })  
    app.post("/",async (request,reply)=>{
        const book =  services.createBook(request.body)
        return reply.code(201).send(book)
    })  
}