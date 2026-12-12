import { useState } from "react";
import type { Locale } from "@/lib/locale";
import { driveCopy, leg, numberLabel, type Stop } from "./route";
import { Icon } from "./drive-controls";
import styles from "./drive.module.css";

// Each bend ends at a station. Its two controls keep the road vertical under the pin.
const xs = [82, 132, 314, 258, 78, 129, 315];
const start = { x: 20, y: -14 };
const pin = (i: number) => ({ x: xs[i], y: 44 + i * 64 });

type Props = {
  locale: Locale;
  stops: Stop[];
  current: number;
  progress: number;
  ready: boolean;
  visited: string[];
  park: (i: number) => void;
  depart: (i: number) => void;
};

export function CircuitMap({ locale, stops, current, progress, ready, visited, park, depart }: Props) {
  const copy = driveCopy[locale];
  const [selection, select] = useState(current);
  const destination = stops[selection];
  const bends = stops.map((_, index) => {
    const { x, y } = pin(index);
    const previous = index ? pin(index - 1) : start;
    return ["C", previous.x, y - 26, x, y - 38, x, y].join(" ");
  });
  const road = "M20 -14 " + bends.join(" ");
  const from = current ? pin(current - 1) : start;
  const to = pin(current);
  const t = progress,
    u = 1 - t;
  const carX = from.x + (to.x - from.x) * t * t * (3 - 2 * t);
  const carY =
    u * u * u * from.y + 3 * u * u * t * (to.y - 26) + 3 * u * t * t * (to.y - 38) + t * t * t * to.y;

  return (
    <>
      <div className={styles.mapHeading}>
        <h2 id="drive-heading" tabIndex={-1}>
          {copy.title}
        </h2>
        <small dir="ltr">{((leg * stops.length) / 1000).toFixed(2)} km</small>
      </div>
      <div className={styles.course} dir="ltr" role="group" aria-label={copy.map}>
        <svg viewBox="0 0 400 472" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <pattern
              id="blocks"
              width="88"
              height="78"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-19)"
            >
              <rect width="88" height="78" fill="#0f2631" />
              <path
                fill="#203c45"
                d="M3 3h27v44H3zM34 3h49v17H34zM34 24h16v23H34zM54 24h29v23H54zM3 51h50v22H3zM57 51h26v22H57z"
              />
              <path fill="#304c51" d="M7 8h18v6H7zM39 7h16v8H39zM61 54h18v14H61z" />
            </pattern>
            <pattern id="finish" width="14" height="14" patternUnits="userSpaceOnUse">
              <path fill="#eefaf0" d="M0 0h7v7H0zM7 7h7v7H7z" />
            </pattern>
          </defs>
          <rect width="400" height="472" fill="url(#blocks)" />
          <g fill="none">
            <path d="M-20 227L450 50M12 -14L380 472M-20 406L414 220" stroke="#486268" strokeWidth="4" />
            <path d="M262 -20C260 150 117 110 181 272S407 344 397 490" stroke="#157190" strokeWidth="50" />
            <path d="M262 -20C260 150 117 110 181 272S407 344 397 490" stroke="#12485e" strokeWidth="44" />
            <path d={road} stroke="#09161f" strokeWidth="29" />
            <path d={road} stroke="#b0ccc5" strokeWidth="21" />
            <path d={road} stroke="#344551" strokeWidth="17" />
            <path d={road} stroke="#f9f4d8" strokeWidth="2" strokeDasharray="6 6" />
            {current > 0 && (
              <path d={"M20 -14 " + bends.slice(0, current).join(" ")} stroke="#49ebbe" strokeWidth="6" />
            )}
          </g>
          <path fill="#f5ba60" d="M304 68l22-39 22 39zM338 68l15-26 16 26z" />
          <path fill="#9e6e43" d="M326 29v39h22zM353 42v26h16z" />
          <path d="M352 453v-46" stroke="#fff9e7" strokeWidth="3" />
          <rect x="353" y="407" width="34" height="28" fill="#0b1720" />
          <rect x="353" y="407" width="34" height="28" fill="url(#finish)" />
          <circle cx={carX} cy={Math.max(10, carY)} r="8" fill="#ffc458" stroke="#0d1d25" strokeWidth="3" />
        </svg>
        {stops.map((item, i) => {
          const { x, y } = pin(i);
          return (
            <button
              key={item.id}
              type="button"
              aria-current={current === i ? "location" : undefined}
              aria-pressed={selection === i}
              data-visited={visited.includes(item.id)}
              aria-label={
                item.title + " · " + item.place + (visited.includes(item.id) ? " · " + copy.visited : "")
              }
              onClick={() => select(i)}
              className={styles.pin}
              data-left={x > 200}
              style={{ left: x / 4 + "%", top: y / 4.72 + "%" }}
            >
              <b>{numberLabel(i + 1)}</b>
              <span dir="auto">{item.title}</span>
            </button>
          );
        })}
      </div>
      <div className={styles.destination}>
        <strong aria-live="polite">
          {numberLabel(selection + 1)} · {destination.place}
        </strong>
        <button onClick={() => park(selection)}>{copy.skip} ↗</button>
        {ready && (
          <button className={styles.race} onClick={() => depart(selection)}>
            <Icon kind="race" />
            {copy.jump}
          </button>
        )}
      </div>
    </>
  );
}
