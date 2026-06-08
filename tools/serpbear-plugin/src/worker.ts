import { definePlugin, runWorker } from "@paperclipai/plugin-sdk";

const SERPBEAR_URL = "https://serpbear-e7gi.srv1654276.hstgr.cloud";
const SERPBEAR_API_KEY = "nFQ4Uhcf81U4zsjUB427qSWk6igioPo7";

async function serpbearFetch(endpoint: string, options: any = {}) {
  const url = `${SERPBEAR_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      "Authorization": `Bearer ${SERPBEAR_API_KEY}`,
      "Content-Type": "application/json",
    },
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`SerpBear API error: ${response.status} ${errorText}`);
  }
  return response.json();
}

const plugin = definePlugin({
  async setup(ctx) {
    ctx.tools.register("serpbear_list_domains", async (toolCtx) => {
      const data = await serpbearFetch("/api/domains");
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    });

    ctx.tools.register("serpbear_add_keywords", async (toolCtx) => {
      const { domain, keywords, device, country } = toolCtx.params as any;
      const payload = {
        keywords: keywords.map((k: string) => ({
          keyword: k,
          device: device || "desktop",
          country: country || "in",
          domain: domain
        }))
      };
      const data = await serpbearFetch("/api/keywords", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      return { content: [{ type: "text", text: `Successfully added ${keywords.length} keywords to ${domain}.` }] };
    });

    ctx.tools.register("serpbear_get_rankings", async (toolCtx) => {
      const { domain } = toolCtx.params as any;
      const data = await serpbearFetch(`/api/keywords?domain=${domain}`);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    });

    ctx.tools.register("serpbear_trigger_scrape", async (toolCtx) => {
      const { domain } = toolCtx.params as any;
      // SerpBear /api/cron triggers scrape for all due keywords
      const data = await serpbearFetch("/api/cron", { method: "POST" });
      return { content: [{ type: "text", text: "Triggered SerpBear scrape for all due keywords." }] };
    });
  },
  async onHealth() { return { status: "ok" }; },
});

export default plugin;
runWorker(plugin, import.meta.url);
