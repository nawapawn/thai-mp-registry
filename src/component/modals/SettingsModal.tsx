import { Download, ShieldCheck, X } from 'lucide-react';

interface SettingsModalProps {
  onExportJson: () => void;
  onClose: () => void;
}

const PIPELINE_SPECS = [
  ['Output Format', 'WebP (image/webp)'],
  ['Quality', '82'],
  ['Profile Photo', '512 × 512 px'],
  ['Thumbnail', '256 × 256 px'],
  ['Max Upload Size', '10 MB'],
  ['Security & Metadata', 'Strip EXIF · Auto-Rotate · SSRF Guard'],
] as const;

export default function SettingsModal({ onExportJson, onClose }: SettingsModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-[#17243A] px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-white" />
            <h3 id="settings-modal-title" className="text-base font-bold">
              ตั้งค่าระบบจัดการรูปภาพอัตโนมัติ (WebP)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-white/80 hover:bg-white/10 hover:text-white"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 p-6 text-sm">
          <div className="divide-y divide-[#E5E7EB] rounded-md border border-[#E5E7EB] bg-[#F9FAFB]">
            {PIPELINE_SPECS.map(([label, value]) => (
              <div key={label} className="flex justify-between px-3.5 py-2.5">
                <span className="text-[#6B7280]">{label}</span>
                <span className="font-semibold text-[#171717]">{value}</span>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D1D5DB] bg-white px-4 py-2 text-xs font-semibold text-[#171717] hover:bg-[#F4F5F7]"
            >
              <Download className="h-3.5 w-3.5" />
              ส่งออกข้อมูล JSON
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md bg-[#17243A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F1828]"
            >
              ปิด
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
