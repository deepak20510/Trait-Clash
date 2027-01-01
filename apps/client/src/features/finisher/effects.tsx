// One effect per trait, drawn with SVG and Motion. All shapes are original.
// Timeline for every effect: wind-up (0 to 0.9s), strike (0.9s), aftermath.
import { motion } from "motion/react";
import type { ReactNode } from "react";

export const IMPACT = 0.9; // seconds

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Repeatable scatter, so an effect looks the same on every render. */
const spread = (i: number, max: number) => ((i * 137.5) % max) - max / 2;
const hit = (i = 0) => ({ delay: IMPACT + i * 0.03, duration: 0.6, ease: "easeOut" as const });

/** Strategy: a glowing mind links up and topples an army of pawns. */
function Mind() {
  const pawns = range(15).map((i) => ({ x: 45 + (i % 5) * 52 + (Math.floor(i / 5) % 2) * 14, y: 215 + Math.floor(i / 5) * 34 }));
  return (
    <>
      {pawns.map((p, i) => (
        <motion.path key={`l${i}`} d={`M170 75L${p.x} ${p.y - 18}`} stroke="var(--accent)" strokeWidth="1.5" fill="none"
          initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: [0, 1, 0] }}
          transition={{ delay: 0.3 + i * 0.03, duration: 0.9 }} />
      ))}
      <motion.g initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: [0.3, 1, 1.15, 1], opacity: 1 }} transition={{ duration: 1.1 }}>
        <path d="M170 40c-22-16-58 0-50 28-18 10-8 40 16 36 6 18 30 16 34 2 4 14 28 16 34-2 24 4 34-26 16-36 8-28-28-44-50-28z" fill="var(--accent)" />
        <path d="M170 42v62M135 70q18-6 22 10M205 70q-18-6-22 10M140 92q14 4 18-6M200 92q-14 4-18-6" stroke="var(--bg)" strokeWidth="3" fill="none" />
      </motion.g>
      {pawns.map((p, i) => (
        <motion.g key={`p${i}`} initial={{ x: p.x, y: p.y, rotate: 0, opacity: 1 }}
          animate={{ x: p.x + spread(i, 120), y: p.y + 60, rotate: spread(i + 3, 260), opacity: 0.15 }} transition={hit(i)}>
          <circle cy="-16" r="7" fill="var(--text)" />
          <path d="M-5-9h10l5 22h-20z" fill="var(--text)" />
        </motion.g>
      ))}
    </>
  );
}

/** Combat: two slashes, then the rival's card breaks apart. */
function Slash() {
  return (
    <>
      {[["M110 90h60l-18 70 -42 22z", -70, -40], ["M170 90h60v55l-78 15z", 70, -50],
        ["M110 182l42-22 24 120h-66z", -60, 60], ["M152 160l78-15v135h-54z", 65, 55]].map(([d, x, y], i) => (
        <motion.path key={i} d={d as string} fill="var(--surface)" stroke="var(--edge)" strokeWidth="3"
          animate={{ x: x as number, y: y as number, rotate: (x as number) / 4, opacity: 0.2 }} transition={hit()} />
      ))}
      {["M40 40Q190 130 310 330", "M310 50Q150 160 50 320"].map((d, i) => (
        <motion.path key={d} d={d} stroke="var(--accent)" strokeWidth="9" strokeLinecap="round" fill="none"
          initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: [0, 1, 1, 0] }}
          transition={{ delay: IMPACT - 0.25 + i * 0.18, duration: 0.7 }} />
      ))}
    </>
  );
}

/** Speed: streaks and afterimages rush through the card. */
function Speed() {
  return (
    <>
      {range(16).map((i) => (
        <motion.rect key={i} y={30 + i * 20} height={1 + (i % 3)} width={60 + (i % 5) * 30} fill="var(--accent)"
          initial={{ x: -220 }} animate={{ x: 420 }} transition={{ delay: (i % 7) * 0.09, duration: 0.45, repeat: 2 }} />
      ))}
      {range(4).map((i) => (
        <motion.path key={i} d="M0 160l48 20-48 20 14-20z" fill="var(--text)"
          initial={{ x: -80, opacity: 0 }} animate={{ x: 400, opacity: [0, 1 - i * 0.22, 0] }}
          transition={{ delay: IMPACT - 0.2 + i * 0.07, duration: 0.45 }} />
      ))}
      <motion.path d="M20 180H320" stroke="var(--text)" strokeWidth="4" initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: [0, 1, 0] }} transition={hit()} />
    </>
  );
}

