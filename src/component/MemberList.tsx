import { memo, useCallback, useMemo, useState } from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import MemberCard from './MemberCard';
import PartyFilterDropdown from './PartyFilterDropdown';
import MemberProfileModal from './modals/MemberProfileModal';
import { getAllPartiesFromJson } from '../utils/dataLoader';
import type { Member } from '../types/member';

interface MemberListProps {
  members: Member[];
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
}

const ITEMS_PER_PAGE = 10;

const MemberList = memo(function MemberList({ members, onEdit, onDelete }: MemberListProps) {
  const [search, setSearch] = useState('');
  const [partyFilter, setPartyFilter] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const partyOptions = useMemo(() => {
    const set = new Set<string>(getAllPartiesFromJson());
    for (const m of members) {
      if (m.politicalParty?.trim()) set.add(m.politicalParty.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'th'));
  }, [members]);

  const uniqueFilteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = members.filter((m) => {
      const matchParty = !partyFilter || m.politicalParty === partyFilter;
      const matchSearch =
        !query ||
        `${m.title} ${m.firstName} ${m.lastName}`.toLowerCase().includes(query) ||
        m.politicalParty?.toLowerCase().includes(query) ||
        m.province?.toLowerCase().includes(query) ||
        m.ministry?.toLowerCase().includes(query);
      return matchParty && matchSearch;
    });

    const map = new Map<string, Member>();
    for (const m of filtered) {
      const key = m.mpId || `${m.firstName} ${m.lastName}`;
      if (!map.has(key)) map.set(key, m);
    }
    const list = Array.from(map.values());
    return sortOrder === 'oldest' ? list.reverse() : list;
  }, [members, search, partyFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(uniqueFilteredMembers.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedMembers = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return uniqueFilteredMembers.slice(start, start + ITEMS_PER_PAGE);
  }, [uniqueFilteredMembers, safePage]);

  const handlePrev = useCallback(() => setCurrentPage((p) => Math.max(1, p - 1)), []);
  const handleNext = useCallback(() => setCurrentPage((p) => Math.min(totalPages, p + 1)), [totalPages]);

  return (
    <section id="member-directory" className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span
            className="h-6 w-1.5 rounded-full"
            style={{
              background:
                'linear-gradient(180deg, #A51931 0%, #A51931 18%, #E2E8F0 18%, #E2E8F0 32%, #1D2B53 32%, #1D2B53 68%, #E2E8F0 68%, #E2E8F0 82%, #A51931 82%, #A51931 100%)',
            }}
            aria-hidden="true"
          />
          <h2 className="text-lg font-bold text-[#17243A] sm:text-xl">
            รายชื่อสมาชิกทั้งหมด ({uniqueFilteredMembers.length})
          </h2>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {/* Sort Order Toggle: เพิ่งเพิ่มล่าสุด (Default) / เก่าสุด */}
          <div
            role="group"
            aria-label="เรียงลำดับรายชื่อ"
            className="inline-flex h-10 shrink-0 items-center rounded-lg border border-[#D1D5DB] bg-white p-1"
          >
            <button
              type="button"
              onClick={() => {
                setSortOrder('newest');
                setCurrentPage(1);
              }}
              className={`inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-md px-2.5 text-xs font-semibold transition-colors sm:flex-initial ${
                sortOrder === 'newest'
                  ? 'bg-[#1D2B53] text-white shadow-2xs'
                  : 'text-[#4B5563] hover:bg-[#F4F5F7]'
              }`}
            >
              <ArrowUpDown className="h-3 w-3" />
              เพิ่งเพิ่มล่าสุด
            </button>
            <button
              type="button"
              onClick={() => {
                setSortOrder('oldest');
                setCurrentPage(1);
              }}
              className={`inline-flex h-8 flex-1 items-center justify-center rounded-md px-2.5 text-xs font-semibold transition-colors sm:flex-initial ${
                sortOrder === 'oldest'
                  ? 'bg-[#1D2B53] text-white shadow-2xs'
                  : 'text-[#4B5563] hover:bg-[#F4F5F7]'
              }`}
            >
              เก่าสุด
            </button>
          </div>

          <PartyFilterDropdown
            value={partyFilter}
            options={partyOptions}
            onChange={(party) => {
              setPartyFilter(party);
              setCurrentPage(1);
            }}
          />

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B7280]" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="ค้นหาสมาชิก..."
              aria-label="ค้นหาสมาชิก"
              className="h-10 w-full rounded-lg border border-[#D1D5DB] bg-white pr-3 pl-9 text-sm text-[#171717] placeholder:text-[#9CA3AF] focus:border-[#1D2B53] focus:outline-none focus:ring-2 focus:ring-[#1D2B53]/15"
            />
          </div>
        </div>
      </div>

      {paginatedMembers.length === 0 ? (
        <div className="rounded-lg border border-[#E5E7EB] bg-white py-14 text-center text-sm text-[#6B7280]">
          ไม่พบข้อมูลสมาชิกที่ตรงกับคำค้นหา
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          {paginatedMembers.map((m) => (
            <MemberCard
              key={m.id ?? `${m.firstName}-${m.lastName}`}
              member={m}
              onView={setSelectedMember}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handlePrev}
            disabled={safePage === 1}
            className="inline-flex h-9 items-center gap-1 rounded-md border border-[#D1D5DB] bg-white px-3.5 text-sm font-medium text-[#171717] transition-colors hover:bg-[#F4F5F7] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronLeft className="h-4 w-4" />
            ก่อนหน้า
          </button>
          <span className="text-sm font-medium text-[#6B7280]">
            หน้า <strong className="text-[#171717]">{safePage}</strong> จาก {totalPages}
          </span>
          <button
            type="button"
            onClick={handleNext}
            disabled={safePage === totalPages}
            className="inline-flex h-9 items-center gap-1 rounded-md border border-[#D1D5DB] bg-white px-3.5 text-sm font-medium text-[#171717] transition-colors hover:bg-[#F4F5F7] disabled:cursor-not-allowed disabled:opacity-50"
          >
            ถัดไป
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {selectedMember && (
        <MemberProfileModal
          member={selectedMember}
          onEdit={onEdit}
          onClose={() => setSelectedMember(null)}
        />
      )}
    </section>
  );
});

export default MemberList;
