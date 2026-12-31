import Tooltip from "./Tooltip";

export default function Dogear({
  flipped,
  onClick,
}: {
  flipped: boolean;
  onClick: () => void;
}) {
  const label = flipped
    ? "Flip back to ambassador details"
    : "Flip to see fact";

  return (
    <Tooltip text={label}>
      {(trigger) => (
        <button
          {...trigger}
          data-dogear
          data-transparent-clicks="true"
          className="relative z-20 size-11 shrink-0 self-end rounded-br-lg outline-offset-[-2px] outline-highlight focus-visible:outline-2"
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
  );
}
