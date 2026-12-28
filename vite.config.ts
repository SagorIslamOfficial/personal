import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import {
    contactResultToResponse,
    sendContactMessage,
    type ContactPayload,
} from "./functions/lib/sendContactMessage.ts";
import { fetchSocialProfile, type SocialProfile } from "./functions/lib/socialProfile.ts";

function loadDevVars(root: string) {
    const file = path.join(root, ".dev.vars");
    if (!fs.existsSync(file)) return;
    for (const line of fs.readFileSync(file, "utf8").split("\n")) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const eq = trimmed.indexOf("=");
        if (eq === -1) continue;
        const key = trimmed.slice(0, eq).trim();
        const value = trimmed.slice(eq + 1).trim();
        if (key && process.env[key] === undefined) process.env[key] = value;
    }
}

function readJsonBody(
    req: NodeJS.ReadableStream,
): Promise<unknown> {
    return new Promise((resolve, reject) => {
        const chunks: Buffer[] = [];
        req.on("data", (chunk: Buffer) => chunks.push(chunk));
        req.on("end", () => {
            try {
                const text = Buffer.concat(chunks).toString("utf8");
                resolve(text ? JSON.parse(text) : {});
            } catch (error) {
                reject(error);
            }
        });
        req.on("error", reject);
    });
}

function contactApi(root: string): Plugin {
    const attach = (server: {
        middlewares: {
            use: (
                route: string,
                handler: (
                    req: NodeJS.ReadableStream & { method?: string },
                    res: {
                        statusCode: number;
                        setHeader: (key: string, value: string) => void;
                        end: (body: string) => void;
                    },
                ) => void,
            ) => void;
        };
    }) => {
        server.middlewares.use("/contact", (req, res) => {
            void (async () => {
                if (req.method !== "POST") {
                    res.statusCode = 405;
                    res.setHeader("Allow", "POST");
                    res.setHeader("Content-Type", "application/json");
                    res.end(JSON.stringify({ error: "Method not allowed" }));
                    return;
                }
                try {
                    const payload = (await readJsonBody(req)) as ContactPayload;
                    const result = await sendContactMessage(
                        {
                            CONTACT_EMAIL: process.env.CONTACT_EMAIL,
                            CONTACT_FROM: process.env.CONTACT_FROM,
                            CONTACT_FROM_NAME: process.env.CONTACT_FROM_NAME,
                            CLOUDFLARE_ACCOUNT_ID: process.env.CLOUDFLARE_ACCOUNT_ID,
                            CLOUDFLARE_API_TOKEN: process.env.CLOUDFLARE_API_TOKEN,
                        },
                        payload,
                    );
                    const response = contactResultToResponse(result);
                    res.statusCode = response.status;
                    response.headers.forEach((value, key) => res.setHeader(key, value));
                    res.end(await response.text());
                } catch (error) {
                    res.statusCode = 500;
                    res.setHeader("Content-Type", "application/json");
                    res.end(
                        JSON.stringify({
                            error: "Internal Server Error",
                            details: error instanceof Error ? error.message : "Invalid request body",
                        }),
                    );
                }
            })();
        });
    };

    return {
        name: "contact-api",
        config() {
            loadDevVars(root);
        },
        configureServer: attach,
        configurePreviewServer: attach,
    };
}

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
    plugins: [contactApi(process.cwd()), socialProfileApi(), react()],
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
