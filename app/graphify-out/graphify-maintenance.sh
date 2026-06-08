#!/usr/bin/env bash
# Graphify maintenance commands for Serpbear
# Usage: bash graphify-maintenance.sh [update|watch|rebuild]

set -e
export PATH="$PATH:/root/.local/bin"

TARGET="/root/serpbear-src"
GRAPH_OUT="$TARGET/graphify-out"

case "${1:-help}" in
  update)
    echo "[graphify] Incremental update (AST only) — re-extracts changed files only..."
    graphify update "$TARGET" --force
    echo "[graphify] Update complete. GRAPH_REPORT.md refreshed."
    ;;
  watch)
    echo "[graphify] Watch mode — auto-rebuilds graph on file changes..."
    echo "[graphify] Press Ctrl+C to stop."
    graphify watch "$TARGET"
    ;;
  rebuild)
    echo "[graphify] Full rebuild (AST only) — clears cache and re-extracts all files..."
    rm -rf "$GRAPH_OUT/cache"
    graphify update "$TARGET" --force
    echo "[graphify] Full rebuild complete."
    ;;
  query)
    if [ -z "$2" ]; then
      echo "Usage: $0 query \"your question\""
      exit 1
    fi
    graphify query "$2" --graph "$GRAPH_OUT/graph.json"
    ;;
  status)
    echo "=== Graphify Status (Serpbear) ==="
    graphify --version
    echo "Graph output: $GRAPH_OUT"
    ls -lh "$GRAPH_OUT/graph.json" 2>/dev/null || echo "No graph output yet."
    ;;
  help|*)
    echo "Serpbear Graphify Maintenance"
    echo ""
    echo "Commands:"
    echo "  update    — Incremental re-extraction (fast, no LLM cost)"
    echo "  watch     — Auto-update graph as files change"
    echo "  rebuild   — Full graph rebuild"
    echo "  query Q   — Query the knowledge graph"
    echo "  status    — Show current graph state"
    ;;
esac
