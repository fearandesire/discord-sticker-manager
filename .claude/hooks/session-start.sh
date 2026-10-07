#!/bin/bash
# Prepares Claude Code cloud sessions: deps installed and Prisma client
# generated, so `pnpm build` and `pnpm biome:check:ci` work immediately.
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}"

# mermaid-cli (dev dep) pulls puppeteer, whose Chromium download is blocked in sandboxes.
export PUPPETEER_SKIP_DOWNLOAD=1
if [ -n "${CLAUDE_ENV_FILE:-}" ]; then
  echo 'export PUPPETEER_SKIP_DOWNLOAD=1' >> "$CLAUDE_ENV_FILE"
fi

if ! command -v pnpm >/dev/null 2>&1; then
  corepack enable pnpm 2>/dev/null || npm install -g pnpm@9.11.0
fi

pnpm install
pnpm prisma:gen
