import app from "../server/src/app.ts";

async function expectStatus(path: string, status: number) {
    const response = await app.fetch(new Request(`http://localhost${path}`));
    if (response.status !== status) {
        throw new Error(`${path} returned ${response.status}, expected ${status}`);
    }
    return response;
}

const root = await expectStatus("/ui-next", 200);
const rootText = await root.text();
if (!rootText.includes("<title>ZCA UI Next</title>")) {
    throw new Error("/ui-next did not return the Vite index.html");
}

const nested = await expectStatus("/ui-next/campaigns", 200);
const nestedText = await nested.text();
if (!nestedText.includes("<title>ZCA UI Next</title>")) {
    throw new Error("/ui-next/campaigns did not return the SPA fallback");
}

console.log("ui-next route smoke passed");
