import config from "./config/index.js";
import { createApp } from "./app.js";
import { initDatabase } from "./db/init.js";
import { closeDB } from "./db/connection.js";

try {
    await initDatabase();
} catch (err) {
    console.error(`No se ha podido conectar con MongoDB en ${config.mongo.uri}: ${err.message}`);
    process.exit(1);
}

const app = createApp();

const server = app.listen(config.port, config.host, () => {
    console.log(`Servidor en http://${config.host}:${config.port} (GraphQL en /graphql)`);
});

/** Cierra el servidor HTTP y la conexión con MongoDB. */
async function stop() {
    await new Promise((resolve) => server.close(resolve));
    await closeDB();
}

/** Parada ordenada al recibir una señal del sistema. */
function shutdown() {
    stop().finally(() => process.exit(0));
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);

// En modo dev (vite-node --watch) el módulo se vuelve a ejecutar: se liberan puerto y conexión antes de recargar.
import.meta.hot?.dispose(() => {
    process.off("SIGINT", shutdown);
    process.off("SIGTERM", shutdown);
    return stop();
});
