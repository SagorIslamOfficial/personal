import { SITE } from "../data/portfolio";
import { GithubMark } from "./icons";

export default function Footer() {
    return (
        <footer className="section footer">
            <a href={SITE.github} target="_blank" rel="noopener noreferrer">
                <GithubMark />
                See it all on GitHub
            </a>
            <span>© Copyright 2026 - All rights reserved</span>
        </footer>
    );
}
