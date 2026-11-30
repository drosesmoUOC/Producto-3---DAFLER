# Proyecto 3 - FP.450 Desarrollo FullStack
## Grupo Dafler - Aula 1

Backend de la plataforma de tándem lingüístico: un servicio web con **Express**, **GraphQL** (`graphql-http`) y persistencia en **MongoDB** (driver oficial, sin Mongoose). Porta a backend la lógica de `almacenaje.js` del producto 2. No tiene frontend: se prueba con Postman.

### Normativas básicas del producto
* Las variables y los nombres de archivo se escriben en inglés y en camelCase.
* Los textos para el usuario están en castellano.
* Cada archivo JS documenta con JSDoc sus funciones.

## Puesta en marcha

Requisitos: Node.js 20.19 o superior y un MongoDB (local, Docker o Atlas).

```sh
npm install
cp .env.example .env     # opcional: sin .env se usan los valores por defecto (localhost)
npm run dev
```

MongoDB en Docker:

```sh
docker run -d --name mongo-dafler -p 27017:27017 mongo
```

Para MongoDB Atlas basta con poner su URI en `MONGO_URI` dentro de `.env`.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Arranca con `vite-node --watch`: recarga al guardar. |
| `npm run dev:debug` | Igual, con el inspector de Node en el puerto 9229 (VS Code: "Adjuntar a npm run dev:debug"). |
| `npm run build` | Compila con Vite (modo SSR) en `dist/index.js`. |
| `npm start` | Ejecuta la versión compilada. |

En VS Code también se puede usar "Depurar backend (npm run dev)" de `.vscode/launch.json`.

## Configuración

Todo sale de `src/config/index.js`, que lee `.env` y, si falta un valor, usa el valor por defecto:

| Variable | Por defecto |
|---|---|
| `HOST` | `localhost` |
| `PORT` | `4000` |
| `MONGO_URI` | `mongodb://localhost:27017` |
| `MONGO_DB_NAME` | `tandemDafler` |
| `JWT_SECRET` | `dafler-secreto-desarrollo` (cámbialo fuera de desarrollo) |
| `JWT_EXPIRES_IN` | `2h` |

## Estructura

```
src/
├── config/        configuración (.env + valores por defecto)
├── controllers/   lógica de negocio: usuarios, intercambios, selección y login
├── data/          catálogos y datos de ejemplo del producto 2
├── db/            conexión a MongoDB, utilidades y carga inicial
├── graphql/       esquema (Type, Query, Mutation) y resolvers
├── middlewares/   validación del token JWT y manejo de errores
├── models/        modelos de MongoDB con validación $jsonSchema
├── routes/        rutas de Express: /api/health, /api/auth, /graphql
├── utils/         AppError y validaciones de entrada
├── app.js         creación de la app Express
└── index.js       arranque del servidor
postman/           colección de Postman
```

Flujo de una petición: `routes` → middleware `verifyToken` → `graphql/resolvers` → `controllers` → `models` → MongoDB.

## Base de datos

Las colecciones parten de las estructuras del producto 2 (localStorage e IndexedDB):

| Colección | Campos | Producto 2 |
|---|---|---|
| `users` | `name`, `email` (único), `password` (hash bcrypt), `nativeLang`, `city` | localStorage `users` |
| `exchanges` | `service` (Oferta/Petición), `lang`, `level`, `type`, `user`, `title`, `description`, `date` (dd-mm-aa) | IndexedDB `exchanges` |
| `selections` | `email` (único), `exchanges` (ids) | IndexedDB `selection` (Drag and Drop del dashboard) |

Cada modelo (`src/models`) define un validador `$jsonSchema` que MongoDB aplica a cada documento, sus índices y sus operaciones. Al arrancar se crean las colecciones y, si están vacías, se cargan los usuarios e intercambios de ejemplo (contraseña `1234`).

## Autenticación

1. `POST /api/auth/login` con `{ "email": "dafler@dafler.com", "password": "1234" }` devuelve `{ token, user }`.
2. Todas las peticiones a `/graphql` necesitan la cabecera `Authorization: Bearer <token>`. El middleware `src/middlewares/auth.js` la valida y responde 401 si falta, no es válida o ha caducado.

