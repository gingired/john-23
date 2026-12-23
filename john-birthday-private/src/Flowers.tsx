import { useMemo } from "react";
export function Flower({ kind = 0 }) {
  return (
    <svg viewBox="-14 -14 28 28" aria-hidden="true">
      {kind === 3 ? (
        <path fill="#91a081" d="M-10 10Q-10 -8 10 -10Q12 7 -10 10" />
      ) : (
        Array.from({ length: [8, 1, 5, 1, 1][kind] }, (_, i) => (
          <path
            key={i}
            transform={"rotate(" + i * (kind === 2 ? 72 : 45) + ")"}
            fill={["#e898a4", "#d16e83", "#ffced2", "", "#f49f98"][kind]}
            stroke="#ae6063"
            strokeWidth=".3"
            d={
              kind === 1
                ? "M-7 7Q-14 -12 4 -10Q16 -1 -7 7"
                : "M0 2C-5 -4 -6 -14 0 -11C6 -14 5 -4 0 2"
            }
          />
        ))
      )}
      {(kind === 0 || kind === 2) && <circle r="3" fill="#bd904a" />}
    </svg>
  );
}
export function Flowers() {
  const items = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const x = Math.random();
        return (
          <span
            key={i}
            style={{
              left: (x < 0.5 ? x * 0.39 : 1 - (1 - x) * 0.39) * 100 + "%",
              width: 13 + Math.random() * 26,
              opacity: 0.45 + x * 0.45,
              animationDuration: 5 + Math.random() * 7 + "s",
              animationDelay: Math.random() * 3 + "s",
              animationIterationCount: i < 5 ? "infinite" : 1,
            }}
          >
            <i style={{ animationDuration: 2 + x * 3 + "s" }}>
              <Flower kind={i % 5} />
            </i>
          </span>
        );
      }),
    [],
  );
  return <div className="flowers">{items}</div>;
}
export function Sprig() {
  return (
    <svg className="sprig" viewBox="0 0 100 110" aria-hidden="true">
      <path
        d="M7 100 Q10 29 88 9M17 60Q27 30 19 17M31 40Q49 29 68 40"
        stroke="#868156"
        fill="none"
        strokeWidth="1.4"
      />
      {[
        [12, 73, -42],
        [16, 64, 56],
        [23, 48, -37],
        [40, 31, 56],
        [49, 24, -22],
        [63, 17, 68],
        [51, 35, 115],
      ].map(([x, y, r]) => (
        <path
          key={x}
          fill="#96a17a"
          stroke="#757853"
          strokeWidth=".6"
          transform={`translate(${x} ${y}) rotate(${r})`}
          d="M0 0Q-10 -9 0 -21Q9 -8 0 0L0 -17Z"
        />
      ))}
      {[
        [6, 3, 25],
        [9, 21, 37],
        [55, 26, 28],
        [71, 2, 15],
      ].map(([x, y, w], i) => (
        <svg key={x} x={x} y={y} width={w} height={w}>
          <Flower kind={i % 2 ? 0 : 2} />
        </svg>
      ))}
    </svg>
  );
}
