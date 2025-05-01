// @ts-check
import { defineConfig } from "astro/config"

const PORT = process.env.PORT ? Number(process.env.PORT) : 8000

// https://astro.build/config
export default defineConfig({
  server: {
    port: PORT,
    host: true,
  },

  vite: {
    define: {
      "import.meta.env.AUTH0_DOMAIN": JSON.stringify(process.env.AUTH0_DOMAIN),
      "import.meta.env.AUTH0_CLIENT_ID": JSON.stringify(process.env.AUTH0_CLIENT_ID),
      "import.meta.env.AUTH0_AUDIENCE": JSON.stringify(process.env.AUTH0_AUDIENCE),
    },
    server: {
      host: true, // listen on all interfaces
      port: PORT,
      hmr: {
        protocol: "ws",
        host: "localhost", // ⬅️ this must match what your browser uses to access it
        port: PORT,
      },
    },
  },
})