## API GraphQL (`POST /graphql`)

| Operación | Función de almacenaje.js |
|---|---|
| `users`, `user(id)`, `userByEmail(email)` | `getUsers`, `getUserById`, `getUserByEmail` |
| `me` | `getActiveUser` |
| `createUser`, `updateUser`, `removeUser` | `setUser`, (nueva), `removeUserById` |
| `exchanges(filter)`, `exchange(id)` | `obtainExchanges` |
| `createExchange`, `updateExchange`, `removeExchange` | `createExchange`, (nueva), `removeExchange` |
| `selection(email)`, `setSelection(exchangeIds, email)` | almacén `selection` del dashboard |

Sin `email`, `selection` y `setSelection` usan el usuario del token. Los errores llegan en `errors[].extensions` con `code` (`BAD_REQUEST`, `UNAUTHENTICATED`, `NOT_FOUND`, `CONFLICT`, `INTERNAL_SERVER_ERROR`) y `status`.

Ejemplo:

```graphql
query {
  exchanges(filter: { service: "Oferta" }) { id title lang level user }
}
```

### Tareas a realizar:
1.	Desarrollamos una serie de controladores para verificar el funcionamiento de ExpressJS. No necesitamos vistas .
2.	Almacenamos los datos en estructuras de memoria (Array, Map o Set)
3.	Utilizaremos los mismos objetos que hemos creado en el producto 2, solo que en este caso los ejecutamos en el backend.
4.	Instalamos GraphQL, mediante un modulo de ExpressJS.
5.	Crearemos los Type, Query y Mutation necesarios para implementar todas las funciones de almacenaje.js del producto 2 en nuestro servicio web.
	En este punto los datos estan en memòria.
7.	Cambiamos todas las estructuras de memoria del punto anterior, para que la persistencia sea en nuestra base de datos NoSQL. En este producto no vamos a utilizar Mongoose.

8.  Mapa Conceptual realizado a MANO
9.  Subir a codesandbox 
10. Video explicativo

### División de las tareas:
Florian: 1-3
Daniel: 7
Erik: 4-6

## Uso de IA

### Configuración de Express

1. Herramienta utilizada: **ChatGPT** (OpenAI).
"Dame un ejemplo de configuración básica de un servidor Express en JavaScript con ES modules que funcione solo como API, sin vistas, y que tenga una ruta /api/health para comprobar que está levantado."

### Rutas, controladores y validaciones

2. Herramienta utilizada: **ChatGPT** (OpenAI).
"Dame un ejemplo de cómo organizar rutas, controladores y validaciones en Express con JavaScript, cada uno en su carpeta, para un CRUD de usuarios guardados en memoria con un Map."

### GraphQL

3. Herramienta utilizada: **ChatGPT** (OpenAI).
"Dame un ejemplo de esquema GraphQL en JavaScript con type, Query y Mutation para usuarios e intercambios, montado en Express con graphql-http."
4. Herramienta utilizada: **ChatGPT** (OpenAI).
"¿Cómo conecto los resolvers de GraphQL con los controladores que ya tengo en Express? Dame un ejemplo sencillo."

### Login

5. Herramienta utilizada: **ChatGPT** (OpenAI).
"¿Cómo hago un login con JWT en Express? Dame un ejemplo de controlador que compruebe el email y la contraseña cifrada con bcryptjs y devuelva un token."
6. Herramienta utilizada: **ChatGPT** (OpenAI).
"Dame un ejemplo de middleware en Express que lea el token JWT de la cabecera Authorization y devuelva un 401 si no es válido."

### MongoDB

7. Herramienta utilizada: **ChatGPT** (OpenAI).
"Dame un ejemplo de conexión a MongoDB con el driver oficial en Node.js, sin Mongoose, leyendo la URI desde un archivo .env."

8. Herramienta utilizada: **ChatGPT** (OpenAI).
"¿Cómo añado un validador $jsonSchema y un índice único en el email a una colección de MongoDB desde Node.js? Dame un ejemplo."
