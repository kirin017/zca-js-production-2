import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import WebSocket from "ws";

const UI_URL = process.env.UI_URL || "http://127.0.0.1:3324/ui";
const QA_DIR = path.resolve("docs/frontend-qa");
const QA_OUTPUT = path.resolve("docs/frontend-qa/operator-ui-readiness-report.json");
const VIEWPORTS = [
    { name: "desktop", width: 1440, height: 900, mobile: false },
    { name: "tablet", width: 768, height: 1024, mobile: false },
    { name: "mobile", width: 390, height: 844, mobile: true },
];
const TABS = ["manage", "ai", "messages", "phase1", "listener"];
const SCREENSHOT_STATES = new Set([
    "desktop/manage",
    "desktop/messages",
    "desktop/phase1",
    "tablet/phase1",
    "mobile/messages",
    "mobile/phase1",
]);

function sleep(ms) {
    return new Promise((resolve) => {
        setTimeout(resolve, ms);
    });
}

function chromeCandidates() {
    const candidates = [];
    if (process.env.CHROME_PATH) candidates.push(process.env.CHROME_PATH);
    if (process.platform === "win32") {
        candidates.push(
            path.join(process.env.ProgramFiles || "", "Google/Chrome/Application/chrome.exe"),
            path.join(process.env["ProgramFiles(x86)"] || "", "Google/Chrome/Application/chrome.exe"),
            path.join(process.env.LOCALAPPDATA || "", "Google/Chrome/Application/chrome.exe"),
            path.join(process.env.ProgramFiles || "", "Microsoft/Edge/Application/msedge.exe"),
            path.join(process.env["ProgramFiles(x86)"] || "", "Microsoft/Edge/Application/msedge.exe"),
        );
    } else if (process.platform === "darwin") {
        candidates.push(
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
        );
    } else {
        candidates.push("google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge");
    }
    return candidates.filter(Boolean);
}

async function fileExists(filePath) {
    try {
        await fs.access(filePath);
        return true;
    } catch {
        return false;
    }
}

async function findChrome() {
    for (const candidate of chromeCandidates()) {
        if (candidate.includes(path.sep) || candidate.endsWith(".exe")) {
            if (await fileExists(candidate)) return candidate;
        } else {
            return candidate;
        }
    }
    throw new Error("Chrome/Edge executable was not found. Set CHROME_PATH to run browser QA.");
}

async function fetchJson(url, options = {}) {
    const response = await fetch(url, options);
    if (!response.ok) {
        throw new Error(`${url} returned HTTP ${response.status}`);
    }
    return response.json();
}

async function waitForDevTools(port, timeoutMs = 10000) {
    const started = Date.now();
    const url = `http://127.0.0.1:${port}/json/version`;
    while (Date.now() - started < timeoutMs) {
        try {
            return await fetchJson(url);
        } catch {
            await sleep(150);
        }
    }
    throw new Error(`Chrome DevTools did not open on port ${port}.`);
}

class CdpClient {
    constructor(wsUrl) {
        this.wsUrl = wsUrl;
        this.nextId = 1;
        this.pending = new Map();
        this.handlers = new Map();
    }

    connect() {
        return new Promise((resolve, reject) => {
            this.ws = new WebSocket(this.wsUrl);
            this.ws.once("open", resolve);
            this.ws.once("error", reject);
            this.ws.on("message", (data) => this.handleMessage(data));
            this.ws.on("close", () => {
                for (const { reject: rejectPending } of this.pending.values()) {
                    rejectPending(new Error("CDP socket closed."));
                }
                this.pending.clear();
            });
        });
    }

    handleMessage(data) {
        const message = JSON.parse(data.toString());
        if (message.id && this.pending.has(message.id)) {
            const pending = this.pending.get(message.id);
            clearTimeout(pending.timer);
            this.pending.delete(message.id);
            if (message.error) {
                pending.reject(new Error(message.error.message || "CDP command failed."));
            } else {
                pending.resolve(message.result || {});
            }
            return;
        }

        if (message.method && this.handlers.has(message.method)) {
            for (const handler of this.handlers.get(message.method)) {
                handler(message.params || {});
            }
        }
    }

    on(method, handler) {
        if (!this.handlers.has(method)) this.handlers.set(method, new Set());
        this.handlers.get(method).add(handler);
    }

    off(method, handler) {
        this.handlers.get(method)?.delete(handler);
    }

