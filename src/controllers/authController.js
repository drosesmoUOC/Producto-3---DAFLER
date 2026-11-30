import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../config/index.js";
import * as User from "../models/userModel.js";
import { toPublic } from "./userController.js";
import { badRequest, unauthorized } from "../utils/AppError.js";

/**
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{ token: string, user: object }>}
 * @throws
 */
export async function login(email, password) {
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
        throw badRequest("Indica email y password.");
    }

    const user = await User.findByEmail(email.trim().toLowerCase());
    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw unauthorized("Email o contraseña incorrectos.");
    }

    const token = jwt.sign({ email: user.email }, config.jwt.secret, { subject: user.id, expiresIn: config.jwt.expiresIn });
    return { token, user: toPublic(user) };
}

/** Controlador de Express: POST /api/auth/login con { email, password }. */
export async function loginHandler(req, res, next) {
    try {
        res.json(await login(req.body?.email, req.body?.password));
    } catch (err) {
        next(err);
    }
}
