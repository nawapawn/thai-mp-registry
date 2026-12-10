import { Database, Home, Settings, Upload, Users } from 'lucide-react';
import type { NavSection } from './Sidebar';

interface MobileBottomNavProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
}

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: typeof Home }> = [
  { id: 'dashboard', label: 'หน้าหลัก', icon: Home },
  { id: 'directory', label: 'สมาชิกสภา', icon: Users },
  { id: 'import', label: 'นำเข้าข้อมูล', icon: Upload },
  { id: 'all-data', label: 'ข้อมูลทั้งหมด', icon: Database },
  { id: 'settings', label: 'ตั้งค่า', icon: Settings },
];

export default function MobileBottomNav({
  activeSection,
  onSelectSection,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="เมนูนำทางด้านล่าง"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E5E7EB] bg-white px-1.5 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] shadow-[0_-2px_10px_rgba(15,23,42,0.06)] lg:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectSection(id)}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[10px] font-medium transition-colors ${
                isActive
                  ? 'bg-[#A51931] text-white shadow-xs'
                  : 'text-[#4B5563] active:bg-[#F4F5F7]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate leading-tight">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
