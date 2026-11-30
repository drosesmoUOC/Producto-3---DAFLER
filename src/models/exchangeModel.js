import { getDb } from "../db/connection.js";
import { fromDoc, toObjectId, ensureCollection } from "../db/helpers.js";
import { langs, levels, types, services } from "../data/sampleData.js";

export const collectionName = "exchanges";

/** Modelo del intercambio: validación que aplica MongoDB a cada documento. */
export const schema = {
    bsonType: "object",
    required: ["service", "lang", "level", "type", "user", "title", "description", "date"],
    additionalProperties: false,
    properties: {
        _id: { bsonType: "objectId" },
        service: { enum: services },
        lang: { enum: langs },
        level: { enum: levels },
        type: { enum: types },
        user: { bsonType: "string", minLength: 2 },
        title: { bsonType: "string", minLength: 3 },
        description: { bsonType: "string", minLength: 3 },
        date: { bsonType: "string", pattern: "^\\d{2}-\\d{2}-\\d{2}$" }
    }
};

const exchanges = () => getDb().collection(collectionName);

/** Crea la colección con su validador y los índices de los filtros. @param {import("mongodb").Db} db */
export async function init(db) {
    await ensureCollection(db, collectionName, schema);
    await db.collection(collectionName).createIndexes([
        { key: { service: 1, lang: 1 } },
        { key: { user: 1 } }
    ]);
}

/**
 * @param {object} [filter={}] Campos que deben coincidir (service, lang, level, type, user).
 * @returns {Promise<object[]>} Intercambios, los más recientes primero.
 */
export async function findAll(filter = {}) {
    return (await exchanges().find(filter).sort({ _id: -1 }).toArray()).map(fromDoc);
}

/** @param {string} id @returns {Promise<object|null>} */
export async function findById(id) {
    const _id = toObjectId(id);
    return _id ? fromDoc(await exchanges().findOne({ _id })) : null;
}

/** @param {object} data Intercambio sin id. @returns {Promise<object>} */
export async function create(data) {
    const { insertedId } = await exchanges().insertOne({ ...data });
    return { id: insertedId.toString(), ...data };
}

/** @param {string} id @param {object} changes @returns {Promise<object|null>} */
export async function update(id, changes) {
    const _id = toObjectId(id);
    if (!_id) return null;
    return fromDoc(await exchanges().findOneAndUpdate({ _id }, { $set: changes }, { returnDocument: "after" }));
}

/** @param {string} id @returns {Promise<boolean>} */
export async function remove(id) {
    const _id = toObjectId(id);
    return _id ? (await exchanges().deleteOne({ _id })).deletedCount === 1 : false;
}
