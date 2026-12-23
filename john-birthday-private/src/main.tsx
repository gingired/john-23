import { createRoot } from "react-dom/client";
import { useEffect, useRef, useState, Fragment } from "react";
import { useReducedMotion } from "motion/react";
import { Ribbon } from "./Ribbon";
import { Flower, Flowers, Sprig } from "./Flowers";
import { config as c, type Letter } from "./config";
import "@fontsource/cormorant-garamond/latin-600-italic.css";
import "@fontsource/parisienne/latin-400.css";
import "@fontsource/eb-garamond/latin-400.css";
import "./style.css";

function api(method = "GET", pin?: string) {
  return fetch("/api/unlock", {
    method,
    headers: { "Content-Type": "application/json", "X-Letter": "1" },
    body: pin ? JSON.stringify({ pin }) : undefined,
    cache: "no-store",
  });
}
function Entrance({
  unlock,
  success,
}: {
  unlock: (l: Letter) => void;
  success: boolean;
}) {
  const [digits, set] = useState(["", "", "", ""]),
    [error, warn] = useState(""),
    [busy, wait] = useState(false);
  const fields = useRef<HTMLInputElement[]>([]);
  async function enter(i: number, value: string) {
    if (busy) return;
    warn("");
    const d = [...digits],
      nums = value.replace(/\D/g, "").slice(0, 4);
    if (nums.length === 4) i = 0;
    if (!nums) d[i] = "";
    else
      nums.split("").forEach((n, j) => {
        if (i + j < 4) d[i + j] = n;
      });
    set(d);
    if (!d.every(Boolean)) {
      if (nums) fields.current[Math.min(i + nums.length, 3)].focus();
      return;
    }
    wait(true);
    try {
      const res = await api("POST", d.join(""));
      if (res.ok) {
        const r = await api();
        if (!r.ok) throw Error();
        fields.current.forEach((f) => f.blur());
        unlock(await r.json());
        return;
      }
      warn(
        res.status === 429
          ? "try in five minutes ♡"
          : res.status === 403
            ? "try again ♡"
            : "please retry shortly",
      );
    } catch {
      warn("please retry shortly");
    }
    set(["", "", "", ""]);
    wait(false);
    fields.current[0].focus();
  }
  return (
    <section className={"entrance " + (success ? "success" : "")}>
      <div className="scene">
        <div className="typeset">
          <h1>
            for {c.name}, on your {c.age}rd
          </h1>
          <div className="script">{c.intro}</div>
          <div className="ornament">{success ? <Flower /> : "♡"}</div>
          <label htmlFor="d0">enter the secret code</label>
          <div className={"digits " + (error ? "shake" : "")}>
            {digits.map((d, i) => (
              <input
                id={"d" + i}
                key={i}
                ref={(el) => {
                  if (el) fields.current[i] = el;
                }}
                aria-label={"secret code digit " + (i + 1)}
                value={d}
                type="password"
                readOnly={busy}
                autoComplete="off"
                inputMode="numeric"
                onFocus={(e) => e.target.select()}
                onChange={(e) => enter(i, e.target.value)}
                onPaste={(e) => {
                  e.preventDefault();
                  enter(i, e.clipboardData.getData("text"));
                }}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !d && i) {
                    e.preventDefault();
                    fields.current[i - 1].focus();
                    enter(i - 1, "");
                  }
                }}
              />
            ))}
          </div>
          <div className="hint" role="status">
            {error || "hint: " + c.hint}
          </div>
          <div className="foil">{c.age}</div>
        </div>
      </div>
    </section>
  );
}
function Content({ letter: l }: { letter: Letter }) {
  return (
    <>
      <div className="foil">{c.age}</div>
      <h1 tabIndex={-1}>
        happy {c.age}rd birthday, {c.name}
      </h1>
      {l.date && <time>{l.date}</time>}
      {l.paragraphs.map((p, i) => (
        <Fragment key={i}>
          <p className={i === l.paragraphs.length - 1 ? "signature" : ""}>
            {p
              .split(/(\*\*[^*]+\*\*|\*[^*]+\*)/)
              .map((s, j) =>
                s.startsWith("**") ? (
                  <b key={j}>{s.slice(2, -2)}</b>
                ) : s.startsWith("*") ? (
                  <em key={j}>{s.slice(1, -1)}</em>
                ) : (
                  s
                ),
              )}
          </p>
          {l.images
            ?.filter(
              (a) =>
                a.after === i &&
                /^data:image\/(png|jpeg|webp);base64,/.test(a.src),
            )
            .map((a, j) => (
              <figure key={j}>
                <img src={a.src} alt={a.alt} />
                <figcaption>{a.caption}</figcaption>
              </figure>
            ))}
        </Fragment>
      ))}
      {l.annotation && <aside>{l.annotation}</aside>}
      {c.noteEnabled && l.note && l.note !== "[HIDDEN BIRTHDAY MESSAGE]" && (
        <details>
          <summary aria-label="birthday note">
            <Flower />
          </summary>
          <aside>{l.note}</aside>
        </details>
      )}
    </>
  );
}
type Stage =
  | "locked"
  | "unlocking"
  | "sealed"
  | "untied"
  | "opening"
  | "emerging"
  | "unfolding"
  | "reading";
