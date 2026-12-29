export function SeeMoreButton({
    expanded,
    label,
    onClick,
}: {
    expanded: boolean;
    label?: string;
    onClick: () => void;
}) {
    return (
        <button className="see-more" type="button" aria-expanded={expanded} onClick={onClick}>
            {label ?? (expanded ? "See less" : "See more")}
        </button>
    );
}
