import Tooltip from "./Tooltip";

export default function Dogear(props: { onClick?: () => void }) {
  return (
    <Tooltip text="Click me to flip the card!">
      {(trigger) => (
        <button
          {...trigger}
          className="absolute top-0 right-0 z-20 m-0 h-5 w-5 bg-transparent p-0"
          style={{ outline: "none" }}
          onClick={props.onClick}
          aria-label="Dogear"
          type="button"
        >
          {/* Credits to https://codepen.io/rachelslurs/pen/xxoPKLg */}
          <div
            className="absolute top-0 right-0 w-0 border-13 border-solid border-t-transparent border-r-transparent border-b-alveus-green border-l-alveus-green transition-all duration-300 ease-in-out hover:scale-[1.6] sm:border-15 md:border-18 lg:border-20"
            style={{
              boxShadow: "-4px 4px 2px rgba(0,0,0,0.3)",
            }}
          />
        </button>
      )}
    </Tooltip>
  );
}
