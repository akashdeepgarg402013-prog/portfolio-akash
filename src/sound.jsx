import React, { useState, useEffect, useRef } from "react";
import { Headphones, VolumeX, Play, Pause, SkipForward, X } from "lucide-react";
import ElasticSlider from "./bits/ElasticSlider";

const tracks = [
  {
    name: "Liftoff",
    style: "Dance",
    bpm: 124,
    file: "/audio/liftoff.mp3"
  },
  {
    name: "Punjab Bounce",
    style: "Punjabi Pop",
    bpm: 108,
    file: "/audio/punjab-bounce.mp3"
  },
  {
    name: "Monsoon Drive",
    style: "Chill",
    bpm: 100,
    file: "/audio/monsoon-drive.mp3"
  },
  {
    name: "Orbit Funk",
    style: "Funk",
    bpm: 112,
    file: "/audio/orbit-funk.mp3"
  },
  {
    name: "Ambient Showreel",
    style: "Cinematic",
    bpm: 90,
    file: "/audio/331music-ambient-epic-showreel-background-608877.mp3"
  },
  {
    name: "Midnight Daydreams",
    style: "Dreamy",
    bpm: 95,
    file: "/audio/dpstudiomusic-midnight-daydreams-250159.mp3"
  },
  {
    name: "Portfolio Harmony",
    style: "Ambient",
    bpm: 88,
    file: "/audio/sounddelicious-portfolio-harmony-221983.mp3"
  },
  {
    name: "The Mountain",
    style: "Cinematic",
    bpm: 96,
    file: "/audio/the_mountain-investor-184161.mp3"
  }
];

// The arcade and UI sounds share the volume of the music player.
let ctx,
  bus,
  enabled = false;
