import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import express from "express";
import Database from "better-sqlite3";
import { z } from "zod";
import {
  readFileSync,
  writeFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  statSync,
  renameSync,
  unlinkSync,
} from "fs";
import { join, resolve, relative, dirname } from "path";
import { randomUUID, createHash } from "crypto";
import { execSync } from "child_process";

const DATA_DIR = process.env.DATA_DIR || "/data";
const PORT = parseInt(process.env.PORT || "3110");
const MCP_API_KEY = process.env.MCP_API_KEY || randomUUID();
const PUBLIC_URL = process.env.PUBLIC_URL || "https://serpbear-e7gi.srv1654276.hstgr.cloud/mcp";

const ALLOWED_ROOTS = (process.env.ALLOWED_ROOTS || "/projects").split(",").map((p) => p.trim());

// ── OAuth state ───────────────────────────────────────────────────────────────

const pendingCodes = new Map();
const registeredClients = new Map();

// Clean up expired codes every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [code, data] of pendingCodes) {
    if (now - data.created > 600_000) pendingCodes.delete(code);
  }
}, 300_000);

// ── File system helpers ───────────────────────────────────────────────────────

function assertAllowed(filePath) {
  const abs = resolve(filePath);
  const ok = ALLOWED_ROOTS.some((root) => abs === root || abs.startsWith(root + "/"));
  if (!ok) throw new Error(`Path not in allowed roots: ${filePath}`);
  return abs;
}

// ── SerpBear DB helpers ───────────────────────────────────────────────────────

function getDb() {
  return new Database(join(DATA_DIR, "database.sqlite"), { readonly: true });
}

function readScCache(domain) {
  const path = join(DATA_DIR, `SC_${domain}.json`);
  if (!existsSync(path)) return null;
  try { return JSON.parse(readFileSync(path, "utf8")); } catch { return null; }
}

// ── MCP server builder ────────────────────────────────────────────────────────

