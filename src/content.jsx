import React from "react";
import { Github, Instagram, Linkedin, Mail, Mountain, Orbit } from "lucide-react";
export const github = "https://github.com/akashdeepgarg402013-prog";
export const instagram = "https://www.instagram.com/akash_music18/";
export const linkedin = "https://www.linkedin.com/in/akashdeep-624a39394/";
export const email = "akashdeepgarg40.2013@gmail.com";
export const profiles = [
  { name: "LinkedIn", href: linkedin, Icon: Linkedin },
  { name: "GitHub", href: github, Icon: Github },
  { name: "Instagram", href: instagram, Icon: Instagram },
];
export const socials = [...profiles, { name: "Email", href: "mailto:" + email, Icon: Mail }];
export const projects = [
  {
    name: "Trekora",
    Icon: Mountain,
    kind: "Travel platform",
    url: "https://trekora1.vercel.app/",
    source: github + "/TrekOra",
    caption: "Explore Himalayan treks, find a group and plan the trip together.",
    tags: ["React", "Three.js", "Leaflet", "Supabase"],
    story:
      "I wanted the first step of planning a trek to feel like exploring a trail. Scrolling takes you through a 3D Himalayan landscape. From there, you can look for treks that match your mood and preferred climate.",
    details: [
      "Explore routes on an interactive map and save maps for offline use.",
      "Create a group, invite friends with a QR code and coordinate in chat.",
    ],
  },
  {
    name: "Astralith",
    Icon: Orbit,
    kind: "3D game prototype",
    url: "https://astralith-orcin.vercel.app/",
    source: github + "/astralith-",
    caption: "Build a spacecraft on Earth and pilot it through the solar system.",
    tags: ["JavaScript", "Three.js", "Vite"],
    story:
      "I wanted the trip into space to start on the ground. In Astralith you assemble a spacecraft before you fly it, then take control through launch, flight and landing.",
    details: [
      "Move between the workbench, flight controls and a system map.",
      "Manage heat as you travel and explore planetary environments in 3D.",
    ],
  },
];
export const external = { target: "_blank", rel: "noopener noreferrer" };
export const pages = ["Home", "Projects", "About", "Contact"];
export const logo = (
  <a className="mark" href="#home" aria-label="Akashdeep home">
    <svg viewBox="0 0 54 48" fill="currentColor" aria-hidden="true">
      <path d="M1 43 21 4H32L52 43H39L26.4 17.2 14 43Z" />
      <circle fill="var(--orange)" cx="26" cy="37" r="6" />
    </svg>
  </a>
);
