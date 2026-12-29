import {
    Fragment,
    useCallback,
    useEffect,
    useId,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
    type CSSProperties,
    type PointerEvent,
    type ReactNode,
    type RefObject,
} from "react";
import { STACK, STACK_ITEM_BY_NAME, type StackName } from "../data/portfolio";
import {
    STACK_META_BY_NAME,
    getRelationshipGroup,
    type ActiveEdge,
} from "../data/stackGraph";
import { ExternalLink } from "./ExternalLink";
import { DemoMark, StackIcon } from "./icons";
import { Section } from "./Section";

type NodeCircle = { x: number; y: number; r: number };
type Measure = { width: number; height: number; nodes: Record<string, NodeCircle> };

const EMPTY_MEASURE: Measure = { width: 0, height: 0, nodes: {} };

function useNodeCircles(containerRef: RefObject<HTMLDivElement | null>, enabled: boolean): Measure {
    const [measure, setMeasure] = useState<Measure>(EMPTY_MEASURE);

    const recompute = useCallback(() => {
        const container = containerRef.current;
        if (!container) return;
        const base = container.getBoundingClientRect();
        const nodes: Record<string, NodeCircle> = {};
        container.querySelectorAll<HTMLElement>("[data-stack-node]").forEach((el) => {
            const name = el.dataset.stackNode;
            if (!name) return;
            const icon = el.querySelector<HTMLElement>("[data-stack-icon]") || el;
            const rect = icon.getBoundingClientRect();
            nodes[name] = {
                x: rect.left - base.left + rect.width / 2,
                y: rect.top - base.top + rect.height / 2,
                r: Math.max(rect.width, rect.height) / 2,
            };
        });
        setMeasure({ width: base.width, height: base.height, nodes });
    }, [containerRef]);

    useLayoutEffect(() => {
        if (!enabled) return;
        recompute();
        const container = containerRef.current;
        if (!container || typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(recompute);
        observer.observe(container);
        window.addEventListener("resize", recompute);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", recompute);
        };
    }, [containerRef, enabled, recompute]);

    return measure;
}

function offsetPoint(
    from: { x: number; y: number },
    to: { x: number; y: number },
    distance: number,
) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    return { x: from.x + (dx / len) * distance, y: from.y + (dy / len) * distance };
}

function buildArrowPath(a: NodeCircle, b: NodeCircle): string {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy) || 1;

    const control = {
        x: (a.x + b.x) / 2,
        y: (a.y + b.y) / 2 + (Math.abs(dy) < 28 ? -Math.min(Math.max(dist * 0.28, 30), 62) : dy > 0 ? -18 : 18),
    };

    const labelClearance = dy < -Math.abs(dx) * 1.1 ? 18 : 0;
    const start = offsetPoint(a, control, a.r + 5);
    const end = offsetPoint(b, control, b.r + 7 + labelClearance);

    return `M ${start.x} ${start.y} Q ${control.x} ${control.y} ${end.x} ${end.y}`;
}

function StackNodeControl({
    name,
    className,
    style,
    pinMode,
    isPinned,
    onEnter,
    onLeave,
    onTogglePin,
    children,
}: {
    name: StackName;
    className: string;
    style?: CSSProperties;
    pinMode: boolean;
    isPinned: boolean;
    onEnter: (name: StackName) => void;
    onLeave: (name: StackName) => void;
    onTogglePin: (name: StackName) => void;
    children: ReactNode;
}) {
    const item = STACK_ITEM_BY_NAME[name];
    const sharedProps = {
        className,
        style,
        "data-stack-node": name,
        onPointerEnter: (event: PointerEvent) => {
            if (event.pointerType === "mouse") onEnter(name);
        },
        onPointerLeave: (event: PointerEvent) => {
            if (event.pointerType === "mouse") onLeave(name);
        },
        onFocus: () => onEnter(name),
        onBlur: () => onLeave(name),
    };
    if (pinMode) {
        return (
            <button
                type="button"
                {...sharedProps}
                aria-pressed={isPinned}
                aria-label={`${name}: ${STACK_META_BY_NAME[name]?.role || "Technology"}`}
                onClick={() => onTogglePin(name)}
            >
                {children}
            </button>
        );
    }
    return (
        <ExternalLink href={item.href} {...sharedProps}>
            {children}
        </ExternalLink>
    );
}

