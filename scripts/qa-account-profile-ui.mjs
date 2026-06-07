import { chromium } from "playwright";

const viewports = [
    { name: "mobile", width: 390, height: 844 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "desktop", width: 1440, height: 900 },
];

const browser = await chromium.launch({ headless: true });
const results = [];

for (const viewport of viewports) {
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
    const consoleMessages = [];
    page.on("console", (message) => {
        if (message.type() === "error") consoleMessages.push(message.text());
    });
    page.on("pageerror", (error) => consoleMessages.push(error.message));

    await page.goto("http://127.0.0.1:3324/ui", { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForTimeout(2500);

    const optionCount = await page.locator("#manageAccount option").count();
    if (optionCount > 1) {
        const accountId = await page.locator("#manageAccount option").nth(1).getAttribute("value");
        await page.selectOption("#manageAccount", accountId ?? "");
        await page.waitForTimeout(2500);
    }

    const screenshotPath = `docs/frontend-qa/account-profile-${viewport.name}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });

    results.push({
        viewport: viewport.name,
        optionCount,
        formVisible: await page.locator("#manageProfileForm").isVisible().catch(() => false),
        bioVisible: await page.locator("#manageProfileBio").isVisible().catch(() => false),
        avatarVisible: await page.locator("#manageProfileAvatar").isVisible().catch(() => false),
        saveVisible: await page.locator("#manageProfileSaveBtn").isVisible().catch(() => false),
        overflow: await page.evaluate(() => ({
            body: document.body.scrollWidth > window.innerWidth,
            doc: document.documentElement.scrollWidth > window.innerWidth,
            width: window.innerWidth,
            bodyScrollWidth: document.body.scrollWidth,
            docScrollWidth: document.documentElement.scrollWidth,
        })),
        consoleErrors: consoleMessages,
        screenshotPath,
    });

    await page.close();
}

await browser.close();
console.log(JSON.stringify(results, null, 2));
