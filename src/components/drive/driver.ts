import type { Locale } from "@/lib/locale";
import { createMotor } from "./motor";
import { createScene } from "./scene";
import type { AchievementEvent } from "./challenges";
import { createRace, type RaceStatus, type Standing } from "./race";
import { createTraffic, points, type Reward } from "./traffic";
import { createSteering } from "./steering";
import { gateOffset, leg, roadPickups, type Stop, type Vehicle } from "./route";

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
  let lastStatus: RaceStatus | undefined;
  let suspended = false;
  let exploration:
    | { distance: number; offset: number; current: number; picked: Set<number>; startPending: boolean }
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
  let frame = 0,
    previous = 0,
    slowFrames = 0;
  let lastSpeed = 0,
    driving = false,
    boosting = false,
    nearStation = false;

  function updateDashboard(braking: boolean) {
    const turning = lean < -0.12 ? "left" : lean > 0.12 ? "right" : "";
    const nextHint = race ? "" : traffic.hint(speed, offset, vehicleId);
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
    const boosted = boostTime > 0;
    if (boosting !== boosted) {
      boosting = boosted;
      events.boost(boosted);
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
    view.draw(distance, offset, lean, braking, picked, speed, boostTime, race?.rows ?? traffic.rows, !!race);
    reportRace();
    updateDashboard(braking);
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
    lean = brakeTime = boostTime = 0;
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

  function setRace(enabled: boolean) {
    stop();
    suspended = false;
    lastStatus = undefined;
    if (enabled) {
      // The traffic queue and score stay intact while the race uses its own cars and pickups.
      exploration ??= { distance, offset, current, picked, startPending };
      race = createRace(vehicleId, stops.length);
      distance = offset = current = 0;
      picked = new Set<number>();
      startPending = true;
    } else if (exploration) {
      ({ distance, offset, current, picked, startPending } = exploration);
      exploration = undefined;
      race = undefined;
      events.race(null);
    }
    events.section(current);
    events.collect(picked.size);
    draw();
  }

  function award(reason: Reward, multiplier = 1) {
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
    const target = boostTime > 0 ? (race ? raceBoost : fullThrottle) : throttle;
    const before = distance;
    const oldSpeed = speed;
    if (braking) {
      speed -= 32 * dt;
      // When the speedometer reads zero, releasing the brake must leave the car parked.
      if (speed < 0.5 / 3.6) speed = 0;
      // Releasing the brake maintains the new speed until the driver accelerates.
      cruiseSpeed = speed;
    } else {
      speed += clamp(target - speed, (boostTime > 0 ? 32 : speed > target ? 8 : 13) * dt);
    }

    const travel = (oldSpeed + speed) * 0.5 * dt;
    const turn = steering.step(dt, offset, travel);
    lean = turn.lean;
    offset += turn.lateral;
    const forward = Math.sqrt(travel * travel - turn.lateral * turn.lateral);
    distance += forward;
    if (race) {
      const result = race.step(dt, distance, offset, speed, braking);
      ({ distance, offset, speed } = result);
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
        resetRun(0);
        startPending = true;
        events.section(0);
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

    // Test the nose crossing the pickup, including between rendered frames.
    for (const marker of course[current]) {
      const line = marker.distance - 1.65;
      if (before >= line || distance < line || picked.has(marker.id)) continue;
      if (Math.abs(offset - marker.offset) > 1.32) {
        if (!race) streak = 0;
        continue;
      }
      picked.add(marker.id);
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
      held.delete("accelerate");
      brakeTime = 0.24;
      boostTime = 0;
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
      if (race?.phase === "grid") race = createRace(id, stops.length);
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
