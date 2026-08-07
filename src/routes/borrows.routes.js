import * as services from "../services/borrows.services.js";

export default async function borrowsRoutes(app) {
    app.post(
        "/",
        {
            onRequest: [app.authenticate],
        },
        async (request, reply) => {
            const userId = Number(request.user.sub);
            const { bookId } = request.body;

            const borrow = services.createBorrow(
                userId,
                bookId
            );

            return reply.code(201).send(borrow);
        }
    );

    app.get("/",{
        onRequest:[app.authenticate]
    },async(request,reply)=>{
        const userId = Number(request.user.sub);
        return reply.code(200).send(services.getBorrows(userId))
    })
    app.get("/:id",{
        onRequest:[app.authenticate]
    },async(request,reply)=>{
        const userId = Number(request.user.sub);
        return reply.code(200).send(services.getById(userId,request.params.id))
    })
    app.put("/return/:id",{onRequest:[app.authenticate]},async(request,reply)=>{
        return reply.code(202).send(services.finishBorrow(request.params.id))
    })
}