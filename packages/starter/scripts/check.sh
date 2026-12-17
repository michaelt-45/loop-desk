#!/usr/bin/env bash
# Ein-Befehl-Gate: PASS/FAIL pro Schritt. Exit 0 ok · 1 Schritt fehlgeschlagen · 2 Aufruf falsch · 3 rekursiv.
# bash 3.2-kompatibel (macOS): keine Arrays, kein mapfile.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
FAILED=""

run_step() {
  local name="$1"; shift
  echo "==> $name"
  "$@"
  local rc=$?
  if [ "$rc" -eq 0 ]; then echo "PASS $name"; else echo "FAIL $name (exit $rc)"; FAILED="$FAILED $name"; fi
}

# Eval: Exit 3 = noch keine Aufzeichnung → SKIP, außer EVAL_REQUIRED=1.
eval_step() {
  echo "==> eval"
  npx tsx evals/run.ts
  local rc=$?
  if [ "$rc" -eq 0 ]; then echo "PASS eval"
  elif [ "$rc" -eq 3 ] && [ -z "${EVAL_REQUIRED:-}" ]; then echo "SKIP eval (keine Aufzeichnung; EVAL_REQUIRED=1 macht das zum Fehler)"
  else echo "FAIL eval (exit $rc)"; FAILED="$FAILED eval"; fi
}

if [ "$#" -gt 0 ]; then echo "usage: scripts/check.sh" >&2; exit 2; fi
if [ -n "${HACKATHON_CHECK_RUNNING:-}" ]; then echo "check.sh läuft bereits (rekursiv)" >&2; exit 3; fi
export HACKATHON_CHECK_RUNNING=1

run_step biome npx biome check .
run_step tsc npx tsc --noEmit
run_step test npm test --silent
eval_step
run_step hygiene bash scripts/hygiene.sh

if [ -z "$FAILED" ]; then echo "check passed"; exit 0; fi
echo "check failed:$FAILED"; exit 1
