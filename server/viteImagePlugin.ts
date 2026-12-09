import type { IncomingMessage, ServerResponse } from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { Plugin } from 'vite';
import {
  deleteStoredImage,
  IMAGE_CONFIG,
  ImageProcessingError,
  processImageBuffer,
  processImageFromUrl,
} from './imageService';

// Simple sliding-window rate limiter per IP (60 requests / minute)
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 60;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(req: IncomingMessage): boolean {
  const ip =
    (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    req.socket.remoteAddress ||
    'unknown';
  const now = Date.now();
  const timestamps = (rateBuckets.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateBuckets.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateBuckets.set(ip, timestamps);
  return false;
}

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readRequestBody(req: IncomingMessage, maxBytes: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    let settled = false;

    req.on('data', (chunk: Buffer) => {
      if (settled) return;
      total += chunk.length;
      if (total > maxBytes) {
        settled = true;
        reject(
          new ImageProcessingError(
            `ขนาดไฟล์เกินกำหนด (สูงสุด ${Math.round(IMAGE_CONFIG.maxUploadBytes / (1024 * 1024))} MB)`,
            413,
            'FILE_TOO_LARGE'
          )
        );
        req.resume();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (!settled) {
        settled = true;
        resolve(Buffer.concat(chunks));
      }
    });

    req.on('error', (err) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
    });
  });
}

function handleApiMiddleware() {
  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const urlPath = (req.url || '').split('?')[0];

    // Serve /uploads/*.webp with explicit Content-Type: image/webp
    if (req.method === 'GET' && urlPath.startsWith('/uploads/')) {
      const filename = path.basename(urlPath);
      if (!/^[0-9a-f-]+(?:_thumb)?\.webp$/i.test(filename)) {
        res.statusCode = 400;
        res.end('Invalid filename');
        return;
      }
      const filePath = path.join(IMAGE_CONFIG.uploadsDir, filename);
      try {
        const data = await fs.readFile(filePath);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'image/webp');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        res.end(data);
        return;
      } catch {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }
    }

    if (!urlPath.startsWith('/api/images/')) {
      next();
      return;
    }

    if (isRateLimited(req)) {
      sendJson(res, 429, {
        error: 'มีการส่งคำขอมากเกินไป กรุณารอสักครู่แล้วลองใหม่',
        code: 'RATE_LIMITED',
      });
      return;
    }

    try {
      // POST /api/images/upload — raw binary image body
      if (req.method === 'POST' && urlPath === '/api/images/upload') {
        const buffer = await readRequestBody(req, IMAGE_CONFIG.maxUploadBytes + 1024);
        const result = await processImageBuffer(buffer);
        sendJson(res, 200, { ok: true, image: result });
        return;
      }

      // POST /api/images/from-url — JSON { url: string }
      if (req.method === 'POST' && urlPath === '/api/images/from-url') {
        const rawBody = await readRequestBody(req, 64 * 1024);
        let parsed: { url?: string };
        try {
          parsed = JSON.parse(rawBody.toString('utf-8'));
        } catch {
          throw new ImageProcessingError('ข้อมูล JSON ไม่ถูกต้อง', 400, 'INVALID_JSON');
        }
        if (!parsed.url || typeof parsed.url !== 'string') {
          throw new ImageProcessingError('กรุณาระบุ URL รูปภาพ', 400, 'MISSING_URL');
        }
        const result = await processImageFromUrl(parsed.url);
        sendJson(res, 200, { ok: true, image: result });
        return;
      }

      // POST /api/images/delete — JSON { url: string }
      if (
        (req.method === 'POST' || req.method === 'DELETE') &&
        urlPath === '/api/images/delete'
      ) {
        const rawBody = await readRequestBody(req, 16 * 1024);
        let parsed: { url?: string };
        try {
          parsed = JSON.parse(rawBody.toString('utf-8'));
        } catch {
          throw new ImageProcessingError('ข้อมูล JSON ไม่ถูกต้อง', 400, 'INVALID_JSON');
        }
        const deleted = parsed.url ? await deleteStoredImage(parsed.url) : false;
        sendJson(res, 200, { ok: true, deleted });
        return;
      }

      sendJson(res, 404, { error: 'ไม่พบ endpoint ที่ต้องการ', code: 'NOT_FOUND' });
    } catch (error) {
      if (error instanceof ImageProcessingError) {
        sendJson(res, error.statusCode, { error: error.message, code: error.code });
        return;
      }
      console.error('[ImageService] Unexpected error:', error);
      sendJson(res, 500, {
        error: 'เกิดข้อผิดพลาดภายในระบบประมวลผลรูปภาพ',
        code: 'INTERNAL_ERROR',
      });
    }
  };
}

export function viteImageProcessingPlugin(): Plugin {
  return {
    name: 'thai-mp-image-webp-pipeline',
    configureServer(server) {
      server.middlewares.use(handleApiMiddleware());
    },
    configurePreviewServer(server) {
      server.middlewares.use(handleApiMiddleware());
    },
  };
}
