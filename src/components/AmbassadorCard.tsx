import type { CreateTypes } from "canvas-confetti";
import {
  type Ref,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Confetti from "react-canvas-confetti";
import { createPortal } from "react-dom";

import { classes } from "../utils/classes";
import { calculateAge, formatDate, isBirthday } from "../utils/dateManager";
import { camelToKebab } from "../utils/helpers";

import { useAmbassador } from "../hooks/useAmbassadors";

import moderatorBadge from "../assets/mod.svg";
import partyHat from "../assets/party.svg";

import IconBack from "./icons/IconBack";
import IconExternal from "./icons/IconExternal";
import IconInfo from "./icons/IconInfo";

import Dogear from "./Dogear";
import Ring from "./Ring";
import TiltCard, { TiltCardGlare } from "./TiltCard";
import Tooltip from "./Tooltip";

const headingClass = "text-base text-alveus-green-400";
const rowClass = "flex flex-wrap gap-x-6 gap-y-1 [&>*]:mr-auto";

const stringifyLifespan = (value: number | { min: number; max: number }) => {
  return typeof value === "number" ? `${value}` : `${value.min}-${value.max}`;
};

export interface AmbassadorCardProps {
  ambassador: string;
  onClose?: () => void;
  className?: string;
  ref?: Ref<HTMLDivElement>;
  disableCardEffects?: boolean;
  disableTilt?: boolean;
  forceBirthdayEffects?: boolean;
}

export default function AmbassadorCard(props: AmbassadorCardProps) {
  const {
    ambassador: ambassadorKey,
    onClose,
    className,
    ref,
    disableCardEffects,
    disableTilt,
    forceBirthdayEffects,
    ...extras
  } = props;
  const ambassador = useAmbassador(ambassadorKey);

  const [flipped, setFlipped] = useState(false);
  const showingFact = !!ambassador?.fact && flipped;
  const dogearRef = useRef<HTMLButtonElement>(null);
  const focusOnFlipRef = useRef(false);
  const flipCard = useCallback(() => {
    focusOnFlipRef.current = true;
    setFlipped((prev) => !prev);
  }, []);
  useLayoutEffect(() => {
    if (focusOnFlipRef.current) {
      focusOnFlipRef.current = false;
      dogearRef.current?.focus({ preventScroll: true });
    }
  }, [showingFact]);

  const mod =
    window?.Twitch?.ext?.viewer?.role === "broadcaster" ||
    window?.Twitch?.ext?.viewer?.role === "moderator";

  const birthday =
    forceBirthdayEffects || (ambassador?.birth && isBirthday(ambassador.birth));
  const age = ambassador?.birth ? calculateAge(ambassador.birth) : "Unknown";
  const birth = ambassador?.birth ? formatDate(ambassador.birth) : "Unknown";

  const internalRef = useRef<HTMLDivElement>(null);
  const callbackRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (ref) {
        if (typeof ref === "function") ref(node);
        else ref.current = node;
      }
      internalRef.current = node;
    },
    [ref],
  );

  const timeoutRef = useRef<NodeJS.Timeout>(null);
  const confettiInit = useCallback(
    ({ confetti }: { confetti: CreateTypes }) => {
      const node = internalRef.current;
      if (!node) return;

      timeoutRef.current = setTimeout(() => {
        const rect = node.getBoundingClientRect();
        const origin = {
          x: (rect.x + rect.width / 2) / window.innerWidth,
          y: (rect.y + rect.height / 2) / window.innerHeight,
        };

        confetti({
          spread: 26,
          startVelocity: 55,
          origin,
          particleCount: Math.floor(200 * 0.25),
        });
        confetti({
          spread: 60,
          origin,
          particleCount: Math.floor(200 * 0.2),
        });
        confetti({
          spread: 100,
          decay: 0.91,
          scalar: 0.8,
          origin,
          particleCount: Math.floor(200 * 0.35),
        });
        confetti({
          spread: 120,
          startVelocity: 25,
          decay: 0.92,
          scalar: 1.2,
          origin,
          particleCount: Math.floor(200 * 0.1),
        });
        confetti({
          spread: 120,
          startVelocity: 45,
          origin,
          particleCount: Math.floor(200 * 0.1),
        });
      }, 500);
    },
    [],
  );
  useEffect(() => () => clearTimeout(timeoutRef.current ?? undefined), []);

  if (!ambassador) return null;

  const tiltDisabled = disableCardEffects || disableTilt;
  const cornerClass = ambassador.fact ? "ambassador-card-corner" : undefined;
  const glare = !tiltDisabled && <TiltCardGlare className={cornerClass} />;
  const flipFaceClass = classes(
    "backface-hidden",
    !disableCardEffects &&
      "motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-in-out",
  );
  const cardBackdrop = (
    <div className="pointer-events-none absolute inset-0 -z-10 drop-shadow-xl">
      <div
        className={classes(
          "pointer-events-auto absolute inset-0 rounded-lg bg-alveus-green-900",
          cornerClass,
        )}
      >
        <Ring />
      </div>
    </div>
  );
  const birthdayHat = birthday && (
    <img
      src={partyHat}
      alt=""
      className="absolute top-0 left-1/2 z-10 h-auto w-16 -translate-x-1/2 -translate-y-[85%]"
    />
  );
  const learnMore = (
    <p className="italic">
      Learn more about {ambassador.name} on the{" "}
      <a
        href={`https://www.alveussanctuary.org/ambassadors/${camelToKebab(ambassadorKey)}`}
        rel="noreferrer"
        target="_blank"
        className="text-nowrap text-alveus-green-200 transition-colors hover:text-highlight focus:text-highlight"
      >
        <span className="underline">Alveus Sanctuary website</span>{" "}
        <IconExternal className="mb-0.5 inline-block" size={12} />
      </a>
    </p>
  );
  const footer = (back: boolean) => (
    <div className="flex shrink-0 items-center">
      <div className="min-w-0 flex-1 p-2">{learnMore}</div>
      {ambassador.fact && (
        <Dogear
          cardRef={internalRef}
          ref={showingFact === back ? dogearRef : undefined}
          flipped={back}
          onClick={flipCard}
        />
      )}
    </div>
  );

  return (
    <TiltCard
      disabled={tiltDisabled}
      className={classes(
        "relative isolate flex max-h-full min-h-[min(28rem,100%)] w-80 max-w-full flex-col rounded-lg text-xs",
        !tiltDisabled && "mb-4",
        ambassador.fact && "ambassador-card-with-dogear perspective-[900px]",
        className,
      )}
      data-transparent-clicks="true"
      ref={callbackRef}
      {...extras}
    >
      {birthday &&
        createPortal(
          <Confetti
            onInit={confettiInit}
            globalOptions={{ disableForReducedMotion: true }}
            className="absolute inset-0 -z-10 h-full w-full"
          />,
          document.body,
        )}

      <div
        inert={showingFact}
        className={classes(
          "relative isolate flex min-h-0 flex-auto flex-col rounded-lg",
          ambassador.fact &&
            classes(flipFaceClass, showingFact ? "rotate-y-180" : "rotate-y-0"),
        )}
      >
        {cardBackdrop}
        {birthdayHat}
        <div className="flex min-h-0 flex-auto flex-col overflow-y-clip rounded-lg">
          <img
            className="max-h-32 w-full rounded-t-lg object-cover transition-[max-height] duration-700 ease-in-out hover:max-h-96 active:max-h-96"
            src={ambassador.image.src}
            alt={ambassador.image.alt}
            style={{
              objectPosition: ambassador.image.position,
            }}
            loading="lazy"
          />

          <div className="relative flex w-full items-center justify-center bg-alveus-green px-8 py-1">
            {onClose && (
              <button
                className="absolute left-0 p-1 transition-colors hover:text-highlight active:text-highlight sm:hidden"
                onClick={onClose}
                type="button"
                aria-label="Close"
              >
                <IconBack size={20} alt="Back arrow" />
              </button>
            )}

            <h2 className="text-base text-balance text-white">
              {ambassador.name}
            </h2>
          </div>
          <div className="mb-2 flex min-h-0 flex-auto scrollbar-thin scrollbar-thumb-alveus-green scrollbar-track-alveus-green-900 flex-col gap-1 overflow-y-auto p-2">
            {mod && (
              <div className="flex items-center gap-2">
                <img
                  className="h-6 w-6 object-cover"
                  src={moderatorBadge}
                  alt="Moderator badge"
                />
                <p>
                  Show this card to everyone by using{" "}
                  <code>!{ambassador.commands[0]}</code> in chat.
                </p>
              </div>
            )}

            <div>
              <h3 className={headingClass}>Species</h3>
              <p>{ambassador.species.name}</p>
              <p>
                <i>{ambassador.species.scientificName}</i>{" "}
                <span className="text-alveus-green-200">
                  ({ambassador.species.class.title})
                </span>
              </p>
            </div>

            <div className={rowClass}>
              <div>
                <h3 className={headingClass}>Sex</h3>
                <p>{ambassador.sex || "Unknown"}</p>
              </div>
              <div>
                <h3 className={headingClass}>Age</h3>
                <p>
                  {age[0] === "~" && (
                    <span className="text-base leading-none" title="Approx.">
                      ~
                    </span>
                  )}
                  {age.slice(age[0] === "~" ? 1 : 0)}
                </p>
              </div>
              <div>
                <h3 className={headingClass}>Birthday</h3>
                <p>
                  {birth[0] === "~" && (
                    <span className="text-base leading-none" title="Approx.">
                      ~
                    </span>
                  )}
                  {birth.slice(birth[0] === "~" ? 1 : 0)}
                </p>
              </div>
            </div>

            <div>
              <h3 className={headingClass}>Story</h3>
              <p>{ambassador.story}</p>
            </div>

            <div>
              <h3 className={headingClass}>Conservation Mission</h3>
              <p>{ambassador.mission}</p>
            </div>

            <div>
              <Tooltip
                text="An objective assessment system for classifying the status of plants, animals, and other organisms threatened with extinction."
                maxWidth="18rem"
                fontSize="0.9rem"
              >
                {(trigger) => (
                  <div {...trigger} className="inline-flex items-center gap-2">
                    <h3 className={headingClass}>Conservation Status</h3>
                    <IconInfo
                      size={20}
                      className="rounded-full text-alveus-green-400 outline-highlight transition-[outline] hover:outline-3"
                    />
                  </div>
                )}
              </Tooltip>
              <p>
                IUCN:{" "}
                {ambassador.species.iucn.id &&
                ambassador.species.iucn.assessment ? (
                  <a
                    href={`https://www.iucnredlist.org/species/${ambassador.species.iucn.id}/${ambassador.species.iucn.assessment}`}
                    rel="noreferrer"
                    target="_blank"
                    className="text-nowrap text-alveus-green-200 transition-colors hover:text-highlight focus:text-highlight"
                  >
                    <span className="underline">
                      {ambassador.species.iucn.title}
                    </span>{" "}
                    <IconExternal className="mb-0.5 inline-block" size={12} />
                  </a>
                ) : (
                  ambassador.species.iucn.title
                )}
              </p>
            </div>

            <div>
              <h3 className={headingClass}>Native To</h3>
              <p>{ambassador.species.native}</p>
            </div>

            <div>
              <h3 className={headingClass}>Species Lifespan</h3>
              <p>
                Wild:{" "}
                {typeof ambassador.species.lifespan.wild === "string" ? (
                  ambassador.species.lifespan.wild
                ) : (
                  <>
                    <span className="text-base leading-none" title="Approx.">
                      ~
                    </span>
                    {stringifyLifespan(ambassador.species.lifespan.wild)} years
                  </>
                )}
              </p>
              <p>
                Captivity:{" "}
                {typeof ambassador.species.lifespan.captivity === "string" ? (
                  ambassador.species.lifespan.captivity
                ) : (
                  <>
                    <span className="text-base leading-none" title="Approx.">
                      ~
                    </span>
                    {stringifyLifespan(ambassador.species.lifespan.captivity)}{" "}
                    years
                  </>
                )}
              </p>
            </div>

            <div className={rowClass}>
              <div>
                <h3 className={headingClass}>Enclosure</h3>
                <p>
                  <a
                    href={`https://www.alveussanctuary.org/ambassadors#enclosures:${camelToKebab(ambassador.enclosure.key)}`}
                    rel="noreferrer"
                    target="_blank"
                    className="text-nowrap text-alveus-green-200 transition-colors hover:text-highlight focus:text-highlight"
                  >
                    <span className="underline">
                      {ambassador.enclosure.title}
                    </span>{" "}
                    <IconExternal className="mb-0.5 inline-block" size={12} />
                  </a>
                </p>
              </div>
              <div>
                <h3 className={headingClass}>Arrived at Alveus</h3>
                <p>
                  {ambassador.arrival
                    ? formatDate(ambassador.arrival, false)
                    : "Unknown"}
                </p>
              </div>
            </div>
          </div>
        </div>
        {footer(false)}
        {glare}
      </div>

      {ambassador.fact && (
        <div
          inert={!showingFact}
          className={classes(
            "absolute inset-0 isolate flex min-h-0 flex-col rounded-lg",
            flipFaceClass,
            showingFact ? "rotate-y-0" : "-rotate-y-180",
          )}
        >
          {cardBackdrop}
          {birthdayHat}
          <div className="relative flex w-full shrink-0 items-center justify-center rounded-t-lg bg-alveus-green px-8 py-1">
            <button
              className="absolute left-0 p-1 transition-colors hover:text-highlight active:text-highlight"
              onClick={flipCard}
              type="button"
              aria-label="Flip back to ambassador details"
            >
              <IconBack size={20} alt="Back arrow" />
            </button>
            <h2 className="text-base text-balance text-white">
              {ambassador.name}
            </h2>
          </div>
          <div className="flex min-h-0 flex-auto scrollbar-thin scrollbar-thumb-alveus-green scrollbar-track-alveus-green-900 flex-col justify-center-safe overflow-y-auto p-2 text-center">
            <h3 className={headingClass}>Did you know?</h3>
            <p className="text-sm text-alveus-green-200">{ambassador.fact}</p>
          </div>
          {footer(true)}
          {glare}
        </div>
      )}
    </TiltCard>
  );
}
