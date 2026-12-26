// Exercise the production driver at a fixed frame rate without a browser, WebGL or audio.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const vm = require("node:vm");

function simulation(hz = 60, storage = new Map()) {
  let now = 1000,
    tick;
  const state = {};
  const context = vm.createContext({
    document: { hidden: false },
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    },
    performance: { now: () => now },
    ResizeObserver: class {
      observe() {}
      disconnect() {}
    },
    requestAnimationFrame(callback) {
      tick = callback;
      return 1;
    },
    cancelAnimationFrame() {
      tick = undefined;
    },
  });
  const modules = {
    "./scene": {
      createScene: () => ({
        draw(distance, offset, lean, braking, picked, speed, boost, rows, race, hint, firing, ghost) {
          state.ghost = ghost;
          Object.assign(state, { distance, offset, collected: picked.size, kmh: Math.round(speed * 3.6) });
        },
        vehicle() {},
        reduceQuality() {},
      }),
    },
    "./motor": { createMotor: () => ({ start() {}, stop() {}, vehicle() {} }) },
  };
  function load(name) {
    if (modules[name]) return modules[name];
    const filename = path.join(__dirname, "../src/components/drive", name + ".ts");
    const source = fs.readFileSync(filename, "utf8");
    const js = ts.transpileModule(source, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
    }).outputText;
    const exports = (modules[name] = {});
    vm.compileFunction(js, ["require", "exports"], { filename, parsingContext: context })(load, exports);
    return exports;
  }
  const stops = Array.from({ length: 7 }, (_, id) => ({ id: String(id) }));
  const events = new Proxy(
    {},
    {
      get: (_, key) => (value, hint) => {
        if (key === "direction") state.hint = hint;
        state[key] = value;
      },
    },
  );
  const route = load("./route");
  const driver = load("./driver").createDriver({}, stops, "en", events);
  const markers = stops.flatMap((_, i) => route.roadPickups(i));
  function advance(seconds, follow = false) {
    for (let i = 0; i < Math.round(seconds * hz) && tick; i++) {
      if (follow && i % Math.round(hz / 6) === 0) {
        const next = markers.find((m) => m.distance - 1.65 > state.distance);
        if (next && next.distance - state.distance <= 25) {
          driver.steer((next.offset - state.offset) / route.laneWidth);
          driver.endDrag(false);
        }
      }
      const callback = tick;
      tick = undefined;
      callback((now += 1000 / hz));
    }
  }
  return { state, driver, route, advance, load };
}

test("crossing the visible finish is the end of the race", () => {
  const { driver, route, advance, state } = simulation();
  driver.setRace(true);
  driver.cruise();
  advance(140);
  assert.equal(state.race.phase, "finished");
  assert.equal(state.distance, 6 * route.leg + route.gateOffset);
});

test("a held throttle recovers after braking, a race resumes automatically", () => {
  for (const held of [true, false]) {
    const { driver, advance, state } = simulation();
    driver.setRace(true);
    if (held) driver.press("accelerate");
    else driver.cruise();
    advance(9);
    driver.press("brake");
    driver.release("brake");
    advance(2);
    assert.equal(state.kmh, 100);
  }
});

test("a new player has time to see the first lane change", () => {
  const { driver, advance, state } = simulation();
  driver.cruise();
  advance(8);
  assert.equal(state.crash, undefined);
  assert.ok(state.distance > 170);
});

test("following the opening pickups clears the first gate and the next two pickups", () => {
  for (const hz of [30, 60, 120]) {
    const { driver, advance, state } = simulation(hz);
    driver.cruise();
    advance(21.5, true);
    assert.equal(state.crash, undefined);
    assert.ok(state.collected >= 12);
  }
});

test("a crash restarts this stretch with a fresh score", () => {
  const { driver, advance, state, route } = simulation();
  driver.seek(2);
  driver.cruise();
  advance(20);
  assert.ok(state.crash > 0);
  assert.equal(state.distance, route.leg * 2);
  assert.equal(state.score, 0);
  assert.equal(state.collected, 0);
});

