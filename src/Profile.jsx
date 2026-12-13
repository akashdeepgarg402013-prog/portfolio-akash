import React, { useRef, lazy, Suspense, useState, useEffect } from "react";
import { motion, useInView } from "motion/react";
import {
  SiReact,
  SiMysql,
  SiThreedotjs,
  SiSupabase,
  SiVite,
  SiPython,
  SiJavascript,
  SiGit,
  SiLeaflet,
  SiSqlite,
} from "react-icons/si";
import { FaJava } from "react-icons/fa";
import { Copy, Check, Mail, Trophy, Rocket, AudioLines } from "lucide-react";
import { email, profiles, external, logo } from "./content";
import { Label, entrance } from "./Projects";
import Pass from "./Pass";
import LogoLoop from "./bits/LogoLoop";
import Magnet from "./bits/Magnet";
const ParticleText = lazy(() => import("./bits/ParticleText"));
const tools = [
  [SiReact, "React", "#149abc"],
  [FaJava, "Java", "#f06529"],
  [SiThreedotjs, "Three.js", "#7d7d7d"],
  [SiSupabase, "Supabase", "#21ab7b"],
  [SiJavascript, "JavaScript", "#cc9e0a"],
  [SiMysql, "MySQL", "#1979aa"],
  [SiVite, "Vite", "#9870ed"],
  [SiPython, "Python", "#2671a4"],
  [SiGit, "Git", "#e75536"],
  [SiLeaflet, "Leaflet", "#7bba2f"],
  [SiSqlite, "SQLite", "#3793ba"],
];
const logos = tools.map(([Icon, title, color]) => ({ node: <Icon style={{ "--brand": color }} />, title }));
export function About({ reduce, audio }) {
  return (
    <section className="wrap" id="about">
      <div className="about">
        <div className="profile">
          <Label>About me</Label>
          <motion.h2 {...entrance}>
            Hi, I’m Akashdeep<i>.</i>
          </motion.h2>
          <motion.div {...entrance}>
            <p>
              I’m studying Computer Science Engineering at Chitkara University in Punjab. I like building
              things people can explore, from a mountain trail you scroll through to a solar system you can
              fly across.
            </p>
            <p>
              I work with Java and JavaScript, build interfaces in React and Three.js, and use SQL and
              Supabase for the data behind them.
            </p>
            <p>
              Away from code, I practise Indian classical music. I brought that love of rhythm to this site,
              too.
            </p>
            <button className="melody" onClick={audio.open}>
              <span className="record" aria-hidden="true" />
              <span>
                {audio.sound ? "Open music player" : "Hear the soundtrack"}
                <small>Liftoff · Punjab Bounce</small>
              </span>
              <AudioLines size={21} />
            </button>
            <div className="award">
              <Trophy size={22} /> Bug Bounty Hackathon winner
            </div>
          </motion.div>
        </div>
        <Pass reduce={reduce} />
      </div>
      <div className="logo-ribbon">
        <LogoLoop
          logos={logos}
          ariaLabel="Tools and languages"
          speed={reduce ? 0 : 50}
          logoHeight={34}
          gap={60}
          labels="inline"
          scaleOnHover={!reduce}
          pauseOnHover={true}
          fadeOutWidth={0.085}
          scrollBoost={reduce ? 0 : 0.25}
          intro={!reduce}
          draggable={true}
        />
      </div>
    </section>
  );
}
function EmailContact() {
  const [feedback, setFeedback] = useState("");
  const address = useRef(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    let message;
    try {
      await navigator.clipboard.writeText(email);
      message = "Email copied";
    } catch {
      // The file preview and some browsers can restrict clipboard access.
      if (!address.current) return;
      const range = document.createRange();
      range.selectNodeContents(address.current);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      message = "Select and copy the email address";
    }
    clearTimeout(timer.current);
    setFeedback(message);
    timer.current = setTimeout(() => setFeedback(""), 2400);
  };
  return (
    <div className="email-contact">
      <a href={"mailto:" + email} title="Send an email">
        <Mail size={20} aria-hidden="true" />
        <span ref={address}>{email}</span>
      </a>
      <button type="button" onClick={copy} title="Copy email address" aria-label="Copy email address">
        {feedback === "Email copied" ? <Check size={18} /> : <Copy size={18} />}
      </button>
      <span className="email-result" role="status">
        {feedback}
      </span>
    </div>
  );
}
export function Contact({ reduce }) {
  const zone = useRef(null);
  const seen = useInView(zone, { once: true, amount: 0.14 });
  return (
    <footer id="contact">
      <div className="dust-path" aria-hidden="true" />
      <div className="wrap">
        <Label>Contact</Label>
        <div className="particle-stage" ref={zone}>
          <h2 className="sr">Let’s talk.</h2>
          <div aria-hidden="true" style={{ height: "100%" }}>
            {reduce ? (
              <div className="contact-static">
                Let’s talk<i>.</i>
              </div>
            ) : (
              seen && (
                <Suspense
                  fallback={
                    <div className="contact-static">
                      Let’s talk<i>.</i>
                    </div>
                  }
                >
                  <ParticleText
                    text="Let’s talk."
                    density={3}
                    particleSize={2.45}
                    fontSize="clamp(52px, 16vw, 215px)"
                    fontFamily="Manrope"
                    idleDrift={0.1}
                    glow={false}
                    color="#fff9ef"
                    highlightColor="#ff6027"
                    gatherDuration={1050}
                    stagger={230}
                    intro="spiral"
                    burstStrength={0.78}
                    pointerRepel={17}
                    repelRadius={74}
                    scatter={140}
                  />
                </Suspense>
              )
            )}
          </div>
        </div>
        <p>Have a project in mind or need a hackathon teammate?</p>
        <EmailContact />
        <div className="actions profile-links">
          {profiles.map(({ name, href, Icon }) => (
            <Magnet key={name} padding={28} maxOffset={8} magnetStrength={6}>
              <a className={"pill " + (name === "LinkedIn" ? "primary" : "ghost")} href={href} {...external}>
                <Icon size={19} aria-hidden="true" />
                {name}
              </a>
            </Magnet>
          ))}
        </div>
        <div className="end">
          {logo}
          <small>© {new Date().getFullYear()} Akashdeep</small>
          <a href="#home">
            <Rocket size={17} />
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
