import type { Locale } from "@/lib/locale";
import { createMotor } from "./motor";
import { createScene } from "./scene";
import type { AchievementEvent } from "./challenges";
import { createRace, type RaceStatus, type Standing } from "./race";
import { createTraffic, points, type Reward } from "./traffic";
import { createSteering } from "./steering";
import {
  gateOffset,
  leg,
  nitroCapacity,
  roadPickups,
  tuning,
  type Difficulty,
  type Stop,
  type Vehicle,
} from "./route";

export type Control = "accelerate" | "brake" | "left" | "right";
type Events = {
  speed: (value: number) => void;
  audioBlocked: (blocked: boolean) => void;
  progress: (index: number, fraction: number) => void;
  section: (index: number) => void;
  station: (visible: boolean) => void;
  collect: (count: number) => void;
  driving: (active: boolean) => void;
  boost: (active: boolean) => void;
  nitro: (charge: number, active: boolean) => void;
  score: (total: number, reason?: Reward, multiplier?: number) => void;
  direction: (turning: string, hint: string) => void;
  crash: (score: number) => void;
  challenge: (event: AchievementEvent) => void;
  race: (status: RaceStatus | null) => void;
  standings: (order: Standing[]) => void;
};

export type Driver = ReturnType<typeof createDriver>;

// Metres per second. A tap starts cruise, holding Drive opens the throttle.
const cruise = 82 / 3.6,
  fullThrottle = 100 / 3.6,
  raceBoost = 120 / 3.6;
// Give the driver a moment to get moving, then preview the stop for the rest of this stretch.
const previewDistance = 42;
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

