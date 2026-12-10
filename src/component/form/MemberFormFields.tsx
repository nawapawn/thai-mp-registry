import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import {
  Briefcase,
  Building2,
  FileText,
  Loader2,
  RefreshCw,
  Star,
  UserPlus,
} from 'lucide-react';
import type { Member } from '../../types/member';
import { isProcessedWebPUrl } from '../../services/imageService';

const TITLE_OPTIONS = [
  'นาย', 'นาง', 'นางสาว', 'ศาสตราจารย์', 'รองศาสตราจารย์',
  'ผู้ช่วยศาสตราจารย์', 'ดร.', 'ศ.ดร.', 'รศ.ดร.', 'ผศ.ดร.',
];

const PARTY_SUGGESTIONS = [
  'พรรคประชาชน', 'พรรคเพื่อไทย', 'พรรคภูมิใจไทย', 'พรรคพลังประชารัฐ',
  'พรรครวมไทยสร้างชาติ', 'พรรคประชาธิปัตย์', 'พรรคชาติไทยพัฒนา',
  'พรรคประชาชาติ', 'พรรคไทยสร้างไทย', 'พรรคกล้าธรรม',
];

interface MemberFormFieldsProps {
  register: UseFormRegister<Member>;
  errors: FieldErrors<Member>;
  photo1Value?: string;
  photo2Value?: string;
  convertingField: 'photo1' | 'photo2' | null;
  isSubmitting: boolean;
  isProcessingImage: boolean;
  isEditing: boolean;
  onConvertUrl: (field: 'photo1' | 'photo2') => void;
  onCancel: () => void;
}

const inputCls =
  'mt-1.5 block h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 text-sm text-[#171717] placeholder:text-[#9CA3AF] focus:border-[#0033A0] focus:outline-none focus:ring-2 focus:ring-[#0033A0]/15 transition-colors';

const textareaCls =
  'mt-1.5 block w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2.5 text-sm text-[#171717] placeholder:text-[#9CA3AF] focus:border-[#0033A0] focus:outline-none focus:ring-2 focus:ring-[#0033A0]/15 transition-colors resize-y';

