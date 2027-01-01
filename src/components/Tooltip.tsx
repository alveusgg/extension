import {
  type FocusEvent,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import { classes } from "../utils/classes";
import { mutableDOMRect } from "../utils/dom";

// Must be spread onto the element that triggers the tooltip
type TooltipTriggerProps = Pick<
  HTMLAttributes<HTMLElement>,
  "onMouseEnter" | "onFocus" | "onMouseLeave" | "onBlur" | "aria-describedby"
>;

interface TooltipProps {
  text: string;
  children: (props: TooltipTriggerProps) => ReactNode;
  fontSize?: string;
  maxWidth?: string;
  anchorBounds?: RefObject<HTMLElement | null>;
}

const Tooltip = (props: TooltipProps) => {
  const { text, children, fontSize, maxWidth, anchorBounds } = props;

  const id = useId();
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [above, setAbove] = useState(false);
  const [triangleMargin, setTriangleMargin] = useState<string>();

  // On hover, compute position of tooltip and show it
  const handleEnter = useCallback(
    (e: MouseEvent<HTMLElement> | FocusEvent<HTMLElement>) => {
      if (!tooltipRef.current) return;
      setShow(true);

      if (anchorBounds) {
        const bounds =
          anchorBounds.current?.getBoundingClientRect() ??
          e.currentTarget.getBoundingClientRect();
        setAbove(
          bounds.right + 10 + tooltipRef.current.offsetWidth >
            window.innerWidth,
        );
        return;
      }

      const target = e.currentTarget as HTMLElement;
      const rect = mutableDOMRect(target.getBoundingClientRect());

      const offsetRect = target.offsetParent?.getBoundingClientRect();
      if (offsetRect) {
        rect.top -= offsetRect.top;
        rect.bottom -= offsetRect.top;
        rect.left -= offsetRect.left;
        rect.right -= offsetRect.left;
      }

      const tooltipRect = tooltipRef.current.getBoundingClientRect();

      if (rect.right + tooltipRect.width > window.innerWidth) {
        // If the tooltip box is past the right edge of the page, position it to the top
        setAbove(true);
        setPosition({
          top: rect.top - rect.height / 2 - tooltipRect.height,
          left: window.innerWidth / 2 - tooltipRect.width / 2,
        });
        // Calculate margin so triangle will be pointing to info icon
        setTriangleMargin(`0 ${window.innerWidth / 2 - rect.right + 5}px 0 0`);
      } else {
        // Position tooltip to the left
        setAbove(false);
        setPosition({
          top: rect.top + rect.height / 2 - tooltipRect.height / 2,
          left: rect.right + 10,
        });
        // Have the triangle be in the center of the tooltip
        setTriangleMargin("-5px 0 0");
      }
    },
    [anchorBounds],
  );

  // Compute the style of the tooltip
  const style = useMemo(
    () => ({
      opacity: show ? 1 : 0,
      top: anchorBounds ? undefined : position.top,
      left: anchorBounds ? undefined : position.left,
      maxWidth,
      fontSize,
    }),
    [show, anchorBounds, position, maxWidth, fontSize],
  );

  return (
    <>
      {children({
        onMouseEnter: handleEnter,
        onFocus: handleEnter,
        onMouseLeave: () => setShow(false),
        onBlur: () => setShow(false),
        "aria-describedby": id,
      })}
      <div
        className={classes(
          "pointer-events-none z-10 w-max rounded-lg bg-black/50 p-2 shadow-lg backdrop-blur-sm transition-opacity",
          anchorBounds
            ? above
              ? "absolute right-0 bottom-full mb-1"
              : "absolute top-1/2 left-full ml-2.5 -translate-y-1/2"
            : "fixed",
        )}
        ref={tooltipRef}
        style={style}
        id={id}
        role="tooltip"
      >
        <div
          className={classes(
            "absolute border-[5px] border-solid border-transparent",
            above
              ? classes(
                  "top-full border-t-black/50",
                  anchorBounds ? "right-4" : "right-1/2",
                )
              : classes(
                  "top-1/2 right-full border-r-black/50",
                  anchorBounds && "-translate-y-1/2",
                ),
          )}
          style={{ margin: triangleMargin }}
        />
        {text}
      </div>
    </>
  );
};

export default Tooltip;