function pluck(pitch, duration, gain, offset = 0, tone = "sine", slide = 0) {
  if (!enabled || !ctx || document.hidden) return;
  const at = ctx.currentTime + offset;
  const osc = ctx.createOscillator(),
    env = ctx.createGain();
  osc.type = tone;
  osc.frequency.setValueAtTime(pitch, at);
  if (slide) osc.frequency.exponentialRampToValueAtTime(pitch * slide, at + duration * 0.82);
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(gain, at + Math.min(0.018, duration * 0.1));
  env.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  osc.connect(env).connect(bus);
  osc.start(at);
  osc.stop(at + duration + 0.02);
}
export function cue(name) {
  if (!enabled) return;
  switch (name) {
    case "point":
      pluck(660, 0.21, 0.085);
      pluck(990, 0.36, 0.055, 0.074);
      break;
    case "game":
      [220, 330, 440, 660].forEach((f, i) => pluck(f, 0.54, 0.088, 0.063 * i));
      break;
    case "hit":
      pluck(132, 0.26, 0.095, 0, "triangle", 0.26);
      break;
    case "end":
      [440, 330, 220, 110].forEach((f, i) => pluck(f, 0.7, 0.09, 0.105 * i));
      break;
    case "flip":
      pluck(260, 0.27, 0.056, 0, "triangle", 1.95);
      break;
    case "open":
      pluck(392, 0.36, 0.05);
      pluck(587.33, 0.41, 0.063, 0.08);
      break;
    default:
      pluck(840, 0.085, 0.035);
  }
}
export function useSound() {
  const [sound, setSound] = useState(false),
    [visible, show] = useState(false),
    [error, setError] = useState(false);
  const [index, setIndex] = useState(0),
    [volume, setVolume] = useState(42);
  const player = useRef(null),
    analyser = useRef(null),
    gain = useRef(null);
  const playing = useRef(false),
    current = useRef(0),
    level = useRef(42),
    serial = useRef(0);
  function adjust(value) {
    level.current = value;
    setVolume(value);
    const amount = value / 100;
    if (gain.current) {
      gain.current.gain.setTargetAtTime(amount, ctx.currentTime, 0.02);
      bus.gain.setTargetAtTime(amount * 0.57, ctx.currentTime, 0.02);
    } else if (player.current) player.current.volume = amount;
  }
  function setup() {
    const el = (player.current = new Audio());
    el.onended = next;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (Context) {
      try {
        ctx = new Context();
        bus = ctx.createGain();
        bus.gain.value = level.current * 0.0057;
        bus.connect(ctx.destination);
        const meter = ctx.createAnalyser(),
          output = ctx.createGain();
        meter.fftSize = 1024;
        meter.smoothingTimeConstant = 0.66;
        output.gain.value = level.current * 0.01;
        ctx.createMediaElementSource(el).connect(meter).connect(output).connect(ctx.destination);
        analyser.current = meter;
        gain.current = output;
      } catch {
        ctx?.close().catch(() => {});
        ctx = undefined;
      }
    }
    if (!gain.current) el.volume = level.current / 100;
    return el;
  }
  function pause() {
    ++serial.current;
    playing.current = enabled = false;
    player.current?.pause();
    setSound(false);
  }
  async function play(id = current.current) {
    const ticket = ++serial.current;
    setError(false);
    try {
      const el = player.current || setup();
      if (id !== current.current || !el.src || el.error) {
        el.src = tracks[id].file;
        current.current = id;
        setIndex(id);
      }
      playing.current = true;
      await Promise.all([el.play(), ctx?.resume()]);
      if (serial.current === ticket) {
        enabled = true;
        setSound(true);
      }
    } catch {
      if (serial.current === ticket) {
        pause();
        setError(true);
      }
    }
  }
  function next() {
    play((current.current + 1) % tracks.length);
  }
  function toggle() {
    if (playing.current) pause();
    else play();
  }
  function open() {
    if (!playing.current) play();
    show(true);
  }
  useEffect(() => {
    let resume = false;
    function suspend() {
      if (document.hidden) {
        resume = playing.current;
        if (resume) pause();
        ctx?.suspend().catch(() => {});
      } else if (resume) {
        resume = false;
        play();
      }
    }
    const tap = (e) => {
      if (e.target.closest("a,button") && !e.target.closest(".sound-toggle,.radio")) cue("tap");
    };
    document.addEventListener("visibilitychange", suspend);
    window.addEventListener("pointerdown", tap);
    return () => {
      document.removeEventListener("visibilitychange", suspend);
      window.removeEventListener("pointerdown", tap);
      enabled = false;
      serial.current++;
      if (player.current) {
        player.current.onended = null;
        player.current.pause();
        player.current = null;
      }
      ctx?.close().catch(() => {});
      ctx = undefined;
    };
  }, []);
  return {
    sound,
    visible,
    show,
    track: tracks[index],
    index,
    volume,
    adjust,
    error,
    player,
    analyser,
    play,
    next,
    pause,
    toggle,
    open,
  };
}

export function SoundButton({ audio, header = false }) {
  const label = header
    ? !audio.sound
      ? "Play music"
      : audio.visible
        ? "Pause music"
        : "Open music player"
    : audio.sound
      ? "Mute sound"
      : "Enable sound";
  return (
    <button
      className={"sound-toggle" + (header ? " radio-button" : "")}
      aria-label={label}
      aria-pressed={header ? undefined : audio.sound}
      title={label}
      onClick={header && !audio.visible ? audio.open : audio.toggle}
    >
      {audio.sound ? (
        <span aria-hidden="true">
          {[1, 2, 3, 4, 5].map((i) => (
            <b key={i} />
          ))}
        </span>
      ) : header ? (
        <Headphones size={19} />
      ) : (
        <VolumeX size={20} />
      )}
      {header && <strong>Music</strong>}
    </button>
  );
}
const clock = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
function Timeline({ audio }) {
  const [{ t, d }, set] = useState({ t: 0, d: 0 });
  useEffect(() => {
    const el = audio.player.current;
    if (!el) return;
    const update = () => set({ t: el.currentTime || 0, d: Number.isFinite(el.duration) ? el.duration : 0 });
    const events = ["loadedmetadata", "timeupdate", "durationchange", "emptied"];
    events.forEach((e) => el.addEventListener(e, update));
    update();
    return () => events.forEach((e) => el.removeEventListener(e, update));
  }, [audio.player, audio.index]);
  return (
    <div className="playback">
      <time>{clock(t)}</time>
      <input
        type="range"
        aria-label="Seek track"
        aria-valuetext={clock(t) + " of " + clock(d)}
        min="0"
        max={d}
        step=".1"
        disabled={!d}
        value={t}
        onChange={(e) => {
          const v = Number(e.target.value);
          audio.player.current.currentTime = v;
          set({ t: v, d });
        }}
      />
      <time>{clock(d)}</time>
      <ElasticSlider
        value={audio.volume}
        onChange={audio.adjust}
        ariaLabel="Volume"
        valuePosition="bubble"
        formatValue={(v) => Math.round(v) + "%"}
        rangeColor="#ff692e"
        maxStretch={14}
        thickness={4}
        activeThickness={8}
      />
    </div>
  );
}

