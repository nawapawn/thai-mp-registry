import { memo, useState } from 'react';
import { Eye, Pencil, Trash2, User } from 'lucide-react';
import type { Member } from '../types/member';

interface MemberCardProps {
  member: Member;
  onView: (member: Member) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
}

const MemberCard = memo(function MemberCard({
  member,
  onView,
  onEdit,
  onDelete,
}: MemberCardProps) {
  const [imgError, setImgError] = useState(false);

  const fullName = `${member.title} ${member.firstName} ${member.lastName}`.trim();
  const line1 = `${member.title} ${member.firstName}`.trim();
  const line2 = member.lastName;

  return (
    <article className="group relative flex flex-row items-center gap-3.5 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white p-3.5 shadow-xs transition-all duration-200 hover:shadow-md sm:flex-col sm:items-stretch sm:gap-0 sm:p-0 sm:hover:-translate-y-0.5">
      {/* Top-left Thai Tricolor Diagonal Ribbon (Red · White · Blue[2x] · White · Red) */}
      <div
        className="pointer-events-none absolute top-0 left-0 z-10 h-11 w-11 overflow-hidden sm:h-12 sm:w-12"
        aria-hidden="true"
      >
        <div
          className="h-3.5 w-20 -translate-x-6 translate-y-2 -rotate-45 shadow-2xs"
          style={{
            background:
              'linear-gradient(180deg, #A51931 0%, #A51931 16.66%, #FFFFFF 16.66%, #FFFFFF 33.33%, #1D2B53 33.33%, #1D2B53 66.66%, #FFFFFF 66.66%, #FFFFFF 83.33%, #A51931 83.33%, #A51931 100%)',
          }}
        />
      </div>

      {/* Portrait: Left on mobile, Centered top on sm+ */}
      <div className="flex shrink-0 flex-col items-center sm:px-3.5 sm:pt-5 sm:pb-0">
        <div className="h-20 w-20 overflow-hidden rounded-xl border-2 border-[#F1F5F9] bg-[#F8FAFC] shadow-xs transition-transform duration-200 group-hover:scale-[1.03] sm:mb-3 sm:h-24 sm:w-24">
          {member.photo1 && !imgError ? (
            <img
              src={member.photo1}
              alt={fullName}
              loading="lazy"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#F4F5F7] text-[#9CA3AF]">
              <User className="h-9 w-9 stroke-[1.4] sm:h-10 sm:w-10" />
            </div>
          )}
        </div>
      </div>

      {/* Info + Actions: Right column on mobile, Stacked below portrait on sm+ */}
      <div className="flex min-w-0 flex-1 flex-col sm:items-center sm:px-3.5 sm:pb-3.5 sm:text-center">
        {/* Mobile single-line/wrapped full name */}
        <h3 className="truncate text-sm font-bold leading-snug text-[#17243A] sm:hidden">
          {fullName}
        </h3>

        {/* Desktop 2-line centered name */}
        <div className="hidden min-h-[40px] sm:block">
          <h3 className="text-[13px] font-bold leading-snug text-[#17243A] line-clamp-1">
            {line1}
          </h3>
          <p className="text-[12.5px] font-semibold leading-snug text-[#17243A] line-clamp-1">
            {line2}
          </p>
        </div>

        {member.politicalParty && (
          <span className="mt-1 inline-block w-fit max-w-full truncate rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[11px] font-medium text-[#475569] sm:mt-2">
            {member.politicalParty}
          </span>
        )}

        {/* Mobile inline action buttons (44px+ friendly height) */}
        <div className="mt-2.5 flex items-center gap-2 sm:hidden">
          <button
            type="button"
            onClick={() => onView(member)}
            title="ดูข้อมูลสมาชิก"
            aria-label={`ดูข้อมูล ${member.firstName} ${member.lastName}`}
            className="flex h-9 w-11 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#17243A] active:bg-[#1D2B53] active:text-white"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => member.id !== undefined && onEdit(member.id)}
            title="แก้ไขข้อมูล"
            aria-label={`แก้ไข ${member.firstName} ${member.lastName}`}
            className="flex h-9 w-11 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] active:bg-amber-500 active:text-white"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => member.id !== undefined && onDelete(member.id)}
            title="ลบสมาชิก"
            aria-label={`ลบ ${member.firstName} ${member.lastName}`}
            className="flex h-9 w-11 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#A51931] active:bg-[#A51931] active:text-white"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Desktop Footer Action Bar */}
      <div className="hidden items-center justify-center gap-1.5 border-t border-[#F1F5F9] bg-[#F8FAFC]/90 px-3 py-2 sm:flex">
        <button
          type="button"
          onClick={() => onView(member)}
          title="ดูข้อมูลสมาชิก"
          aria-label={`ดูข้อมูล ${member.firstName} ${member.lastName}`}
          className="flex h-7 flex-1 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#17243A] shadow-2xs transition-colors hover:border-[#1D2B53] hover:bg-[#1D2B53] hover:text-white"
        >
          <Eye className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => member.id !== undefined && onEdit(member.id)}
          title="แก้ไขข้อมูล"
          aria-label={`แก้ไข ${member.firstName} ${member.lastName}`}
          className="flex h-7 flex-1 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#475569] shadow-2xs transition-colors hover:border-amber-500 hover:bg-amber-500 hover:text-white"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => member.id !== undefined && onDelete(member.id)}
          title="ลบสมาชิก"
          aria-label={`ลบ ${member.firstName} ${member.lastName}`}
          className="flex h-7 flex-1 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#A51931] shadow-2xs transition-colors hover:border-[#A51931] hover:bg-[#A51931] hover:text-white"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
});

export default MemberCard;
