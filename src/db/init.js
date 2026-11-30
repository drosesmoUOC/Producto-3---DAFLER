import bcrypt from "bcryptjs";
import { connectDB } from "./connection.js";
import * as User from "../models/userModel.js";
import * as Exchange from "../models/exchangeModel.js";
import * as Selection from "../models/selectionModel.js";
import { users as sampleUsers, exchanges as sampleExchanges } from "../data/sampleData.js";

/**
 * Conecta, prepara las colecciones y carga los datos de ejemplo si hace falta.
 * @returns {Promise<import("mongodb").Db>}
 */
export async function initDatabase() {
    const db = await connectDB();
    await Promise.all([User.init(db), Exchange.init(db), Selection.init(db)]);

    if (await db.collection(User.collectionName).estimatedDocumentCount() === 0) {
        const docs = await Promise.all(sampleUsers.map(async (u) => ({ ...u, password: await bcrypt.hash(u.password, 10) })));
        await db.collection(User.collectionName).insertMany(docs);
        console.log(`Cargados ${docs.length} usuarios de ejemplo.`);
    }

    if (await db.collection(Exchange.collectionName).estimatedDocumentCount() === 0) {
        await db.collection(Exchange.collectionName).insertMany(sampleExchanges.map((e) => ({ ...e })));
        console.log(`Cargados ${sampleExchanges.length} intercambios de ejemplo.`);
    }

    return db;
}
