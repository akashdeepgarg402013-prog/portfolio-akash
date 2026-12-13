import React, { lazy, Suspense, useLayoutEffect, useState, useRef } from "react";
import { MapPinned, Orbit } from "lucide-react";
import RubberSegment from "./bits/RubberSegment";

const Radar = lazy(() => import("./bits/Radar"));
const Topography = lazy(() => import("./bits/Topography"));

const trail = {
  path: "M49 226C78 159 175 251 142 191S88 154 132 133S175 108 204 132S227 171 255 165S319 145 286 119S272 97 303 83S355 81 341 39",
  points: [
    { x: 49, y: 226, name: "Base", title: "Trailhead", detail: "0.0 km · 1,860 m elevation" },
    { x: 204, y: 132, name: "Camp", title: "Pine camp", detail: "4.2 km · 2,470 m elevation" },
    { x: 341, y: 39, name: "Summit", title: "Summit ridge", detail: "9.6 km · 3,180 m elevation" },
  ],
};
const flight = {
  path: "M65 193C26 84 156 87 215 136S395 213 335 49",
  points: [
    { x: 65, y: 193, name: "Earth", title: "Launch site", detail: "Choose a planet to start your flight." },
    { x: 215, y: 136, name: "Mars", title: "Mars orbit", detail: "Your ship is circling the red planet." },
    {
      x: 335,
      y: 49,
      name: "Saturn",
      title: "Ring survey",
      detail: "You’re flying above Saturn’s outer rings.",
    },
  ],
};

function Planet({ name }) {
  const earth = name === "Earth",
    mars = name === "Mars";
  const radius = earth ? 30 : mars ? 18 : 25,
    id = "globe-" + name;
  const colors = earth
    ? ["#bcffff", "#2e91ff", "#102b88"]
    : mars
      ? ["#ffe3bd", "#ff7146", "#701329"]
      : ["#fff3de", "#f7b564", "#9f473b"];
  return (
    <g transform={name === "Saturn" ? "rotate(-22)" : undefined}>
      <defs>
        <radialGradient id={id} cx=".27" cy=".16" r=".87">
          {colors.map((color, i) => (
            <stop stopColor={color} offset={i / 2} key={color} />
          ))}
        </radialGradient>
        <clipPath id={id + "-clip"}>
          <circle r={radius} />
        </clipPath>
      </defs>
      <circle r={radius} fill={"url(#" + id + ")"} />
      <g clipPath={"url(#" + id + "-clip)"}>
        {earth ? (
          <>
            <path
              fill="#82e0ae"
              d="M-25 -22L-14 -29 -1 -25 -6 -17 -1 -14 -9 -5 -8 1 -16 -2 -24 -13 -32 -11ZM-6 1L6 4 10 11 4 16 -3 26 -3 14 -10 9ZM10 -19L28 -24 35 -7 21 -7 16 0 8 -1 11 -9 4 -11Z"
            />
            <path
              stroke="#fff"
              strokeWidth="3"
              fill="none"
              opacity=".52"
              d="M-25 -11 Q-8 -22 9 -20 M-33 8Q-17 0 3 -3 M10 12L34 7"
            />
          </>
        ) : mars ? (
          <g fill="#902614" opacity=".39">
            <circle r="4.3" cx="6" cy="-6" />
            <circle r="3" cx="-8" cy="2" />
            <circle r="1.7" cx="4" cy="7" />
          </g>
        ) : (
          <path
            stroke="#ffeed0"
            strokeWidth="4"
            opacity=".55"
            fill="none"
            d="M-25 -15Q0 -10 25 -15M-26 -7Q0 -2 26 -7M-25 12Q0 19 25 12"
          />
        )}
      </g>
      {name === "Saturn" && (
        <path d="M-24 -8C-62 -4 -52 8 0 8S62 -4 24 -8" stroke="#ffe6b8" strokeWidth="4.5" fill="none" />
      )}
    </g>
  );
}
// Measure the SVG once, so the marker follows each bend at a consistent speed.
function measure(el, point) {
  const length = el.getTotalLength();
  let middle = 0,
    best = Infinity;
  for (let i = 0; i <= 600; i++) {
    const p = el.getPointAtLength((i * length) / 600);
    const distance = Math.hypot(p.x - point.x, p.y - point.y);
    if (distance < best) {
      best = distance;
      middle = i / 600;
    }
  }
  return { length, stops: [0, middle, 1] };
}

