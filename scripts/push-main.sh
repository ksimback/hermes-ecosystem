#!/usr/bin/env bash
# Push the current commit to main, rebasing up to three times when main has
# moved. Arguments are passed to the rebase.
#
# PUSH_TOKEN is the Hermes Atlas Bot app token, which bypasses the ruleset on
# main. Callers mint it just before this step and check out without credentials,
# so no dependency install or generator runs while it is on disk.
# Commits carry [skip ci]: follow-up workflows are dispatched explicitly.
set -u

push_main() {
  git remote set-url origin "https://x-access-token:${PUSH_TOKEN}@github.com/${GITHUB_REPOSITORY}.git"
  for attempt in 1 2 3; do
    if git push origin HEAD:main; then
      echo "Pushed on attempt $attempt"
      return 0
    fi
    echo "Push rejected (attempt $attempt); rebasing onto main and retrying"
    git pull --rebase "$@" origin main || { echo "Rebase failed"; return 1; }
  done
  echo "Push failed after 3 attempts"
  return 1
}

# On one line because the rebase can replace this file while bash reads it.
push_main "$@"; exit
