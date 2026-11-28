import { Router } from "express";
import { createHandler } from "graphql-http/lib/use/express";
import { schema } from "../graphql/schema.js";
import { rootValue } from "../graphql/resolvers.js";

const router = Router();

/** POST /graphql: punto de entrada único de la API. */
router.all("/", createHandler({
    schema,
    rootValue,
    context: (req) => ({ user: req.raw.user })
}));

export default router;
