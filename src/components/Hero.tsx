import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { SITE, SOCIALS, type SocialKind } from "../data/portfolio";
import { contributionWeeks, loadContributions, type ContributionData, type ContributionDay } from "../lib/contributions";
import { hasSocialProfile, loadSocialProfile, type SocialProfile } from "../lib/social";
import { FacebookMark, GithubMark, LinkedinMark, ResumeIcon, VerifiedMark, XMark } from "./icons";

const EMPTY_FORM = { name: "", email: "", subject: "", message: "", website: "" };

function isFocusVisible(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) return false;
    try {
        return target.matches(":focus-visible");
    } catch {
        return false;
    }
}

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

function GithubCard({ data }: { data: ContributionData }) {
    const weeks = contributionWeeks(data);
    const wrapRef = useRef<HTMLDivElement>(null);
    const [tip, setTip] = useState<{ text: string; left: number; top: number } | null>(null);

    return (
        <div className="github-card">
            <div className="github-head">
                <img src={SITE.photo} alt="" />
                <div>
                    <div>{SITE.githubUser}</div>
                    <p>{`${(data.total?.lastYear || 0).toLocaleString()} contributions in the last year`}</p>
                </div>
            </div>
            <div className="graph-wrap" ref={wrapRef}>
                <div
                    className="graph"
                    style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
                    onPointerLeave={() => setTip(null)}
                    onPointerOver={(event) => {
                        const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-date]");
                        const graph = event.currentTarget;
                        if (!cell) {
                            setTip(null);
                            return;
                        }
                        const count = Number(cell.dataset.count);
                        const date = new Date(`${cell.dataset.date}T00:00:00Z`);
                        const label = date.toLocaleDateString("en", { day: "numeric", month: "long", timeZone: "UTC" });
                        const tipWidth = 180;
                        const minLeft = Math.min(tipWidth / 2, graph.clientWidth / 2);
                        const maxLeft = Math.max(minLeft, graph.clientWidth - tipWidth / 2);
                        const left = Math.min(Math.max(cell.offsetLeft + cell.offsetWidth / 2, minLeft), maxLeft);
                        setTip({
                            text: `${count} contribution${count === 1 ? "" : "s"} · ${label}`,
                            left,
                            top: cell.offsetTop,
                        });
                    }}
                >
                    {weeks.flat().map((day: ContributionDay | null, index) =>
                        day ? (
                            <i key={day.date} data-level={day.level} data-date={day.date} data-count={day.count} />
                        ) : (
                            <i key={`empty-${index}`} />
                        ),
                    )}
                </div>
                {tip ? (
                    <div className="graph-tip" style={{ left: tip.left, top: tip.top }}>
                        {tip.text}
                    </div>
                ) : null}
            </div>
        </div>
    );
}

