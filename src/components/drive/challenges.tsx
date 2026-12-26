import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/locale";
import { vehicles, type Stop, type Vehicle } from "./route";
import { Icon } from "./drive-controls";
import { advanceDaily, dailyMission, localDay } from "./daily";
import styles from "./drive.module.css";

const copy = {
  en: {
    title: "Challenges",
    earned: "Completed",
    progress: "Challenge progress",
    daily: "Daily challenge",
    reward: "Gold boost trails unlocked",
    mission: {
      collector: "Collect 6 pickups on one stretch.",
      gates: "Cross 2 gates today.",
      weave: "Weave through traffic once.",
    },
    prize: "Earn gold boost trails for the day.",
    sprint: ["Full throttle", "Reach 100 km/h."],
    weave: ["Thread the gap", "Complete 3 weaves through traffic."],
    collector: ["Perfect line", "Collect 8 stars or icons on a single stretch."],
    garage: ["Test driver", "Drive 30 metres in each of 3 different vehicles."],
    gates: ["Cairo tour", "Drive through every station gate."],
  },
  ar: {
    title: "التحديات",
    earned: "اكتمل",
    progress: "تقدّم التحديات",
    daily: "تحدّي اليوم",
    reward: "فتحت أثر النيترو الدهبي",
    mission: {
      collector: "اجمع ٦ نجوم أو رموز في مرحلة واحدة.",
      gates: "عدّي من بوابتين النهارده.",
      weave: "خد غرزة واحدة بين العربيات.",
    },
    prize: "اكسب أثر نيترو دهبي لباقي اليوم.",
    sprint: ["بأقصى سرعة", "اوصل لسرعة 100 كم/س."],
    weave: ["ملك الغرز", "خد 3 غرز بين العربيات."],
    collector: ["جامع النجوم", "اجمع 8 نجوم أو رموز في مرحلة واحدة."],
    garage: ["سائق تجارب", "قد 3 مركبات مختلفة لمسافة 30 مترًا لكل منها."],
    gates: ["جولة القاهرة", "اعبر بوابة كل محطة على الطريق."],
  },
};
const goals = ["sprint", "weave", "collector", "garage", "gates"] as const;
const icons = { sprint: "race", weave: "right", collector: "star", garage: "garage", gates: "map" } as const;
const key = "yousef-drive-challenges-v1";
type Challenge = (typeof goals)[number];
type Records = {
  sprint: boolean;
  weave: number;
  collector: number;
  garage: Vehicle[];
  gates: string[];
  daily: ReturnType<typeof dailyMission>;
};
export type AchievementEvent =
  | { goal: "sprint" }
  | { goal: "weave" }
  | { goal: "collector"; count: number }
  | { goal: "garage"; vehicle: Vehicle }
  | { goal: "gates"; id: string };

const empty: Records = {
  sprint: false,
  weave: 0,
  collector: 0,
  garage: [],
  gates: [],
  daily: dailyMission(0),
};
function read(stops: Stop[]): Records {
  const day = localDay();
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    if (!saved) return { ...empty, daily: dailyMission(day) };
    return {
      daily: dailyMission(day, saved.daily),
      sprint: saved.sprint === true,
      weave: Number.isInteger(saved.weave) ? Math.max(0, Math.min(saved.weave, 3)) : 0,
      collector: Number.isInteger(saved.collector) ? Math.max(0, Math.min(saved.collector, 8)) : 0,
      garage: vehicles.filter((id) => Array.isArray(saved.garage) && saved.garage.includes(id)),
      gates: stops
        .map((stop) => stop.id)
        .filter((id) => Array.isArray(saved.gates) && saved.gates.includes(id)),
    };
  } catch {
    return { ...empty, daily: dailyMission(day) };
  }
}

