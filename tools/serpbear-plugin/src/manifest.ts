import type { PaperclipPluginManifestV1 } from "@paperclipai/plugin-sdk";

const manifest: PaperclipPluginManifestV1 = {
  id: "jay.serpbear",
  displayName: "SerpBear Integration",
  description: "Manage SerpBear domains and keywords directly from Paperclip.",
  version: "1.0.0",
  apiVersion: 1,
  author: "JAY",
  categories: ["automation", "seo"],
  capabilities: ["agent.tools.register", "plugin.state.read", "plugin.state.write"],
  entrypoints: { worker: "./dist/worker.js" },
  tools: [
    {
      name: "serpbear_list_domains",
      displayName: "List SerpBear Domains",
      description: "List all domains tracked in SerpBear.",
      parametersSchema: { type: "object", properties: {} }
    },
    {
      name: "serpbear_add_keywords",
      displayName: "Add SerpBear Keywords",
      description: "Add keywords to a domain in SerpBear.",
      parametersSchema: {
        type: "object",
        required: ["domain", "keywords"],
        properties: {
          domain: { type: "string", description: "The domain to add keywords to (e.g., drshivdiggikar.com)" },
          keywords: { type: "array", items: { type: "string" }, description: "List of keywords to track" },
          device: { type: "string", enum: ["desktop", "mobile"], default: "desktop" },
          country: { type: "string", default: "in" }
        }
      }
    },
    {
      name: "serpbear_get_rankings",
      displayName: "Get SerpBear Rankings",
      description: "Get current keyword rankings for a domain from SerpBear.",
      parametersSchema: {
        type: "object",
        required: ["domain"],
        properties: {
          domain: { type: "string", description: "The domain to get rankings for" }
        }
      }
    },
    {
      name: "serpbear_trigger_scrape",
      displayName: "Trigger SerpBear Scrape",
      description: "Trigger a manual scrape for all keywords of a domain in SerpBear.",
      parametersSchema: {
        type: "object",
        required: ["domain"],
        properties: {
          domain: { type: "string", description: "The domain to scrape" }
        }
      }
    }
  ]
};

export default manifest;