export default function Experiment({ space, reduce }) {
  const { points, path } = space ? flight : trail;
  // The trail photo and interactive SVG work without a terrain shader on small screens.
  const ambient = !reduce && (space || !window.matchMedia("(max-width: 600px)").matches);
  const [index, setIndex] = useState(0),
    [travel, setTravel] = useState(false);
  const route = useRef(null),
    marker = useRef(null),
    progress = useRef(0),
    metrics = useRef(null);
  const dest = points[index],
    names = points.map((p) => p.name);
  useLayoutEffect(() => {
    const el = route.current,
      dot = marker.current;
    const { length, stops } = (metrics.current ??= measure(el, points[1]));
    const start = progress.current,
      target = stops[index];
    const duration = reduce || Math.abs(start - target) < 0.001 ? 0 : 480 + Math.abs(start - target) * 1160;
    const direction = target >= start ? 1 : -1;
    let frame;
    function draw(t) {
      const p = start + (target - start) * t * t * (3 - 2 * t);
      progress.current = p;
      el.style.strokeDashoffset = 1 - p;
      const pos = el.getPointAtLength(length * p);
      const ahead = el.getPointAtLength(length * p + direction * 2);
      const angle = space ? (Math.atan2(ahead.y - pos.y, ahead.x - pos.x) * 180) / Math.PI : 0;
      dot.setAttribute("transform", "translate(" + pos.x + " " + pos.y + ") rotate(" + angle + ")");
      dot.style.display = space && t === 1 ? "none" : "";
    }
    if (!duration) {
      draw(1);
      setTravel(false);
      return;
    }
    setTravel(true);
    const init = performance.now();
    function tick(now) {
      const t = Math.max(0, Math.min(1, (now - init) / duration));
      draw(t);
      if (t < 1) frame = requestAnimationFrame(tick);
      else setTravel(false);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [index, reduce, space, points]);
  return (
    <section
      className={"demo" + (space ? " cosmos" : "")}
      aria-label={space ? "Astralith flight demo" : "Trekora sample trek"}
    >
      <div className="scope" aria-hidden="true">
        <Suspense fallback={null}>
          {ambient &&
            (space ? (
              <Radar
                color="#72a7ff"
                grain={0}
                glow={0.34}
                ringCount={4}
                targets={2}
                opacity={0.48}
                speed={0.65}
                dpr={0.9}
                mouseInteraction={false}
              />
            ) : (
              <Topography
                color="#73e3b9"
                intro={false}
                depthOfField={0}
                detail={0.17}
                tilt={60}
                elevation={1.35}
                speed={0.12}
                opacity={0.5}
                lineCount={34}
                glow={0.35}
                dpr={0.9}
                mouseInteraction={false}
              />
            ))}
        </Suspense>
      </div>
      <div className="map-name">
        {space ? (
          <>
            <Orbit size={21} />
            Flight demo
          </>
        ) : (
          <>
            <MapPinned size={21} />
            Sample trek
          </>
        )}
      </div>
      <div className="demo-chart">
        <svg className="demo-map" viewBox="0 0 400 262" aria-hidden="true">
          <path
            d={path}
            pathLength="1"
            stroke="#ffffffc9"
            strokeWidth="2.4"
            strokeDasharray=".009 .012"
            fill="none"
            strokeLinecap="round"
          />
          <path
            ref={route}
            className="glowing"
            d={path}
            stroke="currentColor"
            fill="none"
            strokeWidth="3.5"
            strokeLinecap="round"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset="1"
          />
          {points.map(({ x, y, name }, i) => (
            <g key={name} transform={"translate(" + x + " " + y + ")"}>
              {i === index && !travel && (
                <circle
                  className="glowing"
                  r={space ? [38, 27, 36][i] : 15}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              )}
              {space ? (
                <Planet name={name} />
              ) : (
                <circle
                  r={7}
                  fill={index >= i ? "currentColor" : "#0b3934"}
                  stroke="white"
                  strokeWidth="2.5"
                />
              )}
              <text
                textAnchor="middle"
                x={space && i === 2 ? -74 : 0}
                y={space ? [58, 46, 3][i] : i === 0 ? 28 : -23}
                fill="white"
              >
                {name}
              </text>
            </g>
          ))}
          <g ref={marker}>
            {space ? (
              <image href="/rocket.webp" width={53} height={26.5} x={-26.5} y={-13.25} />
            ) : (
              <circle r={6.5} className="glowing" fill="#0e2824" stroke="currentColor" strokeWidth="4" />
            )}
          </g>
        </svg>
        {points.map(({ name, x, y }, i) => (
          <button
            key={name}
            type="button"
            className="map-target"
            aria-label={(space ? "Fly to " : "Go to ") + name}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            style={{ left: x / 4 + "%", top: y / 2.62 + "%" }}
          />
        ))}
      </div>
      <div className="map-status" aria-live="polite" aria-atomic="true">
        <strong>{travel ? "In transit" : dest.title}</strong>
        <span>
          {travel ? (space ? "Flying to " : "Tracing the route to ") + dest.name + "…" : dest.detail}
        </span>
      </div>
      <RubberSegment
        aria-label={space ? "Destination planet" : "Trail stop"}
        items={names}
        value={dest.name}
        onChange={(name) => setIndex(names.indexOf(name))}
        size="lg"
        radius={22}
        trackColor="#ffffff1a"
        thumbColor="var(--glow)"
        activeTextColor="#091421"
      />
    </section>
  );
}
