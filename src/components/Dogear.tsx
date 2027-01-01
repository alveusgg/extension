import type { Ref, RefObject } from "react";

import Tooltip from "./Tooltip";

export default function Dogear({
  flipped,
  onClick,
  ref,
  cardRef,
}: {
  flipped: boolean;
  onClick: () => void;
  ref?: Ref<HTMLButtonElement>;
  cardRef: RefObject<HTMLDivElement | null>;
}) {
  const label = flipped
    ? "Flip back to ambassador details"
    : "Flip to see fact";

  return (
    <div className="relative z-20 flex shrink-0 self-end">
      <Tooltip text={label} anchorBounds={cardRef}>
        {(trigger) => (
          <button
            {...trigger}
            ref={ref}
            data-dogear
            className="relative size-11 rounded-br-lg outline-offset-[-2px] outline-highlight focus-visible:outline-2"
            onClick={onClick}
            aria-label={label}
            type="button"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 drop-shadow-[-2px_-2px_2px_rgba(0,0,0,0.3)]"
            >
              <span className="ambassador-card-fold absolute rounded-tl-lg" />
            </span>
          </button>
        )}
      </Tooltip>
    </div>
  );
}
