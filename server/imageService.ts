import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import {
  assertSafePublicUrl,
  detectImageSignature,
  ImageProcessingError,
} from './imageSecurity';

export { assertSafePublicUrl, detectImageSignature, ImageProcessingError };

export const IMAGE_CONFIG = {
  format: 'webp' as const,
  quality: 82,
  effort: 5,
  profileMaxSize: 512,
  thumbnailMaxSize: 256,
  maxUploadBytes: 10 * 1024 * 1024,
  maxInputPixels: 40_000_000,
  fetchTimeoutMs: 15_000,
  maxRedirects: 3,
  uploadsDir: path.resolve(process.cwd(), 'public', 'uploads'),
};

export interface ProcessedImageResult {
  url: string;
  thumbnailUrl: string;
  filename: string;
  thumbnailFilename: string;
  format: 'webp';
  mimeType: 'image/webp';
  width: number;
  height: number;
  size: number;
  originalSize: number;
  hasAlpha: boolean;
  deduplicated?: boolean;
}

const dedupIndex = new Map<string, ProcessedImageResult>();

export async function processImageBuffer(inputBuffer: Buffer): Promise<ProcessedImageResult> {
  if (!inputBuffer?.length) {
    throw new ImageProcessingError('ไม่พบข้อมูลไฟล์รูปภาพ', 400, 'EMPTY_FILE');
  }
  if (inputBuffer.length > IMAGE_CONFIG.maxUploadBytes) {
    throw new ImageProcessingError('ขนาดไฟล์เกินกำหนด (สูงสุด 10 MB)', 413, 'FILE_TOO_LARGE');
  }
  if (!detectImageSignature(inputBuffer)) {
    throw new ImageProcessingError(
      'ไม่รองรับไฟล์ประเภทนี้ รองรับเฉพาะ JPG, JPEG, PNG, WebP, HEIC และ AVIF',
      415,
      'UNSUPPORTED_FORMAT'
    );
  }

  const contentHash = crypto.createHash('sha256').update(inputBuffer).digest('hex');
  const existing = dedupIndex.get(contentHash);
  if (existing) {
    try {
      await fs.access(path.join(IMAGE_CONFIG.uploadsDir, existing.filename));
      return { ...existing, deduplicated: true };
    } catch {
      dedupIndex.delete(contentHash);
    }
  }

  try {
    const metadata = await sharp(inputBuffer, { limitInputPixels: IMAGE_CONFIG.maxInputPixels }).metadata();
    if (!metadata.width || !metadata.height) {
      throw new ImageProcessingError('ไฟล์รูปภาพเสียหายหรือไม่สามารถอ่านขนาดได้', 400, 'CORRUPTED_IMAGE');
    }

    const webpOptions = { quality: IMAGE_CONFIG.quality, effort: IMAGE_CONFIG.effort, alphaQuality: 90 };
    const { data: profileBuffer, info } = await sharp(inputBuffer, {
      limitInputPixels: IMAGE_CONFIG.maxInputPixels,
    })
      .rotate()
      .resize({ width: IMAGE_CONFIG.profileMaxSize, height: IMAGE_CONFIG.profileMaxSize, fit: 'inside', withoutEnlargement: true })
      .webp(webpOptions)
      .toBuffer({ resolveWithObject: true });

    const thumbBuffer = await sharp(inputBuffer, { limitInputPixels: IMAGE_CONFIG.maxInputPixels })
      .rotate()
      .resize({ width: IMAGE_CONFIG.thumbnailMaxSize, height: IMAGE_CONFIG.thumbnailMaxSize, fit: 'inside', withoutEnlargement: true })
      .webp(webpOptions)
      .toBuffer();

    await fs.mkdir(IMAGE_CONFIG.uploadsDir, { recursive: true });
    const uuid = crypto.randomUUID();
    const filename = `${uuid}.webp`;
    const thumbnailFilename = `${uuid}_thumb.webp`;

    await Promise.all([
      fs.writeFile(path.join(IMAGE_CONFIG.uploadsDir, filename), profileBuffer),
      fs.writeFile(path.join(IMAGE_CONFIG.uploadsDir, thumbnailFilename), thumbBuffer),
    ]);

    const result: ProcessedImageResult = {
      url: `/uploads/${filename}`,
      thumbnailUrl: `/uploads/${thumbnailFilename}`,
      filename,
      thumbnailFilename,
      format: 'webp',
      mimeType: 'image/webp',
      width: info.width,
      height: info.height,
      size: profileBuffer.length,
      originalSize: inputBuffer.length,
      hasAlpha: Boolean(metadata.hasAlpha),
    };

    dedupIndex.set(contentHash, result);
    return result;
  } catch (error) {
    if (error instanceof ImageProcessingError) throw error;
    throw new ImageProcessingError('ไม่สามารถแปลงไฟล์รูปภาพเป็น WebP ได้', 422, 'CONVERSION_FAILED');
  }
}

