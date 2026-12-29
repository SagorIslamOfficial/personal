import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { copyText } from "../lib/clipboard";

export function Section({
    id,
    title,
    icon,
    actions,
    ref,
    children,
}: {
    id: string;
    title: string;
    icon: ReactNode;
    actions?: ReactNode;
    ref?: Ref<HTMLElement>;
    children: ReactNode;
}) {
    const [copied, setCopied] = useState(false);
    const timerRef = useRef(0);

    useEffect(() => () => window.clearTimeout(timerRef.current), []);

    const copyAnchor = () => {
        const url = `${window.location.origin}${window.location.pathname}${window.location.search}#${id}`;
        void copyText(url).then((ok) => {
            if (!ok) return;
            window.history.replaceState(null, "", `#${id}`);
            setCopied(true);
            window.clearTimeout(timerRef.current);
            timerRef.current = window.setTimeout(() => setCopied(false), 1800);
        });
    };

    return (
        <section id={id} className="section" ref={ref}>
            <div className="section-title">
                {icon}
                <h2>{title}</h2>
                <button
                    type="button"
                    className={`section-anchor${copied ? " is-copied" : ""}`}
                    aria-label={copied ? `${title} link copied` : `Copy link to ${title}`}
                    title={copied ? "Copied!" : `Copy link to #${id}`}
                    onClick={copyAnchor}
                >
                    {copied ? "Copied" : "#"}
                </button>
                {actions}
            </div>
            {children}
        </section>
    );
}
