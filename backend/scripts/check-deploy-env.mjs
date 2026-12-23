// Refuses to deploy while a local env file would be bundled into the Worker.
// OpenNext compiles these files into the Worker for the production mode, and any variable not set
// as a Worker secret or var falls back to them. .env.local holds DEMO_MODE and DEMO_ADMIN_PASSWORD.
import { existsSync } from "node:fs";

const bundled = [".env", ".env.production", ".env.local", ".env.production.local"].filter((f) => existsSync(f));

if (bundled.length > 0) {
  console.error(
    `Not deploying: ${bundled.join(", ")} would be compiled into the Worker.\n` +
      "Rename or move them for the deploy, or deploy from CI. Set production values with `npx wrangler secret put`.",
  );
  process.exit(1);
}
