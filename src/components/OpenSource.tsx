import { useRef, useState } from "react";
import { CONTRIBUTIONS, VISIBLE_CONTRIBUTIONS, type Contribution } from "../data/portfolio";
import { DemoMark, OpenSourceIcon } from "./icons";

function ContributionItem({ item }: { item: Contribution }) {
    return (
        <li>
            <div>
                <p className="period contribution-meta">
                    <span className={`contribution-badge is-${item.status.toLowerCase()}`}>{item.status}</span>
                    <span>{item.date}</span>
                </p>
                <h3>
                    <a className="company-link" href={item.url} target="_blank" rel="noopener noreferrer">
                        <span>{item.repo}</span>
                        <span className="contribution-pr">#{item.prNumber}</span>
                        <DemoMark />
                    </a>
                </h3>
            </div>
            <ul className="bullets">
                <li>{item.title}</li>
                <li>{item.description}</li>
            </ul>
            {item.stack.length > 0 ? (
                <ul className="chips">
                    {item.stack.map((tech) => (
                        <li key={tech.name}>
                            <a href={tech.href} target="_blank" rel="noopener noreferrer">
                                <img src={tech.icon} alt="" width={12} height={12} loading="lazy" decoding="async" />{" "}
                                {tech.name}
                            </a>
                        </li>
                    ))}
                </ul>
            ) : null}
        </li>
    );
}

export default function OpenSource() {
    const sectionRef = useRef<HTMLElement>(null);
    const [shown, setShown] = useState(VISIBLE_CONTRIBUTIONS);

    const visible = CONTRIBUTIONS.slice(0, shown);
    const hasMore = shown < CONTRIBUTIONS.length;
    const canCollapse = shown > VISIBLE_CONTRIBUTIONS;

    const showMore = () => {
        setShown((current) => Math.min(current + VISIBLE_CONTRIBUTIONS, CONTRIBUTIONS.length));
    };

    const showLess = () => {
        setShown(VISIBLE_CONTRIBUTIONS);
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        sectionRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    };

    return (
        <section id="open-source" className="section" ref={sectionRef}>
            <div className="section-title">
                <OpenSourceIcon />
                <h2>Open Source</h2>
            </div>
            <div className="experience-list">
                <ul className="jobs contributions">
                    {visible.map((item) => (
                        <ContributionItem key={`${item.repo}#${item.prNumber}`} item={item} />
                    ))}
                </ul>
                {CONTRIBUTIONS.length > VISIBLE_CONTRIBUTIONS ? (
                    <button
                        className="see-more"
                        type="button"
                        aria-expanded={canCollapse}
                        onClick={hasMore ? showMore : showLess}
                    >
                        {hasMore ? "See more" : "See less"}
                    </button>
                ) : null}
            </div>
        </section>
    );
}