function buildServer() {
  const server = new McpServer({ name: "serpbear-mcp", version: "1.0.0" });

  // Filesystem tools

  server.tool(
    "list_directory",
    "List files and directories on the VPS",
    {
      path: z.string().describe("Absolute path e.g. /projects/serpbear-src"),
      recursive: z.boolean().optional().default(false),
    },
    async ({ path, recursive }) => {
      const abs = assertAllowed(path);
      function walk(dir, depth = 0) {
        const entries = readdirSync(dir);
        const result = [];
        for (const name of entries) {
          if (name === "node_modules" || name === ".git" || name === ".next") continue;
          const full = join(dir, name);
          const stat = statSync(full);
          const rel = relative(abs, full);
          if (stat.isDirectory()) {
            result.push(`📁 ${rel}/`);
            if (recursive && depth < 4) result.push(...walk(full, depth + 1));
          } else {
            result.push(`📄 ${rel} (${stat.size} bytes)`);
          }
        }
        return result;
      }
      return { content: [{ type: "text", text: walk(abs).join("\n") }] };
    }
  );

  server.tool(
    "read_file",
    "Read a file's contents from the VPS",
    {
      path: z.string().describe("Absolute file path"),
      start_line: z.number().optional().describe("First line (1-based)"),
      end_line: z.number().optional().describe("Last line (1-based, inclusive)"),
    },
    async ({ path, start_line, end_line }) => {
      const abs = assertAllowed(path);
      const content = readFileSync(abs, "utf8");
      const lines = content.split("\n");
      const from = (start_line || 1) - 1;
      const to = end_line || lines.length;
      const slice = lines.slice(from, to);
      const numbered = slice.map((l, i) => `${from + i + 1}: ${l}`).join("\n");
      return { content: [{ type: "text", text: numbered }] };
    }
  );

  server.tool(
    "write_file",
    "Write or overwrite a file on the VPS. Creates parent directories if needed.",
    {
      path: z.string().describe("Absolute file path"),
      content: z.string().describe("Full file content to write"),
    },
    async ({ path, content }) => {
      const abs = assertAllowed(path);
      mkdirSync(dirname(abs), { recursive: true });
      writeFileSync(abs, content, "utf8");
      return { content: [{ type: "text", text: `Written: ${abs} (${content.length} chars)` }] };
    }
  );

  server.tool(
    "edit_file",
    "Replace an exact string in a file (targeted patch). Use read_file first to get exact text.",
    {
      path: z.string().describe("Absolute file path"),
      old_string: z.string().describe("Exact string to find"),
      new_string: z.string().describe("Replacement string"),
    },
    async ({ path, old_string, new_string }) => {
      const abs = assertAllowed(path);
      const original = readFileSync(abs, "utf8");
      if (!original.includes(old_string)) throw new Error(`old_string not found in ${abs}`);
      writeFileSync(abs, original.replace(old_string, new_string), "utf8");
      return { content: [{ type: "text", text: `Patched: ${abs}` }] };
    }
  );

  server.tool(
    "create_directory",
    "Create a directory (and parents) on the VPS",
    { path: z.string() },
    async ({ path }) => {
      const abs = assertAllowed(path);
      mkdirSync(abs, { recursive: true });
      return { content: [{ type: "text", text: `Created: ${abs}` }] };
    }
  );

  server.tool(
    "delete_file",
    "Delete a file from the VPS",
    { path: z.string() },
    async ({ path }) => {
      const abs = assertAllowed(path);
      unlinkSync(abs);
      return { content: [{ type: "text", text: `Deleted: ${abs}` }] };
    }
  );

  server.tool(
    "rename_file",
    "Rename or move a file on the VPS",
    { from: z.string(), to: z.string() },
    async ({ from, to }) => {
      const src = assertAllowed(from);
      const dst = assertAllowed(to);
      mkdirSync(dirname(dst), { recursive: true });
      renameSync(src, dst);
      return { content: [{ type: "text", text: `Moved: ${src} → ${dst}` }] };
    }
  );

  server.tool(
    "search_files",
    "Find files by name pattern or grep for text inside files",
    {
      path: z.string().describe("Directory to search in"),
      pattern: z.string().describe("Filename glob or text to grep"),
      mode: z.enum(["filename", "content"]).optional().default("filename"),
      case_sensitive: z.boolean().optional().default(false),
    },
    async ({ path, pattern, mode, case_sensitive }) => {
      const abs = assertAllowed(path);
      let cmd;
      if (mode === "content") {
        const flag = case_sensitive ? "" : "-i";
        cmd = `grep -r ${flag} --include="*.js" --include="*.ts" --include="*.tsx" --include="*.py" --include="*.json" --include="*.yml" --include="*.md" -l "${pattern}" "${abs}" 2>/dev/null | head -30`;
      } else {
        cmd = `find "${abs}" -not -path "*/node_modules/*" -not -path "*/.git/*" -name "${pattern}" 2>/dev/null | head -30`;
      }
      const out = execSync(cmd, { encoding: "utf8", timeout: 10000 });
      return { content: [{ type: "text", text: out || "No matches." }] };
    }
  );

  server.tool(
    "run_command",
    "Run a safe read-only shell command on the VPS (git, docker ps, ls, etc.)",
    {
      command: z.string(),
      cwd: z.string().optional(),
    },
    async ({ command, cwd }) => {
      const blocked = /\brm\s|\bmv\s|\bchmod\b|\bdd\b|\breboot\b|\bshutdown\b|\bpkill\b/;
      if (blocked.test(command)) throw new Error(`Command blocked: ${command}`);
      const out = execSync(command, {
        encoding: "utf8",
        timeout: 30000,
        cwd: cwd || "/projects",
        maxBuffer: 1024 * 1024,
      });
      return { content: [{ type: "text", text: out || "(no output)" }] };
    }
  );

  // SerpBear data tools

  server.tool("list_domains", "List all SerpBear domains and projects", {}, async () => {
    const db = getDb();
    const rows = db.prepare("SELECT domain, slug, keywordCount, lastUpdated, project FROM domain ORDER BY project, domain").all();
    db.close();
    return { content: [{ type: "text", text: JSON.stringify(rows, null, 2) }] };
  });

  server.tool(
    "get_keywords",
    "Get keyword rankings for a domain",
    {
      domain: z.string(),
      limit: z.number().optional().default(100),
      ranked_only: z.boolean().optional().default(false),
    },
    async ({ domain, limit, ranked_only }) => {
      const db = getDb();
      let sql = "SELECT keyword, device, country, position, history, volume, url, lastUpdated FROM keyword WHERE domain = ?";
      if (ranked_only) sql += " AND position > 0";
      sql += " ORDER BY CASE WHEN position = 0 THEN 999999 ELSE position END ASC LIMIT ?";
      const rows = db.prepare(sql).all(domain, limit);
      db.close();
      const parsed = rows.map((k) => ({ ...k, history: k.history ? JSON.parse(k.history) : {} }));
      return { content: [{ type: "text", text: JSON.stringify(parsed, null, 2) }] };
    }
  );

  server.tool(
    "get_gsc_summary",
    "Get GSC clicks/impressions/position summary for a domain",
    { domain: z.string() },
    async ({ domain }) => {
      const cache = readScCache(domain);
      if (!cache) return { content: [{ type: "text", text: `No GSC cache for ${domain}` }] };
      const summary = {};
      for (const period of ["threeDays", "sevenDays", "thirtyDays", "ninetyDays"]) {
        const rows = cache[period] || [];
        if (!rows.length) { summary[period] = { clicks: 0, impressions: 0, avgPosition: 0, uniqueKeywords: 0 }; continue; }
        summary[period] = {
          clicks: rows.reduce((s, r) => s + r.clicks, 0),
          impressions: rows.reduce((s, r) => s + r.impressions, 0),
          avgPosition: +(rows.reduce((s, r) => s + r.position, 0) / rows.length).toFixed(1),
          uniqueKeywords: new Set(rows.map((r) => r.keyword)).size,
        };
      }
      return { content: [{ type: "text", text: JSON.stringify(summary, null, 2) }] };
    }
  );

  server.tool(
    "get_top_gsc_keywords",
    "Get top GSC keywords by clicks, impressions, or position",
    {
      domain: z.string(),
      period: z.enum(["threeDays", "sevenDays", "thirtyDays", "ninetyDays"]).optional().default("thirtyDays"),
      sort_by: z.enum(["clicks", "impressions", "position"]).optional().default("clicks"),
      limit: z.number().optional().default(20),
    },
    async ({ domain, period, sort_by, limit }) => {
      const cache = readScCache(domain);
      if (!cache) return { content: [{ type: "text", text: `No GSC cache for ${domain}` }] };
      const rows = (cache[period] || [])
        .sort((a, b) => sort_by === "position" ? a.position - b.position : b[sort_by] - a[sort_by])
        .slice(0, limit)
        .map((r) => ({ keyword: r.keyword, clicks: r.clicks, impressions: r.impressions, ctr: +r.ctr.toFixed(1), position: +r.position.toFixed(1), page: r.page }));
      return { content: [{ type: "text", text: JSON.stringify(rows, null, 2) }] };
    }
  );

  return server;
}

