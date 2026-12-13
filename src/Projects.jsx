import React, { useEffect, useState, useRef, lazy, Suspense } from "react";
import { motion, useInView, useScroll, useTransform } from "motion/react";
import { X, Plus, Globe2, Github, Gamepad2 } from "lucide-react";
import TiltedCard from "./bits/TiltedCard";
import ScrollStack, { ScrollStackItem } from "./bits/ScrollStack";
import DecryptedText from "./bits/DecryptedText";
import { projects, external } from "./content";
import { cue } from "./sound";

const Experiment = lazy(() => import("./Experiments"));
export function Label({ children }) {
  return (
    <div className="kicker">
      <DecryptedText
        text={children}
        animateOn="inViewHover"
        sequential
        revealDirection="start"
        characters="AEKRV5321+*/"
        speed={32}
      />
    </div>
  );
}
export const entrance = {
  initial: { opacity: 0, y: 35 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.74, ease: [0.16, 1, 0.35, 1] },
};
function Live({ p }) {
  return (
    <a {...external} href={p.url} className="pill primary">
      {p.name === "Trekora" ? (
        <>
          <Globe2 size={19} />
          Visit site
        </>
      ) : (
        <>
          <Gamepad2 size={20} />
          Play game
        </>
      )}
    </a>
  );
}
function Cover({ p }) {
  return (
    <div className={"cover " + p.name.toLowerCase()}>
      <div />
      <div className="cover-logo">
        <p.Icon />
        {p.name}
      </div>
    </div>
  );
}
function World({ p, open, reduce }) {
  const ref = useRef(null);
  const active = useInView(ref, { margin: "60px" });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const zoom = useTransform(scrollYProgress, [0, 1], [1.18, 1]);
  const textY = useTransform(scrollYProgress, [0, 0.75], [60, 0]);
  const space = p.name === "Astralith";
  const follow = (e) => {
    if (reduce || e.pointerType !== "mouse") return;
    const frame = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--px", ((e.clientX - frame.left) / frame.width - 0.5) * -22 + "px");
    ref.current.style.setProperty("--py", ((e.clientY - frame.top) / frame.height - 0.5) * -18 + "px");
  };
  return (
    <article
      ref={ref}
      onPointerMove={follow}
      onPointerLeave={() => {
        ref.current.style.setProperty("--px", "0px");
        ref.current.style.setProperty("--py", "0px");
      }}
      className={"scene " + (space ? "lunar" : "alpine") + (active ? " active" : "")}
    >
      <motion.div className="scene-scale" aria-hidden="true" style={reduce ? {} : { scale: zoom }}>
        <div className="scene-image" />
        {space ? (
          <div className="meteors">
            {[1, 2, 3].map((i) => (
              <b key={i} />
            ))}
          </div>
        ) : (
          <div className="haze">
            <b />
            <b />
          </div>
        )}
      </motion.div>
      <div className="scene-overlay" />
      <motion.div className="scene-copy" style={reduce ? {} : { y: textY }}>
        <div className="scene-kind">
          <p.Icon size={26} />
          {p.kind}
        </div>
        <h3>{p.name}</h3>
        <p>{p.caption}</p>
        <div className="tags">
          {p.tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <div className="actions">
          <button className="scene-button pill" onClick={() => open(p)}>
            <Plus size={20} />
            Explore project
          </button>
          <Live p={p} />
        </div>
      </motion.div>
    </article>
  );
}
export default function Projects({ reduce }) {
  const [item, setItem] = useState(null);
  const modal = useRef(null);
  useEffect(() => {
    if (!item) return;
    const current = modal.current;
    const old = document.body.style.overflow;
    current.showModal();
    current.scrollTop = 0;
    document.body.style.overflow = "hidden";
    cue("open");
    return () => {
      document.body.style.overflow = old;
    };
  }, [item]);
  return (
    <section id="projects" className="section wrap">
      <Label>Portfolio</Label>
      <motion.h2 {...entrance}>
        Selected projects<i>.</i>
      </motion.h2>
      <ScrollStack
        className="flight-deck"
        useWindowScroll={true}
        smoothScroll={false}
        snap={false}
        itemDistance={44}
        stackPosition="8%"
        itemStackDistance={24}
        holdDistance={64}
        itemScale={reduce ? 0 : 0.063}
        tiltAmount={reduce ? 0 : 5}
        dimAmount={0.45}
      >
        {projects.map((p) => (
          <ScrollStackItem key={p.name}>
            <World p={p} open={setItem} reduce={reduce} />
          </ScrollStackItem>
        ))}
      </ScrollStack>
      <dialog
        ref={modal}
        className="case"
        aria-labelledby="project-name"
        onClose={() => setItem(null)}
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close();
        }}
      >
        {item && (
          <div className="project-body">
            <button className="close" aria-label="Close project" onClick={() => modal.current.close()}>
              <X />
            </button>
            <div className="showcase">
              <div className="banner">
                <TiltedCard
                  imageWidth="100%"
                  imageHeight="100%"
                  containerHeight="100%"
                  showTooltip={false}
                  scaleOnHover={1.01}
                  rotateAmplitude={6}
                  shadow={0.2}
                  glare={0.36}
                  radius={16}
                  gyroscope={false}
                  intro={false}
                >
                  <Cover p={item} />
                </TiltedCard>
              </div>
              <div className="details">
                <Label>{item.kind}</Label>
                <h3 id="project-name">{item.name}</h3>
                <p>{item.story}</p>
                <ul>
                  {item.details.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
                <div className="actions">
                  <Live p={item} />
                  <a {...external} href={item.source} className="pill ghost">
                    <Github size={19} />
                    Source code
                  </a>
                </div>
              </div>
            </div>
            <Suspense fallback={<div className="demo" />}>
              <Experiment space={item.name === "Astralith"} reduce={reduce} />
            </Suspense>
          </div>
        )}
      </dialog>
    </section>
  );
}
