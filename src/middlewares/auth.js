import jwt from "jsonwebtoken";
import config from "../config/index.js";
import { unauthorized } from "../utils/AppError.js";

/**
 * Middleware de Express que valida el token JWT.
 * Si es correcto deja { id, email } en req.user; si no, pasa un error 401.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 */
export function verifyToken(req, res, next) {
    const [scheme, token] = (req.headers.authorization ?? "").split(" ");

    if (scheme !== "Bearer" || !token) {
        return next(unauthorized("Falta el token. Usa la cabecera Authorization: Bearer <token>."));
    }

    try {
        const payload = jwt.verify(token, config.jwt.secret);
        req.user = { id: payload.sub, email: payload.email };
        next();
    } catch (err) {
        next(unauthorized(err.name === "TokenExpiredError" ? "El token ha caducado." : "Token no válido."));
    }
}
