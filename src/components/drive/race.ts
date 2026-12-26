import { barrier, laneWidth, leg, type Difficulty, type Vehicle } from "./route";
import { sizes, type RoadRow } from "./traffic";
import { createLap } from "./lap";

export type RaceStatus = {
  phase: "grid" | "countdown" | "running" | "finished";
  lights: number;
  place: number;
  gap: number;
  seconds: number;
  overtakes: number;
  best?: number;
  improved: boolean;
  hasGhost: boolean;
  draft: "following" | "ready" | "passing" | null;
};

export type Standing = {
  vehicle: Vehicle;
  distance: number;
  time?: number;
};

export function raceTime(seconds: number, precise = false) {
  const ticks = Math.floor(seconds * 100);
  const minutes = Math.floor(ticks / 6000);
  const whole = String(Math.floor(ticks / 100) % 60).padStart(2, "0");
  return minutes + ":" + whole + (precise ? "." + String(ticks % 100).padStart(2, "0") : "");
}

const sportsCars: Vehicle[] = ["porsche", "lamborghini", "racer"];
const clamp = (n: number, limit: number) => Math.max(-limit, Math.min(limit, n));

// Use the same clock for all three cars, including the lights and finish times.
export function createRace(vehicle: Vehicle, sections: number, difficulty: Difficulty = "sport") {
  const finish = sections * leg;
  const lap = createLap(vehicle, difficulty, finish);
  const paceAdjustment = { easy: -7, sport: 0, expert: 10 }[difficulty];
  const player: Standing = { vehicle, distance: 0 };
  const rivals = sportsCars
    .filter((id) => id !== vehicle)
    .slice(0, 2)
    .map((id, i) => {
      const side = i ? 1 : -1;
      const car = { vehicle: id, offset: side * laneWidth, turn: 0 };
      const row: RoadRow = { gap: 0, cars: [car] };
      const entry: Standing = { vehicle: id, distance: 0 };
      return { side, car, row, entry, speed: 0, ahead: false };
    });
  const rows = rivals.map(({ row }) => row);
  const entries = [player, ...rivals.map(({ entry }) => entry)];
  let phase: RaceStatus["phase"] = "grid";
  let countdown = 3;
  let elapsed = 0;
  let overtakes = 0;
  let draft: RaceStatus["draft"] = null;
  let following = 0;
  let passing = 0;
  let line = 0;

  function standings() {
    return [...entries].sort((a, b) => {
      if (a.time !== undefined && b.time !== undefined) return a.time - b.time;
      return b.distance - a.distance;
    });
  }

  function status(): RaceStatus {
    const order = standings();
    const place = order.indexOf(player) + 1;
    const reference = order[place === 1 ? 1 : 0];
    return {
      phase,
      lights: phase === "countdown" ? Math.ceil(countdown) : 0,
      place,
      gap: Math.round(Math.abs(player.distance - Math.min(finish, reference.distance))),
      seconds: Math.floor(elapsed),
      overtakes,
      best: lap.best,
      improved: lap.improved,
      hasGhost: lap.hasGhost,
      draft,
    };
  }

  function launch() {
    if (phase === "grid") phase = "countdown";
  }

  function ready(dt: number) {
    if (phase === "countdown") {
      countdown = Math.max(0, countdown - dt);
      if (countdown < 1e-8) phase = "running";
      return false;
    }
    return phase === "running";
  }

  // Follow in the slipstream, then pull out of line to spend the boost.
  function draftBoost(dt: number, offset: number, speed: number, braking: boolean) {
    if (braking || speed < 18) {
      following = passing = 0;
      draft = null;
    } else if (passing > 0) {
      passing = Math.max(0, passing - dt);
      if (!passing) draft = null;
    } else if (draft === "ready" && Math.abs(offset - line) > 1.7) {
      draft = "passing";
      following = 0;
      passing = 1.6;
      return passing;
    } else {
      const tuckedIn = rivals.some(
        ({ row, car, entry }) =>
          !entry.time && row.gap > 0 && row.gap <= 18 && Math.abs(car.offset - offset) < 1.55,
      );
      if (tuckedIn) {
        following = Math.min(0.65, following + dt);
        if (draft !== "ready") {
          line = offset;
          draft = following >= 0.65 ? "ready" : "following";
        }
      } else {
        following = Math.max(0, following - dt);
        if (!following) draft = null;
      }
    }
    return 0;
  }

  function step(dt: number, distance: number, offset: number, speed: number, braking: boolean) {
    // Only simulate the fraction of the last step up to the player's finish.
    const remaining = finish - player.distance;
    if (distance >= finish) {
      dt *= remaining / (distance - player.distance);
      distance = finish;
    }
    const body = sizes[vehicle];
    const edge = barrier - body.halfWidth;
    if (Math.abs(offset) > edge) {
      offset = clamp(offset, edge);
      speed = Math.max(0, speed - 24 * dt);
    }
    for (const rival of rivals) {
      const { car, side, row, entry } = rival;
      const other = sizes[car.vehicle];
      const reach = body.halfLength + other.halfLength + 0.25;
      const width = body.halfWidth + other.halfWidth + 0.18;

      // Different launch rates, passing lines and alternating bursts on each straight.
      // Each rival has two lanes and moves out of the player's path to overtake.
      const stretch = Math.floor(entry.distance / 85);
      const wide = (stretch + (side > 0 ? 1 : 0)) % 3 === 2;
      const passing = row.gap < 0 && row.gap > -18;
      const outside = passing ? offset * side < 1.5 * laneWidth : wide;
      const target = side * laneWidth * (outside ? 2 : 1);
      const lateral = clamp((target - car.offset) * 3, 4.8);
      const next = car.offset + lateral * dt;
      const alongside = Math.abs(row.gap) < reach + 1;
      // A car tucked behind the bumper must still be able to pull out to pass.
      const clearance = Math.abs(offset - next);
      const blocked = alongside && clearance < width && clearance < Math.abs(offset - car.offset);
      car.turn = blocked ? 0 : -Math.atan2(lateral, Math.max(rival.speed, 10));
      if (!blocked) car.offset = next;

      // Keep the pack competitive early, then fade out assistance before the final stretch.
      const burst = 10 * Math.sin(entry.distance / 73 + side * 1.7);
      const assist = Math.min(1, Math.max(0, (finish - entry.distance) / leg - 1));
      const catchUp = Math.max(-5, Math.min(17, -row.gap * 1.7)) * assist;
      const pace = (Math.min(123, 106 + side * 2.4 + burst + catchUp) + paceAdjustment) / 3.6;
      rival.speed += clamp(pace - rival.speed, (15 + side * 2) * dt);
      const before = entry.distance;
      let advance = before + rival.speed * dt;
      // Hold a bumper gap when drafting and keep the cars side by side on contact.
      if (Math.abs(offset - car.offset) < width && Math.abs(advance - distance) < reach) {
        if (row.gap >= reach - 1e-6) {
          distance = advance - reach;
          speed = Math.min(speed, rival.speed);
        } else if (row.gap <= -reach + 1e-6) {
          advance = distance - reach;
          rival.speed = Math.min(speed, rival.speed);
        } else {
          offset = car.offset + Math.sign(offset - car.offset) * width;
        }
      }
      if (before < finish && advance >= finish) {
        entry.time = elapsed + dt * ((finish - before) / (advance - before));
      }
      entry.distance = advance;
    }
    elapsed += dt;
    player.distance = distance;
    lap.record(elapsed, distance, offset);
    for (const rival of rivals) {
      const gap = rival.entry.distance - distance;
      rival.row.gap = gap;
      // Avoid counting tiny position changes when running side by side.
      if (gap > 2) rival.ahead = true;
      if (rival.ahead && gap < -2) {
        rival.ahead = false;
        overtakes++;
      }
    }
    if (distance >= finish) {
      player.time = elapsed;
      phase = "finished";
    }
    return { distance, offset, speed, boost: draftBoost(dt, offset, speed, braking) };
  }

  return {
    rows,
    ghost: () => lap.ghost(elapsed),
    status,
    launch,
    ready,
    step,
    standings,
    get phase() {
      return phase;
    },
  };
}
