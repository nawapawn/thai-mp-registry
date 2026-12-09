import type { Member } from '../types/member';

export type ImageUploadStatus =
  | 'Waiting'
  | 'Uploading'
  | 'Validating'
  | 'Converting'
  | 'Saving'
  | 'Completed'
  | 'Error';

export const IMAGE_STATUS_LABELS: Record<ImageUploadStatus, string> = {
  Waiting: 'รออัปโหลด',
  Uploading: 'กำลังอัปโหลด...',
  Validating: 'กำลังตรวจสอบไฟล์...',
  Converting: 'กำลังแปลงเป็น WebP...',
  Saving: 'กำลังจัดเก็บไฟล์...',
  Completed: 'แปลงเป็น WebP สำเร็จ',
  Error: 'เกิดข้อผิดพลาด',
};

export interface ProcessedImageAsset {
  url: string;
  thumbnailUrl?: string;
  filename: string;
  format: 'webp';
  mimeType: 'image/webp';
  width: number;
  height: number;
  size: number;
  originalSize: number;
  hasAlpha: boolean;
  deduplicated?: boolean;
}

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

const ACCEPTED_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'avif']);

export function isProcessedWebPUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    /^\/uploads\/[0-9a-f-]+\.webp$/i.test(trimmed) ||
    trimmed.startsWith('data:image/webp;base64,')
  );
}

function validateFileClientSide(file: File): void {
  if (!file || file.size === 0) {
    throw new Error('ไม่พบข้อมูลไฟล์รูปภาพ');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('ขนาดไฟล์เกินกำหนด (สูงสุด 10 MB)');
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const hasImageMime = file.type.startsWith('image/');
  if (!hasImageMime && !ACCEPTED_EXTENSIONS.has(ext)) {
    throw new Error('ไม่รองรับไฟล์ประเภทนี้ รองรับเฉพาะ JPG, JPEG, PNG, WebP, HEIC และ AVIF');
  }
}

/**
 * Fallback client-side Canvas -> WebP converter (only used if server API is unavailable).
 */
async function convertFileClientFallback(file: File): Promise<ProcessedImageAsset> {
  const bitmap = await createImageBitmap(file);
  const maxDim = 512;
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const targetW = Math.max(1, Math.round(bitmap.width * scale));
  const targetH = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('เบราว์เซอร์ไม่รองรับการแปลงรูปภาพเป็น WebP');
  }
  ctx.drawImage(bitmap, 0, 0, targetW, targetH);
  bitmap.close();

  const dataUrl = canvas.toDataURL('image/webp', 0.82);
  if (!dataUrl.startsWith('data:image/webp')) {
    throw new Error('เบราว์เซอร์ไม่รองรับการบันทึกไฟล์ WebP');
  }

  return {
    url: dataUrl,
    filename: `${crypto.randomUUID()}.webp`,
    format: 'webp',
    mimeType: 'image/webp',
    width: targetW,
    height: targetH,
    size: Math.round((dataUrl.length * 3) / 4),
    originalSize: file.size,
    hasAlpha: true,
  };
}

/**
 * Upload a local image file and automatically convert it to WebP on the server.
 */
export async function uploadImageToWebP(
  file: File,
  onStatus?: (status: ImageUploadStatus) => void
): Promise<ProcessedImageAsset> {
  onStatus?.('Validating');
  validateFileClientSide(file);

  onStatus?.('Uploading');
  const arrayBuffer = await file.arrayBuffer();

  try {
    onStatus?.('Converting');
    const response = await fetch('/api/images/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-Original-Filename': encodeURIComponent(file.name),
      },
      body: arrayBuffer,
    });

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      // Static hosting without API middleware -> use client fallback
      onStatus?.('Saving');
      const fallback = await convertFileClientFallback(file);
      onStatus?.('Completed');
      return fallback;
    }

    const payload = await response.json();
    if (!response.ok || !payload.ok) {
      throw new Error(payload.error || 'ไม่สามารถแปลงรูปภาพเป็น WebP ได้');
    }

    onStatus?.('Saving');
    onStatus?.('Completed');
    return payload.image as ProcessedImageAsset;
  } catch (error) {
    if (error instanceof TypeError && error.message.toLowerCase().includes('fetch')) {
      // Network/dev server unavailable -> fallback
      const fallback = await convertFileClientFallback(file);
      onStatus?.('Completed');
      return fallback;
    }
    onStatus?.('Error');
    throw error;
  }
}

/**
 * Download an external image URL on the server (SSRF-protected) and convert it to WebP.
 */
export async function importImageUrlToWebP(
  rawUrl: string,
  onStatus?: (status: ImageUploadStatus) => void
): Promise<ProcessedImageAsset> {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error('กรุณากรอก URL รูปภาพ');
  }

  // Already a processed local WebP asset
  if (isProcessedWebPUrl(trimmed)) {
    onStatus?.('Completed');
    return {
      url: trimmed,
      filename: trimmed.split('/').pop() || 'image.webp',
      format: 'webp',
      mimeType: 'image/webp',
      width: 512,
      height: 512,
      size: 0,
      originalSize: 0,
      hasAlpha: false,
      deduplicated: true,
    };
  }

  onStatus?.('Validating');
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    onStatus?.('Error');
    throw new Error('รูปแบบ URL ไม่ถูกต้อง');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    onStatus?.('Error');
    throw new Error('รองรับเฉพาะลิงก์ HTTP และ HTTPS เท่านั้น');
  }

  onStatus?.('Uploading');
  try {
    onStatus?.('Converting');
    const response = await fetch('/api/images/from-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: trimmed }),
    });

    const payload = await response.json().catch(() => null);
    if (!response.ok || !payload?.ok) {
      throw new Error(
        payload?.error || 'ไม่สามารถดาวน์โหลดหรือแปลงรูปภาพจาก URL ได้ กรุณาลองใหม่อีกครั้ง'
      );
    }

    onStatus?.('Saving');
    onStatus?.('Completed');
    return payload.image as ProcessedImageAsset;
  } catch (error) {
    onStatus?.('Error');
    throw error instanceof Error
      ? error
      : new Error('ไม่สามารถดาวน์โหลดรูปภาพจาก URL ได้');
  }
}

/**
 * Safely delete a stored WebP image only if no other member record references it.
 */
export async function deleteImageIfUnused(
  imageUrl: string | undefined,
  allMembers: Member[],
  excludeMemberId?: number
): Promise<void> {
  if (!imageUrl || !imageUrl.startsWith('/uploads/')) return;

  const isStillReferenced = allMembers.some(
    (m) =>
      m.id !== excludeMemberId &&
      (m.photo1 === imageUrl || m.photo2 === imageUrl)
  );

  if (isStillReferenced) return;

  try {
    await fetch('/api/images/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: imageUrl }),
    });
  } catch {
    // Non-fatal cleanup error
  }
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
