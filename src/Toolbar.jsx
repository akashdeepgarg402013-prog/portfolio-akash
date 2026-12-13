import React, { useState, useEffect } from "react";
import { House, Layers, UserRound, Mail, Gamepad2, AudioLines, Headphones } from "lucide-react";
import Dock from "./bits/Dock";
import { pages } from "./content";

const icons = [House, Layers, UserRound, Mail];
export default function Toolbar({ audio, launch, reduce }) {
  const [section, setSection] = useState("home");
  useEffect(() => {
    let frame;
    const sections = pages.map((label) => document.getElementById(label.toLowerCase()));
    const refresh = () => {
      frame = 0;
      const visible = sections.filter((el) => el.getBoundingClientRect().top <= innerHeight * 0.45);
      setSection(
        innerHeight + scrollY >= document.documentElement.scrollHeight - 2
          ? "contact"
          : visible.at(-1)?.id || "home",
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(refresh);
    };
    refresh();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  if (section === "home") return null;
  const items = pages.map((label, i) => {
    const Icon = icons[i],
      id = label.toLowerCase();
    return {
      label,
      icon: <Icon size={21} />,
      active: section === id,
      onClick: () => {
        if (location.hash === "#" + id) document.getElementById(id).scrollIntoView();
        else location.hash = id;
      },
    };
  });
  items.push(
    { separator: true },
    { label: "Orbit Rush", icon: <Gamepad2 size={23} />, onClick: launch },
    {
      label: "Music",
      icon: audio.sound ? <AudioLines size={21} /> : <Headphones size={21} />,
      active: audio.sound,
      onClick: audio.open,
    },
  );
  return (
    <div className="wayfinder">
      <Dock
        items={items}
        tiles={false}
        gap={4}
        roundness={1}
        baseItemSize={42}
        magnification={reduce ? 42 : 59}
        bounce={!reduce}
        distance={92}
        panelHeight={58}
        style={{ "--dock-panel": "#10131cf2", "--dock-dot": "#ff682c", "--dock-panel-edge": "#ffffff2e" }}
      />
    </div>
  );
}
