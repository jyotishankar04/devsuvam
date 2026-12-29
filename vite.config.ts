import path from "path"
import { defineConfig, loadEnv } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import spotifyHandler from "./api/spotify"

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "")
  Object.assign(process.env, env)

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: "local-api-spotify",
        configureServer(server) {
          server.middlewares.use("/api/spotify", (req, res) => {
            void spotifyHandler(req, {
              setHeader: (name: string, value: string) => res.setHeader(name, value),
              status: (code: number) => ({
                json: (body: unknown) => {
                  res.statusCode = code
                  res.setHeader("Content-Type", "application/json")
                  res.end(JSON.stringify(body))
                },
              }),
            })
          })
        },
      },
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  }
})
