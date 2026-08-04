import fastify from "fastify";
import { booksRoutes } from "./routes/books.routes.js";
const app = fastify({logger:true});

app.get("/health",()=>{
        return({
            "health":"Ta mequi"
        })
})

app.register(booksRoutes,{prefix:"/books"})

try {
    await app.listen({port:3000})
} catch (error) {
    app.log.error(error);
    process.exit(1);
}   
