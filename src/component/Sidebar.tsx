import {
  Home,
  Users,
  Upload,
  Database,
  Settings,
  X,
} from 'lucide-react';

export type NavSection = 'dashboard' | 'directory' | 'import' | 'all-data' | 'settings';

interface SidebarProps {
  activeSection: NavSection;
  memberCount: number;
  onSelectSection: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const primaryNavItems: Array<{
  id: NavSection;
  label: string;
  icon: typeof Home;
}> = [
  { id: 'dashboard', label: 'หน้าหลัก', icon: Home },
  { id: 'directory', label: 'สมาชิกสภา', icon: Users },
  { id: 'import', label: 'นำเข้าข้อมูล', icon: Upload },
  { id: 'all-data', label: 'ข้อมูลทั้งหมด', icon: Database },
];

export default function Sidebar({
  activeSection,
  memberCount,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleNavClick = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col bg-[#17243A] text-white transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="เมนูหลัก"
      >
        {/* Top emblem header band */}
        <div className="relative bg-white px-4 pt-5 pb-4 text-center border-b border-[#E5E7EB]">
          <button
            type="button"
            onClick={onCloseMobile}
            className="absolute top-3 right-3 rounded p-1 text-[#6B7280] hover:bg-slate-100 hover:text-[#17243A] lg:hidden"
            aria-label="ปิดเมนู"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Parliament Logo */}
          <div className="mx-auto mb-2 flex items-center justify-center">
            <img
              src="/logo.webp"
              alt="ตราสัญลักษณ์ระบบจัดการข้อมูลสมาชิกสภาผู้แทนราษฎร"
              className="h-14 w-auto max-w-[190px] object-contain"
            />
          </div>

          <p className="text-[12px] font-bold leading-snug tracking-wide text-[#17243A]">
            ระบบจัดการข้อมูล
          </p>
          <p className="text-[11px] font-medium leading-snug text-[#6B7280]">
            สมาชิกสภาผู้แทนราษฎร
          </p>
        </div>

        {/* Crisp Tricolor Divider */}
        <div
          className="h-1 w-full shrink-0"
          style={{
            background:
              'linear-gradient(90deg, #A51931 0%, #A51931 16.66%, #FFFFFF 16.66%, #FFFFFF 33.33%, #1D2B53 33.33%, #1D2B53 66.66%, #FFFFFF 66.66%, #FFFFFF 83.33%, #A51931 83.33%, #A51931 100%)',
          }}
          aria-hidden="true"
        />

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-5 space-y-1.5">
          {primaryNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex w-full items-center gap-3 rounded-md px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#C8102E] text-white shadow-sm'
                    : 'text-white/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{item.label}</span>
                {item.id === 'directory' && (
                  <span className="ml-auto rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold">
                    {memberCount}
                  </span>
                )}
              </button>
            );
          })}

          <div className="my-4 border-t border-white/15" />

          <button
            type="button"
            onClick={() => handleNavClick('settings')}
            className={`flex w-full items-center gap-3 rounded-md px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
              activeSection === 'settings'
                ? 'bg-[#C8102E] text-white shadow-sm'
                : 'text-white/85 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Settings className="h-5 w-5 shrink-0" />
            <span>ตั้งค่า</span>
          </button>
        </nav>

        {/* Bottom Architectural Silhouette & Thai Flag Accent */}
        <div className="relative mt-auto h-36 overflow-hidden select-none pointer-events-none">
          {/* Subtle Parliament Silhouette */}
          <svg
            viewBox="0 0 240 120"
            className="absolute bottom-6 left-0 w-full text-white/15"
            fill="currentColor"
            aria-hidden="true"
          >
            <rect x="64" y="18" width="4" height="14" />
            <path d="M50 52 C50 36, 82 36, 82 52 Z" />
            <rect x="34" y="52" width="64" height="6" />
            <rect x="18" y="60" width="96" height="44" />
            <rect x="118" y="68" width="52" height="36" />
            <rect x="0" y="72" width="16" height="32" />
          </svg>

          {/* Clean geometric Thai Red / White / Blue diagonal ribbons */}
          <svg
            viewBox="0 0 240 70"
            className="absolute bottom-0 left-0 w-full h-16"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <polygon points="0,70 240,12 240,26 0,70" fill="#FFFFFF" />
            <polygon points="0,70 240,24 240,46 0,70" fill="#C8102E" />
            <polygon points="0,70 240,46 240,70 0,70" fill="#0033A0" />
          </svg>
        </div>
      </aside>
    </>
  );
}
