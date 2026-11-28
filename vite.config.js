import { defineConfig } from "vite";

export default defineConfig({
    ssr: { noExternal: ["graphql-http"] },
    build: {
        ssr: "src/index.js",
        outDir: "dist",
        target: "node20",
        emptyOutDir: true
    }
});
