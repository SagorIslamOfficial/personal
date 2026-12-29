import { jsonResponse } from "../lib/http.ts";
import { fetchSocialProfile } from "../lib/socialProfile.ts";

export async function onRequestGet(context: { request: Request }) {
    const network = new URL(context.request.url).searchParams.get("network") || "";

    try {
        const data = await fetchSocialProfile(network);
        return jsonResponse(data, 200, { "Cache-Control": "public, max-age=300" });
    } catch (error) {
        const status =
            typeof error === "object" && error && "status" in error ? Number(error.status) || 502 : 502;
        return jsonResponse(
            { error: error instanceof Error ? error.message : "Profile fetch failed" },
            status,
        );
    }
}
