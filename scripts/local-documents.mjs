import { randomBytes } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { lstat, readFile } from 'node:fs/promises';
import { join, posix } from 'node:path';

const types = {
  json: 'application/json',
  html: 'text/html; charset=utf-8',
  pdf: 'application/pdf',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

export function localDocuments(directory) {
  const sessions = new Set();
  function mount(server) {
    server.middlewares.use((req, res, next) => {
      let path;
      try {
        path = decodeURIComponent(req.url.split('?')[0]);
      } catch {
        res.statusCode = 400;
        return res.end();
      }
      // 拦住指向原资料目录的直接文件请求，包括编码后的目录分隔符。
      path = posix.normalize(path.replaceAll('\\', '/'));
      const within = (root) => path === root || path.startsWith(root + '/');
      if (within('/documents') || within('/@fs' + directory)) {
        res.statusCode = 403;
        return res.end();
      }
      next();
    });
    server.middlewares.use('/construction-files.php', async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const send = (status) => { res.statusCode = status; res.end(); };
      res.setHeader('Cache-Control', 'private, no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');

      try {
        if (req.method === 'POST') {
          let body = '';
          for await (const chunk of req) {
            body += chunk;
            if (body.length > 1024) return send(413);
          }
          const fields = new URLSearchParams(body);
          const cookies = req.headers.cookie?.split('; ') ?? [];
          const previous = cookies.find((cookie) => cookie.startsWith('homecraft_local_documents='));
          if (fields.get('lock') === '1') {
            sessions.delete(previous);
            res.setHeader('Set-Cookie', 'homecraft_local_documents=; Path=/construction-files.php; Max-Age=0; HttpOnly; SameSite=Strict');
            return send(204);
          }
          const pin = (await readFile(join(directory, '.pin'), 'utf8')).trim();
          if (!pin || fields.get('pin') !== pin) return send(401);
          sessions.delete(previous);
          const session = `homecraft_local_documents=${randomBytes(32).toString('hex')}`;
          sessions.add(session);
          res.setHeader('Set-Cookie', `${session}; Path=/construction-files.php; HttpOnly; SameSite=Strict`);
          return send(204);
        }

        if (!req.headers.cookie?.split('; ').some((cookie) => sessions.has(cookie))) return send(401);
        const file = url.searchParams.get('file') ?? 'index.json';
        const type = types[file.split('.').pop()];
        if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(file) || typeof type !== 'string') return send(404);
        const path = join(directory, file);
        const stat = await lstat(path).catch(() => null);
        if (!stat?.isFile()) return send(404);
        res.setHeader('Content-Type', type);
        if (type === types.html) {
          const html = (await readFile(path, 'utf8')).replace(/href="([a-zA-Z0-9][a-zA-Z0-9._-]*\.(?:xlsx|pdf|html))"/g, 'href="?file=$1"');
          res.setHeader('Content-Length', Buffer.byteLength(html));
          return res.end(req.method === 'HEAD' ? undefined : html);
        }
        res.setHeader('Content-Length', stat.size);
        if (req.method === 'HEAD') return send(200);
        createReadStream(path).on('error', () => res.destroy()).pipe(res);
      } catch {
        send(503);
      }
    });
  }

  return { name: 'homecraft-local-documents', configureServer: mount, configurePreviewServer: mount };
}
