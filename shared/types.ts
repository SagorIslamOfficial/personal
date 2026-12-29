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
