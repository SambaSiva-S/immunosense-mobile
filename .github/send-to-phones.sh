#!/usr/bin/env bash
# Sends the code just merged to phones that have the preview app installed.
#
# Most changes (screens, text, pictures, logic) go into the app already on the
# phone. Changes to its native parts (a new phone feature, the app name or icon,
# an Expo upgrade) can't, so those start a new build that has to be installed once.
# The runtime version tells them apart: it changes only when native parts change.
set -euo pipefail

say() { echo "$1"; echo "$1" >> "${GITHUB_STEP_SUMMARY:-/dev/null}"; }

title=$(git log -1 --format=%s)
case "$title" in
  "Merge pull request"*) title=$(git log -1 --format=%b | head -n 1) ;; # the pull request's own title
esac

runtime=$(npx expo-updates runtimeversion:resolve --platform android | jq -er .runtimeVersion)
build=$(eas build:list --platform android --build-profile preview --runtime-version "$runtime" --limit 20 --json --non-interactive \
  | jq -r '[.[] | select(.status | ascii_downcase | gsub("_"; "-") | IN("new", "in-queue", "in-progress", "finished"))][0].id // empty')

if [ -n "$build" ]; then
  eas update --channel preview --environment preview --platform android --message "$title" --non-interactive
  say "✅ Sent to the installed app: $title"
  say "Open ImmunoSense and tap **Update now**. Nothing to install."
else
  eas build --platform android --profile preview --message "$title" --non-interactive --no-wait
  say "📲 This change needs a new install: $title"
  say "The build takes about 20 minutes. Then open https://expo.dev/accounts/sambasiva13/projects/immunosense-rn/builds on your phone and tap **Install**. Later changes go into that app by themselves."
fi
