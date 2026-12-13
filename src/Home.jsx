import React, { useEffect, useState, useRef, lazy, Suspense } from "react";
import { LayoutGroup, motion, useScroll, useTransform, useInView } from "motion/react";
import { Download, Layers, Mail, Menu, Moon, Sun, X, Mouse, MapPin } from "lucide-react";
import { pages, logo, socials, external } from "./content";
import PixelTransition from "./bits/PixelTransition";
import { SoundButton, Equalizer } from "./sound";
import BlurText from "./bits/BlurText";
import Magnet from "./bits/Magnet";
import RotatingText from "./bits/RotatingText";
import DotGrid from "./bits/DotGrid";
import StarBorder from "./bits/StarBorder";
const Galaxy = lazy(() => import("./bits/Galaxy"));
const roles = ["Creative", "Full-stack", "3D Web", "Game"];
function Header({ dark, toggle, audio }) {
  const [open, setOpen] = useState(false);
  const menu = useRef(null),
    header = useRef(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e) => {
      if (!header.current.contains(e.target)) setOpen(false);
    };
    const escape = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        menu.current.focus();
      }
    };
    const close = () => setOpen(false);
    window.addEventListener("pointerdown", outside);
    window.addEventListener("focusin", outside);
    window.addEventListener("keydown", escape);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("focusin", outside);
      window.removeEventListener("keydown", escape);
      window.removeEventListener("resize", close);
    };
  }, [open]);
  return (
    <header
      ref={header}
      className="wrap"
      onClick={(e) => {
        if (e.target.closest("a")) setOpen(false);
      }}
    >
      {logo}
      <div className="tools">
        <SoundButton audio={audio} header />
        <button
          className="theme"
          onClick={toggle}
          aria-label={dark ? "Use light theme" : "Use dark theme"}
          title={dark ? "Light mode" : "Dark mode"}
        >
          {dark ? <Sun /> : <Moon />}
        </button>
        <Magnet padding={24} maxOffset={6} magnetStrength={5}>
          <StarBorder
            as="a"
            href="/Akashdeep-Resume.pdf"
            className="pill resume"
            download="Akashdeep-Resume.pdf"
            radius={24}
            duration={4.6}
            sparkle={true}
            glow={0.45}
            thickness={1.55}
            color="#ff681d"
            trailColor="#ff8a47"
            backgroundColor="var(--ink)"
            textColor="var(--paper)"
            borderColor="transparent"
          >
            Resume <Download size={17} />
          </StarBorder>
        </Magnet>
        <button
          ref={menu}
          className="menu"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-controls="nav"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <nav id="nav" className={open ? "open" : ""}>
        {pages.map((p, i) => (
          <a
            key={p}
            aria-label={p}
            style={{ "--index": i }}
            aria-current={i === 0 ? "location" : undefined}
            href={"#" + p.toLowerCase()}
          >
            <span>
              <span data-echo={p}>{p}</span>
            </span>
          </a>
        ))}
      </nav>
    </header>
  );
}
function Star({ x, y, size, color = "currentColor", delay = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 40})`}>
      <path
        className="twinkle"
        style={{ animationDelay: delay + "s" }}
        fill={color}
        d="M0-20Q1-2 19 0Q2 2 0 20Q-2 2-19 0Q-2-2 0-20"
      />
    </g>
  );
}
function Space({ reduce, launch, preload, audio }) {
  const [loaded, setLoaded] = useState(false);
  const art = useRef(null);
  const view = useInView(art);
  useEffect(() => {
    if (!view || reduce || matchMedia("(pointer:coarse)").matches) return;
    const move = (e) => {
      const { left, top, width } = art.current.getBoundingClientRect();
      const x = (e.clientX - left) / width - 0.5;
      const y = (e.clientY - top) / width - 0.5;
      const bound = (a) => Math.max(-1, Math.min(1, a));
      art.current.style.setProperty("--dx", bound(x) * 23 + "px");
      art.current.style.setProperty("--dy", bound(y) * 26 + "px");
      art.current.style.setProperty("--lean", bound(x) * 5 + "deg");
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [view, reduce]);
  const trail = useRef(null),
    back = useRef(null),
    secondary = useRef(null);
  useEffect(() => {
    if (reduce || !view) return;
    let raf;
    function orbit(t) {
      // A single moving satellite follows a tilted ellipse. Swap layers at each equinox.
      const a = t * 0.0003 + 1.05;
      const x = 307 + 311 * Math.cos(a),
        y = 294 + 119 * Math.sin(a);
      for (const [node, front] of [
        [trail.current, true],
        [back.current, false],
      ]) {
        node.setAttribute("transform", `translate(${x},${y}) scale(${0.92 + 0.22 * Math.sin(a)})`);
        node.style.visibility = front === Math.sin(a) >= 0 ? "visible" : "hidden";
      }
      const b = -0.000195 * t - 0.25;
      secondary.current.setAttribute(
        "transform",
        `translate(${308 + 303 * Math.cos(b)},${298 + 158 * Math.sin(b)})`,
      );
      raf = requestAnimationFrame(orbit);
    }
    raf = requestAnimationFrame(orbit);
    return () => cancelAnimationFrame(raf);
  }, [reduce, view]);
  return (
    <div ref={art} className="space" onPointerEnter={preload}>
      <div className="ground" />
      <Equalizer audio={audio} active={view && !reduce} />
      <svg viewBox="0 0 600 600" className="orbits" aria-hidden="true">
        <defs>
          <radialGradient id="planet" cx="29%" cy="19%" r="87%">
            <stop stopColor="#ffdd9b" />
            <stop offset=".45" stopColor="#ff8936" />
            <stop offset=".76" stopColor="#fe5512" />
            <stop offset="1" stopColor="#ab2d07" />
          </radialGradient>
        </defs>
        <g transform="rotate(-27 307 294)">
          <ellipse cx="307" cy="294" rx="311" ry="119" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle ref={back} transform="translate(275 175)" r="7.5" fill="var(--orange)" />
        </g>
        <g transform="rotate(26 308 298)">
          <ellipse
            className="dashes"
            cx="308"
            cy="298"
            rx="303"
            ry="158"
            strokeDasharray="6 7"
            strokeWidth="1.3"
            opacity=".54"
            fill="none"
            stroke="currentColor"
          />
          <circle ref={secondary} transform="translate(20 248)" r="5.5" fill="currentColor" />
        </g>
        <circle cx="32" cy="385" r="5.5" fill="currentColor" />
        <Star x={67} y={199} size={49} delay={-1.4} />
        <Star x={99} y={172} size={20} color="var(--orange)" />
        <Star x={558} y={321} size={46} color="var(--orange)" delay={-2.5} />
        <Star x={247} y={58} size={27} delay={-3.4} />
        <g transform="translate(541 54) rotate(-27)">
          <g className="saturn">
            <circle r="28.5" fill="url(#planet)" />
            <path
              d="M-27 -8C-72 -3 -52 10 0 10S72 -3 27 -8"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.7"
              strokeLinecap="round"
            />
            <path d="M-40 9Q-20 17 23 14" stroke="currentColor" strokeWidth="1.5" fill="none" opacity=".45" />
          </g>
        </g>
      </svg>
      <button className="pilot" aria-label="Play Orbit Rush with the astronaut" onClick={launch}>
        <PixelTransition
          className="suit"
          active={audio.sound && loaded}
          gridSize={25}
          pixelColor="#ff702e"
          pixelAnimation="grow"
          pattern="ripple"
          randomness={0.25}
          mosaic={0.24}
          animationStepDuration={0.285}
          firstContent={
            <img
              src="/astronaut.webp"
              fetchPriority="high"
              alt=""
              width="1254"
              height="1254"
              draggable="false"
            />
          }
          secondContent={
            <img
              src="/dj.webp"
              fetchPriority="low"
              alt=""
              onLoad={() => setLoaded(true)}
              width="1254"
              height="1254"
              draggable="false"
            />
          }
        />
      </button>
      <svg viewBox="0 0 600 600" className="orbits front" aria-hidden="true">
        <g transform="rotate(-27 307 294)" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M46 358.7 A311 119 0 0 0 607 325.4" />
          <circle ref={trail} transform="translate(470 395)" r="8.5" stroke="none" fill="var(--orange)" />
        </g>
      </svg>
      <button className="flight-hint" aria-label="Play Orbit Rush" onClick={launch} onFocus={preload}>
        <span className="mini-rocket">
          <img src="/rocket.webp" alt="" draggable="false" />
        </span>
        <span className="play-note">Play me!</span>
        <svg viewBox="0 0 102 50" aria-hidden="true">
          <path
            d="M2 30Q25 57 54 41C88 21 60 9 53 24C47 39 85 36 100 3"
            stroke="currentColor"
            strokeWidth="1.8"
            fill="none"
            strokeDasharray="4 5"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
}
function Clock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="clock">
      <MapPin size={17} /> Punjab, IN <span />{" "}
      <time>
        {time.toLocaleTimeString("en-US", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })}
      </time>
    </div>
  );
}
export default function Home({ dark, toggle, audio, reduce, launch, preload, paused }) {
  const home = useRef(null);
  const inView = useInView(home);
  const { scrollYProgress } = useScroll({ target: home, offset: ["start start", "end start"] });
  const fly = useTransform(scrollYProgress, [0, 1], ["0%", "-42%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.74]);
  const tilt = useTransform(scrollYProgress, [0, 1], [0, 22]);
  const sink = useTransform(scrollYProgress, [0, 0.8], ["0%", "26%"]);
  const alpha = useTransform(scrollYProgress, [0, 0.33, 0.85], [1, 1, 0]);
  return (
    <section id="home" ref={home}>
      <div className="grid-bg" aria-hidden="true">
        {paused ? null : dark ? (
          <NightSky reduce={reduce} />
        ) : (
          <DotGrid
            intro={false}
            dotSize={1.7}
            gap={21}
            baseColor="#9b9893"
            activeColor="#ff5e21"
            opacity={0.43}
            glow={0.1}
            swell={2}
            stretch={0.3}
            strength={0.65}
            proximity={135}
            shockRadius={235}
            shockStrength={3}
            mouseInteraction={!reduce}
            clickShock={!reduce}
            fade={0.37}
          />
        )}
      </div>
      <Header dark={dark} audio={audio} toggle={toggle} />
      <div className="hero wrap">
        <motion.div className="intro" style={reduce ? {} : { y: sink, opacity: alpha }}>
          <div className="hello">
            <svg
              viewBox="0 0 40 40"
              aria-hidden="true"
              stroke="var(--orange)"
              strokeWidth="4.1"
              strokeLinecap="round"
            >
              <path d="M29 15 26 3 M19 21 5 11 M16 32 3 32" />
            </svg>
            Hey, I’m
          </div>
          <h1>
            {reduce ? (
              "Akashdeep"
            ) : (
              <BlurText
                trigger="load"
                text="Akashdeep"
                animateBy="letters"
                delay={43}
                stepDuration={0.33}
                direction="bottom"
                distance={28}
              />
            )}
            <i>.</i>
          </h1>
          <LayoutGroup>
            <div className="role" aria-label="Creative Developer">
              {reduce ? (
                "Creative"
              ) : (
                <RotatingText
                  mainClassName="roles"
                  texts={roles}
                  rotationInterval={4600}
                  auto={inView && !paused}
                  animatePresenceMode="popLayout"
                  effect="slide"
                  initial={{ y: "78%", opacity: 0 }}
                  exit={{ y: "-80%", opacity: 0 }}
                  transition={{ duration: 0.47, ease: [0.65, 0, 0.22, 1] }}
                  staggerDuration={0.018}
                  staggerFrom="first"
                  pauseOnHover
                />
              )}
              <motion.span
                layout="position"
                transition={{ duration: 0.47, ease: [0.65, 0, 0.22, 1] }}
                className="developer"
              >
                Developer
                <svg viewBox="0 0 223 17" preserveAspectRatio="none" aria-hidden="true">
                  <path
                    fill="var(--orange)"
                    d="M2 12Q89 -7 208 6Q224 8 220 11Q219 12 210 11Q122 6 7 16Q-4 17 2 12"
                  />
                </svg>
              </motion.span>
            </div>
          </LayoutGroup>
          <p className="summary">
            I build full-stack web apps and interactive 3D experiences with React and Three.js.
          </p>
          <div className="actions">
            <Magnet maxOffset={7} magnetStrength={5} padding={38}>
              <a className="pill primary" href="#projects">
                <Layers size={19} />
                View projects
              </a>
            </Magnet>
            <Magnet maxOffset={7} magnetStrength={5} padding={38}>
              <a className="pill ghost" href="#contact">
                <Mail size={19} />
                Get in touch
              </a>
            </Magnet>
          </div>
        </motion.div>
        <motion.div className="sky" style={reduce ? {} : { y: fly, rotate: tilt, scale }}>
          <Space audio={audio} reduce={reduce || paused} preload={preload} launch={launch} />
        </motion.div>
      </div>
      <div className="wrap lower">
        <div className="socials">
          {socials.map(({ name, Icon, href }) => (
            <a
              key={name}
              href={href}
              {...(href.startsWith("https:") ? external : {})}
              aria-label={name}
              title={name}
            >
              <Icon size={22} />
            </a>
          ))}
          <b />
        </div>
        <a href="#projects" className="scroll">
          <Mouse size={20} /> Scroll to explore
        </a>
        <Clock />
      </div>
    </section>
  );
}
function NightSky({ reduce }) {
  return (
    <>
      <div className="nebula" />
      <div className="star-dust">
        {Array.from({ length: 115 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 17.453 + 6) % 100) + "%",
              top: ((i * i * 23.446 + 8) % 100) + "%",
              animationDelay: -i * 0.15 + "s",
            }}
          />
        ))}
      </div>
      {!reduce && (
        <Suspense fallback={null}>
          <Galaxy
            starSpeed={0.12}
            density={1}
            speed={0.38}
            starColors={["#ff9258", "#97c2ff", "#fff9e5"]}
            glowIntensity={0.22}
            starSize={0.82}
            mouseRepulsion
            repulsionStrength={1.2}
            rotationSpeed={0.035}
            layers={3}
            flareIntensity={0.6}
            opacity={0.72}
            dpr={1.1}
          />
        </Suspense>
      )}
    </>
  );
}
