import dns from 'node:dns/promises';
import net from 'node:net';

export class ImageProcessingError extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, statusCode = 400, code = 'IMAGE_PROCESSING_ERROR') {
    super(message);
    this.name = 'ImageProcessingError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

/**
 * Validate file signature (magic bytes) rather than trusting client MIME types.
 */
export function detectImageSignature(buffer: Buffer): string | null {
  if (!buffer || buffer.length < 12) return null;

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpeg';

  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png';
  }

  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }

  if (buffer.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buffer.subarray(8, 12).toString('ascii').toLowerCase();
    if (['heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1'].includes(brand)) return 'heif';
    if (['avif', 'avis'].includes(brand)) return 'avif';
  }

  return null;
}

function isPrivateIPv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) return true;
  const [a, b] = parts;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
  );
}

function isPrivateIP(ip: string): boolean {
  const version = net.isIP(ip);
  if (version === 4) return isPrivateIPv4(ip);
  if (version === 6) {
    const lower = ip.toLowerCase();
    if (lower === '::1' || lower === '::') return true;
    if (lower.startsWith('fc') || lower.startsWith('fd')) return true;
    if (/^fe[89ab]/.test(lower)) return true;
    if (lower.startsWith('::ffff:')) {
      const mapped = lower.slice('::ffff:'.length);
      if (net.isIP(mapped) === 4) return isPrivateIPv4(mapped);
    }
    return false;
  }
  return true;
}

/**
 * Validate URL and block localhost / private / internal networks (SSRF protection).
 */
export async function assertSafePublicUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new ImageProcessingError('รูปแบบ URL ไม่ถูกต้อง', 400, 'INVALID_URL');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new ImageProcessingError('รองรับเฉพาะลิงก์ HTTP และ HTTPS เท่านั้น', 400, 'UNSUPPORTED_PROTOCOL');
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    throw new ImageProcessingError('ไม่อนุญาตให้เข้าถึงเครือข่ายภายในหรือ localhost', 403, 'SSRF_BLOCKED');
  }

  if (net.isIP(host) !== 0) {
    if (isPrivateIP(host)) {
      throw new ImageProcessingError('ไม่อนุญาตให้เข้าถึง IP ภายในเครือข่าย', 403, 'SSRF_BLOCKED');
    }
    return parsed;
  }

  let addresses: Array<{ address: string }>;
  try {
    addresses = await dns.lookup(host, { all: true });
  } catch {
    throw new ImageProcessingError('ไม่สามารถเชื่อมต่อโดเมนของรูปภาพได้', 400, 'DNS_LOOKUP_FAILED');
  }

  if (!addresses.length || addresses.some((a) => isPrivateIP(a.address))) {
    throw new ImageProcessingError('ไม่อนุญาตให้เข้าถึงเครือข่ายภายใน (SSRF Protection)', 403, 'SSRF_BLOCKED');
  }

  return parsed;
}