function advance(record: Records, event: AchievementEvent): Records {
  switch (event.goal) {
    case "sprint":
      return record.sprint ? record : { ...record, sprint: true };
    case "weave":
      return record.weave >= 3 ? record : { ...record, weave: record.weave + 1 };
    case "collector":
      return event.count <= record.collector || record.collector >= 8
        ? record
        : { ...record, collector: event.count };
    case "garage":
      return record.garage.includes(event.vehicle)
        ? record
        : { ...record, garage: [...record.garage, event.vehicle] };
    case "gates":
      return record.gates.includes(event.id) ? record : { ...record, gates: [...record.gates, event.id] };
  }
}

function scores(best: Records, stopCount: number) {
  return {
    sprint: [Number(best.sprint), 1],
    weave: [best.weave, 3],
    collector: [best.collector, 8],
    garage: [Math.min(best.garage.length, 3), 3],
    gates: [best.gates.length, stopCount],
  };
}

export function useChallenges(locale: Locale, stops: Stop[]) {
  const [record, setRecord] = useState(empty);
  const latest = useRef(empty);
  const [unlocked, unlock] = useState<Challenge | "daily" | null>(null);
  useEffect(() => {
    latest.current = read(stops);
    setRecord(latest.current);
    function refreshDay() {
      const day = localDay();
      if (latest.current.daily.day === day) return;
      latest.current = { ...latest.current, daily: dailyMission(day) };
      setRecord(latest.current);
    }
    window.addEventListener("focus", refreshDay);
    return () => window.removeEventListener("focus", refreshDay);
  }, [stops]);
  useEffect(() => {
    if (!unlocked) return;
    const timeout = window.setTimeout(() => unlock(null), 2800);
    return () => clearTimeout(timeout);
  }, [unlocked]);
  const report = useCallback(
    (event: AchievementEvent) => {
      const prior = latest.current;
      const day = localDay();
      const current = prior.daily.day === day ? prior.daily : dailyMission(day);
      const daily = advanceDaily(current, event);
      const next = advance(daily === prior.daily ? prior : { ...prior, daily }, event);
      if (next === prior) return;
      latest.current = next;
      setRecord(next);
      const [value, target] = scores(next, stops.length)[event.goal];
      if (daily !== current && daily.value === daily.target) unlock("daily");
      else if (value >= target && scores(prior, stops.length)[event.goal][0] < target) unlock(event.goal);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* Session progress is still available. */
      }
    },
    [stops.length],
  );

  const labels = copy[locale];
  const progress = scores(record, stops.length);
  const completed = goals.filter((goal) => progress[goal][0] === progress[goal][1]).length;
  return {
    report,
    progress,
    labels,
    visited: record.gates,
    completed,
    count: goals.length,
    daily: record.daily,
    gold: record.daily.value === record.daily.target,
    notice: unlocked === "daily" ? labels.reward : unlocked ? labels[unlocked][0] : null,
  };
}

export function ChallengeList({ challenges }: { challenges: ReturnType<typeof useChallenges> }) {
  const { progress, labels, completed, count, daily, gold } = challenges;
  return (
    <>
      <div className={styles.mapHeading}>
        <h2 id="goals-heading" tabIndex={-1}>
          {labels.title}
        </h2>
        <small dir="ltr">
          {completed} / {count}
        </small>
      </div>
      <section className={styles.daily}>
        <strong>
          <Icon kind={gold ? "trophy" : "nitro"} />
          {labels.daily}
        </strong>
        <bdi dir="ltr">
          {daily.value} / {daily.target}
        </bdi>
        <p>
          {labels.mission[daily.goal]} {gold ? labels.reward : labels.prize}
        </p>
      </section>
      <ol className={styles.challenges} aria-label={labels.progress}>
        {goals.map((goal) => {
          const [value, target] = progress[goal];
          const done = value >= target;
          return (
            <li key={goal} data-done={done}>
              <Icon kind={done ? "trophy" : icons[goal]} />
              <div>
                <strong>{labels[goal][0]}</strong>
                <p>{labels[goal][1]}</p>
                <progress max={target} value={value} aria-label={labels[goal][0]} />
              </div>
              <b>
                {done ? (
                  labels.earned
                ) : (
                  <bdi dir="ltr">
                    {value} / {target}
                  </bdi>
                )}
              </b>
            </li>
          );
        })}
      </ol>
    </>
  );
}
