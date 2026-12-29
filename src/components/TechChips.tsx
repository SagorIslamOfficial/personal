import type { ReactNode } from "react";
import type { StackItem } from "../data/portfolio";
import { ExternalLink } from "./ExternalLink";

export function TechChips({
    items,
    children,
}: {
    items: readonly StackItem[];
    children?: ReactNode;
}) {
    if (items.length === 0 && !children) return null;
    return (
        <ul className="chips">
            {items.map((item) => (
                <li key={item.name}>
                    <ExternalLink href={item.href}>
                        <img src={item.icon} alt="" width={12} height={12} loading="lazy" decoding="async" />{" "}
                        {item.name}
                    </ExternalLink>
                </li>
            ))}
            {children}
        </ul>
    );
}
