import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { SITE, SOCIAL_URL_BY_KIND, SOCIALS, type SocialKind } from "../data/portfolio";
import { copyText } from "../lib/clipboard";
import { loadContributions, type ContributionData } from "../lib/contributions";
import { hasSocialProfile, loadSocialProfile, type SocialProfile } from "../lib/social";
import type { ContactPopupHandle } from "./ContactPopup";
import { ExternalLink } from "./ExternalLink";
import { ResumeIcon, SocialIcon } from "./icons";

const ContactPopup = lazy(() =>
    import("./ContactPopup").then((mod) => ({ default: mod.ContactPopup })),
);
const SocialCardBody = lazy(() =>
    import("./SocialHoverCard").then((mod) => ({ default: mod.SocialCardBody })),
);

function isFocusVisible(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) return false;
    try {
        return target.matches(":focus-visible");
    } catch {
        return false;
    }
}

export default function Hero() {
    const emailWrap = useRef<HTMLDivElement>(null);
    const copyBtnRef = useRef<HTMLButtonElement>(null);
    const contactRef = useRef<ContactPopupHandle>(null);
    const socialsRef = useRef<HTMLDivElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const [copied, setCopied] = useState(false);
    const [contactLoaded, setContactLoaded] = useState(false);
    const [contactOpen, setContactOpen] = useState(false);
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
    const cardCloseTimer = useRef(0);
    const placeCardTimer = useRef(0);
    const transitionTimer = useRef(0);

    useEffect(() => {
        return () => {
            window.clearTimeout(copyTimer.current);
            window.clearTimeout(hideCardTimer.current);
            window.clearTimeout(cardCloseTimer.current);
            window.clearTimeout(placeCardTimer.current);
            window.clearTimeout(transitionTimer.current);
        };
    }, []);

    const copyEmail = async () => {
        if (!(await copyText(SITE.email))) return;
        setCopied(true);
        window.clearTimeout(copyTimer.current);
        copyTimer.current = window.setTimeout(() => setCopied(false), 3000);
    };

    const openContact = () => {
        if (!contactLoaded) setContactLoaded(true);
        contactRef.current?.open();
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
        window.clearTimeout(transitionTimer.current);
        if (instant) {
            transitionTimer.current = window.setTimeout(() => {
                if (cardRef.current) cardRef.current.style.transitionDuration = "";
            }, 0);
        }
    };

    const showCard = (link: HTMLElement, kind: SocialKind, instant: boolean) => {
        window.clearTimeout(hideCardTimer.current);
        window.clearTimeout(cardCloseTimer.current);
        window.clearTimeout(placeCardTimer.current);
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
            placeCardTimer.current = window.setTimeout(() => placeCard(link, true), 0);
        }
        const load =
            kind === "github"
                ? loadContributions((live) => {
                      if (id === requestId.current) setContributions(live);
                  }).then((data) => {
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
                window.clearTimeout(placeCardTimer.current);
                placeCardTimer.current = window.setTimeout(() => placeCard(link, firstOpen || instant), 0);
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
        if (!cardKind || !cardRef.current) return;
        const links = [...(socialsRef.current?.querySelectorAll<HTMLElement>(".social") || [])];
        const link = links[cardIndex.current];
        if (link) placeCard(link, false);
    }, [cardKind, profiles, contributions, cardError]);

    return (
        <section id="hero" className="section hero">
            <h1>{SITE.name} (Sagor)</h1>
            <div className="lede">
                <p>
                    👋 Hey! I'm a <strong>Full-Stack Developer</strong> &amp;{" "}
                    <strong>Forward Deployed Engineer (FDE)</strong> with 4+ years partnering directly with clients
                    and teams to turn manual workflows into shipped software using Laravel, PHP, React, WordPress,
                    Shopify, and AI tools. Based in <strong>Dhaka, Bangladesh 🇧🇩</strong>, open to{" "}
                    <strong>remote and local</strong> roles.
                </p>
                <p>
                    Most recently at <strong>bPlugins</strong>, I owned a custom{" "}
                    <ExternalLink href={SITE.erpDemo}>ERP</ExternalLink> for platinumys.com end-to-end, from
                    stakeholder feedback and UI to Laravel/React APIs, VPS ops, and CI/CD. Previously at{" "}
                    <strong>ThemeXpert</strong>, I shipped WordPress plugins, AI tools, and Joomla templates while
                    supporting customers directly.
                </p>
                <p>
                    On the side, I build ⭐ <strong>open-source</strong> projects and fix real-world issues, with
                    merged PRs in <strong>Laravel</strong> (Pail, Docs) and <strong>JetBrains</strong>.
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
                    {contactLoaded ? (
                        <Suspense fallback={null}>
                            <ContactPopup
                                ref={contactRef}
                                emailWrapRef={emailWrap}
                                copyBtnRef={copyBtnRef}
                                defaultOpen
                                onOpenChange={setContactOpen}
                            />
                        </Suspense>
                    ) : null}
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
                        <ExternalLink
                            key={social.kind}
                            className="social"
                            href={social.href}
                            aria-label={social.label}
                            onPointerEnter={(event) => {
                                if (event.pointerType && event.pointerType !== "mouse") return;
                                showCard(event.currentTarget, social.kind, cardKind === null);
                            }}
                            onFocus={(event) => showCard(event.currentTarget, social.kind, true)}
                        >
                            <SocialIcon kind={social.kind} />
                        </ExternalLink>
                    ))}
                    <div
                        ref={cardRef}
                        className={`hover-card social-card${cardLeaving ? " is-leaving" : ""}`}
                        hidden={!cardKind}
                    >
                        <div className={`social-card-inner${fly ? ` is-fly-in ${fly}` : ""}`}>
                            {cardKind && cardError ? (
                                <div className={`profile-card profile-loading ${cardKind}-profile`}>
                                    <p>Could not load this profile.</p>
                                    <ExternalLink className={`profile-cta ${cardKind}`} href={SOCIAL_URL_BY_KIND[cardKind]}>
                                        Open profile
                                    </ExternalLink>
                                </div>
                            ) : cardKind ? (
                                <Suspense fallback={null}>
                                    <SocialCardBody
                                        kind={cardKind}
                                        profile={cardKind === "github" ? null : profiles[cardKind] || null}
                                        contributions={contributions}
                                    />
                                </Suspense>
                            ) : null}
                        </div>
                    </div>
                    <div className="socials-hit" aria-hidden="true"></div>
                </div>
                <ExternalLink className="social resume-link" href={SITE.resume} aria-label="Resume">
                    <ResumeIcon />
                </ExternalLink>
            </div>
        </section>
    );
}
