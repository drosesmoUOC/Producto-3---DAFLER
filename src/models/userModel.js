import { getDb } from "../db/connection.js";
import { fromDoc, toObjectId, ensureCollection } from "../db/helpers.js";
import { langs } from "../data/sampleData.js";
import { conflict } from "../utils/AppError.js";

export const collectionName = "users";

/** Modelo del usuario: validación que aplica MongoDB a cada documento. */
export const schema = {
    bsonType: "object",
    required: ["name", "email", "password", "nativeLang"],
    additionalProperties: false,
    properties: {
        _id: { bsonType: "objectId" },
        name: { bsonType: "string", minLength: 2 },
        email: { bsonType: "string", pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$" },
        password: { bsonType: "string", description: "Hash bcrypt" },
        nativeLang: { enum: langs },
        city: { bsonType: "string" }
    }
};

const users = () => getDb().collection(collectionName);

/** Traduce el error de email duplicado del índice único a un 409. */
function duplicateEmail(err) {
    if (err.code === 11000) throw conflict("El email ya está registrado.");
    throw err;
}

/** Crea la colección con su validador y el índice único del email. @param {import("mongodb").Db} db */
export async function init(db) {
    await ensureCollection(db, collectionName, schema);
    await db.collection(collectionName).createIndex({ email: 1 }, { unique: true });
}

/** @returns {Promise<object[]>} Todos los usuarios ordenados por nombre. */
export async function findAll() {
    return (await users().find().sort({ name: 1 }).toArray()).map(fromDoc);
}

/** @param {string} id @returns {Promise<object|null>} */
export async function findById(id) {
    const _id = toObjectId(id);
    return _id ? fromDoc(await users().findOne({ _id })) : null;
}

/** @param {string} email @returns {Promise<object|null>} */
export async function findByEmail(email) {
    return fromDoc(await users().findOne({ email }));
}

/** @param {object} data Usuario sin id. @returns {Promise<object>} Usuario creado. */
export async function create(data) {
    const { insertedId } = await users().insertOne({ ...data }).catch(duplicateEmail);
    return { id: insertedId.toString(), ...data };
}

/** @param {string} id @param {object} changes @returns {Promise<object|null>} Usuario actualizado o null. */
export async function update(id, changes) {
    const _id = toObjectId(id);
    if (!_id) return null;
    const doc = await users().findOneAndUpdate({ _id }, { $set: changes }, { returnDocument: "after" }).catch(duplicateEmail);
    return fromDoc(doc);
}

/** @param {string} id @returns {Promise<boolean>} true si se ha borrado. */
export async function remove(id) {
    const _id = toObjectId(id);
    return _id ? (await users().deleteOne({ _id })).deletedCount === 1 : false;
}
