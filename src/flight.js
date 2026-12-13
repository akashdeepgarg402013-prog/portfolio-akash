// Horizontal endless terrain with three depth planes. Distances are measured in
// CSS pixels and intervals in seconds so controls work across refresh rates.
const tau = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const random = (a, b) => a + (b - a) * Math.random();

function rockTexture() {
  const tex = document.createElement("canvas");
  tex.width = tex.height = 180;
  const g = tex.getContext("2d");
  g.translate(90, 90);
  g.beginPath();
  const n = 15;
  for (let i = 0; i < n; i++) {
    const r = random(65, 86);
    g.lineTo(Math.cos((i * tau) / n) * r, Math.sin((i * tau) / n) * r);
  }
  g.closePath();
  const light = g.createRadialGradient(-43, -54, 1, -20, -36, 120);
  ["#ebc8ad", "#9e9189", "#736976", "#393545", "#201c2e"].forEach((s, i) => light.addColorStop(i / 4, s));
  g.fillStyle = light;
  g.fill();
  g.save();
  g.clip();
  for (let j = 0; j < 220; j++) {
    const x = random(-90, 90),
      y = random(-90, 90),
      d = random(1, 23);
    g.fillStyle = j % 2 ? "#190a2613" : "#ffe0b311";
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + d, y + d * 0.3);
    g.lineTo(x + random(-12, 12), y + d);
    g.fill();
  }
  const craters = [
    [-31, -26, 18],
    [31, 32, 17],
    [20, -37, 9],
    [-33, 37, 12],
    [-6, 8, 7],
    [51, -6, 10],
    [-58, 4, 6],
  ];
  for (const [x, y, r] of craters) {
    const f = g.createLinearGradient(x - r * 0.7, y - r, x + r * 0.7, y + r);
    f.addColorStop(0, "#201d37c9");
    f.addColorStop(0.68, "#36253656");
    f.addColorStop(0.87, "#ffb77524");
    f.addColorStop(1, "#ffe6bf87");
    g.fillStyle = f;
    g.beginPath();
    g.ellipse(x, y, r, r * random(0.65, 1), random(0, 3), 0, tau);
    g.fill();
  }
  g.restore();
  return tex;
}
function glowTexture() {
  const img = document.createElement("canvas");
  img.width = img.height = 112;
  const c = img.getContext("2d");
  const light = c.createRadialGradient(56, 56, 0, 56, 56, 56);
  ["#fffde9", "#ffb742ab", "#f6701973", "#fc791321", "#e6620000"].forEach((s, i) =>
    light.addColorStop(i / 4, s),
  );
  c.fillStyle = light;
  c.fillRect(0, 0, 112, 112);
  return img;
}
function jewel(c, x, y, r, t, glow) {
  c.save();
  c.translate(x, y);
  c.drawImage(glow, -2.2 * r, -2.2 * r, 4.4 * r, 4.4 * r);
  c.rotate(0.11 * Math.sin(t * 4));
  for (let j = 0; j < 2; j++) {
    const k = r * (j ? 0.75 : 1);
    c.beginPath();
    c.moveTo(0, -k);
    for (let i = 0; i < 4; i++) {
      c.quadraticCurveTo(0.16 * k, -0.18 * k, k, 0);
      c.rotate(Math.PI / 2);
    }
    c.fillStyle = j ? "#fffcec" : "#ffaa32";
    c.fill();
  }
  c.restore();
}

