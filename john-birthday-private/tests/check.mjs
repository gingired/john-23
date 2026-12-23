import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const url = "http://localhost:5187",
    p = await browser.newPage({ hasTouch: true });
  p.setDefaultTimeout(7000);
  const errors = [];
  p.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("403"))
      errors.push(m.text());
  });
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(url);
  await p.waitForSelector("input");
  const api = () => p.request.get(url + "/api/unlock");
  assert.equal((await api()).status(), 401);
  const widths = [1440, 1024, 768, 430, 375, 390];
  async function size(width) {
    await p.setViewportSize({ width, height: width > 800 ? 900 : 844 });
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  for (const w of widths) {
    await size(w);
    await p.screenshot({ path: "/tmp/" + w + ".png" });
  }
  const pin = readFileSync("api/unlock.js", "utf8").match(
    /const pin = "(\d{4})"/,
  )[1];
  await p.locator("#d0").tap();
  await p.keyboard.type(pin === "0000" ? "1111" : "0000");
  await p.getByText("try again ♡").waitFor();
  assert.equal(await p.evaluate(() => document.activeElement.id), "d0");
  await p.evaluate((value) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text/plain", value);
    document.activeElement.dispatchEvent(
      new ClipboardEvent("paste", { clipboardData, bubbles: true }),
    );
  }, pin);
  await p.waitForSelector(".sealed");
  assert.equal((await api()).status(), 200);
  await p.screenshot({ path: "/tmp/env.png" });
  await p.mouse.move(255, 477);
  await p.mouse.down();
  await p.mouse.move(285, 488, { steps: 5 });
  await p.mouse.up();
  await p.waitForTimeout(800);
  assert(await p.locator(".sealed").count());
  const cd = await p.context().newCDPSession(p);
  for (const [type, touchPoints] of [
    ["touchStart", [{ x: 255, y: 477 }]],
    ["touchMove", [{ x: 360, y: 530 }]],
    ["touchEnd", []],
  ])
    await cd.send("Input.dispatchTouchEvent", { type, touchPoints });
  await p.locator(".open").click();
  for (const scene of ["opening", "emerging", "unfolding", "reading"]) {
    await p.waitForSelector("." + scene);
    await p.waitForTimeout(180);
    await p.screenshot({ path: "/tmp/" + scene + ".jpg", quality: 70 });
  }
  for (const w of widths) await size(w);
  const actual = (await p.locator("article p").allTextContents()).join("\n\n");
  assert.equal(
    createHash("sha256").update(actual).digest("hex"),
    readFileSync("tests/digest", "utf8"),
  );
  await p.getByText("open again").click();
  await p.waitForSelector(".sealed");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.locator(".ribbon").press("Enter");
  await p.locator(".open").press("Space");
  const [session] = await p.context().cookies();
  await p.getByText("seal the letter").click();
  await p.waitForSelector(".locked");
  assert.equal((await api()).status(), 401);
  await p.context().addCookies([session]);
  assert.equal((await api()).status(), 401);
  assert.deepEqual(errors, []);
  console.log("passed");
} finally {
  await browser.close();
}
