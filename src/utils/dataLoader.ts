// src/utils/dataLoader.ts
import { type Member } from '../types/member';
import mpsData from '../data/mpsData.json';
import { importImageUrlToWebP, isProcessedWebPUrl } from '../services/imageService';

// Type for JSON data from the source file
export interface MpData {
  profileUrl?: string;
  img?: string;
  id?: string;
  name?: string;
  party?: string;
  province?: string | null;
  type?: string;
}

// Function to parse name and surname from full name
function parseName(fullName: string): { title: string; firstName: string; lastName: string } {
  const titles = [
    'ผู้ช่วยศาสตราจารย์',
    'รองศาสตราจารย์',
    'ศาสตราจารย์',
    'นางสาว',
    'ผศ.ดร.',
    'รศ.ดร.',
    'ศ.ดร.',
    'ดร.',
    'นาง',
    'นาย',
  ];

  let title = '';
  let remainingName = fullName.trim();

  // Find title (longest match first so นางสาว matches before นาง)
  for (const t of titles) {
    if (remainingName.startsWith(t)) {
      title = t;
      remainingName = remainingName.substring(t.length).trim();
      break;
    }
  }

  // Split name and surname
  const nameParts = remainingName.split(/\s+/);
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  return { title, firstName, lastName };
}

// Convert JSON data to Member format for the system
export function convertMpDataToMember(mpData: MpData, index = 0): Member {
  try {
    const rawName = mpData.name || '';
    const { title, firstName, lastName } = parseName(rawName);

    return {
      id: Date.now() + index + Math.random(),
      title: title || 'นาย',
      firstName,
      lastName,
      photo1: mpData.img || '',
      photo2: '',
      workHistory: `สมาชิกสภาผู้แทนราษฎร ${mpData.province || 'ไม่ระบุจังหวัด'} ${mpData.type || ''}`.trim(),
      achievements: 'ข้อมูลผลงานจะต้องกรอกเพิ่มเติม',
      ministerPosition: '',
      ministry: '',
      politicalParty: mpData.party || 'ไม่ระบุพรรค',
      province: mpData.province || undefined,
      profileUrl: mpData.profileUrl || '',
      mpId: mpData.id,
    };
  } catch (error) {
    console.error('Error converting MP data:', error, mpData);
    throw new Error(`Failed to convert MP data for ${mpData.name}`);
  }
}

// Load all data from JSON
export function loadAllMpsData(): Member[] {
  if (!Array.isArray(mpsData)) {
    throw new Error('Invalid data format: expected array');
  }
  return mpsData.map((item, idx) => convertMpDataToMember(item as MpData, idx));
}

// Load partial data (e.g., for initial display / testing)
export function loadSampleMpsData(count: number = 10): Member[] {
  if (!Array.isArray(mpsData)) {
    throw new Error('Invalid data format: expected array');
  }
  const safeCount = Math.max(0, Math.min(count, mpsData.length));
  return mpsData.slice(0, safeCount).map((item, idx) => convertMpDataToMember(item as MpData, idx));
}

// Get all unique political parties from mpsData.json sorted in Thai alphabetical order
export function getAllPartiesFromJson(): string[] {
  if (!Array.isArray(mpsData)) return [];
  const parties = new Set<string>();
  for (const item of mpsData as MpData[]) {
    if (item.party?.trim()) parties.add(item.party.trim());
  }
  return Array.from(parties).sort((a, b) => a.localeCompare(b, 'th'));
}

// Export members array as downloadable JSON file
export function exportMembersToJson(members: Member[]): void {
  const blob = new Blob([JSON.stringify(members, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `thai-mp-registry-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Parse uploaded JSON file (supports both raw MpData[] and Member[]) and convert images to WebP
export async function importMembersFromJsonFile(
  file: File,
  onProgress?: (processed: number, total: number) => void
): Promise<Member[]> {
  const text = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('ไฟล์ JSON ไม่ถูกต้อง ไม่สามารถอ่านข้อมูลได้');
  }

  if (!Array.isArray(parsed)) {
    throw new Error('โครงสร้างไฟล์ JSON ต้องเป็น Array ของข้อมูลสมาชิก');
  }

  const normalized: Member[] = parsed.map((item, idx) => {
    const rec = item as Record<string, unknown>;
    if (typeof rec.firstName === 'string' && typeof rec.lastName === 'string') {
      return {
        id: typeof rec.id === 'number' ? rec.id : Date.now() + idx + Math.random(),
        title: String(rec.title || 'นาย'),
        firstName: rec.firstName,
        lastName: rec.lastName,
        photo1: typeof rec.photo1 === 'string' ? rec.photo1 : '',
        photo2: typeof rec.photo2 === 'string' ? rec.photo2 : '',
        mpId: typeof rec.mpId === 'string' ? rec.mpId : undefined,
        politicalParty: String(rec.politicalParty || 'ไม่ระบุพรรค'),
        province: typeof rec.province === 'string' ? rec.province : undefined,
        ministerPosition: typeof rec.ministerPosition === 'string' ? rec.ministerPosition : '',
        ministry: typeof rec.ministry === 'string' ? rec.ministry : '',
        workHistory: String(rec.workHistory || '-'),
        achievements: String(rec.achievements || '-'),
        profileUrl: typeof rec.profileUrl === 'string' ? rec.profileUrl : '',
      };
    }
    return convertMpDataToMember(rec as unknown as MpData, idx);
  });

  // Automatically convert external image URLs through the WebP pipeline
  const results: Member[] = [];
  for (let i = 0; i < normalized.length; i++) {
    const member = { ...normalized[i] };
    if (member.photo1 && !isProcessedWebPUrl(member.photo1)) {
      try {
        const processed = await importImageUrlToWebP(member.photo1);
        member.photo1 = processed.url;
      } catch {
        // Keep original only if external host is unreachable during bulk import
      }
    }
    if (member.photo2 && !isProcessedWebPUrl(member.photo2)) {
      try {
        const processed = await importImageUrlToWebP(member.photo2);
        member.photo2 = processed.url;
      } catch {
        // Non-fatal during bulk import
      }
    }
    results.push(member);
    onProgress?.(i + 1, normalized.length);
  }

  return results;
}
