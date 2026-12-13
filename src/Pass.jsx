import React, { lazy, Suspense, useState, useRef, useEffect } from "react";
import { useInView, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Rotate3D } from "lucide-react";
import { cue } from "./sound";
const Lanyard = lazy(() => import("./bits/Lanyard"));

const ink = "#161616",
  orange = "#ff6028",
  white = "#fffcf4";
function makeCanvas(w = 800, h = 1125) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d");
  c.lineCap = "round";
  c.lineJoin = "round";
  return c;
}
function print(c, label, x, y, size, weight, color, face = "Manrope", align = "left", spacing = 0) {
  c.font = weight + " " + size + "px " + face;
  c.textAlign = align;
  c.fillStyle = color;
  c.letterSpacing = spacing + "px";
  c.fillText(label, x, y);
}
function path(c, d, color, w = 0) {
  const p = new Path2D(d);
  if (w) {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke(p);
  } else {
    c.fillStyle = color;
    c.fill(p);
  }
}
function emblem(c, x, y, color) {
  c.save();
  c.translate(x, y);
  c.scale(2, 2);
  path(c, "M1 43 21 4H32L52 43H39L26.4 17.2 14 43Z", color);
  c.fillStyle = orange;
  c.beginPath();
  c.arc(26, 37, 6, 0, Math.PI * 2);
  c.fill();
  c.restore();
}
function star(c, x, y, s, color) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  path(c, "M0-40Q4-4 40 0Q4 5 0 40Q-4 4-40 0Q-4-4 0-40", color);
  c.restore();
}
function barcode(c, color) {
  c.fillStyle = color;
  let x = 66;
  for (let i = 1; x < 735; i++) {
    const w = 3 + ((i * i * 7) % 11);
    c.fillRect(x, 986, w, 67);
    x += w + 3 + ((i * 3) % 7);
  }
}
function buildArtwork(astronaut) {
  const a = makeCanvas(),
    b = makeCanvas(),
    band = makeCanvas(820, 126);
  a.fillStyle = white;
  a.fillRect(0, 0, 800, 1125);
  emblem(a, 54, 53, ink);
  print(a, "CREW PASS", 740, 119, 31, 500, ink, "Mono", "right", 2);
  a.save();
  a.beginPath();
  a.roundRect(58, 183, 684, 513, 36);
  a.clip();
  a.fillStyle = orange;
  a.fillRect(58, 183, 684, 513);
  a.strokeStyle = white;
  a.lineWidth = 3;
  for (const r of [280, 332, 385]) {
    a.beginPath();
    a.arc(400, 525, r, 0, Math.PI * 2);
    a.stroke();
  }
  star(a, 155, 317, 0.9, white);
  star(a, 638, 546, 0.65, white);
  if (astronaut) a.drawImage(astronaut, 39, 214, 631, 631);
  a.restore();
  print(a, "Akashdeep", 53, 825, 108, 800, ink, "Manrope", "left", -6);
  print(a, "Creative Developer", 60, 902, 52, 500, ink, "Space", "left", -2);
  path(a, "M60 945H740", "#b5b1aa", 2);
  barcode(a, ink);

  b.fillStyle = ink;
  b.fillRect(0, 0, 800, 1125);
  emblem(b, 54, 53, white);
  print(b, "HACKATHON", 740, 119, 31, 500, white, "Mono", "right", 2);
  const sheen = b.createRadialGradient(400, 426, 10, 400, 426, 278);
  sheen.addColorStop(0, "#ff935f");
  sheen.addColorStop(0.45, "#ff6027");
  sheen.addColorStop(1, ink);
  b.fillStyle = sheen;
  b.fillRect(0, 147, 800, 574);
  b.save();
  b.translate(400, 426);
  for (let i = 0; i < 56; i++) {
    b.rotate(Math.PI / 28);
    path(b, "M0 -228V-247", white, 3);
  }
  path(b, "M-104 -121H104V-50Q105 58 0 58Q-104 58 -104 -50Z", ink);
  path(b, "M-100 -94H-154Q-154 -5 -87 0M100 -94H154Q154 -5 87 0M0 54V104M-56 117H56", ink, 20);
  star(b, 0, -38, 1.32, white);
  b.restore();
  print(b, "Bug Bounty", 400, 813, 100, 800, white, "Manrope", "center", -5);
  print(b, "HACKATHON WINNER", 400, 898, 38, 500, orange, "Mono", "center", 4);
  barcode(b, white);
  band.fillStyle = orange;
  band.fillRect(0, 0, 820, 126);
  print(band, "AKASHDEEP", 411, 87, 65, 700, ink, "Space", "center", 3);
  star(band, 91, 62, 0.7, ink);
  star(band, 730, 62, 0.7, ink);
  return [a, b, band].map((c) => c.canvas);
}

