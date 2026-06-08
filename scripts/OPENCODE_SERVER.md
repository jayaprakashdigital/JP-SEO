# OpenCode Server — Remote Access Setup
**Last updated: 2026-06-07**

## Server Details

| Item | Value |
|---|---|
| Server URL | `http://187.127.165.149:4096` |
| Hostname binding | `0.0.0.0` (all interfaces) |
| Project directory | `/root/jp-seo-src` |
| Auth | HTTP Basic (`OPENCODE_SERVER_PASSWORD`) |
| Password | `sX33w9VVAtfY9KdXM4ST` |
| Service | `opencode-server.service` (systemd, enabled) |
| OpenCode version | 1.16.2 (snap) |
| Plugin | `opencode-antigravity-auth` |

## Systemd Service

```
/etc/systemd/system/opencode-server.service
```

Commands:
```bash
systemctl status opencode-server
systemctl restart opencode-server
systemctl stop opencode-server
journalctl -u opencode-server -f
tail -f /root/.local/share/opencode/server.log
```

## Config Files

| File | Purpose |
|---|---|
| `~/.config/opencode/opencode.jsonc` | Main config (providers + plugin) |
| `~/.config/opencode/.opencode/opencode.json` | Subdirectory config (plugin) |

## OpenCode Desktop Configuration

In OpenCode Desktop → Settings → Servers:

1. **Remove** the old `http://localhost:4096` entry
2. **Add new server:**
   - URL: `http://187.127.165.149:4096`
   - Password: `sX33w9VVAtfY9KdXM4ST`
   - Project path (on server): `/root/jp-seo-src`

> **Do NOT use SSH tunnel** when using the public IP directly.

## Root Cause of Previous RED Status

The old "Localhost" server entry via SSH tunnel sent the Windows project path
`D:/OneDrive - Manipal Hospitals/Desktop/jp-seo` to the Linux server.
Linux can't resolve Windows paths → `Error: Path is not absolute` → RED.

**Fix:** Connect directly to the public IP with the correct Linux path.

## Verification

```bash
# Check server is up
curl -si -u "opencode:sX33w9VVAtfY9KdXM4ST" http://187.127.165.149:4096/ | head -2

# Check port is listening
ss -tulpn | grep ":4096"

# Check service
systemctl is-active opencode-server
```