export function createDriver(canvas: HTMLCanvasElement, stops: Stop[], locale: Locale, events: Events) {
  const course = stops.map((_, index) => roadPickups(index));
  const view = createScene(canvas, stops, locale, course);
  const audio = createMotor(events.audioBlocked);
  const traffic = createTraffic();
  const steering = createSteering();
  let race: ReturnType<typeof createRace> | undefined;
  let difficulty: Difficulty = "sport";
  let lastStatus: RaceStatus | undefined;
  let suspended = false;
  let exploration:
    | {
        distance: number;
        offset: number;
        current: number;
        picked: Set<number>;
        startPending: boolean;
        charge: number;
      }
    | undefined;
  let score = 0;
  let streak = 0;
  let direction = "",
    hint = "";
  let startPending = true;
  let picked = new Set<number>();
  const held = new Set<Control>();
  let vehicleId: Vehicle = "racer";
  let testDrive = 0;
  let current = 0,
    distance = 0,
    speed = 0,
    cruiseSpeed = 0;
  let offset = 0,
    lean = 0;
  let brakeTime = 0,
    boostTime = 0;
  let charge = 0,
    nitroTime = 0,
    lastCharge = -1,
    firing = false;
  let frame = 0,
    previous = 0,
    slowFrames = 0;
  let lastSpeed = 0,
    driving = false,
    boosting = false,
    nearStation = false;

  function updateDashboard(braking: boolean) {
    const turning = lean < -0.12 ? "left" : lean > 0.12 ? "right" : "";
    // Start teaching the turn after the third straight pickup, before the first
    // off-centre one. The ordinary collision warning comes too late to collect it.
    const firstTurn = current === 0 && distance >= course[0][2].distance && distance < course[0][4].distance;
    const nextHint = race ? "" : traffic.hint(speed, offset, vehicleId, firstTurn);
    if (direction !== turning || hint !== nextHint) {
      direction = turning;
      hint = nextHint;
      events.direction(turning, hint);
    }
    const kmh = Math.round(speed * 3.6);
    if (kmh !== lastSpeed) {
      if (!race && kmh === 100) events.challenge({ goal: "sprint" });
      lastSpeed = kmh;
      events.speed(kmh);
    }
    const moving = !braking && (speed > 0 || cruiseSpeed > 0);
    if (driving !== moving) {
      driving = moving;
      events.driving(moving);
    }
    const boosted = boostTime > 0 || nitroTime > 0;
    if (boosting !== boosted) {
      boosting = boosted;
      events.boost(boosted);
    }
    if (charge !== lastCharge || firing !== nitroTime > 0) {
      lastCharge = charge;
      firing = nitroTime > 0;
      events.nitro(charge, firing);
    }
  }

  function reportRace() {
    if (!race) return;
    const status = race.status();
    if (
      !lastStatus ||
      lastStatus.phase !== status.phase ||
      lastStatus.lights !== status.lights ||
      lastStatus.draft !== status.draft ||
      lastStatus.place !== status.place ||
      lastStatus.seconds !== status.seconds ||
      lastStatus.gap !== status.gap
    ) {
      lastStatus = status;
      events.race(status);
    }
  }

  function draw() {
    const braking = held.has("brake") || brakeTime > 0;
    reportRace();
    updateDashboard(braking);
    view.draw(
      distance,
      offset,
      lean,
      braking,
      picked,
      speed,
      Math.max(boostTime, nitroTime),
      race?.rows ?? traffic.rows,
      !!race,
      hint,
      firing,
      race?.ghost(),
    );
    const travelled = distance - current * leg;
    const showStation = !race && travelled >= previewDistance;
    if (showStation !== nearStation) {
      nearStation = showStation;
      events.station(showStation);
    }
    events.progress(current, travelled / leg);
  }

  function stop() {
    cancelAnimationFrame(frame);
    held.clear();
    steering.reset();
    audio.stop();
    frame = previous = speed = cruiseSpeed = 0;
    lean = brakeTime = boostTime = nitroTime = 0;
    updateDashboard(false);
  }

  function pause() {
    if (!race || race.phase === "grid") return stop();
    if (suspended || race.phase === "finished") return;
    suspended = true;
    cancelAnimationFrame(frame);
    frame = previous = 0;
    steering.release(-1);
    steering.release(1);
    steering.endDrag(false);
    held.clear();
    audio.stop();
    events.standings(race.standings());
  }

  function setRace(enabled: boolean, level: Difficulty = difficulty) {
    stop();
    suspended = false;
    lastStatus = undefined;
    if (enabled) {
      // The traffic queue and score stay intact while the race uses its own cars and pickups.
      exploration ??= { distance, offset, current, picked, startPending, charge };
      difficulty = level;
      race = createRace(vehicleId, stops.length, difficulty);
      charge = 0;
      distance = offset = current = 0;
      picked = new Set<number>();
      startPending = true;
    } else if (exploration) {
      ({ distance, offset, current, picked, startPending, charge } = exploration);
      exploration = undefined;
      race = undefined;
      events.race(null);
    }
    events.section(current);
    events.collect(picked.size);
    draw();
  }

  function recharge(amount = 1) {
    // A taxi fills the final two segments together.
    charge = Math.min(nitroCapacity, charge + amount);
    if (vehicleId === "taxi" && charge === nitroCapacity - 1) charge++;
  }

  function nitro() {
    if (
      charge < nitroCapacity ||
      nitroTime ||
      suspended ||
      document.hidden ||
      !speed ||
      held.has("brake") ||
      brakeTime ||
      (race && race.phase !== "running")
    )
      return;
    charge = 0;
    nitroTime = tuning[vehicleId].duration;
    schedule();
  }

  function award(reason: Reward, multiplier = 1) {
    if (reason === "weave" || reason === "near") recharge(2);
    score += points[reason] * multiplier;
    events.score(score, reason, multiplier);
    if (reason === "weave") events.challenge({ goal: "weave" });
  }

  function resetRun(index: number, parked = false) {
    pause();
    traffic.reset();
    picked.clear();
    events.collect(0);
    score = 0;
    charge = 0;
    streak = 0;
    events.score(0);
    current = index;
    distance = index * leg + (parked ? leg - 34 : 0);
    offset = 0;
  }

  function step(dt: number) {
    if (race && !race.ready(dt)) return;
    const braking = held.has("brake") || brakeTime > 0;
    const throttle = held.has("accelerate") ? fullThrottle : cruiseSpeed;
    const profile = tuning[vehicleId];
    const target =
      nitroTime > 0 ? profile.nitro / 3.6 : boostTime > 0 ? (race ? raceBoost : fullThrottle) : throttle;
    const before = distance;
    const oldSpeed = speed;
    if (braking) {
      speed -= 32 * dt;
      // Finish braking at the same point the speedometer rounds to zero.
      if (speed < 0.5 / 3.6) speed = 0;
      // Race auto-accelerates. In Explore a tap slows cruise, a held pedal resumes it.
      cruiseSpeed = race ? fullThrottle : held.has("accelerate") ? cruise : Math.min(fullThrottle, speed);
    } else {
      const rate = speed > target ? 8 : nitroTime || boostTime ? 32 : profile.acceleration;
      speed += clamp(target - speed, rate * dt);
    }

    const travel = (oldSpeed + speed) * 0.5 * dt;
    const turn = steering.step(dt, offset, travel, profile.lateral);
    lean = turn.lean;
    offset += turn.lateral;
    const forward = Math.sqrt(travel * travel - turn.lateral * turn.lateral);
    distance += forward;
    if (race) {
      const result = race.step(dt, distance, offset, speed, braking);
      ({ distance, offset, speed } = result);
      if (result.boost > 0) recharge(2);
      boostTime = Math.max(boostTime, result.boost);
      if (race.phase === "finished") {
        stop();
        events.standings(race.standings());
        return "end";
      }
    } else {
      const outcome = traffic.step(dt, forward, offset, vehicleId);
      if (outcome === "crash") {
        const finalScore = score;
        resetRun(current);
        startPending = true;
        events.section(current);
        events.crash(finalScore);
        return "end";
      }
      if (outcome) award(outcome);
      if (testDrive < 30) {
        testDrive += travel;
        if (testDrive >= 30) events.challenge({ goal: "garage", vehicle: vehicleId });
      }
      const gate = current * leg + gateOffset;
      if (before < gate && distance >= gate) {
        events.challenge({ goal: "gates", id: stops[current].id });
        award("gate");
      }
    }
    brakeTime = Math.max(0, brakeTime - dt);
    boostTime = Math.max(0, boostTime - dt);
    nitroTime = Math.max(0, nitroTime - dt);

    // Test the nose crossing the pickup, including between rendered frames.
    for (const marker of course[current]) {
      const line = marker.distance - 1.65;
      if (before >= line || distance < line || picked.has(marker.id)) continue;
      if (Math.abs(offset - marker.offset) > 1.32) {
        if (!race) streak = 0;
        continue;
      }
      picked.add(marker.id);
      recharge();
      if (!braking) boostTime = Math.max(boostTime, race ? 1 : 1.3);
      events.collect(picked.size);
      if (race) continue;
      streak = Math.min(3, streak + 1);
      award("pickup", streak);
      const count = course[current].filter(({ id }) => picked.has(id)).length;
      events.challenge({ goal: "collector", count });
    }

    if (distance >= (current + 1) * leg) {
      current = (current + 1) % stops.length;
      if (current === 0) {
        distance -= stops.length * leg;
        picked.clear();
        events.collect(0);
      }
      events.section(current);
    }
  }

  function tick(time: number) {
    frame = 0;
    if (document.hidden) return pause();
    const elapsed = Math.max(0, time - previous);
    previous = time;
    slowFrames = elapsed > 35 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames > 10) {
      view.reduceQuality();
      slowFrames = 0;
    }
    // Short substeps keep the steering and collision checks stable on slow devices.
    const seconds = Math.min(elapsed / 1000, 0.25);
    const steps = Math.ceil(seconds * 120);
    for (let i = 0; i < steps; i++) {
      if (step(seconds / steps) === "end") break;
    }
    // The grid is still during the countdown. Only the HTML lights change.
    if (race?.phase === "countdown") reportRace();
    else draw();
    if (speed || cruiseSpeed || brakeTime || Math.abs(lean) > 0.005 || race?.phase === "running") schedule();
    else previous = 0;
  }

  function schedule() {
    if (frame || suspended || document.hidden || race?.phase === "finished") return;
    if (!previous) previous = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function press(control: Control) {
    if (document.hidden || suspended || race?.phase === "finished" || held.has(control)) return;
    if (race && race.phase !== "running" && control !== "accelerate") return;
    held.add(control);
    if (control === "accelerate") {
      held.delete("brake");
      brakeTime = 0;
      if (race?.phase === "grid") {
        race.launch();
        reportRace();
      }
      cruiseSpeed = race ? fullThrottle : cruise;
      // Play once per launch, in the visitor’s gesture.
      if (startPending) {
        startPending = false;
        audio.start();
      }
    } else if (control === "brake") {
      brakeTime = 0.24;
      boostTime = nitroTime = 0;
    } else {
      steering.press(control === "left" ? -1 : 1, offset);
    }
    schedule();
  }

  function release(control: Control) {
    if (control === "left" || control === "right") steering.release(control === "left" ? -1 : 1);
    if (held.delete(control)) schedule();
  }

  const observer = new ResizeObserver(() => {
    if (view.resize()) draw();
  });
  observer.observe(canvas);
  draw();

  return {
    pause,
    setRace,
    nitro,
    gold: view.gold,
    resumeRace() {
      if (!suspended) return;
      suspended = false;
      schedule();
    },
    press,
    release,
    activateAudio: audio.activate,
    retryAudio: audio.retry,
    honk: audio.honk,
    mute: audio.mute,
    cruise() {
      press("accelerate");
      release("accelerate");
    },
    steer(lanes: number) {
      if (suspended || (race && race.phase !== "running")) return;
      steering.drag(lanes, offset);
      schedule();
    },
    endDrag(flick: boolean) {
      steering.endDrag(flick);
      schedule();
    },
    seek(index: number, parked = false) {
      resetRun(index, parked);
      draw();
    },
    vehicle(id: Vehicle) {
      if (vehicleId !== id) testDrive = 0;
      vehicleId = id;
      if (race?.phase === "grid") race = createRace(id, stops.length, difficulty);
      view.vehicle(id);
      audio.vehicle(id);
      draw();
    },
    previews(targets: NodeListOf<HTMLCanvasElement>) {
      view.previews(targets);
      draw();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      audio.dispose();
      view.dispose();
    },
  };
}