function EdgeOverlay({
    measure,
    activeEdges,
    accent,
}: {
    measure: Measure;
    activeEdges: ActiveEdge[];
    accent: string | null;
}) {
    const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const markerPrimary = `${rawId}-primary`;
    const markerSecondary = `${rawId}-secondary`;

    if (!measure.width || !measure.height || activeEdges.length === 0) return null;
    const primaryColor = accent || "var(--fg)";

    return (
        <svg
            className="stack-svg"
            style={{ "--edge-accent": primaryColor } as CSSProperties}
            width={measure.width}
            height={measure.height}
            viewBox={`0 0 ${measure.width} ${measure.height}`}
            aria-hidden="true"
        >
            <defs>
                <marker
                    id={markerPrimary}
                    viewBox="0 0 10 10"
                    refX="7"
                    refY="5"
                    markerWidth="6.5"
                    markerHeight="6.5"
                    orient="auto"
                >
                    <path d="M 1.5 1.5 L 8.5 5 L 1.5 8.5 z" fill={primaryColor} />
                </marker>
                <marker
                    id={markerSecondary}
                    viewBox="0 0 10 10"
                    refX="7"
                    refY="5"
                    markerWidth="5.5"
                    markerHeight="5.5"
                    orient="auto"
                >
                    <path d="M 1.5 1.5 L 8.5 5 L 1.5 8.5 z" className="stack-arrow-secondary" />
                </marker>
            </defs>

            {[...activeEdges]
                .sort((a, b) => (a.tier === b.tier ? 0 : a.tier === "secondary" ? -1 : 1))
                .map((edge) => {
                    const a = measure.nodes[edge.from];
                    const b = measure.nodes[edge.to];
                    if (!a || !b) return null;
                    const marker = edge.tier === "primary" ? markerPrimary : markerSecondary;
                    return (
                        <path
                            key={`${edge.tier}-${edge.from}-${edge.to}`}
                            d={buildArrowPath(a, b)}
                            className={`stack-edge is-${edge.tier}`}
                            markerEnd={`url(#${marker})`}
                        />
                    );
                })}
        </svg>
    );
}

