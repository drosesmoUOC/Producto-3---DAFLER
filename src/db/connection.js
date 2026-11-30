import { MongoClient } from "mongodb";
import config from "../config/index.js";

/** @type {MongoClient | null} */
let client = null;
/** @type {import("mongodb").Db | null} */
let db = null;

/**
 * Abre la conexión con MongoDB (solo la primera vez).
 * Si hay MONGODB_USERNAME, se identifica con ese usuario y MONGODB_PASSWORD (Atlas).
 * @returns {Promise<import("mongodb").Db>}
 */
export async function connectDB() {
    if (db) return db;
    const { uri, username, password } = config.mongo;
    client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 5000,
        auth: username ? { username, password } : undefined
    });
    await client.connect();
    db = client.db(config.mongo.dbName);
    console.log(`Conectado a MongoDB: ${config.mongo.dbName}`);
    return db;
}

/**
 * Devuelve la base de datos ya conectada.
 * @returns {import("mongodb").Db}
 * @throws {Error} Si todavía no se ha llamado a connectDB().
 */
export function getDb() {
    if (!db) throw new Error("La base de datos no está conectada: llama antes a connectDB().");
    return db;
}

/** Cierra la conexión con MongoDB. */
export async function closeDB() {
    await client?.close();
    client = null;
    db = null;
}
