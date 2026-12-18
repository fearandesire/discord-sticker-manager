#!/bin/bash
# Prepares Claude Code cloud sessions: deps installed and Prisma client
# generated, so `pnpm build` and `pnpm biome:check:ci` work immediately.
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}"

if ! command -v pnpm >/dev/null 2>&1; then
  corepack enable pnpm 2>/dev/null || npm install -g pnpm@10.34.10
fi

pnpm install
pnpm prisma:gen