export default function Stack() {
    const [pinMode, setPinMode] = useState(true);
    const [hovered, setHovered] = useState<StackName | null>(null);
    const [pinned, setPinned] = useState<StackName | null>(null);
    const [measured, setMeasured] = useState(false);
    const gridRef = useRef<HTMLDivElement>(null);

    const activeName = pinMode ? (hovered ?? pinned) : hovered;

    useEffect(() => {
        const onPinStack = (event: Event) => {
            const name = (event as CustomEvent<StackName>).detail;
            if (!name || !STACK_ITEM_BY_NAME[name]) return;
            setPinMode(true);
            setMeasured(true);
            setPinned(name);
        };
        window.addEventListener("portfolio:pin-stack", onPinStack);
        return () => window.removeEventListener("portfolio:pin-stack", onPinStack);
    }, []);

    useEffect(() => {
        if (!pinned) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") setPinned(null);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [pinned]);

    const group = useMemo(() => (activeName ? getRelationshipGroup(activeName) : null), [activeName]);
    const pinnedGroup = useMemo(() => (pinMode && pinned ? getRelationshipGroup(pinned) : null), [pinMode, pinned]);

    const accent = activeName ? STACK_META_BY_NAME[activeName]?.accent || null : null;
    const gridMeasure = useNodeCircles(gridRef, measured);

    const handleEnter = (name: StackName) => {
        setMeasured(true);
        setHovered(name);
    };
    const handleLeave = (name: StackName) => setHovered((current) => (current === name ? null : current));
    const handleTogglePin = (name: StackName) => {
        setMeasured(true);
        setPinned((current) => (current === name ? null : name));
    };

    const nodeClass = (name: string) => {
        const parts = ["stack-node-grid"];
        if (activeName && group) {
            const role = group.roles[name];
            if (role === "focus") parts.push("is-focus");
            else if (role === "parent" || role === "related") parts.push("is-primary-peer");
            else if (role === "sibling") parts.push("is-secondary-peer");
            else parts.push("is-dim");
        }
        if (pinMode && pinned === name) parts.push("is-pinned");
        return parts.join(" ");
    };

    const nodeStyle = (name: string): CSSProperties =>
        ({ "--node-accent": STACK_META_BY_NAME[name]?.accent }) as CSSProperties;

    const pinnedMeta = pinMode && pinned ? STACK_META_BY_NAME[pinned] : null;
    const pinnedItem = pinMode && pinned ? STACK_ITEM_BY_NAME[pinned] : null;

    return (
        <Section
            id="stack"
            title="Stack"
            icon={<StackIcon />}
            actions={
                <div className="stack-mode-switch" role="group" aria-label="Click behavior">
                    <button
                        type="button"
                        className={pinMode ? "is-active" : undefined}
                        aria-pressed={pinMode}
                        onClick={() => setPinMode(true)}
                    >
                        Pin
                    </button>
                    <button
                        type="button"
                        className={!pinMode ? "is-active" : undefined}
                        aria-pressed={!pinMode}
                        onClick={() => {
                            setPinMode(false);
                            setPinned(null);
                        }}
                    >
                        Docs
                    </button>
                </div>
            }
        >
            <div className="stack-stage-grid" ref={gridRef}>
                <EdgeOverlay
                    measure={gridMeasure}
                    activeEdges={group?.edges || []}
                    accent={accent}
                />
                <ul className="stack-grid">
                    {STACK.map((item) => (
                        <li key={item.name}>
                            <StackNodeControl
                                name={item.name}
                                className={nodeClass(item.name)}
                                style={nodeStyle(item.name)}
                                pinMode={pinMode}
                                isPinned={pinned === item.name}
                                onEnter={handleEnter}
                                onLeave={handleLeave}
                                onTogglePin={handleTogglePin}
                            >
                                <span className="stack-node-icon" data-stack-icon>
                                    <img
                                        src={item.icon}
                                        alt=""
                                        width={32}
                                        height={32}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </span>
                                <span className="stack-node-label">{item.name}</span>
                            </StackNodeControl>
                        </li>
                    ))}
                </ul>
            </div>

            {pinnedMeta && pinnedItem && pinnedGroup ? (
                <div className="stack-detail" aria-live="polite">
                    <div className="stack-detail-head">
                        <img src={pinnedItem.icon} alt="" width={16} height={16} />
                        <strong>{pinnedMeta.name}</strong>
                        <span className="stack-detail-sub">
                            {pinnedGroup.parent
                                ? `${pinnedMeta.role} · from ${pinnedGroup.parent}`
                                : pinnedMeta.role}
                        </span>
                        <div className="stack-detail-actions">
                            <ExternalLink href={pinnedItem.href}>
                                Docs <DemoMark />
                            </ExternalLink>
                            <button
                                type="button"
                                className="see-more"
                                aria-label="Close details"
                                onClick={() => setPinned(null)}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                    <p className="stack-detail-desc">
                        {pinnedMeta.summary}
                        {pinnedGroup.projects.length > 0 ? (
                            <>
                                {" Used in "}
                                {pinnedGroup.projects.map((proj, index) => (
                                    <Fragment key={proj.title}>
                                        {index > 0 ? ", " : null}
                                        <button
                                            type="button"
                                            className="stack-project-link"
                                            onClick={() => {
                                                window.dispatchEvent(
                                                    new CustomEvent<number>("portfolio:open-project", {
                                                        detail: proj.index,
                                                    }),
                                                );
                                            }}
                                        >
                                            {proj.title}
                                        </button>
                                    </Fragment>
                                ))}
                                {". "}
                                {pinnedGroup.projects.length > 1 ? (
                                    <button
                                        type="button"
                                        className="stack-project-filter"
                                        onClick={() => {
                                            window.dispatchEvent(
                                                new CustomEvent<string>("portfolio:filter-projects", {
                                                    detail: pinnedMeta.name,
                                                }),
                                            );
                                        }}
                                    >
                                        Filter in Projects
                                    </button>
                                ) : null}
                            </>
                        ) : null}
                    </p>
                </div>
            ) : null}
        </Section>
    );
}
