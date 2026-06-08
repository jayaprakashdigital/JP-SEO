# JP-SEO Project

You are connected to a **remote Linux VPS** (Ubuntu 24.04). All files live on this server.

## Environment
- OS: Linux (not Windows)
- Project root: `/root/jp-seo-src`
- Framework: Next.js 12 + TypeScript
- Running via Docker, image: `jp-seo:latest`
- Live URL: https://serpbear-e7gi.srv1654276.hstgr.cloud

## IMPORTANT: Tool Usage
- **Always use `Shell` tool** for reading, editing, and running commands
- **Never use `FileSystem` tool** — it accesses the Windows client machine, not this server
- All paths are Linux paths starting with `/root/jp-seo-src/`

## Rebuild & Deploy
```bash
cd /root/jp-seo-src
rm -rf .next
docker build --no-cache -t jp-seo:latest .
docker stop serpbear-e7gi-serpbear-1 && docker rm serpbear-e7gi-serpbear-1
docker compose up -d
```

## Key Directories
- `pages/` — Next.js pages
- `components/` — React components
- `context/` — React context (DomainContext)
- `services/` — API service functions
- `docker-compose.yml` — Docker config
