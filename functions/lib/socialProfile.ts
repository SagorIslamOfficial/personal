const CACHE_MS = 5 * 60 * 1000;

export type SocialNetwork = "x" | "linkedin" | "facebook";

export interface SocialProfile {
    network: SocialNetwork;
    name: string;
    handle?: string;
    bio?: string;
    about?: string;
    location?: string;
    hometown?: string;
    education?: string;
    company?: string;
    school?: string;
    website?: string;
    websiteUrl?: string;
    joined?: string;
    following?: number | null;
    followers?: number | string | null;
    connections?: string;
    posts?: number | null;
    verified?: boolean;
    locked?: boolean;
    details?: string[];
    avatar: string;
    cover: string;
    url: string;
}

const cache = new Map<string, { at: number; data: SocialProfile }>();

const PROFILES: Record<SocialNetwork, string> = {
    x: "DevSagorIslam",
    linkedin: "sagorislamofficial",
    facebook: "SagorIslamOfficial",
};

const BN_DIGITS: Record<string, string> = {
    "০": "0",
    "১": "1",
    "২": "2",
    "৩": "3",
    "৪": "4",
    "৫": "5",
    "৬": "6",
    "৭": "7",
    "৮": "8",
    "৯": "9",
};

function decode(value: string) {
    return String(value || "")
        .replace(/&amp;/g, "&")
        .replace(/&quot;/g, '"')
        .replace(/&#064;/g, "@")
        .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
        .replace(/&#(\d+);/g, (_, num: string) => String.fromCodePoint(Number(num)))
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">");
}

function meta(html: string, property: string) {
    const pattern = new RegExp(
        `<meta[^>]+(?:property|name)="${property}"[^>]+content="([^"]*)"|<meta[^>]+content="([^"]*)"[^>]+(?:property|name)="${property}"`,
        "i",
    );
    const match = html.match(pattern);
    return decode(match?.[1] || match?.[2] || "");
}

function latinDigits(value: string) {
    return String(value || "").replace(/[০-৯]/g, (digit) => BN_DIGITS[digit] || digit);
}

function englishStat(value: string) {
    const text = latinDigits(decode(value)).replace(/\s+/g, " ").trim();
    if (!text) return "";
    const followers = text.match(/^([\d,.]+)\s*(?:হা|k|K)?\s*(?:অনুসারী|followers?)$/i);
    if (followers) {
        const amount = /হা|k/i.test(text) && !/[kK]$/.test(followers[1]) ? `${followers[1]}K` : followers[1];
        return `${amount} followers`;
    }
    const connections = text.match(/^([\d,.]+)\+?\s*(?:সংযোগ|connections?)$/i);
    if (connections) {
        const plus = text.includes("+") ? "+" : "";
        return `${connections[1]}${plus} connections`;
    }
    return text;
}

async function fetchText(url: string, headers: Record<string, string>) {
    const response = await fetch(url, {
        headers,
        redirect: "follow",
        signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
        throw new Error(`Fetch failed (${response.status})`);
    }
    return response.text();
}

function joinedLabel(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return `Joined ${date.toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}`;
}

function firstMatch(html: string, pattern: RegExp) {
    const match = html.match(pattern);
    return decode(match?.[1] || "").trim();
}

async function fetchX(): Promise<SocialProfile> {
    const response = await fetch(`https://api.fxtwitter.com/${PROFILES.x}`, {
        headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0" },
        signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`X fetch failed (${response.status})`);
    const payload = (await response.json()) as {
        user?: {
            screen_name?: string;
            name?: string;
            description?: string;
            location?: string;
            website?: { display_url?: string; url?: string };
            joined?: string;
            following?: number;
            followers?: number;
            tweets?: number;
            verification?: { verified?: boolean };
            avatar_url?: string;
            banner_url?: string;
            url?: string;
        };
    };
    const user = payload?.user;
    if (!user?.screen_name) throw new Error("X profile missing");
    const avatar = String(user.avatar_url || "").replace("_normal.", "_400x400.");
    const banner = user.banner_url ? `${user.banner_url}/1500x500` : "";
    return {
        network: "x",
        name: user.name || "",
        handle: `@${user.screen_name}`,
        bio: user.description || "",
        location: user.location || "",
        website: user.website?.display_url || "",
        websiteUrl: user.website?.url || "",
        joined: joinedLabel(user.joined || ""),
        following: user.following ?? null,
        followers: user.followers ?? null,
        posts: user.tweets ?? null,
        verified: Boolean(user.verification?.verified),
        avatar,
        cover: banner,
        url: user.url || `https://x.com/${PROFILES.x}`,
    };
}

async function fetchLinkedIn(): Promise<SocialProfile> {
    const html = await fetchText(`https://www.linkedin.com/in/${PROFILES.linkedin}`, {
        "User-Agent": "facebookexternalhit/1.1",
        Accept: "text/html",
        "Accept-Language": "en-US,en;q=0.9",
    });
    const name = firstMatch(html, /top-card-layout__title[^>]*>\s*([^<]+)/i) || "Muhammad Alamin Islam";
    const location =
        firstMatch(html, /profile-info-subheader[\s\S]*?<span>([^<]+)<\/span>/i) ||
        meta(html, "og:description").split("অবস্থান:")[1]?.split("·")[0]?.trim() ||
        "";
    const statSpans = [...html.matchAll(/not-first-middot[\s\S]*?<\/div>/gi)][0]?.[0] || "";
    const stats = [...statSpans.matchAll(/<span>\s*([^<]+?)\s*<\/span>/gi)].map((match) => englishStat(match[1]));
    const description = meta(html, "og:description");
    const about = description.split("·")[0]?.trim() || "";
    const company =
        firstMatch(html, /অভিজ্ঞতা:([^·<]+)/i) ||
        firstMatch(html, /Experience:([^·<]+)/i) ||
        firstMatch(html, />\s*(bPlugins)\s*</i);
    const school =
        firstMatch(html, /শিক্ষা:([^·<]+)/i) ||
        firstMatch(html, /Education:([^·<]+)/i) ||
        firstMatch(html, />(Stamford University Bangladesh)</i);
    const cover = decode(
        html.match(/https:\/\/media\.licdn\.com\/dms\/image\/[^"' ]*profile-displaybackgroundimage[^"' ]*/i)?.[0] || "",
    );
    const ogAvatar = meta(html, "og:image");
    const avatarId = ogAvatar.match(/\/(D5603AQEwTNRuC3OZbw|[^/]+)\/profile-displayphoto/)?.[1];
    const largerAvatar = avatarId
        ? decode(
              html.match(
                  new RegExp(
                      `https://media\\.licdn\\.com/dms/image/[^"' ]*${avatarId}/profile-displayphoto-shrink_400_400[^"' ]*`,
                  ),
              )?.[0] || "",
          )
        : "";
    const avatar = largerAvatar || ogAvatar;
    if (!avatar && !cover) throw new Error("LinkedIn profile missing");
    return {
        network: "linkedin",
        name,
        location: location.replace(/^অবস্থান:\s*/, ""),
        followers: stats.find((item) => /follower/i.test(item)) || "",
        connections: stats.find((item) => /connection/i.test(item)) || "",
        about,
        company,
        school,
        avatar,
        cover,
        url: `https://www.linkedin.com/in/${PROFILES.linkedin}`,
    };
}

function parseFacebook(html: string): SocialProfile {
    const name = meta(html, "og:title") || firstMatch(html, /aria-label="(Sagor Islam)"/i);
    const avatar = meta(html, "og:image");
    const cover = decode(html.match(/https:\/\/scontent[^"' ]*t39\.30808-6[^"' ]*/i)?.[0] || "");
    const summary = firstMatch(html, /aria-label="([^"]*(?:Stamford|School|Dhaka)[^"]*)"/i) || "";
    const details = summary
        .split("·")
        .map((item) => item.trim())
        .filter(Boolean);
    const location =
        firstMatch(html, /aria-label="Location, ([^"]+)"/i) || details.find((item) => /bangladesh/i.test(item)) || "";
    const hometown = firstMatch(html, /aria-label="Home town, ([^"]+)"/i);
    const education = firstMatch(html, /aria-label="(Stamford University Bangladesh[^"]*)"/i);
    const locked = /locked (?:his|her|their) profile/i.test(html);
    return {
        network: "facebook",
        name,
        handle: `@${PROFILES.facebook}`,
        location,
        hometown,
        education,
        details,
        locked,
        avatar,
        cover,
        url: `https://www.facebook.com/${PROFILES.facebook}`,
    };
}

function facebookComplete(profile: SocialProfile | null) {
    return Boolean(profile?.name && profile.avatar && profile.cover && (profile.education || profile.details?.length));
}

async function fetchFacebook(): Promise<SocialProfile> {
    const mobileHeaders = {
        "User-Agent":
            "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
        Accept: "text/html",
        "Accept-Language": "en-US,en;q=0.9",
    };
    let best: SocialProfile | null = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
        const html = await fetchText(`https://m.facebook.com/${PROFILES.facebook}`, mobileHeaders);
        const profile = parseFacebook(html);
        if (!best || facebookComplete(profile)) best = profile;
        if (facebookComplete(profile)) return profile;
    }
    const desktop = parseFacebook(
        await fetchText(`https://www.facebook.com/${PROFILES.facebook}`, {
            "User-Agent": "facebookexternalhit/1.1",
            Accept: "text/html",
            "Accept-Language": "en-US,en;q=0.9",
        }),
    );
    const merged: SocialProfile = {
        ...desktop,
        ...best,
        name: best?.name || desktop.name,
        avatar: best?.avatar || desktop.avatar,
        cover: best?.cover || desktop.cover,
        location: best?.location || desktop.location,
        education: best?.education || desktop.education,
        details: best?.details?.length ? best.details : desktop.details,
        locked: Boolean(best?.locked || desktop.locked),
    };
    if (!merged.name && !merged.avatar) throw new Error("Facebook profile missing");
    return merged;
}

function isSocialNetwork(network: string): network is SocialNetwork {
    return network === "x" || network === "linkedin" || network === "facebook";
}

export async function fetchSocialProfile(network: string): Promise<SocialProfile> {
    if (!isSocialNetwork(network)) {
        const error = new Error("Unknown network") as Error & { status: number };
        error.status = 400;
        throw error;
    }
    const cached = cache.get(network);
    if (cached && Date.now() - cached.at < CACHE_MS) return cached.data;
    const loaders = { x: fetchX, linkedin: fetchLinkedIn, facebook: fetchFacebook };
    const data = await loaders[network]();
    if (network !== "facebook" || facebookComplete(data)) {
        cache.set(network, { at: Date.now(), data });
    }
    return data;
}
