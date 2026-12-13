import React, { useRef, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Heart, X, Pause, Play, RotateCcw, Star, Trophy } from "lucide-react";
import { makeFlight, GOAL } from "./flight";
import { cue, SoundButton } from "./sound";
import "./arcade.css";
const key = "akashdeep-orbit-time";
const timeLabel = (s) => s.toFixed(1) + "s";
export default function Arcade({ close, audio, reduce }) {
  const canvas = useRef(),
    dialog = useRef(),
    flight = useRef();
  const [run, set] = useState({ state: "intro", points: 0, lives: 3, age: 0 });
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem(key)) || 0;
    } catch {
      return 0;
    }
  });
  const { state, points, lives, age } = run;
  const play = state === "playing" || state === "ready";
  const intro = state === "intro",
    paused = state === "paused",
    won = state === "won";
  useEffect(() => {
    const d = dialog.current;
    d.showModal();
    flight.current = makeFlight(canvas.current, set, cue, reduce);
    return () => {
      flight.current.dispose();
      d.close();
    };
  }, [reduce]);
  useEffect(() => {
    if (won && (!best || age < best)) {
      setBest(age);
      try {
        localStorage.setItem(key, String(age));
      } catch {}
    }
  }, [won, age, best]);
  const start = () => {
    canvas.current.focus();
    if (paused) flight.current.resume();
    else flight.current.start();
  };
  return createPortal(
    <dialog
      className="arcade"
      aria-label="Orbit Rush"
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <canvas
        className="flight-canvas"
        ref={canvas}
        tabIndex={-1}
        aria-label="Steer vertically with W and S or the up and down keys. Press P to pause."
      />
      <div className="status">
        <div className="run-label">
          <span className="game-emblem">
            <svg viewBox="0 0 54 48">
              <path fill="white" d="M1 43 21 4H32L52 43H39L26.4 17.2 14 43Z" />
              <circle fill="#ff6123" cx="26" cy="37" r="6" />
            </svg>
          </span>
          <span>Orbit Rush</span>
        </div>
        {(play || paused) && (
          <div className="score">
            <Star size={21} fill="#ffac37" stroke="#ffac37" />
            {points}
            <span>/ {GOAL}</span>
            <b />
            {[0, 1, 2].map((i) => (
              <Heart
                aria-label={i < lives ? "Life" : "Lost life"}
                key={i}
                size={19}
                fill={i < lives ? "#ff6430" : "none"}
                stroke={i < lives ? "#ff6430" : "#988f8d"}
              />
            ))}
          </div>
        )}
        <div className="arcade-controls">
          <SoundButton audio={audio} />
          {play && (
            <button onClick={() => flight.current.pause()} aria-label="Pause game">
              <Pause size={17} fill="currentColor" />
            </button>
          )}
          <button onClick={close} aria-label="Close Orbit Rush">
            <X size={22} />
          </button>
        </div>
      </div>
      {!play && (
        <div className={intro ? "arcade-screen" : "arcade-screen centered"} key={state}>
          {intro ? (
            <>
              <div className="run-kicker">
                <span />
                Akashdeep’s arcade
              </div>
              <h2>
                Orbit <em>Rush</em>
              </h2>
              <p>
                Collect {GOAL} stars. Dodge the asteroids.
                <br />
                You have three lives.
              </p>
            </>
          ) : (
            <>
              {won && <Trophy size={52} color="#ffab45" />}
              <h2>
                {paused ? "Paused" : won ? "Orbit complete" : "Game over"}
                <i>.</i>
              </h2>
              <p>
                {points} of {GOAL} stars collected in {timeLabel(age)}
              </p>
            </>
          )}
          <div className="actions">
            <button className="pill primary" onClick={start}>
              {intro || paused ? <Play fill="currentColor" size={17} /> : <RotateCcw size={20} />}
              {intro ? "Start flight" : paused ? "Resume" : "Play again"}
            </button>
            {!intro && (
              <button className="pill ghost" onClick={close}>
                Back to portfolio
              </button>
            )}
          </div>
          {best > 0 && <span className="best">Best flight · {timeLabel(best)}</span>}
        </div>
      )}
      {state === "ready" && <div className="ready">Get ready</div>}
      <div className="instructions">
        <span className="keys">
          Move the mouse or use <kbd>W</kbd> <kbd>S</kbd> to steer<span> · </span>
          <kbd>P</kbd> to pause
        </span>
        <span className="swipes">Drag up or down anywhere to steer</span>
      </div>
    </dialog>,
    document.body,
  );
}
