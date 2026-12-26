import { barrier, vehicles, type Difficulty, type Vehicle } from "./route";

type Lap = { time: number; vehicle: Vehicle; finish: number; samples: number[] };
export type Ghost = { vehicle: Vehicle; distance: number; offset: number };

// Store decimetres at 5 Hz, independent of screen refresh and pauses. Bound the
// recording in case someone parks on the course. Longer laps still get a time.
const interval = 0.2;
const maxPairs = 1500;

function readLap(key: string, finish: number): Lap | undefined {
  try {
    const lap: Lap | null = JSON.parse(localStorage.getItem(key) ?? "null");
    if (
      !lap ||
      lap.finish !== finish ||
      !vehicles.includes(lap.vehicle) ||
      !Number.isFinite(lap.time) ||
      lap.time <= 0 ||
      !Array.isArray(lap.samples)
    )
      return;
    const samples = lap.samples;
    if (samples.length > maxPairs * 2 || samples.length % 2 !== 0) return;
    for (let i = 0; i < samples.length; i += 2) {
      if (
        !Number.isInteger(samples[i]) ||
        samples[i] < 0 ||
        samples[i] > finish * 10 ||
        !Number.isInteger(samples[i + 1]) ||
        Math.abs(samples[i + 1]) > barrier * 10
      )
        return;
    }
    return lap;
  } catch {
    // No persistent replay when browser storage is unavailable.
  }
}

export function createLap(vehicle: Vehicle, level: Difficulty, finish: number) {
  const key = "yousef-drive-lap-" + level;
  const prior = readLap(key, finish);
  const samples = [0, 0];
  let best = prior?.time;
  let improved = false;

  function record(time: number, distance: number, offset: number) {
    if (samples.length < maxPairs * 2 && time >= (samples.length / 2) * interval) {
      samples.push(Math.round(distance * 10), Math.round(offset * 10));
    }
    if (distance < finish || (best !== undefined && time >= best)) return;
    improved = best !== undefined;
    best = time;
    const lap: Lap = { time, vehicle, finish, samples: time < maxPairs * interval ? samples : [] };
    try {
      localStorage.setItem(key, JSON.stringify(lap));
    } catch {
      // The result screen can still show this lap.
    }
  }

  function ghost(time: number): Ghost | undefined {
    if (!prior || time <= 0 || time >= prior.time || prior.samples.length < 4) return;
    const frame = time / interval;
    const i = Math.floor(frame) * 2;
    const t = frame - Math.floor(frame);
    const path = prior.samples;
    if (i + 3 >= path.length) return;
    return {
      vehicle: prior.vehicle,
      distance: (path[i] * (1 - t) + path[i + 2] * t) / 10,
      offset: (path[i + 1] * (1 - t) + path[i + 3] * t) / 10,
    };
  }

  return {
    record,
    ghost,
    get best() {
      return best;
    },
    get improved() {
      return improved;
    },
    hasGhost: !!prior?.samples.length,
  };
}
