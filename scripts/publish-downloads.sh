#!/usr/bin/env bash
# Used by the "Build the apps" workflow: commits whatever is in downloads/ to main.
# Each app is published by itself, so a slow build does not hold back the others.
set -euo pipefail
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
mv downloads /tmp/new
for try in 1 2 3; do
  git fetch -q origin main && git reset -q --hard origin/main
  mkdir -p downloads && cp /tmp/new/* downloads/
  node scripts/list-downloads.mjs
  git add downloads src/content/downloads.json
  git diff --cached --quiet && exit 0
  git commit -qm "Update the app downloads"
  git push && exit 0
  sleep 5
done
exit 1
