import type { ReactNode, Ref } from "react";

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
    return (
        <section id={id} className="section" ref={ref}>
            <div className="section-title">
                {icon}
                <h2>{title}</h2>
                {actions}
            </div>
            {children}
        </section>
    );
}
