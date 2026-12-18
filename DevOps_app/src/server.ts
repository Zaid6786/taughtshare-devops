import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express, { Request, Response } from 'express';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

function readDotEnv(filePath: string): Record<string, string> {
  if (!existsSync(filePath)) {
    return {};
  }
  const result: Record<string, string> = {};
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) {
      continue;
    }
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) {
      continue;
    }
    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }
  return result;
}

function resolveRuntimeApiConfig(): { apiBaseUrl: string; backendOrigin: string } {
  const cwdEnv = {
    ...readDotEnv(resolve(process.cwd(), '.env')),
    ...readDotEnv(resolve(process.cwd(), '.env.local')),
  };

  const rawApiPath = (
    process.env['VITE_API_PATH'] ??
    cwdEnv['VITE_API_PATH'] ??
    process.env['API_BASE_URL'] ??
    ''
  )
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .replace(/\/+$/, '');

  const backendOrigin = (
    process.env['BACKEND_URL'] ??
    cwdEnv['BACKEND_URL'] ??
    'http://localhost:8080'
  )
    .trim()
    .replace(/\/+$/, '');

  if (!rawApiPath) {
    return { apiBaseUrl: '/api', backendOrigin };
  }

  const normalizedApiBaseUrl = rawApiPath.endsWith('/api') ? rawApiPath : `${rawApiPath}/api`;
  return { apiBaseUrl: normalizedApiBaseUrl, backendOrigin };
}

/**
 * Expose runtime frontend configuration for Angular without rebuilding the bundle.
 */
app.get('/env.js', (_req: Request, res: Response) => {
  const { apiBaseUrl } = resolveRuntimeApiConfig();
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.send(`window.__THOUGHTSHARE_ENV__ = ${JSON.stringify({ apiBaseUrl })};`);
});

/**
 * Proxy /api requests to the backend service when using same-origin /api mode.
 */
app.use('/api', async (req: Request, res: Response) => {
  const { backendOrigin } = resolveRuntimeApiConfig();
  const targetUrl = `${backendOrigin}${req.originalUrl}`;

  try {
    const chunks: Buffer[] = [];
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      for await (const chunk of req) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
    }

    const headers = new Headers();
    const contentType = req.headers['content-type'];
    if (contentType) {
      headers.set('content-type', Array.isArray(contentType) ? contentType[0] : contentType);
    }
    const accept = req.headers['accept'];
    if (accept) {
      headers.set('accept', Array.isArray(accept) ? accept[0] : accept);
    }

    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: chunks.length > 0 ? Buffer.concat(chunks) : undefined,
    });

    res.status(upstream.status);
    upstream.headers.forEach((value, key) => {
      const lower = key.toLowerCase();
      if (lower !== 'transfer-encoding' && lower !== 'content-encoding' && lower !== 'connection') {
        res.setHeader(key, value);
      }
    });

    const payload = Buffer.from(await upstream.arrayBuffer());
    res.send(payload);
  } catch (error) {
    console.error(`API proxy error forwarding to ${targetUrl}:`, error);
    res.status(502).json({ message: 'Unable to reach backend service.' });
  }
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = Number(process.env['PORT'] || 4000);
  app.listen(port, '0.0.0.0', (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://0.0.0.0:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
