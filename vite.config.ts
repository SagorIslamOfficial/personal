import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { fetchSocialProfile, type SocialProfile } from "./functions/lib/socialProfile.ts";

function socialProfileApi(): Plugin {
    const attach = (server: {
        middlewares: {
            use: (
                route: string,
                handler: (
                    req: { url?: string },
                    res: {
                        statusCode: number;
                        setHeader: (key: string, value: string) => void;
                        end: (body: string) => void;
                    },
                ) => void,
            ) => void;
        };
    }) => {
        server.middlewares.use("/api/social-profile", async (req, res) => {
            const network = new URL(req.url || "", "http://localhost").searchParams.get("network") || "";
            try {
                const data: SocialProfile = await fetchSocialProfile(network);
                res.statusCode = 200;
                res.setHeader("Content-Type", "application/json");
                res.setHeader("Cache-Control", "public, max-age=300");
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

export default defineConfig({
    plugins: [socialProfileApi(), react()],
    build: {
        outDir: "dist",
        sourcemap: false,
    },
    server: {
        port: 3000,
        host: true,
    },
    preview: {
        port: 4173,
        host: true,
    },
});
