import { laneWidth, outerLane } from "./route";

type Direction = -1 | 1;
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));
const nearestLane = (offset: number) =>
  clamp(Math.sign(offset) * Math.round(Math.abs(offset) / laneWidth), outerLane);

// Targets are in road coordinates. A short gesture survives even if it begins
// and ends between frames. The car still needs to travel to change lanes.
export function createSteering() {
  let target: number | undefined;
  let held = 0;
  let dragOrigin: number | undefined;
  let lean = 0;

  function press(direction: Direction, offset: number) {
    dragOrigin = undefined;
    const lane = nearestLane(offset);
    // Queue repeated taps, but let a reversal cancel a pending lane change immediately.
    const queued = target === undefined ? lane : nearestLane(target);
    const from = (queued - lane) * direction > 0 ? queued : lane;
    const reversing = target !== undefined && (target - offset) * direction < 0;
    const next = reversing && (lane * laneWidth - offset) * direction > 0 ? lane : from + direction;
    target = clamp(next, outerLane) * laneWidth;
    held = direction;
  }

  function release(direction: Direction) {
    if (held === direction) held = 0;
  }

  function drag(amount: number, offset: number) {
    held = 0;
    dragOrigin ??= offset;
    target = clamp(dragOrigin + amount * laneWidth, outerLane * laneWidth);
  }

  function endDrag(flick: boolean) {
    if (dragOrigin !== undefined && target !== undefined && flick && target !== dragOrigin) {
      const lane = nearestLane(dragOrigin) + Math.sign(target - dragOrigin);
      target = clamp(lane, outerLane) * laneWidth;
    }
    dragOrigin = undefined;
  }

  function reset() {
    held = lean = 0;
    target = dragOrigin = undefined;
  }

  function step(dt: number, offset: number, travel: number, lateralSpeed: number) {
    // Continue a hold only once the previous lane is within reach. A blocked
    // lane never builds up extra steering commands behind the obstructing car.
    if (held && target !== undefined && (target - offset) * held < 0.65) {
      target = clamp(target + held * laneWidth, outerLane * laneWidth);
    }
    const error = target === undefined ? 0 : target - offset;
    const input = travel ? clamp(error / 1.25, 1) : 0;
    const rate = input * lean < 0 ? 38 : 21;
    lean += (input - lean) * (1 - Math.exp(-rate * dt));
    // Cap the lateral speed and use the remaining travel for forward motion.
    const movement = lean * Math.min(lateralSpeed * dt, travel * 0.46);
    const lateral = movement * error > 0 ? clamp(movement, Math.abs(error)) : 0;
    return { lateral, lean };
  }

  return { press, release, drag, endDrag, reset, step };
}
