import { handle } from "hono/vercel";
import app from "../server/build/app.js";

export const config = {
    runtime: "nodejs",
};

const handler = handle(app);

export default {
    fetch: handler,
};
