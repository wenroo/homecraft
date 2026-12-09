#!/bin/sh
set -eu

if [ "$#" -ne 1 ]; then
  printf '%s\n' '用法：sh publish.sh /网站目录/homecraft' >&2
  exit 1
fi

source_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
target=$1
test -f "$source_dir/index.html"
test -f "$source_dir/1_1_3d.html"
test -f "$source_dir/construction-files.php"
test -d "$source_dir/assets"

if [ -e "$target/index.php" ]; then
  printf '%s\n' '请指定 Drupal 公开目录下的 homecraft 子目录。' >&2
  exit 1
fi
if [ -e "$target/documents" ]; then
  printf '%s\n' '请先把原施工资料移出网站公开目录，操作见 README 的施工资料部分。' >&2
  exit 1
fi

mkdir -p "$target/assets"
staging=$(mktemp -d "$target/.homecraft-XXXXXX")
trap 'rm -rf -- "$staging"' EXIT

# 入口文件最后更新。保留已打开的页面可能还会请求的旧资源。
find "$source_dir/assets" -type f -exec sh -eu -c '
  prefix=$1
  target=$2
  staging=$3
  shift 3
  for file do
    relative=${file#"$prefix"/}
    destination=$target/assets/$relative
    mkdir -p "$(dirname -- "$destination")"
    cp -- "$file" "$staging/asset"
    mv -f -- "$staging/asset" "$destination"
  done
' sh "$source_dir/assets" "$target" "$staging" {} +

for page in construction-files.php 1_1_3d.html index.html; do
  cp -- "$source_dir/$page" "$staging/$page"
  mv -f -- "$staging/$page" "$target/$page"
done
printf '已发布到 %s\n' "$target"
