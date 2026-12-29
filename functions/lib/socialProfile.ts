import type { SocialNetwork, SocialProfile } from "../../shared/types.ts";
import { SITE_DEFAULTS } from "./http.ts";

export type { SocialNetwork, SocialProfile };

const CACHE_MS = 5 * 60 * 1000;

const cache = new Map<string, { at: number; data: SocialProfile }>();

const DEFAULT_NAME = "Muhammad Alamin Islam";
const DEFAULT_LOCATION = "Dhaka, Bangladesh";

const PROFILES: Record<SocialNetwork, string> = {
    x: "DevSagorIslam",
    linkedin: "sagorislamofficial",
    facebook: "SagorIslamOfficial",
};

const PROFILE_URLS: Record<SocialNetwork, string> = {
    x: `https://x.com/${PROFILES.x}`,
    linkedin: `https://www.linkedin.com/in/${PROFILES.linkedin}`,
    facebook: `https://www.facebook.com/${PROFILES.facebook}`,
};

const FALLBACK_AVATAR = `https://${SITE_DEFAULTS.domain}/assets/images/avatar.jpg`;

function fallbackProfile(network: SocialNetwork): SocialProfile {
    if (network === "x") {
        return {
            network: "x",
            name: "Sagor Islam",
            handle: `@${PROFILES.x}`,
            bio: "Full-Stack & AI Dev. Laravel, React & WordPress plugins.",
            location: DEFAULT_LOCATION,
            avatar: FALLBACK_AVATAR,
            cover: "",
            url: PROFILE_URLS.x,
            following: null,
            followers: null,
            posts: null,
            verified: false,
        };
    }
    if (network === "facebook") {
        return {
            network: "facebook",
            name: DEFAULT_NAME,
            handle: `@${PROFILES.facebook}`,
            location: DEFAULT_LOCATION,
            avatar: FALLBACK_AVATAR,
            cover: "",
            url: PROFILE_URLS.facebook,
        };
    }
    return {
        network: "linkedin",
        name: DEFAULT_NAME,
        location: DEFAULT_LOCATION,
        followers: "",
        connections: "500+ connections",
        about: "Full-Stack Developer and AI-powered product builder from Bangladesh.",
        company: "bPlugins",
        school: "Stamford University Bangladesh",
        avatar: FALLBACK_AVATAR,
        cover: "",
        url: PROFILE_URLS.linkedin,
    };
}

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

const NAMED_ENTITIES: Record<string, string> = {
    amp: "&",
    quot: '"',
    apos: "'",
    nbsp: "\u00a0",
    lt: "<",
    gt: ">",
};

function decode(value: string) {
    return String(value || "").replace(
        /&(#x[0-9a-f]+|#\d+|amp|quot|apos|nbsp|lt|gt);/gi,
        (match, entity: string) => {
            if (entity[0] === "#") {
                const code =
                    entity[1].toLowerCase() === "x"
                        ? Number.parseInt(entity.slice(2), 16)
                        : Number.parseInt(entity.slice(1), 10);
                return code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
            }
            return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
        },
    );
}

function meta(html: string, property: string) {
    const pattern = new RegExp(
        `<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=(?:"([^"]*)"|'([^']*)')|<meta[^>]+content=(?:"([^"]*)"|'([^']*)')[^>]+(?:property|name)=["']${property}["']`,
        "i",
    );
    const match = html.match(pattern);
    return decode(match?.[1] || match?.[2] || match?.[3] || match?.[4] || "");
}

function latinDigits(value: string) {
    return String(value || "").replace(/[০-৯]/g, (digit) => BN_DIGITS[digit] || digit);
}

function englishStat(value: string) {
    const text = latinDigits(value).replace(/\s+/g, " ").trim();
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

async function fetchText(url: string, headers: Record<string, string>, timeoutMs = 8000) {
    const response = await fetch(url, {
        headers: {
            Accept: "text/html",
            "Accept-Language": "en-US,en;q=0.9",
            ...headers,
        },
        redirect: "follow",
        signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) {
        throw new Error(`Fetch failed (${response.status})`);
    }
    return response.text();
}

const UTC_MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];

function joinedLabel(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return `Joined ${UTC_MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

function firstMatch(html: string, pattern: RegExp) {
    const match = html.match(pattern);
    return decode(match?.[1] || "").trim();
}

interface LoadResult {
    data: SocialProfile;
    cacheable: boolean;
}

async function fetchX(): Promise<LoadResult> {
    try {
        const response = await fetch(`https://api.fxtwitter.com/${PROFILES.x}`, {
            headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0" },
            signal: AbortSignal.timeout(5000),
        });
        const payload = (await response.json().catch(() => null)) as {
            code?: number;
            message?: string;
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
        } | null;
        if (!response.ok || !payload || payload.code !== 200 || !payload.user?.screen_name) {
            const detail = payload?.message || `HTTP ${response.status}`;
            throw new Error(`X fetch failed (${detail})`);
        }
        const user = payload.user;
        const avatar = String(user.avatar_url || "").replace("_normal.", "_400x400.");
        const rawBanner = user.banner_url || "";
        const banner = rawBanner
            ? /\/\d+x\d+$/.test(rawBanner) || rawBanner.includes("?")
                ? rawBanner
                : `${rawBanner}/1500x500`
            : "";
        return {
            cacheable: true,
            data: {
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
                url: user.url || PROFILE_URLS.x,
            },
        };
    } catch {
        return { cacheable: false, data: fallbackProfile("x") };
    }
}