test("nitro is earned, preserved across modes, spent once and cancelled by braking", () => {
  const { driver, advance, state } = simulation();
  driver.cruise();
  advance(8.5, true);
  assert.equal(state.nitro, 5);
  driver.setRace(true);
  assert.equal(state.nitro, 0);
  driver.setRace(false);
  assert.equal(state.nitro, 5);
  driver.cruise();
  advance(0.5);
  driver.nitro();
  advance(1);
  assert.ok(state.kmh > 100);
  assert.ok(state.nitro < 5);
  driver.press("brake");
  driver.release("brake");
  advance(0.1);
  assert.equal(state.boost, false);
});

test("a race pause freezes both cars and nitro", () => {
  const { driver, advance, state } = simulation();
  driver.setRace(true);
  driver.cruise();
  advance(11, true);
  driver.nitro();
  advance(0.7);
  assert.ok(state.kmh > 120);
  driver.pause();
  const distance = state.distance;
  advance(5);
  assert.equal(state.distance, distance);
  driver.resumeRace();
  advance(0.4);
  assert.ok(state.kmh > 120);
});

test("the taxi charges faster and the Lamborghini has the highest nitro speed", () => {
  const speeds = {};
  for (const car of ["racer", "taxi", "lamborghini"]) {
    const { driver, advance, state } = simulation();
    driver.vehicle(car);
    driver.setRace(true);
    driver.cruise();
    advance(9.8, true);
    assert.equal(state.nitro, car === "taxi" ? 5 : 4);
    advance(1.3, true);
    driver.nitro();
    advance(1);
    speeds[car] = state.kmh;
  }
  assert.ok(speeds.lamborghini > speeds.racer);
});

test("difficulty changes rival pace with the same driver inputs", () => {
  function position(level) {
    const { driver, advance, state } = simulation();
    driver.setRace(true, level);
    driver.cruise();
    advance(145);
    assert.equal(state.race.phase, "finished");
    return state.race.place;
  }
  assert.ok(position("easy") < position("expert"));
});

test("a completed race includes overtakes and a precise player time", () => {
  const { driver, advance, state } = simulation();
  driver.vehicle("taxi");
  driver.setRace(true, "sport");
  driver.cruise();
  advance(140, true);
  assert.ok(state.race.overtakes >= 1);
  assert.ok(state.standings.find((entry) => entry.vehicle === "taxi").time > 0);
});

test("the ghost replays the best lap for this level without entering the standings", () => {
  const storage = new Map();
  const first = simulation(60, storage);
  first.driver.setRace(true, "sport");
  first.driver.cruise();
  first.advance(9);
  const atSixSeconds = first.state.distance;
  first.advance(120);
  const second = simulation(30, storage);
  second.driver.setRace(true, "sport");
  assert.equal(second.state.race.best, first.state.standings.find((e) => e.vehicle === "racer").time);
  second.driver.cruise();
  second.advance(9);
  assert.ok(Math.abs(second.state.ghost.distance - atSixSeconds) < 0.5);
  second.driver.pause();
  assert.equal(second.state.standings.length, 3);
  second.driver.setRace(true, "expert");
  assert.equal(second.state.ghost, undefined);
  assert.equal(second.state.race.best, undefined);
});

test("daily missions rotate, track only the selected goal, and reset on a new day", () => {
  const { load } = simulation();
  const { dailyMission, advanceDaily } = load("./daily");
  const start = dailyMission(30);
  assert.equal(advanceDaily(start, { goal: "weave" }).value, 0);
  const first = advanceDaily(start, { goal: "collector", count: 4 });
  assert.equal(advanceDaily(first, { goal: "collector", count: 2 }).value, 4);
  const completed = advanceDaily(first, { goal: "collector", count: 9 });
  assert.equal(completed.value, completed.target);
  assert.equal(dailyMission(30, completed).value, completed.target);
  assert.equal(dailyMission(31, completed).value, 0);
  assert.notEqual(dailyMission(31).goal, start.goal);
});

test("the first steering cue leaves time to collect the next pickup", () => {
  const { driver, advance, state } = simulation();
  driver.cruise();
  for (let i = 0; i < 90 && !state.hint; i++) advance(0.1);
  assert.equal(state.hint, "right");
  advance(0.65);
  driver.press("right");
  driver.release("right");
  advance(5);
  assert.equal(state.collected, 6);
});