/** Chakra: energy spirals inwards and bursts. */
function Vortex() {
  return (
    <>
      {range(3).map((i) => (
        <motion.circle key={i} cx="170" cy="180" r={40 + i * 28} fill="none" stroke="var(--accent)" strokeWidth={8 - i * 2}
          strokeDasharray={`${90 + i * 40} ${60 + i * 20}`} strokeLinecap="round"
          initial={{ rotate: 0, scale: 2, opacity: 0 }}
          animate={{ rotate: i % 2 ? -540 : 540, scale: [2, 0.6, 2.6], opacity: [0, 1, 0] }}
          transition={{ duration: 2, times: [0, 0.45, 1], delay: i * 0.08 }} />
      ))}
      <motion.circle cx="170" cy="180" r="30" fill="var(--accent)" initial={{ scale: 0 }}
        animate={{ scale: [0, 1.4, 7], opacity: [1, 1, 0] }} transition={{ duration: 1.6, times: [0, 0.56, 1] }} />
    </>
  );
}

/** Ninjutsu: a sealing circle stamps down and blades fly outwards. */
function Seal() {
  return (
    <>
      <motion.g initial={{ scale: 3, rotate: -90, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ duration: IMPACT, ease: "easeIn" }} fill="none" stroke="var(--accent)">
        <circle cx="170" cy="180" r="100" strokeWidth="6" />
        <circle cx="170" cy="180" r="74" strokeWidth="2" strokeDasharray="10 7" />
        <rect x="122" y="132" width="96" height="96" strokeWidth="3" />
        <rect x="122" y="132" width="96" height="96" strokeWidth="3" transform="rotate(45 170 180)" />
      </motion.g>
      {range(12).map((i) => (
        <g key={i} transform={`translate(170 180) rotate(${i * 30})`}>
          <motion.path d="M0-6L34 0 0 6 6 0z" fill="var(--text)" initial={{ x: 0, opacity: 0 }}
            animate={{ x: 190, opacity: [0, 1, 0] }} transition={hit()} />
        </g>
      ))}
    </>
  );
}

/** Wealth: coins pour down and pile up. */
function Coins() {
  return (
    <>
      {range(44).map((i) => (
        <motion.g key={i} initial={{ x: 170 + spread(i, 300), y: -30 }} animate={{ y: 335 - (i % 8) * 17 - Math.abs(spread(i, 300)) / 8 }}
          transition={{ delay: 0.2 + i * 0.03, type: "spring", stiffness: 90, damping: 13 }}>
          <ellipse rx="17" ry="10" fill="#e8b93a" stroke="#8a6510" strokeWidth="2" />
          <ellipse rx="9" ry="5" fill="none" stroke="#8a6510" strokeWidth="1.5" />
        </motion.g>
      ))}
    </>
  );
}

/** Influence: banners rise one by one and turn to your side. */
function Banners() {
  return (
    <>
      {range(9).map((i) => (
        <motion.g key={i} initial={{ x: 30 + i * 35, y: 400 }} animate={{ y: 120 + Math.abs(i - 4) * 22 }}
          transition={{ delay: 0.2 + Math.abs(i - 4) * 0.12, type: "spring", stiffness: 80, damping: 12 }}>
          <path d="M0 0v220" stroke="var(--edge)" strokeWidth="3" />
          <motion.path d="M0 4h28v56l-14-12L0 60z" initial={{ fill: "var(--edge)" }} animate={{ fill: "var(--accent)" }}
            transition={{ delay: IMPACT + Math.abs(i - 4) * 0.1 }} />
        </motion.g>
      ))}
    </>
  );
}

/** Any trait without its own effect. */
function Burst() {
  return (
    <>
      {range(24).map((i) => (
        <g key={i} transform={`translate(170 180) rotate(${i * 15})`}>
          <motion.rect x="30" y="-3" height="6" width="30" rx="3" fill="var(--accent)" initial={{ opacity: 0 }}
            animate={{ x: 190, opacity: [0, 1, 0] }} transition={hit()} />
        </g>
      ))}
    </>
  );
}

// New trait: add one line here. Anything missing uses Burst.
const EFFECTS: Record<string, () => ReactNode> = {
  intelligence: Mind, cunning: Mind, combat: Slash, speed: Speed,
  chakra: Vortex, ninjutsu: Seal, wealth: Coins, influence: Banners,
};

export function TraitEffect({ trait }: { trait: string }) {
  const Effect = EFFECTS[trait] ?? Burst;
  return (
    <svg className="effect" viewBox="0 0 340 360" aria-hidden="true">
      <Effect />
    </svg>
  );
}
