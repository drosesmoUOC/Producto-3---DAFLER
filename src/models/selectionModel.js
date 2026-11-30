import { getDb } from "../db/connection.js";
import { toObjectId, ensureCollection } from "../db/helpers.js";

export const collectionName = "selections";

/** Modelo de la selección del dashboard: validación que aplica MongoDB. */
export const schema = {
    bsonType: "object",
    required: ["email", "exchanges"],
    additionalProperties: false,
    properties: {
        _id: { bsonType: "objectId" },
        email: { bsonType: "string" },
        exchanges: { bsonType: "array", items: { bsonType: "objectId" } }
    }
};

const selections = () => getDb().collection(collectionName);

/** Crea la colección con su validador y el índice único del email. @param {import("mongodb").Db} db */
export async function init(db) {
    await ensureCollection(db, collectionName, schema);
    await db.collection(collectionName).createIndex({ email: 1 }, { unique: true });
}

/** @param {string} email @returns {Promise<{email: string, exchanges: string[]}>} Vacía si no hay ninguna. */
export async function findByEmail(email) {
    const doc = await selections().findOne({ email });
    return { email, exchanges: (doc?.exchanges ?? []).map(String) };
}

/** @param {string} email @param {string[]} exchangeIds Ids válidos. @returns {Promise<{email: string, exchanges: string[]}>} */
export async function save(email, exchangeIds) {
    await selections().updateOne({ email }, { $set: { exchanges: exchangeIds.map(toObjectId) } }, { upsert: true });
    return { email, exchanges: exchangeIds };
}

/** Quita un intercambio de todas las selecciones (al borrarlo). @param {string} exchangeId */
export async function removeExchange(exchangeId) {
    await selections().updateMany({}, { $pull: { exchanges: toObjectId(exchangeId) } });
}
