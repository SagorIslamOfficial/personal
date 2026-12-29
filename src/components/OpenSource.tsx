import { CONTRIBUTIONS, VISIBLE_CONTRIBUTIONS, type Contribution } from "../data/portfolio";
import { useExpandableList } from "../lib/useExpandableList";
import { ExternalLink } from "./ExternalLink";
import { DemoMark, OpenSourceIcon } from "./icons";
import { Section } from "./Section";
import { SeeMoreButton } from "./SeeMoreButton";
import { TechChips } from "./TechChips";

function ContributionItem({ item }: { item: Contribution }) {
    return (
        <li>
            <div>
                <p className="period contribution-meta">
                    <span className={`contribution-badge is-${item.status.toLowerCase()}`}>{item.status}</span>
                    <span>{item.date}</span>
                </p>
                <h3>
                    <ExternalLink className="company-link" href={item.url}>
                        <span>{item.repo}</span>
                        <span className="contribution-pr">#{item.prNumber}</span>
                        <DemoMark />
                    </ExternalLink>
                </h3>
            </div>
            <ul className="bullets">
                <li>{item.title}</li>
                <li>{item.description}</li>
            </ul>
            <TechChips items={item.stack} />
        </li>
    );
}

export default function OpenSource() {
    const { sectionRef, visible, hasMore, canCollapse, toggle } = useExpandableList(
        CONTRIBUTIONS,
        VISIBLE_CONTRIBUTIONS,
    );

    return (
        <Section id="open-source" title="Open Source" icon={<OpenSourceIcon />} ref={sectionRef}>
            <div className="experience-list">
                <ul className="jobs contributions">
                    {visible.map((item) => (
                        <ContributionItem key={`${item.repo}#${item.prNumber}`} item={item} />
                    ))}
                </ul>
                {CONTRIBUTIONS.length > VISIBLE_CONTRIBUTIONS ? (
                    <SeeMoreButton
                        expanded={canCollapse}
                        label={hasMore ? "See more" : "See less"}
                        onClick={toggle}
                    />
                ) : null}
            </div>
        </Section>
    );
}