export function Player({ audio }) {
  const label = audio.sound ? "Pause track" : "Play track";
  return (
    <aside aria-label="Music player" className="radio" data-playing={audio.sound} data-track={audio.index}>
      <div className="record" aria-hidden="true" />
      <div className="track" aria-live="polite">
        <strong>{audio.track.name}</strong>
        <span>
          {audio.error
            ? "Playback failed. Tap play to retry."
            : audio.track.style + " · " + audio.track.bpm + " BPM"}
        </span>
      </div>
      <div className="transport">
        <button aria-label={label} title={label} onClick={audio.toggle}>
          {audio.sound ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
        </button>
        <button aria-label="Next track" title="Next track" onClick={audio.next}>
          <SkipForward size={18} fill="currentColor" />
        </button>
        <button aria-label="Minimize player" title="Minimize player" onClick={() => audio.show(false)}>
          <X size={19} />
        </button>
      </div>
      <Timeline audio={audio} />
    </aside>
  );
}

export function Equalizer({ audio, active }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current.getContext("2d");
    if (!c || !active || !audio.sound) return;
    const meter = audio.analyser.current;
    const spectrum = new Uint8Array(meter?.frequencyBinCount || 512);
    let frame,
      last = -Infinity;
    function draw(now) {
      frame = requestAnimationFrame(draw);
      if (now - last < 32) return;
      last = now;
      const dark = document.documentElement.dataset.theme === "dark";
      const beat = ((audio.player.current.currentTime * audio.track.bpm) / 60) % 1;
      meter?.getByteFrequencyData(spectrum);
      const energy = meter ? (spectrum[1] + spectrum[2] + spectrum[3]) / 765 : 1 - beat;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.clearRect(0, 0, 600, 600);
      c.translate(303, 298);
      c.lineCap = "round";
      for (let i = 0; i < 144; i++) {
        const a = (i * Math.PI) / 72;
        // Mirror a logarithmic sweep in each quarter of the orbit.
        const bin = Math.round(2 + Math.pow((i % 36 < 18 ? i % 18 : 18 - (i % 18)) / 18, 2) * 115);
        const val = meter ? spectrum[bin] / 255 : 0.35 + 0.31 * Math.sin(2 * a + beat * Math.PI * 2);
        const r = 235 + energy * 6,
          end = r + 2 + val ** 3 * 44;
        c.strokeStyle = i % 4 === 0 ? (dark ? "#fff7db" : "#1b1511") : "#ff632a";
        c.lineWidth = 2.8;
        c.globalAlpha = 0.3 + 0.67 * val;
        c.beginPath();
        c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        c.lineTo(Math.cos(a) * end, Math.sin(a) * end);
        c.stroke();
      }
    }
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, 1200, 1200);
    };
  }, [active, audio.sound, audio.track]);
  return <canvas className="equalizer" aria-hidden="true" width="1200" height="1200" ref={ref} />;
}