function SocialCardBody({ kind, profile, contributions }: { kind: SocialKind; profile: SocialProfile | null; contributions: ContributionData | null }) {
    if (kind === "github") {
        return contributions ? <GithubCard data={contributions} /> : <div className="profile-card profile-loading"><p>Loading profile…</p></div>;
    }
    if (!profile) {
        return (
            <div className={`profile-card profile-loading ${kind}-profile`}>
                <p>Loading profile…</p>
            </div>
        );
    }
    if (kind === "x") {
        const websiteHref = safeHttpUrl(profile.websiteUrl || (profile.website ? `https://${profile.website}` : ""));
        const profileUrl = safeHttpUrl(profile.url) || "https://x.com/DevSagorIslam";
        const website = profile.website && websiteHref ? (
            <a href={websiteHref} target="_blank" rel="noopener noreferrer">
                {profile.website}
            </a>
        ) : null;
        const meta = [profile.location, website, profile.joined].filter(Boolean);
        const following = formatCount(profile.following);
        const followers = formatCount(profile.followers);
        return (
            <div className="profile-card x-profile">
                <ProfileImages key={`${profile.network}:${profile.cover}:${profile.avatar}`} data={profile} />
                <div className="profile-body">
                    <div className="profile-name">
                        {profile.name}
                        {profile.verified ? <VerifiedMark /> : null}
                    </div>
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
                    <a className="profile-cta x" href={profileUrl} target="_blank" rel="noopener noreferrer">
                        Follow
                    </a>
                </div>
            </div>
        );
    }
    if (kind === "linkedin") {
        const profileUrl = safeHttpUrl(profile.url) || "https://www.linkedin.com/in/sagorislamofficial";
        const stats = [profile.followers, profile.connections].filter(Boolean).join(" · ");
        const headline = [profile.company, profile.school].filter(Boolean).join(" · ");
        return (
            <div className="profile-card linkedin-profile">
                <ProfileImages key={`${profile.network}:${profile.cover}:${profile.avatar}`} data={profile} />
                <div className="profile-body">
                    <div className="profile-name">{profile.name}</div>
                    {headline ? <p className="profile-meta linkedin-headline">{headline}</p> : null}
                    {profile.location ? <p className="profile-meta">{profile.location}</p> : null}
                    {stats ? <p className="profile-stats">{stats}</p> : null}
                    {profile.about ? <p className="profile-bio">{profile.about}</p> : null}
                    <div className="profile-actions">
                        <a className="profile-cta linkedin" href={profileUrl} target="_blank" rel="noopener noreferrer">
                            Follow
                        </a>
                        <a className="profile-cta linkedin-secondary" href={profileUrl} target="_blank" rel="noopener noreferrer">
                            View profile
                        </a>
                    </div>
                </div>
            </div>
        );
    }
    const profileUrl = safeHttpUrl(profile.url) || "https://www.facebook.com/SagorIslamOfficial";
    const facebookMeta = [profile.location, profile.education, ...(profile.details || [])]
        .filter((item): item is string => Boolean(item))
        .filter((item, index, list) => list.indexOf(item) === index)
        .filter((item) => item !== "Dhaka")
        .slice(0, 4);
    return (
        <div className="profile-card facebook-profile">
            <ProfileImages key={`${profile.network}:${profile.cover}:${profile.avatar}`} data={profile} />
            <div className="profile-body">
                <div className="profile-name">{profile.name}</div>
                <div className="profile-handle">{profile.handle}</div>
                {facebookMeta.map((item) => (
                    <p className="profile-meta" key={item}>
                        {item}
                    </p>
                ))}
                {profile.locked ? <p className="profile-lock">This profile is locked. Only friends can see what is shared.</p> : null}
                <a className="profile-cta facebook" href={profileUrl} target="_blank" rel="noopener noreferrer">
                    View profile
                </a>
            </div>
        </div>
    );
}

function SocialIcon({ kind }: { kind: SocialKind }) {
    if (kind === "github") return <GithubMark />;
    if (kind === "linkedin") return <LinkedinMark />;
    if (kind === "facebook") return <FacebookMark />;
    return <XMark />;
}

