import { useState, type ReactNode } from "react";
import { SOCIAL_URL_BY_KIND, type SocialKind } from "../data/portfolio";
import type { ContributionData } from "../lib/contributions";
import type { SocialProfile } from "../lib/social";
import { ExternalLink } from "./ExternalLink";
import { GithubCard } from "./GithubCard";
import { VerifiedMark } from "./icons";

function safeHttpUrl(raw?: string): string | null {
    if (!raw) return null;
    try {
        const parsed = new URL(raw);
        return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : null;
    } catch {
        return null;
    }
}

function formatCount(value: number | string | null | undefined) {
    return typeof value === "number" ? value.toLocaleString("en-US") : value || "";
}

function ProfileImages({ data }: { data: SocialProfile }) {
    const [coverFailed, setCoverFailed] = useState(false);
    const [avatarFailed, setAvatarFailed] = useState(false);
    const coverSrc = safeHttpUrl(data.cover);
    const avatarSrc = safeHttpUrl(data.avatar);

    return (
        <>
            {coverSrc && !coverFailed ? (
                <img className="profile-cover" src={coverSrc} alt="" onError={() => setCoverFailed(true)} />
            ) : null}
            <div className="profile-avatar">
                {avatarSrc && !avatarFailed ? (
                    <img src={avatarSrc} alt={data.name} onError={() => setAvatarFailed(true)} />
                ) : null}
            </div>
        </>
    );
}

function ProfileCardShell({
    kind,
    profile,
    badge,
    children,
}: {
    kind: Exclude<SocialKind, "github">;
    profile: SocialProfile;
    badge?: ReactNode;
    children: ReactNode;
}) {
    return (
        <div className={`profile-card ${kind}-profile`}>
            <ProfileImages key={`${profile.network}:${profile.cover}:${profile.avatar}`} data={profile} />
            <div className="profile-body">
                <div className="profile-name">
                    {profile.name}
                    {badge}
                </div>
                {children}
            </div>
        </div>
    );
}

export function SocialCardBody({
    kind,
    profile,
    contributions,
}: {
    kind: SocialKind;
    profile: SocialProfile | null;
    contributions: ContributionData | null;
}) {
    if (kind === "github") {
        return contributions ? (
            <GithubCard data={contributions} />
        ) : (
            <div className="profile-card profile-loading">
                <p>Loading profile…</p>
            </div>
        );
    }
    if (!profile) {
        return (
            <div className={`profile-card profile-loading ${kind}-profile`}>
                <p>Loading profile…</p>
            </div>
        );
    }

    const profileUrl = safeHttpUrl(profile.url) || SOCIAL_URL_BY_KIND[kind];

    if (kind === "x") {
        const websiteHref = safeHttpUrl(profile.websiteUrl || (profile.website ? `https://${profile.website}` : ""));
        const website =
            profile.website && websiteHref ? (
                <ExternalLink href={websiteHref}>{profile.website}</ExternalLink>
            ) : null;
        const meta = [profile.location, website, profile.joined].filter(Boolean);
        const following = formatCount(profile.following);
        const followers = formatCount(profile.followers);
        return (
            <ProfileCardShell kind="x" profile={profile} badge={profile.verified ? <VerifiedMark /> : undefined}>
                <div className="profile-handle">{profile.handle}</div>
                {profile.bio ? <p className="profile-bio">{profile.bio}</p> : null}
                {meta.length ? (
                    <p className="profile-meta">
                        {meta.map((item, index) => (
                            <span key={index}>
                                {index > 0 ? " · " : ""}
                                {item}
                            </span>
                        ))}
                    </p>
                ) : null}
                {following || followers ? (
                    <p className="profile-stats">
                        {following ? (
                            <>
                                <b>{following}</b> Following
                            </>
                        ) : null}
                        {following && followers ? " " : null}
                        {followers ? (
                            <>
                                <b>{followers}</b> Followers
                            </>
                        ) : null}
                    </p>
                ) : null}
                <ExternalLink className="profile-cta x" href={profileUrl}>
                    Follow
                </ExternalLink>
            </ProfileCardShell>
        );
    }

    if (kind === "linkedin") {
        const stats = [profile.followers, profile.connections].filter(Boolean).join(" · ");
        const headline = [profile.company, profile.school].filter(Boolean).join(" · ");
        return (
            <ProfileCardShell kind="linkedin" profile={profile}>
                {headline ? <p className="profile-meta linkedin-headline">{headline}</p> : null}
                {profile.location ? <p className="profile-meta">{profile.location}</p> : null}
                {stats ? <p className="profile-stats">{stats}</p> : null}
                {profile.about ? <p className="profile-bio">{profile.about}</p> : null}
                <div className="profile-actions">
                    <ExternalLink className="profile-cta linkedin" href={profileUrl}>
                        Follow
                    </ExternalLink>
                    <ExternalLink className="profile-cta linkedin-secondary" href={profileUrl}>
                        View profile
                    </ExternalLink>
                </div>
            </ProfileCardShell>
        );
    }

    const facebookMeta = [profile.location, profile.education, ...(profile.details || [])]
        .filter((item): item is string => Boolean(item))
        .filter((item, index, list) => list.indexOf(item) === index)
        .filter((item) => item !== "Dhaka")
        .slice(0, 4);
    return (
        <ProfileCardShell kind="facebook" profile={profile}>
            <div className="profile-handle">{profile.handle}</div>
            {facebookMeta.map((item) => (
                <p className="profile-meta" key={item}>
                    {item}
                </p>
            ))}
            {profile.locked ? (
                <p className="profile-lock">This profile is locked. Only friends can see what is shared.</p>
            ) : null}
            <ExternalLink className="profile-cta facebook" href={profileUrl}>
                View profile
            </ExternalLink>
        </ProfileCardShell>
    );
}
