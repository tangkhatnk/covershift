#!/usr/bin/env bash
# PreToolUse (Edit|Write): blocks edits to migrations already on origin/main, since they may be live.
f=$(jq -r '.tool_input.file_path // empty')
case "$f" in */supabase/migrations/*.sql) ;; *) exit 0 ;; esac
if git -C "$(dirname "$f")" cat-file -e "origin/main:./$(basename "$f")" 2>/dev/null; then
  echo "$(basename "$f") is already on main. Add a new migration instead of editing it." >&2
  exit 2
fi
