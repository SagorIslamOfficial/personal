import type { ReactNode } from "react";
import type { SocialKind } from "../data/portfolio";

export function Icon({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
            {children}
        </svg>
    );
}

const stroke = {
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.5,
};

export function HomeIcon() {
    return (
        <Icon>
            <path
                {...stroke}
                d="m2.25 12 8.955-8.955a1.124 1.124 0 0 1 1.59 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
            />
        </Icon>
    );
}

export function ExperienceIcon() {
    return (
        <Icon>
            <path
                {...stroke}
                d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18c-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 0 0 .75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48 48 0 0 0-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A24 24 0 0 1 12 15.75a24 24 0 0 1-7.577-1.22a2 2 0 0 1-.673-.38m0 0A2.18 2.18 0 0 1 3 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48 48 0 0 1 3.413-.387m7.5 0V5.25A2.25 2.25 0 0 0 13.5 3h-3a2.25 2.25 0 0 0-2.25 2.25v.894m7.5 0a49 49 0 0 0-7.5 0M12 12.75h.008v.008H12z"
            />
        </Icon>
    );
}

export function OpenSourceIcon() {
    return (
        <Icon>
            <path
                {...stroke}
                d="M6 3v12m0 0a3 3 0 1 0 3 3m-3-3a3 3 0 0 1 3 3m9-12v6a3 3 0 0 1-3 3H9m9-9a3 3 0 1 0-3-3m3 3a3 3 0 0 1-3-3"
            />
        </Icon>
    );
}

export function ProjectsIcon() {
    return (
        <Icon>
            <path
                {...stroke}
                d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.56.56 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.56.56 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.56.56 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.56.56 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.56.56 0 0 0 .475-.345z"
            />
        </Icon>
    );
}

export function StackIcon() {
    return (
        <Icon>
            <path {...stroke} d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
        </Icon>
    );
}

export function ResumeIcon() {
    return (
        <Icon>
            <path
                {...stroke}
                d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
            />
        </Icon>
    );
}

export function LightIcon() {
    return (
        <Icon>
            <path
                {...stroke}
                d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0"
            />
        </Icon>
    );
}

export function DarkIcon() {
    return (
        <Icon>
            <path
                {...stroke}
                d="M21.752 15.002A9.7 9.7 0 0 1 18 15.75 9.75 9.75 0 0 1 8.25 6c0-1.33.266-2.597.748-3.752A9.75 9.75 0 0 0 3 11.25 9.75 9.75 0 0 0 12.75 21a9.75 9.75 0 0 0 9.002-5.998"
            />
        </Icon>
    );
}

export function SystemIcon() {
    return (
        <Icon>
            <path
                {...stroke}
                d="M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25m18 0A2.25 2.25 0 0 0 18.75 3H5.25A2.25 2.25 0 0 0 3 5.25m18 0V12a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 12V5.25"
            />
        </Icon>
    );
}

export function GithubMark({ className }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 256 250" aria-hidden="true">
            <path d="M128.001 0C57.317 0 0 57.307 0 128.001c0 56.554 36.676 104.535 87.535 121.46c6.397 1.185 8.746-2.777 8.746-6.158c0-3.052-.12-13.135-.174-23.83c-35.61 7.742-43.124-15.103-43.124-15.103c-5.823-14.795-14.213-18.73-14.213-18.73c-11.613-7.944.876-7.78.876-7.78c12.853.902 19.621 13.19 19.621 13.19c11.417 19.568 29.945 13.911 37.249 10.64c1.149-8.272 4.466-13.92 8.127-17.116c-28.431-3.236-58.318-14.212-58.318-63.258c0-13.975 5-25.394 13.188-34.358c-1.329-3.224-5.71-16.242 1.24-33.874c0 0 10.749-3.44 35.21 13.121c10.21-2.836 21.16-4.258 32.038-4.307c10.878.049 21.837 1.47 32.066 4.307c24.431-16.56 35.165-13.12 35.165-13.12c6.967 17.63 2.584 30.65 1.255 33.873c8.207 8.964 13.173 20.383 13.173 34.358c0 49.163-29.944 59.988-58.447 63.157c4.591 3.972 8.682 11.762 8.682 23.704c0 17.126-.148 30.91-.148 35.126c0 3.407 2.304 7.398 8.792 6.14C219.37 232.5 256 184.537 256 128.002C256 57.307 198.691 0 128.001 0" />
        </svg>
    );
}

