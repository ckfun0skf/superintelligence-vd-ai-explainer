// Usage: node shoot.cjs out.png "v=a"   (v=a: WORD MADE FLESH title, v=b: GREATER THAN AI? hook)
const { chromium } = require("playwright");
(async () => {
  const [out, query] = [process.argv[2], process.argv[3] || ""];
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
  const errs = []; page.on("pageerror", (e) => errs.push(String(e))); page.on("requestfailed", (r) => errs.push("failed " + r.url()));
  await page.goto("file://" + __dirname + "/compose.html?" + query);
  await page.waitForFunction(() => window.__ready, null, { timeout: 20000 });
  await page.waitForTimeout(300);
  await page.locator("#c").screenshot({ path: out });
  console.log("ok", errs.length ? errs : "no errors");
  await browser.close();
})();
