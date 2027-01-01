import { SITE } from "../data/portfolio";
import { ExternalLink } from "./ExternalLink";
import { GithubMark } from "./icons";

export default function Footer() {
    return (
        <footer className="section footer">
            <ExternalLink href={SITE.github}>
                <GithubMark />
                See it all on GitHub
            </ExternalLink>
            <span>© Copyright {new Date().getFullYear()} - All rights reserved</span>
        </footer>
    );
}