export function LinkedinMark() {
    return (
        <svg viewBox="0 0 256 256" aria-hidden="true">
            <path d="M218.123 218.127h-37.931v-59.403c0-14.165-.253-32.4-19.728-32.4c-19.756 0-22.779 15.434-22.779 31.369v60.43h-37.93V95.967h36.413v16.694h.51a39.91 39.91 0 0 1 35.928-19.733c38.445 0 45.533 25.288 45.533 58.186zM56.955 79.27c-12.157.002-22.014-9.852-22.016-22.009s9.851-22.014 22.008-22.016c12.157-.003 22.014 9.851 22.016 22.008A22.013 22.013 0 0 1 56.955 79.27m18.966 138.858H37.95V95.967h37.97zM237.033.018H18.89C8.58-.098.125 8.161-.001 18.471v219.053c.122 10.315 8.576 18.582 18.89 18.474h218.144c10.336.128 18.823-8.139 18.966-18.474V18.454c-.147-10.33-8.635-18.588-18.966-18.453" />
        </svg>
    );
}

export function FacebookMark() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" />
        </svg>
    );
}

export function XMark() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
    );
}

export function DemoMark() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path {...stroke} strokeWidth={1.8} d="M12 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
            <path {...stroke} strokeWidth={1.8} d="M11 13 20 4" />
            <path {...stroke} strokeWidth={1.8} d="M15 4h5v5" />
        </svg>
    );
}

export function VerifiedMark() {
    return (
        <svg className="verified x-verified" viewBox="0 0 24 24" aria-label="Verified account">
            <path
                fill="currentColor"
                d="M12 2.2 14.1 4l2.7-.3 1.1 2.5 2.5 1.1-.3 2.7L22 12l-1.9 2.1.3 2.7-2.5 1.1-1.1 2.5-2.7-.3L12 21.8 9.9 20l-2.7.3-1.1-2.5-2.5-1.1.3-2.7L2 12l1.9-2.1-.3-2.7 2.5-1.1L7.2 3.7 9.9 4 12 2.2Zm-1.1 12.7 5-5-1.2-1.2-3.8 3.8-1.7-1.7-1.2 1.2 2.9 2.9Z"
            />
        </svg>
    );
}

export function ArrowIcon({ dir }: { dir: "prev" | "next" }) {
    return (
        <Icon>
            <path
                {...stroke}
                strokeWidth={1.8}
                d={dir === "prev" ? "M15 6 9 12l6 6" : "M9 6l6 6-6 6"}
            />
        </Icon>
    );
}

export function CloseIcon() {
    return (
        <Icon>
            <path {...stroke} strokeWidth={2} d="M6 6l12 12M18 6L6 18" />
        </Icon>
    );
}

export function LocationIcon() {
    return (
        <svg viewBox="0 0 24 24" width="1.2em" height="1.2em" aria-hidden="true">
            <path
                fill="currentColor"
                fillRule="evenodd"
                d="m11.54 22.351.07.04.028.016a.76.76 0 0 0 .723 0l.028-.015.071-.041q.091-.053.255-.153c.217-.133.524-.33.89-.589a19.6 19.6 0 0 0 2.682-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 0 0-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.6 19.6 0 0 0 2.682 2.282 17 17 0 0 0 1.145.742M12 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6"
                clipRule="evenodd"
            />
        </svg>
    );
}

export function MailIcon() {
    return (
        <svg viewBox="0 0 24 24" width="1.2em" height="1.2em" aria-hidden="true">
            <g fill="currentColor">
                <path d="M1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.928 5.493a3 3 0 0 1-3.144 0z" />
                <path d="M22.5 6.908V6.75a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3v.158l9.714 5.978a1.5 1.5 0 0 0 1.572 0z" />
            </g>
        </svg>
    );
}

export function MenuBarsIcon() {
    return (
        <svg className="menu-bars" viewBox="0 0 24 24" width="1.2em" height="1.2em" aria-hidden="true">
            <path {...stroke} d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
        </svg>
    );
}

export function SocialIcon({ kind }: { kind: SocialKind }) {
    if (kind === "github") return <GithubMark />;
    if (kind === "linkedin") return <LinkedinMark />;
    if (kind === "facebook") return <FacebookMark />;
    return <XMark />;
}

export function SearchIcon() {
    return (
        <Icon>
            <path {...stroke} d="m21 21-4.35-4.35m1.85-5.15a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
        </Icon>
    );
}

export function ClockIcon() {
    return (
        <svg viewBox="0 0 24 24" width="1.2em" height="1.2em" aria-hidden="true">
            <path {...stroke} d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
    );
}

export function NotesIcon() {
    return (
        <Icon>
            <path
                {...stroke}
                d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Zm-2.25 11.25h7.5m-7.5 3h4.5"
            />
        </Icon>
    );
}