export default function MemberFormFields({
  register,
  errors,
  photo1Value,
  photo2Value,
  convertingField,
  isSubmitting,
  isProcessingImage,
  isEditing,
  onConvertUrl,
  onCancel,
}: MemberFormFieldsProps) {
  return (
    <div className="space-y-4">
      {/* Row 1: คำนำหน้า / ชื่อ / นามสกุล */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="col-span-2 sm:col-span-1">
          <label htmlFor="title" className="block text-sm font-medium text-[#171717]">
            คำนำหน้า <span className="text-[#C8102E]">*</span>
          </label>
          <select id="title" {...register('title')} className={inputCls}>
            <option value="">เลือกคำนำหน้า</option>
            {TITLE_OPTIONS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          {errors.title && <p className="mt-1 text-xs text-[#C8102E]">{errors.title.message}</p>}
        </div>

        <div>
          <label htmlFor="firstName" className="block text-sm font-medium text-[#171717]">
            ชื่อ <span className="text-[#C8102E]">*</span>
          </label>
          <input id="firstName" type="text" placeholder="กรอกชื่อ" {...register('firstName')} className={inputCls} />
          {errors.firstName && <p className="mt-1 text-xs text-[#C8102E]">{errors.firstName.message}</p>}
        </div>

        <div>
          <label htmlFor="lastName" className="block text-sm font-medium text-[#171717]">
            นามสกุล <span className="text-[#C8102E]">*</span>
          </label>
          <input id="lastName" type="text" placeholder="กรอกนามสกุล" {...register('lastName')} className={inputCls} />
          {errors.lastName && <p className="mt-1 text-xs text-[#C8102E]">{errors.lastName.message}</p>}
        </div>
      </div>

      {/* Row 2: รูปถ่ายหลัก (URL) / รูปถ่าย (URL) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {([
          { id: 'photo1', label: 'รูปถ่ายหลัก (URL)', placeholder: 'URL รูปถ่ายหลัก (แปลงเป็น WebP อัตโนมัติ)', val: photo1Value, err: errors.photo1 },
          { id: 'photo2', label: 'รูปถ่าย (URL)', placeholder: 'URL รูปถ่ายเพิ่มเติม (ถ้ามี)', val: photo2Value, err: errors.photo2 },
        ] as const).map((field) => (
          <div key={field.id}>
            <label htmlFor={field.id} className="block text-sm font-medium text-[#171717]">
              {field.label}
            </label>
            <div className="mt-1.5 flex gap-1.5">
              <input
                id={field.id}
                type="text"
                placeholder={field.placeholder}
                {...register(field.id)}
                className="block h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 text-sm text-[#171717] placeholder:text-[#9CA3AF] focus:border-[#0033A0] focus:outline-none focus:ring-2 focus:ring-[#0033A0]/15"
              />
              {field.val && !isProcessedWebPUrl(field.val) && (
                <button
                  type="button"
                  onClick={() => onConvertUrl(field.id)}
                  disabled={convertingField !== null}
                  title="ดาวน์โหลดและแปลงเป็น WebP ทันที"
                  className="inline-flex h-10 shrink-0 items-center gap-1 rounded-md border border-[#0033A0] bg-[#0033A0] px-2.5 text-xs font-medium text-white hover:bg-[#00267A] disabled:opacity-50"
                >
                  {convertingField === field.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                  WebP
                </button>
              )}
            </div>
            {field.err && <p className="mt-1 text-xs text-[#C8102E]">{field.err.message}</p>}
          </div>
        ))}
      </div>

      {/* Row 3: สังกัดพรรคการเมือง / ตำแหน่งรัฐมนตรี / กระทรวง */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="col-span-2 sm:col-span-1">
          <label htmlFor="politicalParty" className="block text-sm font-medium text-[#171717]">
            สังกัดพรรคการเมือง <span className="text-[#C8102E]">*</span>
          </label>
          <input id="politicalParty" type="text" list="thai-political-parties" placeholder="กรอกสังกัดพรรคการเมือง" {...register('politicalParty')} className={inputCls} />
          <datalist id="thai-political-parties">
            {PARTY_SUGGESTIONS.map((party) => <option key={party} value={party} />)}
          </datalist>
          {errors.politicalParty && <p className="mt-1 text-xs text-[#C8102E]">{errors.politicalParty.message}</p>}
        </div>

        <div>
          <label htmlFor="ministerPosition" className="flex items-center gap-1.5 text-sm font-medium text-[#171717]">
            <Briefcase className="h-3.5 w-3.5 text-[#17243A]" />
            ตำแหน่งรัฐมนตรี
          </label>
          <input id="ministerPosition" type="text" placeholder="กรอกตำแหน่งรัฐมนตรี" {...register('ministerPosition')} className={inputCls} />
        </div>

        <div>
          <label htmlFor="ministry" className="flex items-center gap-1.5 text-sm font-medium text-[#171717]">
            <Building2 className="h-3.5 w-3.5 text-[#17243A]" />
            กระทรวง
          </label>
          <input id="ministry" type="text" placeholder="กรอกกระทรวง" {...register('ministry')} className={inputCls} />
        </div>
      </div>

      {/* Row 4: ประวัติการทำงาน / ผลงานที่ผ่านมา */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="workHistory" className="flex items-center gap-1.5 text-sm font-medium text-[#171717]">
            <FileText className="h-3.5 w-3.5 text-[#17243A]" />
            ประวัติการทำงาน <span className="text-[#C8102E]">*</span>
          </label>
          <textarea id="workHistory" rows={3} placeholder="กรอกประวัติการทำงาน" {...register('workHistory')} className={textareaCls} />
          {errors.workHistory && <p className="mt-1 text-xs text-[#C8102E]">{errors.workHistory.message}</p>}
        </div>

        <div>
          <label htmlFor="achievements" className="flex items-center gap-1.5 text-sm font-medium text-[#171717]">
            <Star className="h-3.5 w-3.5 text-[#17243A]" />
            ผลงานที่ผ่านมา <span className="text-[#C8102E]">*</span>
          </label>
          <textarea id="achievements" rows={3} placeholder="กรอกผลงานที่ผ่านมา" {...register('achievements')} className={textareaCls} />
          {errors.achievements && <p className="mt-1 text-xs text-[#C8102E]">{errors.achievements.message}</p>}
        </div>
      </div>

      {/* Bottom Action Buttons */}
      <div className="grid grid-cols-2 gap-2.5 pt-2 sm:flex sm:items-center sm:justify-end sm:gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="h-11 w-full rounded-md border border-[#D1D5DB] bg-white px-5 text-sm font-medium text-[#171717] transition-colors hover:bg-[#F4F5F7] disabled:opacity-50 sm:h-10 sm:w-auto"
        >
          ยกเลิก
        </button>
        <button
          type="submit"
          disabled={isSubmitting || isProcessingImage}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#C8102E] px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#A20D25] disabled:cursor-not-allowed disabled:opacity-60 sm:h-10 sm:w-auto"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              กำลังบันทึก...
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              {isEditing ? 'บันทึกการแก้ไข' : 'เพิ่มสมาชิก'}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
