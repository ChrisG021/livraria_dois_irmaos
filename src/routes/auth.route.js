import * as services from "../services/auth.services.js"
export default async function authRoutes(app) {
    app.post("/register", async (request, reply) => {
        const payload = await services.register(request.body)

        return reply.code(201).send(payload);
    })
    app.post("/login", async (request, reply) => {
        const payload = await services.login(request.body)

        const token = app.jwt.sign(payload);

        return reply.code(200).send({token});
    })
}