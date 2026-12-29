import { jsonResponse } from "./lib/http.ts";
import {
    contactResultToResponse,
    isAllowedContactRequest,
    readLimitedJson,
    sendContactMessage,
    type ContactEnv,
} from "./lib/sendContactMessage.ts";

function readClientIp(request: Request): string | undefined {
    const cfIp = request.headers.get("CF-Connecting-IP")?.trim();
    if (cfIp) return cfIp;
    const forwarded = request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim();
    return forwarded || undefined;
}

export const onRequestPost = async (context: { request: Request; env: ContactEnv }) => {
    const guard = isAllowedContactRequest({
        contentType: context.request.headers.get("Content-Type"),
        origin: context.request.headers.get("Origin"),
        host: context.request.headers.get("Host"),
    });
    if (!guard.ok) {
        return jsonResponse({ error: guard.error }, guard.status);
    }

    const body = await readLimitedJson(context.request);
    if (!body.ok) {
        return jsonResponse({ error: body.error }, body.status);
    }

    try {
        const result = await sendContactMessage(context.env, body.data, {
            clientIp: readClientIp(context.request),
        });
        return contactResultToResponse(result);
    } catch (error: unknown) {
        console.error("Contact function error:", error);
        return jsonResponse({ error: "Internal Server Error" }, 500);
    }
};