export const GOAL = 20;
export function makeFlight(canvas, report, cue, reduce) {
  const c = canvas.getContext("2d");
  const ship = new Image();
  ship.src = "/rocket.webp";
  const rocks = Array.from({ length: 5 }, rockTexture);
  const glow = glowTexture(),
    keys = new Set();
  let W,
    H,
    top,
    bottom,
    unit,
    raf,
    prev = 0,
    time = 0;
  let state = "intro",
    age = 0,
    delay = 0,
    hit = 0,
    points = 0,
    lives = 3,
    spawn = 0,
    group = 0,
    lastLane = 0.5;
  let target = 0.5,
    position = 0.5,
    v = 0,
    shipY,
    shipX,
    rocketSize,
    drag = null;
  const items = [],
    sparks = [];
  const dust = Array.from({ length: 245 }, () => ({
    x: Math.random(),
    y: Math.random(),
    z: Math.random(),
    s: random(1, 6),
  }));
  const send = () => report({ state, points, lives, age });
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    unit = clamp(Math.min(H / 740, W / 940), 0.6, 1.34);
    top = H < 500 ? 80 : 116;
    bottom = Math.max(top + 65, H - (H < 500 ? 38 : 69));
    rocketSize = 100 * unit;
    shipX = Math.max(rocketSize * 0.78, W * 0.19);
  }
  function start() {
    items.length = sparks.length = 0;
    drag = null;
    keys.clear();
    points = age = spawn = hit = group = v = 0;
    position = target = lastLane = 0.5;
    lives = 3;
    delay = 1.15;
    state = "ready";
    cue("game");
    send();
  }
  function pause() {
    if (state === "playing" || state === "ready") {
      state = "paused";
      keys.clear();
      drag = null;
      send();
    }
  }
  function resume() {
    if (state === "paused") {
      state = "ready";
      delay = 0.8;
      cue("point");
      send();
    }
  }
  const down = (e) => {
    if (e.pointerType === "touch" || e.pointerType === "pen") {
      drag = { y: e.clientY, position };
      canvas.setPointerCapture?.(e.pointerId);
    } else move(e);
  };
  const move = (e) => {
    if (state !== "playing" && state !== "ready") return;
    if (e.pointerType === "mouse") target = clamp((e.clientY - top) / (bottom - top), 0, 1);
    else if (drag) {
      target = clamp(drag.position + (1.45 * (e.clientY - drag.y)) / (bottom - top), 0, 1);
      if (target === 0 || target === 1) drag = { y: e.clientY, position: target };
    }
  };
  const up = () => {
    drag = null;
  };
  function key(e) {
    if (["ArrowUp", "ArrowDown", "KeyW", "KeyS"].includes(e.code)) {
      e.preventDefault();
      if (e.type === "keydown") keys.add(e.code);
      else keys.delete(e.code);
    }
    if (e.type === "keydown" && (e.code === "Space" || e.code === "KeyP") && !e.repeat) {
      if (e.code === "Space" && e.target.closest?.("button")) return;
      if (e.code === "KeyP" && !["playing", "ready", "paused"].includes(state)) return;
      e.preventDefault();
      if (state === "paused") resume();
      else if (["ready", "playing"].includes(state)) pause();
      else start();
    }
  }
  function burst(x, y, n) {
    for (let i = 0; i < n; i++) {
      const a = random(0, tau),
        speed = random(50, 340) * unit;
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        life: random(0.25, 0.76),
        size: random(1.3, 4.5) * unit,
      });
    }
  }
  function nextRow() {
    const maxJump = 0.17 + Math.min(0.22, age * 0.006);
    const lane = group ? clamp(lastLane + random(-maxJump, maxJump), 0.045, 0.955) : 0.5;
    lastLane = lane;
    const clear = Math.max(0.21, (86 * unit) / (bottom - top));
    const candidates = [0.075, 0.275, 0.5, 0.725, 0.925].filter((l) => Math.abs(l - lane) > clear);
    const danger = candidates[Math.floor(Math.random() * candidates.length)];
    function add(y, type, offset = 0) {
      const r = unit * (type === "star" ? 22 : random(34, 52));
      items.push({
        x: 1.095 + offset,
        lane: y,
        r,
        type,
        angle: random(0, tau),
        spin: random(-1, 1),
        tex: rocks[Math.floor(Math.random() * rocks.length)],
      });
    }
    add(lane, "star");
    if (group > 0 && danger !== undefined) {
      add(danger, "rock");
      if (group >= 8 && group % 3 === 0) {
        const other = candidates.find((l) => Math.abs(l - danger) > clear);
        if (other !== undefined) add(other, "rock", 0.02);
      }
    }
    group++;
  }
  function update(dt) {
    const dir =
      (keys.has("ArrowDown") || keys.has("KeyS") ? 1 : 0) - (keys.has("ArrowUp") || keys.has("KeyW") ? 1 : 0);
    if (dir) target = clamp(target + dir * dt * 1.68, 0, 1);
    const prevPos = position;
    position += (target - position) * (1 - Math.exp(-dt * 15));
    v += ((position - prevPos) / dt - v) * (1 - Math.exp(-dt * 9));
    shipY = top + position * (bottom - top);
    if (state === "ready") {
      delay -= dt;
      if (delay <= 0) {
        state = "playing";
        send();
      }
      return;
    }
    age += dt;
    hit = Math.max(0, hit - dt);
    const speed = 0.365 + Math.min(0.245, age * 0.008);
    spawn -= dt;
    if (spawn <= 0) {
      nextRow();
      spawn = Math.max(0.68, 1.06 - age * 0.009);
    }
    for (let i = items.length - 1; i >= 0; i--) {
      const m = items[i];
      m.x -= speed * dt;
      m.angle += dt * m.spin;
      const x = m.x * W,
        y = top + (bottom - top) * m.lane;
      const star = m.type === "star";
      // Collision hulls are slightly more forgiving than the visible fins.
      const overlap =
        Math.hypot(
          (x - shipX) / (rocketSize * 0.36 + m.r * 0.81),
          (y - shipY) / (rocketSize * (star ? 0.245 : 0.13) + m.r * (star ? 1.08 : 0.71)),
        ) < 1;
      if (overlap && (star || hit === 0)) {
        items.splice(i, 1);
        burst(x, y, star ? 15 : 36);
        if (star) {
          points++;
          cue("point");
        } else {
          lives--;
          hit = 1.25;
          cue("hit");
        }
        if (lives === 0 || points === GOAL) {
          state = lives === 0 ? "lost" : "won";
          if (state === "won" && !reduce) {
            burst(W * 0.25, H * 0.32, 74);
            burst(W * 0.75, H * 0.35, 74);
          }
          cue(lives === 0 ? "end" : "game");
          send();
          return;
        }
        send();
      } else if (m.x < -0.16) items.splice(i, 1);
    }
  }
  function exhaust(x, y, len, h) {
    const gradient = c.createLinearGradient(x - len, 0, x, 0);
    gradient.addColorStop(0, "#ea360000");
    gradient.addColorStop(0.45, "#ff561aa1");
    gradient.addColorStop(0.86, "#ffb235");
    gradient.addColorStop(1, "#fff7cf");
    // Short white core, tapered turbulent plume and cooling embers.
    const phase = reduce ? 0 : time;
    const wave = Math.sin(phase * 16) * h * 0.31;
    c.save();
    c.globalCompositeOperation = "lighter";
    c.fillStyle = gradient;
    c.beginPath();
    c.moveTo(x, y - h);
    c.bezierCurveTo(x - len * 0.34, y - 1.31 * h, x - len * 0.18, y - h * 0.24, x - len, y + wave);
    c.bezierCurveTo(x - len * 0.34, y + 0.26 * h, x - len * 0.4, y + 1.44 * h, x, y + h);
    c.fill();
    c.fillStyle = "#fff3bf9e";
    c.beginPath();
    c.moveTo(x, y - 0.51 * h);
    c.quadraticCurveTo(x - len * 0.13, y - 0.59 * h, x - len * 0.465, y - wave * 0.5);
    c.quadraticCurveTo(x - len * 0.2, y + 0.53 * h, x, y + h * 0.48);
    c.fill();
    c.drawImage(glow, x - 3.9 * h, y - 2.6 * h, 6.3 * h, 5.2 * h);
    for (let i = 0; i < 13; i++) {
      const t = (phase * (1.3 + i * 0.06) + i * 0.419) % 1;
      c.fillStyle = "rgba(255,174,72," + (0.9 - t * 0.88) + ")";
      c.fillRect(
        x - (0.11 + t * 0.83) * len,
        y + h * Math.cos(i * 9.04) * (0.85 + t * 1.6),
        h * 0.34,
        h * 0.081,
      );
    }
    c.restore();
  }
  function drawShip(x, y, w, angle) {
    if (!ship.naturalWidth) return;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    if (hit > 0.2 && Math.sin(hit * 20) > 0.3 && !reduce) c.globalAlpha = 0.53;
    const flicker = reduce ? 0 : Math.sin(time * 35) * 0.09 + Math.sin(time * 17) * 0.07;
    exhaust(-w * 0.43, w * 0.013, w * (0.73 + flicker), w * 0.072);
    c.drawImage(ship, -w * 0.5, -w * 0.25, w, w * 0.5);
    c.restore();
  }
  function draw(dt) {
    c.clearRect(0, 0, W, H);
    const play = state === "playing" || state === "ready";
    for (const star of dust) {
      star.x -= (0.003 + star.z ** 3 * (play ? 0.081 : 0.016)) * (reduce ? 0 : dt);
      if (star.x < 0) {
        star.x = 1;
        star.y = Math.random();
      }
      c.globalAlpha = 0.15 + star.z * 0.52 + 0.1 * Math.sin(time * star.s);
      c.fillStyle = "#ecf6ff";
      c.fillRect(star.x * W, star.y * H, 0.7 + star.z ** 4 * (play ? 9 : 1.5), 0.75 + star.z * 1.3);
    }
    c.globalAlpha = 1;
    if (state === "intro") {
      const narrow = W < 740 && H > 540;
      drawShip(
        W * (narrow ? 0.535 : 0.749),
        H * (narrow ? 0.27 : 0.46) + (reduce ? 0 : 8 * Math.cos(time * 1.9)),
        Math.min(W * (narrow ? 0.55 : 0.32), H * 0.52),
        -0.21 + (reduce ? 0 : 0.025 * Math.sin(time * 2)),
      );
      return;
    }
    if (!play && state !== "won") return;
    if (hit > 1 && !reduce) {
      c.fillStyle = "rgba(243,68,18," + (hit - 1) * 0.63 + ")";
      c.fillRect(0, 0, W, H);
    }
    if (play)
      for (const m of items) {
        const x = m.x * W,
          y = top + (bottom - top) * m.lane;
        if (m.type === "star") jewel(c, x, y, m.r, time + m.angle, glow);
        else {
          c.save();
          c.translate(x, y);
          c.rotate(m.angle);
          c.drawImage(m.tex, -m.r, -m.r, 2 * m.r, 2 * m.r);
          c.restore();
        }
      }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      c.fillStyle = s.life > 0.42 ? "#fffadb" : "#ff9439";
      c.beginPath();
      c.arc(s.x, s.y, s.size * s.life * 1.8, 0, tau);
      c.fill();
    }
    if (play) drawShip(shipX, shipY, rocketSize, clamp(v * 0.18, -0.35, 0.35));
  }
  function frame(now) {
    const dt = prev ? clamp((now - prev) * 0.001, 0.001, 0.1) : 1 / 60;
    prev = now;
    time += dt;
    // Substep dropped frames so fast asteroids cannot skip a collision.
    const steps = Math.ceil(dt * 60);
    for (let i = 0; i < steps && (state === "playing" || state === "ready"); i++) update(dt / steps);
    draw(dt);
    raf = requestAnimationFrame(frame);
  }
  function visibility() {
    if (document.hidden) pause();
  }
  const watcher = new ResizeObserver(resize);
  watcher.observe(canvas);
  resize();
  const events = [
    [window, "keydown", key],
    [window, "keyup", key],
    [window, "blur", pause],
    [document, "visibilitychange", visibility],
    [canvas, "pointermove", move],
    [canvas, "pointerdown", down],
    [canvas, "pointerup", up],
    [canvas, "pointercancel", up],
  ];
  events.forEach(([el, name, fn]) => el.addEventListener(name, fn));
  raf = requestAnimationFrame(frame);
  return {
    start,
    pause,
    resume,
    dispose() {
      watcher.disconnect();
      cancelAnimationFrame(raf);
      events.forEach(([el, name, fn]) => el.removeEventListener(name, fn));
    },
  };
}