const steps: Partial<Record<Stage, [Stage, number]>> = {
  unlocking: ["sealed", 1600],
  opening: ["emerging", 950],
  emerging: ["unfolding", 1650],
  unfolding: ["reading", 1550],
};
function App() {
  const [stage, go] = useState<Stage>("locked"),
    [letter, save] = useState<Letter>(),
    [error, warn] = useState("");
  const reduced = useReducedMotion();
  useEffect(() => {
    const next = steps[stage];
    if (next) {
      const timer = setTimeout(() => go(next[0]), reduced ? 35 : next[1]);
      return () => clearTimeout(timer);
    }
    document
      .querySelector<HTMLElement>(".ribbon,.open,article h1")
      ?.focus({ preventScroll: true });
  }, [stage, reduced]);
  async function close(lock: boolean) {
    try {
      const res = await api(lock ? "DELETE" : "GET");
      if (!res.ok && res.status !== 401) throw Error();
      warn("");
      scrollTo(0, 0);
      if (lock || !res.ok) {
        save(undefined);
        go("locked");
      } else go("sealed");
    } catch {
      warn("connection interrupted, please retry");
    }
  }
  const reading = stage === "reading",
    expanded = reading || stage === "unfolding";
  return (
    <main className={stage}>
      {letter && (
        <>
          <Flowers />
          <div className="package" inert={stage === "unlocking"}>
            <div className="back" />
            <div className="flap" />
            <article aria-hidden={!reading} inert={!reading}>
              {expanded && (
                <>
                  <Sprig />
                  <Sprig />
                  <Content letter={letter} />
                  <footer>
                    <Flower />
                    <button onClick={() => close(false)}>
                      open again
                    </button> ·{" "}
                    <button onClick={() => close(true)}>seal the letter</button>
                    <div role="alert">{error}</div>
                  </footer>
                </>
              )}
            </article>
            <div className="pocket" />
            <div className="front">
              <Flower />
              <span>{c.age}</span>
            </div>
            {(stage === "sealed" || stage === "unlocking") && (
              <>
                <div className="tag">
                  {c.name[0].toUpperCase() + c.name.slice(1)}
                </div>
                <Ribbon done={() => go("untied")} />
                <div className="prompt">pull the ribbon to open</div>
              </>
            )}
            {stage === "untied" && (
              <button className="open" onClick={() => go("opening")}>
                <span className="prompt">open your letter</span>
              </button>
            )}
          </div>
        </>
      )}
      {(stage === "locked" || stage === "unlocking") && (
        <Entrance
          success={!!letter}
          unlock={(l) => {
            save(l);
            go("unlocking");
          }}
        />
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
