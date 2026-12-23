// Private repository only. Edit the four-digit PIN and birthday letter here.
const pin = "1019";
const letter = {
  paragraphs: [
    "dear my boyfriend john,",
    "happiest birthday to you! i wish you great health, happiness, and success. you survived 23 years of your life! what an amazing feat. that's something to be grateful for every day. your life is meaningful, and bonding with you is sooo good. i enjoy seeing you laugh, be at peace, and work ambitiously toward your goals in life. i'm so grateful that we can grow as individuals while still growing together.",
    "being with you feels easy. conversations simply flow, and i lose track of time. thank you for yapping with me and going on side quests together. i really enjoy connecting with your authentic self, with no filter. i want to continue taking care of you.",
    "you're now 23! and i know you'll only get better and better. i hope you get to explore more of your interests, and remember that i'm here to support you. do things that matter to you!",
    "i'm keeping this message short because the greatest gift i can give you is my support and, of course, using my head.",
    "happy birthday, john!",
    "your girlfriend,",
    "ysa xx",
  ],
  date: "",
  images: [],
  annotation: "",
  note: "",
};
// Server-side signing key. Keep private.
const secret =
  "540e1586ebc7b56991abff822f05ed8ea718784d7cdf18f13f81de0a3674ca6d";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
const records = new Map();
const memory = async (op, key, value, _, ttl) => {
  const now = Date.now();
  const entry = records.get(key);
  if (entry && entry.until <= now) records.delete(key);
  const current = records.get(key);
  if (op === "GET") return current?.value;
  if (op === "DEL") return records.delete(key);
  if (op === "EXPIRE") {
    if (current) current.until = now + Number(value) * 1000;
    return 1;
  }
  if (records.size >= 10000) {
    for (const [k, v] of records) if (v.until <= now) records.delete(k);
    if (records.size >= 10000 && !current) throw Error();
  }
  const n = op === "INCR" ? (current?.value || 0) + 1 : 1;
  records.set(key, {
    value: n,
    until: now + Number(ttl || 301) * 1000,
  });
  return n;
};
export function createHandler(store = memory, local = false) {
  return async (req, res) => {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Content-Type", "application/json");
    function send(status, data = null) {
      res.statusCode = status;
      res.end(JSON.stringify(data));
    }
    const cookie = (token, seconds) =>
      res.setHeader(
        "Set-Cookie",
        `letter=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${seconds}${local ? "" : "; Secure"}`,
      );
    try {
      const method = req.method;
      if (method !== "GET" && req.headers["x-letter"] !== "1") return send(403);
      if (method === "DELETE") cookie("", 0);
      if (!["POST", "GET", "DELETE"].includes(method || "")) return send(405);
      const match = req.headers.cookie?.match(
        /(?:^|;\s*)letter=(\d{10})\.([a-f0-9]{32})\.([a-f0-9]{64})(?:;|$)/,
      );
      if (method !== "POST" && !match)
        return send(method === "DELETE" ? 200 : 401);
      if (
        typeof secret !== "string" ||
        !/^[a-f0-9]{64}$/.test(secret) ||
        !Array.isArray(letter.paragraphs) ||
        !letter.paragraphs.length ||
        !letter.paragraphs.every((p) => typeof p === "string")
      ) {
        console.error("Check letter paragraphs and secret");
        return send(503);
      }
      const sign = (payload) =>
        createHmac("sha256", Buffer.from(secret, "hex"))
          .update("letter-v1:" + pin + ":" + payload)
          .digest();
      const now = Math.floor(Date.now() / 1000);
      if (method === "POST") {
        const ip = local
          ? "local"
          : req.headers["x-vercel-forwarded-for"] ||
            req.headers["x-forwarded-for"] ||
            "unknown";
        const key = "tries:" + ip + ":" + Math.floor(now / 300);
        if (Number(await store("INCR", key)) > 8) return send(429);
        await store("EXPIRE", key, "301");
        const supplied = req.body?.pin;
        if (
          typeof supplied !== "string" ||
          !/^\d{4}$/.test(supplied) ||
          !timingSafeEqual(Buffer.from(supplied), Buffer.from(pin))
        )
          return send(403);
        await store("DEL", key);
        const payload = now + 3600 + "." + randomBytes(16).toString("hex");
        cookie(payload + "." + sign(payload).toString("hex"), 3600);
        return send(200);
      }
      const [, exp, id, mac] = match;
      const left = Number(exp) - now;
      if (
        left <= 0 ||
        !timingSafeEqual(sign(exp + "." + id), Buffer.from(mac, "hex"))
      )
        return send(method === "DELETE" ? 200 : 401);
      if (method === "DELETE") {
        await store("SET", "revoked:" + id, "1", "EX", String(left));
        return send(200);
      }
      if (await store("GET", "revoked:" + id)) return send(401);
      return send(200, letter);
    } catch {
      console.error("Check letter syntax and session storage");
      return send(503);
    }
  };
}
export default createHandler(memory);