    waitForEvent(method, timeoutMs = 10000) {
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                this.off(method, handler);
                reject(new Error(`Timed out waiting for ${method}.`));
            }, timeoutMs);
            const handler = (params) => {
                clearTimeout(timer);
                this.off(method, handler);
                resolve(params);
            };
            this.on(method, handler);
        });
    }

    send(method, params = {}, timeoutMs = 10000) {
        const id = this.nextId++;
        const payload = JSON.stringify({ id, method, params });
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                this.pending.delete(id);
                reject(new Error(`Timed out running ${method}.`));
            }, timeoutMs);
            this.pending.set(id, { resolve, reject, timer });
            this.ws.send(payload);
        });
    }

    close() {
        this.ws?.close();
    }
}

async function createCdpTarget(port) {
    const target = await fetchJson(`http://127.0.0.1:${port}/json/new?${encodeURIComponent("about:blank")}`, {
        method: "PUT",
    });
    const cdp = new CdpClient(target.webSocketDebuggerUrl);
    await cdp.connect();
    return cdp;
}

async function evaluate(cdp, expression) {
    const result = await cdp.send("Runtime.evaluate", {
        awaitPromise: true,
        expression,
        returnByValue: true,
    });
    if (result.exceptionDetails) {
        const text = result.exceptionDetails.exception?.description || result.exceptionDetails.text;
        throw new Error(text || "Page evaluation failed.");
    }
    return result.result?.value;
}

async function setViewport(cdp, viewport) {
    await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: viewport.width,
        height: viewport.height,
        deviceScaleFactor: 1,
        mobile: viewport.mobile,
    });
    await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: viewport.mobile });
}

async function navigate(cdp, url) {
    const loaded = cdp.waitForEvent("Page.loadEventFired", 12000).catch(() => undefined);
    await cdp.send("Page.navigate", { url });
    await loaded;
    await sleep(900);
}

async function switchAppTab(cdp, tab) {
    await evaluate(
        cdp,
        `(async () => {
            if (typeof switchTab !== "function") throw new Error("switchTab is not available");
            switchTab(${JSON.stringify(tab)});
            await new Promise((resolve) => setTimeout(resolve, ${tab === "messages" ? 1300 : 750}));
            return true;
        })()`,
    );
}

async function collectPageMetrics(cdp, tab) {
    return evaluate(
        cdp,
        `(() => {
            const root = document.documentElement;
            const body = document.body;
            const maxScrollWidth = Math.max(root.scrollWidth, body.scrollWidth);
            const activePanel = Array.from(document.querySelectorAll('[id^="panel-"]'))
                .find((panel) => !panel.classList.contains("hidden"))?.id || "";
            return {
                tab: ${JSON.stringify(tab)},
                innerWidth: window.innerWidth,
                innerHeight: window.innerHeight,
                maxScrollWidth,
                bodyScrollWidth: body.scrollWidth,
                documentScrollWidth: root.scrollWidth,
                hasHorizontalOverflow: maxScrollWidth > window.innerWidth + 2,
                activePanel,
            };
        })()`,
    );
}

async function collectMessageMobileMetrics(cdp) {
    return evaluate(
        cdp,
        `(() => {
            const rail = document.querySelector(".chat-filter-rail")?.getBoundingClientRect();
            const list = document.querySelector(".chat-conversation-list")?.getBoundingClientRect();
            const listener = document.querySelector("#chatListenerAccounts")?.getBoundingClientRect();
            const disclosure = document.querySelector(".chat-filter-rail .supporting-disclosure")?.getBoundingClientRect();
            const row = document.querySelector(".chat-conversation-row")?.getBoundingClientRect();
            return {
                railHeight: rail ? Math.round(rail.height) : null,
                listTop: list ? Math.round(list.top) : null,
                listHeight: list ? Math.round(list.height) : null,
                listenerHeight: listener ? Math.round(listener.height) : null,
                disclosureHeight: disclosure ? Math.round(disclosure.height) : null,
                firstRowTop: row ? Math.round(row.top) : null,
                conversationRows: document.querySelectorAll(".chat-conversation-row").length,
                listenerDisplay: getComputedStyle(document.querySelector("#chatListenerAccounts")).display,
                disclosureDisplay: getComputedStyle(document.querySelector(".chat-filter-rail .supporting-disclosure")).display,
            };
        })()`,
    );
}

async function captureScreenshot(cdp, viewportName, tab, report) {
    const key = `${viewportName}/${tab}`;
    if (!SCREENSHOT_STATES.has(key)) return;
    const fileName = `operator-ui-completion-${viewportName}-${tab}.png`;
    const filePath = path.join(QA_DIR, fileName);
    const screenshot = await cdp.send("Page.captureScreenshot", {
        captureBeyondViewport: false,
        format: "png",
    });
    await fs.mkdir(QA_DIR, { recursive: true });
    await fs.writeFile(filePath, Buffer.from(screenshot.data, "base64"));
    report.screenshots.push(filePath);
}

