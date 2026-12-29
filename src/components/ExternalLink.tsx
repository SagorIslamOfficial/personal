import type { ComponentPropsWithoutRef } from "react";

export function ExternalLink(props: Omit<ComponentPropsWithoutRef<"a">, "target" | "rel">) {
    return <a target="_blank" rel="noopener noreferrer" {...props} />;
}
