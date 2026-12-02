import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));

function createApiMiddleware(dataRoot: string): Connect.NextHandleFunction {
  return async (req: IncomingMessage, res: ServerResponse, next: Connect.NextFunction) => {
    const cleanUrl = (req.url || '').split('?')[0];
    if (!cleanUrl.endsWith('.php') && !cleanUrl.includes('/api/')) return next();

    const readBody = (): Promise<string> =>
      new Promise((resolve) => {
        let data = '';
        req.on('data', (chunk) => {
          data += chunk;
        });
        req.on('end', () => resolve(data));
      });

    if ((cleanUrl.endsWith('/send.php') || cleanUrl.endsWith('/api/send-lead.php')) && req.method === 'POST') {
      const raw = await readBody();
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      try {
        const payload = JSON.parse(raw || '{}');
        const leadsFile = path.resolve(ROOT_DIR, 'scripts/dev-leads.jsonl');
        await fs.mkdir(path.dirname(leadsFile), { recursive: true });
        await fs.appendFile(
          leadsFile,
          JSON.stringify({ ...payload, receivedAt: new Date().toISOString() }) + '\n',
          'utf8'
        );
        res.end(JSON.stringify({ ok: true }));
      } catch {
        res.statusCode = 400;
        res.end(JSON.stringify({ ok: false, error: 'Некорректные данные заявки' }));
      }
      return;
    }

    if (cleanUrl.endsWith('/config.php') || cleanUrl.endsWith('/api/catalog.php')) {
      const catalogPath = path.resolve(dataRoot, 'data/catalog.json');
      res.setHeader('Content-Type', 'application/json; charset=utf-8');

      if (req.method === 'GET') {
        try {
          const content = await fs.readFile(catalogPath, 'utf8');
          res.end(content);
        } catch {
          res.statusCode = 404;
          res.end(JSON.stringify({ ok: false, error: 'Каталог не найден' }));
        }
        return;
      }

      if (req.method === 'POST') {
        const contentType = String(req.headers['content-type'] || '');
        if (contentType.includes('multipart/form-data')) {
          res.statusCode = 404;
          res.end(JSON.stringify({ ok: false, error: 'Local dev inline image fallback' }));
          return;
        }
        const raw = await readBody();
        try {
          const body = JSON.parse(raw || '{}');
          const expectedHash =
            process.env.ADMIN_PIN_HASH ||
            '187dfe7b6de8faf5f9866e54d50fbce636617330149ce59e069684c57a46577d';
          const incomingHash = crypto
            .createHash('sha256')
            .update(`polikarbonat-bel-admin-salt-v1::${String(body.pin ?? '').trim()}`)
            .digest('hex');
          if (incomingHash !== expectedHash) {
            res.statusCode = 401;
            res.end(JSON.stringify({ ok: false, error: 'Неверный пароль' }));
            return;
          }
          await fs.mkdir(path.dirname(catalogPath), { recursive: true });
          await fs.writeFile(catalogPath, JSON.stringify(body.catalog, null, 2), 'utf8');
          res.end(JSON.stringify({ ok: true }));
        } catch {
          res.statusCode = 400;
          res.end(JSON.stringify({ ok: false, error: 'Ошибка сохранения' }));
        }
        return;
      }
    }

    return next();
  };
}

function localApiPlugin(): Plugin {
  return {
    name: 'polikarbonat-local-api',
    configureServer(server) {
      server.middlewares.use(createApiMiddleware(path.resolve(ROOT_DIR, 'public')));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createApiMiddleware(path.resolve(ROOT_DIR, 'dist')));
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss(), localApiPlugin()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
