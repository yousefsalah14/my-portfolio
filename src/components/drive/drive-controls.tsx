import { useEffect, type PointerEvent, type RefObject } from "react";
import type { Locale } from "@/lib/locale";
import type { Control, Driver } from "./driver";
import { driveCopy, nitroCapacity } from "./route";
import styles from "./drive.module.css";

const paths = {
  nitro: "M14 2 4 14h7l-1 8 10-12h-7l1-8Z",
  flag: "M5 21V4m0 1c5-6 9 4 15-1v10c-6 5-10-5-15 1m5-12v10m5-8v10M5 10c5-6 9 4 15-1",
  trophy: "M7 3h10v6a5 5 0 0 1-10 0V3ZM7 5H3v1a5 5 0 0 0 5 5m9-6h4v1a5 5 0 0 1-5 5m-4 3v5m-4 2h8",
  brake: "M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0M4 5Q-2 12 4 19M20 5Q26 12 20 19M12 8v5m0 3v.1",
  race: "m3 13 9-8 9 8m-18 6 9-8 9 8",
  map: "M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6 3V5",
  garage: "M3 10l2-6h14l2 6M2 11h20v7H2zM5 14h2m10 0h2M4 18v2h2v-2m12 0v2h2v-2",
  horn: "M3 10h5l9-6v16l-9-6H3zM6 14l2 6h4l-2-5m10-7q4 4 0 8",
  sound: "M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14",
  silent: "M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6",
  left: "M20 12H4m7-7-7 7 7 7",
  right: "M4 12h16m-7-7 7 7-7 7",
  exit: "M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5",
  star: "M12 2l3 6.4 7 .9-5 5 1.1 7-6.1-3.4-6.1 3.4 1.1-7-5-5 7-.9z",
  pause: "M8 5v14h2V5zm6 0v14h2V5z",
};

export function Icon({ kind }: { kind: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill={kind === "star" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[kind]} />
    </svg>
  );
}

const keys: Record<string, Control> = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "accelerate",
  KeyW: "accelerate",
  ArrowDown: "brake",
  KeyS: "brake",
  Space: "brake",
};

type Props = {
  locale: Locale;
  engine: RefObject<Driver | null>;
  enabled: boolean;
  driving: boolean;
  startRace: boolean;
  muted: boolean;
  charge: number;
  firing: boolean;
  map: () => void;
  garage: () => void;
  stop: () => void;
};

export function DriveControls({
  locale,
  engine,
  enabled,
  driving,
  startRace,
  muted,
  charge,
  firing,
  map,
  garage,
  stop,
}: Props) {
  const copy = driveCopy[locale];
  const charged = charge === nitroCapacity;
  const nitroLabel = firing ? copy.active : charged ? copy.charged : copy.nitro;
  useEffect(() => {
    if (!enabled) return;
    function keyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.altKey || event.metaKey || event.target instanceof HTMLSelectElement) return;
      const code = event.code === "NumpadEnter" ? "Enter" : event.code;
      if ((code === "Space" || code === "Enter") && (event.target as Element)?.closest("a,button")) return;
      const control = keys[code];
      if (!control && !["KeyN", "KeyH", "KeyM", "KeyG", "KeyE", "Enter", "Escape"].includes(code)) return;
      event.preventDefault();
      if (event.repeat) return;
      if (control) engine.current?.press(control);
      else if (code === "KeyN") engine.current?.nitro();
      else if (code === "KeyH" || code === "Enter") engine.current?.honk();
      else if (code === "KeyG") garage();
      else if (code === "KeyE") stop();
      else map();
    }
    function keyUp(event: KeyboardEvent) {
      const control = keys[event.code];
      if (control) engine.current?.release(control);
    }
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    return () => {
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
    };
  }, [enabled, engine, map, garage, stop]);

  function button(control: Control, shortcut?: string) {
    const pedal = control === "accelerate";
    const kind = pedal ? "race" : control;
    const label = pedal && startRace ? copy.start : copy[control];
    const steeringKeys =
      control === "left" ? "ArrowLeft A" : control === "right" ? "ArrowRight D" : undefined;
    const release = () => engine.current?.release(control);
    return (
      <button
        disabled={!enabled}
        className={styles[kind]}
        aria-label={label}
        aria-keyshortcuts={steeringKeys}
        title={steeringKeys && label + " (" + (control === "left" ? "← / A" : "→ / D") + ")"}
        aria-pressed={pedal ? driving : undefined}
        onPointerDown={(event: PointerEvent<HTMLButtonElement>) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          engine.current?.press(control);
        }}
        onPointerUp={() => {
          if (pedal) engine.current?.activateAudio();
          release();
        }}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onClick={(event) => {
          // Keyboard and screen-reader activation has no preceding pointer event.
          if (event.detail === 0) {
            engine.current?.press(control);
            release();
          }
        }}
      >
        <Icon kind={kind} />
        {shortcut && (
          <>
            {label} <kbd>{shortcut}</kbd>
          </>
        )}
      </button>
    );
  }
  return (
    <div
      className={styles.controls}
      dir="ltr"
      onClick={(event) => {
        if (event.detail) event.currentTarget.closest("main")?.focus({ preventScroll: true });
      }}
    >
      <div className={styles.steering}>
        {button("left")}
        <button
          className={styles.horn}
          disabled={!enabled || muted}
          title={copy.horn + " (Enter / H)"}
          aria-keyshortcuts="Enter H"
          aria-label={copy.horn}
          onClick={() => engine.current?.honk()}
        >
          <Icon kind="horn" />
          <kbd>↵</kbd>
        </button>
        <button
          className={styles.nitro}
          data-ready={charged}
          data-firing={firing}
          disabled={!enabled || !charged || !driving || firing}
          title={nitroLabel + " (N)"}
          aria-keyshortcuts="N"
          aria-label={nitroLabel + " " + charge + "/" + nitroCapacity}
          onClick={() => engine.current?.nitro()}
        >
          <span>
            <Icon kind="nitro" />
            {copy.nitro}
            <kbd>N</kbd>
          </span>
          <span aria-hidden="true" className={styles.tank}>
            {Array.from({ length: nitroCapacity }, (_, i) => (
              <i key={i} data-lit={charge > i} />
            ))}
          </span>
        </button>
        {button("right")}
      </div>
      <div className={styles.pedals}>
        {button("brake", "↓")}
        {button("accelerate", "↑")}
      </div>
    </div>
  );
}
