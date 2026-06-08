# Graphify — Knowledge Graph for AIOS

Graphify turns the AIOS codebase into a queryable knowledge graph that Claude Code reads before searching raw files. This cuts token usage on codebase queries by 40-70×.

---

## What Was Installed

| File/Dir | Purpose |
|----------|---------|
| `/root/.local/bin/graphify` | CLI binary (added to PATH in `.bashrc`) |
| `/root/.claude/skills/graphify/SKILL.md` | Claude Code skill — enables `/graphify` |
| `/root/.claude/CLAUDE.md` | Hook: tells Claude to read GRAPH_REPORT.md before searching |
| `/root/aios/graphify-out/GRAPH_REPORT.md` | Current knowledge graph report |
| `/root/aios/graphify-out/graphify-maintenance.sh` | Maintenance commands |
| `/root/aios/graphify-out/cache/` | SHA256-based AST cache (incremental rebuilds) |

---

## Quick Start

```bash
# Re-generate graph after code changes
bash /root/aios/graphify-out/graphify-maintenance.sh update

# Watch mode (auto-updates as you edit)
bash /root/aios/graphify-out/graphify-maintenance.sh watch

# Full rebuild (after major refactor)
bash /root/aios/graphify-out/graphify-maintenance.sh rebuild

# Query the graph
bash /root/aios/graphify-out/graphify-maintenance.sh query "how does video rendering work"

# Find dependency path between two modules
bash /root/aios/graphify-out/graphify-maintenance.sh path "pipeline" "model_router"
```

Or use the CLI directly:
```bash
graphify /root/aios --backend=openai          # full scan
graphify update /root/aios                    # incremental
graphify query "what calls image_generator"   # graph query
graphify explain "pipeline.py"                # node explanation
```

---

## In Claude Code

After installation, type `/graphify .` in Claude Code to trigger a graph scan.

Claude will now automatically read `GRAPH_REPORT.md` before using Grep/Glob when working in `/root/aios/`. This is wired via the PreToolUse hook in `~/.claude/CLAUDE.md`.

---

## Installation Steps (for new machines)

```bash
# 1. Install pipx
sudo apt-get install -y pipx

# 2. Install graphify (package name has double-y — this is intentional)
pipx install graphifyy

# 3. Add to PATH
pipx ensurepath
source ~/.bashrc

# 4. Wire up Claude Code integration
graphify install

# 5. Generate the graph (requires OPENAI_API_KEY or ANTHROPIC_API_KEY)
graphify /root/aios --backend=openai

# 6. Verify
graphify --version
cat /root/aios/graphify-out/GRAPH_REPORT.md
```

### Backend options

| Backend | Env var needed | Notes |
|---------|---------------|-------|
| `openai` | `OPENAI_API_KEY` | Works with OpenRouter (set OPENAI_BASE_URL) |
| `claude` | `ANTHROPIC_API_KEY` | Native Claude backend |
| `ollama` | None | Local LLMs — slower, private |
| `gemini` | `GEMINI_API_KEY` | Google Gemini |

This VPS uses OpenRouter routed as OpenAI:
```bash
export OPENAI_API_KEY="YOUR_API_KEY"
export OPENAI_BASE_URL="https://openrouter.ai/api/v1"
graphify /root/aios --backend=openai
```

---

## Update Process

### After small changes (daily)
```bash
bash /root/aios/graphify-out/graphify-maintenance.sh update
```
Only processes changed files (SHA256 cache). Fast — typically 5-15 seconds.

### After major refactor
```bash
bash /root/aios/graphify-out/graphify-maintenance.sh rebuild
```
Clears cache and reprocesses everything. Use `--force` flag if node count drops due to deleted files.

### Automated daily update (optional)
```bash
# Add to crontab
crontab -e
# Add: 0 3 * * * PATH=$PATH:/root/.local/bin graphify update /root/aios --backend=openai >> /root/aios/logs/graphify.log 2>&1
```

---

## Recommended Ignore Patterns

Create `/root/aios/.graphifyignore`:
```
renders/
logs/
reports/
graphify-out/
**/__pycache__/
**/*.pyc
**/*.mp4
**/*.srt
**/*.jpg
**/*.png
```

---

## Troubleshooting

### `graphify: command not found`
```bash
export PATH="$PATH:/root/.local/bin"
# Or permanently:
echo 'export PATH="$PATH:/root/.local/bin"' >> ~/.bashrc
source ~/.bashrc
```

### `the 'openai' package is required`
```bash
pipx inject graphifyy openai
```

### Graph has fewer nodes after rebuild
```bash
graphify update /root/aios --force
```
Use `--force` after refactors that delete files (prevents Graphify from reverting to a larger old graph).

### `all semantic chunks failed`
Check your API key and backend:
```bash
echo $OPENAI_API_KEY  # Should be non-empty
echo $OPENAI_BASE_URL  # Should be https://openrouter.ai/api/v1
graphify /root/aios --backend=openai --max-concurrency 1  # Reduce parallelism
```

### Skill not showing in Claude Code
```bash
graphify install          # Re-installs the skill
cat ~/.claude/CLAUDE.md   # Verify graphify section exists
```

---

## Best Practices

1. **Run `update` after every major feature addition** — the graph goes stale as code grows
2. **Use `watch` during active development sessions** — real-time graph updates
3. **Add `graphify-out/graph.json` to `.gitignore`** — large binary, rebuild per-machine
4. **Keep `GRAPH_REPORT.md` in git** — it's human-readable and useful for code review
5. **Query before grep** — `graphify query "where is X defined"` is faster than grep for large codebases
6. **Use `--mode deep`** for better cross-module edge detection (costs ~2× more tokens)

---

## Priority Action Plan from Graph Analysis

Based on the GRAPH_REPORT.md findings, here is the prioritized fix list:

### Immediate (Security — do now)
1. **Move all secrets out of `config.py`** → load from `os.environ` + `.env` file
2. **Fix `eval()` in `video_renderer.py:229`** → use `fractions.Fraction(r_frame_rate)` instead
3. **Fix SQL/command injection in `_pg()` helpers** → use psycopg2 with parameterized queries

### Short-term (Code Quality)
4. **Create `aios/content_engine/utils.py`** with shared `_run()`, `ensure_dir()`, `pg_exec()`, `tg_send()`
5. **Remove `sys.path.insert` x19** → install `aios` as a proper Python package with `pyproject.toml`
6. **Delete dead code** — `plan_viral_hook`, `add_fade_transition`, `create_preview_clip`, `add_logo_watermark`, `render_slideshow`

### Medium-term (Performance)
7. **Parallelize scene image generation** → `ThreadPoolExecutor(max_workers=4)` in `pipeline.py`
8. **Replace docker-exec PostgreSQL** → psycopg2 connection pool
9. **Add retry logic to `_download_image()`** → 2 retries with exponential backoff

---

## Graphify Version & Metadata

```
Package:  graphifyy 0.8.30
CLI:      graphify
Python:   3.12.3
Platform: Ubuntu 24.04.4 LTS
Installed: 2026-06-03
Backend available: openai (via OpenRouter), claude (if ANTHROPIC_API_KEY set)
```