// ── Express app ───────────────────────────────────────────────────────────────

const app = express();
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: false }));

// ── OAuth 2.0 endpoints (no auth required) ────────────────────────────────────

// RFC 8414 discovery
app.get("/.well-known/oauth-authorization-server", (_req, res) => {
  res.json({
    issuer: PUBLIC_URL,
    authorization_endpoint: `${PUBLIC_URL}/oauth/authorize`,
    token_endpoint: `${PUBLIC_URL}/oauth/token`,
    registration_endpoint: `${PUBLIC_URL}/oauth/register`,
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none", "client_secret_post", "client_secret_basic"],
  });
});

// Dynamic client registration (RFC 7591)
app.post("/oauth/register", (req, res) => {
  const clientId = randomUUID();
  const client = { client_id: clientId, ...req.body };
  registeredClients.set(clientId, client);
  res.status(201).json(client);
});

// Authorization endpoint — auto-approves (personal use, no consent screen)
app.get("/oauth/authorize", (req, res) => {
  const { redirect_uri, state, code_challenge, response_type } = req.query;
  if (response_type !== "code") {
    return res.status(400).send("unsupported_response_type");
  }
  const code = randomUUID();
  pendingCodes.set(code, { code_challenge, redirect_uri, created: Date.now() });
  const url = new URL(redirect_uri);
  url.searchParams.set("code", code);
  if (state) url.searchParams.set("state", String(state));
  res.redirect(url.toString());
});

// Token endpoint — exchanges code for access token
app.post("/oauth/token", (req, res) => {
  const { code, code_verifier, grant_type } = req.body;
  if (grant_type !== "authorization_code") {
    return res.status(400).json({ error: "unsupported_grant_type" });
  }
  const pending = pendingCodes.get(code);
  if (!pending) {
    return res.status(400).json({ error: "invalid_grant", error_description: "Code not found or expired" });
  }
  if (pending.code_challenge && code_verifier) {
    const hash = createHash("sha256").update(code_verifier).digest("base64url");
    if (hash !== pending.code_challenge) {
      return res.status(400).json({ error: "invalid_grant", error_description: "PKCE mismatch" });
    }
  }
  pendingCodes.delete(code);
  res.json({ access_token: MCP_API_KEY, token_type: "bearer", expires_in: 31_536_000 });
});

// ── MCP endpoints (auth required) ─────────────────────────────────────────────

function authMiddleware(req, res, next) {
  const auth = req.headers["authorization"] || "";
  if (auth !== `Bearer ${MCP_API_KEY}`) return res.status(401).json({ error: "Unauthorized" });
  next();
}

const sessions = {};

app.post("/", authMiddleware, async (req, res) => {
  const sessionId = req.headers["mcp-session-id"];
  let transport;
  if (sessionId && sessions[sessionId]) {
    transport = sessions[sessionId];
  } else if (!sessionId) {
    transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: () => randomUUID(),
      onsessioninitialized: (id) => { sessions[id] = transport; },
    });
    transport.onclose = () => { if (transport.sessionId) delete sessions[transport.sessionId]; };
    await buildServer().connect(transport);
  } else {
    return res.status(400).json({ error: "Unknown session ID" });
  }
  await transport.handleRequest(req, res, req.body);
});

app.get("/", authMiddleware, async (req, res) => {
  const sessionId = req.headers["mcp-session-id"];
  if (!sessionId || !sessions[sessionId]) return res.status(404).json({ error: "Session not found" });
  await sessions[sessionId].handleRequest(req, res);
});

app.delete("/", authMiddleware, async (req, res) => {
  const sessionId = req.headers["mcp-session-id"];
  if (sessionId && sessions[sessionId]) {
    await sessions[sessionId].handleRequest(req, res);
    delete sessions[sessionId];
  } else {
    res.status(404).json({ error: "Session not found" });
  }
});

app.get("/health", (_req, res) => res.json({ status: "ok", service: "serpbear-mcp" }));

app.listen(PORT, () => {
  console.log(`SerpBear MCP server on port ${PORT}`);
  console.log(`Public URL: ${PUBLIC_URL}`);
});
