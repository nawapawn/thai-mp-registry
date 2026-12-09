import { ArrowRight, Database, UserPlus } from 'lucide-react';

interface ActionTilesProps {
  onNewMember: () => void;
  onOpenImport: () => void;
}

export default function ActionTiles({ onNewMember, onOpenImport }: ActionTilesProps) {
  return (
    <section aria-label="การดำเนินการหลัก" className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <button
        type="button"
        onClick={onNewMember}
        className="group flex items-center justify-between rounded-lg bg-[#C8102E] px-6 py-4 text-left text-white shadow-sm transition-colors hover:bg-[#A20D25]"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-white/15">
            <UserPlus className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="text-base font-bold leading-tight">เพิ่มสมาชิกใหม่</p>
            <p className="mt-0.5 text-xs text-white/85">ลงทะเบียนสมาชิกสภา</p>
          </div>
        </div>
        <ArrowRight className="h-5 w-5 shrink-0 text-white/90 transition-transform group-hover:translate-x-1" />
      </button>

      <button
        type="button"
        onClick={onOpenImport}
        className="group flex items-center justify-between rounded-lg border border-[#D1D5DB] bg-white px-6 py-4 text-left text-[#171717] shadow-sm transition-colors hover:border-[#0033A0] hover:bg-[#F9FAFB]"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#E5E7EB] bg-[#F4F5F7] text-[#0033A0]">
            <Database className="h-6 w-6" />
          </div>
          <div>
            <p className="text-base font-bold leading-tight text-[#171717]">นำเข้าข้อมูลทั้งหมด</p>
            <p className="mt-0.5 text-xs text-[#6B7280]">อัปโหลดข้อมูลสมาชิกจากไฟล์</p>
          </div>
        </div>
        <ArrowRight className="h-5 w-5 shrink-0 text-[#17243A] transition-transform group-hover:translate-x-1 group-hover:text-[#0033A0]" />
      </button>
    </section>
  );
}
