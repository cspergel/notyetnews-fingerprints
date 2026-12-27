#!/usr/bin/env bash
# Gives each day's file an outside timestamp, and completes earlier ones once they are in the Bitcoin blockchain, which takes
# hours. Only a hash leaves this machine. A server that does not answer is tried again on the next run.
set -u
shopt -s nullglob
for day in days/*.txt; do
  if [ ! -s "$day.ots" ]; then
    timeout 120 ots stamp "$day" || { rm -f "$day.ots"; echo "::warning::$day has no timestamp yet"; }
  elif ! ots info "$day.ots" | grep -q BitcoinBlockHeaderAttestation; then
    timeout 120 ots upgrade "$day.ots" || echo "$day is waiting for Bitcoin"
    rm -f "$day.ots.bak"
  fi
done
