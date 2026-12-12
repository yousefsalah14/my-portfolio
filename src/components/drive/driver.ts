import type { Locale } from "@/lib/locale";
import { createMotor } from "./motor";
import { createScene } from "./scene";
import type { AchievementEvent } from "./challenges";
import { createTraffic, points, type Reward } from "./traffic";
import { gateOffset, laneWidth, outerLane, leg, roadPickups, type Stop, type Vehicle } from "./route";

export type Control = "race" | "brake" | "left" | "right";
type Events = {
  speed: (value: number) => void;
  audioBlocked: (blocked: boolean) => void;
  progress: (index: number, fraction: number) => void;
  section: (index: number) => void;
  station: (visible: boolean) => void;
  collect: (count: number) => void;
  driving: (active: boolean) => void;
  boost: (active: boolean) => void;
  score: (total: number, reason?: Reward) => void;
  crash: (score: number) => void;
  challenge: (event: AchievementEvent) => void;
};

export type Driver = ReturnType<typeof createDriver>;

// Metres per second. A tap starts cruise, holding Race opens the throttle.
const cruise = 82 / 3.6,
  fullThrottle = 100 / 3.6;
// Give the driver a moment to get moving, then preview the stop for the rest of this stretch.
const previewDistance = 42;
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

export function createDriver(canvas: HTMLCanvasElement, stops: Stop[], locale: Locale, events: Events) {
  const course = stops.map((_, index) => roadPickups(index));
  const view = createScene(canvas, stops, locale, course);
  const audio = createMotor(events.audioBlocked);
  const traffic = createTraffic();
  let score = 0;
  let startPending = true;
  const picked = new Set<number>();
  const held = new Set<Control>();
  let vehicleId: Vehicle = "racer";
  let testDrive = 0;
  let current = 0,
    distance = 0,
    speed = 0,
    cruiseSpeed = 0;
  let offset = 0,
    steering = 0,
    drag = 0;
  let laneTarget: number | undefined;
  let tapTime = 0,
    brakeTime = 0,
    boostTime = 0;
  let frame = 0,
    previous = 0,
    slowFrames = 0;
  let lastSpeed = 0,
    driving = false,
    boosting = false,
    nearStation = false;

  function updateDashboard(braking: boolean) {
    const kmh = Math.round(speed * 3.6);
    if (kmh !== lastSpeed) {
      if (kmh === 100) events.challenge({ goal: "sprint" });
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

  function draw() {
    const braking = held.has("brake") || brakeTime > 0;
    view.draw(distance, offset, steering, braking, picked, speed, boostTime, traffic.rows);
    updateDashboard(braking);
    const travelled = distance - current * leg;
    const showStation = travelled >= previewDistance;
    if (showStation !== nearStation) {
      nearStation = showStation;
      events.station(showStation);
    }
    events.progress(current, travelled / leg);
  }

  function pause() {
    cancelAnimationFrame(frame);
    held.clear();
    laneTarget = undefined;
    audio.stop();
    frame = previous = speed = cruiseSpeed = 0;
    steering = drag = tapTime = brakeTime = boostTime = 0;
    updateDashboard(false);
  }

  function award(reason: Reward) {
    score += points[reason];
    events.score(score, reason);
    if (reason === "weave") events.challenge({ goal: "weave" });
  }

  function resetRun(index: number, parked = false) {
    pause();
    traffic.reset();
    picked.clear();
    events.collect(0);
    score = 0;
    events.score(0);
    current = index;
    distance = index * leg + (parked ? leg - 34 : 0);
    offset = 0;
  }

  function step(dt: number) {
    const braking = held.has("brake") || brakeTime > 0;
    const throttle = held.has("race") ? fullThrottle : cruiseSpeed;
    const target = boostTime > 0 ? fullThrottle : throttle;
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

    const keys = Number(held.has("right")) - Number(held.has("left"));
    // A quick tap aims for the adjacent lane. Hold or drag for continuous fine steering.
    const correction = laneTarget === undefined || !speed ? 0 : clamp((laneTarget - offset) * 0.95, 1);
    const input = drag || keys || correction;
    steering += (input - steering) * (1 - Math.exp(-dt * 13));
    const travel = (oldSpeed + speed) * 0.5 * dt;
    const angle = steering * Math.min(0.34, 7 / Math.max(speed, 1));
    offset += Math.sin(angle) * travel;
    const forward = Math.cos(angle) * travel;
    distance += forward;
    const outcome = traffic.step(dt, forward, offset, vehicleId);
    if (outcome === "crash") {
      const finalScore = score;
      resetRun(0);
      startPending = true;
      events.section(0);
      events.crash(finalScore);
      return "crash";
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
    tapTime = Math.max(0, tapTime - dt);
    if (keys && tapTime === 0) laneTarget = undefined;
    brakeTime = Math.max(0, brakeTime - dt);
    boostTime = Math.max(0, boostTime - dt);

    // Test the nose crossing the pickup, including between rendered frames.
    for (const marker of course[current]) {
      const line = marker.distance - 1.65;
      if (
        before >= line ||
        distance < line ||
        Math.abs(offset - marker.offset) > 1.32 ||
        picked.has(marker.id)
      )
        continue;
      picked.add(marker.id);
      award("pickup");
      if (!braking) boostTime = 1.3;
      events.collect(picked.size);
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
      if (step(seconds / steps) === "crash") break;
    }
    draw();
    const centering = Math.abs(steering) > 0.005 && !held.has("left") && !held.has("right") && !drag;
    if (speed || cruiseSpeed || brakeTime || tapTime || centering) schedule();
    else previous = 0;
  }

  function schedule() {
    if (frame || document.hidden) return;
    if (!previous) previous = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function press(control: Control) {
    if (document.hidden || held.has(control)) return;
    held.add(control);
    if (control === "race") {
      held.delete("brake");
      brakeTime = 0;
      cruiseSpeed = cruise;
      // Only the first launch and a fresh attempt after a crash get a rev.
      if (startPending) {
        startPending = false;
        audio.start();
      }
    } else if (control === "brake") {
      held.delete("race");
      laneTarget = undefined;
      brakeTime = 0.24;
      boostTime = 0;
    } else {
      const direction = control === "left" ? -1 : 1;
      const lane = Math.round((laneTarget ?? offset) / laneWidth);
      laneTarget = clamp(lane + direction, outerLane) * laneWidth;
      tapTime = 0.21;
    }
    schedule();
  }

  function release(control: Control) {
    if (held.delete(control)) schedule();
  }

  const observer = new ResizeObserver(() => {
    if (view.resize()) draw();
  });
  observer.observe(canvas);
  draw();

  return {
    pause,
    press,
    release,
    activateAudio: audio.activate,
    retryAudio: audio.retry,
    honk: audio.honk,
    mute: audio.mute,
    race() {
      press("race");
      release("race");
    },
    steer(amount: number) {
      drag = clamp(amount, 1);
      if (drag) laneTarget = undefined;
      schedule();
    },
    seek(index: number, parked = false) {
      resetRun(index, parked);
      draw();
    },
    vehicle(id: Vehicle) {
      if (vehicleId !== id) testDrive = 0;
      vehicleId = id;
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
