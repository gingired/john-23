import { useRef, useState } from "react";
import { useSpring, useMotionValueEvent, useReducedMotion } from "motion/react";
type Pull = { x: number; y: number; side: number };
export function Ribbon({ done }: { done: () => void }) {
  const spring = { stiffness: 235, damping: 23 };
  const progress = useSpring(0, spring),
    x = useSpring(0, spring),
    y = useSpring(0, spring);
  const start = useRef<Pull | null>(null),
    finished = useRef(false),
    side = useRef(1);
  const [p, set] = useState(0),
    [exit, fall] = useState(false);
  const reduced = useReducedMotion();
  useMotionValueEvent(progress, "change", (v) => {
    set(Math.max(0, Math.min(1, v)));
    if (finished.current && v > 0.98) fall(true);
  });
  function untie() {
    if (finished.current) return;
    finished.current = true;
    if (reduced || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return done();
    x.set(side.current * 175);
    y.set(60);
    progress.set(1);
  }
  const k = 1 - 0.97 * p;
  return (
    <button
      className={"ribbon " + (exit ? "fall" : "")}
      aria-label="pull the ribbon to open"
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget && exit) done();
      }}
      onClick={(e) => {
        if (!e.detail) untie();
      }}
      onPointerDown={(e) => {
        if (start.current || finished.current || !e.isPrimary) return;
        const b = e.currentTarget.getBoundingClientRect();
        side.current = e.clientX < b.left + b.width / 2 ? -1 : 1;
        start.current = { x: e.clientX, y: e.clientY, side: side.current };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!start.current) return;
        const s = 600 / e.currentTarget.clientWidth,
          dx = (e.clientX - start.current.x) * s,
          dy = (e.clientY - start.current.y) * s;
        x.set(dx);
        y.set(dy);
        progress.set(Math.min(0.96, Math.hypot(dx, dy) / 160));
      }}
      onPointerUp={(e) => {
        if (!start.current) return;
        const d = Math.hypot(
          e.clientX - start.current.x,
          e.clientY - start.current.y,
        );
        start.current = null;
        if (d < 6 || d >= e.currentTarget.clientWidth * 0.23) untie();
        else reset();
      }}
      onLostPointerCapture={() => {
        if (start.current) reset();
      }}
    >
      <svg viewBox="-300 -185 600 370" aria-hidden="true">
        <defs>
          {["wrap", "loop", "tail", "knot"].map((id, i) => (
            <linearGradient
              key={id}
              id={id}
              x2={["0", "25%", "95%", "100%"][i]}
              y2={["100%", "100%", "35%", "0"][i]}
            >
              {[
                "#934459",
                "#fbe1db",
                "#d58996",
                "#f7b8b7",
                "#ffded1",
                "#cd7686",
                "#913c53",
              ].map((c, j) => (
                <stop
                  key={j}
                  offset={[0, 0.05, 0.16, 0.44, 0.61, 0.93, 1][j]}
                  stopColor={c}
                />
              ))}
            </linearGradient>
          ))}
        </defs>
        {[1, -1].map((d) => {
          const active = side.current === d;
          const u = active ? x.get() * d : -95 * p,
            v = active ? y.get() : 55 * p;
          const end = 141 + u,
            h = 143 + v;
          return (
            <g key={d} transform={`scale(${d} 1)`}>
              <path
                fill="url(#wrap)"
                d={`M-2 -19 Q150 ${-22 + p * 116} ${301 - 90 * p} ${-22 + 185 * p}v44 Q150 ${20 + p * 130} -2 19Z`}
              />
              <path
                fill="url(#tail)"
                d={`M0 -9 C80 35 ${end - 89} ${h - 72} ${end + 24} ${h - 22} l-22 4 -9 23 C${end - 92} ${h - 22} 52 38 0 13Z`}
              />
              <g transform={`scale(${k} ${1 - p * 0.86}) rotate(${p * 32})`}>
                <path
                  fill="url(#loop)"
                  d="M0 0 C115 -102 137 -96 158 -35 Q181 34 0 10Z"
                />
                <path fill="#7a293a" d="M9 4 Q150 -62 158 -24 Q151 22 9 4" />
                <path fill="url(#wrap)" d="M8 4 Q86 0 157 -25 Q150 29 8 10" />
                <path
                  fill="none"
                  stroke="#fff1de"
                  strokeWidth=".9"
                  d="M12 2 Q143 -62 158 -29"
                />
              </g>
            </g>
          );
        })}
        <rect
          transform={`rotate(${10 + p * 27}) scale(${1 - p * 0.63} ${1 + p * 0.3})`}
          x="-22"
          y="-25"
          rx="11"
          width="44"
          height="50"
          fill="url(#knot)"
        />
      </svg>
    </button>
  );
  function reset() {
    start.current = null;
    x.set(0);
    y.set(0);
    progress.set(0);
  }
}
