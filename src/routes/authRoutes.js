import { Router } from "express";
import { loginHandler } from "../controllers/authController.js";

const router = Router();

/** POST /api/auth/login: recibe { email, password } y devuelve { token, user }. */
router.post("/login", loginHandler);

export default router;