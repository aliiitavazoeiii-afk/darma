#!/usr/bin/env bash
set -euo pipefail
repo_root=$(git rev-parse --show-toplevel)
cd -- "$repo_root"
rev=$(git rev-parse --verify "${1:?release commit required}^{commit}")
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
git archive "$rev" | tar -x -C "$stage"
cms=darmawear-admin
docker inspect "$cms" >/dev/null
# Deploy the compatible storefront first. It uses defaults until the fields exist.
bash "$stage/deploy/update-storefront.sh" "$rev"
for kind in visual-api visual-app; do
  dest="/directus/extensions/directus-extension-darma-$kind"
  docker exec "$cms" mkdir -p "$dest"
  tar -C "$stage/cms/$kind" -cf - package.json index.js | docker exec -i "$cms" tar -xf - -C "$dest"
done
docker restart "$cms" >/dev/null
ready=false
for _ in $(seq 1 60); do
  if docker exec "$cms" node -e "fetch('http://127.0.0.1:8055/darma-home-preview',{headers:{Authorization:'Bearer '+process.env.ADMIN_TOKEN}}).then(async r=>process.exit(r.ok && (await r.json()).html?.includes('data-edit=') ? 0:1)).catch(()=>process.exit(1))" >/dev/null 2>&1; then
    ready=true
    break
  fi
  sleep 2
done
if [[ $ready != true ]]; then echo 'Studio preview failed to start. Check docker logs darmawear-admin --tail 60'; exit 1; fi
docker exec -i "$cms" node --input-type=module - < "$stage/cms/install-home-fields.mjs"
echo "DARMA_HOME_STUDIO_READY $rev"
