import { ArrowRight, Database, UserPlus } from 'lucide-react';

interface ActionTilesProps {
  onNewMember: () => void;
  onOpenImport: () => void;
}

export default function ActionTiles({ onNewMember, onOpenImport }: ActionTilesProps) {
  return (
    <section
      aria-label="การดำเนินการหลัก"
      className="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 sm:gap-4"
    >
      <button
        type="button"
        onClick={onNewMember}
        className="group flex min-h-[64px] items-center justify-between gap-2 rounded-xl bg-[#A51931] px-3.5 py-3 text-left text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#8E152A] hover:shadow-md sm:px-6 sm:py-4"
      >
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15 transition-transform group-hover:scale-105 sm:h-11 sm:w-11">
            <UserPlus className="h-5 w-5 text-white sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight sm:text-base">เพิ่มสมาชิกใหม่</p>
            <p className="mt-0.5 truncate text-[11px] text-white/85 sm:text-xs">
              ลงทะเบียนข้อมูลสมาชิกสภา
            </p>
          </div>
        </div>
        <div className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 transition-transform group-hover:translate-x-1 sm:flex">
          <ArrowRight className="h-4 w-4 text-white" />
        </div>
      </button>

      <button
        type="button"
        onClick={onOpenImport}
        className="group relative flex min-h-[64px] items-center justify-between gap-2 overflow-hidden rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-3 text-left text-[#171717] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1D2B53]/40 hover:shadow-md sm:px-6 sm:py-4"
      >
        <div className="relative z-10 flex min-w-0 items-center gap-2.5 sm:gap-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F4F5F7] text-[#1D2B53] transition-transform group-hover:scale-105 sm:h-11 sm:w-11">
            <Database className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight text-[#17243A] sm:text-base">
              นำเข้าข้อมูลทั้งหมด
            </p>
            <p className="mt-0.5 truncate text-[11px] text-[#6B7280] sm:text-xs">
              อัปโหลดไฟล์ JSON
            </p>
          </div>
        </div>

        {/* Diagonal Tricolor Ribbon on Right (Red · White · Blue[2x] · White · Red) */}
        <div
          className="pointer-events-none absolute top-0 right-0 bottom-0 w-16 overflow-hidden sm:w-28"
          aria-hidden="true"
        >
          <div
            className="h-36 w-32 translate-x-11 -translate-y-4 -skew-x-24 opacity-95 sm:translate-x-9"
            style={{
              background:
                'linear-gradient(135deg, #A51931 0%, #A51931 16.66%, #FFFFFF 16.66%, #FFFFFF 33.33%, #1D2B53 33.33%, #1D2B53 66.66%, #FFFFFF 66.66%, #FFFFFF 83.33%, #A51931 83.33%, #A51931 100%)',
            }}
          />
        </div>

        <div className="relative z-10 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#17243A] text-white shadow-xs transition-transform group-hover:translate-x-1 sm:flex">
          <ArrowRight className="h-4 w-4" />
        </div>
      </button>
    </section>
  );
}
