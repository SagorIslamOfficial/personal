import {
    contactResultToResponse,
    sendContactMessage,
    type ContactEnv,
    type ContactPayload,
} from "./lib/sendContactMessage";

export const onRequestPost = async (context: { request: Request; env: ContactEnv }) => {
    try {
        const payload = (await context.request.json()) as ContactPayload;
        const result = await sendContactMessage(context.env, payload);
        return contactResultToResponse(result);
    } catch (error: unknown) {
        console.error("Contact function error:", error);
        const details = error instanceof Error ? error.message : "Unknown error";
        return new Response(JSON.stringify({ error: "Internal Server Error", details }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
        });
    }
};