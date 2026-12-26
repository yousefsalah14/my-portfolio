import type { AchievementEvent } from "./challenges";

const missions = [
  { goal: "collector", target: 6 },
  { goal: "gates", target: 2 },
  { goal: "weave", target: 1 },
] as const;

export function localDay(now = new Date()) {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
}

export function dailyMission(day: number, saved?: { day: number; value: number }) {
  const mission = missions[day % missions.length];
  const value =
    saved?.day === day && Number.isInteger(saved.value)
      ? Math.max(0, Math.min(saved.value, mission.target))
      : 0;
  return { day, ...mission, value };
}

export function advanceDaily(mission: ReturnType<typeof dailyMission>, event: AchievementEvent) {
  if (event.goal !== mission.goal || mission.value === mission.target) return mission;
  const value = event.goal === "collector" ? event.count : mission.value + 1;
  if (value <= mission.value) return mission;
  return { ...mission, value: Math.min(value, mission.target) };
}
