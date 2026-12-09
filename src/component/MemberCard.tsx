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

  const line1 = `${member.title} ${member.firstName}`.trim();
  const line2 = member.lastName;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-xs transition-shadow hover:shadow-md">
      {/* Portrait Container with Thai Red & Blue decorative corner accents */}
      <div className="relative aspect-[4/4.2] w-full overflow-hidden bg-[#F8FAFC] border-b border-[#F1F5F9]">
        {/* Top-left Thai Red & Blue geometric corner accent matching reference */}
        <div
          className="pointer-events-none absolute top-0 left-0 z-10 h-14 w-14"
          aria-hidden="true"
        >
          <svg viewBox="0 0 56 56" className="h-full w-full">
            <polygon points="0,0 56,0 0,56" fill="#C8102E" />
            <polygon points="0,0 56,0 50,0 0,50" fill="#FFFFFF" opacity="0.25" />
            <polygon points="0,0 24,0 0,24" fill="#0033A0" opacity="0.2" />
          </svg>
        </div>

        {/* Subtle bottom-right Thai Blue corner accent */}
        <div
          className="pointer-events-none absolute right-0 bottom-0 z-10 h-6 w-6"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="h-full w-full">
            <polygon points="24,24 24,0 0,24" fill="#0033A0" opacity="0.12" />
          </svg>
        </div>

        {member.photo1 && !imgError ? (
          <img
            src={member.photo1}
            alt={`${member.title} ${member.firstName} ${member.lastName}`}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#F4F5F7] text-[#9CA3AF]">
            <User className="h-16 w-16 stroke-[1.3]" />
          </div>
        )}
      </div>

      {/* Name & Action Row */}
      <div className="flex flex-1 flex-col justify-between px-3 pt-3 pb-3 text-center">
        <div className="min-h-[44px]">
          <h3 className="text-[13.5px] font-bold leading-snug text-[#171717] line-clamp-1">
            {line1}
          </h3>
          <p className="text-[13px] font-semibold leading-snug text-[#171717] line-clamp-1">
            {line2}
          </p>
        </div>

        {/* 3 Icon Action Buttons matching Reference */}
        <div className="mt-3 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => onView(member)}
            title="ดูข้อมูลสมาชิก"
            aria-label={`ดูข้อมูล ${member.firstName} ${member.lastName}`}
            className="flex h-8 w-9 items-center justify-center rounded-md border border-[#E5E7EB] bg-[#F9FAFB] text-[#17243A] transition-colors hover:border-[#0033A0] hover:bg-[#0033A0] hover:text-white"
          >
            <Eye className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => member.id !== undefined && onEdit(member.id)}
            title="แก้ไขข้อมูล"
            aria-label={`แก้ไข ${member.firstName} ${member.lastName}`}
            className="flex h-8 w-9 items-center justify-center rounded-md border border-[#E5E7EB] bg-[#F9FAFB] text-[#17243A] transition-colors hover:border-[#0033A0] hover:bg-[#0033A0] hover:text-white"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => member.id !== undefined && onDelete(member.id)}
            title="ลบสมาชิก"
            aria-label={`ลบ ${member.firstName} ${member.lastName}`}
            className="flex h-8 w-9 items-center justify-center rounded-md border border-red-200 bg-red-50 text-[#C8102E] transition-colors hover:border-[#C8102E] hover:bg-[#C8102E] hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
});

export default MemberCard;
