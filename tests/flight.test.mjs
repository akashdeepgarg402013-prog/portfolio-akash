import test from "node:test";
import assert from "node:assert/strict";
import { makeFlight, GOAL } from "../src/flight.js";

const eventTarget = () => {
  const handlers = new Map();
  return {
    addEventListener: (key, fn) => handlers.set(key, fn),
    removeEventListener: (key) => handlers.delete(key),
    fire: (key, data = {}) => handlers.get(key)?.({ type: key, preventDefault() {}, ...data }),
    handlers,
  };
};

// Exercise the real game loop and input listeners, without a renderer or wall clock.
function simulate(t, frameMillis = 1000 / 60) {
  let tick,
    status,
    clock = 0;
  const ctx = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
  const canvas = { ...eventTarget(), getContext: () => ctx, clientWidth: 390, clientHeight: 844 };
  const environment = {
    document: { ...eventTarget(), createElement: () => ({ getContext: () => ctx }) },
    window: eventTarget(),
    Image: class {
      naturalWidth = 100;
    },
    ResizeObserver: class {
      observe() {}
      disconnect() {}
    },
    requestAnimationFrame: (fn) => {
      tick = fn;
      return 1;
    },
    cancelAnimationFrame: () => {
      tick = null;
    },
  };
  Object.assign(globalThis, environment);
  // Fixed seed places stars in the center and rocks at 72.5% of the flight range.
  t.mock.method(Math, "random", () => 0.5);
  const hits = [];
  const api = makeFlight(
    canvas,
    (s) => {
      if (status && s.lives < status.lives) hits.push(s.age);
      status = s;
    },
    () => {},
    false,
  );
  t.after(() => {
    api.dispose();
    assert.equal(canvas.handlers.size + window.handlers.size + document.handlers.size, 0);
    assert.equal(tick, null);
    for (const name of Object.keys(environment)) delete globalThis[name];
  });
  const advance = (ms) => {
    for (let n = 0; n < Math.round(ms / frameMillis); n++) tick((clock += frameMillis));
    return status;
  };
  return { api, canvas, advance, hits };
}

test("P pauses a flight, focus loss pauses it again, and resume excludes paused time", (t) => {
  const { api, advance } = simulate(t);
  api.start();
  assert.equal(advance(4250).state, "playing");
  window.fire("keydown", { code: "KeyP" });
  const paused = advance(8500);
  assert.equal(paused.state, "paused");
  assert.equal(paused.points, 1);
  window.fire("keydown", { code: "KeyP" });
  advance(900);
  window.fire("blur");
  const again = advance(0);
  assert.equal(again.state, "paused");
  assert.ok(again.age - paused.age < 0.2);
  api.resume();
  const result = advance(30000);
  assert.equal(result.state, "won");
  assert.equal(result.points, GOAL);
  assert.equal(result.lives, 3);
  assert.ok(result.age > 19 && result.age < 23);
});

test("touch steering, collision cooldown, loss and replay work at 12.5 fps", (t) => {
  const { api, advance, canvas, hits } = simulate(t, 80);
  api.start();
  canvas.fire("pointerdown", { pointerType: "touch", clientY: 260 });
  canvas.fire("pointermove", { pointerType: "touch", clientY: 362 });
  canvas.fire("pointerup");
  const result = advance(12000);
  assert.equal(result.state, "lost");
  assert.equal(result.lives, 0);
  assert.equal(result.points, 0);
  assert.equal(hits.length, 3);
  assert.ok(hits[1] - hits[0] >= 1.25 && hits[2] - hits[1] >= 1.25);
  api.start();
  assert.deepEqual(advance(0), { state: "ready", age: 0, lives: 3, points: 0 });
  assert.equal(advance(26000).state, "won");
});

test("mouse and keyboard steering change the flight path", (t) => {
  const { api, advance, canvas } = simulate(t);
  api.start();
  canvas.fire("pointermove", { pointerType: "mouse", clientY: 160 });
  assert.equal(advance(4200).points, 0);
  window.fire("keydown", { code: "ArrowDown" });
  advance(260);
  window.fire("keyup", { code: "ArrowDown" });
  assert.ok(advance(3600).points > 0);
});
