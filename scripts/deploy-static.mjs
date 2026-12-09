import { access, copyFile, mkdir, mkdtemp, readdir, rename, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const [, , outputDirectory] = process.argv;
if (!outputDirectory) {
  console.error('用法：npm run deploy -- /网站目录/homecraft');
  process.exit(1);
}

const target = resolve(outputDirectory);
const build = fileURLToPath(new URL('../dist/', import.meta.url));
const entryFiles = ['construction-files.php', '1_1_3d.html', 'index.html'];

const containsDrupal = await access(join(target, 'index.php')).then(() => true, (error) => {
  if (error.code === 'ENOENT') return false;
  throw error;
});
if (containsDrupal) throw new Error('请指定 Drupal 公开目录下的 homecraft 子目录。');
const hasPublicDocuments = await access(join(target, 'documents')).then(() => true, (error) => {
  if (error.code === 'ENOENT') return false;
  throw error;
});
if (hasPublicDocuments) throw new Error('请先把原施工资料移出网站公开目录，操作见 README 的施工资料部分。');

const assets = await readdir(join(build, 'assets'), { recursive: true, withFileTypes: true });
await Promise.all(entryFiles.map((name) => access(join(build, name))));
await mkdir(target, { recursive: true });
const staged = await mkdtemp(join(target, '.homecraft-'));

try {
  // 先发布带内容哈希的资源，再切换入口；保留旧资源供已打开的页面加载场景。
  for (const entry of assets) {
    if (!entry.isFile()) continue;
    const directory = entry.parentPath.slice(build.length);
    const destination = join(target, directory);
    await mkdir(destination, { recursive: true });
    await copyFile(join(entry.parentPath, entry.name), join(staged, entry.name));
    await rename(join(staged, entry.name), join(destination, entry.name));
  }

  for (const name of entryFiles) {
    await copyFile(join(build, name), join(staged, name));
    await rename(join(staged, name), join(target, name));
  }
} finally {
  await rm(staged, { recursive: true, force: true });
}
console.log(`已发布到 ${target}`);
