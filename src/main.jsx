import React, { useEffect, useState, useLayoutEffect, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { MotionConfig, useReducedMotion } from "motion/react";
import ClickSpark from "./bits/ClickSpark";
import TargetCursor from "./bits/TargetCursor";
import { cue, useSound, Player } from "./sound";
import Home from "./Home";
import Projects from "./Projects";
import { About, Contact } from "./Profile";
import "./style.css";
import "./motion.css";
import "./studio.css";
const Toolbar = lazy(() => import("./Toolbar"));

let gameModule;
const loadGame = () => (gameModule ??= import("./Arcade"));
const Arcade = lazy(loadGame);
function App() {
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem("theme") === "dark";
    } catch {
      return false;
    }
  });
  const [game, setGame] = useState(false);
  const reduce = useReducedMotion();
  const audio = useSound();
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.querySelector("meta[name=theme-color]").content = dark ? "#080e1a" : "#faf9f6";
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
  }, [dark]);
  useEffect(() => {
    if (!game) return;
    const saved = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = saved;
    };
  }, [game]);
  function launch() {
    audio.show(false);
    cue("game");
    setGame(true);
  }
  function toggle(e) {
    cue("open");
    if (!document.startViewTransition || reduce) {
      setDark(!dark);
      return;
    }
    const box = e.currentTarget.getBoundingClientRect();
    document.documentElement.style.setProperty(
      "--focus",
      box.x + box.width / 2 + "px " + (box.y + box.height / 2) + "px",
    );
    document.startViewTransition(() => flushSync(() => setDark(!dark)));
  }
  return (
    <MotionConfig reducedMotion="user">
      {!reduce && !game && (
        <TargetCursor
          targetSelector="nav a,.tools button,.pill,.socials a,.scene-button,.end a,.flight-hint,.flip-pass,.melody"
          cursorColor="#ff682d"
          spinDuration={5.5}
          size={24}
          cornerSize={7.5}
          thickness={1.7}
          dotSize={0}
          blendMode="normal"
          padding={5}
          showLabel={false}
          hideDefaultCursor={false}
          hoverDuration={0.22}
        />
      )}
      <ClickSpark
        sparkColor="#ff6027"
        sparkSize={9}
        duration={420}
        sparkCount={8}
        sparkRadius={27}
        disabled={!!reduce || game}
      >
        <main>
          <Home
            paused={game}
            dark={dark}
            toggle={toggle}
            audio={audio}
            reduce={reduce}
            launch={launch}
            preload={loadGame}
          />
          <Projects reduce={reduce} />
          <About audio={audio} reduce={reduce} />
        </main>
        <Contact reduce={reduce} />
      </ClickSpark>
      {!game &&
        (audio.visible ? (
          <Player audio={audio} />
        ) : (
          <Suspense fallback={null}>
            <Toolbar audio={audio} launch={launch} reduce={reduce} />
          </Suspense>
        ))}
      {game && (
        <Suspense fallback={<div className="starting-game">Preparing for launch…</div>}>
          <Arcade close={() => setGame(false)} audio={audio} reduce={reduce} />
        </Suspense>
      )}
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")).render(<App />);
