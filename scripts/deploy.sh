#!/usr/bin/env bash
# Versioned, atomic site deploys.
#
# Every build is uploaded to s3://<bucket>/releases/<id>/ and goes live when the
# CloudFront KeyValueStore key `active_release` is pointed at it. The viewer-request
# function reads that key, so the switch takes seconds, needs no distribution update,
# and every previous release stays available for instant rollback.
#
#   scripts/deploy.sh publish [id]   build (unless SKIP_BUILD=1), upload, activate
#   scripts/deploy.sh activate <id>  make an already-uploaded release live (rollback)
#   scripts/deploy.sh list           list uploaded releases and mark the live one
#
# Needs AWS credentials for the prod account (AWS_PROFILE=fff-prod locally, OIDC in CI).
# Optional env: SITE_DOMAIN, SITE_BUCKET, KVS_NAME, OUT_DIR, SKIP_BUILD=1,
#               SKIP_INVALIDATION=1, SKIP_VERIFY=1
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SITE_DOMAIN="${SITE_DOMAIN:-fairwayfishfusion.com}"
ACCOUNT_ID="${ACCOUNT_ID:-720181230008}"
NAME="${SITE_DOMAIN//./-}"
SITE_BUCKET="${SITE_BUCKET:-$NAME-site-$ACCOUNT_ID}"
KVS_NAME="${KVS_NAME:-$NAME-releases}"
RELEASE_KEY="active_release"
OUT_DIR="${OUT_DIR:-$ROOT/out}"
export AWS_REGION="${AWS_REGION:-us-east-1}"
export AWS_PAGER=""

log() { printf '\n==> %s\n' "$*"; }
die() { printf 'error: %s\n' "$*" >&2; exit 1; }

validate_id() {
  [[ "$1" =~ ^[A-Za-z0-9._-]{1,64}$ ]] || die "invalid release id '$1'"
}

default_release_id() {
  local id
  id="$(git -C "$ROOT" rev-parse --short=12 HEAD)"
  if [[ -n "$(git -C "$ROOT" status --porcelain)" ]]; then
    id="$id-dirty-$(date -u +%Y%m%d%H%M%S)"
  fi
  echo "$id"
}

kvs_arn() {
  aws cloudfront describe-key-value-store --name "$KVS_NAME" --query 'KeyValueStore.ARN' --output text
}

distribution_id() {
  aws cloudfront list-distributions --output text \
    --query "DistributionList.Items[?Aliases.Items && contains(Aliases.Items, '$SITE_DOMAIN')].Id | [0]"
}

live_release() {
  aws cloudfront-keyvaluestore get-key --kvs-arn "$(kvs_arn)" --key "$RELEASE_KEY" \
    --query Value --output text 2>/dev/null || true
}

publish() {
  local id="${1:-$(default_release_id)}"
  validate_id "$id"

  if [[ "${SKIP_BUILD:-0}" != 1 ]]; then
    log "Building release $id"
    (cd "$ROOT" && npm ci && SITE_RELEASE="$id" npm run build)
  fi
  [[ -f "$OUT_DIR/index.html" && -f "$OUT_DIR/404.html" ]] || die "no static export found in $OUT_DIR"

  local dest="s3://$SITE_BUCKET/releases/$id"
  log "Uploading to $dest"
  # Fingerprinted assets never change: cache forever everywhere.
  aws s3 sync "$OUT_DIR/_next/static" "$dest/_next/static" --delete --only-show-errors \
    --cache-control "public,max-age=31536000,immutable"
  # HTML/RSC payloads: browsers revalidate (their URL doesn't change between
  # releases); CloudFront can keep them, since its cache key includes the release.
  aws s3 sync "$OUT_DIR" "$dest" --delete --only-show-errors --exclude "_next/static/*" \
    --cache-control "public,max-age=0,s-maxage=31536000,must-revalidate"

  activate "$id"
}

activate() {
  local id="${1:?usage: deploy.sh activate <release-id>}"
  validate_id "$id"

  aws s3api head-object --bucket "$SITE_BUCKET" --key "releases/$id/index.html" >/dev/null 2>&1 \
    || die "release '$id' is not uploaded (see: deploy.sh list)"

  # CloudFront fetches custom error pages from the bucket root (functions don't
  # run for them), so keep /404.html in step with the live release.
  log "Updating /404.html"
  aws s3 cp "s3://$SITE_BUCKET/releases/$id/404.html" "s3://$SITE_BUCKET/404.html" \
    --metadata-directive REPLACE --content-type "text/html" \
    --cache-control "public,max-age=0,must-revalidate" --only-show-errors

  log "Pointing $SITE_DOMAIN at release $id (was: $(live_release || echo none))"
  local arn etag
  arn="$(kvs_arn)"
  etag="$(aws cloudfront-keyvaluestore describe-key-value-store --kvs-arn "$arn" --query ETag --output text)"
  aws cloudfront-keyvaluestore put-key --kvs-arn "$arn" --key "$RELEASE_KEY" --value "$id" \
    --if-match "$etag" >/dev/null

  if [[ "${SKIP_INVALIDATION:-0}" != 1 ]]; then
    # Not needed for page content (new release = new cache keys), but clears the
    # cached error page and anything served before the first release existed.
    local dist
    dist="$(distribution_id)"
    [[ -n "$dist" && "$dist" != "None" ]] || die "no CloudFront distribution with alias $SITE_DOMAIN"
    log "Invalidating /* on $dist"
    aws cloudfront create-invalidation --distribution-id "$dist" --paths "/*" \
      --query 'Invalidation.Id' --output text
  fi

  [[ "${SKIP_VERIFY:-0}" == 1 ]] || verify "$id"
}

verify() {
  local id="$1" url="https://$SITE_DOMAIN/"
  log "Waiting for $url to serve release $id"
  for _ in $(seq 1 30); do
    if curl -fsS -H 'Cache-Control: no-cache' "$url" 2>/dev/null \
        | grep -q "name=\"site-release\" content=\"$id\""; then
      echo "live: $id"
      return 0
    fi
    sleep 5
  done
  die "release $id did not appear at $url within 150s"
}

list() {
  local live
  live="$(live_release)"
  aws s3api list-objects-v2 --bucket "$SITE_BUCKET" --prefix "releases/" --delimiter "/" \
    --query 'CommonPrefixes[].Prefix' --output text | tr '\t' '\n' | sed -e 's#^releases/##' -e 's#/$##' \
    | while read -r r; do
        [[ -z "$r" || "$r" == "None" ]] && continue
        if [[ "$r" == "$live" ]]; then echo "* $r (live)"; else echo "  $r"; fi
      done
}

case "${1:-}" in
  publish) shift; publish "$@" ;;
  activate) shift; activate "$@" ;;
  list) list ;;
  *) sed -n '2,17p' "$0" | sed 's/^# \{0,1\}//'; exit 1 ;;
esac