function FlatPass({ front, back, pass, reduce }) {
  const [flipped, flip] = useState(false);
  const x = useMotionValue(0),
    y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 140, damping: 12 }),
    springY = useSpring(y, { stiffness: 180, damping: 17 });
  const angle = useTransform(springX, [-115, 0, 115], [27, 0, -27]);
  const turn = useTransform(springX, [-115, 0, 115], [-20, 0, 20]);
  const drag = useRef(null);
  function reverse() {
    cue("flip");
    flip((old) => !old);
  }
  useEffect(() => {
    const el = pass.current;
    el.addEventListener("passflip", reverse);
    return () => el.removeEventListener("passflip", reverse);
  }, []);
  const onDown = (e) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    const start = drag.current;
    if (!start) return;
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y;
    if (Math.hypot(dx, dy) > 6) start.moved = true;
    x.set(Math.max(-105, Math.min(105, dx * 0.9)));
    y.set(Math.max(-40, Math.min(48, dy * 0.52)));
  };
  const onEnd = (e) => {
    if (!drag.current) return;
    if (!drag.current.moved && e.type === "pointerup") reverse();
    drag.current = null;
    x.set(0);
    y.set(0);
  };
  return (
    <motion.div
      className="flat-pass"
      initial={reduce ? false : { y: -125, rotate: 21, opacity: 0 }}
      animate={{ y: 0, rotate: 0, opacity: 1 }}
      transition={{ type: "spring", damping: 12, stiffness: 80 }}
    >
      <motion.div className="pendulum" style={{ rotate: angle, y: springY }}>
        <div className="strap">✦ • ✦ • ✦ • ✦ • ✦</div>
        <div className="buckle" />
        <motion.div className="sleeve" style={{ rotateY: turn }}>
          <div
            className="credentials"
            data-back={flipped}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onEnd}
            onLostPointerCapture={onEnd}
            onPointerCancel={onEnd}
          >
            <img draggable="false" alt="" src={front} />
            <img draggable="false" alt="" src={back} />
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
export default function Pass({ reduce }) {
  const ref = useRef(null);
  const active = useInView(ref, { once: true, margin: "220px" });
  const [data, setData] = useState(null);
  const [flat, setFlat] = useState(false);
  useEffect(() => {
    if (!active) return;
    let cancelled = false,
      urls = [];
    const img = new Image();
    img.src = "/astronaut.webp";
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    setFlat(!gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    Promise.all([img.decode().catch(() => {}), document.fonts.ready]).then(async () => {
      if (cancelled) return;
      const faces = buildArtwork(img.naturalWidth ? img : null);
      const blobs = await Promise.all(
        faces.map((canvas) => new Promise((ok) => canvas.toBlob(ok, "image/webp", 0.96))),
      );
      if (cancelled) return;
      urls = blobs.map((blob) => URL.createObjectURL(blob));
      setData(urls);
    });
    return () => {
      cancelled = true;
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [active]);
  return (
    <div className="pass-zone">
      <div ref={ref} className="lanyard-area" aria-hidden="true">
        {data &&
          (flat || reduce ? (
            <FlatPass pass={ref} front={data[0]} back={data[1]} reduce={reduce} />
          ) : (
            <Suspense fallback={null}>
              <Lanyard
                frontImage={data[0]}
                backImage={data[1]}
                strapImage={data[2]}
                strapColor={orange}
                strapWidth={0.81}
                finish="glossy"
                strapLength={0.23}
                size={0.695}
                breeze={0.5}
                damping={0.51}
                cardColor={white}
                onFailure={() => setFlat(true)}
                onFlip={() => cue("flip")}
              />
            </Suspense>
          ))}
      </div>
      <button className="flip-pass" onClick={() => ref.current.dispatchEvent(new Event("passflip"))}>
        <Rotate3D size={19} />
        Drag or flip my pass
      </button>
    </div>
  );
}