export async function processImageFromUrl(rawUrl: string): Promise<ProcessedImageResult> {
  let currentUrl = await assertSafePublicUrl(rawUrl);

  for (let i = 0; i <= IMAGE_CONFIG.maxRedirects; i++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), IMAGE_CONFIG.fetchTimeoutMs);
    try {
      const res = await fetch(currentUrl.toString(), {
        redirect: 'manual',
        signal: controller.signal,
        headers: { Accept: 'image/*', 'User-Agent': 'ThaiParliamentRegistry-ImageService/1.0' },
      });

      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location');
        if (!loc) throw new ImageProcessingError('ลิงก์เปลี่ยนเส้นทางไม่สมบูรณ์', 400, 'INVALID_REDIRECT');
        currentUrl = await assertSafePublicUrl(new URL(loc, currentUrl).toString());
        continue;
      }
      if (!res.ok) {
        throw new ImageProcessingError(`ไม่สามารถดาวน์โหลดรูปภาพได้ (HTTP ${res.status})`, 400, 'URL_FETCH_FAILED');
      }
      if (Number(res.headers.get('content-length') || 0) > IMAGE_CONFIG.maxUploadBytes) {
        throw new ImageProcessingError('ขนาดไฟล์รูปภาพจาก URL เกินกำหนด (สูงสุด 10 MB)', 413, 'FILE_TOO_LARGE');
      }
      if (!res.body) throw new ImageProcessingError('ไม่พบข้อมูลรูปภาพจาก URL', 400, 'EMPTY_RESPONSE');

      const chunks: Buffer[] = [];
      let total = 0;
      const reader = res.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > IMAGE_CONFIG.maxUploadBytes) {
          await reader.cancel();
          throw new ImageProcessingError('ขนาดไฟล์รูปภาพจาก URL เกินกำหนด (สูงสุด 10 MB)', 413, 'FILE_TOO_LARGE');
        }
        chunks.push(Buffer.from(value));
      }
      return await processImageBuffer(Buffer.concat(chunks));
    } catch (error) {
      if (error instanceof ImageProcessingError) throw error;
      if ((error as Error)?.name === 'AbortError') {
        throw new ImageProcessingError('หมดเวลาในการดาวน์โหลดรูปภาพจาก URL', 504, 'FETCH_TIMEOUT');
      }
      throw new ImageProcessingError('ไม่สามารถดาวน์โหลดรูปภาพจาก URL ได้', 400, 'URL_FETCH_ERROR');
    } finally {
      clearTimeout(timer);
    }
  }
  throw new ImageProcessingError('URL มีการเปลี่ยนเส้นทางมากเกินไป', 400, 'TOO_MANY_REDIRECTS');
}

export async function deleteStoredImage(imageUrl: string): Promise<boolean> {
  if (!imageUrl?.startsWith('/uploads/')) return false;
  const filename = imageUrl.slice('/uploads/'.length);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/i.test(filename)) {
    throw new ImageProcessingError('ชื่อไฟล์ไม่ถูกต้อง', 400, 'INVALID_FILENAME');
  }

  for (const [hash, entry] of dedupIndex.entries()) {
    if (entry.filename === filename) dedupIndex.delete(hash);
  }

  let deleted = false;
  for (const name of [filename, filename.replace(/\.webp$/i, '_thumb.webp')]) {
    try {
      await fs.unlink(path.join(IMAGE_CONFIG.uploadsDir, name));
      deleted = true;
    } catch {
      // Ignore ENOENT
    }
  }
  return deleted;
}
