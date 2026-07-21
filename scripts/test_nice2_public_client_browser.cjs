const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");

const baseURL = process.env.NICE2_DEMO_URL || "http://127.0.0.1:5191";
const screenshotDir = process.env.NICE2_SCREENSHOT_DIR || path.resolve("docs/reviews/nice2-public-client-screenshots/after");
fs.mkdirSync(screenshotDir, { recursive: true });

const routes = ["/", "/mirror", "/life-threads", "/scenario", "/studio", "/loop", "/feedback", "/vault", "/console-demo"];
const viewports = [
  { width: 1440, height: 900 },
  { width: 1728, height: 1117 },
  { width: 1024, height: 768 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 375, height: 812 },
];

async function storedState(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem("nice2:public-client:v1") || "null"));
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
  const page = await context.newPage();
  const consoleErrors = [];
  const apiRequests = [];
  page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
  page.on("pageerror", (error) => consoleErrors.push(`PAGEERROR: ${error.message}`));
  page.on("request", (request) => { if (request.url().includes("/api/")) apiRequests.push(`${request.method()} ${request.url()}`); });

  await page.goto(`${baseURL}/`, { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const initial = await storedState(page);

  const flow = {};
  flow.home = await page.getByRole("heading", { name: "Welcome home, Alina." }).isVisible();
  flow.oneNextMove = await page.locator(".public-next-move").count() === 1;
  await page.getByRole("textbox", { name: "What is competing for your attention today?" }).fill("A product deadline, family time and a project I do not want to lose.");
  await page.getByRole("button", { name: "Think it through" }).click();
  flow.openedProject = page.url().endsWith("/scenario");
  flow.naturalLanguagePreserved = (await storedState(page)).activeScenario.happening.includes("family time");
  await page.getByRole("button", { name: "6 hours" }).click();
  await page.getByRole("button", { name: "Commit this plan" }).click();
  const committed = await storedState(page);
  flow.planCommitted = committed.committedPlan?.assumptions?.timeAvailable === "6 hours"
    && committed.delegations.find((item) => item.id === "task-submission-checklist")?.status === "queued";
  await page.reload({ waitUntil: "networkidle" });
  flow.refreshPersisted = (await storedState(page)).committedPlan?.id === "plan-public-001";
  await page.getByRole("button", { name: "Prepare the bounded work" }).click();
  await page.getByRole("link", { name: /Delegate/ }).first().click();
  const submissionTask = page.locator(".public-task-list > button").filter({ hasText: "Submission checklist" });
  await submissionTask.click();
  await page.getByRole("button", { name: "Run validated replay" }).click();
  await page.getByRole("button", { name: "Approve result" }).waitFor();
  await page.getByRole("button", { name: "Approve result" }).click();
  await page.getByRole("button", { name: "Reflect on the outcome" }).click();
  await page.getByRole("link", { name: /Reflect/ }).first().click();
  await page.getByLabel("Check-in", { exact: true }).selectOption({ label: "Nice2 Build Week / Submission checklist" });
  await page.getByLabel("What surprised you?").fill("The bounded replay made the remaining human judgment clearer.");
  await page.getByRole("button", { name: "Send candidate for review" }).click();
  const afterOutcome = await storedState(page);
  flow.loopRecorded = afterOutcome.outcomes.some((item) => item.delegationId === "task-submission-checklist" && item.status === "saved")
    && afterOutcome.candidateReviews.length === 2;

  await page.getByRole("link", { name: /Evidence/ }).first().click();
  await page.getByRole("heading", { name: "See what Nice2 is using." }).waitFor();
  flow.evidenceOpened = page.url().includes("/vault") && await page.getByRole("heading", { name: "See what Nice2 is using." }).isVisible();
  await page.getByRole("link", { name: "Open governance Console" }).first().click();
  await page.getByRole("button", { name: /Study/ }).click();
  await page.locator(".public-candidate-list article").filter({ hasText: "Identity allocation" }).getByRole("button", { name: "Approve" }).click();
  await page.getByRole("button", { name: /Foyer/ }).click();
  const reviewed = await storedState(page);
  flow.consoleUpdated = reviewed.snapshot.version === "PUBLIC-DEMO-v1.1 Demo"
    && reviewed.snapshot.confirmedRecords === 4
    && reviewed.snapshot.pendingCandidates === 1
    && reviewed.auditEvents.some((event) => event.action === "CANDIDATE_APPROVE");
  await page.locator(".public-toast").getByRole("button", { name: "Undo" }).click();
  const undoneCandidate = await storedState(page);
  flow.candidateUndo = undoneCandidate.candidateReviews.find((item) => item.id === "candidate-identity-allocation")?.status === "pending"
    && undoneCandidate.snapshot.confirmedRecords === 3;
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Reset governance demo" }).click();
  const reset = await storedState(page);
  flow.resetRestored = reset.snapshot.version === initial.snapshot.version
    && reset.snapshot.confirmedRecords === initial.snapshot.confirmedRecords
    && reset.candidateReviews.length === initial.candidateReviews.length
    && reset.committedPlan === null;

  await page.getByRole("button", { name: "← Nice2 Evidence" }).click();
  await page.getByRole("link", { name: /Home/ }).first().click();
  await page.getByRole("link", { name: /Decide/ }).first().click();
  await page.goBack({ waitUntil: "networkidle" });
  const backWorks = page.url().endsWith("/");
  await page.goForward({ waitUntil: "networkidle" });
  const forwardWorks = page.url().endsWith("/scenario");

  const routeResults = [];
  for (const route of routes) {
    const response = await page.goto(`${baseURL}${route}`, { waitUntil: "networkidle" });
    routeResults.push({
      route,
      status: response?.status(),
      heading: await page.locator("h1").first().textContent().catch(() => null),
      privatePathLeak: (await page.locator("body").innerText()).includes("/Users/"),
    });
  }

  const responsive = [];
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    for (const route of ["/", "/scenario", "/studio", "/vault", "/console-demo"]) {
      await page.goto(`${baseURL}${route}`, { waitUntil: "networkidle" });
      const audit = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        clippedHeadings: Array.from(document.querySelectorAll("h1,h2")).some((element) => element.scrollWidth > element.clientWidth + 1),
        missingNameDetails: Array.from(document.querySelectorAll("button,a,input,textarea,select")).filter((element) => {
          const text = (element.getAttribute("aria-label") || element.textContent || element.getAttribute("placeholder") || "").trim();
          return !text;
        }).map((element) => `${element.tagName.toLowerCase()}#${element.id}.${element.className}`),
        smallTargetDetails: Array.from(document.querySelectorAll("button,a")).filter((element) => {
          const rect = element.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && (rect.width < 24 || rect.height < 24);
        }).map((element) => {
          const rect = element.getBoundingClientRect();
          return `${element.tagName.toLowerCase()}.${element.className}:${Math.round(rect.width)}x${Math.round(rect.height)}:${(element.textContent || "").trim().slice(0, 30)}`;
        }),
      }));
      responsive.push({
        ...viewport,
        route,
        overflow: audit.overflow,
        clippedHeadings: audit.clippedHeadings,
        missingNames: audit.missingNameDetails.length,
        tooSmallTargets: audit.smallTargetDetails.length,
        ...(audit.missingNameDetails.length ? { missingNameDetails: audit.missingNameDetails } : {}),
        ...(audit.smallTargetDetails.length ? { smallTargetDetails: audit.smallTargetDetails } : {}),
      });
    }
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${baseURL}/`, { waitUntil: "networkidle" });
  await page.keyboard.press("Tab");
  const focusVisible = await page.evaluate(() => {
    const element = document.activeElement;
    if (!element) return false;
    const style = getComputedStyle(element);
    return style.outlineStyle !== "none" && Number.parseFloat(style.outlineWidth) > 0;
  });
  const metadata = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.getAttribute("content"),
    ogTitle: document.querySelector('meta[property="og:title"]')?.getAttribute("content"),
    ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute("content"),
    favicon: document.querySelector('link[rel="icon"]')?.getAttribute("href"),
  }));

  const reducedContext = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const reducedPage = await reducedContext.newPage();
  await reducedPage.goto(`${baseURL}/`, { waitUntil: "networkidle" });
  const reducedMotionSeconds = await reducedPage.locator(".public-client-page").evaluate((element) => {
    const duration = getComputedStyle(element).animationDuration;
    const value = Number.parseFloat(duration);
    return duration.endsWith("ms") ? value / 1000 : value;
  });
  await reducedContext.close();

  for (const [route, file, viewport] of [
    ["/", "01-living-room-desktop.png", { width: 1440, height: 900 }],
    ["/mirror", "02-self-dossier-desktop.png", { width: 1440, height: 900 }],
    ["/scenario", "03-scenario-builder-desktop.png", { width: 1440, height: 900 }],
    ["/studio", "04-studio-workbench-desktop.png", { width: 1440, height: 900 }],
    ["/loop", "05-reality-loop-desktop.png", { width: 1440, height: 900 }],
    ["/vault", "06-evidence-browser-desktop.png", { width: 1440, height: 900 }],
    ["/console-demo", "07-console-foyer-desktop.png", { width: 1440, height: 900 }],
    ["/", "08-living-room-mobile.png", { width: 390, height: 844 }],
    ["/scenario", "09-scenario-builder-mobile.png", { width: 390, height: 844 }],
  ]) {
    await page.setViewportSize(viewport);
    await page.goto(`${baseURL}${route}`, { waitUntil: "networkidle" });
    await page.screenshot({ path: path.join(screenshotDir, file), fullPage: true });
  }

  const result = {
    flow,
    backForward: { backWorks, forwardWorks },
    routeResults,
    responsive,
    focusVisible,
    reducedMotionSeconds,
    metadata,
    apiRequests,
    consoleErrors,
  };
  await browser.close();
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);

  const flowFailed = Object.values(flow).some((value) => value !== true);
  const failed = flowFailed
    || !backWorks || !forwardWorks
    || routeResults.some((item) => item.status !== 200 || item.privatePathLeak)
    || responsive.some((item) => item.overflow || item.clippedHeadings || item.missingNames || item.tooSmallTargets)
    || !focusVisible
    || reducedMotionSeconds > 0.001
    || metadata.lang !== "en"
    || metadata.title !== "Nice2 — One you. Many lives."
    || !metadata.description || !metadata.ogTitle || !metadata.ogImage || metadata.favicon !== "/nice2-favicon.svg"
    || apiRequests.length > 0
    || consoleErrors.length > 0;
  process.exitCode = failed ? 1 : 0;
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
