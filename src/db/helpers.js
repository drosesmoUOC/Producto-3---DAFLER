import { ObjectId } from "mongodb";

/**
 * Documento de MongoDB a objeto de la API ({ _id } pasa a { id }).
 * @param {object | null} doc
 * @returns {object | null}
 */
export function fromDoc(doc) {
    if (!doc) return null;
    const { _id, ...rest } = doc;
    return { id: _id.toString(), ...rest };
}

/**
 * Id de texto a ObjectId; null si no es un id válido (así una búsqueda con id erróneo da "no encontrado").
 * @param {string} id
 * @returns {ObjectId | null}
 */
export function toObjectId(id) {
    return ObjectId.isValid(id) && String(new ObjectId(id)) === String(id) ? new ObjectId(id) : null;
}

/**
 * Crea la colección con su validador o, si ya existe, le aplica el validador actual.
 * @param {import("mongodb").Db} db
 * @param {string} name Nombre de la colección.
 * @param {object} jsonSchema Esquema $jsonSchema.
 */
export async function ensureCollection(db, name, jsonSchema) {
    const exists = await db.listCollections({ name }).hasNext();
    if (exists) await db.command({ collMod: name, validator: { $jsonSchema: jsonSchema } });
    else await db.createCollection(name, { validator: { $jsonSchema: jsonSchema } });
}
