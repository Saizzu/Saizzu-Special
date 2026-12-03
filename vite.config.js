import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import url from 'url';

function readJsonBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) raw = raw.slice(0, 1024 * 1024);
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

function localApiPlugin() {
  return {
    name: 'local-api-plugin',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const apiRoutes = {
          '/api/urdu-shayari': './api/urdu-shayari.js',
          '/api/sky-gallery': './api/sky-gallery.js',
        };
        const matchedRoute = Object.keys(apiRoutes).find(
          (route) => req.url && (req.url === route || req.url.startsWith(`${route}?`))
        );
        if (matchedRoute) {
          try {
            const parsedUrl = url.parse(req.url, true);
            req.query = parsedUrl.query;
            if (req.method === 'POST' || req.method === 'DELETE' || req.method === 'PUT') {
              req.body = await readJsonBody(req);
            }
            const handlerModule = await server.ssrLoadModule(apiRoutes[matchedRoute]);
            const handler = handlerModule.default || handlerModule;

            res.status = (code) => {
              res.statusCode = code;
              return res;
            };
            res.json = (data) => {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(data));
              return res;
            };

            await handler(req, res);
            return;
          } catch (err) {
            console.error('API Error:', err);
            res.statusCode = 500;
            res.end(JSON.stringify({ error: err.message }));
            return;
          }
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localApiPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  base: './',
  server: {
    port: 5173,
    open: true
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
});
