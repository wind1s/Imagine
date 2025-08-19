// @ts-check
import { defineConfig } from "astro/config"
import react from "@astrojs/react"
import sitemap from "@astrojs/sitemap"
import tailwindcss from "@tailwindcss/vite"
import node from "@astrojs/node"

const PORT = process.env.PORT ? Number(process.env.PORT) : 8000

// https://astro.build/config
export default defineConfig({
  output: "server",
  server: {
    port: PORT,
    host: true,
  },

  vite: {
    define: {
      "import.meta.env.AUTH0_DOMAIN": JSON.stringify(process.env.AUTH0_DOMAIN),
      "import.meta.env.AUTH0_CLIENT_ID": JSON.stringify(process.env.AUTH0_CLIENT_ID),
      "import.meta.env.AUTH0_AUDIENCE": JSON.stringify(process.env.AUTH0_AUDIENCE),
      "import.meta.env.AUTH0_REDIRECT_URI": JSON.stringify(process.env.AUTH0_REDIRECT_URI),
      "import.meta.env.API_URL": JSON.stringify(process.env.API_URL),
      "import.meta.env.ALL_IMAGES_NAME": JSON.stringify(process.env.ALL_IMAGES_NAME),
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
    plugins: [tailwindcss()],
  },

  integrations: [react(), sitemap()],
  prefetch: {
    prefetchAll: true,
    defaultStrategy: "hover",
  },
  adapter: node({
    mode: "standalone",
  }),
  devToolbar: {
    enabled: false,
  },
  markdown: {
    syntaxHighlight: false,
  },
})