function linkedInHead(html: string) {
    const headEnd = html.indexOf("</head>");
    return headEnd > 0 ? html.slice(0, Math.min(headEnd + 7, 180_000)) : html.slice(0, 180_000);
}

function linkedInDetails(description: string) {
    const text = latinDigits(description);
    const parts = text
        .split(/[·•]/)
        .map((part) => part.trim())
        .filter(Boolean);
    let about = (parts[0] || "").split(/…|\.\.\./)[0].trim();
    if (about.length > 120) {
        about = `${about.slice(0, 117).trimEnd()}…`;
    }
    let location = "";
    let followers = "";
    const connections = englishStat(text.match(/([\d,.]+)\+?\s*(?:সংযোগ|connections?)/i)?.[0] || "");
    let company = "";
    let school = "";
    for (const part of parts) {
        if (!location && /(?:অবস্থান|location):\s*/i.test(part)) {
            location = part.replace(/^(অবস্থান|location):\s*/i, "").trim();
        } else if (!location && /^dhaka/i.test(part)) {
            location = part;
        }
        if (!followers && /follower|অনুসারী/i.test(part)) followers = englishStat(part);
        if (!company && /(?:অভিজ্ঞতা|experience):/i.test(part)) {
            company = part.replace(/^(Experience|অভিজ্ঞতা):\s*/i, "").trim();
        }
        if (!school && /(?:শিক্ষা|education):/i.test(part)) {
            school = part.replace(/^(Education|শিক্ষা):\s*/i, "").trim();
        }
    }
    return { about, location, followers, connections, company, school };
}

async function fetchLinkedIn(): Promise<LoadResult> {
    try {
        const html = await fetchText(PROFILE_URLS.linkedin, {
            "User-Agent": "facebookexternalhit/1.1",
        });
        const head = linkedInHead(html);
        const title = meta(head, "og:title");
        const name = title.replace(/\s*[|\-–].*$/, "").trim();
        const description = meta(head, "og:description");
        const details = linkedInDetails(description);
        const avatar = meta(head, "og:image");
        if (!name && !avatar) throw new Error("LinkedIn profile missing");
        return {
            cacheable: true,
            data: {
                network: "linkedin",
                name: name || DEFAULT_NAME,
                location: details.location,
                followers: details.followers || "",
                connections: details.connections || "",
                about: details.about,
                company: details.company,
                school: details.school,
                avatar: avatar || FALLBACK_AVATAR,
                cover: "",
                url: PROFILE_URLS.linkedin,
            },
        };
    } catch {
        return { cacheable: false, data: fallbackProfile("linkedin") };
    }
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
        url: PROFILE_URLS.facebook,
    };
}

function facebookComplete(profile: SocialProfile | null) {
    return Boolean(profile?.name && profile.avatar && profile.cover && (profile.education || profile.details?.length));
}

async function fetchFacebook(): Promise<LoadResult> {
    const mobileHeaders = {
        "User-Agent":
            "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
    };
    const desktopHeaders = {
        "User-Agent": "facebookexternalhit/1.1",
    };
    try {
        const [mobileResult, desktopResult] = await Promise.allSettled([
            fetchText(`https://m.facebook.com/${PROFILES.facebook}`, mobileHeaders, 4000).then(parseFacebook),
            fetchText(PROFILE_URLS.facebook, desktopHeaders, 4000).then(parseFacebook),
        ]);
        const mobile = mobileResult.status === "fulfilled" ? mobileResult.value : null;
        const desktop = desktopResult.status === "fulfilled" ? desktopResult.value : null;
        if (!mobile && !desktop) throw new Error("Facebook profile missing");
        if (mobile && facebookComplete(mobile)) return { cacheable: true, data: mobile };
        const merged: SocialProfile = {
            network: "facebook",
            name: mobile?.name || desktop?.name || "",
            handle: mobile?.handle || desktop?.handle || `@${PROFILES.facebook}`,
            avatar: mobile?.avatar || desktop?.avatar || "",
            cover: mobile?.cover || desktop?.cover || "",
            location: mobile?.location || desktop?.location || "",
            hometown: mobile?.hometown || desktop?.hometown || "",
            education: mobile?.education || desktop?.education || "",
            details: mobile?.details?.length ? mobile.details : desktop?.details || [],
            locked: Boolean(mobile?.locked || desktop?.locked),
            url: mobile?.url || desktop?.url || PROFILE_URLS.facebook,
        };
        if (!merged.name && !merged.avatar) throw new Error("Facebook profile missing");
        return { cacheable: facebookComplete(merged), data: merged };
    } catch {
        return { cacheable: false, data: fallbackProfile("facebook") };
    }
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
    const { data, cacheable } = await loaders[network]();
    if (cacheable) {
        cache.set(network, { at: Date.now(), data });
    }
    return data;
}
