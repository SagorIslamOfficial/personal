export const SITE_DEFAULTS = {
    domain: "sagorislam.dev",
    email: "me@sagorislam.dev",
    allowedHosts: new Set(["sagorislam.dev", "www.sagorislam.dev"]),
} as const;

export function jsonResponse(
    body: unknown,
    status = 200,
    extraHeaders?: Record<string, string>,
): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            "Content-Type": "application/json",
            ...extraHeaders,
        },
    });
}
