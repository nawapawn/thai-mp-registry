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
        className="group flex items-center justify-between rounded-xl bg-[#A51931] px-6 py-4 text-left text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#8E152A] hover:shadow-md"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/15 transition-transform group-hover:scale-105">
            <UserPlus className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="text-base font-bold leading-tight">เพิ่มสมาชิกใหม่</p>
            <p className="mt-0.5 text-xs text-white/85">ลงทะเบียนข้อมูลสมาชิกสภา</p>
          </div>
        </div>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 transition-transform group-hover:translate-x-1">
          <ArrowRight className="h-4 w-4 text-white" />
        </div>
      </button>

      <button
        type="button"
        onClick={onOpenImport}
        className="group relative flex items-center justify-between overflow-hidden rounded-xl border border-[#E2E8F0] bg-white px-6 py-4 text-left text-[#171717] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1D2B53]/40 hover:shadow-md"
      >
        <div className="relative z-10 flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F4F5F7] text-[#1D2B53] transition-transform group-hover:scale-105">
            <Database className="h-6 w-6" />
          </div>
          <div>
            <p className="text-base font-bold leading-tight text-[#17243A]">นำเข้าข้อมูลทั้งหมด</p>
            <p className="mt-0.5 text-xs text-[#6B7280]">อัปโหลดไฟล์ข้อมูลสมาชิกจากไฟล์ JSON</p>
          </div>
        </div>

        {/* Diagonal Tricolor Ribbon on Right (Red · White · Blue[2x] · White · Red) */}
        <div
          className="pointer-events-none absolute top-0 right-0 bottom-0 w-28 overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="h-36 w-32 translate-x-9 -translate-y-4 -skew-x-24 opacity-95"
            style={{
              background:
                'linear-gradient(135deg, #A51931 0%, #A51931 16.66%, #FFFFFF 16.66%, #FFFFFF 33.33%, #1D2B53 33.33%, #1D2B53 66.66%, #FFFFFF 66.66%, #FFFFFF 83.33%, #A51931 83.33%, #A51931 100%)',
            }}
          />
        </div>

        <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#17243A] text-white shadow-xs transition-transform group-hover:translate-x-1">
          <ArrowRight className="h-4 w-4" />
        </div>
      </button>
    </section>
  );
}
