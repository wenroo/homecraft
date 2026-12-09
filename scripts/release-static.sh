#!/bin/sh
set -eu

cd "$(git rev-parse --show-toplevel)"
source_revision=$(git rev-parse --short HEAD)
remote=$(git remote get-url origin)
npm run build

checkout=$(mktemp -d)
trap 'rm -rf -- "$checkout"' EXIT
git clone --branch deploy --single-branch "$remote" "$checkout"

# 临时检出的 deploy 分支只保留本次构建的文件。
git -C "$checkout" rm -qr --ignore-unmatch -- assets
cp -R dist/assets dist/index.html dist/1_1_3d.html dist/construction-files.php "$checkout/"
cp scripts/install-static.sh "$checkout/publish.sh"
git -C "$checkout" add -- assets index.html 1_1_3d.html construction-files.php publish.sh
if git -C "$checkout" diff --cached --quiet; then
  printf '%s\n' 'deploy 分支已经包含当前构建。'
  exit 0
fi
git -C "$checkout" commit -m "Publish Homecraft from $source_revision"
git -C "$checkout" push origin deploy
