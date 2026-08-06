import fastifyJwt from "@fastify/jwt";
import { ErrorApp } from "../error.js";
import * as repo from "../repo/auth.repo.js"
import bcrypt from "bcrypt"
export async function register(data) {

    const name = data.name?.trim();
    const email = data.email?.trim();
    const password = data.password;

    if (!name || !email || !password) {
        throw new ErrorApp(400, "Credenciais insuficientes");
    }

    const hash = await bcrypt.hash(password, 10);

    repo.create(name, email, hash);

    return { name, email };

}

export async function login(data) {
    const email = data.email?.trim();
    const password = data.password;

    if (!email || !password) {
        throw new ErrorApp(400, "Credenciais inválidas");
    }

    const user = repo.getDataByEmail(email);
    const equal = await bcrypt.compare(password, user.hash_password);

    if (!equal) throw new ErrorApp(400, "Credenciais inválidas");

    return { email, sub: user.id };
}