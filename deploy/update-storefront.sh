#!/usr/bin/env bash
# Run from the existing darmawear-store checkout with the fetched release SHA.
set -euo pipefail
repo_root=$(git rev-parse --show-toplevel)
cd -- "$repo_root"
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
# The installed storefront includes the exact Node runtime and build dependencies.
# Build from its immutable image ID, even if the original registry is unavailable.
backup="darmawear-previous:${previous#sha256:}"
docker tag "$previous" "$backup"
docker build --builder default --pull=false --network=none \
  --build-arg "INSTALLED_IMAGE=$backup" -t "$tag" -f - "$tmp" <<'DOCKERFILE'
ARG INSTALLED_IMAGE
FROM ${INSTALLED_IMAGE} AS build
USER root
WORKDIR /build
COPY . .
RUN node -e 'const a=require("/app/package.json"),b=require("./package.json");require("node:assert/strict").deepEqual([a.dependencies,a.devDependencies,a.engines],[b.dependencies,b.devDependencies,b.engines],"Installed dependencies differ from this release")'
RUN cp -a /app/node_modules ./node_modules
ENV NEXT_PUBLIC_SITE_LIVE=false NEXT_TELEMETRY_DISABLED=1
RUN npm run seo:static && npm run typecheck && npm run build && npm run seo:smoke

FROM ${INSTALLED_IMAGE}
USER root
WORKDIR /app
RUN rm -rf .next public
COPY --chown=node:node --from=build /build/.next ./.next
COPY --chown=node:node --from=build /build/public ./public
COPY --chown=node:node --from=build /build/package.json /build/next.config.ts ./
USER node
DOCKERFILE
apply_image() {
  printf 'services:\n  web:\n    image: %s\n' "$1" > "$tmp/web.yml"
  "${compose[@]}" -f "$tmp/web.yml" up -d --no-deps --no-build --pull never --wait --wait-timeout 120 web
}
if ! apply_image "$tag"; then
  echo "Storefront health check failed. Restoring the previous image."
  apply_image "$backup"
  exit 1
fi
echo "DARMA_STOREFRONT_READY $rev"