function assertMetric(condition, failures, message, detail) {
    if (!condition) failures.push({ message, detail });
}

async function main() {
    const failures = [];
    const report = {
        checkedAt: new Date().toISOString(),
        url: UI_URL,
        viewports: {},
        consoleErrors: [],
        screenshots: [],
        failures,
    };

    const health = await fetch(UI_URL);
    assertMetric(health.status === 200, failures, "/ui should return 200", { status: health.status });

    const chromePath = await findChrome();
    const port = Number(process.env.CHROME_DEBUG_PORT || (9300 + Math.floor(Math.random() * 500)));
    const userDataDir = await fs.mkdtemp(path.join(os.tmpdir(), "zca-ui-qa-"));
    const chrome = spawn(chromePath, [
        "--headless=new",
        "--disable-gpu",
        "--disable-dev-shm-usage",
        "--no-first-run",
        "--no-default-browser-check",
        `--remote-debugging-port=${port}`,
        `--user-data-dir=${userDataDir}`,
        "--window-size=1440,900",
        "about:blank",
    ], { stdio: "ignore" });

    let cdp;
    try {
        await waitForDevTools(port);
        cdp = await createCdpTarget(port);

        cdp.on("Runtime.exceptionThrown", (params) => {
            report.consoleErrors.push({
                level: "exception",
                text: params.exceptionDetails?.exception?.description || params.exceptionDetails?.text || "exception",
            });
        });
        cdp.on("Runtime.consoleAPICalled", (params) => {
            if (params.type !== "error") return;
            report.consoleErrors.push({
                level: "error",
                text: (params.args || []).map((arg) => arg.value || arg.description || "").join(" "),
            });
        });
        cdp.on("Log.entryAdded", (params) => {
            if (params.entry?.level !== "error") return;
            report.consoleErrors.push({
                level: "log-error",
                text: params.entry.text,
                url: params.entry.url,
            });
        });

        await cdp.send("Page.enable");
        await cdp.send("Runtime.enable");
        await cdp.send("Log.enable");

        for (const viewport of VIEWPORTS) {
            await setViewport(cdp, viewport);
            await navigate(cdp, UI_URL);
            report.viewports[viewport.name] = {};

            for (const tab of TABS) {
                await switchAppTab(cdp, tab);
                const metrics = await collectPageMetrics(cdp, tab);
                report.viewports[viewport.name][tab] = metrics;
                assertMetric(
                    !metrics.hasHorizontalOverflow,
                    failures,
                    `${viewport.name}/${tab} should not have page-level horizontal overflow`,
                    metrics,
                );

                if (viewport.name === "mobile" && tab === "messages") {
                    const messageMetrics = await collectMessageMobileMetrics(cdp);
                    report.viewports[viewport.name][tab].messageCompactness = messageMetrics;
                    assertMetric(
                        messageMetrics.railHeight !== null && messageMetrics.railHeight <= 320,
                        failures,
                        "mobile/messages filter rail should stay compact",
                        messageMetrics,
                    );
                    assertMetric(
                        messageMetrics.listTop !== null && messageMetrics.listTop <= 620,
                        failures,
                        "mobile/messages conversation list should enter the first viewport quickly",
                        messageMetrics,
                    );
                }

                await captureScreenshot(cdp, viewport.name, tab, report);
            }
        }

        assertMetric(report.consoleErrors.length === 0, failures, "browser console should not contain errors", {
            errors: report.consoleErrors,
        });
    } finally {
        cdp?.close();
        chrome.kill();
        await fs.rm(userDataDir, { force: true, recursive: true }).catch(() => undefined);
    }

    await fs.mkdir(QA_DIR, { recursive: true });
    await fs.writeFile(QA_OUTPUT, `${JSON.stringify(report, null, 2)}\n`, "utf8");

    if (failures.length) {
        console.error(`Operator UI readiness failed with ${failures.length} issue(s).`);
        for (const failure of failures) {
            console.error(`- ${failure.message}: ${JSON.stringify(failure.detail)}`);
        }
        console.error(`Report: ${QA_OUTPUT}`);
        process.exitCode = 1;
        return;
    }

    console.log("Operator UI readiness passed.");
    console.log(`Report: ${QA_OUTPUT}`);
}

main().catch((error) => {
    console.error(error.stack || error.message);
    process.exitCode = 1;
});
