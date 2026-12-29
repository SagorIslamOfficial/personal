import fs from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import path from "node:path";
import { Readable } from "node:stream";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { onRequestGet as socialProfileGet } from "./functions/api/social-profile.ts";
import { onRequestPost as contactPost } from "./functions/contact.ts";
import { jsonResponse } from "./functions/lib/http.ts";

function loadDevVars(root: string) {
    const file = path.join(root, ".dev.vars");
    if (!fs.existsSync(file)) return;
    for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const eq = trimmed.indexOf("=");
        if (eq === -1) continue;
        const key = trimmed.slice(0, eq).trim();
        let value = trimmed.slice(eq + 1).trim();
        if (
            (value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))
        ) {
            value = value.slice(1, -1);
        }
        if (key && process.env[key] === undefined) process.env[key] = value;
    }
}

function toWebRequest(req: IncomingMessage, route: string): Request {
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
        if (Array.isArray(value)) value.forEach((v) => headers.append(key, v));
        else if (value !== undefined) headers.set(key, value);
    }
    if (!headers.has("cf-connecting-ip") && req.socket?.remoteAddress) {
        headers.set("cf-connecting-ip", req.socket.remoteAddress);
    }
    const method = req.method || "GET";
    const pathPart = req.url && req.url !== "/" ? req.url : "";
    let url: URL;
    try {
        url = new URL(`${route}${pathPart}`, `http://${headers.get("host") || "localhost"}`);
    } catch {
        url = new URL(`${route}${pathPart}`, "http://localhost");
    }
    const hasBody = method !== "GET" && method !== "HEAD";
    return new Request(url, {
        method,
        headers,
        ...(hasBody ? { body: Readable.toWeb(req), duplex: "half" } : {}),
    } as RequestInit);
}

async function sendWebResponse(res: ServerResponse, response: Response) {
    res.statusCode = response.status;
    response.headers.forEach((value, key) => res.setHeader(key, value));
    res.end(await response.text());
}

type ViteMiddlewareServer = {
    middlewares: {
        use: (route: string, handler: (req: IncomingMessage, res: ServerResponse) => void) => void;
    };
};

function apiPlugin(root: string): Plugin {
    const attach = (server: ViteMiddlewareServer) => {
        server.middlewares.use("/contact", (req, res) => {
            void (async () => {
                if (req.method !== "POST") {
                    await sendWebResponse(
                        res,
                        jsonResponse({ error: "Method not allowed" }, 405, { Allow: "POST" }),
                    );
                    return;
                }
                const response = await contactPost({
                    request: toWebRequest(req, "/contact"),
                    env: {
                        CONTACT_EMAIL: process.env.CONTACT_EMAIL,
                        CONTACT_FROM: process.env.CONTACT_FROM,
                        CONTACT_FROM_NAME: process.env.CONTACT_FROM_NAME,
                        TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
                        CLOUDFLARE_ACCOUNT_ID: process.env.CLOUDFLARE_ACCOUNT_ID,
                        CLOUDFLARE_API_TOKEN: process.env.CLOUDFLARE_API_TOKEN,
                    },
                });
                await sendWebResponse(res, response);
            })();
        });

        server.middlewares.use("/api/social-profile", (req, res) => {
            void (async () => {
                const response = await socialProfileGet({
                    request: toWebRequest(req, "/api/social-profile"),
                });
                await sendWebResponse(res, response);
            })();
        });
    };

    return {
        name: "local-pages-functions",
        config() {
            loadDevVars(root);
        },
        configureServer: attach,
        configurePreviewServer: attach,
    };
}

export default defineConfig({
    plugins: [apiPlugin(process.cwd()), react()],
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
