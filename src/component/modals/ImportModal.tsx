import { useRef } from 'react';
import { Database, Download, FileJson, Loader2, Upload, X } from 'lucide-react';

interface ImportModalProps {
  memberCount: number;
  isImporting: boolean;
  progress: { done: number; total: number } | null;
  error: string | null;
  onImportAll: () => void;
  onImportSample: () => void;
  onUploadJson: (file: File) => void;
  onExportJson: () => void;
  onClose: () => void;
}

export default function ImportModal({
  memberCount,
  isImporting,
  progress,
  error,
  onImportAll,
  onImportSample,
  onUploadJson,
  onExportJson,
  onClose,
}: ImportModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) onUploadJson(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={() => !isImporting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-modal-title"
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-[#17243A] px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-white" />
            <h3 id="import-modal-title" className="text-base font-bold">
              นำเข้าและส่งออกข้อมูลสมาชิก
            </h3>
          </div>
          <button
            type="button"
            disabled={isImporting}
            onClick={onClose}
            className="rounded p-1 text-white/80 hover:bg-white/10 hover:text-white disabled:opacity-50"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-[#C8102E]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={isImporting}
              onClick={onImportAll}
              className="flex flex-col items-start rounded-md border border-[#0033A0] bg-[#0033A0] p-4 text-left text-white transition-colors hover:bg-[#00267A] disabled:opacity-50"
            >
              <Database className="mb-2 h-5 w-5" />
              <span className="text-sm font-bold">นำเข้าข้อมูลทั้งหมด</span>
              <span className="mt-0.5 text-xs text-white/80">โหลดข้อมูล ส.ส. ทั้งหมดจากฐานข้อมูล</span>
            </button>

            <button
              type="button"
              disabled={isImporting}
              onClick={onImportSample}
              className="flex flex-col items-start rounded-md border border-[#D1D5DB] bg-white p-4 text-left text-[#171717] transition-colors hover:bg-[#F4F5F7] disabled:opacity-50"
            >
              <FileJson className="mb-2 h-5 w-5 text-[#C8102E]" />
              <span className="text-sm font-bold">โหลดข้อมูลตัวอย่าง (10 คน)</span>
              <span className="mt-0.5 text-xs text-[#6B7280]">รีเซ็ตแสดงรายชื่อตัวอย่าง 10 คนแรก</span>
            </button>
          </div>

          <div className="rounded-md border border-dashed border-[#D1D5DB] bg-[#F9FAFB] p-4">
            <input ref={fileInputRef} type="file" accept=".json,application/json" onChange={handleFileChange} className="hidden" />
            <div className="flex flex-col items-center text-center">
              <Upload className="mb-2 h-6 w-6 text-[#0033A0]" />
              <p className="text-sm font-semibold text-[#171717]">อัปโหลดไฟล์ JSON ข้อมูลสมาชิก</p>
              <p className="mt-0.5 text-xs text-[#6B7280]">รูปภาพจาก URL ในไฟล์จะถูกแปลงเป็น WebP อัตโนมัติ</p>
              <button
                type="button"
                disabled={isImporting}
                onClick={() => fileInputRef.current?.click()}
                className="mt-3 inline-flex items-center gap-2 rounded-md border border-[#D1D5DB] bg-white px-4 py-2 text-xs font-semibold text-[#171717] hover:bg-[#F4F5F7] disabled:opacity-50"
              >
                {isImporting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-[#0033A0]" />
                    กำลังนำเข้าและแปลงรูป ({progress?.done ?? 0}/{progress?.total ?? 0})
                  </>
                ) : (
                  'เลือกไฟล์ JSON'
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-4">
            <span className="text-xs text-[#6B7280]">ส่งออกข้อมูลสมาชิกปัจจุบัน ({memberCount} รายการ)</span>
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D1D5DB] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#17243A] hover:bg-[#F4F5F7]"
            >
              <Download className="h-3.5 w-3.5" />
              ส่งออก JSON
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