export default function Hero() {
    const emailWrap = useRef<HTMLDivElement>(null);
    const copyBtnRef = useRef<HTMLButtonElement>(null);
    const previousFocusRef = useRef<HTMLElement | null>(null);
    const socialsRef = useRef<HTMLDivElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const innerRef = useRef<HTMLDivElement>(null);
    const [copied, setCopied] = useState(false);
    const [contactOpen, setContactOpen] = useState(false);
    const [contactLeaving, setContactLeaving] = useState(false);
    const [contactBelow, setContactBelow] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [status, setStatus] = useState("");
    const [statusError, setStatusError] = useState(false);
    const [sending, setSending] = useState(false);
    const [cardKind, setCardKind] = useState<SocialKind | null>(null);
    const [cardError, setCardError] = useState(false);
    const [cardLeaving, setCardLeaving] = useState(false);
    const [fly, setFly] = useState<"from-left" | "from-right" | "">("");
    const [profiles, setProfiles] = useState<Partial<Record<SocialKind, SocialProfile>>>({});
    const [contributions, setContributions] = useState<ContributionData | null>(null);
    const cardIndex = useRef(-1);
    const requestId = useRef(0);
    const copyTimer = useRef(0);
    const hideCardTimer = useRef(0);
    const contactCloseTimer = useRef(0);
    const cardCloseTimer = useRef(0);

    useEffect(() => {
        return () => {
            window.clearTimeout(copyTimer.current);
            window.clearTimeout(hideCardTimer.current);
            window.clearTimeout(contactCloseTimer.current);
            window.clearTimeout(cardCloseTimer.current);
        };
    }, []);

    const copyEmail = async () => {
        try {
            await navigator.clipboard.writeText(SITE.email);
        } catch {
            const field = document.createElement("textarea");
            field.value = SITE.email;
            field.setAttribute("readonly", "");
            field.style.position = "fixed";
            field.style.left = "-9999px";
            document.body.appendChild(field);
            field.select();
            document.execCommand("copy");
            field.remove();
        }
        setCopied(true);
        window.clearTimeout(copyTimer.current);
        copyTimer.current = window.setTimeout(() => setCopied(false), 3000);
    };

    const openContact = () => {
        window.clearTimeout(contactCloseTimer.current);
        if (document.activeElement instanceof HTMLElement && !emailWrap.current?.contains(document.activeElement)) {
            previousFocusRef.current = document.activeElement;
        }
        if (status && !statusError) {
            setStatus("");
            setStatusError(false);
            setForm(EMPTY_FORM);
        }
        const rect = emailWrap.current?.getBoundingClientRect();
        setContactBelow(Boolean(rect && rect.top - 120 < 320));
        setContactLeaving(false);
        setContactOpen(true);
    };

    const hideContact = useCallback(
        (options?: { reset?: boolean; restoreFocus?: boolean }) => {
            const shouldReset = options?.reset ?? (Boolean(status) && !statusError);
            const restoreFocus = options?.restoreFocus ?? false;
            setContactLeaving(true);
            window.clearTimeout(contactCloseTimer.current);
            contactCloseTimer.current = window.setTimeout(() => {
                setContactOpen(false);
                setContactLeaving(false);
                if (shouldReset) {
                    setStatus("");
                    setStatusError(false);
                    setForm(EMPTY_FORM);
                }
                if (restoreFocus) {
                    const target = previousFocusRef.current?.isConnected
                        ? previousFocusRef.current
                        : copyBtnRef.current;
                    target?.focus();
                }
            }, 150);
        },
        [status, statusError],
    );

    const submitContact = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSending(true);
        setStatus("");
        setStatusError(false);
        const payload = {
            name: form.name.trim(),
            email: form.email.trim(),
            subject: form.subject.trim(),
            message: form.message.trim(),
            website: form.website.trim(),
        };
        try {
            const response = await fetch("/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = (await response.json().catch(() => null)) as {
                error?: string;
                message?: string;
                details?: string;
            } | null;
            if (!response.ok) {
                if (data?.error === "Server configuration error") {
                    throw new Error("The form isn’t configured on this environment yet.");
                }
                const base = data?.error || "Could not send the message.";
                throw new Error(data?.details ? `${base} (${data.details})` : base);
            }
            setForm(EMPTY_FORM);
            setStatus(data?.message ? "Message sent. I’ll get back to you soon." : "Message sent.");
            setStatusError(false);
        } catch (error) {
            setStatusError(true);
            setStatus(error instanceof Error ? error.message : "Could not send the message.");
        } finally {
            setSending(false);
        }
    };

    const placeCard = (link: HTMLElement, instant: boolean) => {
        const card = cardRef.current;
        const socials = socialsRef.current;
        if (!card || !socials) return;
        let center = link.offsetLeft + link.offsetWidth / 2;
        card.style.transitionDuration = instant ? "0s" : "";
        card.style.removeProperty("width");
        card.style.removeProperty("height");
        const cardWidth = card.offsetWidth;
        if (cardWidth > 0) {
            const margin = 12;
            const socialsRect = socials.getBoundingClientRect();
            const minCenter = margin - socialsRect.left + cardWidth / 2;
            const maxCenter = window.innerWidth - margin - socialsRect.left - cardWidth / 2;
            center =
                maxCenter < minCenter
                    ? window.innerWidth / 2 - socialsRect.left
                    : Math.min(Math.max(center, minCenter), maxCenter);
        }
        card.style.left = `${center}px`;
        if (instant) {
            window.setTimeout(() => {
                card.style.transitionDuration = "";
            }, 0);
        }
    };

    const showCard = (link: HTMLElement, kind: SocialKind, instant: boolean) => {
        window.clearTimeout(hideCardTimer.current);
        window.clearTimeout(cardCloseTimer.current);
        setCardLeaving(false);
        const links = [...(socialsRef.current?.querySelectorAll<HTMLElement>(".social") || [])];
        const nextIndex = links.indexOf(link);
        const direction = cardIndex.current < 0 ? 0 : Math.max(Math.min(nextIndex - cardIndex.current, 1), -1);
        const firstOpen = cardKind === null;
        cardIndex.current = nextIndex;
        const id = ++requestId.current;
        setCardKind(kind);
        setCardError(false);
        setFly(!firstOpen && direction !== 0 ? (direction > 0 ? "from-right" : "from-left") : "");
        if (kind !== "github" && !hasSocialProfile(kind) && !profiles[kind]) {
            window.setTimeout(() => placeCard(link, true), 0);
        }
        const load =
            kind === "github"
                ? loadContributions().then((data) => {
                      if (id === requestId.current) setContributions(data);
                  })
                : loadSocialProfile(kind).then((profile) => {
                      if (id === requestId.current) setProfiles((current) => ({ ...current, [kind]: profile }));
                  });
        void load
            .catch(() => {
                if (id === requestId.current) setCardError(true);
            })
            .finally(() => {
                if (id !== requestId.current) return;
                window.setTimeout(() => placeCard(link, firstOpen || instant), 0);
            });
    };

    const hideCard = () => {
        setCardLeaving(true);
        window.clearTimeout(cardCloseTimer.current);
        cardCloseTimer.current = window.setTimeout(() => {
            setCardKind(null);
            setCardLeaving(false);
            setFly("");
            cardIndex.current = -1;
        }, 150);
    };

    useEffect(() => {
        if (!contactOpen) return;
        const onPointerDown = (event: PointerEvent) => {
            const wrap = emailWrap.current;
            if (!wrap || wrap.contains(event.target as Node)) return;
            if (sending) return;
            if (status && !statusError) {
                hideContact();
                return;
            }
            const hasDraft =
                form.name.trim().length > 0 ||
                form.email.trim().length > 0 ||
                form.subject.trim().length > 0 ||
                form.message.trim().length > 0;
            if (hasDraft) return;
            hideContact();
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape" || sending) return;
            event.preventDefault();
            hideContact({ restoreFocus: true });
        };
        document.addEventListener("pointerdown", onPointerDown);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("pointerdown", onPointerDown);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [contactOpen, sending, status, statusError, form, hideContact]);

    useEffect(() => {
        if (!cardKind) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            event.preventDefault();
            hideCard();
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [cardKind]);

    useLayoutEffect(() => {
        if (!cardKind || !cardRef.current || !innerRef.current) return;
        const links = [...(socialsRef.current?.querySelectorAll<HTMLElement>(".social") || [])];
        const link = links[cardIndex.current];
        if (link) placeCard(link, false);
    }, [cardKind, profiles, contributions, cardError]);

    return (
        <section id="hero" className="section hero">
            <h1>{SITE.name} (Sagor)</h1>
            <div className="lede">
                <p>
                    👋 Hey! I'm a <strong>full-stack developer</strong> with 4+ years of experience building with
                    Laravel, PHP, React, WordPress, Shopify, and AI tools. Based in <strong>Dhaka, Bangladesh 🇧🇩</strong>,
                    I'm interested in working <strong>remotely and locally</strong>.
                </p>
                <p>
                    Most recently at <strong>bPlugins</strong>, I built a full-stack Laravel, React, and Inertia{" "}
                    <a
                        target="_blank"
                        rel="noopener noreferrer"
                        href="https://platinumys-erp.sagorislam.dev/"
                    >
                        ERP
                    </a>{" "}
                    product, from UI and APIs to DevOps and CI/CD. Previously at <strong>ThemeXpert</strong>, I
                    shipped WordPress plugins, tools, and Joomla templates for a global audience.
                </p>
                <p>
                    On the side, I create ⭐ <strong>open-source</strong> projects and contribute to the ecosystem,
                    with merged PRs in <strong>Laravel</strong> (Pail, Docs) and <strong>JetBrains</strong>.
                </p>
            </div>
            <div className="contact-row">
                <div
                    className="email-wrap"
                    ref={emailWrap}
                    onPointerEnter={(event) => {
                        if (event.pointerType === "mouse") openContact();
                    }}
                >
                    <button
                        ref={copyBtnRef}
                        className="copy-email"
                        type="button"
                        aria-expanded={contactOpen}
                        aria-controls="contact-popup"
                        data-copied={copied ? "true" : undefined}
                        onFocus={(event) => {
                            if (isFocusVisible(event.target)) openContact();
                        }}
                        onClick={() => {
                            void copyEmail();
                            if (window.matchMedia("(pointer: coarse)").matches) openContact();
                        }}
                    >
                        <span className="copy-label">Copy my email</span>
                        <span className="copied-label" aria-hidden="true">
                            Email copied!
                        </span>
                    </button>
                    <span className="sr-only" role="status" aria-live="polite">
                        {copied ? "Email copied to clipboard" : ""}
                    </span>
                    <div
                        id="contact-popup"
                        className={`hover-card contact-popup${contactBelow ? " is-below" : ""}${contactLeaving ? " is-leaving" : ""}`}
                        hidden={!contactOpen}
                    >
                        <div className="contact-inner">
                            <div className="contact-top">
                                {status && !statusError ? (
                                    <span className="contact-top-spacer" aria-hidden="true" />
                                ) : (
                                    <div className="contact-head">
                                        <strong>Send a message</strong>
                                    </div>
                                )}
                                <button
                                    type="button"
                                    className="contact-close"
                                    aria-label="Close"
                                    onClick={() => hideContact({ restoreFocus: true })}
                                >
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <path
                                            d="M6 6l12 12M18 6L6 18"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                </button>
                            </div>
                            {status && !statusError ? (
                                <p className="contact-sent" role="status" aria-live="polite">
                                    {status}
                                </p>
                            ) : (
                                <>
                            <form id="contact-form" onSubmit={(event) => void submitContact(event)}>
                                <label>
                                    Name
                                    <input
                                        name="name"
                                        type="text"
                                        autoComplete="name"
                                        placeholder="e.g. Amin Muhammad"
                                        maxLength={120}
                                        required
                                        value={form.name}
                                        onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                                    />
                                </label>
                                <label>
                                    Email
                                    <input
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        placeholder="e.g. amin@example.com"
                                        maxLength={254}
                                        required
                                        value={form.email}
                                        onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                                    />
                                </label>
                                <label>
                                    Subject
                                    <input
                                        name="subject"
                                        type="text"
                                        placeholder="Regarding your project..."
                                        maxLength={200}
                                        required
                                        value={form.subject}
                                        onChange={(event) => setForm((current) => ({ ...current, subject: event.target.value }))}
                                    />
                                </label>
                                <label>
                                    Message
                                    <textarea
                                        name="message"
                                        rows={2}
                                        placeholder="Write your message here..."
                                        maxLength={5000}
                                        required
                                        value={form.message}
                                        onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
                                    />
                                </label>
                                <input
                                    className="contact-hp"
                                    name="website"
                                    type="text"
                                    tabIndex={-1}
                                    autoComplete="off"
                                    aria-hidden="true"
                                    value={form.website}
                                    onChange={(event) => setForm((current) => ({ ...current, website: event.target.value }))}
                                />
                                <button className="send-btn" type="submit" disabled={sending}>
                                    {sending ? "Sending..." : "Send message"}
                                </button>
                                {status && statusError ? (
                                    <p className="contact-status is-error" role="status" aria-live="polite">
                                        {status}
                                    </p>
                                ) : null}
                            </form>
                                </>
                            )}
                        </div>
                    </div>
                </div>
                <div
                    className="socials"
                    ref={socialsRef}
                    onPointerLeave={() => {
                        hideCardTimer.current = window.setTimeout(() => {
                            const socials = socialsRef.current;
                            if (socials && !(socials.matches(":hover") || socials.contains(document.activeElement))) {
                                hideCard();
                            }
                        }, 80);
                    }}
                    onBlur={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget as Node)) hideCard();
                    }}
                >
                    {SOCIALS.map((social) => (
                        <a
                            key={social.kind}
                            className="social"
                            href={social.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={social.label}
                            onPointerEnter={(event) => {
                                if (event.pointerType && event.pointerType !== "mouse") return;
                                showCard(event.currentTarget, social.kind, cardKind === null);
                            }}
                            onFocus={(event) => showCard(event.currentTarget, social.kind, true)}
                        >
                            <SocialIcon kind={social.kind} />
                        </a>
                    ))}
                    <div
                        ref={cardRef}
                        className={`hover-card social-card${cardLeaving ? " is-leaving" : ""}`}
                        hidden={!cardKind}
                    >
                        <div ref={innerRef} className={`social-card-inner${fly ? ` is-fly-in ${fly}` : ""}`}>
                            {cardKind && cardError ? (
                                <div className={`profile-card profile-loading ${cardKind}-profile`}>
                                    <p>Could not load this profile.</p>
                                    <a
                                        className={`profile-cta ${cardKind}`}
                                        href={SOCIALS.find((item) => item.kind === cardKind)?.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        Open profile
                                    </a>
                                </div>
                            ) : cardKind ? (
                                <SocialCardBody
                                    kind={cardKind}
                                    profile={cardKind === "github" ? null : profiles[cardKind] || null}
                                    contributions={contributions}
                                />
                            ) : null}
                        </div>
                    </div>
                    <div className="socials-hit" aria-hidden="true"></div>
                </div>
                <a className="social resume-link" href={SITE.resume} target="_blank" rel="noopener noreferrer" aria-label="Resume">
                    <ResumeIcon />
                </a>
            </div>
        </section>
    );
}
