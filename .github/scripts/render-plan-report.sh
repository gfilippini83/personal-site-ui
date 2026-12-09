#!/usr/bin/env bash
# Render a Terraform plan log as Markdown for the job summary and the PR comment.
#
#   render-plan-report.sh <plan.log> <plan step outcome>
#
# The first line is a hidden marker so the PR comment can be found and updated
# in place. Optional env (set by the workflow): HEAD_REF, HEAD_SHA, RUN_URL.
set -euo pipefail

log="${1:?usage: render-plan-report.sh <plan.log> <outcome>}"
outcome="${2:-unknown}"
max_chars=55000 # GitHub comments cap at 65,536 characters

ref="${HEAD_REF:-unknown}"
sha="${HEAD_SHA:-unknown}"
run_url="${RUN_URL:-}"

summary=""
[[ -s "$log" ]] && summary="$(grep -E '^(Plan:|No changes\.)' "$log" | head -1 || true)"

if [[ "$outcome" == "success" && -n "$summary" ]]; then
  if [[ "$summary" == No\ changes* ]]; then icon="✅"; else icon="📝"; fi
  headline="$summary"
  # Plan body from Terraform's own header onwards. Move each change marker
  # (+ - ~) to column 0 so the ```diff fence colours additions/removals.
  body="$(sed -En '/^(Terraform will perform|No changes\.)/,$p' "$log" \
    | sed -E 's/^([[:space:]]+)([-+~])([[:space:]])/\2\1\3/')"
  fence="diff"
elif [[ "$outcome" == "failure" && -s "$log" ]]; then
  icon="❌"
  headline="Plan failed"
  body="$(tail -n 80 "$log")"
  fence="text"
else
  icon="⚠️"
  headline="Plan did not run: an earlier step failed (see the workflow run)"
  body=""
  fence="text"
fi

truncated=""
if (( ${#body} > max_chars )); then
  body="${body:0:$max_chars}"
  truncated=$'\n\n_Output truncated: see the workflow run for the full plan._'
fi

echo "<!-- terraform-plan:prod -->"
echo "### ${icon} Terraform plan: \`prod\`"
echo
echo "**${headline}**"
echo
echo "Branch \`${ref}\` @ \`${sha:0:7}\`${run_url:+ · [workflow run](${run_url})}"
if [[ -n "$body" ]]; then
  echo
  echo "<details><summary>Show plan</summary>"
  echo
  echo "\`\`\`${fence}"
  printf '%s\n' "$body"
  echo "\`\`\`"
  printf '%s\n' "$truncated"
  echo "</details>"
fi
