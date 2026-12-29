import { ArrowIcon } from "./icons";

export function GalleryNotch({
    index,
    total,
    label,
    onStep,
}: {
    index: number;
    total: number;
    label: string;
    onStep: (delta: number) => void;
}) {
    return (
        <div className="project-notch">
            <span>
                {index + 1} / {total} · {label}
            </span>
            <div className="project-notch-arrows">
                <button type="button" aria-label="Previous preview" onClick={() => onStep(-1)}>
                    <ArrowIcon dir="prev" />
                </button>
                <button type="button" aria-label="Next preview" onClick={() => onStep(1)}>
                    <ArrowIcon dir="next" />
                </button>
            </div>
        </div>
    );
}
