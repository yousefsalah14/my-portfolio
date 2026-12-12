import { strict as assert } from "node:assert";
import { test } from "node:test";
import { createRace } from "./race";
import { laneWidth, leg, outerLane, vehicles } from "./route";
import { createSteering } from "./steering";
import { createTraffic } from "./traffic";

function car(kmh: number, hz = 120) {
  const steering = createSteering();
  let offset = 0;
  return {
    steering,
    advance(seconds: number) {
      for (let i = 0; i < Math.round(seconds * hz); i++) {
        offset += steering.step(1 / hz, offset, kmh / 3.6 / hz).lateral;
      }
      return offset;
    },
    press(side: -1 | 1) {
      steering.press(side, offset);
    },
  };
}

test("taps, reversals and long holds are symmetric across cruise and boost speeds", () => {
  for (const side of [-1, 1] as const) {
    for (const speed of [82, 100, 120]) {
      for (const hz of [120, 144, 240]) {
        const drive = car(speed, hz);
        drive.press(side);
        drive.advance(0.28);
        drive.steering.release(side);
        assert.equal(drive.advance(0.4), side * laneWidth);
        drive.press(side);
        assert.equal(drive.advance(2), side * outerLane * laneWidth);
        drive.press(side === -1 ? 1 : -1);
        drive.steering.release(side);
        assert.equal(drive.advance(2.5), -side * outerLane * laneWidth);
      }
    }
  }
});

test("rapid taps queue lanes and a reversal cancels the queued movement", () => {
  const drive = car(100);
  drive.press(1);
  drive.steering.release(1);
  drive.press(1);
  drive.steering.release(1);
  assert.equal(drive.advance(1.2), 2 * laneWidth);
  drive.press(-1);
  drive.advance(0.12);
  drive.press(1);
  drive.steering.release(1);
  assert.equal(drive.advance(1), 2 * laneWidth);
});

test("a swipe between frames moves one lane and a slow drag allows a partial lane", () => {
  const drive = car(82);
  drive.steering.drag(-0.45, 0);
  drive.steering.endDrag(true);
  assert.equal(drive.advance(1), -laneWidth);
  drive.steering.drag(0.5, -laneWidth);
  drive.steering.endDrag(false);
  assert.equal(drive.advance(1), -laneWidth / 2);
});

test("Explore hints point to a gap and never change the collision outcome", () => {
  const traffic = createTraffic();
  assert.equal(traffic.hint(27, 0, "racer"), "");
  for (let i = 0; i < 120; i++) traffic.step(1 / 120, 27 / 120, 0, "racer");
  assert.equal(traffic.hint(27, -laneWidth, "racer"), "right");
  assert.equal(traffic.hint(27, 0, "racer"), "");
  assert.equal(traffic.step(1, 24, -laneWidth, "racer"), "crash");
});

test("a race uses three distinct cars, waits for the lights and stops at the line", () => {
  for (const vehicle of vehicles) {
    const race = createRace(vehicle, 1);
    assert.equal(new Set(race.standings().map((entry) => entry.vehicle)).size, 3);
    assert.equal(race.ready(1), false);
    race.launch();
    for (let i = 0; i < 360; i++) assert.equal(race.ready(1 / 120), false);
    assert.equal(race.ready(1 / 120), true);
    let distance = 0;
    while (distance < leg) {
      distance = race.step(1 / 120, distance + 32 / 120, 0, 32, false).distance;
    }
    assert.equal(distance, leg);
    assert.equal(race.status().phase, "finished");
    assert.equal(race.ready(1 / 120), false);
    assert.ok(Math.abs(race.standings().find((item) => item.vehicle === vehicle)!.time! - leg / 32) < 1e-6);
  }
});

test("following a rival charges one passing boost, and braking cancels the charge", () => {
  for (const brake of [false, true]) {
    const race = createRace("racer", 7);
    race.launch();
    for (let i = 0; i < 360; i++) race.ready(1 / 120);
    let distance = 0,
      offset = 0,
      speed = 0,
      boosts = 0;
    for (let i = 0; i < 500; i++) {
      speed = Math.min(speed + 13 / 120, 100 / 3.6);
      if (i > 210 && i < 300) offset = Math.min(laneWidth, offset + 9 / 120);
      if (i >= 335) offset = Math.max(0, offset - 9 / 120);
      if (i === 335) assert.equal(race.status().draft, "ready");
      const result = race.step(1 / 120, distance + speed / 120, offset, speed, brake && i >= 335);
      ({ distance, offset, speed } = result);
      if (result.boost) boosts++;
    }
    assert.equal(boosts, brake ? 0 : 1);
  }
});
