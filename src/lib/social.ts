export type SocialProfile = {
    network: "x" | "linkedin" | "facebook";
    name: string;
    handle?: string;
    bio?: string;
    about?: string;
    location?: string;
    education?: string;
    company?: string;
    school?: string;
    website?: string;
    websiteUrl?: string;
    joined?: string;
    following?: number | null;
    followers?: number | string | null;
    connections?: string;
    verified?: boolean;
    locked?: boolean;
    details?: string[];
    avatar: string;
    cover: string;
    url: string;
};

const cache = new Map<string, Promise<SocialProfile>>();

export function loadSocialProfile(network: string) {
    const existing = cache.get(network);
    if (existing) return existing;
    const pending = fetch(`/api/social-profile?network=${encodeURIComponent(network)}`)
        .then(async (response) => {
            const data = (await response.json()) as SocialProfile & { error?: string };
            if (!response.ok) throw new Error(data.error || "Profile fetch failed");
            return data;
        })
        .catch((error: unknown) => {
            cache.delete(network);
            throw error;
        });
    cache.set(network, pending);
    return pending;
}

export function hasSocialProfile(network: string) {
    return cache.has(network);
}
