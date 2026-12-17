#!/usr/bin/env bash
# Keine absoluten Nutzerpfade und keine offensichtlichen Secrets in getrackten/neuen Dateien.
cd "$(dirname "$0")/.." || exit 1
FILES=$( (git ls-files; git ls-files --others --exclude-standard) 2>/dev/null | sort -u | grep -vE '^(package-lock\.json|scripts/hygiene\.sh|recordings/)' )
[ -z "$FILES" ] && FILES=$(find . -type f -not -path './node_modules/*' -not -path './.git/*' -not -name package-lock.json)
RC=0
if echo "$FILES" | xargs grep -nE '/(Users|home|private)/[A-Za-z0-9._-]+/' 2>/dev/null; then
  echo "hygiene: absoluter Nutzerpfad gefunden"; RC=1
fi
if echo "$FILES" | xargs grep -nE '(sk-ant-[A-Za-z0-9_-]{10,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|BEGIN (RSA|OPENSSH|EC) PRIVATE KEY)' 2>/dev/null; then
  echo "hygiene: möglicher Secret gefunden"; RC=1
fi
exit $RC
