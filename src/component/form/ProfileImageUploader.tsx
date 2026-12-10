import { useRef } from 'react';
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import {
  formatBytes,
  IMAGE_STATUS_LABELS,
  isProcessedWebPUrl,
  type ImageUploadStatus,
  type ProcessedImageAsset,
} from '../../services/imageService';

interface ProfileImageUploaderProps {
  photoUrl?: string;
  previewError: boolean;
  onPreviewError: () => void;
  uploadStatus: ImageUploadStatus;
  isProcessing: boolean;
  processedMeta: ProcessedImageAsset | null;
  onFileSelect: (file: File) => void;
  onRemove: () => void;
}

export default function ProfileImageUploader({
  photoUrl,
  previewError,
  onPreviewError,
  uploadStatus,
  isProcessing,
  processedMeta,
  onFileSelect,
  onRemove,
}: ProfileImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) onFileSelect(file);
  };

  return (
    <div className="flex flex-col">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif,.jpg,.jpeg,.png,.webp,.heic,.avif"
        onChange={handleChange}
        className="hidden"
        aria-label="อัปโหลดรูปภาพสมาชิก"
      />

      <div className="relative flex min-h-[164px] flex-col items-center justify-center overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F4F5F7] p-4 lg:min-h-[260px]">
        <span
          className="pointer-events-none absolute top-0 right-0 h-12 w-12 bg-[#C8102E]/10"
          style={{ clipPath: 'polygon(100% 0, 0 0, 100% 100%)' }}
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute bottom-0 left-0 h-10 w-10 bg-[#C8102E]"
          style={{ clipPath: 'polygon(0 100%, 0 0, 100% 100%)' }}
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 bg-[#0033A0]"
          style={{ clipPath: 'polygon(0 100%, 0 0, 100% 100%)' }}
          aria-hidden="true"
        />

        {photoUrl && !previewError ? (
          <div className="relative h-52 w-40 overflow-hidden rounded-md border border-[#D1D5DB] bg-white shadow-xs">
            <img
              src={photoUrl}
              alt="ตัวอย่างรูปถ่ายสมาชิก"
              className="h-full w-full object-cover object-top"
              onError={onPreviewError}
            />
            {isProcessedWebPUrl(photoUrl) && (
              <span className="absolute top-1.5 left-1.5 rounded bg-[#17243A]/90 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                WebP
              </span>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            className="flex h-48 w-40 flex-col items-center justify-center rounded-md border-2 border-dashed border-[#D1D5DB] bg-white/70 px-3 text-center transition-colors hover:border-[#0033A0] hover:bg-white disabled:opacity-60"
          >
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-[#E5E7EB] text-[#6B7280]">
              <User className="h-7 w-7" />
            </div>
            <span className="text-xs font-medium text-[#171717]">อัปโหลดรูปภาพ</span>
            <span className="mt-0.5 text-[11px] text-[#6B7280]">JPG, PNG, HEIC, AVIF</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isProcessing}
          title="อัปโหลดหรือเปลี่ยนรูปภาพ"
          className="absolute right-3 bottom-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#17243A] text-white shadow-sm transition-colors hover:bg-[#C8102E] disabled:opacity-50"
        >
          {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
        </button>
      </div>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {!photoUrl ? (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs font-medium text-[#171717] hover:bg-[#F4F5F7] disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5 text-[#0033A0]" />
            อัปโหลดรูป
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-[#D1D5DB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#171717] hover:bg-[#F4F5F7] disabled:opacity-50"
            >
              <ImagePlus className="h-3.5 w-3.5 text-[#0033A0]" />
              เปลี่ยนรูป
            </button>
            <button
              type="button"
              onClick={onRemove}
              disabled={isProcessing}
              className="inline-flex items-center justify-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-[#C8102E] hover:bg-red-100 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              ลบรูป
            </button>
          </>
        )}
      </div>

      {uploadStatus !== 'Waiting' && (
        <div className="mt-2 rounded-md border border-[#E5E7EB] bg-[#F4F5F7] px-2.5 py-2 text-[11px]">
          <div className="flex items-center justify-between font-medium text-[#17243A]">
            <span>สถานะ: {IMAGE_STATUS_LABELS[uploadStatus]}</span>
            {isProcessing && <Loader2 className="h-3 w-3 animate-spin text-[#0033A0]" />}
            {uploadStatus === 'Completed' && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
          </div>
          {processedMeta && uploadStatus === 'Completed' && (
            <p className="mt-1 text-[#6B7280]">
              {processedMeta.width}×{processedMeta.height}px · {formatBytes(processedMeta.size)}
              {processedMeta.originalSize > 0 ? ` (เดิม ${formatBytes(processedMeta.originalSize)})` : ''}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
