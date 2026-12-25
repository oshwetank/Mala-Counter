#!/bin/bash
# Waits for the locked-phone jobs of a CI run and prints what each phone counted: scripts/dev/ci-phones.sh <run id>
R=$1; A=repos/oshwetank/mala-counter/actions
while :; do N=$(gh api "$A/runs/$R/jobs?per_page=50" --jq '.jobs[]|[.id,.name,.status,.conclusion]|@tsv'); L=$(echo "$N" | grep -c locked); C=$(echo "$N" | grep locked | grep -c completed)
  [ "$L" -ge 2 ] && [ "$L" = "$C" ] && break; echo "$N" | grep -E 'web|android' | grep -q failure && break; sleep 20; done; echo "$N"
for j in $(echo "$N" | grep locked | cut -f1); do echo "== $(echo "$N" | grep "$j" | cut -f2-)"; gh api "$A/jobs/$j/logs" | sed 's/^[^ ]* //' | grep -E '^SDK|^open|awake|^locked: |^after|\[V\]|PASS|DIED|Error:|not on screen|refused:|FATAL' | cut -c1-430; done
