#!/usr/bin/env bash
# Run from the existing darmawear-store checkout with the fetched release SHA.
set -euo pipefail
rev=$(git rev-parse --verify "${1:?Supply the release commit}^{commit}")
project=darmawear-store
compose=(docker compose -p "$project" -f deploy/compose.fresh.yml)
current=$("${compose[@]}" ps -q web)
test -n "$current" || { echo "Existing storefront service was not found."; exit 1; }
previous=$(docker inspect --format '{{.Image}}' "$current")
tag="darmawear-release:${rev}"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git archive "$rev" | tar -x -C "$tmp"
docker build -f "$tmp/deploy/Dockerfile" -t "$tag" "$tmp"
apply_image() {
  printf 'services:\n  web:\n    image: %s\n' "$1" > "$tmp/web.yml"
  "${compose[@]}" -f "$tmp/web.yml" up -d --no-deps --no-build --wait --wait-timeout 120 web
}
backup="darmawear-previous:${previous#sha256:}"
docker tag "$previous" "$backup"
if ! apply_image "$tag"; then
  echo "Storefront health check failed. Restoring the previous image."
  apply_image "$backup"
  exit 1
fi
echo "DARMA_STOREFRONT_READY $rev"
