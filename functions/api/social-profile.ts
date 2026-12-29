import { fetchSocialProfile } from "../lib/socialProfile.ts";

export async function onRequestGet(context: { request: Request }) {
    const network = new URL(context.request.url).searchParams.get("network") || "";

    try {
        const data = await fetchSocialProfile(network);
        return new Response(JSON.stringify(data), {
            status: 200,
            headers: {
                "Content-Type": "application/json",
                "Cache-Control": "public, max-age=300",
            },
        });
    } catch (error) {
        const status =
            typeof error === "object" && error && "status" in error ? Number(error.status) || 502 : 502;
        return new Response(
            JSON.stringify({ error: error instanceof Error ? error.message : "Profile fetch failed" }),
            {
                status,
                headers: { "Content-Type": "application/json" },
            },
        );
    }
}
