import { Briefcase, Building2, ExternalLink, MapPin, User, X } from 'lucide-react';
import type { Member } from '../../types/member';

interface MemberProfileModalProps {
  member: Member;
  onEdit: (id: number) => void;
  onClose: () => void;
}

export default function MemberProfileModal({ member, onEdit, onClose }: MemberProfileModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#E5E7EB] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#17243A] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1 rounded-sm bg-[#C8102E]" aria-hidden="true" />
            <h3 id="profile-modal-title" className="text-base font-bold">
              ประวัติสมาชิกสภาผู้แทนราษฎร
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

        <div className="p-6">
          <div className="flex flex-col gap-5 sm:flex-row">
            <div className="mx-auto h-52 w-40 shrink-0 overflow-hidden rounded-md border border-[#E5E7EB] bg-[#F4F5F7] sm:mx-0">
              {member.photo1 ? (
                <img
                  src={member.photo1}
                  alt={`${member.title} ${member.firstName} ${member.lastName}`}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[#9CA3AF]">
                  <User className="h-14 w-14" />
                </div>
              )}
            </div>

            <div className="flex-1 space-y-3">
              <div>
                <h4 className="text-xl font-bold text-[#171717]">
                  {member.title} {member.firstName} {member.lastName}
                </h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {member.politicalParty && (
                    <span className="inline-flex items-center rounded bg-[#17243A] px-2.5 py-1 text-xs font-medium text-white">
                      {member.politicalParty}
                    </span>
                  )}
                  {member.province && (
                    <span className="inline-flex items-center gap-1 rounded border border-[#D1D5DB] bg-[#F4F5F7] px-2.5 py-1 text-xs font-medium text-[#171717]">
                      <MapPin className="h-3 w-3 text-[#C8102E]" />
                      {member.province}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-3 text-sm sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-[#0033A0]" />
                  <div>
                    <p className="text-xs text-[#6B7280]">ตำแหน่งรัฐมนตรี</p>
                    <p className="font-medium text-[#171717]">{member.ministerPosition || '-'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0033A0]" />
                  <div>
                    <p className="text-xs text-[#6B7280]">กระทรวง</p>
                    <p className="font-medium text-[#171717]">{member.ministry || '-'}</p>
                  </div>
                </div>
              </div>

              {member.profileUrl && (
                <a
                  href={member.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0033A0] hover:underline"
                >
                  ดูข้อมูลต้นฉบับบนเว็บไซต์รัฐสภา
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="mt-5 space-y-4 border-t border-[#E5E7EB] pt-4 text-sm">
            <div>
              <h5 className="font-semibold text-[#17243A]">ประวัติการทำงาน</h5>
              <p className="mt-1 whitespace-pre-line text-[#4B5563]">{member.workHistory || '-'}</p>
            </div>
            <div>
              <h5 className="font-semibold text-[#17243A]">ผลงานที่ผ่านมา</h5>
              <p className="mt-1 whitespace-pre-line text-[#4B5563]">{member.achievements || '-'}</p>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#E5E7EB] bg-[#F9FAFB] px-6 py-3">
          <button
            type="button"
            onClick={() => {
              const id = member.id;
              onClose();
              if (id !== undefined) onEdit(id);
            }}
            className="rounded-md border border-[#0033A0] bg-[#0033A0] px-4 py-1.5 text-sm font-medium text-white hover:bg-[#00267A]"
          >
            แก้ไขข้อมูล
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[#D1D5DB] bg-white px-4 py-1.5 text-sm font-medium text-[#171717] hover:bg-[#F4F5F7]"
          >
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
}
