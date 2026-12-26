import { barrier, laneWidth, outerLane, type Vehicle } from "./route";

export const points = { pickup: 100, pass: 50, near: 150, weave: 350, gate: 250 };
export type Reward = keyof typeof points;

// Slightly inset from mirrors, wings and bumpers to make close passes forgiving.
export const sizes: Record<Vehicle, { halfWidth: number; halfLength: number }> = {
  racer: { halfWidth: 1.27, halfLength: 2.07 },
  porsche: { halfWidth: 1.08, halfLength: 2.15 },
  lamborghini: { halfWidth: 1.1, halfLength: 2.17 },
  taxi: { halfWidth: 1, halfLength: 2.05 },
  tuktuk: { halfWidth: 0.78, halfLength: 1.36 },
  microbus: { halfWidth: 1, halfLength: 2.34 },
};

export type RoadRow = {
  gap: number;
  cars: { vehicle: Vehicle; offset: number; turn?: number }[];
};
type TrafficRow = RoadRow & {
  clearance: number;
  passed: boolean;
};

// Teach overtaking, then leave the pickup line open through the first gate.
// These are starting gaps. Traffic moves while the player approaches each row.
const opening = [
  { gap: 35, lanes: [-1] },
  { gap: 50, lanes: [1] },
  { gap: 138, lanes: [-2, 0] },
  { gap: 201, lanes: [-2, 2] },
  { gap: 254, lanes: [-2, 1] },
  { gap: 302, lanes: [-2, 1] },
  { gap: 351, lanes: [-2, -1] },
];

// Later groups leave either a side lane or a tight middle gap.
const formations = [
  [-1],
  [1],
  [-2, 0],
  [-1, 0, 2],
  [-0.76, 0.76],
  [-2, 1],
  [0, 1],
  [-1, 2],
  [-2, 0, 2],
  [-1.76, -0.24, 2],
  [0, 1],
  [-2, -1, 0],
  [0.24, 1.76],
  [-1, 2],
  [-2, 0],
  [-0.76, 0.76],
];
const fleet: Vehicle[] = ["taxi", "porsche", "taxi", "lamborghini", "microbus", "tuktuk", "porsche", "taxi"];

export function createTraffic() {
  const rows: TrafficRow[] = [];
  let sequence = 0;
  let previousPass: { side: number; offset: number; travel: number } | undefined;

  function fill() {
    while (!rows.length || rows[rows.length - 1].gap < 134) {
      const i = sequence++;
      const gap = opening[i]?.gap ?? rows[rows.length - 1].gap + 48 + ((i * 7) % 15);
      const lanes = opening[i]?.lanes ?? formations[i % formations.length];
      const cars = lanes.map((lane, j) => ({
        vehicle: fleet[(i + 3 * j + Math.floor(i / formations.length)) % fleet.length],
        offset: lane * laneWidth,
      }));
      rows.push({ gap, cars, clearance: Infinity, passed: false });
    }
  }
  function reset() {
    rows.length = 0;
    sequence = 0;
    previousPass = undefined;
    fill();
  }
  reset();

  // Highlight the nearest gap in the next group. Never steer for the player.
  function hint(speed: number, offset: number, vehicle: Vehicle, early: boolean) {
    if (!speed) return "";
    const row = rows.find((item) => !item.passed);
    if (!row || row.gap < 0 || (!early && row.gap > 5 + Math.max(6, speed - 9) * 2.2)) return "";
    const blocked = (x: number) =>
      row.cars.some(
        (car) => Math.abs(x - car.offset) < sizes[vehicle].halfWidth + sizes[car.vehicle].halfWidth,
      );
    if (!blocked(offset)) return "";
    let gap: number | undefined;
    for (let lane = -outerLane; lane <= outerLane; lane++) {
      const x = lane * laneWidth;
      if (blocked(x)) continue;
      if (gap === undefined || Math.abs(x - offset) <= Math.abs(gap - offset)) gap = x;
    }
    return gap === undefined ? "" : gap < offset ? "left" : "right";
  }

  function step(dt: number, advance: number, offset: number, vehicle: Vehicle): Reward | "crash" | undefined {
    const player = sizes[vehicle];
    if (Math.abs(offset) + player.halfWidth >= barrier) return "crash";
    if (previousPass) previousPass.travel += advance;
    // At very low speed, match the queue to the player instead of sending cars up from behind.
    const closing = advance - Math.min(9 * dt, advance * 0.85);
    let reward: Reward | undefined;
    for (const row of rows) {
      row.gap -= closing;
      if (row.passed || row.gap > 5) continue;
      let clear = true;
      for (const car of row.cars) {
        const other = sizes[car.vehicle];
        const reach = player.halfLength + other.halfLength;
        if (row.gap >= -reach) clear = false;
        if (Math.abs(row.gap) > reach) continue;
        const margin = Math.abs(offset - car.offset) - player.halfWidth - other.halfWidth;
        if (margin < 0) return "crash";
        row.clearance = Math.min(row.clearance, margin);
      }
      if (!clear) continue;
      // Credit the manoeuvre only after the rear of the player has cleared the entire row.
      row.passed = true;
      // A wide open lane between cars is a normal pass. Only narrow gaps earn a weave.
      const right = row.cars.findIndex((car) => car.offset > offset);
      const between = right > 0 && row.cars[right].offset - row.cars[right - 1].offset < 1.6 * laneWidth;
      const closest = row.cars.reduce((a, b) =>
        Math.abs(a.offset - offset) <= Math.abs(b.offset - offset) ? a : b,
      );
      const side = Math.sign(offset - closest.offset);
      const switched =
        previousPass &&
        previousPass.travel < 110 &&
        previousPass.side !== side &&
        Math.abs(offset - previousPass.offset) > laneWidth * 0.72;
      reward = between || switched ? "weave" : row.clearance < 0.75 ? "near" : "pass";
      previousPass = between ? undefined : { side, offset, travel: 0 };
    }
    if (rows[0].gap < -16) rows.shift();
    fill();
    return reward;
  }
  return { rows, step, reset, hint };
}
