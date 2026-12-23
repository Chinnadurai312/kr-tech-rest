import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// The API renders no cached pages, so no incremental cache (R2) is configured.
export default defineCloudflareConfig();
