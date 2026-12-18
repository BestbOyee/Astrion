/**
 * Focused browser smoke test for guided pathways.
 *
 * Requires a running production server (default http://localhost:3100) and a
 * local Chrome or Chromium install. No npm dependencies are used: the script
 * talks to Chrome through the built-in DevTools protocol.
 *
 * Usage:
 *   npm run build
 *   PORT=3100 npm run start   # in another terminal
 *   npm run test:browser
 *
 * Optional environment variables:
 *   ASTRION_BASE_URL  Server URL to test (default http://localhost:3100)
 *   CHROME_PATH       Path to a Chrome or Chromium executable
 *   CDP_PORT          Local DevTools port (default 9346)
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = (process.env.ASTRION_BASE_URL ?? "http://localhost:3100").replace(/\/$/, "");
const CDP_PORT = Number(process.env.CDP_PORT ?? 9346);
const STORE = "astrion:pathways:progress:v1";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  ].filter(Boolean);
  return candidates.find((candidate) => fs.existsSync(candidate));
}

async function launchChrome(chromePath, tempDir) {
  const profile = path.join(tempDir, "chrome-profile");
  const proc = spawn(
    chromePath,
    [
      "--headless=new",
      "--no-first-run",
      "--no-default-browser-check",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${profile}`,
      "--window-size=1440,1000",
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  for (let i = 0; i < 50; i += 1) {
    try {
      if ((await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`)).ok) {
        return proc;
      }
    } catch {
      // Chrome is still starting.
    }
    await sleep(250);
  }
  proc.kill();
  throw new Error("Chrome did not start.");
}

class Page {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.errors = [];
    this.ready = new Promise((resolve) => this.ws.addEventListener("open", resolve));
    this.ws.addEventListener("message", (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method === "Runtime.exceptionThrown") {
        this.errors.push(msg.params.exceptionDetails?.text ?? "exception");
      } else if (
        msg.method === "Runtime.consoleAPICalled" &&
        msg.params.type === "error"
      ) {
        this.errors.push(
          msg.params.args.map((arg) => arg.value ?? arg.description ?? "").join(" "),
        );
      }
    });
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async init() {
    await this.ready;
    await this.send("Page.enable");
    await this.send("Runtime.enable");
  }

  async setViewport(width, height, mobile) {
    await this.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile,
    });
    await sleep(350);
  }

  async nav(route, wait = 1900) {
    this.errors = [];
    await this.send("Page.navigate", { url: `${BASE}${route}` });
    await sleep(wait);
  }

  async eval(expression) {
    const result = await this.send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (result.exceptionDetails) {
      throw new Error(
        result.exceptionDetails.exception?.description ??
          result.exceptionDetails.text,
      );
    }
    return result.result.value;
  }

  async waitFor(selector, timeout = 8000) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      try {
        if (
          await this.eval(
            `!!document.querySelector(${JSON.stringify(selector)})`,
          )
        ) {
          return true;
        }
      } catch {
        // Page is still loading.
      }
      await sleep(150);
    }
    return false;
  }

  open() {
    this.ws.close();
  }
}

const results = [];
function check(name, pass, detail = "") {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
}

async function runPageChecks(page, tempDir) {
  // Clear local progress.
  await page.nav("/learn/pathways", 1700);
  await page.eval(`localStorage.removeItem(${JSON.stringify(STORE)})`);
  await page.nav("/learn/pathways", 1700);

  const hubBackup = await page.eval(`(() => {
    const summary = [...document.querySelectorAll("summary")].find((el) => el.textContent.includes("Back up or transfer progress"));
    const buttons = [...document.querySelectorAll("button")].map((b) => b.textContent.trim());
    return { summary: !!summary, download: buttons.includes("Download backup"), load: buttons.includes("Load backup"), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  })()`);
  check(
    "Pathway hub exposes account-free backup controls",
    hubBackup.summary &&
      hubBackup.download &&
      hubBackup.load &&
      hubBackup.overflow <= 0,
    JSON.stringify(hubBackup),
  );

  // Understanding Orbital Mechanics: no manual button; correct answer completes.
  await page.nav("/learn/pathways/understanding-orbital-mechanics", 1700);
  const p1Initial = await page.eval(`(() => {
    const apply = document.getElementById("step-apply");
    return { markButton: !!apply?.querySelector('button[aria-label^="Mark step 5"]'), hint: apply?.innerText.includes("Complete automatically after a correct answer.") ?? false };
  })()`);
  check(
    "Understanding Orbital Mechanics apply step has no manual complete button",
    !p1Initial.markButton && p1Initial.hint,
    JSON.stringify(p1Initial),
  );
  await page.eval(`(() => {
    const apply = document.getElementById("step-apply");
    const radios = [...apply.querySelectorAll('input[type="radio"]')];
    radios[0].click();
    [...apply.querySelectorAll("button")].find((b) => b.textContent.trim() === "Check answers")?.click();
  })()`);
  await sleep(300);
  const p1Done = await page.eval(`(() => ({
    stored: localStorage.getItem(${JSON.stringify(STORE)}) ?? "",
    progress: document.querySelector('[role="progressbar"]')?.getAttribute("aria-valuetext") ?? "",
    text: document.getElementById("step-apply")?.innerText ?? "",
  }))()`);
  check(
    "Answering the engineering check auto-completes the pathway step",
    p1Done.stored.includes('"apply"') &&
      p1Done.stored.includes("understanding-orbital-mechanics") &&
      p1Done.progress === "1 of 5 steps complete" &&
      p1Done.text.includes("Completed automatically after a correct answer."),
    `${p1Done.progress} | ${p1Done.stored}`,
  );

  // Elliptical Orbits: wrong answer does not complete; retry does.
  await page.eval(`localStorage.removeItem(${JSON.stringify(STORE)})`);
  await page.nav("/learn/pathways/elliptical-orbits-and-energy", 1700);
  await page.eval(`(() => {
    const apply = document.getElementById("step-apply");
    const radios = [...apply.querySelectorAll('input[type="radio"]')];
    radios[1].click();
    [...apply.querySelectorAll("button")].find((b) => b.textContent.trim() === "Check answers")?.click();
  })()`);
  await sleep(250);
  const p3Wrong = await page.eval(`(() => ({ stored: localStorage.getItem(${JSON.stringify(STORE)}) ?? "", text: document.getElementById("step-apply")?.innerText ?? "" }))()`);
  check(
    "Wrong application answer does not complete the step",
    !p3Wrong.stored.includes('"apply"') &&
      p3Wrong.text.includes("You answered 0 of 1 correctly."),
    p3Wrong.stored,
  );
  await page.eval(`(() => {
    const apply = document.getElementById("step-apply");
    [...apply.querySelectorAll("button")].find((b) => b.textContent.trim() === "Try again")?.click();
  })()`);
  await sleep(150);
  await page.eval(`(() => {
    const apply = document.getElementById("step-apply");
    [...apply.querySelectorAll('input[type="radio"]')][0].click();
    [...apply.querySelectorAll("button")].find((b) => b.textContent.trim() === "Check answers")?.click();
  })()`);
  await sleep(300);
  const p3Right = await page.eval(`(() => ({ stored: localStorage.getItem(${JSON.stringify(STORE)}) ?? "", progress: document.querySelector('[role="progressbar"]')?.getAttribute("aria-valuetext") ?? "" }))()`);
  check(
    "Correct retry completes the Elliptical Orbits application step",
    p3Right.stored.includes("elliptical-orbits-and-energy") &&
      p3Right.stored.includes('"apply"') &&
      p3Right.progress === "1 of 5 steps complete",
    `${p3Right.progress} | ${p3Right.stored}`,
  );

  // Designing an Orbit: plain Challenge does not write; pathway context does.
  await page.eval(`localStorage.removeItem(${JSON.stringify(STORE)})`);
  await page.nav("/challenges", 2300);
  await page.waitFor("button");
  await page.eval(
    `[...document.querySelectorAll("button")].find((b) => b.textContent.trim() === "Load example solution")?.click()`,
  );
  await sleep(500);
  const challengePlain = await page.eval(
    `localStorage.getItem(${JSON.stringify(STORE)}) ?? ""`,
  );
  check(
    "Plain Challenge 01 page does not write pathway progress",
    challengePlain === "",
    challengePlain,
  );

  await page.nav(
    "/challenges?pathway=designing-an-orbit&step=apply",
    2600,
  );
  const challengeReady = await page.waitFor("button");
  const challengeBefore = await page.eval(`(() => ({
    hint: document.body.innerText.includes("Meet all four requirements to complete the Designing an Orbit application step automatically."),
    banner: !!document.querySelector('a[href="/learn/pathways/designing-an-orbit#step-apply"]'),
  }))()`);
  check(
    "Pathway-linked Challenge 01 explains automatic completion",
    challengeReady && challengeBefore.hint && challengeBefore.banner,
    JSON.stringify(challengeBefore),
  );
  await page.eval(
    `[...document.querySelectorAll("button")].find((b) => b.textContent.trim() === "Load example solution")?.click()`,
  );
  await sleep(600);
  const challengeAfter = await page.eval(`(() => ({
    stored: localStorage.getItem(${JSON.stringify(STORE)}) ?? "",
    status: [...document.querySelectorAll("p")].find((p) => p.textContent.includes("This step is now complete on Designing an Orbit"))?.textContent ?? "",
  }))()`);
  check(
    "Meeting all four Challenge 01 requirements auto-completes the pathway step",
    challengeAfter.stored.includes('"apply"') &&
      challengeAfter.stored.includes("designing-an-orbit") &&
      challengeAfter.status.includes("This step is now complete"),
    challengeAfter.stored,
  );

  await page.nav("/learn/pathways/designing-an-orbit", 1800);
  const p2Path = await page.eval(`(() => {
    const apply = document.getElementById("step-apply");
    return {
      progress: document.querySelector('[role="progressbar"]')?.getAttribute("aria-valuetext") ?? "",
      done: apply?.innerText.includes("Completed automatically when all four Challenge 01 requirements were met.") ?? false,
      markButton: !!apply?.querySelector('button[aria-label^="Mark step 5"]'),
    };
  })()`);
  check(
    "Designing an Orbit displays the auto-completed Challenge step",
    p2Path.progress === "1 of 5 steps complete" &&
      p2Path.done &&
      !p2Path.markButton,
    `${p2Path.progress} | done=${p2Path.done}`,
  );

  // Backup download and merged import.
  const downloadDir = path.join(tempDir, "downloads");
  fs.mkdirSync(downloadDir, { recursive: true });
  try {
    await page.send("Page.setDownloadBehavior", {
      behavior: "allow",
      downloadPath: downloadDir,
    });
  } catch {
    // Download verification will fail below if the browser blocks it.
  }
  await page.eval(
    `localStorage.setItem(${JSON.stringify(STORE)}, JSON.stringify({ "understanding-orbital-mechanics": ["lesson"] }))`,
  );
  await page.nav("/learn/pathways", 1800);
  await page.eval(`(() => {
    const summary = [...document.querySelectorAll("summary")].find((el) => el.textContent.includes("Back up or transfer progress"));
    summary?.click();
    [...document.querySelectorAll("button")].find((b) => b.textContent.trim() === "Download backup")?.click();
  })()`);
  await sleep(500);
  const downloadStatus = await page.eval(
    `[...document.querySelectorAll('[role="status"]')].map((el) => el.textContent.trim()).join(" | ")`,
  );
  const downloaded = fs.existsSync(downloadDir)
    ? fs.readdirSync(downloadDir)
    : [];
  const backupFile = downloaded.find((name) => name.endsWith(".json"));
  const downloadedRaw = backupFile
    ? fs.readFileSync(path.join(downloadDir, backupFile), "utf8")
    : "";
  check(
    "Download backup control produces a valid local backup",
    downloadStatus.includes("Progress backup downloaded.") &&
      downloadedRaw.includes("understanding-orbital-mechanics"),
    `${downloadStatus} | files=${downloaded.join(",")}`,
  );

  const fixture = path.join(tempDir, "astrion-progress-fixture.json");
  fs.writeFileSync(
    fixture,
    JSON.stringify({
      "understanding-orbital-mechanics": ["circular-lab"],
      "designing-an-orbit": ["lesson", "apply"],
    }),
  );
  await page.send("DOM.enable");
  const doc = await page.send("DOM.getDocument", { depth: -1 });
  const inputNode = await page.send("DOM.querySelector", {
    nodeId: doc.root.nodeId,
    selector: 'input[aria-label="Load pathway progress backup file"]',
  });
  await page.send("DOM.setFileInputFiles", {
    nodeId: inputNode.nodeId,
    files: [fixture],
  });
  await sleep(500);
  const importInfo = await page.eval(`(() => ({
    status: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent.trim()).join(" | "),
    stored: localStorage.getItem(${JSON.stringify(STORE)}) ?? "",
  }))()`);
  check(
    "Loading a backup merges valid steps without erasing current progress",
    importInfo.status.includes("Progress backup loaded and merged") &&
      importInfo.stored.includes('"lesson"') &&
      importInfo.stored.includes('"circular-lab"') &&
      importInfo.stored.includes('"designing-an-orbit"'),
    `${importInfo.status} | ${importInfo.stored}`,
  );

  const invalidFixture = path.join(tempDir, "astrion-progress-invalid.json");
  fs.writeFileSync(invalidFixture, "not valid json");
  const doc2 = await page.send("DOM.getDocument", { depth: -1 });
  const inputNode2 = await page.send("DOM.querySelector", {
    nodeId: doc2.root.nodeId,
    selector: 'input[aria-label="Load pathway progress backup file"]',
  });
  await page.send("DOM.setFileInputFiles", {
    nodeId: inputNode2.nodeId,
    files: [invalidFixture],
  });
  await sleep(400);
  const invalidInfo = await page.eval(`(() => ({
    status: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent.trim()).join(" | "),
    stored: localStorage.getItem(${JSON.stringify(STORE)}) ?? "",
  }))()`);
  check(
    "Invalid backup is rejected without changing saved progress",
    invalidInfo.status.includes("not a valid ASTRION pathway backup") &&
      invalidInfo.stored.includes('"circular-lab"'),
    `${invalidInfo.status} | ${invalidInfo.stored}`,
  );

  for (const width of [390, 320]) {
    await page.setViewport(width, 900, true);
    await page.nav("/learn/pathways", 1800);
    const mobile = await page.eval(`(() => {
      const summary = [...document.querySelectorAll("summary")].find((el) => el.textContent.includes("Back up or transfer progress"));
      summary?.click();
      return { overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, buttons: [...document.querySelectorAll("button")].filter((b) => b.textContent.match(/backup/)).length };
    })()`);
    await sleep(150);
    const overflow = await page.eval(
      "document.documentElement.scrollWidth - document.documentElement.clientWidth",
    );
    check(
      `Pathway hub backup controls fit ${width}px without overflow`,
      mobile.buttons === 2 && mobile.overflow <= 0 && overflow <= 0,
      JSON.stringify({ ...mobile, after: overflow }),
    );
  }

  check(
    "No browser console errors during pathway smoke checks",
    page.errors.length === 0,
    page.errors.join(" | ") || "clean",
  );
}

const chromePath = findChrome();
if (!chromePath) {
  console.error(
    "Chrome or Chromium was not found. Set CHROME_PATH to a Chrome executable.",
  );
  process.exit(1);
}

try {
  const response = await fetch(`${BASE}/learn/pathways`);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
} catch (error) {
  console.error(
    `ASTRION is not reachable at ${BASE}. Start the production server first with PORT=3100 npm run start. (${error.message})`,
  );
  process.exit(1);
}

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "astrion-pathways-"));
let chrome;
let page;
let exitCode = 1;

try {
  chrome = await launchChrome(chromePath, tempDir);
  const targets = await (
    await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)
  ).json();
  const target = targets.find((item) => item.type === "page");
  if (!target) throw new Error("Chrome did not expose a page target.");
  page = new Page(target.webSocketDebuggerUrl);
  await page.init();
  await page.setViewport(1440, 1000, false);
  await runPageChecks(page, tempDir);
  const passed = results.filter((result) => result.pass).length;
  console.log(`\nSUMMARY ${passed}/${results.length} checks passed`);
  exitCode = passed === results.length ? 0 : 1;
} catch (error) {
  console.error(error);
} finally {
  page?.open();
  chrome?.kill();
  await sleep(300);
  try {
    fs.rmSync(tempDir, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 100,
    });
  } catch {
    // Browser profile cleanup is best-effort after the checks finish.
  }
}

process.exit(exitCode);
