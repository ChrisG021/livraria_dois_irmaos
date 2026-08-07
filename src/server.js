import fastify from "fastify";
import fastifyCors from "@fastify/cors";
import { booksRoutes } from "./routes/books.routes.js";
import authRoutes from "./routes/auth.route.js";
import fastifyJwt from "@fastify/jwt";
import BorrowsRoutes from "./routes/borrows.routes.js";
import { authenticate } from "./middlewares/jwtAuthenticator.js";
const app = fastify({ logger: true });
app.register(fastifyCors, {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
})

app.register(fastifyJwt,{
    secret:"supersecret"
})
app.decorate("authenticate",authenticate)
app.addHook("onRequest", async (request) => {
    request.log.info({
        method:request.method,
        url:request.url,
    })
})

app.get("/health", () => {
    return ({
        "message": "Healthful"
    })
})

app.register(booksRoutes, { prefix: "/books" })
app.register(authRoutes, { prefix: "/auth" })
app.register(BorrowsRoutes, { prefix: "/borrows" })

try {
    await app.listen({ port: 3330 })
} catch (error) {
    app.log.error(error);
    process.exit(1);
}   
