import type { Locale } from "@/lib/locale";
import { Icon } from "./drive-controls";
import { driveCopy, type Difficulty, type Vehicle } from "./route";
import { raceTime, type RaceStatus, type Standing } from "./race";
import styles from "./drive.module.css";

type RaceLineProps = { locale: Locale; race: RaceStatus; length: number };

export function RaceLine({ locale, race, length }: RaceLineProps) {
  const copy = driveCopy[locale];
  return (
    <div className={styles.scoreline}>
      {race.phase === "grid" || race.phase === "countdown" ? (
        <>
          <b className={styles.score}>
            <Icon kind="flag" /> {copy.lap}
          </b>
          <b>{copy.rivals}</b>
          <bdi>
            {(length / 1000).toFixed(2)} {copy.kilometres}
          </bdi>
        </>
      ) : (
        <>
          <b className={styles.score} role="status">
            <Icon kind="trophy" /> <span className="sr-only">{copy.position}</span>
            <bdi dir="ltr">{race.place} / 3</bdi>
          </b>
          <b>
            {race.place === 1 ? copy.lead : copy.behind} {race.gap} {copy.metres}
          </b>
          <bdi dir="ltr">{raceTime(race.seconds)}</bdi>
        </>
      )}
    </div>
  );
}

type Props = {
  locale: Locale;
  race: RaceStatus;
  order: Standing[];
  level: Difficulty;
  collected: number;
  vehicle: Vehicle;
  resume: () => void;
  changeMode: (race: boolean) => void;
};

export function RacePanel({ locale, race, order, vehicle, level, collected, resume, changeMode }: Props) {
  const copy = driveCopy[locale];
  const finished = race.phase === "finished";
  return (
    <>
      <h2 tabIndex={-1} id="drive-heading">
        {!finished ? copy.paused : race.place === 1 ? copy.won : copy.results}
      </h2>
      <ol className={styles.standings}>
        {order.map((entry, index) => (
          <li key={entry.vehicle} data-player={entry.vehicle === vehicle}>
            <b>{index + 1}</b>
            <strong>
              {copy.vehicles[entry.vehicle]}
              {entry.vehicle === vehicle && <small> · {copy.you}</small>}
            </strong>
            {entry.time !== undefined ? (
              <bdi dir="ltr">{raceTime(entry.time, true)}</bdi>
            ) : finished ? (
              <bdi>
                −{Math.ceil(order[race.place - 1].distance - entry.distance)} {copy.metres}
              </bdi>
            ) : (
              <bdi>
                {Math.floor(entry.distance)} {copy.metres}
              </bdi>
            )}
          </li>
        ))}
      </ol>
      {finished && (
        <div className={styles.lapStats}>
          <div>
            <Icon kind="star" />
            {copy.collected} <bdi>{collected}</bdi>
          </div>
          <div>
            <Icon kind="race" />
            {copy.overtakes} <bdi>{race.overtakes}</bdi>
          </div>
          {race.best !== undefined && (
            <div>
              <Icon kind="trophy" />
              {race.improved ? copy.newBest : copy.lapBest} · {copy.levels[level]}
              <bdi dir="ltr">{raceTime(race.best, true)}</bdi>
            </div>
          )}
        </div>
      )}
      {!finished && <p>{copy.raceTip}</p>}
      <footer>
        <button onClick={() => changeMode(!finished)}>
          <Icon kind={finished ? "map" : "flag"} />
          {finished ? copy.exploreMode : copy.restart}
        </button>
        <button className={styles.race} onClick={finished ? () => changeMode(true) : resume}>
          {finished ? copy.rematch : copy.next}
          <Icon kind="race" />
        </button>
      </footer>
    </>
  );
}
