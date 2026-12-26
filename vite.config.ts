import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fetchSocialProfile, type SocialProfile } from "./functions/lib/socialProfile";

function socialProfileApi(): Plugin {
    const attach = (server: { middlewares: { use: (route: string, handler: (req: { url?: string }, res: { statusCode: number; setHeader: (key: string, value: string) => void; end: (body: string) => void }) => void) => void } }) => {
        server.middlewares.use("/api/social-profile", async (req, res) => {
            const network = new URL(req.url || "", "http://localhost").searchParams.get("network") || "";
            try {
                const data: SocialProfile = await fetchSocialProfile(network);
                res.statusCode = 200;
                res.setHeader("Content-Type", "application/json");
                res.setHeader("Cache-Control", "no-store");
                res.end(JSON.stringify(data));
            } catch (error) {
                const status =
                    typeof error === "object" && error && "status" in error ? Number(error.status) || 502 : 502;
                res.statusCode = status;
                res.setHeader("Content-Type", "application/json");
                res.end(JSON.stringify({ error: error instanceof Error ? error.message : "Profile fetch failed" }));
            }
        });
    };

    return {
        name: "social-profile-api",
        configureServer: attach,
        configurePreviewServer: attach,
    };
}

// Prototype social cards load live profile data through /api/social-profile.
// https://vite.dev/config/
export default defineConfig({
    plugins: [
        socialProfileApi(),
        tailwindcss(),
        react({
            // Enable React DevTools in development
            include: "**/*.{jsx,tsx}",
        }),
    ],
    resolve: {
        alias: {
            "@": "/src",
            "@assets": "/src/assets",
            "@styles": "/src/styles",
        },
    },
    build: {
        outDir: "dist",
        assetsDir: "assets",
        sourcemap: true,
        minify: "esbuild",
        target: "es2015",
        rollupOptions: {
            output: {
                assetFileNames: ({ name }) => {
                    if (name && name.endsWith(".css"))
                        return "css/[name][extname]";
                    return "assets/[name][extname]";
                },
                chunkFileNames: "js/[name].js",
                entryFileNames: "js/[name].js",
                manualChunks: {
                    vendor: ["react", "react-dom"],
                },
            },
        },
    },
    server: {
        port: 3000,
        host: true,
        open: true,
        hmr: {
            overlay: true,
        },
        watch: {
            usePolling: true,
        },
    },
    preview: {
        port: 4173,
        host: true,
        open: true,
    },
    optimizeDeps: {
        include: ["react", "react-dom"],
    },
});
